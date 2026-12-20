// Sound: one Web Audio graph. Files come from tools/make_audio.py. Nothing plays before the first click (browser rule).
const Sound=(()=>{
  const EFFECTS=['hover','select','close','on','off','stage','whoosh','correct','wrong','complete','heart'];
  const LOOP={ambience:[.25,32.25]}, buf={}, live={};
  const pending=new Map();
  let ctx=null, master=null, narrationMix=null, ducked=false, muted=false, effectsStarted=false;
  try{ muted=localStorage.getItem('frog-muted')==='1'; }catch(e){}
  function load(name){
    if(buf[name]) return Promise.resolve(buf[name]);
    if(pending.has(name)) return pending.get(name);
    const request=fetch(asset(`assets/audio/${name}.mp3`))
      .then(response=>{
        if(!response.ok) throw Error(`Audio HTTP ${response.status}`);
        return response.arrayBuffer();
      })
      .then(bytes=>ctx.decodeAudioData(bytes))
      .then(buffer=>buf[name]=buffer)
      .catch(error=>console.warn('sound',name,error))
      .finally(()=>pending.delete(name));
    pending.set(name,request);
    return request;
  }
  function unlock(track){
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC) return Promise.resolve();
      ctx=new AC(); master=ctx.createGain(); master.gain.value=muted?0:.9;
      narrationMix=ctx.createGain(); narrationMix.gain.value=ducked?.22:1;
      const lim=ctx.createDynamicsCompressor(); lim.threshold.value=-8; lim.ratio.value=8; lim.attack.value=.004; lim.release.value=.2;
      narrationMix.connect(master).connect(lim).connect(ctx.destination);
    }
    if(ctx.state==='suspended'&&!document.hidden) ctx.resume().catch(()=>{});
    const ready=track?load(track):Promise.resolve();
    if(track&&!effectsStarted){
      effectsStarted=true;
      // Give the current soundtrack priority over cues that are only used in the lab.
      ready.then(()=>EFFECTS.forEach(load));
    }
    return ready;
  }
  function play(n,{gain=1,rate=1,fade=0,at=0,loop=false}={}){
    if(!ctx||!buf[n]) return null;
    const s=ctx.createBufferSource(), g=ctx.createGain(), t0=ctx.currentTime; s.buffer=buf[n]; s.playbackRate.value=rate;
    if(LOOP[n]){ s.loop=true; [s.loopStart,s.loopEnd]=LOOP[n]; at=at||s.loopStart; } else if(loop) s.loop=true;
    g.gain.setValueAtTime(fade?0:gain,t0); if(fade) g.gain.linearRampToValueAtTime(gain,t0+fade);
    s.connect(g).connect(narrationMix); s.start(t0,at); return {s,g,t0:t0-at};
  }
  function hold(n,opt){ if(live[n]||!ctx) return; const v=play(n,opt); if(v) live[n]=v; }        // sustained sounds: one at a time
  function drop(n,fade=.6){ const v=live[n]; if(!v) return; delete live[n]; const t=ctx.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value,t); v.g.gain.linearRampToValueAtTime(0,t+fade); v.s.stop(t+fade+.05); }
  const pos=n=>live[n]&&ctx.state==='running'?ctx.currentTime-live[n].t0:null;                  // seconds into a held sound
  function mute(m){ muted=m; try{ localStorage.setItem('frog-muted',m?'1':'0'); }catch(e){} if(master) master.gain.setTargetAtTime(m?0:.9,ctx.currentTime,.05); }
  function duck(active){ ducked=active; narrationMix?.gain.setTargetAtTime(active?.22:1,ctx.currentTime,.12); }
  document.addEventListener('visibilitychange',()=>{ if(ctx) document.hidden?ctx.suspend():ctx.resume(); });
  return {unlock,play,hold,drop,pos,mute,duck,get muted(){return muted;},get state(){return ctx?ctx.state:'locked';},buf,live};
})();
const sfx=(n,o)=>Sound.play(n,o);
