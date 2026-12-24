// Reads STL, OBJ and 3MF in the browser. Returns a flat list of triangle corners in mm (Z up).
const Files = (()=>{
  function stl(buf){
    const d=new DataView(buf);if(buf.byteLength>=84){const n=d.getUint32(80,true);if(84+n*50===buf.byteLength||(84+n*50<buf.byteLength&&n>0&&!head(buf).startsWith('solid'))){const P=new Float32Array(n*9);for(let i=0,o=84;i<n;i++,o+=50)for(let k=0;k<9;k++)P[i*9+k]=d.getFloat32(o+12+k*4,true);return P}}
    const o=[],re=/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g,t=new TextDecoder().decode(buf);let m;while(m=re.exec(t))o.push(+m[1],+m[2],+m[3]);return new Float32Array(o);
  }
  const head=b=>new TextDecoder().decode(b.slice(0,80)).trim().toLowerCase();
  function obj(buf){const v=[],o=[];for(const l of new TextDecoder().decode(buf).split('\n')){const p=l.trim().split(/\s+/);if(p[0]==='v')v.push([+p[1],+p[2],+p[3]]);else if(p[0]==='f'){const f=p.slice(1).map(s=>{const i=parseInt(s);return v[i<0?v.length+i:i-1]});for(let i=2;i<f.length;i++)o.push(...f[0],...f[i-1],...f[i])}}return new Float32Array(o)}
  async function unzip(buf){const d=new DataView(buf),u=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('zip');let o=d.getUint32(e+16,true);const n=d.getUint16(e+10,true),out={};
    for(let i=0;i<n;i++){const m=d.getUint16(o+10,true),cs=d.getUint32(o+20,true),nl=d.getUint16(o+28,true),xl=d.getUint16(o+30,true),cl=d.getUint16(o+32,true),lo=d.getUint32(o+42,true),name=new TextDecoder().decode(u.subarray(o+46,o+46+nl));
      if(/\.model$/i.test(name)){const s=lo+30+d.getUint16(lo+26,true)+d.getUint16(lo+28,true),raw=u.slice(s,s+cs);out['/'+name.replace(/^\//,'')]=m===0?new TextDecoder().decode(raw):await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}
      o+=46+nl+xl+cl}return out}
  async function mf(buf){const files=await unzip(buf),docs={};for(const k in files)docs[k]=new DOMParser().parseFromString(files[k],'application/xml');
    const main=Object.keys(docs).find(k=>/3dmodel\.model$/i.test(k)&&docs[k].getElementsByTagNameNS('*','build')[0]?.children.length)||Object.keys(docs)[0];if(!main)throw Error('3mf');
    const unit={micron:.001,millimeter:1,centimeter:10,inch:25.4,foot:304.8,meter:1000}[docs[main].documentElement.getAttribute('unit')||'millimeter']||1,out=[];
    const tm=s=>s?s.trim().split(/\s+/).map(Number):[1,0,0,0,1,0,0,0,1,0,0,0],ap=(p,m)=>[p[0]*m[0]+p[1]*m[3]+p[2]*m[6]+m[9],p[0]*m[1]+p[1]*m[4]+p[2]*m[7]+m[10],p[0]*m[2]+p[1]*m[5]+p[2]*m[8]+m[11]];
    const path=(el,f)=>[...el.attributes].find(a=>a.localName==='path')?.value||f;
    const walk=(f,id,st,depth)=>{if(depth>8||!docs[f])return;const ob=[...docs[f].getElementsByTagNameNS('*','object')].find(o=>o.getAttribute('id')===id);if(!ob)return;
      const V=[...ob.getElementsByTagNameNS('*','vertex')].map(v=>st.reduce(ap,[+v.getAttribute('x'),+v.getAttribute('y'),+v.getAttribute('z')]).map(x=>x*unit));
      for(const t of ob.getElementsByTagNameNS('*','triangle'))for(const k of['v1','v2','v3'])out.push(...V[+t.getAttribute(k)]);
      for(const c of ob.getElementsByTagNameNS('*','component'))walk(path(c,f),c.getAttribute('objectid'),[tm(c.getAttribute('transform')),...st],depth+1)};
    for(const i of docs[main].getElementsByTagNameNS('*','item'))walk(path(i,main),i.getAttribute('objectid'),[tm(i.getAttribute('transform'))],0);return new Float32Array(out)}
  function measure(P,quick){const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];let vol=0,area=0;for(let i=0;i<P.length;i++){const k=i%3;if(P[i]<a[k])a[k]=P[i];if(P[i]>b[k])b[k]=P[i]}
    for(let i=0;i<P.length;i+=9){const x=P[i],y=P[i+1],z=P[i+2],ax=P[i+3],ay=P[i+4],az=P[i+5],bx=P[i+6],by=P[i+7],bz=P[i+8];vol+=(x*(ay*bz-az*by)-y*(ax*bz-az*bx)+z*(ax*by-ay*bx))/6;area+=Math.hypot((ay-y)*(bz-z)-(az-z)*(by-y),(az-z)*(bx-x)-(ax-x)*(bz-z),(ax-x)*(by-y)-(ay-y)*(bx-x))/2}
    const n=P.length/9;let open=null;if(!quick&&n<=250000){const s=1e4/Math.max(b[0]-a[0],b[1]-a[1],b[2]-a[2]),ids=new Map(),E=new Map(),id=i=>{const k=Math.round((P[i]-a[0])*s)+','+Math.round((P[i+1]-a[1])*s)+','+Math.round((P[i+2]-a[2])*s);let v=ids.get(k);if(v===undefined)ids.set(k,v=ids.size);return v};
      for(let i=0;i<P.length;i+=9){const t=[id(i),id(i+3),id(i+6)];if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue;for(let k=0;k<3;k++){const p=t[k],q=t[(k+1)%3],key=Math.min(p,q)*2097152+Math.max(p,q);E.set(key,(E.get(key)||0)+(p<q?1:-1))}}open=0;for(const v of E.values())if(v)open++}
    return{min:a,dim:b.map((v,k)=>v-a[k]),vol:Math.abs(vol),area,n,open}}
  // two 0.45 mm walls plus 15 % infill, PLA density 1.24
  const grams=(vol,area)=>{const sh=Math.min(vol,area*.86);return 1.24*(sh+.15*(vol-sh))/1000};
  function geometry(P,m){const Q=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){Q[i]=P[i]-m.min[0]-m.dim[0]/2;Q[i+1]=P[i+2]-m.min[2];Q[i+2]=-(P[i+1]-m.min[1]-m.dim[1]/2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Q,3));g.computeVertexNormals();return g}
  async function read(f){const ext=f.name.split('.').pop().toLowerCase(),buf=await f.arrayBuffer();const P=ext==='stl'?stl(buf):ext==='obj'?obj(buf):await mf(buf);if(P.length<36||P.some(v=>!isFinite(v)))throw Error('empty');return P}
  return{read,measure,grams,geometry};
})();
