const asset=path=>window.EMBED?.[path]??path;
const lazyAsset=path=>window.EMBED?.[path]??`${path}?v=light-1`;

const introPanel=document.querySelector('#film');
const introVideo=document.querySelector('#intro-video');
const introStatus=document.querySelector('#intro-status');
const introSkip=document.querySelector('#skip');
const loadStatus=document.querySelector('#load');
const labActions=document.querySelector('#go');
let labLaunch=null, labReady=false;

function playIntro(){
  if(!introPanel.hidden) return;
  document.body.className='intro';
  introPanel.hidden=false;
  introStatus.textContent='Loading intro…';
  const compact=matchMedia('(pointer:coarse), (max-width:600px)').matches||navigator.connection?.saveData;
  introVideo.poster=asset('assets/img/lab-poster.webp');
  introVideo.src=asset(compact?'assets/video/cinematic-intro-mobile.mp4':'assets/video/cinematic-intro.mp4');
  document.querySelector('#intro-captions').src=asset('assets/video/intro.en.vtt');
  introVideo.play().catch(error=>{
    if(!introPanel.hidden&&error.name!=='AbortError') introStatus.textContent='Press Play to start, or skip to the lab.';
  });
  introSkip.focus({preventScroll:true});
}

function closeIntro(){
  if(introPanel.hidden) return;
  introPanel.hidden=true;
  introVideo.pause();
  introVideo.removeAttribute('src');
  introVideo.load();
  if(labReady) resumeLab();
  else openLab();
}

introVideo.addEventListener('playing',()=>introStatus.textContent='');
introVideo.addEventListener('waiting',()=>{ if(!introPanel.hidden) introStatus.textContent='Buffering intro…'; });
introVideo.addEventListener('error',()=>{ if(!introPanel.hidden) introStatus.textContent='The video could not load. You can still open the lab.'; });
introVideo.addEventListener('ended',closeIntro);
introSkip.onclick=closeIntro;
document.querySelector('#start').onclick=playIntro;
document.querySelector('#straight').onclick=openLab;
document.querySelector('#retry-lab').onclick=()=>location.reload();
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!introPanel.hidden){ e.stopImmediatePropagation(); closeIntro(); }
},{capture:true});

function loadLabScript(path){
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.async=false;
    script.src=lazyAsset(path);
    script.onload=resolve;
    script.onerror=()=>reject(Error(`Could not load ${path}`));
    document.head.append(script);
  });
}

async function fetchSpecimen(){
  const high=new URLSearchParams(location.search).get('m')==='hq';
  const result=await fetch(lazyAsset(`assets/models/frog_anatomy_${high?'hq':'web'}.glb`));
  if(!result.ok) throw Error(`Model HTTP ${result.status}`);
  const length=Number(result.headers.get('content-length'));
  if(!length||!result.body) return result.arrayBuffer();
  const reader=result.body.getReader(), chunks=[];
  let loaded=0;
  for(;;){
    const {done,value}=await reader.read();
    if(done) break;
    chunks.push(value);
    loaded+=value.byteLength;
    document.documentElement.style.setProperty('--load',Math.min(loaded/length,1));
  }
  const bytes=new Uint8Array(loaded);
  let offset=0;
  for(const chunk of chunks){ bytes.set(chunk,offset); offset+=chunk.byteLength; }
  return bytes.buffer;
}

function openLab(){
  if(labLaunch) return labLaunch;
  document.body.className='loading-lab';
  labActions.hidden=true;
  loadStatus.hidden=false;
  loadStatus.textContent='Loading the 3D lab…';
  const runtime=['lib/lab-engine.js','js/data.js','js/sound.js','js/app.js','js/fx.js','js/guide-narration.js','js/learn.js','js/main.js'];
  const model=fetchSpecimen();
  labLaunch=Promise.all([model,...runtime.map(loadLabScript)])
    .then(([bytes])=>startLab(bytes))
    .then(()=>{ labReady=true; })
    .catch(error=>{
      console.error(error);
      document.body.className='failed';
      loadStatus.textContent='The 3D lab could not load. Check that WebGL is available, then reload.';
      document.querySelector('#retry-lab').hidden=false;
    });
  return labLaunch;
}
