// Builds personalised objects from text or a link. Shapes are painted in mm on a canvas, traced, then extruded.
const Workshop = (()=>{
  const K=8, c=document.createElement('canvas'), x=c.getContext('2d',{willReadFrequently:true}), PI=Math.PI;
  const FONTS=[['bold','900 100px "Sofia Sans Extra Condensed","Arial Narrow",sans-serif',0],['round','700 100px "Comfortaa",sans-serif',1.5],['hand','400 100px "Mynerve",cursive',5],['classic','800 100px "Alegreya",serif',1.5]];
  const slim=l=>{const k=[l[0]];let a=0;for(let i=1;i<l.length-1;i++){const p=l[a],b=l[i+1],n=Math.hypot(b[0]-p[0],b[1]-p[1])||1;for(let j=a+1;j<=i;j++)if(Math.abs((b[0]-p[0])*(p[1]-l[j][1])-(p[0]-l[j][0])*(b[1]-p[1]))/n>.045){k.push(l[i]);a=i;break}}k.push(l[l.length-1]);return k};
  // box = [x0,y0,x1,y1] in mm, y up. paint() draws white = solid; use erase(x) to cut holes.
  function trace(box,paint){const w=Math.ceil((box[2]-box[0])*K)+8,h=Math.ceil((box[3]-box[1])*K)+8;c.width=w;c.height=h;x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,w,h);x.setTransform(K,0,0,-K,4-box[0]*K,4+box[3]*K);x.fillStyle=x.strokeStyle='#fff';x.lineJoin=x.lineCap='round';paint(x);
    const d=x.getImageData(0,0,w,h).data,s=2,W=Math.floor(w/s),G=Math.floor(h/s),v=(i,j)=>d[(j*s*w+i*s)*4]/255-.5,next=new Map(),mm=(a,b)=>[(a*s-4)/K+box[0],box[3]-(b*s-4)/K];
    const I=(i,j,e)=>{const p=[[i,j,i+1,j],[i+1,j,i+1,j+1],[i,j+1,i+1,j+1],[i,j,i,j+1]][e],a=v(p[0],p[1]),b=v(p[2],p[3]),t=a/(a-b);return mm(p[0]+(p[2]-p[0])*t,p[1]+(p[3]-p[1])*t)},Q=(i,j,e)=>e===0?`h${i},${j}`:e===2?`h${i},${j+1}`:e===3?`v${i},${j}`:`v${i+1},${j}`;
    const T={1:[[3,0]],2:[[0,1]],3:[[3,1]],4:[[1,2]],5:[[3,0],[1,2]],6:[[0,2]],7:[[3,2]],8:[[2,3]],9:[[2,0]],10:[[0,1],[2,3]],11:[[2,1]],12:[[1,3]],13:[[1,0]],14:[[0,3]]};
    for(let j=0;j<G-1;j++)for(let i=0;i<W-1;i++){const m=(v(i,j)>0)|(v(i+1,j)>0)<<1|(v(i+1,j+1)>0)<<2|(v(i,j+1)>0)<<3;if(m&&m<15)for(const[a,b]of T[m])next.set(Q(i,j,a),[I(i,j,a),Q(i,j,b)])}
    const L=[];while(next.size){let k=next.keys().next().value;const l=[];while(next.has(k)){const[p,n]=next.get(k);next.delete(k);l.push(p);k=n}if(l.length>5)L.push(slim(l))}return L}
  const area=l=>l.reduce((s,p,i)=>{const q=l[(i+1)%l.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2;
  const inside=(p,l)=>{let r=false;for(let i=0,j=l.length-1;i<l.length;j=i++)if((l[i][1]>p[1])!==(l[j][1]>p[1])&&p[0]<(l[j][0]-l[i][0])*(p[1]-l[i][1])/(l[j][1]-l[i][1])+l[i][0])r=!r;return r};
  const ex=(shapes,z0,z1)=>shapes.length?new THREE.ExtrudeGeometry(shapes,{depth:z1-z0,bevelEnabled:false,curveSegments:1}).translate(0,0,z0):null;
  function solid(loops,z0,z1){const L=loops.filter(l=>Math.abs(area(l))>.35).map(l=>({l}));for(const a of L)a.d=L.filter(b=>b!==a&&inside(a.l[0],b.l)).length;const V=l=>l.map(p=>new THREE.Vector2(...p));
    return ex(L.filter(o=>o.d%2===0).map(o=>{const s=new THREE.Shape(V(o.l));for(const q of L)if(q.d===o.d+1&&inside(q.l[0],o.l))s.holes.push(new THREE.Path(V(q.l)));return s}),z0,z1)}
  const poly=(P,z0,z1,...H)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(...p)));for(const h of H)s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));return ex([s],z0,z1)};
  const ngon=(n,r,o=0)=>Array.from({length:n},(_,i)=>[r*Math.cos(o+i*2*PI/n),r*Math.sin(o+i*2*PI/n)]);
  const rr=(w,h,r,cx=0,cy=0)=>{const P=[];for(const[sx,sy,a]of[[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]])for(let k=0;k<=8;k++){const t=(a+k*11.25)*PI/180;P.push([cx+sx*(w/2-r)+r*Math.cos(t),cy+sy*(h/2-r)+r*Math.sin(t)])}return P};

  /* small icons, drawn around 0,0 at height 1 */
  const heart=g=>{g.beginPath();for(let i=0;i<=60;i++){const t=i/60*2*PI;g.lineTo(.52*Math.sin(t)**3,.0325*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))+.04)}g.fill()};
  const dot=(g,a,b,r,q=r)=>{g.beginPath();g.ellipse(a,b,r,q,0,0,7);g.fill()};
  const erase=(g,f)=>{const a=g.fillStyle,b=g.strokeStyle;g.fillStyle=g.strokeStyle='#000';f();g.fillStyle=a;g.strokeStyle=b};
  const star=g=>{g.beginPath();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?.22:.52;g.lineTo(r*Math.cos(a),r*Math.sin(a)-.03)}g.fill()};
  const ICONS={none:null,heart,star,paw:g=>{dot(g,0,-.2,.28,.23);dot(g,-.36,.06,.11,.14);dot(g,.36,.06,.11,.14);dot(g,-.14,.3,.12,.16);dot(g,.14,.3,.12,.16)},
    coffee:g=>{g.fillRect(-.42,-.32,.66,.46);g.beginPath();g.ellipse(-.09,-.3,.33,.16,0,PI,0);g.fill();g.lineWidth=.1;g.beginPath();g.arc(.26,-.06,.15,-PI/2,PI/2);g.stroke();g.lineWidth=.085;for(const a of[-.24,.04]){g.beginPath();g.moveTo(a,.22);g.quadraticCurveTo(a+.12,.32,a,.38);g.quadraticCurveTo(a-.06,.44,a+.02,.5);g.stroke()}},
    ball:g=>{dot(g,0,0,.48);erase(g,()=>{g.beginPath();for(let i=0;i<5;i++){const a=PI/2+i*2*PI/5;g.lineTo(.17*Math.cos(a),.17*Math.sin(a))}g.fill();g.lineWidth=.07;for(let i=0;i<5;i++){const a=PI/2+i*2*PI/5;g.beginPath();g.moveTo(.17*Math.cos(a),.17*Math.sin(a));g.lineTo(.5*Math.cos(a),.5*Math.sin(a));g.stroke()}})},
    note:g=>{dot(g,-.24,-.34,.17,.13);dot(g,.24,-.24,.17,.13);g.lineWidth=.1;g.beginPath();g.moveTo(-.11,-.32);g.lineTo(-.11,.36);g.lineTo(.37,.46);g.lineTo(.37,-.22);g.stroke();g.lineWidth=.16;g.beginPath();g.moveTo(-.09,.32);g.lineTo(.35,.41);g.stroke()},
    bolt:g=>{g.beginPath();for(const p of[[.12,.5],[-.3,-.06],[-.04,-.06],[-.12,-.5],[.3,.1],[.03,.1]])g.lineTo(...p);g.fill()}};

  // draws word (and icon) centred in a box of w x h mm; returns the width used
  function fit(g,word,font,w,h,cx,cy,icon,stroke=0){const F=FONTS.find(f=>f[0]===font)||FONTS[0],up=c=>{g.save();c();g.restore()};x.font=F[1];const probe='Hbgyψ',a=x.measureText(probe+word),t=x.measureText(word),A=a.actualBoundingBoxAscent,D=a.actualBoundingBoxDescent,H=A+D,ic=ICONS[icon],gap=ic?H*.12:0,iw=ic?H*.8:0,tw=word?t.width:0,full=tw+iw+(word?gap:0),k=Math.min(w/full,h/H);
    const x0=cx-full*k/2;if(ic)up(()=>{g.translate(x0+iw*k/2,cy);g.scale(iw*k,iw*k);ic(g)});
    const tx=x0+(iw+(word?gap:0))*k,by=cy-(A-D)/2*k;if(word)up(()=>{g.translate(tx,by);g.scale(k,-k);g.font=F[1];g.lineWidth=F[2]+stroke/k;if(g.lineWidth>.2&&(F[2]||stroke))g.strokeText(word,0,0);g.fillText(word,0,0)});return{x0,w:full*k,by,low:word?by-Math.max(0,t.actualBoundingBoxDescent)*k:cy-h/2,h:H*k,ic:ic?[x0+iw*k/2,cy,iw*k]:null}}
  const path=(g,P)=>{g.beginPath();P.forEach(p=>g.lineTo(...p));g.closePath();g.fill()};
  const ring=(g,P,w)=>{g.beginPath();P.forEach(p=>g.lineTo(...p));g.closePath();g.save();g.clip();g.lineWidth=w*2;g.stroke();g.restore()};

  /* products: each returns [[colour 0|1, geometry], ...] with Z up as printed */
  const tagShapes={
    tag:{b:[-34,-14,34,14],t:[48,15,5,0],hole:[-27,0],p:g=>path(g,rr(66,24,7)),r:rr(66,24,7)},
    plate:{b:[-40,-12,40,12],t:[62,13,4,0],hole:[-34.2,0],p:g=>path(g,rr(78,20,3)),r:rr(78,20,3)},
    round:{b:[-24,-24,24,32],t:[33,17,0,-1],hole:[0,25.4],p:g=>{dot(g,0,0,22);dot(g,0,24.5,5.6)},r:ngon(72,22),t1:[34,14,0,3.5],t2:[22,7,0,-9.5]},
    heart:{b:[-28,-28,28,32],t:[34,14,0,4],t1:[35,13,0,7],t2:[20,6,0,-5.5],hole:[0,24.5],p:g=>{g.save();g.scale(51,51);heart(g);g.restore();g.fillRect(-4,10,8,12);dot(g,0,24,5.6)}},
    bone:{b:[-36,-18,36,18],t:[38,12,0,0],hole:[-26.5,7],p:g=>{g.fillRect(-26,-8.5,52,17);for(const a of[-26,26])for(const b of[-7,7])dot(g,a,b,8.6)}},
    house:{b:[-24,-22,24,32],t:[33,15,0,-6],hole:[0,18.5],p:g=>{g.lineWidth=3;const P=[[-19,-18],[19,-18],[19,5],[0,24],[-19,5]];path(g,P);g.beginPath();P.forEach(p=>g.lineTo(...p));g.closePath();g.stroke()}}};
  Object.assign(tagShapes,{
    pom:{b:[-26,-27,26,37],t1:[33,13,0,-1],t2:[20,7,0,-12.5],hole:[0,30],p:g=>{dot(g,0,-3,21);path(g,[[-7,14],[-11,27],[-4.5,21.5],[0,28],[4.5,21.5],[11,27],[7,14]]);dot(g,0,30,5)}},
    xball:{b:[-27,-28,27,37],t1:[36,14,0,0],t2:[22,7,0,-12.5],hole:[0,29],p:g=>{dot(g,0,-3,23);g.fillRect(-6,17,12,7.5);dot(g,0,28.5,5.4)},r:Array.from({length:72},(_,i)=>[23*Math.cos(i*PI/36),23*Math.sin(i*PI/36)-3])},
    xtree:{b:[-33,-36,33,40],t1:[38,11,0,-19],t2:[17,6.5,0,-6],hole:[0,32.5],p:g=>{g.lineWidth=2;for(const[a,b,c]of[[32,15,9],[20,23,-8],[5,30,-27]]){g.beginPath();g.moveTo(0,a);g.lineTo(b,c);g.lineTo(-b,c);g.closePath();g.fill();g.stroke()}g.fillRect(-5,-34,10,9);dot(g,0,32,5.2)}},
    xstar:{b:[-36,-34,36,40],t1:[31,11,0,1],t2:[18,6.5,0,-9.5],hole:[0,31],p:g=>{g.lineWidth=5;g.beginPath();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?16.5:30;g.lineTo(r*Math.cos(a),r*Math.sin(a))}g.closePath();g.fill();g.stroke();dot(g,0,31,5.2)}},
    cross:{b:[-29,-35,29,40],t1:[45,11.5,0,9],t2:[15.5,6,0,-6.5],hole:[0,31],p:g=>{path(g,rr(20,58,4,0,-1));path(g,rr(52,18,4,0,9));dot(g,0,30,5.4)}},
    bear:{b:[-30,-26,30,34],t1:[32,11,0,-2.5],t2:[20,6,0,-13],hole:[0,25],p:g=>{dot(g,0,-2,22.5,20.5);dot(g,-16.5,15,8.5);dot(g,16.5,15,8.5);dot(g,0,24,5.6);g.fillRect(-5,15,10,8)},x:g=>{for(const s of[-1,1]){dot(g,s*7.5,8,1.9);dot(g,s*16.5,15.2,4.2)}}}});
  function key(o){const S=tagShapes[o.style],B=3;let top,base;
    if(!S){const n=[...o.word].length,w=Math.min(74,14+n*8.5),box=[-w/2-16,-18,w/2+8,18],one=(g,s)=>fit(g,o.word,o.font,w,17,0,0,o.icon,s);let m;top=trace(box,g=>{m=one(g,0)});
      base=trace(box,g=>{one(g,5.2);if(m.ic){g.save();g.translate(m.ic[0],m.ic[1]);dot(g,0,0,m.ic[2]*.62);g.restore()}g.fillRect(m.x0-3,-2.4,m.w+3,4.8);dot(g,m.x0-6,0,4.6);erase(g,()=>dot(g,m.x0-6.3,0,2.1))})}
    else{const two=o.line2&&S.t2,t=o.kind==='key'?S.t:two?S.t1:S.t||S.t1;top=trace(S.b,g=>{fit(g,o.word,o.font,t[0],t[1],t[2],t[3],o.icon);if(two)fit(g,o.line2,o.font,...S.t2,'none');S.x?.(g);if(S.r)ring(g,S.r,1.3)});base=trace(S.b,g=>{S.p(g);erase(g,()=>dot(g,...S.hole,2.2))})}
    return[[1,solid(base,0,B)],[0,solid(top,B-.2,B+1.4)]]}
  const front=(g,y,z,rx=PI/2)=>g&&g.rotateX(rx).translate(0,y,z); // face drawn in XY, now looking towards -Y
  function sign(o){const n=[...o.word].length,w=Math.min(190,40+n*17),box=[-w/2-10,-30,w/2+10,34];let m;const top=trace(box,g=>{m=fit(g,o.word,o.font,w,46,0,4,o.icon)});const top_=o.word?m.by:m.low,y=Math.min(m.low,top_)-6;const base=trace(box,g=>{fit(g,o.word,o.font,w,46,0,4,o.icon,1.8);g.fillRect(m.x0-4,y,m.w+8,top_-y+1.5)});return[[1,solid(base,0,12)],[0,solid(top,11.8,16)]]}
  function cards(o){
    if(o.style==='desk'){const P=[[-26,0],[24,0],[24,4],[32,46],[28.4,46],[19,6],[-20,6],[-20,24],[-26,24]].map(p=>[p[0],p[1]]);const body=poly(P,-48,48).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0)));
      const sides=[-48,45].map(a=>poly([[-26,0],[27,0],[28,14],[-20,14],[-26,20]],a,a+3).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0))));
      const t=trace([-47,-12,47,12],g=>{fit(g,o.word,o.font,84,17,0,0,o.icon)});return[[1,body],...sides.map(s=>[1,s]),[0,front(solid(t,-.2,1.2),-26,12)]]}
    const lan=o.style==='badge',W=lan?60:92,H=lan?100:62,iw=lan?55.4:87.4,P=[-W/2,0,W/2,H];
    const face=trace([P[0]-1,-1,P[2]+1,H+1],g=>{path(g,rr(W,H,4,0,H/2));erase(g,()=>{if(lan){path(g,rr(44,58,3,0,55));path(g,rr(15,4,1.9,0,H-6))}else{dot(g,0,H+4,14)}})});
    const back=trace([P[0]-1,-1,P[2]+1,H+1],g=>{path(g,rr(W,H,4,0,H/2));erase(g,()=>{if(lan)path(g,rr(15,4,1.9,0,H-6));else dot(g,0,H+4,14)})});
    const mid=trace([P[0]-1,-1,P[2]+1,H+1],g=>{path(g,rr(W,H,4,0,H/2));erase(g,()=>{g.fillRect(-iw/2,2.4,lan?W:iw,lan?86.4:H);if(lan)path(g,rr(15,4,1.9,0,H-6))})});
    const t=trace([P[0],0,P[2],H],g=>{lan?fit(g,o.word,o.font,50,15,0,13,o.icon):fit(g,o.word,o.font,76,26,0,24,o.icon)});
    const d=1.8+(lan?1.2:3.4),parts=[[1,front(solid(back,-d-1.8,-d),0,0)],[1,front(solid(mid,-d,-1.8),0,0)],[1,front(solid(face,-1.8,0),0,0)],[0,front(solid(t,-.2,1),0,0)]];return parts}
  function pen(o){const H=100,t=2.6;let out,inn,y,w=0,h=44,round=o.style==='round';
    if(round){out=ngon(120,40);inn=ngon(120,40-t);w=74}else if(o.style==='hex'){out=ngon(6,44,0);inn=ngon(6,44-t*1.155,0);y=-44*Math.cos(PI/6);w=38;h=60}else{out=rr(76,76,8);inn=rr(76-2*t,76-2*t,5.6);y=-38;w=62}
    const P=[[1,poly(out,0,3)],[1,poly(out,3,H,inn)]];const g=solid(trace([-w/2-3,-h/2-3,w/2+3,h/2+3],q=>fit(q,o.word,o.font,w,h,0,0,o.icon)),-.3,1.4);if(!g)return P;
    if(round){const a=g.attributes.position,n=g.attributes.normal;for(let i=0;i<a.count;i++){const s=a.getX(i)/40,r=40+a.getZ(i),nx=n.getX(i),nz=n.getZ(i);const v=a.getY(i);a.setXYZ(i,r*Math.sin(s),-r*Math.cos(s),v+H/2);const vy=n.getY(i);n.setXYZ(i,nx*Math.cos(s)+nz*Math.sin(s),nx*Math.sin(s)-nz*Math.cos(s),vy)}P.push([0,g])}else P.push([0,front(g,y,H/2)]);return P}

  /* QR */
  const link=o=>{if(o.type==='wifi'){const q=s=>s.replace(/([\\;,:"])/g,'\\$1');return o.ssid?`WIFI:T:${o.pass?'WPA':'nopass'};S:${q(o.ssid)};${o.pass?`P:${q(o.pass)};`:''};`:''}const u=(o.url||'').trim();return!u?'':/^[a-z][a-z0-9+.-]*:/i.test(u)?u:'https://'+u};
  function matrix(s){qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8']||(t=>[...new TextEncoder().encode(t)]);for(const lv of['Q','M','L'])try{const q=qrcode(0,lv);q.addData(s);q.make();if(q.getModuleCount()>41&&lv!=='L')continue;return q}catch{}return null}
  function qr(o){const s=link(o),q=s&&matrix(s);if(!q)return null;const n=q.getModuleCount(),st=o.style,size=st==='round'?60:st==='stamp'?44:70,mod=size/n,cap=st==='stamp'?'':o.word,quiet=4*mod;const shapes=[];
    const dark=(c,r)=>q.isDark(r,st==='stamp'?n-1-c:c);
    // merge dark cells into rectangles: runs in a row, then equal runs in the rows below
    const used=new Set();for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(!dark(c,r)||used.has(r*n+c))continue;let w=1;while(c+w<n&&dark(c+w,r)&&!used.has(r*n+c+w))w++;let h=1;for(;r+h<n;h++){let ok=true;for(let k=0;k<w;k++)if(!dark(c+k,r+h)||used.has((r+h)*n+c+k)){ok=false;break}if(!ok)break}for(let a=0;a<h;a++)for(let b=0;b<w;b++)used.add((r+a)*n+c+b);
      const e=.02,x0=-size/2+c*mod-e,x1=-size/2+(c+w)*mod+e,y1=size/2-r*mod+e,y0=size/2-(r+h)*mod-e;shapes.push(new THREE.Shape([[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>new THREE.Vector2(...p))))}
    const code=ex(shapes,-.2,st==='stamp'?2:.8),out={mod,text:s};
    if(st==='stamp'){const b=size/2+3;return Object.assign(out,{parts:[[1,poly(rr(2*b,2*b,3),-4,0)],[1,poly(ngon(48,11),-26,-3.9)],[1,poly(ngon(48,15),-38,-26)],[0,code]]})}
    if(st==='round'){const R=Math.max(48,(size/2+quiet)*1.30+(cap?3:0)),cy=cap?4:0;code.translate(0,cy,0);const P=[[1,poly(ngon(120,R),-4,0)],[0,code]];if(cap){const t=solid(trace([-26,-9,26,9],g=>fit(g,cap,o.font,38,8,0,0,o.icon)),-.2,.8);if(t)P.push([0,t.translate(0,cy-size/2-quiet-4.2,0)])}return Object.assign(out,{parts:P,flat:true})}
    const W=size+2*quiet+2,top=cap?20:0,wall=st==='wall',ex2=wall?9:0,foot=wall?0:12,H=size+2*quiet+2+top+ex2*2+foot,cy=(top-foot)/2;const base=trace([-W/2-1,-H/2-1,W/2+1,H/2+1],g=>{path(g,rr(W,H,5));if(wall)erase(g,()=>{dot(g,0,H/2-5.5,2.2);dot(g,0,-H/2+5.5,2.2)})});code.translate(0,-cy,0);
    const P=[[1,solid(base,-4,0)],[0,code]];if(cap){const t=solid(trace([-W/2,-10,W/2,10],g=>fit(g,cap,o.font,W-12,14,0,0,o.icon)),-.2,.8);if(t)P.push([0,t.translate(0,H/2-ex2-top/2-1,0)])}
    if(wall)return Object.assign(out,{parts:P,flat:true});
    const a=-.26,lift=H/2*Math.cos(a)+4,parts=P.map(([k,g])=>[k,g.rotateX(PI/2+a).translate(0,0,lift)]);
    // foot: a wedge with an open slot that the plate slides into
    const yb=H/2*Math.sin(-a),sl=z=>-yb+(z-4)*Math.tan(-a),F=[[-yb-22,0],[-yb+34,0],[-yb+34,5],[sl(16)+8,16],[sl(16)+4.4,16],[sl(4)+4.4,4],[sl(4)-.2,4],[sl(12)-.2,12],[-yb-6,12],[-yb-22,5]];
    parts.push([1,poly(F,-W/2-3,W/2+3).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0)))]);return Object.assign(out,{parts})}


  const FLAT={key:1,sign:1,charm:1,event:1};
  function build(o){o={...o,word:(o.word||'').trim()};if(!o.word&&o.icon==='none'&&o.kind!=='qr')o.word='3D';const r=o.kind==='qr'?qr(o):{parts:{key,sign,cards,pen,charm:key,event:key}[o.kind](o),flat:FLAT[o.kind]};if(!r)return null;
    const parts=r.parts.filter(p=>p[1]).sort((a,b)=>a[0]-b[0]).map(([k,g])=>[k,g.index?g.toNonIndexed():g]);let n=0,na=0;for(const[k,g]of parts){n+=g.attributes.position.count;if(!k)na+=g.attributes.position.count}
    const raw=new Float32Array(n*3),nr=new Float32Array(n*3);let i=0;for(const[,g]of parts){raw.set(g.attributes.position.array,i);nr.set(g.attributes.normal.array,i);i+=g.attributes.position.array.length;g.dispose()}
    const m=Files.measure(raw,true),P=new Float32Array(n*3),N=new Float32Array(n*3);for(let i=0;i<raw.length;i+=3){P[i]=raw[i]-m.min[0]-m.dim[0]/2;P[i+1]=raw[i+2]-m.min[2];P[i+2]=-(raw[i+1]-m.min[1]-m.dim[1]/2);N[i]=nr[i];N[i+1]=nr[i+2];N[i+2]=-nr[i+1]}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));if(na)g.addGroup(0,na,0);if(n>na)g.addGroup(na,n-na,1);
    return{g,m,raw,flat:!!r.flat||o.style==='stamp',mod:r.mod,text:r.text}}
  // width : height contrast of two colours, 1 to 21
  const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};
  const readable=(code,base)=>(lum(base)+.05)/(lum(code)+.05)>=4;
  const ready=()=>Promise.all(FONTS.map(f=>document.fonts?.load(f[1],'ΝίντζαNinja').catch(()=>{})));
  return{build,ready,readable,ICONS:Object.keys(ICONS),FONTS:FONTS.map(f=>f[0])};
})();
