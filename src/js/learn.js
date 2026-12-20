// Learning modes: a guided dissection that follows the order of a real one, and a quiz built from the same data.
Object.assign(T.ar,{explore:'استكشاف',guide:'تشريح موجَّه',quiz:'اختبار',back:'السابق',fwd:'التالي',finish:'إنهاء',stepOf:(a,b)=>`الخطوة ${a} من ${b}`,qOf:(a,b)=>`السؤال ${a} من ${b}`,
  find:n=>`اضغط على: ${n}`,findHint:'أدر الموديل وقرّبه كما تريد، ثم اضغط على الجزء.',name:'ما اسم الجزء المميَّز؟',right:'إجابة صحيحة',wrongFind:n=>`هذا الجزء اسمه ${n}. الجزء المطلوب مضيء الآن.`,wrongName:n=>`الإجابة الصحيحة: ${n}`,
  score:(a,b)=>`${a} من ${b}`,done:'انتهى الاختبار',review:'راجع الأجزاء التي أخطأت فيها:',perfect:'كل إجاباتك صحيحة.',again:'اختبار جديد',sound:'أصوات المختبر',full:'ملء الشاشة',skipQ:'لا أعرف',tools:'الوضع'});
Object.assign(T.en,{explore:'Explore',guide:'Guided dissection',quiz:'Quiz',back:'Back',fwd:'Next',finish:'Finish',stepOf:(a,b)=>`Step ${a} of ${b}`,qOf:(a,b)=>`Question ${a} of ${b}`,
  find:n=>`Click the ${/^[A-Z][a-z]+ (and|or) /.test(n)?n.toLowerCase():n.charAt(0).toLowerCase()+n.slice(1)}`,findHint:'Turn and zoom the model as you like, then click the part.',name:'What is the highlighted part called?',right:'Correct',wrongFind:n=>`That is the ${n.charAt(0).toLowerCase()+n.slice(1)}. The part you were asked for is glowing now.`,wrongName:n=>`The answer is ${n.charAt(0).toLowerCase()+n.slice(1)}.`,
  score:(a,b)=>`${a} of ${b}`,done:'Quiz finished',review:'Review the parts you missed:',perfect:'Every answer was right.',again:'New quiz',sound:'Lab sounds',full:'Full screen',skipQ:"I don't know",tools:'Mode'});

const STEPS=[
 ['Skin_',['ابدأ بفحص العيّنة من الخارج','Begin by examining the outside']],
 ['Rectus_abdominus',['ارفع الجلد وانظر إلى جدار البطن','Lift the skin and look at the belly wall']],
 ['Gastrocnemius',['تتبّع عضلات الطرف الخلفي','Follow the muscles of the hind limb']],
 ['Heart',['افتح جدار الجسم وابحث عن القلب','Open the body wall and find the heart']],
 ['Lungs',['افحص الرئتين على جانبي القلب','Examine the lungs on either side of the heart'],'ventral'],      // third item: show alone, the rest faint, from this side
 ['Liver',['انتقل إلى الكبد بفصوصه','Move to the lobes of the liver']],
 ['Digestive_01',['تتبّع القناة الهضمية','Trace the digestive tract'],'ventral'],
 ['Kidney',['أزح الأمعاء لترى الكليتين','Move the gut aside to see the kidneys']],
 ['Testicle',['حدّد الخصيتين بجوار الكليتين','Locate the testes beside the kidneys'],'ventral'],
 ['Brain',['انتقل إلى الدماغ داخل الجمجمة','Turn to the brain inside the skull'],'dorsal'],
 ['Urostyle',['اختم بالهيكل العظمي','Finish with the skeleton']],
];
/* Parts that are large and distinct enough to ask about */
const POOL='Heart Lungs Liver Kidney Testicle Digestive_01 Tounge Brain Deltoid Triceps_brachii Pectoralis Latissimus_dorsi External_oblique Rectus_abdominus Gluteus Triceps_femoris Semimembranosus Gracilis_major Adductor_magnus Sartorious Gastrocnemius Tibialis_anticurlongus Depressor_mandibularis Mandible Scapula Humerus Radius_and_Ulna Urostyle Ilium Femur Tibia_and_Fibula Astragalus_Calcaneum Sacral eye'.split(' ');
const QN=10;

