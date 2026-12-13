/* CST i18n: Greek is the source language. EN / BG strings live in i18n-en.js and i18n-bg.js
   as maps from the exact Greek text to the translation, plus regex rules for text with numbers. */
(function(){
 const LANGS=['el','en','bg'];
 const read=()=>{
  try{const q=new URLSearchParams(location.search).get('lang');if(LANGS.includes(q))return q}catch(e){}
  try{const m=location.pathname.match(/\/(en|bg)(\/|$)/);if(m)return m[1]}catch(e){}
  try{const m=(window.name||'').match(/cst-lang=(el|en|bg)/);if(m)return m[1]}catch(e){}
  try{const v=localStorage.getItem('cst-lang');if(LANGS.includes(v))return v}catch(e){}
  return 'el';
 };
 const L=read();
 window.LANG=L;
 window.LOC={el:'el-GR',en:'en-GB',bg:'bg-BG'}[L];
 window.setLang=l=>{
  if(!LANGS.includes(l))return;
  try{localStorage.setItem('cst-lang',l)}catch(e){}
  try{window.name=(window.name||'').replace(/cst-lang=\w+;?/g,'')+'cst-lang='+l+';'}catch(e){}
  try{const u=new URL(location.href);if(u.searchParams.has('lang')){u.searchParams.set('lang',l);location.replace(u.toString());return}}catch(e){}
  location.reload();
 };
 const PACK=(window.I18N&&window.I18N[L])||{map:{},rules:[]};
 const MAP=PACK.map||{}, RULES=(PACK.rules||[]).map(r=>[new RegExp('^'+r[0]+'$'),r[1]]);
 const LET='A-Za-z\\u0370-\\u03ff\\u1f00-\\u1fff\\u0400-\\u04ff';
 const WORDS=Object.entries(PACK.words||{}).sort((x,y)=>y[0].length-x[0].length).map(([g,t])=>[new RegExp('(^|[^'+LET+'])'+g.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^'+LET+'])','g'),'$1'+t.replace(/\$/g,'$$$$')]);
 const GR=/[Ͱ-Ͽἀ-῿]/;
 const miss=window.__I18N_MISSING=new Set();
 const tr=s=>{
  if(L==='el'||typeof s!=='string'||!GR.test(s))return s;
  const k=s.replace(/\s+/g,' ').trim();
  const a=s.match(/^\s*/)[0],b=s.match(/\s*$/)[0];
  if(Object.prototype.hasOwnProperty.call(MAP,k))return a+MAP[k]+b;
  if(/ – CST$/.test(k))return a+tr(k.slice(0,-6))+' – CST'+b;
  for(const [re,rep] of RULES){if(re.test(k))return a+k.replace(re,rep)+b}
  if(WORDS.length){let o=k;for(const [re,rep] of WORDS)o=o.replace(re,rep);if(GR.test(o))miss.add(k);return a+o+b}
  miss.add(k);return s;
 };
 window.TR=tr;
 if(L==='el')return;
 document.documentElement.lang=L;
 /* data: translate every string in place except table cells (the app reads Greek table labels) and file paths */
 const SKIP=new Set(['s','full','icon','id','email','tables','u','k']);
 const walk=o=>{if(Array.isArray(o)){for(let i=0;i<o.length;i++){if(typeof o[i]==='string')o[i]=tr(o[i]);else if(o[i]&&typeof o[i]==='object')walk(o[i])}}
  else for(const k in o){if(SKIP.has(k))continue;const v=o[k];if(typeof v==='string')o[k]=tr(v);else if(v&&typeof v==='object')walk(v)}};
 if(window.CST)walk(window.CST);
 /* DOM: translate text nodes and a few attributes as they appear */
 const ATTR=['placeholder','aria-label','title','alt'];
 const SKIPTAG=new Set(['SCRIPT','STYLE','TEXTAREA']);
 const doText=n=>{if(n.parentNode&&SKIPTAG.has(n.parentNode.nodeName))return;const v=n.nodeValue;if(v&&GR.test(v)){const t=tr(v);if(t!==v)n.nodeValue=t}};
 const doEl=el=>{for(const a of ATTR){const v=el.getAttribute&&el.getAttribute(a);if(v&&GR.test(v)){const t=tr(v);if(t!==v)el.setAttribute(a,t)}}};
 const scan=root=>{
  if(root.nodeType===3){doText(root);return}
  if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
  if(root.nodeType===1)doEl(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){if(n.nodeType===3)doText(n);else doEl(n)}
 };
 window.TR_SCAN=scan;
 const mo=new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')doText(m.target);else if(m.type==='attributes')doEl(m.target);else m.addedNodes.forEach(scan)}});
 const start=()=>{const fb=document.querySelector('.fbot');if(fb&&PACK.note){const p=document.createElement('p');p.className='lnote';p.textContent=PACK.note;fb.after(p)}scan(document.body);document.title=tr(document.title);mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
 const to=new MutationObserver(()=>{const t=tr(document.title);if(t!==document.title)document.title=t});
 const tt=document.querySelector('title');if(tt)to.observe(tt,{childList:true,characterData:true,subtree:true});
})();
