/* Τα τρία 3D του site: το ράφι της αρχικής, ο διαμορφωτής και η γραμμή παραγωγής.
   Χωρίς WebGL η σελίδα δουλεύει όπως πριν, με εικόνες και σχέδια. */
const Steel=(()=>{
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let T,live=[];
 const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
 const ease=(a,b,dt,s=7)=>reduce||Math.abs(a-b)<.0012?b:a+(b-a)*(1-Math.exp(-s*dt));

 /* ---------- διατομές ---------- */
 const circ=(r,n=72)=>[...Array(n)].map((_,i)=>[r*Math.cos(TAU*i/n),r*Math.sin(TAU*i/n)]);
 const rr=(w,h,r)=>{const o=[];[[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]].forEach(([a,b,q])=>{for(let i=0;i<=6;i++){const t=Math.PI/2*(q+i/6);o.push([a*(w/2-r)+r*Math.cos(t),b*(h/2-r)+r*Math.sin(t)])}});return o};
 const rect=(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
 /* {k: είδος προϊόντος, d: διαστάσεις mm, t: πάχος mm, len: μήκος/πλάτος mm} -> σχήμα */
 function profile(k,d,t,len){
  if(k==='p-round'||k==='p-perforated')return{loops:[circ(d[0]/2),circ(Math.max(.5,d[0]/2-t))],w:d[0],h:d[0],round:1,skin:k==='p-perforated'?'perf':''};
  if(k==='p-spiral')return{loops:[circ(d[0]/2,96),circ(d[0]/2-3,96)],w:d[0],h:d[0],round:1,skin:'spiral'};
  if(k==='p-sheets')return{loops:[rect(d[0],t)],w:d[0],h:t,flat:1,len:d[1]};
  if(k==='p-strips')return{loops:[circ(250,110),circ(105,110)],w:500,h:500,round:1,skin:'coil',len};
  const [w,h]=d,ro=Math.min(w,h)*.07+t*.7;return{loops:[rr(w,h,ro),rr(w-2*t,h-2*t,Math.max(.4,ro-t))],w,h};
 }
 /* λεία πλαϊνά + κομμένο πρόσωπο· fade = σκοτείνιασμα προς τα πίσω */
 function geo(loops,L,fade,skin){
  const pos=[],nor=[],uv=[],col=[],idx=[];let v=0;const norm=skin==='perf'||skin==='spiral';
  loops.forEach((lp,li)=>{
   let area=0;lp.forEach((p,i)=>{const q=lp[(i+1)%lp.length];area+=p[0]*q[1]-q[0]*p[1]});
   if((area>0)===(li>0))lp=lp.slice().reverse();
   const n=lp.length,N=lp.map((p,i)=>{const q=lp[(i+1)%n],x=q[1]-p[1],y=p[0]-q[0],l=Math.hypot(x,y)||1;return[x/l,y/l]});
   const mix=(a,b)=>{if(a[0]*b[0]+a[1]*b[1]<.8)return b;const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);return[x/l,y/l]};
   const tot=lp.reduce((s,p,i)=>s+Math.hypot(p[0]-lp[(i+1)%n][0],p[1]-lp[(i+1)%n][1]),0),outer=norm?Math.PI*(Math.max(...loops[0].map(p=>p[0]))*2):1;
   let per=0;
   for(let i=0;i<n;i++){
    const p=lp[i],q=lp[(i+1)%n],a=mix(N[(i+n-1)%n],N[i]),b=mix(N[(i+1)%n],N[i]),e=Math.hypot(q[0]-p[0],q[1]-p[1]);
    for(const[s,m,u]of[[p,a,per],[q,b,per+e]])for(const z of[0,-L]){
     pos.push(s[0],s[1],z);nor.push(m[0],m[1],0);
     /* οι τρύπες πρέπει να πέφτουν στο ίδιο σημείο μέσα και έξω, άρα u = ποσοστό περιμέτρου */
     if(norm){const f=u/tot,g=li?1-f:f;uv.push(skin==='perf'?g*Math.max(6,Math.round(outer/.16)):g,skin==='perf'?z/.16:z/(outer*.3))}else uv.push(u*.5,z*.16);
     const k=z?1-fade:(li?1-fade*.55:1);col.push(k,k,k)}
    idx.push(v,v+1,v+2,v+1,v+3,v+2);v+=4;per+=e}
  });
  const side=idx.length,V=a=>a.map(p=>new T.Vector2(p[0],p[1])),all=loops.flat(),f=T.ShapeUtils.triangulateShape(V(loops[0]),loops.slice(1).map(V)),R=Math.max(...loops[0].map(p=>p[0]))*2;
  for(const z of[0,-L]){all.forEach(p=>{pos.push(p[0],p[1],z);nor.push(0,0,z?-1:1);uv.push(p[0]/R+.5,p[1]/R+.5);const k=z?1-fade:1;col.push(k,k,k)});
   f.forEach(([a,b,c])=>{const A=all[a],B=all[b],C=all[c],ccw=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>0;(ccw!==!!z)?idx.push(v+a,v+b,v+c):idx.push(v+a,v+c,v+b)});v+=all.length}
  const g=new T.BufferGeometry();[['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]].forEach(([n,a,s])=>g.setAttribute(n,new T.Float32BufferAttribute(a,s)));
  g.setIndex(idx);g.addGroup(0,side,0);g.addGroup(side,idx.length-side,1);return g;
 }
 const scaled=(p,k)=>p.loops.map(l=>l.map(q=>[q[0]*k,q[1]*k]));

 /* ---------- υφές ---------- */
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
 let TX;
 function textures(){
  if(TX)return TX;let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;
  const lines=(n,al)=>cv(256,256,g=>{g.fillStyle='#a8a8a8';g.fillRect(0,0,256,256);for(let i=0;i<n;i++){g.fillStyle=`rgba(${R()>.5?'255,255,255':'40,40,40'},${.03+R()*al})`;g.fillRect(R()*256,R()*256-40,.6+R()*2.2,30+R()*160)}});
  TX={grain:lines(700,.07),brush:lines(2600,.2),
   rough:cv(256,256,g=>{g.fillStyle='#aaa';g.fillRect(0,0,256,256);for(let i=0;i<9000;i++){const v=140+R()*60|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(R()*256,R()*256,1.5,1.5)}}),
   perf:cv(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#000';g.beginPath();g.arc(32,32,17,0,TAU);g.fill()}),
   spiral:cv(256,256,(g,w)=>{g.fillStyle='#808080';g.fillRect(0,0,w,w);for(const o of[-w,0,w]){for(const[lw,c]of[[20,'#5a5a5a'],[12,'#ffffff']]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();g.moveTo(-20,o-20);g.lineTo(w+20,o+w+20);g.stroke()}}}),
   coil:cv(512,512,g=>{g.fillStyle='#d4dbe2';g.fillRect(0,0,512,512);for(let r=104;r<258;r+=3.1){g.strokeStyle=`rgba(20,34,50,${.25+R()*.45})`;g.lineWidth=.8+R()*.9;g.beginPath();g.arc(256,256,r,0,TAU);g.stroke()}})};
  TX.rough.repeat.set(5,14);return TX;
 }
 /* φινίρισμα -> υλικό */
 const FIN={weld:[0xaab4be,.36,'grain'],brush:[0xb4bcc4,.5,'brush'],grit:[0xc3cad1,.24,'grain'],mirror:[0xe6ebf0,.035,''],scotch:[0xa2abb4,.66,'rough'],'2B':[0xaeb7c0,.46,'rough'],'2K':[0xb9c1c9,.4,'brush'],'2R':[0xe6ebf0,.05,''],'1D':[0x858d95,.8,'rough']};
 function metal(fin,skin){
  const X=textures(),[c,r,x]=FIN[fin]||FIN.weld,o={color:c,metalness:1,roughness:r,vertexColors:true};if(x&&skin!=='coil')o.roughnessMap=X[x];
  if(x==='brush'){o.bumpMap=X.brush;o.bumpScale=.5}
  if(skin==='perf'){o.alphaMap=X.perf;o.alphaTest=.5;o.side=T.DoubleSide;delete o.roughnessMap;delete o.bumpMap}
  if(skin==='spiral'){o.bumpMap=X.spiral;o.bumpScale=5;delete o.roughnessMap}
  const cap={color:0xdde4ea,metalness:.85,roughness:.34,vertexColors:true};if(skin==='coil')Object.assign(cap,{map:X.coil,metalness:.6,roughness:.4});
  return[new T.MeshStandardMaterial(o),new T.MeshStandardMaterial(cap)];
 }

 function kit(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  const env=new T.Scene(),P=(w,h,x,y,z,e,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(e),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
  env.background=new T.Color(.05,.085,.13);P(8,3,-4,8,3,12);P(1.4,10,9,2,3,8,0xe8f3ff);P(5,6,-9,2,1,4,0xbfe0ff);P(3,5,-5,3,10,2.6);P(2,5,6,3,10,1.8);P(14,2,0,5,-10,4,0xd8e8ff);P(7,5,7,1.6,-8,2.2,0xcfe6ff);P(7,5,-7,1.6,-8,2.2,0xcfe6ff);P(20,20,0,-8,0,.16,0x9fc4ea);
  const pm=new T.PMREMGenerator(r),s=new T.Scene();s.environment=pm.fromScene(env,.02).texture;pm.dispose();
  const m=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const M={blue:m(0x2f6d9f,.38,.1),dark:m(0x12304f,.45,.1),sky:m(0x8fd3ff,.4,.05),grey:m(0x9aa8b6,.35,.9)};
  const sun=new T.DirectionalLight(0xffffff,1.7);sun.position.set(-4,9,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=5;Object.assign(sun.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:1,far:26});s.add(sun,sun.target);
  const fl=new T.Mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.42}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;s.add(fl);
  const add=(g,mt,x,y,z,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,mt);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;s.add(q);return q};
  const k={r,s,fl,sun,M,add,W:1,H:1,off:0};live.push(k);return k;
 }
 /* σχεδιάζει μόνο όταν κάτι κινείται */
 function loop(k,step,draw){let on=0,last=0;const f=t=>{if(k.off)return;const dt=Math.min(.1,(t-last)/1000||.016);last=t;const more=step(dt);draw();if(more)requestAnimationFrame(f);else on=0};
  const go=()=>{if(!on&&!k.off){on=1;last=performance.now();requestAnimationFrame(f)}};
  k.ro=new ResizeObserver(()=>{if(k.off)return;const c=k.r.domElement;k.W=c.clientWidth||1;k.H=c.clientHeight||1;k.r.setSize(k.W,k.H,false);draw()});k.ro.observe(k.r.domElement);return go}
 /* η σελίδα αλλάζει χωρίς φόρτωση, άρα το 3D της προηγούμενης πρέπει να αποδεσμεύεται */
 function clear(){live.forEach(k=>{k.off=1;k.ro&&k.ro.disconnect();k.io&&k.io.disconnect();k.s.traverse(o=>{o.geometry&&o.geometry.dispose();[].concat(o.material||[]).forEach(m=>m.dispose())});k.s.environment.dispose();k.r.dispose();k.r.forceContextLoss()});live=[]}
 const drag=(c,get,set,go)=>{let d=null;
  c.addEventListener('pointerdown',e=>{d={x:e.clientX,y:e.clientY,a:get(),m:0}});
  c.addEventListener('pointermove',e=>{if(!d||!e.buttons)return;const dx=e.clientX-d.x;if(!d.m&&Math.abs(dx)>6){d.m=1;c.setPointerCapture(e.pointerId)}if(d.m){set(d.a,dx,e.pointerType==='mouse'?e.clientY-d.y:0);go()}});
  const end=()=>{const m=d&&d.m;d=null;return m};c.addEventListener('pointercancel',end);return end};

 /* ============ ράφι ============ */
 function rack(canvas,items,onPick){
  const k=kit(canvas),{s,M,add,r}=k,cam=new T.PerspectiveCamera(27,1,.5,60),K=1/250,L=6.4,picks=[],Y=[.16,1.72,2.86],B=(w,h,d)=>new T.BoxGeometry(w,h,d);
  for(const z of[-.1,-5.7]){
   for(const x of[-2.3,2.3]){add(B(.2,4.05,.24),M.blue,x,2.03,z);add(B(.42,.05,.5),M.dark,x,.03,z);for(let y=.5;y<3.9;y+=.28)if(!z||z>-1)add(B(.07,.1,.01),M.dark,x,y,z+.121)}
   for(const y of Y)add(B(4.4,.14,.2),M.sky,0,y-.08,z).material=y>1?M.blue:M.dark;
  }
  for(const x of[-2.3,2.3]){add(B(.1,.1,5.4),M.blue,x,3.95,-2.9);add(B(.1,.1,5.4),M.blue,x,.5,-2.9)}
  const o=new T.Object3D();let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  items.forEach((it,id)=>{
   const p=profile(it.k,it.d,it.t,it.len),q=K*(it.zoom||1),len=it.L||L,w=p.w*q,h=p.h*q,sp=it.spots(w,h),mt=metal(it.fin||'weld',p.skin),hot=mt.map(m=>{const c=m.clone();c.emissive=new T.Color(0x1e8fe0);c.emissiveIntensity=.42;return c});
   const g=geo(scaled(p,q),len,p.skin==='coil'?.2:.8,p.skin),im=new T.InstancedMesh(g,mt,Math.max(1,sp.length-1));im.count=sp.length-1;im.castShadow=im.receiveShadow=true;let n=0,me;
   sp.forEach(([x,y,z0=0],i)=>{const z=.3+rnd()*.1+z0;if(i===it.pick){me=new T.Mesh(g,mt);me.position.set(it.at+x,Y[it.level]+y,z);me.castShadow=me.receiveShadow=true;return}o.position.set(it.at+x,Y[it.level]+y,z);o.updateMatrix();im.setMatrixAt(n++,o.matrix)});
   im.userData.id=me.userData.id=id;s.add(im,me);picks.push({im,me,mt,hot,z0:me.position.z,z:0});
  });
  let sel=-1,hov=-1,yaw=-.36,pitch=.1,ty=yaw;
  const go=loop(k,dt=>{let more=0;picks.forEach((p,i)=>{const z=ease(p.z,i===sel?2.1:i===hov?.4:0,dt);if(z!==p.z)more=1;p.z=z;p.me.position.z=p.z0+z});const a=ease(yaw,ty,dt,5);if(a!==yaw)more=1;yaw=a;return more},
   ()=>{const a=k.W/k.H,d=Math.max(10.3,14.3/a),c=new T.Vector3(0,1.98,.3);cam.aspect=a;cam.position.set(c.x+Math.sin(yaw)*Math.cos(pitch)*d,c.y+Math.sin(pitch)*d,c.z+Math.cos(yaw)*Math.cos(pitch)*d);cam.lookAt(c);cam.updateProjectionMatrix();r.render(s,cam)});
  const ray=new T.Raycaster(),at=e=>{const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const q=ray.intersectObjects(picks.flatMap(p=>[p.im,p.me]))[0];return q?q.object.userData.id:-1};
  const end=drag(canvas,()=>ty,(a,dx)=>{ty=clamp(a-dx*.004,-.62,.62)},go);
  canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)return;const h=at(e);if(h!==hov){hov=h;canvas.style.cursor=h<0?'grab':'pointer';go()}});
  canvas.addEventListener('pointerup',e=>{if(!end()){const i=at(e);if(i>=0)onPick(i)}});
  canvas.addEventListener('pointerleave',()=>{if(hov>=0){hov=-1;go()}});
  return{select(i){picks.forEach((p,n)=>p.me.material=n===i?p.hot:p.mt);sel=i;go()}};
 }

 /* ============ διαμορφωτής ============ */
 function piece(canvas,labels){
  const k=kit(canvas),{s,fl,r}=k,cam=new T.PerspectiveCamera(26,1,.1,80),G=new T.Group();s.add(G);
  const lines=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x8fd3ff}));G.add(lines);
  const bead=new T.Mesh(new T.CylinderGeometry(1,1,1,10),new T.MeshStandardMaterial({color:0x8a7a63,metalness:.9,roughness:.55}));bead.rotation.x=Math.PI/2;G.add(bead);
  let mesh,yaw=-.95,pitch=.3,ty=-.6,tp=pitch,R=2,tR=2,an=[];
  function set(q){
   const p=profile(q.k,q.d,q.t,q.len),z=.8+.35*q.pos;let f,L;
   if(p.flat){f=3/6000*(.55+.45)*1.05;f=2.9/Math.max(p.len,3200);L=p.len*f}
   else if(p.skin==='coil'){f=1.5/500;L=clamp(p.len*f,.03,3)}
   else{f=z/Math.max(p.w,p.h);L=p.skin==='spiral'?2.6:3}
   const loops=p.flat?[rect(p.w*f,Math.max(.012,q.t*f))]:scaled(p,f),w=p.w*f,h=p.flat?Math.max(.012,q.t*f):p.h*f;
   if(mesh){G.remove(mesh);mesh.geometry.dispose();mesh.material.forEach(m=>m.dispose())}
   mesh=new T.Mesh(geo(loops,L,.1,p.skin),metal(q.fin,p.skin));mesh.position.z=L/2;mesh.castShadow=mesh.receiveShadow=true;G.add(mesh);
   bead.visible=q.fin==='weld'&&!p.flat&&!p.skin;const br=Math.max(.008,q.t*f*.32);bead.scale.set(br,L,br*.6);bead.position.set(0,h/2,0);
   fl.position.y=-h/2-.004;tR=Math.max(1.35,Math.hypot(w,h,L)/2*1.04);
   const e=.13,F=L/2+.01,Q=[],sg=(a,b)=>Q.push(...a,...b),x=-w/2-e;an=[];
   if(p.skin!=='coil'&&!p.flat){sg([x,-h/2,F],[x,h/2,F]);sg([x-.05,-h/2,F],[x+.05,-h/2,F]);sg([x-.05,h/2,F],[x+.05,h/2,F]);an.push([[x,h/2+.05,F],q.lab[0],'t'])}
   if(!p.round){const y=-h/2+.002,g=F+e;sg([-w/2,y,g],[w/2,y,g]);sg([-w/2,y,g-.05],[-w/2,y,g+.05]);sg([w/2,y,g-.05],[w/2,y,g+.05]);an.push([[0,y,g+.05],q.lab[1],'b'])}
   if(p.flat||p.skin==='coil'){const X=w/2*(p.flat?1:.72)+e,y=-h/2+.002;sg([X,y,L/2],[X,y,-L/2]);sg([X-.05,y,L/2],[X+.05,y,L/2]);sg([X-.05,y,-L/2],[X+.05,y,-L/2]);an.push([[X+.05,y,0],q.lab[2],'r'])}
   lines.geometry.dispose();lines.geometry=new T.BufferGeometry();lines.geometry.setAttribute('position',new T.Float32BufferAttribute(Q,3));
   labels.replaceChildren(...an.map(a=>{const d=document.createElement('span');d.className=a[2];d.textContent=a[1];return d}));go();
  }
  const go=loop(k,dt=>{const a=ease(yaw,ty,dt,6),b=ease(pitch,tp,dt,8),c=ease(R,tR,dt,6),m=a!==yaw||b!==pitch||c!==R;yaw=a;pitch=b;R=c;return m},
   ()=>{const a=k.W/k.H,d=R/Math.sin(cam.fov*Math.PI/360)/Math.min(1,a*.92)*.9;cam.aspect=a;cam.position.set(-Math.sin(yaw)*Math.cos(pitch)*d,Math.sin(pitch)*d,Math.cos(yaw)*Math.cos(pitch)*d);cam.lookAt(0,0,0);cam.updateProjectionMatrix();r.render(s,cam);
    [...labels.children].forEach((el,i)=>{if(!an[i])return;const q=new T.Vector3().fromArray(an[i][0]).project(cam);el.style.transform=`translate(${clamp((q.x+1)/2*k.W,46,k.W-(an[i][2]==='r'?88:40))}px,${clamp((1-q.y)/2*k.H,16,k.H-16)}px)`})});
  let p0=0;canvas.addEventListener('pointerdown',()=>p0=tp);
  const end=drag(canvas,()=>ty,(a,dx,dy)=>{ty=clamp(a+dx*.009,-1.5,1.5);tp=clamp(p0+dy*.006,.04,1.25);if(!reduce){yaw=ty;pitch=tp}},go);canvas.addEventListener('pointerup',end);
  canvas.addEventListener('keydown',e=>{const d={ArrowLeft:-.18,ArrowRight:.18}[e.key];if(d){ty=clamp(ty+d,-1.5,1.5);e.preventDefault();go()}});
  return{set};
 }

 /* ============ γραμμή παραγωγής: λωρίδα -> σωλήνας ============ */
 function mill(canvas,onMove){
  const k=kit(canvas),{s,M,add,r,fl,sun}=k,cam=new T.PerspectiveCamera(25,1,.5,80),D=.86,W=Math.PI*D,X0=-4.7,F0=-3.7,XW=.1,XE=1.75,XS=3.1,X1=5.6,th=.035;
  r.localClippingEnabled=true;fl.position.y=-.95;sun.shadow.camera.left=-8;sun.shadow.camera.right=8;sun.shadow.camera.updateProjectionMatrix();
  const ang=x=>Math.max(.001,smooth((x-F0)/(XW-.25-F0))*TAU*.9995);
  const pA=new T.Plane(new T.Vector3(-1,0,0),X0),pB=new T.Plane(new T.Vector3(-1,0,0),X0),X=textures(),grain=X.grain.clone();grain.needsUpdate=true;
  const mat=pl=>new T.MeshStandardMaterial({color:0xb4bdc6,metalness:1,roughness:.4,roughnessMap:grain,side:T.DoubleSide,clippingPlanes:[pl],clipShadows:true});
  function sheet(a,b,nx,pl){const n=56,P=[],N=[],U=[],I=[];let v=0;
   for(const w of[0,1])for(let i=0;i<=nx;i++){const x=a+(b-a)*i/nx,t=ang(x),R=W/t;for(let j=0;j<=n;j++){const q=(j/n-.5)*t,rr=R-(w?th:0),g=w?1:-1;P.push(x,R-rr*Math.cos(q),rr*Math.sin(q));N.push(0,g*Math.cos(q),-g*Math.sin(q));U.push(j/n*W*.5,x*.16)}}
   for(const w of[0,1])for(let i=0;i<nx;i++)for(let j=0;j<n;j++){v=w*(nx+1)*(n+1)+i*(n+1)+j;I.push(v,v+n+1,v+1,v+1,v+n+1,v+n+2)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const m=new T.Mesh(g,mat(pl));m.castShadow=m.receiveShadow=true;s.add(m);return m}
  sheet(X0,XS,120,pA);const cut=sheet(XS,X1,2,pB);cut.material.roughnessMap=null;
  const tint=pl=>new T.MeshStandardMaterial({color:0x9c7b4a,metalness:.9,roughness:.45,clippingPlanes:[pl]});
  const seam=new T.CylinderGeometry(.022,.022,1,8);
  const s1=new T.Mesh(seam,tint(pA));s1.rotation.z=Math.PI/2;s1.scale.y=XS-XW;s1.position.set((XS+XW)/2,D,0);s.add(s1);
  const s2=new T.Mesh(seam,tint(pB));s2.rotation.z=Math.PI/2;s2.scale.y=X1-XS;s2.position.set((X1+XS)/2,D,0);s2.material.transparent=true;s.add(s2);
  /* ρολό */
  const cR=1.15,cm=metal('2B','coil'),coil=new T.Group(),cg=new T.Mesh(geo([circ(cR,110),circ(cR*.42,110)],W,0,'coil'),cm);cg.position.z=W/2;cg.castShadow=cg.receiveShadow=true;coil.add(cg);coil.position.set(X0,cR,0);s.add(coil);
  const cy=(rad,len,m,x,y,z,ax)=>add(new T.CylinderGeometry(rad,rad,len,36),m,x,y,z,ax==='z'?Math.PI/2:0,0,ax==='x'?Math.PI/2:0);
  cy(cR*.41,W+.3,M.dark,X0,cR,0,'z');for(const z of[-1.62,1.62]){add(new T.BoxGeometry(.3,2.2,.16),M.blue,X0,.15,z)}
  /* ράουλα */
  const rolls=[];[-3.55,-2.75,-1.95,-1.2,-.55].forEach((x,i)=>{const t=ang(x),R=W/t,hw=t/2<Math.PI/2?R*Math.sin(t/2):R,w=i<2?hw*2+.3:Math.min(hw*2,1.3);
   rolls.push(cy(.2,w,M.grey,x,-.21,0,'z'));if(i<2)rolls.push(cy(.2,w*(i?.45:1),M.grey,x,.24,0,'z'));
   if(i>1)for(const z of[-1,1])rolls.push(cy(.17,.72,M.grey,x,.4+(i>2?.06:.1),z*(hw+.18)));
   for(const z of[-1,1])add(new T.BoxGeometry(.26,i<2?1.15:.62,.1),M.blue,x,i<2?-.38:-.63,z*(i<2?w/2+.06:hw+.18));add(new T.BoxGeometry(.4,.06,(i<2?w:hw*2)+.7),M.dark,x,-.92,0)});
  /* πυρσός */
  add(new T.BoxGeometry(.16,2.9,.16),M.blue,XW,.5,-1.05);add(new T.BoxGeometry(.16,.14,1.1),M.blue,XW,1.9,-.55);cy(.1,.5,M.dark,XW,1.68,0);add(new T.CylinderGeometry(.1,.035,.24,24),M.grey,XW,1.32,0);
  const glowT=cv(128,128,g=>{const q=g.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.14,'rgba(190,232,255,.95)');q.addColorStop(.4,'rgba(60,160,255,.35)');q.addColorStop(1,'rgba(40,140,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
  const glow=new T.Sprite(new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));glow.position.set(XW,D+.12,0);s.add(glow);
  const arc=new T.PointLight(0x8fd3ff,0,5);arc.position.set(XW,D+.35,.25);s.add(arc);
  /* Eddy Current */
  const ring=add(new T.TorusGeometry(D/2+.2,.12,20,60),M.dark,XE,D/2,0,0,Math.PI/2,0);ring.scale.z=2;add(new T.BoxGeometry(.4,.75,.5),M.blue,XE,-.57,0);
  const lamp=add(new T.SphereGeometry(.085,20,14),new T.MeshStandardMaterial({color:0x23405e,emissive:0x35e08a,emissiveIntensity:0}),XE,D+.42,0);
  /* πριόνι */
  const saw=new T.Group(),bl=new T.Mesh(new T.CylinderGeometry(.62,.62,.025,60),M.grey);bl.rotation.z=Math.PI/2;bl.castShadow=true;const hub=new T.Mesh(new T.CylinderGeometry(.16,.16,.3,24),M.blue);hub.rotation.z=Math.PI/2;
  const mark=new T.Mesh(new T.BoxGeometry(.03,.1,.9),M.dark);saw.add(bl,hub,mark);s.add(saw);add(new T.BoxGeometry(.18,3.4,.18),M.blue,XS,.75,-1.15);
  for(const x of[2.5,4.1,5])cy(.16,1,M.grey,x,-.17,0,'z'),add(new T.BoxGeometry(.2,.6,.5),M.blue,x,-.63,0);
  /* σπίθες στην κοπή */
  const NS=60,sp=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xffc27a,size:.055,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sp.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(NS*3).fill(-50),3));sp.frustumCulled=false;s.add(sp);const sv=[...Array(NS)].map(()=>({l:0}));
  /* p: 0 ρολό · .5 συγκόλληση · .68 έλεγχος · .84 κοπή · 1 φινίρισμα */
  let p=0,to=0,play=0,yaw=.42,ty=.42,time=0;const base=new T.Color(0xb4bdc6),shine=new T.Color(0xeaf0f5);
  const lead=q=>q<.5?X0+.2+(XW+.1-X0-.2)*q/.5:q<.68?XW+.1+(XE+.3-XW-.1)*(q-.5)/.18:q<.8?XE+.3+(X1-XE-.3)*(q-.68)/.12:X1;
  const go=loop(k,dt=>{
   time+=dt;if(play){to=Math.min(1,to+dt/9);if(to>=1)play=0}
   const q=play?to:ease(p,to,dt,8),mv=q!==p;p=q;const x=lead(p),c=clamp((p-.8)/.05,0,1),up=clamp((p-.87)/.03,0,1),gap=smooth((p-.88)/.05)*.45,pol=smooth((p-.92)/.07);
   pA.constant=Math.min(x,XS);cut.visible=s2.visible=x>XS;cut.position.x=gap;s2.position.x=(X1+XS)/2+gap;pB.constant=x+gap+.001;
   grain.offset.y=-(x-X0)*.16;coil.rotation.z=(x-X0)/cR;rolls.forEach((o,i)=>o.rotateY(mv?.12:0));
   const w=x>XW&&p<.8,fk=reduce?1:.85+.15*Math.sin(time*47)*Math.sin(time*31);glow.visible=w;glow.scale.setScalar(1.15*fk);arc.intensity=w?16*fk:0;
   lamp.material.emissiveIntensity=x>XE+.25?2.4:0;
   saw.position.set(XS+.012,D+.95-(c-up)*.95,0);saw.rotation.x+=dt*(p>.78&&p<.91?22:0);
   const a=sp.geometry.attributes.position,cutting=p>.815&&p<.872&&!reduce;let alive=0;sv.forEach((o,i)=>{if(o.l<=0&&cutting&&Math.random()<.35)Object.assign(o,{l:.35+Math.random()*.4,x:XS,y:.55,z:.25,vx:(Math.random()-.5)*1.2,vy:Math.random()*1.8,vz:2+Math.random()*2.5});if(o.l>0){alive=1;o.l-=dt;o.vy-=6*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;a.setXYZ(i,o.x,o.y,o.z)}else a.setXYZ(i,0,-50,0)});a.needsUpdate=true;
   cut.material.roughness=.4-.27*pol;cut.material.color.lerpColors(base,shine,pol);s2.material.opacity=1-pol;s2.visible=s2.visible&&pol<1;
   const y=ease(yaw,ty,dt,6),m2=y!==yaw;yaw=y;onMove(p,!!play);
   return k.seen!==0&&(play||mv||m2||alive||(w&&!reduce)||cutting);
  },()=>{const a=k.W/k.H,far=clamp((a-1.1)/1.1,0,1),x=lead(p),cx=(1-far)*clamp(x-.4,-3.4,4)+far*.35,d=12.9,c=new T.Vector3(cx,.35,0),pi=.36;cam.aspect=a;cam.position.set(c.x+Math.sin(yaw)*Math.cos(pi)*d,c.y+Math.sin(pi)*d,c.z+Math.cos(yaw)*Math.cos(pi)*d);cam.lookAt(c);cam.updateProjectionMatrix();r.render(s,cam)});
  const end=drag(canvas,()=>ty,(a,dx)=>{ty=clamp(a-dx*.004,-.3,.95)},go);canvas.addEventListener('pointerup',end);
  k.io=new IntersectionObserver(e=>{k.seen=e[0].isIntersecting?1:0;if(k.seen)go()});k.io.observe(canvas);
  return{to(q){play=0;to=clamp(q,0,1);go()},play(){if(reduce){to=1;go();return}if(p>=.995||to>=1)p=to=0;to=p;play=1;go()},stop(){play=0;to=p},jump(q){play=0;p=to=q;go()}};
 }
 let pr;
 const load=()=>pr||(pr=import(new URL('vendor/three.module.min.js',document.baseURI).href).catch(()=>import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js')).then(m=>{T=m}));
 return{load,rack,piece,mill,clear,reduce};
})();
