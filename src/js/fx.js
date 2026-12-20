// Visual effects: light edge where a scan cuts tissue, hologram band, projector wall, dust, scan sparks, heartbeat.
const FX=(()=>{
  const st={z:0,edge:0,bandZ:0,band:0}; let wall=null, dust=null, sparks=null, flare=null, heart=null, beatT=0;
  let projection=null, projectedPart=null;

  function project(part){
    if(part===projectedPart) return;
    projectedPart=part;
    if(!part){ projection?.setEnabled(false); return; }
    if(!projection){
      const material=new BABYLON.ShaderMaterial('anatomyHologram',scene,{
        vertexSource:`
          precision highp float;
          attribute vec3 position;
          attribute vec3 normal;
          uniform mat4 worldViewProjection;
          uniform mat4 worldView;
          varying vec3 viewNormal;
          varying vec3 viewPosition;
          void main(){
            viewNormal=mat3(worldView)*normal;
            viewPosition=(worldView*vec4(position,1.0)).xyz;
            gl_Position=worldViewProjection*vec4(position,1.0);
          }`,
        fragmentSource:`
          precision highp float;
          varying vec3 viewNormal;
          varying vec3 viewPosition;
          uniform float pixelRatio;
          uniform float opacityScale;
          uniform vec3 tint;
          void main(){
            float facing=abs(dot(normalize(viewNormal),normalize(viewPosition)));
            float rim=pow(1.0-facing,2.2);
            float scan=0.5+0.5*cos(gl_FragCoord.y*1.5708/pixelRatio);
            float glow=0.12+0.18*scan+0.65*rim;
            gl_FragColor=vec4(tint,glow*opacityScale);
          }`
      },{
        attributes:['position','normal'],
        uniforms:['worldViewProjection','worldView','pixelRatio','opacityScale','tint'],
        needAlphaBlending:true
      });
      material.alphaMode=BABYLON.Engine.ALPHA_ADD;
      material.disableDepthWrite=true;
      material.zOffset=-2;
      material.setFloat('pixelRatio',dpr);
      projection=new BABYLON.Mesh('selectedAnatomyProjection',scene);
      projection.material=material;
      projection.isPickable=false;
      projection.alphaIndex=2;
    }
    part.mesh.geometry.applyToMesh(projection);
    projection.parent=part.mesh;
    projection.material.backFaceCulling=part.mesh.material.backFaceCulling;
    projection.material.setColor3('tint',C3.Lerp(C3.FromHexString(byId[part.layer].glow),new C3(.18,.85,1),.78));
    projection.setEnabled(true);
  }

  /* Added to every tissue material: a hot line at the scan plane and a soft band that sweeps the body on stage changes */
  class HoloPlugin extends BABYLON.MaterialPluginBase{
    constructor(m){ super(m,'Holo',200,{HOLOFX:false}); this._enable(true); }
    prepareDefines(d){ d.HOLOFX=true; }
    getClassName(){ return 'HoloPlugin'; }
    getUniforms(){ return {ubo:[{name:'holoFx',size:4,type:'vec4'}],fragment:'#ifdef HOLOFX\nuniform vec4 holoFx;\n#endif'}; }
    bindForSubMesh(u){ u.updateFloat4('holoFx',st.z,st.edge,st.bandZ,st.band); }
    getCustomCode(type){ const w=(S*.011).toFixed(4), b=(S*.05).toFixed(4), l=(S*.006).toFixed(5);
      return type!=='fragment'?null:{CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR:`
        #ifdef HOLOFX
        if(holoFx.y+holoFx.w>.001){
          float hd=abs(vPositionW.z-holoFx.x); float he=exp(-hd/${w})*holoFx.y;
          float hb=exp(-pow((vPositionW.z-holoFx.z)/${b},2.))*holoFx.w*(.55+.45*step(.5,fract(vPositionW.y/${l})));
          finalColor.rgb+=vec3(.35,.88,1.)*(he*1.5+hb*.6);
        }
        #endif`}; }
  }
  const tex=(name,size,paint)=>{ const x=new BABYLON.DynamicTexture(name,size,scene,true); paint(x.getContext(),size); x.update(); x.hasAlpha=true; return x; };
  const spot=n=>tex(n,64,(c,s)=>{ const q=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2); q.addColorStop(0,'rgba(255,255,255,1)'); q.addColorStop(.25,'rgba(255,255,255,.5)'); q.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=q; c.fillRect(0,0,s,s); });
  const glowMat=(n,t,rgb)=>{ const m=new BABYLON.StandardMaterial(n,scene); m.disableLighting=true; m.emissiveColor=rgb; m.specularColor=C3.Black(); m.opacityTexture=t; m.backFaceCulling=false; m.disableDepthWrite=true; m.alphaMode=BABYLON.Engine.ALPHA_ADD; return m; };

  function build(){
    for(const m of new Set(parts.map(p=>p.mesh.material))) new HoloPlugin(m);
    // Projector wall: light rising from the ring
    const wt=tex('wallT',256,(c,s)=>{ const q=c.createLinearGradient(0,0,0,s); q.addColorStop(0,'rgba(255,255,255,0)'); q.addColorStop(1,'rgba(255,255,255,.5)'); c.fillStyle=q; c.fillRect(0,0,s,s);
      for(let i=0;i<s;i+=4){ c.globalCompositeOperation='destination-out'; c.fillStyle=`rgba(0,0,0,${.15+.5*Math.random()})`; c.fillRect(i,0,3,s); } });
    wt.uScale=6; wall=BABYLON.MeshBuilder.CreateCylinder('wall',{height:S*.34,diameter:S*1.72,tessellation:lite?48:96,cap:BABYLON.Mesh.NO_CAP},scene);
    wall.material=glowMat('wallM',wt,new C3(.2,.7,1)); wall.isPickable=false; wall.alphaIndex=3; wall.position.set(0,holo.position.y+S*.17,holo.position.z); wall.parent=trayRoot;
    flare=BABYLON.MeshBuilder.CreatePlane('flare',{width:S*1.5,height:S*.09},scene); flare.material=glowMat('flareM',spot('flareT'),new C3(.45,.9,1)); flare.billboardMode=BABYLON.Mesh.BILLBOARDMODE_ALL; flare.isPickable=false; flare.isVisible=false; flare.alphaIndex=6;
    const ps=(n,cap,make)=>{ const p=new BABYLON.ParticleSystem(n,cap,scene); p.particleTexture=spot(n+'T'); p.blendMode=BABYLON.ParticleSystem.BLENDMODE_ADD; p.updateSpeed=1/60; make(p); return p; };
    dust=ps('dust',lite?70:170,p=>{ p.emitter=new V3(C.x,floorY+S*.22,C.z); p.createBoxEmitter(new V3(-.2,1,-.2),new V3(.2,1,.2),new V3(-S*.75,-S*.2,-S*.75),new V3(S*.75,S*.3,S*.75));
      p.minLifeTime=5; p.maxLifeTime=10; p.emitRate=lite?9:22; p.minSize=S*.002; p.maxSize=S*.0065; p.minEmitPower=S*.004; p.maxEmitPower=S*.016; p.addColorGradient(0,new BABYLON.Color4(.4,.85,1,0)); p.addColorGradient(.3,new BABYLON.Color4(.45,.88,1,.55)); p.addColorGradient(1,new BABYLON.Color4(.3,.7,1,0)); p.preWarmCycles=400; p.preWarmStepOffset=3; });
    sparks=ps('sparks',lite?120:340,p=>{ p.emitter=new V3(C.x,floorY+S*.13,C.z); p.createBoxEmitter(new V3(-.4,.2,-.6),new V3(.4,1,.6),new V3(-S*.2,-S*.1,0),new V3(S*.2,S*.12,0));
      p.minLifeTime=.25; p.maxLifeTime=.9; p.emitRate=0; p.minSize=S*.0015; p.maxSize=S*.006; p.minEmitPower=S*.04; p.maxEmitPower=S*.2; p.color1=new BABYLON.Color4(.6,.95,1,1); p.color2=new BABYLON.Color4(.2,.7,1,1); p.colorDead=new BABYLON.Color4(0,.3,.8,0); p.gravity=new V3(0,-S*.1,0); });
    heart=parts.find(p=>p.id==='Heart'); if(!calm){ dust.start(); sparks.start(); }
  }
  /* Called by the scan curtain while it crosses the body */
  function scanAt(z,power){ st.z=z; st.edge=power; sparks.emitter.z=z; sparks.emitRate=calm?0:power*(lite?110:320); flare.isVisible=power>.02; flare.visibility=power*.75; flare.position.set(C.x,floorY+S*.14,z); }
  const scanOff=()=>{ st.edge=0; if(sparks) sparks.emitRate=0; if(flare) flare.isVisible=false; };
  /* Every visible tissue is printed in from nose to toe when the page opens */
  let bootU=-1;
  function boot(){ if(calm) return; bootU=0; for(const l of LAYERS) setClip(l.id,1,-9e3); }
  function endBoot(){ if(bootU<0) return; bootU=-1; scanOff(); for(const l of LAYERS) clearClip(l.id); }

  function frame(dt,trayK){
    if(!wall) return;
    if(projectedPart){
      projection.material.setFloat('pixelRatio',dpr);
      projection.material.setFloat('opacityScale',projectedPart.vis);
    }
    if(bootU>=0){ bootU+=dt/2.4; if(bootU>=1) endBoot(); else { const z=C.z-S*.5+S*bootU; for(const l of LAYERS) setClip(l.id,1,z); scanAt(z,Math.min(1,(1-bootU)*6)); } }
    wall.isVisible=trayK>.01; wall.visibility=trayK*(mode==='lab'?.16:.5)*(1+pulse*1.6);
    st.band=calm?0:pulse>.02?Math.sin(Math.PI*Math.min(1,pulse)):0; st.bandZ=C.z+S*.5-S*pulse;
    // The heart beats while it is the selected part: atria first, then the ventricle
    const on=heart&&sel===heart&&mode==='lab'; if(on) Sound.hold('heart',{gain:.8,fade:.4,loop:true}); else Sound.drop('heart');
    if(heart&&!calm&&(on||beatT)){ beatT=on?(beatT+dt)%1.2||1e-4:0; const b=(a,w)=>Math.exp(-(((beatT-a)/w)**2)), s=on?1+.035*b(.1,.06)-.075*b(.38,.1):1, m=heart.mesh;
      m.scaling.copyFrom(heart.scale0||(heart.scale0=m.scaling.clone())).scaleInPlace(s); heartAnchor(m,s); }
  }
  let hc=null; function heartAnchor(m,s){ if(!hc){ const b=m.getBoundingInfo().boundingBox.center; hc=V3.TransformNormal(b,BABYLON.Matrix.Compose(heart.scale0,m.rotationQuaternion||BABYLON.Quaternion.FromEulerVector(m.rotation),V3.Zero())); }
    applyExplodeTo(heart); m.position.addInPlace(hc.scale(1-s)); }
  return {build,project,scanAt,scanOff,boot,endBoot,frame,st,get alive(){ return bootU>=0||!!beatT; }};
})();
