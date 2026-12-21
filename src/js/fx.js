// Visual effects for the interactive lab.
const FX=(()=>{
  const band={z:0,strength:0}; let wall=null, dust=null, heart=null, beatT=0;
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

  /* A soft band sweeps the body on stage changes */
  class HoloPlugin extends BABYLON.MaterialPluginBase{
    constructor(m){ super(m,'Holo',200,{HOLOFX:false}); this._enable(true); }
    prepareDefines(d){ d.HOLOFX=true; }
    getClassName(){ return 'HoloPlugin'; }
    getUniforms(){ return {ubo:[{name:'holoFx',size:2,type:'vec2'}],fragment:'#ifdef HOLOFX\nuniform vec2 holoFx;\n#endif'}; }
    bindForSubMesh(u){ u.updateFloat2('holoFx',band.z,band.strength); }
    getCustomCode(type){ const b=(S*.05).toFixed(4), l=(S*.006).toFixed(5);
      return type!=='fragment'?null:{CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR:`
        #ifdef HOLOFX
        if(holoFx.y>.001){
          float axis=(vPositionW.z-holoFx.x)/${b};
          float hb=exp(-axis*axis)*holoFx.y*(.55+.45*step(.5,fract(vPositionW.y/${l})));
          finalColor.rgb+=vec3(.35,.88,1.)*hb*.6;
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
    const ps=(n,cap,make)=>{ const p=new BABYLON.ParticleSystem(n,cap,scene); p.particleTexture=spot(n+'T'); p.blendMode=BABYLON.ParticleSystem.BLENDMODE_ADD; p.updateSpeed=1/60; make(p); return p; };
    dust=ps('dust',lite?70:170,p=>{ p.emitter=new V3(C.x,floorY+S*.22,C.z); p.createBoxEmitter(new V3(-.2,1,-.2),new V3(.2,1,.2),new V3(-S*.75,-S*.2,-S*.75),new V3(S*.75,S*.3,S*.75));
      p.minLifeTime=5; p.maxLifeTime=10; p.emitRate=lite?9:22; p.minSize=S*.002; p.maxSize=S*.0065; p.minEmitPower=S*.004; p.maxEmitPower=S*.016; p.addColorGradient(0,new BABYLON.Color4(.4,.85,1,0)); p.addColorGradient(.3,new BABYLON.Color4(.45,.88,1,.55)); p.addColorGradient(1,new BABYLON.Color4(.3,.7,1,0)); p.preWarmCycles=lite?0:60; p.preWarmStepOffset=3; });
    heart=parts.find(p=>p.id==='Heart');
    if(!calm&&!lite) dust.start();
  }

  function frame(dt,trayK){
    if(!wall) return;
    if(projectedPart){
      projection.material.setFloat('pixelRatio',dpr);
      projection.material.setFloat('opacityScale',projectedPart.vis);
    }
    wall.isVisible=trayK>.01; wall.visibility=trayK*.16*(1+pulse*1.6);
    band.strength=calm?0:pulse>.02?Math.sin(Math.PI*Math.min(1,pulse)):0;
    band.z=C.z+S*.5-S*pulse;
    // The heart beats while it is the selected part: atria first, then the ventricle
    const on=heart&&sel===heart&&mode==='lab'; if(on) Sound.hold('heart',{gain:.8,fade:.4,loop:true}); else Sound.drop('heart');
    if(heart&&!calm&&(on||beatT)){ beatT=on?(beatT+dt)%1.2||1e-4:0; const b=(a,w)=>Math.exp(-(((beatT-a)/w)**2)), s=on?1+.035*b(.1,.06)-.075*b(.38,.1):1, m=heart.mesh;
      m.scaling.copyFrom(heart.scale0||(heart.scale0=m.scaling.clone())).scaleInPlace(s); heartAnchor(m,s); }
  }
  let hc=null; function heartAnchor(m,s){ if(!hc){ const b=m.getBoundingInfo().boundingBox.center; hc=V3.TransformNormal(b,BABYLON.Matrix.Compose(heart.scale0,m.rotationQuaternion||BABYLON.Quaternion.FromEulerVector(m.rotation),V3.Zero())); }
    applyExplodeTo(heart); m.position.addInPlace(hc.scale(1-s)); }
  return {build,project,frame,get alive(){ return !!beatT; }};
})();
