# Local preview server (this PC only). Usage:  powershell -ExecutionPolicy Bypass -File tools\serve.ps1 [-Root folder] [-Port 8766]
param([string]$Root="$PSScriptRoot\..\src",[int]$Port=8766)
$Root=(Resolve-Path $Root).Path
$l=New-Object Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/"); $l.Start(); "Serving $Root at http://localhost:$Port/"
$types=@{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.json'='application/json; charset=utf-8';'.webmanifest'='application/manifest+json';'.glb'='model/gltf-binary';'.mp3'='audio/mpeg';'.woff2'='font/woff2';'.png'='image/png';'.jpg'='image/jpeg';'.env'='application/octet-stream'}
while($l.IsListening){
  $c=$l.GetContext()
  try{
    $n=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if(!$n -or $n.EndsWith('/')){$n+='index.html'}
    $f=[IO.Path]::GetFullPath((Join-Path $Root $n))
    if($f.StartsWith($Root+'\') -and [IO.File]::Exists($f)){
      $b=[IO.File]::ReadAllBytes($f); $c.Response.ContentType=$types[[IO.Path]::GetExtension($f).ToLower()]; $c.Response.Headers['Cache-Control']='no-cache'; $c.Response.ContentLength64=$b.Length
      if($c.Request.HttpMethod -ne 'HEAD'){$c.Response.OutputStream.Write($b,0,$b.Length)}
    } else {$c.Response.StatusCode=404}
  }catch{$_.Exception.Message}finally{try{$c.Response.Close()}catch{}}
}
