// One shared WebGL renderer draws every 3D view on the page and copies the result to plain canvases.
const View = (()=>{
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, views = new Set(), cache = new Map();
  let R, S, C, ok = true;
  const U = {a:{value:null},b:{value:null},cut:{value:1e6},layer:{value:.6},cam:{value:new THREE.Vector3()},hot:{value:0},wire:{value:0},soft:{value:1}};
  // Real plastic: physically based material lit by a photographed studio, with printed layers, cut plane and infill added.
  const mk = key => {const m=new THREE.MeshPhysicalMaterial({roughness:.36,metalness:0,ior:1.46,side:THREE.DoubleSide,envMapIntensity:.5});m.color=U[key].value;m.shadowSide=THREE.DoubleSide;
    m.onBeforeCompile=q=>{Object.assign(q.uniforms,{cut:U.cut,layer:U.layer,cam:U.cam,hot:U.hot,soft:U.soft});
      q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vL,vU,vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position;vO=normal;vU=normalize(normalMatrix*vec3(0.,1.,0.));');
      q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vL,vU,vO;uniform vec3 cam;uniform float cut,layer,hot,soft;float bead,rnd;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
float nz(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.+i.z*113.;return mix(mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y),mix(mix(h1(n+113.),h1(n+114.),f.x),mix(h1(n+170.),h1(n+171.),f.x),f.y),f.z);}`)
      .replace('#include <clipping_planes_fragment>','if(vL.y>cut)discard;')
      .replace('#include <color_fragment>',`#include <color_fragment>
{float p=vL.y/layer+nz(vL/(layer*22.))*.35,w=fwidth(p);float side=1.-smoothstep(.9,.99,abs(normalize(vO).y));float a=6.2832*p,k=(1.-smoothstep(.2,.5,w))*side*soft;bead=.5*sin(a)*k;float dip=pow(.5+.5*cos(a+3.1416),4.)*k;rnd=h1(floor(p))*(1.-smoothstep(.25,.75,w));
diffuseColor.rgb*=(.95+.09*rnd)*(1.-.3*dip);}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness+.16*(nz(vL/(layer*30.))-.5)+.08*rnd;')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vU*bead*1.15);')
      .replace('#include <opaque_fragment>',`if(!gl_FrontFacing&&cut<9e5){vec3 d=vL-cam;float t=(cut-cam.y)/d.y;vec2 g=(cam+d*t).xz/(layer*7.);g=abs(fract(vec2(g.x+g.y,g.x-g.y)*.7)-.5);outgoingLight=mix(diffuse*.10,diffuse*.75+.02,smoothstep(.34,.44,max(g.x,g.y)));}
outgoingLight=mix(outgoingLight,vec3(1.,.9,.7),hot*smoothstep(layer*5.,0.,cut-vL.y)*.7);
#include <opaque_fragment>`)};return m};
  let mats, wireM, shadow, nozzle, key;
  try{
    R = new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.setPixelRatio(1);R.setClearColor(0,0);R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.autoClear=true;
    S = new THREE.Scene();C = new THREE.PerspectiveCamera(24,1,1,1e4);U.a.value=new THREE.Color();U.b.value=new THREE.Color();mats=[mk('a'),mk('b')];
    wireM = new THREE.MeshBasicMaterial({color:0x1bff3f,wireframe:true,transparent:true,toneMapped:false});
    shadow = new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:.4}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float o;void main(){float d=length(u);gl_FragColor=vec4(0.,0.,0.,o*pow(max(1.-d,0.),1.6));}'}));
    nozzle = new THREE.Group();const m=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),d=new THREE.MeshBasicMaterial({color:0x000000});
    nozzle.add(new THREE.Mesh(new THREE.CylinderGeometry(3.4,.7,5,20).translate(0,2.5,0),m),new THREE.Mesh(new THREE.CylinderGeometry(5.4,5.4,5,6).translate(0,7.5,0),m),new THREE.Mesh(new THREE.BoxGeometry(17,15,13).translate(0,17.5,0),d));
    S.add(shadow,nozzle);
    key=new THREE.DirectionalLight(0xfff1de,2.1);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;key.shadow.normalBias=.6;S.add(key,key.target);
    fetch('models/env.json').then(r=>r.json()).then(e=>{const q=b64(e.d,Uint8Array),f=new Float32Array(e.w*e.h*4);for(let i=0;i<f.length;i+=4){const k=q[i+3]?2**(q[i+3]-136):0;f[i]=q[i]*k;f[i+1]=q[i+1]*k;f[i+2]=q[i+2]*k;f[i+3]=1}
      const t=new THREE.DataTexture(f,e.w,e.h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.flipY=false;t.needsUpdate=true;const g=new THREE.PMREMGenerator(R);S.environment=g.fromEquirectangular(t).texture;g.dispose();t.dispose();views.forEach(v=>v.touch())}).catch(()=>{S.add(new THREE.HemisphereLight(0xffffff,0x444444,2))});
  }catch(e){ok=false}
  const REAL = {'#1bff3f':[.012,.56,.035],'#363b3f':[.016,.017,.019],'#f2f2ee':[.80,.79,.76]};
  const paint = (c,h) => {const r=REAL[h];r?c.setRGB(...r,THREE.LinearSRGBColorSpace):c.set(h)};
  const b64 = (s,A) => new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);

  function decode(d){
    const q=b64(d.p,Uint16Array),n=b64(d.n,Int8Array),P=new Float32Array(q.length),N=new Float32Array(q.length);
    for(let i=0;i<q.length;i+=3){const s=d.size/65535;P[i]=q[i]*s-d.dim[0]/2;P[i+1]=q[i+2]*s;P[i+2]=-(q[i+1]*s-d.dim[1]/2);N[i]=n[i]/127;N[i+1]=n[i+2]/127;N[i+2]=-n[i+1]/127}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));const I=b64(d.i,d.wide?Uint32Array:Uint16Array);g.setIndex(new THREE.BufferAttribute(I,1));
    g.addGroup(0,d.split,0);if(I.length>d.split)g.addGroup(d.split,I.length-d.split,1);return g;
  }
  const load = id => {if(!cache.has(id))cache.set(id,fetch(`models/${id}.json`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(decode).catch(e=>{cache.delete(id);throw e}));return cache.get(id)};
  const FLAT = new Set(['shuriken','oni','snowflake','bone','spinner','cutter','cstar','cheart','cbunny','cdino','ctree','chouse','canes','fish','leash','coaster']);

  class V{
    constructor(cv,o={}){Object.assign(this,{cv,yaw:0,pitch:.26,zoom:1,cut:1,hot:0,wire:0,a:COLORS[0][0],b:COLORS[2][0],flat:false,shade:.5,vy:0,fit:1},o);this.home=this.yaw;this.ctx=cv.getContext('2d');this.grp=new THREE.Group();this.tilt=new THREE.Group();this.grp.add(this.tilt);
      this.seen=false;new IntersectionObserver(e=>{this.seen=e[0].isIntersecting;if(this.seen){this.onseen?.();this.touch()}},{rootMargin:'160px'}).observe(cv);
      new ResizeObserver(()=>this.touch()).observe(cv);views.add(this);this.bind()}
    set(g,flat){this.tilt.clear();this.geo=g;this.flat=!!flat;g.computeBoundingBox();const s=g.boundingBox.getSize(new THREE.Vector3());this.h=s.y;this.size=s;this.minY=g.boundingBox.min.y;
      this.mesh=new THREE.Mesh(g,g.groups.length?mats:mats[0]);this.mesh.castShadow=this.mesh.receiveShadow=true;this.wm=new THREE.Mesh(g,wireM);this.wm.visible=false;this.tilt.add(this.mesh,this.wm);
      if(flat){this.tilt.rotation.x=Math.PI/2;this.tilt.position.set(0,0,-s.y/2);this.H=s.z}else{this.tilt.rotation.x=0;this.tilt.position.set(0,-s.y/2,0);this.H=s.y}
      this.rad=Math.hypot(s.x,s.y,s.z)/2;this.wide=Math.hypot(s.x,flat?s.y:s.z);this.touch();return this}
    async load(id){if(!ok)return this;const it=await load(id).catch(()=>null);if(it)this.set(it,FLAT.has(id));return this}
    touch(){this.dirty=true;wake()}
    bind(){const c=this.cv;let p=new Map(),x0,moved,dist;
      c.addEventListener('pointerdown',e=>{if(p.size>1)return;p.set(e.pointerId,e);x0=e.clientX;moved=0;this.vy=0;this.drag=true;if(e.pointerType!=='touch'||this.both)c.setPointerCapture(e.pointerId)});
      c.addEventListener('pointermove',e=>{const q=p.get(e.pointerId);
        if(!q){if(this.follow&&e.pointerType==='mouse'&&!reduce){const r=c.getBoundingClientRect();this.goal=this.home+((e.clientX-r.left)/r.width-.5)*1.7;this.touch()}return}
        if(p.size===2){const o=[...p.values()].find(z=>z.pointerId!==e.pointerId),d=Math.hypot(e.clientX-o.clientX,e.clientY-o.clientY);if(dist)this.setZoom(this.zoom*d/dist);dist=d;p.set(e.pointerId,e);return}
        const dx=e.clientX-q.clientX,dy=e.clientY-q.clientY;moved+=Math.abs(dx)+Math.abs(dy);this.goal=undefined;this.yaw+=dx*.011;this.vy=dx*.011;if(this.both||e.pointerType==='mouse')this.pitch=Math.max(-.5,Math.min(1.35,this.pitch+dy*.008));p.set(e.pointerId,e);this.touch()});
      const up=e=>{if(!p.has(e.pointerId))return;p.delete(e.pointerId);dist=0;this.drag=p.size>0;if(e.type==='pointerup'&&moved<7)this.tap?.();else if(e.type==='pointerup')this.nudged=true;if(reduce)this.vy=0;this.touch()};
      c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
      c.addEventListener('pointerleave',()=>{if(this.follow&&!p.size&&!this.nudged){this.goal=this.home;this.touch()}});
      c.addEventListener('keydown',e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(k){e.preventDefault();this.goal=undefined;this.yaw+=k[0];this.pitch=Math.max(-.5,Math.min(1.35,this.pitch+k[1]));this.touch()}if(e.key==='Enter'&&this.tap)this.tap()})}
    setZoom(z){this.zoom=Math.max(.6,Math.min(3.2,z));this.touch()}
    step(){let on=false;if(this.goal!==undefined){const d=this.goal-this.yaw;if(Math.abs(d)>.002){this.yaw+=d*.14;on=true}else this.goal=undefined}if(!this.drag&&Math.abs(this.vy)>.0008){this.yaw+=this.vy;this.vy*=.93;on=true}return on}
    draw(scale=Math.min(devicePixelRatio||1,2)){
      const w=Math.round(this.cv.clientWidth*scale),h=Math.round(this.cv.clientHeight*scale);if(!w||!h||!this.geo)return;this.render(w,h);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}else this.ctx.clearRect(0,0,w,h);this.ctx.drawImage(R.domElement,0,R.domElement.height-h,w,h,0,0,w,h)}
    render(w,h){const D=R.domElement;if(D.width<w||D.height<h)R.setSize(Math.max(D.width,w),Math.max(D.height,h),false);R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.setScissorTest(true);
      this.grp.rotation.y=this.yaw;S.add(this.grp);const asp=w/h,t=Math.tan(C.fov*Math.PI/360);
      const need=Math.max((this.H*.56+this.wide*.16)/t,this.wide*.54/t/asp)+this.wide*.3;const d=need/this.zoom/this.fit;C.aspect=asp;C.near=d/50;C.far=d*6;C.position.set(0,Math.sin(this.pitch)*d,Math.cos(this.pitch)*d);C.lookAt(0,0,0);C.updateProjectionMatrix();C.updateMatrixWorld();this.grp.updateMatrixWorld(true);
      paint(U.a.value,this.a);paint(U.b.value,this.b);U.cut.value=this.cut>=1?1e6:this.minY+this.h*this.cut;U.layer.value=Math.max(this.rad/330,(this.flat?.6:3.6)*2*d*t/h);U.hot.value=this.hot;U.soft.value=this.soft??1;
      U.cam.value.copy(C.position).applyMatrix4(new THREE.Matrix4().copy(this.mesh.matrixWorld).invert());
      {const r=this.rad,k=key.shadow.camera;key.position.set(-r*1.5,r*2,r*1.7);k.left=k.bottom=-r*1.1;k.right=k.top=r*1.1;k.near=r*.5;k.far=r*5;k.updateProjectionMatrix();key.shadow.normalBias=r/90}this.wm.visible=this.wire>0;this.mesh.visible=this.wire<1;wireM.opacity=this.wire*.75;
      shadow.visible=!this.flat&&this.pitch>0;shadow.position.y=-this.H/2-.2;shadow.scale.set(this.size.x*1.5,1,this.size.z*1.6);shadow.rotation.y=this.yaw;shadow.material.uniforms.o.value=this.shade;
      nozzle.visible=!!this.head&&this.cut<1;if(nozzle.visible){const y=-this.H/2+this.h*this.cut,k=this.cut*160;nozzle.scale.setScalar(this.rad/62);nozzle.position.set(Math.sin(k*1.3)*this.size.x*.24,y,Math.cos(k)*this.size.z*.22)}
      R.render(S,C);S.remove(this.grp)}
    shot(n=144){if(!ok||!this.geo)return'';this.render(n,n);const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(R.domElement,0,R.domElement.height-n,n,n,0,0,n,n);return c.toDataURL('image/png')}
  }
  let raf=0;const tick=()=>{raf=0;let on=false;for(const v of views)if(v.seen&&(v.dirty||v.vy||v.goal!==undefined)){v.dirty=false;if(v.step()){v.dirty=true;on=true}v.draw()}if(on)wake()};
  const wake=()=>{if(ok&&!raf)raf=requestAnimationFrame(tick)};
  V.ok=()=>ok;V.reduce=reduce;V.geometry=load;return V;
})();
