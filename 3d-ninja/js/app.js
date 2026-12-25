(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem('n3d-'+k));localStorage.setItem('n3d-'+k,JSON.stringify(v))}catch{return null}};
const el=(t,p={},...c)=>{const n=document.createElement(t);for(const k in p)k==='class'?n.className=p[k]:k.startsWith('on')?n.addEventListener(k.slice(2),p[k]):k in n&&typeof p[k]!=='string'?n[k]=p[k]:n.setAttribute(k,p[k]);n.append(...c.filter(x=>x!=null));return n};
let L=store('lang')||'el',tr=T[L];
const eur=v=>new Intl.NumberFormat(L==='el'?'el-GR':'en-IE',{style:'currency',currency:'EUR'}).format(v),num=(v,d=0)=>new Intl.NumberFormat(L==='el'?'el-GR':'en-IE',{maximumFractionDigits:d}).format(v);
const cname=i=>COLORS[i][L==='el'?1:2],item=id=>ITEMS.find(i=>i.id===id);
// Sample price: start-up cost + plastic + machine time, scaled by size and material. Replace with real prices.
const price=(it,s=1,mat=it.mat)=>{const d=DATA[it.id],v=s**2.5;return Math.max(4.9,Math.round((3+(d.g+d.sup)*v*.07+d.h*v*1.1)*MATERIALS[mat].k)-.1)};
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)};
function swatches(box,get,set){box.replaceChildren(...COLORS.map((c,i)=>{const b=el('button',{type:'button','aria-label':cname(i),title:cname(i),'aria-pressed':String(get()===i),onclick:()=>{set(i);swatches(box,get,set);box.children[i].focus({preventScroll:true})}},el('i'));b.style.setProperty('--s',c[0]);return b}))}
if(!View.ok()){const p=el('p',{class:'note'},tr.nogl);$('#catline').before(p)}

