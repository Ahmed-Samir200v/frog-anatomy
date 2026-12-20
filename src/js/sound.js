// Sound: one Web Audio graph. Files come from tools/make_audio.py. Nothing plays before the first click (browser rule).
const Sound=(()=>{
  const NAMES=['ambience','intro','hover','select','close','on','off','stage','whoosh','correct','wrong','complete','boot','heart'];
  const LOOP={ambience:[.25,32.25]}, buf={}, live={}; let ctx=null, master=null, muted=false, ready=null;
  try{ muted=localStorage.getItem('frog-muted')==='1'; }catch(e){}
  function unlock(){
    if(ctx){ if(ctx.state==='suspended'&&!document.hidden) ctx.resume(); return ready; }
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return Promise.resolve();
    ctx=new AC(); master=ctx.createGain(); master.gain.value=muted?0:.9;
    const lim=ctx.createDynamicsCompressor(); lim.threshold.value=-8; lim.ratio.value=8; lim.attack.value=.004; lim.release.value=.2;
    master.connect(lim).connect(ctx.destination);
    return ready=Promise.all(NAMES.map(n=>fetch(asset(`assets/audio/${n}.mp3`)).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>buf[n]=b).catch(e=>console.warn('sound',n,e))));
  }
  function play(n,{gain=1,rate=1,fade=0,at=0,loop=false}={}){
    if(!ctx||!buf[n]) return null;
    const s=ctx.createBufferSource(), g=ctx.createGain(), t0=ctx.currentTime; s.buffer=buf[n]; s.playbackRate.value=rate;
    if(LOOP[n]){ s.loop=true; [s.loopStart,s.loopEnd]=LOOP[n]; at=at||s.loopStart; } else if(loop) s.loop=true;
    g.gain.setValueAtTime(fade?0:gain,t0); if(fade) g.gain.linearRampToValueAtTime(gain,t0+fade);
    s.connect(g).connect(master); s.start(t0,at); return {s,g,t0:t0-at};
  }
  function hold(n,opt){ if(live[n]||!ctx) return; const v=play(n,opt); if(v) live[n]=v; }        // sustained sounds: one at a time
  function drop(n,fade=.6){ const v=live[n]; if(!v) return; delete live[n]; const t=ctx.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value,t); v.g.gain.linearRampToValueAtTime(0,t+fade); v.s.stop(t+fade+.05); }
  const pos=n=>live[n]&&ctx.state==='running'?ctx.currentTime-live[n].t0:null;                  // seconds into a held sound
  function mute(m){ muted=m; try{ localStorage.setItem('frog-muted',m?'1':'0'); }catch(e){} if(master) master.gain.setTargetAtTime(m?0:.9,ctx.currentTime,.05); }
  document.addEventListener('visibilitychange',()=>{ if(ctx) document.hidden?ctx.suspend():ctx.resume(); });
  addEventListener('pointerdown',()=>unlock(),{capture:true}); addEventListener('keydown',()=>unlock(),{capture:true});
  return {unlock,play,hold,drop,pos,mute,get muted(){return muted;},get state(){return ctx?ctx.state:'locked';},buf,live};
})();
const sfx=(n,o)=>Sound.play(n,o);
