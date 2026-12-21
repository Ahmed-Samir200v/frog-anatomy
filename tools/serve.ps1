# Local preview server (this PC only). Usage:  powershell -ExecutionPolicy Bypass -File tools\serve.ps1 [-Root folder] [-Port 8766]
param([string]$Root="$PSScriptRoot\..\src",[int]$Port=8766)
$Root=(Resolve-Path $Root).Path
$l=New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/"); $l.Start(); "Serving $Root at http://localhost:$Port/"
$types=@{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.json'='application/json; charset=utf-8';'.webmanifest'='application/manifest+json';'.glb'='model/gltf-binary';'.mp3'='audio/mpeg';'.mp4'='video/mp4';'.vtt'='text/vtt; charset=utf-8';'.woff2'='font/woff2';'.png'='image/png';'.jpg'='image/jpeg';'.webp'='image/webp';'.env'='application/octet-stream'}
while($l.IsListening){
  $c=$l.GetContext()
  try{
    $n=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if(!$n -or $n.EndsWith('/')){$n+='index.html'}
    $f=[IO.Path]::GetFullPath((Join-Path $Root $n))
    if($f.StartsWith($Root+'\') -and [IO.File]::Exists($f)){
      $b=[IO.File]::ReadAllBytes($f); $extension=[IO.Path]::GetExtension($f).ToLower()
      $c.Response.ContentType=$types[$extension]; $c.Response.Headers['Cache-Control']='no-cache'
      $offset=0; $count=$b.Length
      if($extension -eq '.mp4'){
        $c.Response.Headers['Accept-Ranges']='bytes'
        if($c.Request.Headers['Range'] -match '^bytes=(\d+)-(\d*)$'){
          $start=[long]$Matches[1]; $end=if($Matches[2]){[Math]::Min([long]$Matches[2],$b.Length-1)}else{$b.Length-1}
          if($start -ge $b.Length -or $end -lt $start){
            $c.Response.StatusCode=416
            $c.Response.Headers['Content-Range']="bytes */$($b.Length)"
            continue
          }
          $offset=[int]$start; $count=[int]($end-$start+1)
          $c.Response.StatusCode=206
          $c.Response.Headers['Content-Range']="bytes $start-$end/$($b.Length)"
        }
      }
      $c.Response.ContentLength64=$count
      if($c.Request.HttpMethod -ne 'HEAD'){$c.Response.OutputStream.Write($b,$offset,$count)}
    } else {$c.Response.StatusCode=404}
  }catch{$_.Exception.Message}finally{try{$c.Response.Close()}catch{}}
}