/* language */
const GR={};$$('[data-t]').forEach(n=>GR[n.dataset.t]=n.innerHTML);const GRPH=$('#b-what').placeholder;
const redraw=[];
function lang(l){L=l;tr=T[l];store('lang',l);document.documentElement.lang=l;$$('[data-t]').forEach(n=>n.textContent=l==='el'?GR[n.dataset.t]:EN[n.dataset.t]);$('#b-what').placeholder=l==='el'?GRPH:EN['bf-ph'];$$('.lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===l));redraw.forEach(f=>f())}
$$('.lang button').forEach(b=>b.onclick=()=>lang(b.dataset.lang));

/* hero */
const hero=new View($('#hero'),{yaw:-.42,pitch:.16,a:'#17191a',b:'#f2f2ee',head:true,shade:.45,fit:1.12});
const range=$('#layer'),LAYERS=()=>Math.round((hero.h||115)/.2);
const setCut=v=>{hero.cut=v;hero.hot=v<1?1:0;$('#layer-o').textContent=tr.layer(num(Math.round(v*LAYERS())),num(LAYERS()));hero.touch()};
let intro;range.addEventListener('input',()=>{intro?.kill();setCut(range.value/1000)});
redraw.push(()=>setCut(range.value/1000));
hero.load('ninja').then(()=>{const s={v:.03,y:-1.5};if(View.reduce||!hero.geo)return setCut(1);
  hero.cv.addEventListener('pointerdown',()=>gsap.killTweensOf(s,'y'));
  intro=gsap.to(s,{v:1,duration:3.6,ease:'power1.inOut',onUpdate:()=>{setCut(s.v);range.value=s.v*1000}});gsap.to(s,{y:-.42,duration:4,ease:'power2.out',onUpdate:()=>{hero.yaw=s.y}})});

/* catalogue */
let cat='all',paint=null;const cards=new Map();
function card(it){const cv=el('canvas',{'tabindex':'0',role:'img'}),h=el('h3'),p=el('span'),s=el('small'),b=el('button',{type:'button',onclick:()=>open(it)},h,p,s),ph=(k,l)=>el('img',{src:`photos/${it.id}-${k}.webp`,alt:'',loading:'lazy',decoding:'async',width:'720',height:'720',class:'p'+k}),fig=el('button',{type:'button',class:'ph',onclick:()=>open(it)},ph('a'),ph('b')),a=el('article',{class:'card'},fig,cv,b);cv.hidden=true;
  const v=new View(cv,{yaw:it.yaw,follow:true,fit:1.14,a:COLORS[it.c1][0],b:COLORS[it.c2][0],shade:0,tap:()=>open(it)});v.onseen=()=>{if(!v.asked){v.asked=true;v.load(it.id)}};
  const text=()=>{h.textContent=it.name[L];p.textContent=eur(price(it));s.textContent=it.text[L];cv.setAttribute('aria-label',it.name[L]);fig.setAttribute('aria-label',it.name[L])};text();redraw.push(text);cards.set(it.id,{a,v,it,fig,cv});return a}
const groups=CATS.map(c=>{const h=el('h3'),p=el('p'),b=el('button',{type:'button',class:'more',onclick:()=>{cat=c[0];cats();$('#catalog').scrollIntoView()}}),its=ITEMS.filter(i=>i.cat===c[0]);
  const box=el('div',{class:'grid'},el('div',{class:'ghead'},h,p,b),...its.map(card));$('#grid').append(box);redraw.push(()=>{h.textContent=c[L==='el'?1:2];p.textContent=c[L==='el'?3:4];b.textContent=tr.seeAll(its.length)});return{c,box,its,b}});
function cats(){$('#cats').replaceChildren(...[['all',tr.all,tr.all],...CATS].map(c=>el('button',{type:'button','aria-pressed':String(cat===c[0]),onclick:()=>{cat=c[0];cats();$(`#cats [aria-pressed=true]`).focus({preventScroll:true})}},L==='el'?c[1]:c[2])));
  let n=0;for(const{c,box,its,b}of groups){const one=cat===c[0],on=one||cat==='all';box.hidden=!on;b.hidden=one||its.length<=4;its.forEach((it,i)=>{cards.get(it.id).a.hidden=!one&&i>3});if(on)n+=its.length}$('#catline').textContent=tr.count(n,'')}
function repaint(){for(const{v,it,fig,cv}of cards.values()){fig.hidden=paint!=null;cv.hidden=paint==null;const c=paint??it.c1;v.a=COLORS[c][0];v.b=COLORS[it.c2===c?(c===2?1:2):it.c2][0];v.touch()}}
redraw.push(cats,()=>swatches($('#paint'),()=>paint,i=>{paint=paint===i?null:i;repaint()}));

/* product dialog */
const prod=$('#prod'),pv=new View($('#prodv'),{both:true,shade:0});let cur;
const PS=()=>+$('#p-size').value/100;
function open(it){const c1=paint??it.c1;cur={it,mat:it.mat,c1,c2:it.c2===c1?(c1===2?1:2):it.c2};Object.assign(pv,{yaw:it.yaw,pitch:.26,zoom:1,cut:1,hot:0,vy:0,goal:undefined});$('#p-layer').value=1000;const d=DATA[it.id],mx=Math.floor(Math.min(300/Math.min(d.dim[0],d.dim[1]),320/Math.max(...d.dim),2)*20)*5;$('#p-size').max=mx;$('#p-size').value=100;
  prodText();more();if(!prod.open)prod.showModal();$('#pform').scrollTop=prod.scrollTop=0;pv.load(it.id).then(()=>{$('#p-two').hidden=!pv.geo||pv.geo.groups.length<2;pv.touch()})}
function prodText(){if(!cur)return;const{it}=cur,s=PS(),d=DATA[it.id];pv.a=COLORS[cur.c1][0];pv.b=COLORS[cur.c2][0];pv.touch();
  $('#p-name').textContent=it.name[L];$('#p-desc').textContent=it.text[L];$('#prodv').setAttribute('aria-label',it.name[L]);
  $('#p-mat').replaceChildren(...Object.keys(MATERIALS).map(m=>el('button',{type:'button','aria-pressed':String(cur.mat===m),onclick:()=>{cur.mat=m;prodText();more();$('#p-mat [aria-pressed=true]').focus()}},m)));$('#p-mat-h').textContent=MATERIALS[cur.mat][L];
  swatches($('#p-c1'),()=>cur.c1,i=>{cur.c1=i;prodText()});swatches($('#p-c2'),()=>cur.c2,i=>{cur.c2=i;prodText()});sizeText()}
function more(){const{it}=cur,d=DATA[it.id],m=MATERIALS[cur.mat],row=(k,v)=>el('div',{},el('dt',{},k),el('dd',{},v)),im=k=>el('img',{src:`photos/${it.id}-${k}.webp`,alt:tr.pic[k](it.name[L]),width:'720',height:'720',loading:'lazy',decoding:'async'});
  $('#p-more').replaceChildren(el('div',{class:'shots'},im('a'),im('b')),el('p',{class:'hint'},tr.render),el('h3',{},tr.det),el('dl',{},row(tr.dims,d.dim.map(v=>num(v)).join(' × ')+' mm'),row(tr.weight,num(Math.max(1,d.g))+' g'),row(tr.time,tr.hours(num(d.h,d.h<3?1:0))),row(tr.layerH,'0,2 mm'.replace(',',L==='el'?',':'.')),row(tr.infill,'15%'),row(tr.sup,d.sup<.5?tr.no:tr.yes),row(tr.heat,m.deg?`${tr.upTo} ${m.deg} °C`:tr.flexT)),
    el('h3',{},tr.same),el('div',{class:'same'},...ITEMS.filter(i=>i.cat===it.cat&&i!==it).slice(0,4).map(i=>el('button',{type:'button',onclick:()=>open(i)},el('img',{src:`photos/${i.id}-a.webp`,alt:'',width:'720',height:'720',loading:'lazy'}),el('span',{},i.name[L])))))}
function sizeText(){const{it}=cur,s=PS(),d=DATA[it.id];$('#p-size-o').textContent=num(s*100)+'%';$('#p-facts').textContent=tr.facts(d.dim.map(v=>num(v*s)).join(' × '),num(Math.max(1,(d.g)*s**2.5)),d.sup<.5);$('#p-price').textContent=eur(price(it,s,cur.mat))}
$('#p-size').oninput=sizeText;$('#p-layer').oninput=e=>{pv.cut=e.target.value/1000;pv.hot=0;pv.touch()};$('#zin').onclick=()=>pv.setZoom(pv.zoom*1.25);$('#zout').onclick=()=>pv.setZoom(pv.zoom/1.25);
redraw.push(prodText,()=>{if(cur)more()});
$('#pform').onsubmit=e=>{e.preventDefault();const{it,mat,c1,c2}=cur,s=PS();pv.cut=1;add({kind:'item',id:it.id,mat,c1,c2:pv.geo?.groups.length>1?c2:null,s,price:price(it,s,mat),img:pv.shot()});prod.close()};
$$('dialog').forEach(d=>{d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});

/* upload */
const uv=new View($('#upv'),{both:false,shade:0,yaw:-.5,a:COLORS[0][0]});let up=null;
async function take(f){const ext=f.name.split('.').pop().toLowerCase(),t=$('#bed-t');$('#up-info').hidden=true;
  if(!['stl','obj','3mf','step','stp'].includes(ext)){up=null;t.hidden=false;t.textContent=tr.type;return}
  if(ext[0]==='s'&&ext!=='stl'){up={name:f.name,step:true};uv.tilt.clear();uv.geo=null;uv.ctx.clearRect(0,0,9999,9999);t.hidden=false;t.textContent=tr.step;return upInfo()}
  t.hidden=false;t.textContent=tr.reading;await new Promise(r=>setTimeout(r,30));
  try{const P=await Files.read(f);up={name:f.name,P,k:1,mat:'PLA'};fit();t.hidden=true}catch(e){up=null;t.textContent=tr.bad}upInfo()}
function fit(){const Q=up.k===1?up.P:up.P.map(v=>v*up.k);up.m=Files.measure(Q);const old=uv.geo;uv.set(Files.geometry(Q,up.m));old?.dispose();if(!View.reduce){const s={y:-2};gsap.to(s,{y:-.5,duration:1.1,ease:'power3.out',onUpdate:()=>{if(!uv.drag){uv.yaw=s.y;uv.touch()}}})}}
function upInfo(){const b=$('#up-info');if(!up){b.hidden=true;return}b.hidden=false;const m=up.m,dl=el('dl');
  if(m)for(const[k,v]of[[tr.dims,m.dim.map(x=>num(x,x<10?1:0)).join(' × ')+' mm'],[tr.weight,num(Math.max(1,Files.grams(m.vol,m.area)))+' g'],[tr.tris,num(m.n)]])dl.append(el('div',{},el('dt',{},k),el('dd',{},v)));
  const warn=(t,...x)=>el('div',{class:'warn'},el('span',{},t),...x),mx=m?Math.max(...m.dim):0,sc=(t,k)=>el('button',{type:'button',class:'btn go',onclick:()=>{up.k=k;fit();upInfo()}},t);
  const err=el('p',{class:'warn',role:'alert',hidden:true},tr.rightsE),ok=el('input',{type:'checkbox',id:'rights'});
  b.replaceChildren(el('p',{},el('strong',{},up.name)),...(m?[dl]:[]),...(m&&mx<4?[warn(tr.tiny,el('div',{class:'row'},sc(tr.inch,25.4),sc(tr.metre,1000)))]:[]),...(m&&(mx>325||[...m.dim].sort((a,b)=>b-a)[1]>320)?[warn(tr.big)]:[]),...(m?.open?[warn(tr.open)]:[]),
    el('label',{style:'display:flex;gap:12px;align-items:center;min-height:44px'},ok,tr.rights),err,
    el('button',{type:'button',class:'btn dark',onclick:()=>{if(!ok.checked){err.hidden=false;ok.focus();return}add({kind:'file',name:up.name,note:m?m.dim.map(x=>num(x)).join(' × ')+' mm':'',price:null,img:m?uv.shot():''})}},tr.ask));ok.style.cssText='width:24px;height:24px;accent-color:#000'}
$('#file').onchange=e=>{if(e.target.files[0])take(e.target.files[0]);e.target.value=''};
$('#sample').onclick=async()=>{const r=await fetch('models/sample.json').then(r=>r.json()).catch(()=>null);if(!r)return;take(new File([Uint8Array.from(atob(r.stl),c=>c.charCodeAt(0))],'stegosaurus.stl'))};
const bed=$('#upload .bed'),zone=$('#upload');for(const n of['dragenter','dragover'])zone.addEventListener(n,e=>{e.preventDefault();bed.classList.add('over')});for(const n of['dragleave','drop'])zone.addEventListener(n,e=>{e.preventDefault();if(n==='drop'||!zone.contains(e.relatedTarget))bed.classList.remove('over')});zone.addEventListener('drop',e=>{if(e.dataTransfer.files[0])take(e.dataTransfer.files[0])});
redraw.push(upInfo,()=>{if(!up)$('#bed-t').textContent=L==='el'?GR.bed:EN.bed});

/* made with your name or QR */
const nv=new View($('#mkv'),{yaw:-.4,pitch:.12,shade:0}),STY={key:['free','tag','round','heart','bone','house','plate'],cards:['desk','pocket','badge'],pen:['round','hex','square'],qr:['stand','wall','round','stamp'],sign:['sign'],charm:['pom','xball','xtree','xstar'],event:['heart','round','bear','cross']},KINDS=['key','charm','event','cards','pen','qr','sign'],sty=(k,s)=>tr.styles[k==='pen'&&s==='round'?'pround':k==='qr'&&s==='round'?'qround':s];
const mk={kind:'key',type:'link',url:'menu.example.com',ssid:'',pass:'',font:'bold',n:1,line2:{charm:'2027',event:'20.06.27'},word:{charm:'Μαρία',event:'Νίκος & Άννα',key:'Νίντζα',cards:'Μαρία Π.',pen:'Νίκος',qr:'Μενού',sign:'Ελένη'},icon:{charm:'none',event:'none',key:'none',cards:'none',pen:'star',qr:'none',sign:'none'},style:{charm:'pom',event:'heart',key:'free',cards:'desk',pen:'round',qr:'stand',sign:'sign'},col:{charm:[6,4],event:[4,2],key:[0,1],cards:[0,1],pen:[0,1],qr:[1,2],sign:[0,1]}};let made=null;
const BASE={charm:5.9,event:2.9,key:4.9,cards:8.9,pen:13.9,qr:12.9,sign:9.9};
const picks=(box,list,cur,name,set)=>$(box).replaceChildren(...list.map(v=>el('button',{type:'button','aria-pressed':String(v===cur),onclick:e=>{set(v);maker();$(box).children[list.indexOf(v)]?.focus({preventScroll:true})}},name(v))));
function maker(){const k=mk.kind,q=k==='qr',s=mk.style[k];
  picks('#mk-kind',KINDS,k,v=>tr.kinds[v],v=>{mk.kind=v;nv.yaw=v==='pen'?-.12:-.4;nv.pitch=['key','charm','event'].includes(v)?.12:.3;nv.zoom=1});picks('#mk-style',STY[k],s,v=>sty(k,v),v=>mk.style[k]=v);$('#mk-style').parentElement.hidden=STY[k].length<2;
  $('#mk-hint').textContent=tr.hints[q&&s==='round'?'qround':s]&&!(k==='pen')?tr.hints[q&&s==='round'?'qround':s]:'';$('#mk-hint').hidden=!$('#mk-hint').textContent;
  $('#mk-qr').hidden=!q;picks('#mk-type',['link','wifi'],mk.type,v=>tr.qt[v],v=>{mk.type=v;if(v==='wifi'&&tr.pre.includes(mk.word.qr))mk.word.qr='Wi-Fi'});$$('#mk-qr [data-for]').forEach(n=>n.hidden=n.dataset.for!==mk.type);
  const stamp=q&&s==='stamp',l2=mk.line2[k];$('#mk-wordbox').hidden=$('#mk-look').hidden=stamp;$('#mk-l2box').hidden=l2==null;if(l2!=null){$('#mk-l2').value=l2;$('#mk-l2l').textContent=tr.line2[k]}nv.soft=q?.2:1;$('#mk-wordl').textContent=q?(s==='round'?tr.cap:tr.capT):tr.word;$('#mk-word').value=mk.word[k];$('#mk-url').value=mk.url;$('#mk-ssid').value=mk.ssid;$('#mk-pass').value=mk.pass;
  $('#mk-pre').hidden=!q;if(q)picks('#mk-pre',tr.pre,mk.word.qr,v=>v,v=>mk.word.qr=v);
  picks('#mk-font',Workshop.FONTS,mk.font,v=>tr.fonts[v],v=>mk.font=v);picks('#mk-icon',Workshop.ICONS,mk.icon[k],v=>tr.icons[v],v=>mk.icon[k]=v);
  const paint=()=>{const c=mk.col[k];nv.a=COLORS[c[0]][0];nv.b=COLORS[c[1]][0];nv.touch();warnings()};swatches($('#nsw1'),()=>mk.col[k][0],i=>{mk.col[k][0]=i;paint()});swatches($('#nsw2'),()=>mk.col[k][1],i=>{mk.col[k][1]=i;paint()});shape();paint()}
$('#mk-l2').oninput=e=>{mk.line2[mk.kind]=e.target.value;later()};$('#mk-n').oninput=e=>{mk.n=Math.min(500,Math.max(1,parseInt(e.target.value)||1));makerText()};
const off=n=>n>=50?.8:n>=10?.9:1;
const spec=()=>({line2:(mk.line2[mk.kind]||'').trim(),kind:mk.kind,style:mk.style[mk.kind],word:mk.word[mk.kind],font:mk.font,icon:mk.icon[mk.kind],type:mk.type,url:mk.url,ssid:mk.ssid,pass:mk.pass});
function shape(){if(!View.ok())return;const o=spec();made=Workshop.build(o);window.__made=made;const e=$('#mk-empty');e.hidden=!!made;if(!made){e.textContent=o.type==='wifi'?(o.ssid?tr.qLong:tr.qWifi):o.url.trim()?tr.qLong:tr.qEmpty;nv.tilt.clear();nv.geo=null;nv.ctx.clearRect(0,0,9999,9999)}else{const old=nv.geo;nv.set(made.g,made.flat);old?.dispose()}makerText();warnings()}
function makerText(){const b=$('#mkform .buy .btn');b.disabled=!made;if(!made){$('#nm-price').textContent=$('#nm-dim').textContent='';return}const g=Files.grams(made.m.vol,made.m.area);made.price=Math.max(BASE[mk.kind],Math.round(3+g*.16)+.9);$('#nm-price').textContent=eur(made.price*off(mk.n)*mk.n);$('#mk-tier').textContent=tr.tier(eur(made.price*.9),eur(made.price*.8));$('#nm-dim').textContent=made.m.dim.map(v=>num(v)).join(' × ')+' mm'+(made.mod?', '+tr.qNote(num(made.mod,1)):'')}
function warnings(){const w=$('#mk-warn'),c=mk.col.qr;w.hidden=true;if(mk.kind!=='qr'||!made)return;const st=mk.style.qr==='stamp';if(made.mod<1){w.hidden=false;w.replaceChildren(el('span',{},tr.qSmall(num(made.mod,1))))}else if(!st&&!Workshop.readable(COLORS[c[0]][0],COLORS[c[1]][0])){w.hidden=false;w.replaceChildren(el('span',{},tr.qColor),el('button',{type:'button',class:'btn go',onclick:()=>{mk.col.qr=[1,2];maker()}},tr.qFix))}}
let nt;const later=()=>{clearTimeout(nt);nt=setTimeout(shape,90)};$('#mk-word').oninput=e=>{mk.word[mk.kind]=e.target.value;later()};for(const k of['url','ssid','pass'])$('#mk-'+k).oninput=e=>{mk[k]=e.target.value;later()};
redraw.push(()=>{if(View.ok())maker()});Workshop.ready().then(()=>{if(View.ok())maker()});
$('#mkform').onsubmit=e=>{e.preventDefault();clearTimeout(nt);shape();if(!made)return;if(mk.kind==='qr'&&mk.type==='link'&&mk.url.trim()==='menu.example.com'){const w=$('#mk-warn');w.hidden=false;w.replaceChildren(el('span',{},tr.qOwn));toast(tr.qOwn);$('#mk-url').focus();$('#mk-url').select();return}const o=spec(),c=mk.col[o.kind];add({kind:'made',what:o.kind,style:o.style,word:o.kind==='qr'&&o.style==='stamp'?'':o.word.trim(),font:o.font,icon:o.icon,line2:o.line2,link:o.kind==='qr'?(o.type==='wifi'?'Wi-Fi '+o.ssid:made.text):'',c1:c[0],c2:c[1],price:made.price,img:nv.shot()},mk.n)};

/* gift finder */
let gift=['when','xmas'];
function preset(id){const p=PRESETS[id],k=p.kind;mk.kind=k;if(p){mk.style[k]=p.style;mk.word[k]=p.word;mk.icon[k]=p.icon;mk.font=p.font;mk.col[k]=[...p.c];if(p.line2)mk.line2[k]=p.line2;if(k==='qr'){mk.type='link'}}nv.yaw=k==='pen'?-.12:-.4;nv.pitch=.15;nv.zoom=1;maker();$('#make').scrollIntoView({behavior:View.reduce?'auto':'smooth'})}
function gifts(){$('#gf-wl').textContent=tr.whoL;$('#gf-ol').textContent=tr.whenL;for(const g of['who','when'])$('#gf-'+g).replaceChildren(...GIFTS[g].map(x=>el('button',{type:'button','aria-pressed':String(gift[0]===g&&gift[1]===x[0]),onclick:()=>{gift=[g,x[0]];gifts();$(`#gf-${g} [aria-pressed=true]`).focus({preventScroll:true})}},x[L==='el'?1:2])));
  const ids=GIFTS[gift[0]].find(x=>x[0]===gift[1])[3];$('#gf-out').replaceChildren(...ids.map(id=>{const it=item(id),p=PRESETS[id];return el('button',{type:'button',onclick:()=>it?open(it):preset(id)},el('img',{src:`photos/${id}-a.webp`,alt:'',width:'640',height:'640',loading:'lazy',decoding:'async'}),el('b',{},it?it.name[L]:p?p[L]:''),el('span',{},it?eur(price(it)):p?(p.kind==='qr'?tr.yourQ:tr.your):''))}))}
redraw.push(gifts);

/* process */
const pr=new View($('#procv'),{yaw:-.9,pitch:.3,shade:0,a:COLORS[0][0],wire:1,fit:.96});pr.load('bracket').then(()=>stage(0));
function stage(p){const li=$$('#steps li'),i=Math.min(3,Math.floor(p*4));li.forEach((n,k)=>n.classList.toggle('on',k===i));const q=p*4;
  pr.wire=q<1?.35:q<2?1:0;pr.cut=q<2?1:q<3?Math.max(.03,q-2):1;pr.hot=q>=2&&q<3?1:0;pr.head=q>=2&&q<3;pr.a=q<1?'#3a413b':q>=3?COLORS[0][0]:'#8d9499';if(!pr.drag&&!pr.vy)pr.yaw=-1+p*1.1;pr.touch()}
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.create({trigger:'#steps',start:'top 55%',end:'bottom 60%',onUpdate:s=>stage(s.progress)});
let rf;new ResizeObserver(()=>{clearTimeout(rf);rf=setTimeout(()=>ScrollTrigger.refresh(),250)}).observe(document.body);

/* brief */
// One tap opens the idea form with the choice filled in. Text the visitor typed is never replaced.
const starts=()=>['el','en'].flatMap(l=>[...T[l].ideas,...T[l].dreams]).map(t=>t+':');
function ask(t){const a=$('#b-what'),v=a.value.trim();if(t&&(!v||starts().includes(v)))a.value=t+': ';$('#brief').scrollIntoView();a.focus({preventScroll:true})}
$$('[data-ask]').forEach(n=>n.onclick=e=>{e.preventDefault();ask()});
for(const k of ['ideas','dreams'])redraw.push(()=>$('#'+k).replaceChildren(...tr[k].map(t=>el('button',{type:'button',onclick:()=>ask(t)},t))));
$('#brief').onsubmit=e=>{e.preventDefault();const w=$('#b-what'),er=$('#b-what-e');if(w.value.trim().length<4){er.textContent=tr.whatE;w.setAttribute('aria-invalid','true');w.focus();return}er.textContent='';w.removeAttribute('aria-invalid');
  add({kind:'brief',text:w.value.trim(),note:[$('#b-size').value,$('#b-use').selectedOptions[0].textContent,$('#b-photo').files[0]?.name].filter(Boolean).join(', '),price:null});e.target.reset();store('brief',null)};
const keep=['b-what','b-size'];const sv=store('brief');if(sv)keep.forEach(k=>$('#'+k).value=sv[k]||'');keep.forEach(k=>$('#'+k).addEventListener('input',()=>store('brief',Object.fromEntries(keep.map(k=>[k,$('#'+k).value])))));

/* materials */
let need='in';function mats(){$('#needs').replaceChildren(...tr.needs.map(([k,t])=>el('button',{type:'button','aria-pressed':String(k===need),onclick:()=>{need=k;mats();$('#needs [aria-pressed=true]').focus({preventScroll:true})}},t)));
  if(!$('#mats').children.length)$('#mats').append(...Object.keys(MATERIALS).map(m=>el('div',{class:'mat','data-m':m})));
  for(const n of $('#mats').children){const m=MATERIALS[n.dataset.m];n.classList.toggle('on',m.for.includes(need));const i=el('i');i.style.width=(m.deg||0)+'%';n.replaceChildren(el('h3',{translate:'no'},n.dataset.m),el('div',{class:'deg','aria-hidden':'true'},i),el('b',{},m.deg?`${tr.upTo} ${m.deg} °C`:tr.flexT),el('p',{},m[L]))}}
redraw.push(mats);

/* cart and demo checkout */
let cart=(store('cart')||[]).filter(c=>c.kind!=='name'&&(c.kind!=='item'||item(c.id))),step='cart',form=store('who')||{};
const save=()=>{if(store('cart',cart)===null)store('cart',cart.map(c=>({...c,img:''})));$('#cart-n').textContent=cart.reduce((s,c)=>s+c.n,0)};
function add(c,n=1){const key=JSON.stringify({...c,img:0,price:0}),x=cart.find(i=>i.key===key);x?x.n+=n:cart.push({...c,key,n});step='cart';save();toast(tr.added);if($('#cart').open)cartView()}
const label=c=>c.kind==='item'?item(c.id).name[L]:c.kind==='made'?tr.one[c.what]+(c.word?` “${c.word}”`:''):c.kind==='file'?tr.file:tr.brief;
const detail=c=>c.kind==='item'?`${c.mat}, ${cname(c.c1)}${c.c2!=null?' + '+cname(c.c2):''}, ${num(c.s*100)}%`:c.kind==='made'?[sty(c.what,c.style),c.line2,c.link,`${cname(c.c1)} + ${cname(c.c2)}`].filter(Boolean).join(', '):c.kind==='file'?[c.name,c.note].filter(Boolean).join(', '):[c.text,c.note].filter(Boolean).join('. ');
const unit=c=>(c.price||0)*(c.kind==='made'?off(c.n):1),total=()=>cart.reduce((s,c)=>s+unit(c)*c.n,0);
function cartView(){const b=$('#cart-b');if(!cart.length)return b.replaceChildren(el('p',{},tr.empty));const t=total(),quote=cart.some(c=>c.price==null);
  const rows=cart.map((c,i)=>{const q=d=>()=>{c.n=Math.max(1,c.n+d);save();cartView()};return el('div',{class:'item'},c.img?el('img',{src:c.img,alt:'',width:'72',height:'72'}):el('span'),el('div',{},el('b',{},label(c)),el('p',{},detail(c)),el('div',{class:'q'},el('button',{type:'button','aria-label':tr.less,onclick:q(-1)},'−'),el('span',{},String(c.n)),el('button',{type:'button','aria-label':tr.more,onclick:q(1)},'+'),el('button',{type:'button',class:'rm',onclick:()=>{cart.splice(i,1);save();cartView()}},tr.rm))),el('b',{},c.price==null?tr.later:eur(unit(c)*c.n)))});
  if(step==='done'){const text=['3D Ninja',...cart.map(c=>`${c.n} × ${label(c)} (${detail(c)}): ${c.price==null?tr.later:eur(unit(c)*c.n)}`),`${tr.total}: ${eur(t)}`].join('\n');
    return b.replaceChildren(el('p',{class:'note'},t?tr.demo:tr.demoQ),el('pre',{style:'white-space:pre-wrap;margin:0;font:inherit;overflow-wrap:anywhere'},text),el('div',{class:'row'},el('button',{type:'button',class:'btn go',onclick:e=>navigator.clipboard.writeText(text).then(()=>toast(tr.copied)).catch(()=>{const r=document.createRange();r.selectNodeContents(b.querySelector('pre'));getSelection().removeAllRanges();getSelection().addRange(r)})},tr.copy),el('button',{type:'button',class:'btn line',onclick:()=>{step='cart';cartView()}},tr.back)))}
  const F=[['name','name','text',tr.nameE,v=>v.trim().length>1],['mail','email','email',tr.mailE,v=>/^\S+@\S+\.\S+$/.test(v)],['tel','tel','tel','',()=>true],['addr','street-address','text',tr.addrE,v=>v.trim().length>4]];
  const f=el('form',{novalidate:true,onsubmit:e=>{e.preventDefault();let bad;for(const[k,,,m,test]of F){const i=$('#w-'+k),ok=test(i.value);$('#e-'+k).textContent=ok?'':m;i.setAttribute('aria-invalid',String(!ok));if(!ok)bad??=i}if(bad)return bad.focus();step='done';cartView();$('#cart').scrollTop=0}},
    ...F.map(([k,ac,ty])=>{const i=el('input',{id:'w-'+k,name:k,type:ty,autocomplete:ac,'aria-describedby':'e-'+k,oninput:e=>{form[k]=e.target.value}});i.value=form[k]||'';if(ty==='email')i.spellcheck=false;return el('div',{class:'f'},el('label',{for:'w-'+k},tr[k]),i,el('p',{class:'err',id:'e-'+k}))}),
    el('button',{class:'btn go'},t?tr.pay:tr.send));
  b.replaceChildren(...rows,el('p',{class:'sum'},el('span',{},tr.total),el('strong',{},eur(t))),...(quote?[el('p',{class:'note'},tr.quoteNote)]:[]),f)}
$('#open-cart').onclick=()=>{step='cart';cartView();$('#cart').showModal()};redraw.push(()=>{if($('#cart').open)cartView()});
save();lang(L);
})();
