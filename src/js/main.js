/* ---------- toolbar and start ---------- */
function showSound(){ for(const b of [$('#snd'),$('#snd2')]){
  b.innerHTML=(Sound.muted?IC.mute:IC.sound)+(b.id==='snd'?`<span>${t('sound')}</span>`:'');
  b.setAttribute('aria-pressed',!Sound.muted);
} }
$('#snd').onclick=$('#snd2').onclick=()=>{ Sound.mute(!Sound.muted); showSound(); if(!Sound.muted) sfx('on'); };
$('#fs').hidden=!document.fullscreenEnabled;
$('#fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
document.addEventListener('fullscreenchange',()=>$('#fs').setAttribute('aria-pressed',!!document.fullscreenElement));
for(const [id,i] of [['fab','search'],['rail-close','x'],['more','sliders']]) $('#'+id).innerHTML=IC[i];
$('#menu-toggle').insertAdjacentHTML('afterbegin',IC.menu);
$$('#modes [data-m]').forEach(b=>b.innerHTML=IC[b.dataset.m]+`<span data-t="${b.dataset.m==='guide'?'guideShort':b.dataset.m}"></span>`);
showSound(); applyLang(); $$('input[type=range]').forEach(paint);
$('#start').onclick=playFilm; $('#straight').onclick=$('#skip').onclick=enterLab;

MODEL.then(buf=>BABYLON.ImportMeshAsync(buf,scene,{pluginExtension:'.glb'})).then(async res=>{
  build(res); FX.build(); refresh(); renderLayers(); cam.radius=S*1.9*Math.max(1,.8/(innerWidth/innerHeight)); frameOffset(1);
  // Only the skin and muscle materials use the intro's clipping plane.
  const meshByMaterial=new Map(parts.map(p=>[p.mesh.material,p.mesh]));
  const warm=meshes=>Promise.all(meshes.map(m=>m.material.forceCompilationAsync(m).catch(()=>{})));
  await warm([...meshByMaterial.values()]);
  if(!calm){
    const layers=['skin','muscle'];
    layers.forEach(id=>setClip(id,1,-9e3));
    await warm(layers.map(id=>partGroups.get(id).parts[0].mesh));
    layers.forEach(clearClip);
  }
  document.body.classList.add('ready'); $('#start').disabled=$('#straight').disabled=false; $('#start').focus({preventScroll:true}); wake(6000);
}).catch(e=>{ console.error(e); document.body.classList.add('failed'); $('#load').textContent=t('fail'); });
