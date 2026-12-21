/* ---------- toolbar and start ---------- */
function showSound(){
  const button=$('#snd');
  button.innerHTML=(Sound.muted?IC.mute:IC.sound)+`<span>${t('sound')}</span>`;
  button.setAttribute('aria-pressed',!Sound.muted);
}
function startLabSound(){
  if(!Sound.muted) Sound.unlock('ambience').then(()=>{
    if(!Sound.muted&&introPanel.hidden) Sound.hold('ambience',{gain:.8,fade:1});
  });
}
$('#snd').onclick=()=>{ Sound.mute(!Sound.muted); showSound(); if(Sound.muted) Sound.drop('ambience',.2); else startLabSound(); };
$('#fs').hidden=!document.fullscreenEnabled;
$('#fs').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
document.addEventListener('fullscreenchange',()=>$('#fs').setAttribute('aria-pressed',!!document.fullscreenElement));
for(const [id,i] of [['fab','search'],['rail-close','x'],['more','sliders']]) $('#'+id).innerHTML=IC[i];
$('#menu-toggle').insertAdjacentHTML('afterbegin',IC.menu);
$$('#modes [data-m]').forEach(b=>b.innerHTML=IC[b.dataset.m]+`<span data-t="${b.dataset.m==='guide'?'guideShort':b.dataset.m}"></span>`);
showSound(); labelControls(); $$('input[type=range]').forEach(paint);
$('#replay').onclick=()=>{
  if(Learn.task) Learn.set(null,true);
  $('#lab-menu').open=false;
  Sound.drop('ambience',.2);
  playIntro();
};

function resumeLab(){
  document.body.className='lab';
  wake();
  startLabSound();
  $('[data-m="explore"]').focus({preventScroll:true});
}

async function startLab(bytes){
  const model=await BABYLON.ImportMeshAsync(new Uint8Array(bytes),scene,{pluginExtension:'.glb'});
  build(model); FX.build(); refresh(); renderLayers();
  mode='lab'; lamp=lampT=1;
  cam.attachControl(canvas,true);
  resumeLab(); goView('home');
}