const Learn=(()=>{
  const g=$('#guide'); let task=null, i=0, qs=[], score=0, missed=[], state='';
  const voice=$('#guide-audio');
  let followVoice=false, voiceKey='', voiceError=false;
  const one=id=>parts.find(p=>p.id===id), name=p=>tx(p.info.n), shuffle=a=>{ a=[...a]; for(let k=a.length-1;k>0;k--){ const j=Math.floor(Math.random()*(k+1)); [a[k],a[j]]=[a[j],a[k]]; } return a; };
  const bar=(n,total,col)=>`<div class="prog" aria-hidden="true">${Array.from({length:total},(_,k)=>`<i class="${k<n?'on':''} ${col?.[k]||''}"></i>`).join('')}</div>`;
  const nav=(b,fl)=>`<div class="ft"><button class="btn" id="gB" ${b?'':'disabled'}>${t('back')}</button><button class="btn" id="voice-toggle" aria-controls="guide-audio"></button><button class="btn pri" id="gF">${fl}</button></div><div class="voice-status" role="status"></div>`;
  const head=(sub,h,glow='#5fdcff')=>{ g.style.setProperty('--c',glow); return `<div class="hd"><div class="sys">${sub}</div><h2>${h}</h2><button id="gx" aria-label="${t('close')}">${IC.x}</button></div>`; };
  function mount(html){ g.innerHTML=html; g.hidden=false; const x=g.querySelector('#gx'); if(x) x.onclick=()=>{ set(null); $('[data-m="explore"]').focus(); }; wake(); }

  function set(mode2,quiet){
    followVoice=false; voice.pause(); voiceKey=''; voiceError=false;
    voice.removeAttribute('src'); voice.load(); Sound.duck(false);
    task=mode2; state=''; document.body.classList.toggle('task',!!task); document.body.classList.toggle('quiz',task==='quiz'); g.hidden=!task; mark();
    showRail(false); tip.style.display='none'; resetLab();
    if(task==='guide'){ i=0; step(); } else if(task==='quiz') startQuiz(); else { if(!quiet) sfx('close'); goView('home'); }
  }
  const mark=()=>$$('#modes [data-m]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m||null)===(task||'explore')));

  function updateVoice(){
    if(task!=='guide') return;
    const button=g.querySelector('#voice-toggle');
    if(!button) return;
    const playing=!voice.paused&&!voice.ended;
    button.dataset.playing=playing;
    button.innerHTML=(playing?IC.pause:IC.play)+`<span>${t(playing?'pauseVoice':voice.ended?'replayVoice':'narrate')}</span>`;
    g.querySelector('.voice-status').textContent=voiceError?t('voiceError'):'';
  }
  function syncVoice(){
    const key=`${lang}/${STEPS[i][0].toLowerCase()}`;
    if(key===voiceKey){ updateVoice(); return; }
    voice.pause(); voice.removeAttribute('src'); voice.load(); Sound.duck(false);
    voiceKey=key; voiceError=false;
    voice.lang=lang;
    if(followVoice) playVoice();
    updateVoice();
  }
  function playVoice(){
    const key=voiceKey;
    if(!voice.hasAttribute('src')) voice.src=asset(`assets/narration/${key}.mp3`);
    voiceError=false; followVoice=true;
    voice.play().then(updateVoice).catch(error=>{
      if(task!=='guide'||key!==voiceKey||error.name==='AbortError') return;
      voiceError=true; followVoice=false; updateVoice();
    });
  }
  voice.addEventListener('playing',()=>{ Sound.duck(true); updateVoice(); });
  for(const event of ['pause','ended','emptied','error']) voice.addEventListener(event,()=>{ Sound.duck(false); updateVoice(); });

  /* ---- guided dissection ---- */
  function step(){ const p=one(STEPS[i][0]), side=STEPS[i][2]; drawStep(); isolated=null; pick(p); if(p.layer==='skin') goView('home'); if(side) alone(p,side); }
  function alone(p,side){ ghosts.clear(); isolated=p; refresh(); Object.assign(focus,{alpha:VIEWS[side][0],beta:VIEWS[side][1]}); }
  function drawStep(){
    const p=one(STEPS[i][0]), L=byId[p.layer], d=p.info, row=k=>d[k]?`<dt>${t(k)}</dt><dd>${tx(d[k])}</dd>`:'';
    mount(head(`${IC[L.id]}${t('stepOf')(i+1,STEPS.length)}`,tx(STEPS[i][1]),L.glow)+
      `<div class="bd"><p class="summary">${GUIDE_NARRATION[STEPS[i][0]][lang]}</p>
      <details class="info-details"><summary>${name(p)} ${IC.chev}</summary><dl>${row('w')}${row('f')}${row('o')}${row('i')}${row('a')}</dl>${d.k?`<p class="note">${tx(d.k)}</p>`:''}</details></div>`+
      bar(i+1,STEPS.length)+nav(i>0,i<STEPS.length-1?t('fwd'):t('finish')));
    syncVoice();
    $('#voice-toggle').onclick=()=>{
      if(!voice.paused&&!voice.ended){ followVoice=false; voice.pause(); updateVoice(); }
      else playVoice();
    };
    $('#gB').onclick=()=>{ i--; step(); $(i?'#gB':'#gF').focus({preventScroll:true}); };
    $('#gF').onclick=()=>{ if(++i<STEPS.length){ step(); $('#gF').focus({preventScroll:true}); } else { i=0; set(null,true); sfx('complete'); $('[data-m="explore"]').focus(); } };
  }

  /* ---- quiz ---- */
  function startQuiz(){
    i=0; score=0; missed=[]; qs=shuffle(POOL).slice(0,QN).map((id,k)=>({id,kind:k%2?'name':'find',ok:null}));
    for(const q of qs) if(q.kind==='name'){ const p=one(q.id), near=new Map(parts.filter(o=>o.info!==p.info&&POOL.includes(o.id)).map(o=>[o.info,o])), same=[...near.values()].filter(o=>o.layer===p.layer), rest=[...near.values()].filter(o=>o.layer!==p.layer);
      q.opts=shuffle([p,...shuffle(same).concat(shuffle(rest)).slice(0,3)]).map(o=>o.id); }
    ask();
  }
  function ask(){
    const q=qs[i], p=one(q.id); state='ask'; ghosts.clear(); isolated=null; select(null);
    if(q.kind==='name'){ pick(p); if(!['muscle','skel','eyes'].includes(p.layer)) alone(p,p.layer==='nerve'?'dorsal':'ventral'); }
    else { reveal(p); const v=clearView(p); ghosts.clear(); refresh();
      // Inner organs stay reachable: whatever would cover them from here is faded but not clickable
      if(v.seen<5){ const w=clearView(p); refresh(); goView('home'); Object.assign(focus,{alpha:w.a,beta:w.b}); } else { goView('home'); Object.assign(focus,{alpha:v.a,beta:v.b}); } }
    drawQ();
  }
  function answer(ok,msg){
    const q=qs[i], p=one(q.id); q.ok=ok; q.msg=msg; state='told'; if(ok) score++; else missed.push(q.id); sfx(ok?'correct':'wrong');
    if(q.kind==='find'){ ghosts.clear(); if(ok) select(sel&&sel.info===p.info?sel:p); else pick(p); } drawQ(); $('#gF').focus({preventScroll:true});
  }
  function tapped(p){ if(task!=='quiz'||state!=='ask'||qs[i].kind!=='find'||!p) return; const ok=p.info===one(qs[i].id).info; if(ok) select(p); answer(ok,ok?t('right'):t('wrongFind')(name(p))); }
  function drawQ(){
    if(state==='end') return drawEnd();
    const q=qs[i], p=one(q.id), told=state==='told', cls=qs.map(x=>x.ok===null?'':x.ok?'ok':'no');
    mount(head(t('qOf')(i+1,QN),q.kind==='find'?t('find')(name(p)):t('name'))+`<div class="bd">`+
      (q.kind==='name'?`<div class="opts">${q.opts.map(id=>`<button class="btn ${told?(id===q.id?'ok':id===q.said?'no':''):''}" data-a="${id}" ${told?'disabled':''}>${name(one(id))}</button>`).join('')}</div>`:told?'':`<p>${t('findHint')}</p>`)+
      (told?`<p class="say ${q.ok?'ok':'no'}" role="status">${q.msg}</p>${p.info.f||p.info.a?`<p>${tx(p.info.f||p.info.a)}</p>`:''}`:'')+`</div>`+bar(i+(told?1:0),QN,cls)+
      `<div class="ft">${told?`<button class="btn pri" id="gF">${i<QN-1?t('fwd'):t('finish')}</button>`:`<button class="btn" id="gS">${t('skipQ')}</button>`}</div>`);
    g.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ q.said=b.dataset.a; const ok=q.said===q.id; answer(ok,ok?t('right'):t('wrongName')(name(p))); });
    if(told) $('#gF').onclick=()=>{ if(++i<QN) ask(); else { state='end'; ghosts.clear(); select(null); goView('home'); sfx('complete'); drawEnd(); } };
    else $('#gS').onclick=()=>answer(false,t('wrongName')(name(p)));
  }
  function drawEnd(){
    mount(head(t('done'),t('score')(score,QN))+`<div class="bd">${missed.length?`<p>${t('review')}</p><div class="opts">${missed.map(id=>`<button class="btn" data-r="${id}">${name(one(id))}</button>`).join('')}</div>`:`<p>${t('perfect')}</p>`}</div>${bar(QN,QN,qs.map(x=>x.ok?'ok':'no'))}<div class="ft"><button class="btn" id="gE">${t('explore')}</button><button class="btn pri" id="gF">${t('again')}</button></div>`);
    $('#gF').onclick=()=>set('quiz'); $('#gE').onclick=()=>set(null);
    g.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{ const p=one(b.dataset.r); set(null,true); pick(p); });
  }
  $('#modes').addEventListener('click',e=>{ const b=e.target.closest('[data-m]'); if(b&&b.dataset.m!==(task||'explore')) set(b.dataset.m==='explore'?null:b.dataset.m); });
  return {set,tapped,_force(id,kind){ qs[i]={id,kind,ok:null,opts:[id]}; ask(); },get task(){return task;},get asking(){return task==='quiz';},get _q(){return qs[i];},get _s(){return {i,score,state,missed,n:qs.length};},redraw(){ mark(); if(task==='guide') drawStep(); else if(task==='quiz'&&qs.length) drawQ(); }};
})();
