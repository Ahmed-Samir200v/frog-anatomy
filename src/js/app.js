// Frog dissection lab: scene, lights, dissection tools, part cards, intro film and render loop.
// Load order: data.js, sound.js, app.js, fx.js, learn.js, main.js (classic scripts sharing one scope).

/* ---------- text ---------- */
const T={
 ar:{title:'تشريح الضفدع',layers:'الطبقات والأعضاء',search:'ابحث عن عضو',dissect:'عمق التشريح',sepLayers:'فصل الطبقات',sepParts:'تفريق الأعضاء',
  dorsal:'ظهري',ventral:'بطني',side:'جانبي',head:'الرأس',rotate:'دوران',reset:'إعادة ضبط',showAll:n=>`إظهار المخفي (${n})`,
  focus:'تقريب',isolate:'عزل',hide:'إخفاء',close:'إغلاق',prev:'العضو السابق',next:'العضو التالي',opacity:'الشفافية',solo:'وحدها',toggle:'إظهار أو إخفاء الطبقة',
  w:'الموقع',f:'الوظيفة',o:'المنشأ',i:'الاندغام',a:'العمل',R:'يمين',L:'يسار',Rs:'يم',Ls:'يس',src:'التسمية والوصف التشريحي وفق',
  kicker:'مختبر تشريح تفاعلي ثلاثي الأبعاد',start:'شغّل المقدمة السينمائية',straight:'ادخل المختبر مباشرة',skip:'تخطَّ المقدمة',replay:'إعادة المقدمة',more:'أدوات',
  film:n=>['عيّنة كاملة لضفدع ذكر','يزيح المسح الجلد فتظهر العضلات','تحت العضلات: الأعصاب والأوعية والأحشاء والعظام',`${n} جزءًا، لكل منها اسمه ووظيفته`,'العيّنة جاهزة للتشريح'],
  noRes:'لا يوجد عضو بهذا الاسم. جرّب الاسم العربي أو الإنجليزي أو اللاتيني.',loading:'جارٍ تجهيز العينة',fail:'تعذّر تحميل الموديل. شغّل المجلد عبر خادم http ثم أعد فتح الصفحة.'},
 en:{title:'Frog anatomy',layers:'Layers and parts',search:'Search parts',dissect:'Dissection depth',sepLayers:'Separate layers',sepParts:'Spread parts',
  dorsal:'Dorsal',ventral:'Ventral',side:'Side',head:'Head',rotate:'Rotate',reset:'Reset',showAll:n=>`Show hidden (${n})`,
  focus:'Zoom in',isolate:'Isolate',hide:'Hide',close:'Close',prev:'Previous part',next:'Next part',opacity:'Opacity',solo:'Solo',toggle:'Show or hide layer',
  w:'Position',f:'Function',o:'Origin',i:'Insertion',a:'Action',R:'Right',L:'Left',Rs:'R',Ls:'L',src:'Names and anatomical description after',
  kicker:'An interactive 3D dissection lab',start:'Play cinematic intro',straight:'Go straight to the lab',skip:'Skip intro',replay:'Replay intro',more:'Tools',
  film:n=>['A complete specimen of a male frog','The scan lifts the skin to show the muscles','Beneath them: nerves, vessels, viscera and bone',`${n} parts, each with its name and function`,'The specimen is ready to dissect'],
  noRes:'No part has that name. Try the Arabic, English or Latin name.',loading:'Preparing the specimen',fail:'The model could not be loaded. Serve this folder over http, then reopen the page.'}
};
Object.assign(T.ar,{guideShort:'الدليل',controls:'أدوات العرض',details:'التفاصيل',menu:'خيارات المختبر',narrate:'استمع',pauseVoice:'إيقاف مؤقت',replayVoice:'أعد الاستماع',voiceError:'تعذّر تشغيل التسجيل. اضغط للاستماع مجددًا أو اقرأ النص المكتوب.'});
Object.assign(T.en,{guideShort:'Guide',controls:'View controls',details:'Details',menu:'Lab options',narrate:'Listen',pauseVoice:'Pause',replayVoice:'Replay',voiceError:'Audio could not play. Try again or read the transcript above.'});
let lang='ar'; const t=k=>T[lang][k], tx=a=>a[lang==='ar'?0:1];
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const glyph=d=>`<svg class="gl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC={
 explore:glyph('<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>'),
 guide:glyph('<path d="M4 20l4.500-4.500M8 16l9.500-12c2 .500 3 2 2.500 4L11 17z"/>'),
 quiz:glyph('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.300-1 .800-1 1.700M12 16.500v.100"/>'),
 film:glyph('<path d="M4 5h16v14H4zM10 9l5 3-5 3z"/>'), full:glyph('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), layers:glyph('<path d="M12 4l9 4.500-9 4.500-9-4.500zM3 13l9 4.500 9-4.500"/>'),
 search:glyph('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>'),
 menu:glyph('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'),
 sliders:glyph('<path d="M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10"/><circle cx="12" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>'),
 play:glyph('<path d="m8 5 11 7-11 7z"/>'),pause:glyph('<path d="M9 5v14m6-14v14"/>'),
 sound:glyph('<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>'), mute:glyph('<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>'),
 skin:glyph('<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0"/>'),
 muscle:glyph('<path d="M3 21l3-3M21 3l-3 3M6 18C5 11 11 5 18 6c1 7-5 13-12 12zM8.5 15.5l7-7M8 12l4-4M12 16l4-4"/>'),
 circ:glyph('<path d="M12 20S4 15 4 9.5C4 6.500 6 5 8 5c1.800 0 3.200 1 4 2.500C12.800 6 14.200 5 16 5c2 0 4 1.500 4 4.500C20 15 12 20 12 20z"/>'),
 nerve:glyph('<circle cx="12" cy="9" r="3"/><path d="M12 12v9M12 15l-4 3M12 17l4 3M9.500 7.500L5 4M14.500 7.500L19 4M9 10l-5 2M15 10l5 2"/>'),
 dig:glyph('<path d="M9 3v4c0 2-4 3-4 8a5.500 5.500 0 0 0 5.500 5.500C16 20.500 19 17 19 12c0-3-2-4.500-4-4.500S12 9 12 7V3"/>'),
 repro:glyph('<path d="M9.500 4C6 4 4 7.500 4 11s2 7 5 7c2 0 2.500-1.500 2-3.500-.500-1.500-.500-3 0-5C11.500 6 11.500 4 9.500 4zM11 12c4 0 5 2 5 9M16 4v5"/>'),
 eyes:glyph('<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 skel:glyph('<path d="M8 10.500L13.500 5a2.500 2.500 0 1 1 3.500-1.500A2.500 2.500 0 1 1 19 8l-.500 2.500M16 13.500L10.500 19a2.500 2.500 0 1 1-3.500 1.500A2.500 2.500 0 1 1 5 16l3-5.500M18.500 10.500L16 13.500"/>'),
 teeth:glyph('<path d="M7 4c-3 0-4 2.500-3.500 5.500C4 13 5 20 7.500 20c2 0 1.500-6 4.500-6s2.500 6 4.500 6c2.500 0 3.500-7 4-10.500C21 6.500 20 4 17 4c-2 0-3 1-5 1S9 4 7 4z"/>'),
 chev:'<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 4l4 4 4-4"/></svg>',
 x:'<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 1l10 10M11 1L1 11"/></svg>',
 prev:'<svg class="flip" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 1L3 6l5 5"/></svg>',
 next:'<svg class="flip" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 1l5 5-5 5"/></svg>'};

/* ---------- layers: glTF group node → layer. rank = peel stage at which it starts to fade ---------- */
const LAYERS=[
 {id:'skin',  node:'Skin_',                     color:'#6f8f45',glow:'#9ddc6b',rank:0,sep:3,  n:['الجلد','Skin']},
 {id:'muscle',node:'Muscular_system_',          color:'#a83a32',glow:'#ff7a6b',rank:1,sep:2,  n:['العضلات والغضاريف','Muscles and cartilage']},
 {id:'circ',  node:'Circulatory_System_',       color:'#3a6fb5',glow:'#5aa9ff',rank:2,sep:1,  n:['الجهاز الدوري','Circulatory system']},
 {id:'nerve', node:'NervousSystem_',            color:'#d9b23a',glow:'#ffd65c',rank:2,sep:1,  n:['الجهاز العصبي','Nervous system']},
 {id:'dig',   node:'Digestive_system_',         color:'#cf7f55',glow:'#ffa36e',rank:3,sep:0,  n:['الهضم والرئتان','Digestion and lungs']},
 {id:'repro', node:'Male_Reproductive_system_', color:'#b9688a',glow:'#ff8fc0',rank:3,sep:0,  n:['الجهاز البولي التناسلي','Urogenital system']},
 {id:'eyes',  node:'Eyes_',                     color:'#7a74bd',glow:'#b3a8ff',rank:4,sep:1.5,n:['العينان','Eyes']},
 {id:'skel',  node:'Skeleton_system_',          color:'#cfc19a',glow:'#f0e6c4',rank:4,sep:-2, n:['الهيكل العظمي','Skeleton']},
 {id:'teeth', node:'Teeth_',                    color:'#f2efe4',glow:'#ffffff',rank:4,sep:-2, n:['الأسنان','Teeth']},
];
const STAGES=[['الجلد','Skin'],['العضلات','Muscles'],['الأوعية','Vessels'],['الأعضاء','Organs'],['العظام','Bones']];
const byNode=Object.fromEntries(LAYERS.map(l=>[l.node,l])), byId=Object.fromEntries(LAYERS.map(l=>[l.id,l]));
const ls=Object.fromEntries(LAYERS.map(l=>[l.id,{on:true,opacity:1,open:false}]));

/* ---------- engine, lights ---------- */
let mode='title';                       // title → film → lab
const phone=()=>matchMedia('(max-width:559px),(max-width:900px) and (min-height:541px)').matches;   // same query as the sheet layout in the CSS
const lite=matchMedia('(pointer:coarse)').matches||Math.min(innerWidth,innerHeight)<600;
const V3=BABYLON.Vector3, C3=BABYLON.Color3, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas=$('#c');
const engine=new BABYLON.Engine(canvas,true,{stencil:true,powerPreference:'high-performance'},false);
let dpr=Math.min(devicePixelRatio||1,lite?1.25:2); engine.setHardwareScalingLevel(1/dpr);
const scene=new BABYLON.Scene(engine);
scene.clearColor=new BABYLON.Color4(.02,.07,.14,1); scene.skipPointerMovePicking=true;   // hover does its own throttled pick
const cam=new BABYLON.ArcRotateCamera('cam',0,1,1,V3.Zero(),scene);
cam.wheelDeltaPercentage=.012; cam.pinchDeltaPercentage=.012; cam.panningSensibility=0; cam.fov=.7;
const hemi=new BABYLON.HemisphericLight('hemi',new V3(0,1,0),scene); hemi.groundColor=new C3(.16,.3,.5);
const key=new BABYLON.DirectionalLight('key',new V3(-.45,-1,.35).normalize(),scene); key.diffuse=new C3(1,.97,.93);
const fill=new BABYLON.DirectionalLight('fill',new V3(.8,-.3,-.5).normalize(),scene); fill.diffuse=new C3(.75,.9,1);
const rim=new BABYLON.DirectionalLight('rim',new V3(.5,-.35,-.8).normalize(),scene); rim.diffuse=new C3(.25,.75,1); rim.specular=new C3(.4,.85,1);
// Image-based light gives the wet tissue and steel something to reflect; the direct lights still work if it is unreachable.
scene.environmentTexture=BABYLON.CubeTexture.CreateFromPrefilteredData(asset('assets/env/studio.env'),scene,'.env');
BABYLON.MeshoptCompression.Configuration={decoder:{url:asset('lib/meshopt_decoder.js')}};
let lamp=.22, lampT=.22;                // 0–1 lab lights; the title scene stays dim
scene.imageProcessingConfiguration.toneMappingEnabled=true; scene.imageProcessingConfiguration.toneMappingType=BABYLON.ImageProcessingConfiguration.TONEMAPPING_KHR_PBR_NEUTRAL;
let hl=null;
try{
  if(!lite){
    hl=new BABYLON.HighlightLayer('hl',scene,{mainTextureRatio:.35,blurHorizontalSize:.5,blurVerticalSize:.5});
    hl.innerGlow=false;
  }
}catch(e){}

/* ---------- state ---------- */
let trayK=1, until=0, pulse=0, holo=null, scan=null; const clips={};
const wake=(ms=lite?900:6000)=>{ until=Math.max(until,performance.now()+ms); };   // desktops keep the dust moving a little longer before resting
let parts=[], S=1, C=V3.Zero(), shadow=null, stage=[], trayRoot=null, floorY=0;
let peel=0, peelT=0, sepT=0, radT=0, sepC=0, radC=0, dirty=true;
let sel=null, pin=null, hover=null, isolated=null, solo=null, focus=null, spin=false; const hidden=new Set(), ghosts=new Set();
let highlighted=null;
const partGroups=new Map(LAYERS.map(l=>[l.id,{parts:[],groups:new Map()}]));

/* Moves a part to its place in the current explode state */
function applyExplodeTo(p){
  const off=new V3(0,byId[p.layer].sep*sepC*S*.12,0).addInPlace(p.c0.subtract(C).scaleInPlace(radC*1.1));
  V3.TransformNormalToRef(off,p.inv,tmp); p.mesh.position.copyFrom(p.rest).addInPlace(tmp);
}
function build(res){
  const b=res.meshes[0].getHierarchyBoundingVectors(true);
  C=b.min.add(b.max).scale(.5); S=b.max.subtract(b.min).length(); floorY=b.min.y;
  for(const m of res.meshes){
    if(m.getTotalVertices()===0) continue;
    let n=m, layer=null; while(n&&!layer){ layer=byNode[n.name]||null; n=n.parent; }
    if(!layer) continue;
    m.computeWorldMatrix(true);
    const inv=m.parent?m.parent.computeWorldMatrix(true).clone().invert():BABYLON.Matrix.Identity();
    const raw=m.name.replace(/_primitive\d+$/,'').replace(/\.\d+$/,''), sm=raw.match(/^(L|R|Left|Right)_(.+)$/);
    const id=sm?sm[2]:raw, info=ANATOMY[id]||{n:[id.replace(/_/g,' '),id.replace(/_/g,' ')]};
    if(!ANATOMY[id]) console.warn('No anatomy entry for',id);
    // glTF marks these materials OPAQUE, which ignores mesh.visibility; null lets Babylon blend faded parts
    if(m.material.transparencyMode===0) m.material.transparencyMode=null;
    parts.push({mesh:m,id,info,side:sm?sm[1][0]:'',layer:layer.id,rest:m.position.clone(),inv,c0:m.getBoundingInfo().boundingBox.centerWorld.clone()});
  }
  for(const [i,p] of parts.entries()){
    p.i=i;
    p.searchText=norm(p.info.n.join(' ')+' '+(p.info.s||'')+' '+p.id.replace(/_/g,' '));
    const layer=partGroups.get(p.layer);
    layer.parts.push(p);
    if(!layer.groups.has(p.info)) layer.groups.set(p.info,[]);
    layer.groups.get(p.info).push(p);
  }
  cam.target=C.clone(); cam.radius=S*1.55; cam.alpha=VIEWS.home[0]; cam.beta=VIEWS.home[1];
  cam.lowerRadiusLimit=S*.06; cam.upperRadiusLimit=S*4; cam.minZ=S*.01; cam.maxZ=S*40;
  buildStage();
}
const label=(p,withSide=true)=>{ const n=tx(p.info.n); if(!withSide||!p.side) return n; return lang==='ar'?`${n} (${t(p.side)})`:`${t(p.side)} ${n.charAt(0).toLowerCase()+n.slice(1)}`; };

/* ---------- dissection tray on a dark bench, inside a hologram projector ring ---------- */
function buildStage(){
  trayRoot=new BABYLON.TransformNode('tray',scene);
  const cz=C.z, hx=S*.36, hz=S*.6, u=S*.01, N=12;
  const ring=(o,y)=>{ const r=Math.max(u*7+o,u*.2), a=hx+o-r, b=hz+o-r, pts=[];
    [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([sx,sz],q)=>{ for(let k=0;k<=N;k++){ const g=(q+k/N)*Math.PI/2; pts.push(new V3(sx*a+Math.cos(g)*r,y,cz+sz*b+Math.sin(g)*r)); } }); return pts; };
  const solid=(name,prof,mat)=>{ const paths=prof.map(([o,y])=>ring(o*u,floorY+y*u)), [,yl]=prof[prof.length-1];
    paths.push(paths[0].map(()=>new V3(0,floorY+yl*u,cz)));
    const m=BABYLON.MeshBuilder.CreateRibbon(name,{pathArray:paths,closePath:true,sideOrientation:BABYLON.Mesh.DOUBLESIDE},scene);
    m.material=mat; m.parent=trayRoot; m.isPickable=false; m.receiveShadows=true; stage.push(m); return m; };
  const steel=new BABYLON.PBRMaterial('steel',scene); steel.metallic=.95; steel.roughness=.34; steel.albedoColor=new C3(.78,.81,.82);
  const wax=new BABYLON.PBRMaterial('wax',scene); wax.metallic=0; wax.roughness=.62; wax.albedoColor=new C3(.045,.1,.17);
  solid('trayBody',[[9.6,2.6],[12.5,3],[12.8,2.5],[12.4,2.2],[10.6,1.9],[8.8,-5],[6.4,-6]],steel);
  solid('trayFloor',[[9.6,2.6],[7.6,-1.6],[6,-1.9]],steel);
  solid('waxPad',[[6.6,-1.9],[6.4,-.5],[5.4,-.05]],wax);
  // Backdrop: deep blue with soft out-of-focus lamps
  const bt=new BABYLON.DynamicTexture('bgTex',{width:1024,height:640},scene,true), w=bt.getContext(), blob=(x,y,r,c)=>{ const q=w.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0,c); q.addColorStop(1,c.replace(/[\d.]+\)$/,'0)')); w.fillStyle=q; w.fillRect(0,0,1024,640); };
  w.fillStyle='#04101f'; w.fillRect(0,0,1024,640); blob(512,330,620,'rgba(22,92,158,.75)'); blob(190,120,230,'rgba(40,150,215,.28)'); blob(850,170,260,'rgba(64,92,214,.26)'); blob(700,60,90,'rgba(120,215,255,.2)'); blob(330,70,60,'rgba(120,215,255,.16)'); bt.update();
  const bg=new BABYLON.Layer('bg',null,scene,true); bg.texture=bt;
  const decal=(name,size,paint,y,order,rgb)=>{ const x=new BABYLON.DynamicTexture(name+'T',size,scene,true), c=x.getContext(); paint(c,size); x.update(); x.hasAlpha=true;
    const m=new BABYLON.StandardMaterial(name+'M',scene); m.disableLighting=true; m.emissiveColor=rgb; m.specularColor=C3.Black(); m.opacityTexture=x; m.disableDepthWrite=true; m.imageProcessingConfiguration=new BABYLON.ImageProcessingConfiguration();
    const d=BABYLON.MeshBuilder.CreateGround(name,{width:S*5,height:S*5},scene); d.material=m; d.position.set(0,floorY+y*u,cz); d.parent=trayRoot; d.isPickable=false; d.alphaIndex=order; stage.push(d); return d; };
  // Bench top fades out before its edge, so there is no hard horizon
  decal('bench',512,(c,n)=>{ const q=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2); q.addColorStop(0,'rgba(255,255,255,.9)'); q.addColorStop(.35,'rgba(255,255,255,.6)'); q.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=q; c.fillRect(0,0,n,n); },-6.3,0,new C3(.03,.1,.19));
  holo=decal('holo',lite?1024:2048,(c,n)=>{ const o=n/2, R=n*.172; c.strokeStyle='#fff'; c.lineCap='butt';
    const arc=(r,wd,a,b,al)=>{ c.globalAlpha=al; c.lineWidth=wd*n/2048; c.beginPath(); c.arc(o,o,r,a,b); c.stroke(); };
    c.globalAlpha=1; const q=c.createRadialGradient(o,o,R*.75,o,o,R*1.5); q.addColorStop(0,'rgba(255,255,255,0)'); q.addColorStop(.4,'rgba(255,255,255,.2)'); q.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=q; c.fillRect(0,0,n,n);
    arc(R,5,0,7,.95); arc(R*1.2,2,0,7,.5); for(let k=0;k<3;k++) arc(R*1.09,16,k*2.094,k*2.094+1.25,.4);
    for(let k=0;k<180;k++){ const a=k*Math.PI/90, big=k%15===0; c.globalAlpha=big?.95:.45; c.lineWidth=(big?5:2)*n/2048; c.beginPath(); c.moveTo(o+Math.cos(a)*R*1.23,o+Math.sin(a)*R*1.23); c.lineTo(o+Math.cos(a)*R*(big?1.31:1.265),o+Math.sin(a)*R*(big?1.31:1.265)); c.stroke(); }
  },-6.1,2,new C3(.3,.85,1));
  // Soft contact shadow of the tray itself
  const st=new BABYLON.DynamicTexture('csTex',256,scene,true), h=st.getContext(), hg=h.createRadialGradient(128,128,52,128,128,128);
  hg.addColorStop(0,'rgba(8,32,33,.62)'); hg.addColorStop(1,'rgba(8,32,33,0)'); h.fillStyle=hg; h.fillRect(0,0,256,256); st.update(); st.hasAlpha=true;
  const cs=BABYLON.MeshBuilder.CreateGround('contact',{width:hx*3.3,height:hz*3},scene); cs.position.set(-u*3,floorY-6.05*u,cz+u*3); cs.parent=trayRoot; cs.isPickable=false;
  const cm=new BABYLON.StandardMaterial('csMat',scene); cm.disableLighting=true; cm.emissiveColor=new C3(.005,.02,.05); cm.opacityTexture=st; cs.material=cm; cs.alphaIndex=1; stage.push(cs);
  // Scan curtain used by the intro
  const ct=new BABYLON.DynamicTexture('scanT',512,scene,true), k2=ct.getContext(); k2.strokeStyle='#fff';
  const vg=k2.createRadialGradient(256,256,30,256,256,256); vg.addColorStop(0,'rgba(255,255,255,.34)'); vg.addColorStop(1,'rgba(255,255,255,.05)'); k2.fillStyle=vg; k2.fillRect(0,0,512,512);
  for(let i=0;i<=32;i++){ k2.globalAlpha=i%8?.22:.6; k2.lineWidth=i%8?1:2; k2.beginPath(); k2.moveTo(i*16,0); k2.lineTo(i*16,512); k2.moveTo(0,i*16); k2.lineTo(512,i*16); k2.stroke(); } k2.globalAlpha=1; k2.lineWidth=10; k2.strokeRect(0,0,512,512); ct.update(); ct.hasAlpha=true;
  const sm=new BABYLON.StandardMaterial('scanM',scene); sm.disableLighting=true; sm.emissiveColor=new C3(.35,.88,1); sm.specularColor=C3.Black(); sm.opacityTexture=ct; sm.backFaceCulling=false; sm.disableDepthWrite=true; sm.alphaMode=BABYLON.Engine.ALPHA_ADD;
  scan=BABYLON.MeshBuilder.CreatePlane('scan',{width:S*.56,height:S*.46},scene); scan.material=sm; scan.isPickable=false; scan.isVisible=false; scan.position.set(0,floorY+S*.22,0); scan.alphaIndex=5;
  key.position=C.subtract(key.direction.scale(S*2)); key.autoUpdateExtends=true;
  shadow=new BABYLON.ShadowGenerator(lite?1024:2048,key); shadow.usePercentageCloserFiltering=true; shadow.filteringQuality=lite?BABYLON.ShadowGenerator.QUALITY_MEDIUM:BABYLON.ShadowGenerator.QUALITY_HIGH; shadow.bias=.002; shadow.darkness=.2;
  shadow.getShadowMap().refreshRate=BABYLON.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;   // re-rendered only when reshadow() is called
}
const reshadow=()=>{ if(shadow&&scene.shadowsEnabled) shadow.getShadowMap().resetRefreshCounter(); };
function updateStage(){
  // The tray sinks as parts are pulled down, and clears away when the camera goes beneath it (ventral view)
  const drop=Math.max(0,2*sepC*S*.12+(C.y-floorY)*1.1*radC); trayRoot.position.y=-drop;
  const k=Math.min(Math.max((cam.globalPosition.y-(floorY-drop))/(S*.14),0),1);
  for(const m of stage){ m.isVisible=k>.01; m.visibility=m===holo?k*(.5+.5*pulse)*(mode==='lab'?.8:1):k; }
  // Fill light works as a head lamp, stronger from below where the key light cannot reach
  trayK=k; cam.getDirectionToRef(V3.Forward(),fill.direction); fill.intensity=(.6+1.5*(1-k))*lamp;
  key.intensity=2.5*lamp; hemi.intensity=.55*lamp; scene.environmentIntensity=.12+.5*lamp; rim.intensity=mode==='lab'?1.1:2.2;
}

/* ---------- visibility / explode ---------- */
function refresh(){
  const filmLayers=film?.shots[film.i]?.layers;
  for(const p of parts){
    const L=byId[p.layer], st=ls[p.layer];
    let v=st.opacity*(1-Math.min(Math.max(peel-L.rank,0),1));
    if(isolated) v*= isolated===p?1:.07;
    if(ghosts.has(p)) v*=.12;
    if(hidden.has(p)) v=0;
    p.vis=v; p.mesh.visibility=v>.99?1:v;
    p.mesh.isVisible=st.on&&v>.01&&(!filmLayers||filmLayers.has(p.layer));
    p.mesh.isPickable=p.mesh.isVisible&&v>.25;
  }
  if(mode==='film') return;
  if(shadow){ shadow.getShadowMap().renderList=parts.filter(p=>p.mesh.isVisible&&p.vis>.6).map(p=>p.mesh); reshadow(); }
  wake();
  // Judge by where the depth is heading: on the way up from a deeper layer the part is still faded out for a moment
  if(sel&&(hidden.has(sel)||!ls[sel.layer].on||ls[sel.layer].opacity<=.01||peelT-byId[sel.layer].rank>=.99)) select(null);
  updateHL(); const b=$('#showAll'); b.hidden=!hidden.size; b.textContent=t('showAll')(hidden.size);
}
const tmp=new V3();
function applyExplode(){
  parts.forEach(applyExplodeTo); reshadow();
}
const stageHit=v=>{ if(Math.round(v)!==Math.round(peelT)){ pulse=1; if(mode==='lab') sfx('stage',{rate:1+Math.round(v)*.07}); } };
function setPeel(v,now){ stageHit(v); peelT=v; $('#peel').value=v; paint($('#peel')); wake(); if(now||calm){peel=v; refresh();} markStage(); }
function markStage(){ $$('#stages button').forEach((b,i)=>{
  const active=i===Math.round(peelT); b.classList.toggle('on',active); b.setAttribute('aria-pressed',active);
}); }
/* Make a part picked from a list actually visible: turn its layer on and peel exactly down to it */
function reveal(p){
  hidden.delete(p); ls[p.layer].on=true; if(ls[p.layer].opacity<.3) ls[p.layer].opacity=1;
  if(isolated&&isolated!==p) isolated=null;
  if(solo&&solo!==p.layer){ solo=null; LAYERS.forEach(l=>ls[l.id].on=true); }
  const r=byId[p.layer].rank; if(!['eyes','teeth'].includes(p.layer)&&peelT!==r) setPeel(r);
  refresh();
}

/* ---------- selection ---------- */
function updateHL(){
  FX.project(sel?.mesh.isVisible?sel:null);
  if(!hl) return;
  const next=hover&&!Learn.task&&hover!==sel&&!isolated&&!ghosts.size&&hover.mesh.isVisible?hover:null;
  if(next===highlighted) return;
  if(highlighted) hl.removeMesh(highlighted.mesh);
  if(next) hl.addMesh(next.mesh,C3.White());
  highlighted=next;
}
/* Pin sits on the clicked point, or on the surface vertex nearest the part's centre */
function pinFor(p,world){
  const W=p.mesh.computeWorldMatrix(true), inv=W.clone().invert();
  if(world) return V3.TransformCoordinates(world,inv);
  const c=V3.TransformCoordinates(p.mesh.getBoundingInfo().boundingBox.centerWorld,inv), d=p.mesh.getVerticesData('position'); let best=0,bd=1/0;
  for(let i=0;i<d.length;i+=3){ const q=(d[i]-c.x)**2+(d[i+1]-c.y)**2+(d[i+2]-c.z)**2; if(q<bd){bd=q;best=i;} }
  return new V3(d[best],d[best+1],d[best+2]);
}
function select(p,opt={}){
  if(mode==='lab'&&p!==sel&&!(Learn.asking&&!p)) sfx(p?'select':'close',p?{rate:.94+.12*(LAYERS.indexOf(byId[p.layer])/8)}:{});
  sel=p; if(ghosts.size&&!opt.keepGhosts){ ghosts.clear(); refresh(); }
  pin=p?pinFor(p,opt.at):null; updateHL(); renderCard(); document.body.classList.toggle('sel',!!p);
  if(p&&!$('#search').value) ls[p.layer].open=true;
  renderLayers(); if(p) $('#layers .sel')?.scrollIntoView({block:'nearest'});
  if(p&&opt.focus) focusOn(p);
}
/* Samples points on the part from several angles and turns the camera to the clearest one, preferring the
   current angle. Whatever still blocks the part from there is ghosted until the selection changes. */
function clearView(p){
  const W=p.mesh.computeWorldMatrix(true), d=p.mesh.getVerticesData('position'), n=d.length/3, pts=[], far=S*3;
  for(let k=0;k<14;k++){ const i=Math.floor((k+.5)*n/14)*3; pts.push(V3.TransformCoordinates(new V3(d[i],d[i+1],d[i+2]),W)); }
  const solid=m=>{ const q=byMesh(m); return !!q&&ls[q.layer].on&&!hidden.has(q)&&byId[q.layer].rank>=peelT; };
  const dirOf=(a,b)=>new V3(Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b));
  const ray=(q,dir)=>new BABYLON.Ray(q.add(dir.scale(far)),dir.negate(),far*.9995);
  let best=null;
  const here=[cam.alpha,cam.beta], belly=['dig','circ','repro'].includes(p.layer)?[VIEWS.ventral,[-Math.PI/2,2.5]]:[];   // viscera are met from the belly side in a dissection
  for(const [a,b] of [...belly,here,VIEWS.home,[-1.99,1.02],[1.2,.9],[1.94,.9],VIEWS.dorsal,[0,1.1],[Math.PI,1.1],[-Math.PI/2,2.5],VIEWS.ventral]){
    const dir=dirOf(a,b); let seen=0;
    for(const q of pts){ const h=scene.pickWithRay(ray(q,dir),solid); if(!h.hit||h.pickedMesh===p.mesh) seen++; }
    if(!best||seen>best.seen+(best.first?2:0)) best={a,b,seen,first:a===here[0]&&b===here[1]};
    if(best.seen>=10) break;
  }
  if(best.seen<10) for(const q of pts) for(const h of scene.multiPickWithRay(ray(q,dirOf(best.a,best.b)),solid)||[]){ const o=byMesh(h.pickedMesh); if(o!==p) ghosts.add(o); }
  return best;
}
function pick(p){
  ghosts.clear(); reveal(p); const v=sepT||radT?null:clearView(p); refresh();
  select(p,{focus:true,keepGhosts:true}); if(v&&!v.first) Object.assign(focus,{alpha:v.a,beta:v.b}); showRail(false); }
function focusOn(p){
  p.mesh.computeWorldMatrix(true); const bb=p.mesh.getBoundingInfo().boundingBox;
  // aim at where the part will settle, not where it is mid-explode
  const at=p.c0.add(new V3(0,byId[p.layer].sep*sepT*S*.12,0)).add(p.c0.subtract(C).scale(radT*1.1));
  focus={target:at,radius:Math.min(Math.max(bb.extendSizeWorld.length()*3.6,S*.2)/freeArea().f,S*2.4)};
}
const VIEWS={home:[-1.15,1.02],dorsal:[Math.PI/2,.02],ventral:[-Math.PI/2,Math.PI-.02],side:[0,1.35],head:[-Math.PI/2,1.25]};
const fit=()=>S*1.32*(1+.45*Math.max(sepT,radT))/freeArea().f;
function goView(v,snd){ wake(); if(snd) sfx('whoosh'); focus={target:C.clone(),radius:fit(),alpha:VIEWS[v][0],beta:VIEWS[v][1]}; }

function renderCard(){
  const c=$('#card'); c.hidden=!sel; if(!sel) return;
  const L=byId[sel.layer], d=sel.info, row=k=>d[k]?`<dt>${t(k)}</dt><dd>${tx(d[k])}</dd>`:'';
  c.style.setProperty('--c',L.glow);
  c.innerHTML=`<div class="hd"><div class="sys">${IC[L.id]}${tx(L.n)}</div><h2>${label(sel)}</h2>
    <p class="sci">${lang==='ar'?`<span dir="ltr">${d.n[1]}</span>`:''}${d.s&&d.s!==d.n[1]?`${lang==='ar'?'<br>':''}<i dir="ltr" lang="la">${d.s}</i>`:''}</p>
    <button id="x" aria-label="${t('close')}">${IC.x}</button></div>
   <div class="bd"><p class="summary">${tx(d.f||d.a||d.w||d.n)}</p>
    <details class="info-details"><summary>${t('details')}${IC.chev}</summary>
    <dl>${row('w')}${row('o')}${row('i')}${d.f?row('a'):''}</dl>
    ${d.k?`<p class="note">${tx(d.k)}</p>`:''}
    <p class="src">${t('src')} <a href="https://www.gutenberg.org/ebooks/77560" target="_blank" rel="noopener"><bdi>Ecker, The Anatomy of the Frog (1889)</bdi></a></p></details></div>
   <div class="ft"><button class="btn nav" id="bP" aria-label="${t('prev')}">${IC.prev}</button><button class="btn" id="bF">${t('focus')}</button>
    <button class="btn" id="bI" aria-pressed="${isolated===sel}">${t('isolate')}</button><button class="btn" id="bH">${t('hide')}</button>
    <button class="btn nav" id="bN" aria-label="${t('next')}">${IC.next}</button></div>`;
  $('#x').onclick=()=>select(null); $('#bF').onclick=()=>focusOn(sel); $('#bI').onclick=isolate; $('#bH').onclick=hide;
  $('#bP').onclick=()=>step(-1); $('#bN').onclick=()=>step(1);
}
function isolate(){ if(!sel||Learn.task) return; sfx(isolated===sel?'off':'on'); isolated=isolated===sel?null:sel; refresh(); $('#bI').setAttribute('aria-pressed',isolated===sel); }
function hide(){ if(!sel||Learn.task) return; hidden.add(sel); if(isolated===sel) isolated=null; select(null); refresh(); }
function step(d){ const a=partGroups.get(sel.layer).parts, keep=!!isolated, n=a[(a.indexOf(sel)+d+a.length)%a.length]; isolated=null; pick(n); if(keep) isolate(); }

/* ---------- pointer ---------- */
const pickP=m=>m.isPickable&&m.isVisible, byMesh=m=>parts.find(p=>p.mesh===m)||null;
let lastHover=0; const tip=$('#tip');
canvas.addEventListener('pointerleave',()=>{ tip.style.display='none'; if(hover){hover=null;updateHL();} });
scene.onPointerObservable.add(pi=>{
  if(mode!=='lab') return;
  const P=BABYLON.PointerEventTypes, hit=()=>{ const k=scene.pick(scene.pointerX,scene.pointerY,pickP); return k.hit?[byMesh(k.pickedMesh),k.pickedPoint]:[null]; };
  if(pi.type===P.POINTERDOWN||pi.type===P.POINTERWHEEL) focus=null;
  if(pi.type===P.POINTERMOVE && pi.event.pointerType!=='touch' && !pi.event.buttons){
    const now=performance.now(); if(now-lastHover<45) return; lastHover=now; const [h]=hit();
    if(h!==hover){ hover=h; if(h&&!Learn.task) sfx('hover'); updateHL(); } canvas.style.cursor=h?'pointer':'grab';
    if(Learn.asking) return;                      // the label would give the answer away
    tip.style.display=h?'block':'none';
    if(h){ tip.textContent=label(h); const x=pi.event.clientX; tip.style.left=Math.min(x+14,innerWidth-tip.offsetWidth-8)+'px'; tip.style.top=(pi.event.clientY+16)+'px'; }
  }
  if(pi.type===P.POINTERTAP&&Learn.task){ Learn.tapped(hit()[0]); return; }
  if(pi.type===P.POINTERDOUBLETAP&&Learn.task) return;
  if(pi.type===P.POINTERTAP){ const [p,at]=hit(); if(p!==sel||at) select(p,{at}); showRail(false); }
  if(pi.type===P.POINTERDOUBLETAP){ const [p,at]=hit(); if(p) select(p,{at,focus:true}); }
});
addEventListener('keydown',e=>{
  if(mode!=='lab'){ if(mode==='film'&&e.key==='Escape') enterLab(); return; }
  if(e.target.matches('input')||e.ctrlKey||e.metaKey||e.altKey) { if(e.key==='Escape') e.target.blur(); return; }
  ({Escape:()=>Learn.task?Learn.set(null):select(null),KeyF:()=>sel&&focusOn(sel),KeyI:isolate,KeyH:hide})[e.key==='Escape'?'Escape':e.code]?.();
});

/* ---------- rail ---------- */
const paint=e=>e.style.setProperty('--v',(e.value-e.min)/(e.max-e.min)*100+'%');
document.addEventListener('input',e=>{ if(e.target.type==='range') paint(e.target); });
const norm=s=>s.toLowerCase().replace(/[\u064B-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
function renderLayers(){
  const q=norm($('#search').value.trim()); let any=false;
  $('#layers').innerHTML=LAYERS.map(l=>{
    const st=ls[l.id], {parts:layerParts,groups}=partGroups.get(l.id), open=q||st.open;
    const visibleGroups=open?[...groups.values()].map(g=>q?g.filter(p=>p.searchText.includes(q)):g).filter(g=>g.length):[];
    if(q&&!visibleGroups.length) return ''; any=true;
    const rows=visibleGroups.map(g=>{ const one=g.length===1;
      return `<div class="pt ${one&&g[0]===sel?'sel':''}"><button data-i="${g[0].i}">${label(g[0],one)}</button>${one?'':g.map(p=>`<button class="sd ${p===sel?'sel':''}" data-i="${p.i}" aria-label="${label(p)}" title="${label(p)}">${t(p.side+'s')}</button>`).join('')}</div>`; }).join('');
    return `<div class="lay ${st.on?'':'off'}" style="--c:${l.glow}"><button class="nm" data-x="${l.id}" aria-expanded="${!!open}"><span class="ico">${IC[l.id]}</span><span class="lt">${tx(l.n)}</span><span class="ct">${layerParts.length}</span>${IC.chev}</button>
      <button class="tog" role="switch" data-e="${l.id}" aria-checked="${st.on}" aria-label="${t('toggle')}: ${tx(l.n)}" title="${t('toggle')}"></button></div>
      ${open?`<div class="sub">${q?'':`<div class="op"><label for="o-${l.id}">${t('opacity')}</label><input id="o-${l.id}" type="range" min="0.05" max="1" step="0.05" value="${st.opacity}" data-o="${l.id}"><button class="btn" data-s="${l.id}" aria-pressed="${solo===l.id}">${t('solo')}</button></div>`}${rows}</div>`:''}`;
  }).join('');
  if(!any) $('#layers').innerHTML=`<p class="none">${t('noRes')}</p>`;
  $$('#layers input[type=range]').forEach(paint);
  markSystems();
}
$('#layers').addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
  if(d.i) return pick(parts[+d.i]);
  if(d.e){ ls[d.e].on=!ls[d.e].on; sfx(ls[d.e].on?'on':'off'); solo=null; }
  if(d.x) ls[d.x].open=!ls[d.x].open;
  if(d.s){ solo=solo===d.s?null:d.s; LAYERS.forEach(l=>ls[l.id].on=solo?l.id===solo:true); if(solo&&peelT>byId[solo].rank) setPeel(byId[solo].rank); }
  refresh(); renderLayers();
});
$('#layers').addEventListener('input',e=>{ if(e.target.dataset.o){ ls[e.target.dataset.o].opacity=+e.target.value; refresh(); } });
$('#search').oninput=renderLayers;

/* ---------- dock ---------- */
$('#stages').onclick=e=>{ const b=e.target.closest('button'); if(b) setPeel(+b.dataset.p); };
$('#peel').oninput=e=>{ const v=+e.target.value; stageHit(v); peelT=peel=v; refresh(); markStage(); };
const spread=()=>{ if(ghosts.size){ghosts.clear();refresh();} if(!sel) focus={target:C.clone(),radius:fit()}; };
$('#sep').oninput=e=>{sepT=+e.target.value; spread();}; $('#rad').oninput=e=>{radT=+e.target.value; spread();};
$$('[data-view]').forEach(b=>b.onclick=()=>goView(b.dataset.view,true));
$('#rot').onclick=()=>{ spin=!spin; $('#rot').setAttribute('aria-pressed',spin); };
function showRail(open){
  $('#rail').classList.toggle('open',open);
  $('#fab').setAttribute('aria-expanded',open);
  markSystems();
  wake();
}
function markSystems(){
  $$('#systems [data-layer]').forEach(button=>button.setAttribute('aria-pressed',
    $('#rail').classList.contains('open')&&ls[button.dataset.layer].open));
}
$('#fab').onclick=()=>{
  const open=$('#fab').getAttribute('aria-expanded')==='false';
  showRail(open);
  if(open) $('#search').focus();
};
$('#rail-close').onclick=()=>{ showRail(false); $('#fab').focus(); };
$('#systems').onclick=e=>{
  const button=e.target.closest('[data-layer]');
  if(!button) return;
  if(button.getAttribute('aria-pressed')==='true') return showRail(false);
  $('#search').value='';
  for(const l of LAYERS) ls[l.id].open=l.id===button.dataset.layer;
  renderLayers(); showRail(true);
  $('#layers .nm[aria-expanded=true]')?.focus({preventScroll:true});
};
$('#more').onclick=()=>{
  const advanced=$('#advanced');
  advanced.hidden=!advanced.hidden;
  $('#more').setAttribute('aria-expanded',!advanced.hidden);
};
document.addEventListener('click',e=>{ if(!$('#lab-menu').contains(e.target)) $('#lab-menu').open=false; });
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if($('#lab-menu').open){ $('#lab-menu').open=false; $('#menu-toggle').focus(); e.stopImmediatePropagation(); }
  else if($('#rail').classList.contains('open')){ showRail(false); $('#fab').focus(); e.stopImmediatePropagation(); }
  else if(!$('#advanced').hidden&&!sel&&!Learn.task){ $('#more').click(); $('#more').focus(); e.stopImmediatePropagation(); }
},{capture:true});
$('#replay').onclick=()=>playFilm();
$('#showAll').onclick=()=>{ hidden.clear(); refresh(); };
function resetLab(){
  hidden.clear(); ghosts.clear(); isolated=solo=null; sepT=radT=0; $('#sep').value=$('#rad').value=0; paint($('#sep')); paint($('#rad')); spin=false; $('#rot').setAttribute('aria-pressed',false);
  LAYERS.forEach(l=>Object.assign(ls[l.id],{on:true,opacity:1,open:false})); $('#search').value=''; select(null); setPeel(0); refresh();
}
$('#reset').onclick=()=>{ resetLab(); goView('home'); };
function applyLang(){
  document.documentElement.lang=lang; document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $$('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  $('#search').placeholder=t('search'); $('#search').setAttribute('aria-label',t('search')); $('#lang').textContent=lang==='ar'?'EN':'ع'; $('#lang').setAttribute('aria-label',lang==='ar'?'English':'العربية');
  $('#stages').innerHTML=STAGES.map((s,i)=>`<button data-p="${i}">${tx(s)}</button>`).join(''); markStage();
  for(const [id,k] of [['snd','sound'],['snd2','sound'],['fab','search'],['rail-close','close'],['more','controls'],['menu-toggle','menu']]){ $('#'+id).setAttribute('aria-label',t(k)); $('#'+id).title=t(k); }
  $('#snd span').textContent=t('sound');
  for(const [id,k,icon] of [['replay','replay','film'],['fs','full','full']]) $('#'+id).innerHTML=IC[icon]+`<span>${t(k)}</span>`;
  $('#stages').setAttribute('aria-label',t('dissect'));
  $('#systems').setAttribute('aria-label',t('layers'));
  $('#systems').innerHTML=LAYERS.map(l=>`<button type="button" class="btn" data-layer="${l.id}" aria-controls="rail" aria-label="${tx(l.n)}" title="${tx(l.n)}" style="--layer:${l.glow}">${IC[l.id]}</button>`).join('');
  markSystems();
  $('#modes').setAttribute('aria-label',t('tools'));
  $$('#modes [data-m]').forEach(b=>b.setAttribute('aria-label',t(b.dataset.m)));
  $('#lang2').textContent=$('#lang').textContent;
  $('#lang2').setAttribute('aria-label',$('#lang').getAttribute('aria-label'));
  renderLayers(); renderCard(); Learn.redraw();
}
$('#lang').onclick=$('#lang2').onclick=()=>{ lang=lang==='ar'?'en':'ar'; applyLang(); if(parts.length) refresh(); };

/* ---------- frame ---------- */
/* Keep the specimen centred in the area the panels leave free */
const panel=()=>Learn.task?$('#guide'):$('#card');       // the sheet that describes the selected part
function freeArea(){
  const W=innerWidth, H=innerHeight;
  if(mode!=='lab') return {l:0,r:W,a:0,b:mode==='title'?H*.6:H,W,H,f:1};
  const vis=e=>e.getClientRects().length>0; let l=0,r=W,b=H; const dk=$('#dock'), a=$('#bar').getBoundingClientRect().bottom;
  if(!phone()){ for(const e of [$('#rail'),panel()]) if(vis(e)){ const q=e.getBoundingClientRect(); if(q.left+q.width/2<W/2) l=Math.max(l,q.right); else r=Math.min(r,q.left); } if(vis(dk)) b=dk.getBoundingClientRect().top; }
  else { const e=vis(panel())?panel():dk; if(vis(e)) b=e.getBoundingClientRect().top; }
  return {l,r,a,b,W,H,f:Math.max(Math.min((r-l)/H,(b-a)/H),.3)};
}
function frameOffset(k){
  const {l,r,a,b,W,H}=freeArea(), wpp=2*cam.radius*Math.tan(cam.fov/2)/H, tx_=((l+r)/2-W/2)*wpp, ty=(H/2-(a+b)/2)*wpp;
  cam.targetScreenOffset.x+=(tx_-cam.targetScreenOffset.x)*k; cam.targetScreenOffset.y+=(ty-cam.targetScreenOffset.y)*k;
}
function drawLead(){
  const svg=$('#lead'), on=sel&&pin&&!panel().hidden&&!(Learn.asking&&phone()); svg.style.display=on?'':'none'; if(!on) return;
  const w=V3.TransformCoordinates(pin,sel.mesh.computeWorldMatrix(true)), e=engine, s=V3.Project(w,BABYLON.Matrix.Identity(),scene.getTransformMatrix(),cam.viewport.toGlobal(e.getRenderWidth(),e.getRenderHeight()));
  const k=innerWidth/e.getRenderWidth(), x=s.x*k, y=s.y*k, q=panel().getBoundingClientRect(); let ex,ey;
  if(!phone()){ ex=q.left>innerWidth/2?q.left:q.right; ey=q.top+48; } else { ex=Math.min(Math.max(x,q.left+24),q.right-24); ey=q.top; }
  const mx=!phone()?ex+Math.sign(x-ex)*Math.min(46,Math.abs(x-ex)/2):ex, my=!phone()?ey:Math.max(y,ey-26);
  svg.firstElementChild.setAttribute('points',`${x},${y} ${mx},${my} ${ex},${ey}`); svg.querySelectorAll('circle').forEach(c=>{ c.setAttribute('cx',x); c.setAttribute('cy',y); });
}
scene.onBeforeRenderObservable.add(()=>{
  if(!trayRoot) return; const dt=Math.min(engine.getDeltaTime()/1000,.1), k=calm?1:1-Math.exp(-dt*8);
  lamp+=(lampT-lamp)*(calm?1:1-Math.exp(-dt*2.5)); pulse*=Math.exp(-dt*2.2);
  if(mode==='title'&&!calm) cam.alpha+=dt*.12; if(mode==='film') filmStep();
  if(Math.abs(sepT-sepC)>1e-4||Math.abs(radT-radC)>1e-4||dirty){ sepC+=(sepT-sepC)*k; radC+=(radT-radC)*k;
    if(Math.abs(sepT-sepC)<1e-3&&Math.abs(radT-radC)<1e-3){sepC=sepT;radC=radT;} applyExplode(); dirty=false; }
  if(peel!==peelT){ peel+=(peelT-peel)*k; if(Math.abs(peelT-peel)<.01) peel=peelT; refresh(); }
  if(spin&&!focus) cam.alpha+=dt*.35;
  if(focus){
    cam.target=V3.Lerp(cam.target,focus.target,k); cam.radius+=(focus.radius-cam.radius)*k; let ang=0;
    if(focus.alpha!=null){ const da=Math.atan2(Math.sin(focus.alpha-cam.alpha),Math.cos(focus.alpha-cam.alpha)), db=focus.beta-cam.beta; cam.alpha+=da*k; cam.beta+=db*k; ang=Math.abs(da)+Math.abs(db); }
    if(V3.Distance(cam.target,focus.target)<S*1e-3&&Math.abs(cam.radius-focus.radius)<S*2e-3&&ang<.004) focus=null;
  }
  frameOffset(k); updateStage(); FX.frame(dt,trayK);
});
scene.onAfterRenderObservable.add(()=>{ if(trayRoot) drawLead(); });
/* ---------- cinematic intro ----------
   The scan curtain is real: each layer has its own material, and a clip plane travelling with the curtain cuts it away. */
const setClip=(layer,sign,z)=>{ const m=parts.find(p=>p.layer===layer).mesh.material; const c=clips[layer]||(clips[layer]=new BABYLON.Plane(0,0,-1,-9)); c.normal.z=sign; c.d=-sign*z; m.clipPlane=c; };
const clearClip=l=>{ parts.find(p=>p.layer===l).mesh.material.clipPlane=null; }, clearClips=()=>{ clearClip('skin'); clearClip('muscle'); FX.scanOff(); };
let film=null, filmNo=0;
const INTRO_RATE=1.4;
const exteriorLayers=new Set(['skin','eyes','teeth']);
const surfaceLayers=new Set([...exteriorLayers,'muscle']);
const introPixelRatio=()=>Math.min(dpr,Math.sqrt((lite?250000:900000)/(innerWidth*innerHeight)));
function storyboard(){
  const eye=parts.find(p=>p.id==='eye'&&p.c0.x>0).c0, z0=C.z-S*.47, z1=C.z+S*.47, far=Math.max(1,.95/(innerWidth/innerHeight));   // pull back on portrait screens
  const at=(a,b,r,t=C,w=far)=>({a,b,r:r*S*w,t}), sweep=(u,a,b)=>a+(b-a)*u;
  const side=at(.1,1.2,1.15), back=at(-.5,1,1.35), wide=at(-.95,1.12,far>1?2.1:1.6);
  const home=at(...VIEWS.home,1.75);
  return [
   {d:3.2,from:at(-.75,1.42,.2,eye,1),to:at(-.3,1.3,.36,eye,1),still:home,depth:0,layers:exteriorLayers,cut:true},
   {d:4.2,from:at(.75,1.25,1),to:side,still:side,depth:1,layers:surfaceLayers,cut:true,run:u=>{ const z=sweep(u,z0,z1); setClip('skin',-1,z); curtain(z,u); }},
   {d:3.8,from:side,to:back,still:back,depth:2,run:u=>{ const z=sweep(u,z1,z0); setClip('skin',-1,9); setClip('muscle',1,z); curtain(z,u); }},
   {d:3.8,from:back,to:wide,still:wide,depth:2,spread:true,start:()=>{ scan.isVisible=false; peel=peelT=2; clearClips(); sepT=.75; radT=.5; }},
   {d:2.6,from:wide,to:home,still:home,depth:0,layers:exteriorLayers,start:()=>{ sepT=radT=0; peel=peelT=0; pulse=1; }},
  ];
}
function curtain(z,u){ scan.isVisible=true; scan.position.x=C.x; scan.position.z=z; scan.visibility=Math.min(1,u*8,(1-u)*8); FX.scanAt(z,scan.visibility); }
function caption(i){ $('#cap').textContent=t('film')(parts.length)[i]; }
function setMode(m){ mode=m; document.body.className='ready '+m; cam[m==='lab'?'attachControl':'detachControl'](canvas,true); wake(3000); }
function frameFilmStill({t,a,b,r}){
  cam.target=t.clone(); cam.alpha=a; cam.beta=b; cam.radius=r;
}
function playFilm(){
  if(Learn.task) Learn.set(null,true);
  $('#lab-menu').open=false;
  Sound.drop('ambience',.5); Sound.drop('intro',.2);
  const no=++filmNo, shots=storyboard();
  resetLab(); focus=null; lampT=1;
  cam.inertialAlphaOffset=cam.inertialBetaOffset=cam.inertialRadiusOffset=0;
  cam.inertialPanningX=cam.inertialPanningY=0;
  cam.targetScreenOffset.set(0,0);
  $('#cap').textContent=''; $('#cut').style.opacity=0;
  film={i:-1,elapsed:0,shotStart:0,lastFrame:null,shots,reduced:calm,
    rate:calm?1:INTRO_RATE,ratio:introPixelRatio(),slowFrames:0,labShadows:scene.shadowsEnabled};
  // The tray keeps its contact shadow. Avoid the moving specimen's shadow pass during playback.
  scene.shadowsEnabled=false;
  engine.setHardwareScalingLevel(1/film.ratio);
  setMode('film'); $('#skip').focus({preventScroll:true});
  Sound.unlock('intro').then(buffer=>{
    if(no===filmNo&&film&&buffer&&film.elapsed<buffer.duration) Sound.hold('intro',{at:film.elapsed,rate:film.rate});
  });
}
function filmStep(){
  // Follow visible wall time so audio policy and dropped frames cannot stall the intro.
  const f=film, now=performance.now();
  if(f.lastFrame!==null) f.elapsed+=(now-f.lastFrame)*f.rate/1000;
  f.lastFrame=now;
  let s=f.shots[f.i];
  if(!s||f.elapsed>=f.shotStart+s.d){
    if(s){ if(!f.reduced) s.run?.(1); f.shotStart+=s.d; }
    s=f.shots[++f.i];
    if(!s) return enterLab();
    // Even a long render stall must not skip an entire scene or caption.
    f.elapsed=Math.min(f.elapsed,f.shotStart+.25);
    caption(f.i);
    if(f.reduced){
      // Keep each scene still, including the camera and the specimen layers.
      peel=peelT=s.depth; sepC=sepT=s.spread ? .75 : 0; radC=radT=s.spread ? .5 : 0;
      applyExplode();
      frameFilmStill(s.still);
    } else s.start?.();
    refresh();
  }
  if(f.reduced) return;
  const t=f.elapsed-f.shotStart, u=t/s.d, e=.5-.5*Math.cos(Math.PI*u), mix=(a,b)=>a+(b-a)*e; s.run?.(e);
  cam.target=V3.Lerp(s.from.t,s.to.t,e);                                        // first: setting the target recomputes the angles
  cam.alpha=mix(s.from.a,s.to.a); cam.beta=mix(s.from.b,s.to.b); cam.radius=mix(s.from.r,s.to.r);
  const next=f.shots[f.i+1]; $('#cut').style.opacity=Math.max(0,s.cut?1-t/.5:0,next?.cut?1-(s.d-t)/.35:0);
}
function enterLab(){
  const wasFilm=!!film, played=film&&film.i>=film.shots.length;
  Sound.drop('intro',played?1.2:.4);
  if(film){
    scene.shadowsEnabled=film.labShadows;
    engine.setHardwareScalingLevel(1/dpr);
  }
  film=null; scan.isVisible=false; clearClips(); $('#cut').style.opacity=0; lampT=1;
  resetLab(); setMode('lab');
  if(wasFilm) refresh();
  goView('home');
  Sound.unlock('ambience').then(()=>{ if(mode==='lab') Sound.hold('ambience',{gain:.8,fade:2}); });
}

/* ---------- render loop: draws only while something is changing ---------- */
const moving=()=>FX.alive||focus||spin||peel!==peelT||sepC!==sepT||radC!==radT||pulse>.01||Math.abs(lampT-lamp)>.01||cam.inertialAlphaOffset||cam.inertialBetaOffset||cam.inertialRadiusOffset;
let slow=0, drawn=0;
engine.runRenderLoop(()=>{
  if(film){
    if(document.hidden) return;
    const frameGap=performance.now()-(film.lastFrame??performance.now());
    if(!film.reduced&&film.ratio>.55){
      film.slowFrames=frameGap>46?film.slowFrames+1:0;
      if(film.slowFrames>=4){
        film.ratio=Math.max(.55,film.ratio*.8);
        engine.setHardwareScalingLevel(1/film.ratio);
        film.slowFrames=0;
      }
    }
    scene.render(); drawn++;
    return;
  }
  if(mode==='lab'&&performance.now()>until&&!moving()) return;
  scene.render(); drawn++;
  // Trade resolution for smoothness on slow devices; gaps over 100 ms are a hidden or throttled page, not a slow one
  const dt=engine.getDeltaTime(); slow=dt>30&&dt<100?slow+1:Math.max(0,slow-2);
  if(slow>45&&dpr>1){ dpr=Math.max(1,dpr*.8); engine.setHardwareScalingLevel(1/dpr); slow=0; }
});
for(const e of ['pointerdown','pointermove','wheel','keydown','input','click','focusin']) addEventListener(e,()=>wake(),{passive:true,capture:true});
addEventListener('resize',()=>{
  engine.resize(); wake();
  if(film){
    film.ratio=Math.min(film.ratio,introPixelRatio());
    engine.setHardwareScalingLevel(1/film.ratio);
    film.shots=storyboard();
    if(film.reduced&&film.i>=0) frameFilmStill(film.shots[film.i].still);
  } else if(mode==='lab'&&!sel&&parts.length) focus={target:C.clone(),radius:fit()};
});
document.addEventListener('visibilitychange',()=>{ if(film) film.lastFrame=performance.now(); wake(); });
