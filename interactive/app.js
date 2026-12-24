{
const D=window.CST, app=document.getElementById('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=s=>parseFloat(String(s).replace(',','.'));
const fmt=(n,d=2)=>n.toLocaleString(LOC,{minimumFractionDigits:d,maximumFractionDigits:d});
const P=Object.fromEntries(D.products.map(p=>[p.id,p])), S=Object.fromEntries(D.services.map(s=>[s.id,s])), N=Object.fromEntries(D.posts.map(p=>[p.id,p]));
const cover={'p-round':'img/products/round-cover.webp','p-square':'img/INOX--768x1024-8c13f.webp','p-rect':'img/products/rect-1.webp','p-spiral':'img/INOX--1024x768-67bfd.webp','p-perforated':'img/INOX--768x1024-bfa54.webp','p-sheets':'img/hollowSheetsFront_Round-160x160-067a3.webp','p-strips':'img/stainlessSteelRoll-e33e6.webp','p-staples':'img/staplesImage-7df70.webp'};
const iconOnly=new Set(['p-sheets','p-strips']);
const svcImg={'s-leveling':'img/straightening_1-46c26.webp','s-slitting':'img/straightening_3-d75c2.webp','s-mirror':'img/companyProfile_2-b6dcf.webp','s-satin':'img/straightening_2-b93cb.webp'};
const blocksHTML=bl=>bl.map(b=>b.t==='h'?`<h3>${esc(b.x)}</h3>`:b.t==='p'?`<p>${esc(b.x)}</p>`:b.t==='ul'?`<ul>${b.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:'').join('');

/* nav */
const navHTML=()=>`
 <div><a class="nl" href="#home">Αρχική</a></div>
 <div><a class="nl" href="#company">Η εταιρεία</a></div>
 <div><a class="nl" href="#products">Προϊόντα <i class="dda">▾</i></a><button class="ddt" aria-label="Άνοιγμα υπομενού" aria-expanded="false"></button><div class="dd">${D.products.map(p=>`<a href="#${p.id}"><img src="${p.icon||cover[p.id]}" alt="" loading="lazy">${esc(p.title)}</a>`).join('')}</div></div>
 <div><a class="nl" href="#services">Υπηρεσίες <i class="dda">▾</i></a><button class="ddt" aria-label="Άνοιγμα υπομενού" aria-expanded="false"></button><div class="dd">${D.services.map(s=>`<a href="#${s.id}">${esc(s.title)}</a>`).join('')}</div></div>
 <div><a class="nl" href="#constructions">Κατασκευές</a></div>
 <div><a class="nl" href="#steel">Περί χάλυβα</a></div>
 <div><a class="nl" href="#news">Νέα</a></div>
 <div><a class="nl" href="#contact">Επικοινωνία</a></div>
 <div><button class="sbtn" id="sbtn" aria-label="Αναζήτηση"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><em style="font-style:normal">Αναζήτηση</em> <kbd>Ctrl K</kbd></button></div>
 <div class="langs" role="group" aria-label="Γλώσσα">${[["el","EL","Ελληνικά"],["en","EN","English"],["bg","BG","Български"]].map(x=>`<button data-l="${x[0]}" lang="${x[0]}" title="${x[2]}" class="${LANG===x[0]?"on":""}" aria-pressed="${LANG===x[0]}">${x[1]}</button>`).join("")}</div>`;
document.getElementById('nav').innerHTML=navHTML();
document.getElementById('fmail').textContent=D.email;

const pcard=p=>`<a class="pcard rv spot" href="#${p.id}" data-cat="${esc(p.cat)}"><div class="ph${iconOnly.has(p.id)&&p.id==='p-sheets'?' icon':''}"><img src="${cover[p.id]}" alt="${esc(p.title)}" loading="lazy"></div><div class="tx"><small>${esc(p.cat)}</small><h3>${esc(p.title)}</h3><p>${esc(p.sub)}</p><span class="go">Προδιαγραφές και πίνακες →</span></div></a>`;
const cats=['Όλα',...new Set(D.products.map(p=>p.cat))];
const chips=()=>`<div class="chips" id="pchips">${cats.map((c,i)=>`<button class="chip${i?'':' on'}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;

/* steel explorer data: values taken from the current site's text */
const STEEL=[
 {k:'Ωστενιτικοί',img:'img/austeniticStructurel-80x160-0b307.webp',h:'ΩΣΤΕΝΙΤΙΚΟΥΣ',bars:[['Χρώμιο (Cr)',16,30,30,'≥ 16%',1],['Νικέλιο (Ni)',7,30,30,'≥ 7%',1],['Άνθρακας (C)',0,.15,1.2,'≤ 0,15%']]},
 {k:'Φερριτικοί',img:'img/ferriticStructurel-80x160-2e15f.webp',h:'ΦΕΡΡΙΤΙΚΟΥΣ',bars:[['Χρώμιο (Cr)',10.5,27,30,'10,5–27%'],['Νικέλιο (Ni)',0,.4,30,'ελάχιστο ή 0']]},
 {k:'Duplex',img:'img/dublexStructurel-80x160-a1de5.webp',h:'ΩΣΤΕΝΙΤΙΚΟΥΣ-ΦΕΡΡΙΤΙΚΟΥΣ (DUPLEX)',bars:[['Χρώμιο (Cr)',19,28,30,'19–28%'],['Μολυβδαίνιο (Mo)',0,5,6,'έως 5%']]},
 {k:'Μαρτενσιτικοί',img:'img/martensiticStructurel-80x160-469e8.webp',h:'ΜΑΡΤΕΝΣΙΤΙΚΟΥΣ',bars:[['Χρώμιο (Cr)',11,18,30,'11–18%'],['Νικέλιο (Ni)',0,2,30,'0 – <2%'],['Μολυβδαίνιο (Mo)',.2,1,6,'0,2–1%'],['Άνθρακας (C)',.1,1,1.2,'0,1–1%']]},
];
// text for each family from the "Περί χάλυβα" page
(()=>{let cur=null;for(const b of D.steel){if(b.t==='h'){cur=STEEL.find(s=>TR(s.h)===b.x)||null;if(cur)cur.txt=[];continue}if(cur&&b.t==='p')cur.txt.push(b.x)}})();
const steelPanel=i=>{const s=STEEL[i];return `<h3 style="font-size:28px;color:#fff">${esc(s.k)}</h3><div class="bars">${s.bars.map(b=>`<div class="brow"><span>${esc(b[0])}</span><div class="btrack" title="κλίμακα 0–${b[3]}%"><div class="bfill" style="left:${b[1]/b[3]*100}%;width:${Math.max(1.5,(b[2]-b[1])/b[3]*100)}%;${b[5]?'background:linear-gradient(90deg,var(--acc),transparent)':''}"></div></div><b style="text-align:right">${esc(b[4])}</b></div>`).join('')}</div><div class="stx">${(s.txt||[]).map(t=>`<p>${esc(t)}</p>`).join('')}</div><button type="button" class="more">Περισσότερα</button>`};
const steelHTML=(full)=>`<div class="steel"><div class="tabs" role="tablist">${STEEL.map((s,i)=>`<button role="tab" class="${i?'':'on'}" data-s="${i}" aria-selected="${!i}"><img src="${s.img}" alt="">${esc(s.k)}</button>`).join('')}</div><div class="spanel" id="spanel" role="tabpanel">${steelPanel(0)}</div></div>${full?'':`<p style="margin-top:24px"><a class="btn ghost" href="#steel">Όλα για τον ανοξείδωτο χάλυβα</a></p>`}`;

const GAL=['img/aboutPlant_1-ca1bc.webp','img/aboutPlant_2-c9a61.webp','img/aboutPlant_3-49229.webp','img/companyProfile_1-f5b9b.webp','img/straightening_1-46c26.webp','img/companyProfile_2-b6dcf.webp','img/straightening_3-d75c2.webp','img/companyProfile-4c3e8.webp'];
const gal=(list,id)=>`<div class="gal" id="${id}">${list.map((g,i)=>`<button data-lb="${id}" data-i="${i}" aria-label="Μεγέθυνση εικόνας ${i+1}"><img src="${g}" alt="" loading="lazy"></button>`).join('')}</div>`;
const excerpt=p=>{const t=p.body.find(b=>b.t==='p');return t?t.x.slice(0,150)+'…':''};
const ncard=p=>`<a class="ncard rv" href="#${p.id}"><img src="${p.img.s}" alt="" loading="lazy"><div><small>${esc(p.cat)}${p.date?' · '+esc(p.date):''}</small><h3 style="margin-top:6px">${esc(p.title)}</h3><p>${esc(excerpt(p))}</p></div></a>`;
const co=D.company.filter(b=>b.t==='p');
const QUAL=[['Eddy Current','Ηλεκτρονικός έλεγχος σωλήνων σε όλες τις γραμμές παραγωγής.'],['± 0,10 mm','Ανοχή εξωτερικής διαμέτρου για Ø15,70–25,40 mm (± 0,12 mm έως Ø32, ± 0,75% έως Ø168,3).'],['± 10%','Ανοχή πάχους τοιχώματος.'],['1 mm/m','Μέγιστη απόκλιση ευθύτητας.'],['6 m −0/+20','Τυπικό μήκος, έως 8 m. Κοπές 300–3000 mm με ανοχή −0/+1 mm.'],['≤ 0,15 mm','Εσωτερική ραφή για πάχος 0,8–1,2 mm (≤ 0,20 mm για 1,25–1,5 mm).'],['Rm 500 MPa','Αντοχή εφελκυσμού για 1.4301 (304). Rp0,2 195 MPa, Rp1,0 230 MPa.']];
const STEPS=[['Λωρίδες ανοξείδωτου','Οι σωλήνες παράγονται από λωρίδες ανοξείδωτου χάλυβα. Τυπικό υλικό 1.4301 (AISI 304), άλλοι τύποι κατόπιν ζήτησης.'],['Συγκόλληση GTAW και PAW','Συγκολλητές TIG και Plasma τελευταίας γενιάς, με αυστηρή παρακολούθηση της διαδικασίας.'],['Έλεγχος Eddy Current','Ηλεκτρονικός έλεγχος σε όλες τις γραμμές, και καταστροφικοί έλεγχοι σε δείγματα κατά την παραγωγή.'],['Κοπή','Τυπικό μήκος 6 m (−0/+20 mm), έως 8 m, ή κοπές 300–3000 mm.'],['Φινίρισμα κατ’ απαίτηση','Η εξωτερική ραφή αφαιρείται με λειαντικά. Κατόπιν ζήτησης: αποξείδωση (pickling), γυάλισμα grit 180, 240 ή 320, καθρέφτης ή scotch-brite.'],['Συσκευασία','Σε δέσμες: 200 βέργες για Ø15,9, 150 για Ø19,1–21,3, 100 για Ø25,4–31,8.']];
/* στάδια της 3D γραμμής: [από ποιο σημείο, τίτλος κουμπιού, βήμα του STEPS, σημείο άλματος] */
const MSTEP=[[0,'Λωρίδα',0,.12],[.47,'Συγκόλληση',1,.53],[.62,'Έλεγχος',2,.69],[.79,'Κοπή',3,.85],[.915,'Φινίρισμα',4,1]];
const qualHTML=()=>`<div class="qgrid">${QUAL.map(q=>`<div class="qcard rv spot"><b>${esc(q[0])}</b><p>${esc(q[1])}</p></div>`).join('')}</div><p class="src">Πηγή: εταιρικός κατάλογος προϊόντων CST (Corp-Product-Brochure.pdf). Πρότυπα: ASTM A778 / A554, EN ISO 1127 / EN 10296-2.</p>`;
const stepsHTML=()=>`<div class="steps" id="steps"><div class="fill"></div>${STEPS.map((x,i)=>`<div class="step"><i>${i+1}</i><div><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></div></div>`).join('')}</div>`;
const MARQ=['Σωλήνες GTAW και PAW','AISI 304 / 1.4301','AISI 316L / 1.4404','Κοίλες διατομές 14×14 έως 120×120','Ø15,9 έως Ø168,3 mm','Φύλλα 0,3 έως 50 mm','Duplex 2205','Έλεγχος Eddy Current','Φινίρισμα καθρέφτη','ΒΙ.ΠΕ. Σερρών'];
const marq=()=>`<div class="marq" aria-hidden="true"><div>${[...MARQ,...MARQ].map(m=>`<span>${esc(m)}</span>`).join('')}</div></div>`;
const SHAPES=[['p-round','Στρογγυλός'],['p-square','Τετράγωνος'],['p-rect','Ορθογώνιος'],['p-perforated','Διάτρητος'],['p-spiral','Ελικοειδής'],['p-sheets','Φύλλο'],['p-strips','Λωρίδα']];
const TUBE_F=[['weld','Ως συγκολλημένο','Τυπική παράδοση: χωρίς ανόπτηση, όπως συγκολλήθηκε, χωρίς σήμανση.'],['brush','Βουρτσισμένο','Βουρτσισμένη εξωτερική επιφάνεια, κατόπιν ζήτησης.'],['grit','Γυαλισμένο','Γυάλισμα εξωτερικής επιφάνειας σε grit 180, 240 ή 320, κατόπιν ζήτησης.'],['mirror','Καθρέφτης','Φινίρισμα καθρέφτη, κατόπιν ζήτησης.'],['scotch','Scotch-brite','Εξωτερική επιφάνεια scotch-brite, κατόπιν ζήτησης.']];
const FLAT_F=[['2B','2B Ματ','Επιφάνεια 2B: ματ.'],['2K','2K Σατινέ','Επιφάνεια 2K: σατινέ.'],['2R','2R Γυαλιστερό','Επιφάνεια 2R: γυαλιστερό (BA).'],['1D','1D Θερμής','Επιφάνεια 1D: θερμής έλασης.']];
const cfgHTML=()=>`<div class="cfg"><div class="stage rv"><svg id="csvg" viewBox="-60 -60 120 120" role="img" aria-label="Διατομή σε κλίμακα"></svg><canvas id="c3" tabindex="0" role="img" aria-label="Τρισδιάστατο σχήμα, γυρίζει με σύρσιμο ή με τα βέλη"></canvas><div id="c3l" aria-hidden="true"></div><div class="vsw" id="vsw" role="group" aria-label="Προβολή"><button type="button" class="on" aria-pressed="true">3D</button><button type="button" aria-pressed="false">Σχέδιο</button></div><div class="sread" aria-hidden="true"><b id="srv"></b><span><small id="srl"></small><b id="srw"></b></span></div></div>
 <div class="rv"><div class="lbl">Διαμορφωτής</div><h2 style="color:#fff">Βρείτε τη διατομή σας</h2><p style="color:#a9bdd3">Επιλέξτε προϊόν, διάσταση, πάχος και φινίρισμα. Το σχέδιο είναι σε κλίμακα και τα βάρη προέρχονται από τους πίνακες της CST.</p>
 <div class="seg" id="cshape">${SHAPES.map((s,i)=>`<button class="${i?'':'on'}" data-k="${s[0]}">${s[1]}</button>`).join('')}</div>
 <label for="cdim" id="cdl">Διάσταση</label><div class="val" id="cdv"></div><input type="range" id="cdim" min="0" max="10" value="5">
 <div id="cthw"><label id="cthl">Πάχος τοιχώματος (mm)</label><div class="tchips" id="cth"></div></div>
 <div id="cww" hidden><label for="cw2">Πλάτος λωρίδας (mm)</label><input id="cw2" type="number" inputmode="decimal" min="1" value="100" style="min-height:46px;width:160px;padding:0 12px;border-radius:10px;border:1.5px solid #2b4a6e;background:#0f2d52;color:#fff;font-size:16px"></div>
 <div id="cfw"><label>Φινίρισμα</label><div class="tchips" id="cfin"></div><p id="cfn" style="color:#a9bdd3;font-size:14px;margin:10px 0 0"></p></div>
 <div class="out"><div><small id="co1l"></small><b id="co1">–</b></div><div><small id="co2l"></small><b id="co2">–</b></div></div>
 <p style="display:flex;gap:12px;flex-wrap:wrap;margin:0"><a class="btn" id="cq" href="#contact">Ζητήστε προσφορά</a><a class="btn ghost" id="ct" href="#p-round" style="color:#fff">Πλήρης πίνακας</a></p></div></div>`;
const APPS=[['Αυτοκινητοβιομηχανία','Συγκολλητοί σωλήνες για συστήματα εξάτμισης αυτοκινήτων.'],['Αντιδιαβρωτικές εφαρμογές','Εκεί όπου η αντοχή στη διάβρωση είναι απαραίτητη.'],['Κατασκευές και διακόσμηση','Δομικές και διακοσμητικές χρήσεις, με κοίλες διατομές που είναι αισθητικά κομψές και υγιεινές.'],['Καμινάδες και εξαερισμός','Ελικοειδείς αεραγωγοί για τζάκια, λέβητες, εξαερισμό και κλιματισμό επαγγελματικών χώρων.']];
const appsHTML=()=>`<div class="qgrid">${APPS.map((a,i)=>`<div class="qcard rv spot"><b style="font-size:22px;font-weight:600">${esc(a[0])}</b><p>${esc(a[1])}</p></div>`).join('')}</div><p class="src">Πηγές: εταιρικό έντυπο και κατάλογος προϊόντων CST, σελίδες προϊόντων cst.gr.</p>`;
const PDFS=[{k:'catalog',t:'Πλήρης κατάλογος προϊόντων',u:'https://cst.gr/wp-content/uploads/2021/03/Corp-Product-Brochure.pdf'},{k:'brochure',t:'Εταιρικό έντυπο',u:'https://cst.gr/wp-content/uploads/2021/03/cst-3-fold_brochure.pdf'}];
const pdfN=k=>(D.pdf&&D.pdf[k])||0;
const pvHTML=()=>`<div class="pvbar"><div class="seg" id="pvdoc">${PDFS.map((p,i)=>`<button class="${i?'':'on'}" data-k="${p.k}">${esc(p.t)}</button>`).join('')}</div><div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span class="cnt" id="pvc"></span><a class="btn ghost" id="pvdl" href="${PDFS[0].u}" target="_blank" rel="noopener" style="color:#fff">Λήψη PDF</a></div></div>
<div class="pv"><div class="page"><button class="nav l" id="pvp" aria-label="Προηγούμενη σελίδα">‹</button><img id="pvi" alt="Σελίδα καταλόγου"><button class="nav r" id="pvn" aria-label="Επόμενη σελίδα">›</button></div><div class="thumbs" id="pvt"></div></div>`;
const CON=[
 {k:'feed',t:'Ταΐστρες ζώων',c:'Κτηνοτροφία',d:'Ταΐστρες από ανοξείδωτο χάλυβα, κατά παραγγελία.',img:'img/stock/EhTWHcMHVTI.webp'},
 {k:'tank',t:'Δεξαμενές',c:'Αποθήκευση',d:'Μεγάλες δεξαμενές από ανοξείδωτο χάλυβα, κατά παραγγελία.',img:'img/stock/sVothhm7iRI.webp'},
 {k:'custom',t:'Ειδικές κατασκευές',c:'Κατά παραγγελία',d:'Μεγάλες κατασκευές από ανοξείδωτο, σύμφωνα με το σχέδιο του πελάτη.',img:'img/stock/TtOdr8tYtUU.webp'}];
const WHY=[
 ['Αντοχή στη διάβρωση','Το χρώμιο (τουλάχιστον 10,5%) σχηματίζει λεπτή μεμβράνη οξειδίου που, υπό τις σωστές συνθήκες, αυτοεπισκευάζεται.','cst.gr, Περί Χάλυβα'],
 ['Υγιεινή και καθαρισμός','Η ευκολία καθαρισμού τον κάνει πρώτη επιλογή όπου η υγιεινή είναι κρίσιμη: νοσοκομεία, κουζίνες, μονάδες τροφίμων και φαρμάκων.','ASSDA'],
 ['Χαμηλή συντήρηση','Ανθεκτικό υλικό με ελάχιστη συντήρηση. Σε συγκρίσεις κόστους κύκλου ζωής βγαίνει συχνά η πιο οικονομική επιλογή.','ASSDA'],
 ['Μακροζωία','Τα προϊόντα από ανοξείδωτο παραμένουν σε χρήση πάνω από 20 χρόνια.','worldstainless (ISSF)'],
 ['Ανακύκλωση','Περίπου το 95% του ανοξείδωτου στο τέλος ζωής συλλέγεται και ανακυκλώνεται, και ο νέος χάλυβας περιέχει περίπου 48% ανακυκλωμένο υλικό, χωρίς απώλεια ιδιοτήτων.','worldstainless (ISSF)'],
 ['Θερμοκρασία και φωτιά','Αντέχει σε υψηλές θερμοκρασίες και στη φωτιά καλύτερα από τον κοινό χάλυβα. Ορισμένες ποιότητες μένουν ανθεκτικές και σε πολύ χαμηλές θερμοκρασίες.','cst.gr, ASSDA'],
 ['Κατεργασία','Κόβεται, συγκολλάται και διαμορφώνεται αποδοτικά, άρα μπορεί να γίνει ακριβώς η κατασκευή που χρειάζεστε.','ASSDA']];
const SRC='<a href="https://worldstainless.org/sustainability/environment/recycling/" target="_blank" rel="noopener">worldstainless (ISSF), Recycling</a> · <a href="https://www.assda.asn.au/benefits-of-stainless-steel" target="_blank" rel="noopener">ASSDA, Benefits of stainless steel</a> · cst.gr';
const conCard=x=>`<div class="pcard rv spot"><div class="ph"><img src="${x.img}" alt="${esc(x.t)} (ενδεικτική φωτογραφία)" loading="lazy"></div><div class="tx"><small>${esc(x.c)}</small><h3><a class="stretch" href="#constructions">${esc(x.t)}</a></h3><p>${esc(x.d)}</p></div></div>`;
let pending=null, prefill='';

/* 3D ράφι της αρχικής: κάθε υλικό δείχνει σε μια πραγματική γραμμή του πίνακα της CST */
const pyr=n=>w=>{const o=[];for(let r=0;r<n;r++)for(let i=0;i<n-r;i++)o.push([w/2+i*w*1.01+r*w*.505,w/2+r*w*.875]);return o};
const stack=(c,r)=>(w,h)=>{const o=[];for(let j=0;j<r;j++)for(let i=0;i<c;i++)o.push([w/2+i*w*1.025,h/2+j*h*1.02]);return o};
const RK=[
 {n:'Στρογγυλοί',k:'p-round',row:'60.3',th:2,d:[60.3],t:2,level:1,at:-2.12,spots:pyr(5),pick:11,zoom:1.15},
 {n:'Τετράγωνοι',k:'p-square',row:'50×50',th:2,d:[50,50],t:2,level:1,at:-.5,spots:stack(5,4),pick:17,zoom:1.1},
 {n:'Ορθογώνιοι',k:'p-rect',row:'100×60',th:2,d:[100,60],t:2,level:1,at:.78,spots:stack(3,3),pick:7,zoom:1.05},
 {n:'Διάτρητοι',k:'p-perforated',row:'101.4',th:2,d:[101.4],t:2,level:2,at:-2.1,spots:pyr(3),pick:4,fin:'grit'},
 {n:'Φύλλα',k:'p-sheets',row:'2.00',th:'1000×2000',d:[470,1000],t:8,level:2,at:-.62,spots:(w,h)=>[...Array(13)].map((_,i)=>[w/2+.05*((i*37)%5)/5,h/2+i*h*1.12]),pick:12,fin:'2B',zoom:1.35},
 {n:'Λωρίδες',k:'p-strips',row:'1',d:[],t:1,len:200,level:0,at:-2.12,spots:w=>[0,1,2,3].flatMap(i=>[0,-1.2,-2.4].map(z=>[w*(.5+i*1.01),w*.5,z])),pick:6,L:.8,fin:'2B',zoom:.52}];
let rackApi=null,view3=null,cfgSet=null,rkSel=0;
/* γραμμή πίνακα -> αριθμός γραμμής, βάρος, μονάδα, πλήθος μεγεθών */
const rkRow=q=>{const ts=P[q.k].tables,find=t=>t&&t.rows.slice(3).findIndex(r=>r[0].trim()===q.row);
 if(q.k==='p-strips'){const t=ts.find(t=>/Kg\/m2/i.test(t.rows[0]?.[1]||'')),r=t.rows.slice(1).findIndex(r=>num(r[0])===num(q.row));return{r,n:t.rows.length-1,v:num(t.rows[r+1][1]),u:'kg/m²'}}
 const sh=q.k==='p-sheets',t=ts.find(t=>(sh?/kg\/φύλλο/i:/kg\s*\/\s*m$/i).test((t.rows[2]?.[1]||'').trim())),r=find(t),j=t.rows[1].slice(1).findIndex(x=>sh?x===q.th:num(x)===q.th);
 return{r,j,n:t.rows.length-3,v:num(t.rows[r+3][j+1]),u:sh?'kg/φύλλο':'kg/m'}};

/* pages */
const home=()=>`
<section class="hero h3"><div class="bgimg"></div><div class="wrap"><div class="ht">
 <div class="lbl" style="color:var(--sky)">CST · Σέρρες, Ελλάδα</div>
 <h1>Θέτοντας ατσάλινα θεμέλια</h1>
 <div class="rot" aria-live="off"><span>Διασφαλίζει την επιτυχία των πελατών</span><span>Υπεροχή στην ποιότητα, αξιοπιστία στην παραγωγή</span><span>Ατσάλινη δέσμευση, ισχυρό όραμα</span></div>
 <div class="cta"><a class="btn" href="#products">Δείτε τα προϊόντα</a><a class="btn ghost" href="#contact">Ζητήστε προσφορά</a></div>
 <div class="since"><b>2006</b>Πρωτοπόροι στον χώρο</div></div>
 <div class="rk" id="rk"><canvas id="rack" aria-hidden="true"></canvas></div>
 <div class="pk"><p id="pkh">Τραβήξτε ένα προϊόν από το ράφι</p><div class="rchips" id="rchips" role="group" aria-labelledby="pkh">${RK.map((x,i)=>`<button type="button" data-i="${i}" aria-pressed="false">${esc(x.n)}</button>`).join('')}</div><div id="pkt" aria-live="polite"></div></div>
</div><div class="sheen"></div></section>
<div class="stats">
 <div><b data-n="18500">0</b><span>m² συνολική έκταση εργοστασίου</span></div>
 <div><b data-n="8300">0</b><span>m² στεγασμένοι χώροι</span></div>
 <div><b>TIG · Plasma</b><span>Συγκόλληση τελευταίας γενιάς</span></div>
 <div><b data-n="${D.products.length}">0</b><span>Κατηγορίες προϊόντων</span></div>
</div>
<section class="band"><div class="wrap">
 <div class="head"><div><div class="lbl">Η σειρά προϊόντων μας</div><h2>Με μια γρήγορη ματιά</h2></div>${chips()}</div>
 <p style="color:var(--mut);margin-bottom:32px">Η CST είναι η πρώτη εταιρία παραγωγής ανοξείδωτων σωλήνων, κοίλων δοκών και σωλήνων μορφής στην Ελλάδα, με μονάδες παραγωγής που ενσωματώνουν συγκολλητές TIG και Plasma τελευταίας γενιάς, αυστηρή παρακολούθηση των διαδικασιών παραγωγής και πειθαρχημένο, ορθά εκπαιδευμένο προσωπικό.</p>
 <div class="grid" id="pgrid">${D.products.map(pcard).join('')}</div>
</div></section>
<section class="band dark"><div class="wrap">${cfgHTML()}</div></section>
${marq()}
<section class="band"><div class="wrap"><div class="head"><div><div class="lbl">Εφαρμογές</div><h2>Πού χρησιμοποιούνται τα προϊόντα μας</h2></div></div>${appsHTML()}</div></section>
<section class="band alt"><div class="wrap split">
 <div class="stack-img rv"><img src="img/companyProfile-4c3e8.webp" alt="Το εργοστάσιο της CST" loading="lazy"><img src="img/aboutPlant_2-c9a61.webp" alt="Γραμμή παραγωγής" loading="lazy"></div>
 <div class="rv"><div class="lbl">Σχετικά με την CST</div><h2>Μια νεανική αλλά πεπειραμένη ομάδα</h2>
  <p>${esc(co[0]?.x)}</p>
  <div class="acc"><details><summary>Δήλωση αποστολής</summary><p>${esc(co[1]?.x)}</p></details><details><summary>Όραμα</summary><p>${esc(co[co.length-1]?.x)}</p></details></div>
  <p style="margin-top:24px"><a class="btn ghost" href="#company">Η εταιρεία</a></p></div>
</div></section>
<section class="band dark"><div class="wrap">
 <div class="head"><div><div class="lbl">Δομές και δεδομένα ανοξείδωτου χάλυβα</div><h2>Τέσσερις οικογένειες, μία επιλογή</h2></div><p>Επιλέξτε οικογένεια για να δείτε σύσταση και χρήσεις.</p></div>
 ${steelHTML(false)}
</div></section>
<section class="band dark"><div class="wrap">
 <div class="head"><div><div class="lbl">Γραμμή παραγωγής</div><h2>Φτιάξτε έναν σωλήνα</h2></div><p>Σύρετε τη μπάρα και δείτε τη λωρίδα να γίνεται σωλήνας.</p></div>
 <div class="mill" id="mill"><canvas id="mc" aria-hidden="true"></canvas></div>
 <div class="mctl"><button type="button" class="mplay" id="mplay" aria-label="Αναπαραγωγή"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path class="a" d="M7 4l13 8-13 8z"/><path class="b" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><input type="range" id="mr" min="0" max="1000" value="0" aria-label="Πρόοδος παραγωγής"></div>
 <div class="mst" id="mst">${MSTEP.map((x,i)=>`<button type="button" data-i="${i}">${esc(x[1])}</button>`).join('')}</div>
 <p class="mtx" id="mtx"></p><p class="msm">Απλοποιημένη απεικόνιση, όχι το πραγματικό μηχάνημα.</p>
</div></section>
<section class="band"><div class="wrap split" style="align-items:start">
 <div><div class="lbl">Ποιότητα</div><h2>Από τη λωρίδα στη βέργα των 6 μέτρων</h2><p style="color:var(--mut)">Κάθε σωλήνας περνά από ηλεκτρονικό έλεγχο. Αυτές είναι οι ανοχές που δηλώνει η CST στον κατάλογό της.</p>${stepsHTML()}</div>
 <div>${qualHTML()}</div>
</div></section>
<section class="band alt"><div class="wrap">
 <div class="head"><div><div class="lbl">Οι υπηρεσίες μας</div><h2>Μηχανήματα και φινιρίσματα</h2></div><a class="btn ghost" href="#services">Όλες οι υπηρεσίες</a></div>
 <div class="svc">${D.services.map(s=>`<a class="scard rv spot" href="#${s.id}"><img src="${svcImg[s.id]}" alt="" loading="lazy"><div><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p></div></a>`).join('')}</div>
</div></section>
<section class="band dark" style="position:relative;overflow:hidden"><div class="wrap">
 <div class="head"><div><div class="lbl">Κατασκευές από ανοξείδωτο</div><h2>Ταΐστρες, δεξαμενές, ειδικές κατασκευές</h2></div><a class="btn" href="#constructions">Δείτε περισσότερα</a></div>
 <div class="grid">${CON.map(conCard).join('')}</div>
</div></section>
<section class="band"><div class="wrap">
 <div class="head"><div><div class="lbl">Το εργοστάσιο</div><h2>Από το ρολό στον σωλήνα</h2></div><div class="galnav"><button data-g="-1" aria-label="Προηγούμενη">‹</button><button data-g="1" aria-label="Επόμενη">›</button></div></div>
 ${gal(GAL,'g1')}
</div></section>
<section class="band alt"><div class="wrap">
 <div class="head"><div><div class="lbl">Μείνετε σε επικοινωνία</div><h2>Τελευταία νέα</h2></div><p>Εκθέσεις στις οποίες συμμετείχαμε και άρθρα για τη δουλειά μας.</p></div>
 <div class="grid">${D.posts.map(ncard).join('')}</div>
</div></section>
<section class="band dark" id="catalogs"><div class="wrap"><div class="head"><div><div class="lbl">Κατάλογοι</div><h2>Ξεφυλλίστε τον κατάλογο</h2></div><p>Όλες οι σελίδες εδώ, χωρίς να κατεβάσετε αρχείο.</p></div>${pvHTML()}</div></section>`;
const catalog=()=>phead('Κατάλογοι','Ο πλήρης κατάλογος προϊόντων και το εταιρικό έντυπο της CST.','img/catalogue-36f0b.webp',[['Κατάλογοι']])+`<section class="band dark"><div class="wrap">${pvHTML()}</div></section>`;

const phead=(title,sub,img,crumbs)=>`<section class="phead">${img?`<div class="bgimg" style="background-image:url('${img}')"></div>`:''}<div class="wrap"><div class="crumb"><a href="#home">Αρχική</a>${crumbs.map(c=>`<span>/</span>${c[1]?`<a href="#${c[1]}">${esc(c[0])}</a>`:`<span>${esc(c[0])}</span>`}`).join('')}</div><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div></section>`;

const company=()=>phead('Η εταιρεία','Μια νεανική αλλά πεπειραμένη ομάδα','img/companyProfile-4c3e8.webp',[['Η εταιρεία']])+`
<section class="band"><div class="wrap split" style="align-items:start">
 <div class="prose rv"><div class="lbl">Εταιρικό προφίλ</div><h2>Ανοξείδωτος χάλυβας από τη Βόρεια Ελλάδα</h2><p>${esc(co[0]?.x)}</p>
 <div class="kv" style="margin:28px 0"><div><small>Συνολική έκταση</small><b>18.500 m²</b></div><div><small>Στεγασμένοι χώροι</small><b>8.300 m²</b></div><div><small>Έδρα</small><b>ΒΙ.ΠΕ. Σερρών</b></div></div><p class="src">Πηγή: εταιρικό προφίλ στο cst.gr και κατάλογος προϊόντων CST.</p></div>
 <div class="stack-img rv"><img src="img/companyProfile_1-f5b9b.webp" alt="" loading="lazy"><img src="img/companyProfile_2-b6dcf.webp" alt="" loading="lazy"></div>
</div></section>
<section class="band alt"><div class="wrap split" style="align-items:start">
 <div class="rv"><div class="lbl">Δήλωση αποστολής</div><h2>Πετυχαίνουμε όταν πετυχαίνουν οι πελάτες μας</h2></div>
 <div class="prose rv">${co.slice(1,-1).map(p=>`<p>${esc(p.x)}</p>`).join('')}</div>
</div></section>
<section class="band dark"><div class="wrap"><div class="lbl">Όραμα</div><p style="font-size:clamp(22px,3vw,34px);line-height:1.3;font-weight:300;max-width:32ch;color:#fff">${esc(co[co.length-1]?.x)}</p></div></section>
<section class="band"><div class="wrap"><div class="head"><h2>Το εργοστάσιο</h2><div class="galnav"><button data-g="-1" aria-label="Προηγούμενη">‹</button><button data-g="1" aria-label="Επόμενη">›</button></div></div>${gal(GAL,'g1')}</div></section>`;

const products=()=>phead('Τα προϊόντα μας','Σωλήνες, κοίλες διατομές, φύλλα, λωρίδες και συνδετήρες από ανοξείδωτο χάλυβα.','img/productsBackground-10955.webp',[['Προϊόντα']])+`
<section class="band"><div class="wrap"><div class="head"><p>Κάθε προϊόν έχει πίνακα διαστάσεων και υπολογιστή βάρους.</p>${chips()}</div><div class="grid" id="pgrid">${D.products.map(pcard).join('')}</div></div></section>
<section class="band dark"><div class="wrap">${cfgHTML()}</div></section>`;

/* spec tables -> interactive tools */
let TOOLS=[];
function toolFor(tables,pid){
 const out=[];TOOLS=[];
 const kgm=tables.filter(t=>t.rows.length>3&&/kg\s*\/\s*m$/i.test((t.rows[2]?.[1]||'').trim()));
 const sheet=tables.filter(t=>/kg\/φύλλο/i.test(t.rows[2]?.[1]||''));
 const m2=tables.filter(t=>/Kg\/m2/i.test(t.rows[0]?.[1]||''));
 const grade=tables.filter(t=>/ΠΟΙΟΤΗΤΑ/.test(t.rows[0]?.[0]||''));
 const surf=tables.filter(t=>/ΣΤΟΙΧΕΙΑ ΕΠΙΦΑΝΕΙΑΣ/.test(t.rows[0]?.[0]||''));
 const single=tables.filter(t=>t.rows.every(r=>r.length===1));
 if(kgm.length){const t=kgm[0];const th=t.rows[1].slice(1);const rows=t.rows.slice(3).map(r=>({d:r[0],v:r.slice(1).map(num)}));
  TOOLS.push({type:'kgm',th,rows});
  out.push(`<div class="tool rv"><div class="tb"><h3>Πίνακας μεγεθών · βάρος kg/m</h3><input type="search" id="tf" placeholder="Αναζήτηση διάστασης" aria-label="Αναζήτηση διάστασης"></div>
  <div class="tmax scroll"><table id="tt"><thead><tr><th>${esc(t.rows[1][0])}</th>${th.map(x=>`<th>${esc(x)} mm</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr data-d="${esc(r.d)}"><td>${esc(r.d)}</td>${r.v.map((v,j)=>isNaN(v)?'<td class="na">–</td>':`<td class="c" data-r="${i}" data-c="${j}">${esc(t.rows[i+3][j+1])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="calc"><label>${esc(t.rows[1][0])}<select id="cd">${rows.map((r,i)=>`<option value="${i}">${esc(r.d)}</option>`).join('')}</select></label><label>Πάχος (mm)<select id="ct"></select></label><label>Μήκος ανά τεμάχιο (m)<input id="cl" type="number" inputmode="decimal" min="0" step="0.5" value="6"></label><label>Τεμάχια<input id="cq" type="number" inputmode="numeric" min="1" step="1" value="10"></label><div class="res" id="cr"></div></div>
  <p class="note">Ο υπολογισμός είναι θεωρητικός και βασίζεται στις τιμές του πίνακα. Πατήστε ένα κελί για να το επιλέξετε.</p></div>`)}
 if(sheet.length){const sizes=sheet.flatMap(t=>t.rows[1].slice(1));const rows=sheet[0].rows.slice(3).map((r,i)=>{const raw=[...r.slice(1),...(sheet[1]?.rows[i+3]?.slice(1)||[])];return{d:r[0],raw,v:raw.map(num)}});
  TOOLS.push({type:'sheet',sizes,rows});
  out.push(`<div class="tool rv"><div class="tb"><h3>Πίνακας μεγεθών · kg ανά φύλλο</h3><input type="search" id="tf" placeholder="Αναζήτηση πάχους" aria-label="Αναζήτηση πάχους"></div>
  <div class="tmax scroll"><table id="tt"><thead><tr><th>Πάχος mm</th>${sizes.map(s=>`<th>${esc(s)}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr data-d="${esc(r.d)}"><td>${esc(r.d)}</td>${r.v.map((v,j)=>`<td class="c" data-r="${i}" data-c="${j}">${esc(r.raw[j])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  <div class="calc"><label>Πάχος (mm)<select id="cd">${rows.map((r,i)=>`<option value="${i}">${esc(r.d)}</option>`).join('')}</select></label><label>Μέγεθος (L × W mm)<select id="ct">${sizes.map((s,i)=>`<option value="${i}">${esc(s)}</option>`).join('')}</select></label><label>Φύλλα<input id="cq" type="number" inputmode="numeric" min="1" value="10"></label><div class="res" id="cr"></div></div>
  <p class="note">Θεωρητικό βάρος σύμφωνα με τον πίνακα. Πατήστε ένα κελί για να το επιλέξετε.</p></div>`)}
 if(m2.length){const t=m2[0];const rows=t.rows.slice(1).map(r=>({d:r[0],v:num(r[1])}));
  TOOLS.push({type:'m2',rows});
  out.push(`<div class="tool rv"><div class="tb"><h3>Πίνακας δεδομένων · βάρος kg/m²</h3></div>
  <div class="tmax scroll"><table id="tt"><thead><tr><th>Πάχος mm</th><th>Βάρος kg/m²</th></tr></thead><tbody>${rows.map((r,i)=>`<tr data-d="${esc(r.d)}"><td>${esc(r.d)}</td><td class="c" data-r="${i}" data-c="0">${esc(t.rows[i+1][1])}</td></tr>`).join('')}</tbody></table></div>
  <div class="calc"><label>Πάχος (mm)<select id="cd">${rows.map((r,i)=>`<option value="${i}">${esc(r.d)}</option>`).join('')}</select></label><label>Πλάτος (mm)<input id="cw" type="number" inputmode="decimal" min="1" value="1000"></label><label>Μήκος (m)<input id="cl" type="number" inputmode="decimal" min="0" value="100"></label><div class="res" id="cr"></div></div>
  <p class="note">Θεωρητικό βάρος = kg/m² × πλάτος × μήκος.</p></div>`)}
 if(single.length){const t=single[0];out.push(`<div class="tool rv"><div class="tb"><h3>${esc(t.rows[0][0])}</h3></div><div class="dchips">${t.rows.slice(1).map(r=>`<span>${esc(r[0])}</span>`).join('')}</div></div>`)}
 const pre=[];
 if(grade.length){const t=grade[0];pre.push(`<div class="tool rv" style="margin-top:32px"><div class="tb"><h3>Ποιότητες και διαθεσιμότητα</h3></div><div class="scroll"><table><tbody>${t.rows.map(r=>`<tr>${r.map(c=>`<td style="text-align:left">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`)}
 if(surf.length){const t=surf[0];pre.push(`<div class="kv rv" style="margin-top:20px">${t.rows[0].slice(1).map(c=>{const [a,b]=c.split(':');return `<div><small>Φινίρισμα επιφάνειας</small><b>${esc(a)}</b> <span style="color:var(--mut)">${esc(b||'')}</span></div>`}).join('')}</div>`)}
 return pre.join('')+out.join('');
}

const product=id=>{const p=P[id];const imgs=p.imgs.filter((x,i,a)=>a.findIndex(y=>y.full===x.full)===i);
 const facts=p.text.filter(b=>b.t==='p').flatMap(b=>b.x.split(/(?<=\.)\s+(?=[Α-ΩA-ZА-Я])/)).filter(Boolean);
 const lists=p.text.filter(b=>b.t==='ul');
 const glist=imgs.map(i=>i.full);
 return phead(p.title,p.sub,cover[id]&&!iconOnly.has(id)?cover[id]:'img/productsBackground-10955.webp',[['Προϊόντα','products'],[p.title]])+`
<section class="band"><div class="wrap"><div class="pgrid">
 <div class="rv">${imgs.length?`<div class="pimgs" id="g2">${imgs.map((g,i)=>`<button data-lb="g2" data-i="${i}" aria-label="Μεγέθυνση"><img src="${g.s}" alt="${esc(p.title)}" loading="lazy"></button>`).join('')}</div>`:(p.icon?`<div style="aspect-ratio:4/3;display:grid;place-items:center;border-radius:var(--r);background:linear-gradient(135deg,#dfe7ef,#9fb3c8)"><img src="${p.icon}" alt="" style="width:45%"></div>`:'')}</div>
 <div class="rv"><div class="lbl">Γενικές πληροφορίες</div><h2>${esc(p.title)}</h2>
  ${facts.length?`<ul class="facts">${facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}
  ${lists.map(l=>`<ul class="facts">${l.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`).join('')}
  <p style="margin-top:24px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="#contact" data-prod="${esc(p.title)}">Ζητήστε προσφορά</a><a class="btn ghost" href="#catalog">Δείτε τον κατάλογο</a></p>
 </div></div>
 ${toolFor(p.tables,id)}
 ${['p-round','p-square','p-rect','p-perforated'].includes(id)?`<div style="margin-top:72px"><div class="lbl">Ποιότητα και ανοχές</div><h2>Τι εγγυάται η παραγωγή</h2>${qualHTML()}</div>`:''}
 <h2 style="margin-top:80px">Άλλα προϊόντα</h2><div class="grid" style="margin-top:24px">${D.products.filter(x=>x.id!==id).slice(0,4).map(pcard).join('')}</div>
</div></section>`;window._gl={g2:glist}};

const services=()=>phead('Οι υπηρεσίες μας','Ισιωτικό, σχιστικό, γυάλισμα και σατινάρισμα.','img/straightening_1-46c26.webp',[['Υπηρεσίες']])+`
<section class="band"><div class="wrap"><div class="svc">${D.services.map(s=>`<a class="scard rv" href="#${s.id}"><img src="${svcImg[s.id]}" alt="" loading="lazy"><div><h3>${esc(s.title)}</h3><p>${esc(s.desc)}</p></div></a>`).join('')}</div></div></section>`;

const service=id=>{const s=S[id];const t=s.tables[0];const hasHead=/Length|Εύρος/.test(t?.rows[0]?.[0]||'');
 const glist=s.imgs.map(i=>i.full);window._gl={g3:glist};
 return phead(s.title,s.desc,svcImg[id],[['Υπηρεσίες','services'],[s.title]])+`
<section class="band"><div class="wrap split" style="align-items:start">
 <div class="rv"><div class="lbl">Περιγραφή μηχανής</div><h2>Τεχνικά στοιχεία</h2>
 ${t?(hasHead?`<div class="tool" style="margin-top:0"><table><thead><tr>${t.rows[0].map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:`<div class="kv">${t.rows.map(r=>`<div><small>${esc(r[0])}</small><b>${esc(r[1])}</b></div>`).join('')}</div>`):''}
 <p style="margin-top:28px"><a class="btn" href="#contact">Ρωτήστε μας για την υπηρεσία</a></p></div>
 <div class="rv">${gal(glist,'g3')}<div class="galnav" style="margin-top:12px"><button data-g="-1" aria-label="Προηγούμενη">‹</button><button data-g="1" aria-label="Επόμενη">›</button></div></div>
</div></section>`};

const steel=()=>{const intro=[];for(const b of D.steel){if(b.t==='h')break;if(b.t==='p')intro.push(b.x)}
 return phead('Περί χάλυβα','Σχετικά με τον ανοξείδωτο χάλυβα','img/steelBasics-2ab51.webp',[['Περί χάλυβα']])+`
<section class="band"><div class="wrap split" style="align-items:start"><div class="prose rv">${intro.map(t=>`<p>${esc(t)}</p>`).join('')}</div><div class="rv"><img src="img/aboutSteel-2ef0c.webp" alt="Διάγραμμα απώλειας βάρους σε σχέση με την περιεκτικότητα σε χρώμιο" style="width:100%;border-radius:var(--r);background:#fff;padding:12px"><p class="note" style="padding:8px 0">Απώλεια βάρους σε σχέση με το ποσοστό χρωμίου.</p></div></div></section>
<section class="band dark"><div class="wrap"><div class="head"><div><div class="lbl">Τα τέσσερα βασικά είδη</div><h2>Οικογένειες ανοξείδωτου χάλυβα</h2></div></div>${steelHTML(true)}</div></section>`};

const news=()=>phead('Νέα','Εκθέσεις, άρθρα και δραστηριότητες της CST.','img/infacoma_2010-a4a7c.webp',[['Νέα']])+`<section class="band"><div class="wrap"><div class="grid">${D.posts.map(ncard).join('')}</div></div></section>`;
const post=id=>{const p=N[id];window._gl={};return phead(p.title,p.cat+(p.date?' · '+p.date:''),p.img.s,[['Νέα','news'],[p.title]])+`<section class="band"><div class="wrap" style="max-width:820px"><img src="${p.img.s}" alt="" style="border-radius:var(--r);margin-bottom:32px;width:100%"><div class="prose">${blocksHTML(p.body)}</div><p style="margin-top:40px"><a class="btn ghost" href="#news">← Όλα τα νέα</a></p></div></section>`};
const terms=()=>phead('Όροι και προϋποθέσεις','Γενικοί όροι πώλησης (το κείμενο υπάρχει μόνο στα αγγλικά στο τρέχον site).',null,[['Όροι και προϋποθέσεις']])+`<section class="band"><div class="wrap" style="max-width:900px"><ol class="terms" lang="en">${D.terms.map(t=>`<li><span>${esc(t)}</span></li>`).join('')}</ol></div></section>`;
const ico={pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',ph:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/></svg>',ml:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>'};
const contact=()=>phead('Επικοινωνία','Στείλτε μας το ερώτημά σας και θα επικοινωνήσουμε μαζί σας το συντομότερο δυνατό.','img/companyProfile-4c3e8.webp',[['Επικοινωνία']])+`
<section class="band"><div class="wrap split" style="align-items:start">
 <form class="q rv" id="qf" novalidate>
  <label>Ονοματεπώνυμο<input name="name" required autocomplete="name"></label>
  <label>Εταιρεία<input name="company" autocomplete="organization"></label>
  <label>Email<input name="email" type="email" required autocomplete="email"></label>
  <label>Τηλέφωνο<input name="phone" type="tel" autocomplete="tel"></label>
  <label class="full">Ενδιαφέρομαι για<select name="prod" id="qprod"><option>Γενική ερώτηση</option>${D.products.map(p=>`<option>${esc(p.title)}</option>`).join('')}${D.services.map(s=>`<option>${esc(s.title)}</option>`).join('')}${CON.map(c=>`<option>${esc(c.t)}</option>`).join('')}</select></label>
  <label class="full">Μήνυμα<textarea name="msg" required placeholder="Διαστάσεις, πάχος, ποιότητα, ποσότητα…"></textarea></label>
  <div class="full"><button class="btn" type="submit">Αποστολή μηνύματος</button></div>
 </form>
 <div class="cinfo rv">
  <a href="https://www.google.com/maps/search/?api=1&query=CST+%CE%92%CE%B9%CE%BF%CE%BC%CE%B7%CF%87%CE%B1%CE%BD%CE%B9%CE%BA%CE%AE+%CE%A0%CE%B5%CF%81%CE%B9%CE%BF%CF%87%CE%AE+%CE%A3%CE%B5%CF%81%CF%81%CF%8E%CE%BD" target="_blank" rel="noopener">${ico.pin}<span><small>Διεύθυνση</small>Τομέας 1, Βιομηχανική Περιοχή Σερρών<br>62120 Σέρρες, Ελλάδα</span></a>
  <a href="tel:+302321077044">${ico.ph}<span><small>Τηλέφωνο</small>(+30) 23210 77044<br><small>Κινητό (+30) 6977 618759 · Φαξ (+30) 23210 74696</small></span></a>
  <div>${ico.ml}<span><small>Email</small>${esc(D.email)}</span></div>
 </div>
</div></section>`;

const constructions=()=>`<section class="phead"><div class="bgimg" style="background-image:url('img/stock/tRrIXmtOmL4.webp');opacity:.4"></div><div class="wrap"><div class="crumb"><a href="#home">Αρχική</a><span>/</span><span>Κατασκευές</span></div><h1>Κατασκευές από ανοξείδωτο χάλυβα</h1><p>Ταΐστρες ζώων, μεγάλες δεξαμενές και ειδικές κατασκευές, κατά παραγγελία.</p></div></section>
<section class="band"><div class="wrap"><div class="head"><div><div class="lbl">Τι κατασκευάζουμε</div><h2>Από το σχέδιο στο τελικό κομμάτι</h2></div><a class="btn" href="#contact" id="conq">Ζητήστε προσφορά</a></div><div class="grid">${CON.map(conCard).join('')}</div>
<p class="src">Οι φωτογραφίες είναι ενδεικτικές.</p></div></section>
<section class="band alt"><div class="wrap"><div class="head"><div><div class="lbl">Γιατί ανοξείδωτο</div><h2>Φτιαγμένο για να αντέχει</h2></div></div>
<div class="qgrid">${WHY.map(w=>`<div class="qcard rv spot"><b style="font-size:21px;font-weight:600">${esc(w[0])}</b><p>${esc(w[1])}</p><small class="cred" style="margin-top:10px">Πηγή: ${esc(w[2])}</small></div>`).join('')}</div>
<p class="src">Πηγές: ${SRC}</p></div></section>
<section class="band dark" style="position:relative;overflow:hidden"><div class="bgimg" style="position:absolute;inset:0;background:url('img/stock/enPxH6uqABg.webp') center/cover;opacity:.25"></div><div class="wrap" style="position:relative"><div class="lbl">Αίτημα κατασκευής</div><h2 style="color:#fff;max-width:20ch">Έχετε σχέδιο ή διαστάσεις; Στείλτε μας τι χρειάζεστε.</h2><p style="margin-top:24px"><a class="btn" href="#contact" id="conq2">Αίτημα κατασκευής</a></p></div></section>`;
const R={home,company,products,services,steel,news,terms,contact,catalog,constructions};
let lastProd='';
function route(){
 Steel.clear();rackApi=view3=cfgSet=null;
 const h=(location.hash||'#home').slice(1);document.body.classList.remove('menu');
 let html;
 if(R[h])html=R[h]();else if(P[h])html=product(h);else if(S[h])html=service(h);else if(N[h])html=post(h);else html=home();
 document.body.classList.toggle('home',!h||h==='home'||!(R[h]||P[h]||S[h]||N[h]));
 app.innerHTML=html;document.body.dataset.r=h.startsWith('p-')?'product':h.startsWith('s-')?'service':h.startsWith('n-')?'post':(R[h]?h:'home');
 document.querySelectorAll('nav.main a.nl').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+h||(h.startsWith('p-')&&a.getAttribute('href')==='#products')||(h.startsWith('s-')&&a.getAttribute('href')==='#services')||(h.startsWith('n-')&&a.getAttribute('href')==='#news')));
 const t=document.querySelector('.phead h1,.hero h1');document.title=(h==='home'||!t?'CST – Ανοξείδωτοι σωλήνες και κοίλες διατομές':t.textContent+' – CST');
 window.scrollTo(0,0);wire();
 if(h==='contact'&&lastProd){const s=document.getElementById('qprod');if(s)s.value=lastProd;const m=document.querySelector('#qf textarea');if(m&&prefill){m.value=prefill;prefill=''}}
 if(pending&&P[h]){const tf=document.getElementById('tf'),cd=document.getElementById('cd');if(cd&&pending.r!=null){cd.value=pending.r;cd.dispatchEvent(new Event('change'))}if(tf&&pending.q){tf.value=pending.q;tf.dispatchEvent(new Event('input'))}const t=document.querySelector('.tool');t&&setTimeout(()=>t.scrollIntoView({behavior:'smooth'}),300);pending=null}
}
function toast(m){const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.k);toast.k=setTimeout(()=>t.classList.remove('on'),3800)}

function carousels(){
 document.querySelectorAll('#app .grid, #app .qgrid, #app .svc').forEach(g=>{
  if(g.id==='pgrid'&&document.body.dataset.r==='products')return;
  const n=g.children.length;if(n<2)return;
  g.classList.add('car');
  const d=document.createElement('div');d.className='cdots';d.setAttribute('aria-hidden','true');
  d.innerHTML=[...g.children].map((_,i)=>`<b class="${i?'':'on'}"></b>`).join('')+`<span class="cnt">1 / ${n}</span>`;
  g.after(d);
  const upd=()=>{const vis=[...g.children].filter(c=>c.style.display!=='none');const x=g.scrollLeft+g.clientWidth/2;let k=0,best=1e9;vis.forEach((c,i)=>{const m=Math.abs(c.offsetLeft+c.offsetWidth/2-x);if(m<best){best=m;k=i}});
   const bs=d.querySelectorAll('b');bs.forEach((b,i)=>{b.classList.toggle('on',i===k);b.style.display=i<vis.length?'':'none'});d.querySelector('.cnt').textContent=`${k+1} / ${vis.length}`};
  g.addEventListener('scroll',()=>{cancelAnimationFrame(g._r);g._r=requestAnimationFrame(upd)},{passive:true});
  d.addEventListener('click',e=>{const b=e.target.closest('b');if(!b)return;const i=[...d.querySelectorAll('b')].indexOf(b);const c=[...g.children].filter(c=>c.style.display!=='none')[i];c&&g.scrollTo({left:c.offsetLeft-(g.clientWidth-c.offsetWidth)/2,behavior:'smooth'})});
  g._upd=upd;
 });
}
const clampN=(v,a,b)=>Math.max(a,Math.min(b,v));
/* το 3D ξεκινά όταν πλησιάζει στην οθόνη· αν αποτύχει, μένει η απλή σελίδα */
function near(el,run,fail){const page=app.firstElementChild,io=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();Steel.load().then(()=>{if(app.firstElementChild===page)run()}).catch(()=>{if(fail&&el.isConnected)fail()})},{rootMargin:'500px'});io.observe(el)}
function wire3(){
 const $=id=>document.getElementById(id),calm=Steel.reduce?'auto':'smooth';
 const hero=$('rk');
 if(hero){const ch=$('rchips');
  const pick=(i,user)=>{rkSel=i;const q=RK[i],w=rkRow(q);[...ch.children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
   if(user&&ch.scrollWidth>ch.clientWidth){const b=ch.children[i];ch.scrollTo({left:b.offsetLeft-ch.offsetLeft-ch.clientWidth/2+b.offsetWidth/2,behavior:calm})}
   const size=q.k==='p-round'||q.k==='p-perforated'?`Ø${q.row} × ${q.th} mm`:q.k==='p-sheets'?`${q.th} × 2 mm`:q.k==='p-strips'?'1 mm':`${q.row} × ${q.th} mm`;
   $('pkt').innerHTML=`<div class="pi"><b>${esc(size)}</b><span>${fmt(w.v,w.u==='kg/φύλλο'?1:3)} <i>${w.u}</i></span><span>${w.n} <i>μεγέθη στον πίνακα</i></span></div><div class="pb"><button type="button" id="r1">Αλλάξτε διάσταση</button><a href="#${q.k}" id="r2">Πλήρης πίνακας</a></div>`;
   $('r1').onclick=()=>{cfgSet&&cfgSet(q.k,w.r,w.j);document.querySelector('.cfg').scrollIntoView({behavior:calm,block:'start'})};
   $('r2').onclick=()=>{pending={r:w.r,q:''}};
   rackApi&&rackApi.select(i)};
  ch.addEventListener('click',e=>{const b=e.target.closest('button');b&&pick(+b.dataset.i,1)});pick(rkSel);
  near(hero,()=>{rackApi=Steel.rack($('rack'),RK,i=>pick(i,1));hero.classList.add('on');setTimeout(()=>rackApi&&rackApi.select(rkSel),Steel.reduce?0:700)},()=>document.querySelector('.hero').classList.add('no3'))}
 const mb=$('mill');
 if(mb){const rg=$('mr'),pl=$('mplay'),st=[...$('mst').children];let api,cur=-1,auto=0;
  const show=(p,playing)=>{if(playing||document.activeElement!==rg)rg.value=Math.round(p*1000);rg.style.setProperty('--p',(playing?p*100:rg.value/10)+'%');pl.classList.toggle('on',playing);let i=0;MSTEP.forEach((m,j)=>{if(p>=m[0]-.001)i=j});if(i!==cur){cur=i;st.forEach((b,j)=>{b.classList.toggle('on',j===i);b.classList.toggle('dn',j<i)});$('mtx').textContent=STEPS[MSTEP[i][2]][1]}};
  show(0,false);
  rg.addEventListener('input',()=>{auto=1;api?api.to(rg.value/1000):show(rg.value/1000,false);rg.style.setProperty('--p',rg.value/10+'%')});
  $('mst').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;auto=1;const q=MSTEP[+b.dataset.i][3];rg.value=q*1000;api?api.to(q):show(q,false)});
  pl.addEventListener('click',()=>{auto=1;if(!api)return;pl.classList.contains('on')?(api.stop(),pl.classList.remove('on')):api.play()});
  near(mb,()=>{api=Steel.mill($('mc'),show);window.__mill=api;mb.classList.add('on');
   if(!Steel.reduce){const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){io.disconnect();if(!auto)api.play()}},{threshold:.6});io.observe(mb)}},()=>{mb.hidden=true;pl.hidden=true})}
}
function wire(){
 carousels();
 /* reveal + counters */
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
 document.querySelectorAll('.rv').forEach(el=>io.observe(el));
 const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target,n=+el.dataset.n,i=[...el.parentNode.parentNode.children].indexOf(el.parentNode);co.unobserve(el);el.classList.add('cnt');setTimeout(()=>{const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/2200);el.textContent=Math.round(n*(1-(1-k)**3)).toLocaleString(LOC);if(k<1)requestAnimationFrame(step);else el.classList.add('done')};requestAnimationFrame(step)},250+i*180)}),{threshold:1,rootMargin:'0px 0px -18% 0px'});
 document.querySelectorAll('[data-n]').forEach(el=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)el.textContent=(+el.dataset.n).toLocaleString(LOC);else co.observe(el)});
 /* product filter */
 const pc=document.getElementById('pchips');
 if(pc)pc.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;pc.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b));const c=b.dataset.c;document.querySelectorAll('#pgrid .pcard').forEach(a=>a.style.display=c==='Όλα'||a.dataset.cat===c?'':'none');const g=document.getElementById('pgrid');if(g&&g._upd){g.scrollTo({left:0});g._upd()}});
 /* steel tabs */
 document.querySelectorAll('.tabs').forEach(tb=>tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tb.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});document.getElementById('spanel').innerHTML=steelPanel(+b.dataset.s)}));
 /* galleries */
 document.querySelectorAll('.galnav button').forEach(b=>b.addEventListener('click',()=>{const g=b.closest('.wrap,.rv').querySelector('.gal');if(g)g.scrollBy({left:(+b.dataset.g)*g.clientWidth*.8,behavior:'smooth'})}));
 /* quote buttons */
 document.querySelectorAll('[data-prod]').forEach(a=>a.addEventListener('click',()=>{lastProd=a.dataset.prod}));
 /* calculator */
 const T=TOOLS[0],cd=document.getElementById('cd'),ct=document.getElementById('ct'),cr=document.getElementById('cr'),tt=document.getElementById('tt');
 if(T&&cd&&cr&&location.hash.startsWith('#p-')){
  const fillT=()=>{if(T.type!=='kgm')return;const r=T.rows[cd.value],cur=ct.value;ct.innerHTML=T.th.map((x,j)=>isNaN(r.v[j])?'':`<option value="${j}">${esc(x)}</option>`).join('');if([...ct.options].some(o=>o.value===cur))ct.value=cur};
  const val=id=>Math.max(0,num(document.getElementById(id)?.value||0)||0);
  const calc=()=>{const r=T.rows[cd.value];let unit,kg,extra='';
   if(T.type==='kgm'){unit=r.v[ct.value];const L=val('cl'),q=val('cq');kg=unit*L*q;extra=`${fmt(unit,3)} kg/m × ${fmt(L,1)} m × ${fmt(q,0)} τεμ.`}
   else if(T.type==='sheet'){unit=r.v[ct.value];const q=val('cq');kg=unit*q;extra=`${fmt(unit,1)} kg/φύλλο × ${fmt(q,0)} φύλλα`}
   else {unit=r.v;const W=val('cw'),L=val('cl');kg=unit*W/1000*L;extra=`${fmt(unit,3)} kg/m² × ${fmt(W/1000,3)} m × ${fmt(L,1)} m`}
   cr.innerHTML=`<small>Εκτιμώμενο βάρος</small><b>${isNaN(kg)?'–':fmt(kg,kg>=100?0:2)} kg</b><small>${esc(extra)}</small>`;
   if(tt){tt.querySelectorAll('td.sel').forEach(c=>c.classList.remove('sel'));const c=tt.querySelector(`td.c[data-r="${cd.value}"][data-c="${T.type==='m2'?0:ct.value}"]`);if(c)c.classList.add('sel')}};
  fillT();calc();
  cd.addEventListener('change',()=>{fillT();calc()});ct&&ct.addEventListener('change',calc);
  document.querySelectorAll('.calc input').forEach(i=>i.addEventListener('input',calc));
  tt&&tt.addEventListener('click',e=>{const c=e.target.closest('td.c');if(!c)return;cd.value=c.dataset.r;fillT();if(ct)ct.value=c.dataset.c;calc();cr.scrollIntoView({behavior:'smooth',block:'nearest'})});
  const tf=document.getElementById('tf');tf&&tf.addEventListener('input',()=>{const q=tf.value.trim().replace(/x/gi,'×').replace(',','.');tt.querySelectorAll('tbody tr').forEach(r=>r.style.display=!q||r.dataset.d.includes(q)?'':'none')});
 }
 /* spotlight */
 document.querySelectorAll('.spot').forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--x',e.clientX-r.left+'px');el.style.setProperty('--y',e.clientY-r.top+'px')}));
 const hero=document.querySelector('.hero');hero&&hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',(e.clientX-r.left)+'px');hero.style.setProperty('--my',(e.clientY-r.top)+'px')});
 /* configurator */
 const svg=document.getElementById('csvg');
 if(svg){let K='p-round',T=null,ti=0,fi=0;
  const $=id=>document.getElementById(id);
  const kgmTab=k=>{const t=P[k].tables.find(t=>t.rows.length>3&&/kg\s*\/\s*m$/i.test((t.rows[2]?.[1]||'').trim()));return{kind:'tube',th:t.rows[1].slice(1).map(num),rows:t.rows.slice(3).map(r=>({d:r[0],v:r.slice(1).map(num)}))}};
  const build=k=>{const p=P[k];
   if(k==='p-spiral'){const t=p.tables.find(t=>t.rows.every(r=>r.length===1));return{kind:'spiral',rows:t.rows.slice(1).map(r=>({d:r[0].replace(/^Ø/,''),v:[]})),th:[]}}
   if(k==='p-sheets'){const sh=p.tables.filter(t=>/kg\/φύλλο/i.test(t.rows[2]?.[1]||''));return{kind:'sheet',th:sh.flatMap(t=>t.rows[1].slice(1)),rows:sh[0].rows.slice(3).map((r,i)=>({d:r[0],v:[...r.slice(1),...(sh[1]?.rows[i+3]?.slice(1)||[])].map(num)}))}}
   if(k==='p-strips'){const t=p.tables.find(t=>/Kg\/m2/i.test(t.rows[0]?.[1]||''));return{kind:'strip',th:[],rows:t.rows.slice(1).map(r=>({d:r[0],v:[num(r[1])]}))}}
   return kgmTab(k)};
  const rng=$('cdim'),cth=$('cth'),cfin=$('cfin');
  const FIN=()=>T.kind==='sheet'||T.kind==='strip'?FLAT_F:TUBE_F;
  const mirrorOK=(d)=>{if(K==='p-round'){const D=num(d);return D>=9.5&&D<=168.3}const s=d.split(/[×x]/).map(num);if(K==='p-square')return s[0]>=15&&s[0]<=120;if(K==='p-rect'){const a=Math.max(...s),b=Math.min(...s);return a>=16&&a<=100&&b>=11&&b<=60}return null};
  const fillDef=f=>{const g={weld:['#c9d3de','#8d9cad','#b6c2cf','#6f8093'],brush:['#dfe6ee','#a3b2c2','#cfd8e2','#7c8da0'],grit:['#f2f6fa','#b3c2d1','#e6edf4','#8597aa'],mirror:['#ffffff','#2b4a6e','#f7fbff','#13304f'],scotch:['#d9e1ea','#9cacbd','#c7d2de','#76889c'],'2B':['#d4dce5','#c0cad6','#ccd5df','#aab6c4'],'2K':['#e3e9ef','#a9b7c6','#d3dce5','#8798ab'],'2R':['#ffffff','#34557a','#f4f8fc','#1b3a5e'],'1D':['#9aa6b3','#7c8896','#8e9aa7','#66727f']}[f];
   const lines=f==='brush'||f==='2K'?'<pattern id="tx" width="3" height="1.2" patternUnits="userSpaceOnUse"><rect width="3" height=".35" fill="rgba(255,255,255,.35)"/></pattern>':f==='scotch'?'<pattern id="tx" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="4" height=".4" fill="rgba(255,255,255,.3)"/></pattern>':f==='1D'?'<pattern id="tx" width="2" height="2" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".35" fill="rgba(0,0,0,.18)"/></pattern>':'<pattern id="tx" width="1" height="1" patternUnits="userSpaceOnUse"></pattern>';
   return `<defs><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset=".45" stop-color="${g[1]}"/><stop offset=".55" stop-color="${g[2]}"/><stop offset="1" stop-color="${g[3]}"/></linearGradient>${lines}</defs>`};
  const dimLine=(w,y,txt)=>`<line x1="${-w/2}" y1="${y}" x2="${w/2}" y2="${y}" stroke="#8fd3ff" stroke-width=".6"/><text x="0" y="${y+8}" fill="#cfe0f2" font-size="6" text-anchor="middle">${esc(txt)}</text>`;
  const draw=()=>{const r=T.rows[rng.value],F=FIN();if(fi>=F.length)fi=0;const f=F[fi];
   $('cdl').textContent=T.kind==='sheet'||T.kind==='strip'?'Πάχος (mm)':'Διάσταση';
   $('cdv').textContent=(K==='p-round'||K==='p-perforated'||K==='p-spiral'?'Ø ':'')+r.d+' mm';
   $('cthw').hidden=T.kind==='spiral'||T.kind==='strip';$('cww').hidden=T.kind!=='strip';$('cfw').hidden=T.kind==='spiral';
   $('cthl').textContent=T.kind==='sheet'?'Μέγεθος φύλλου (L × W mm)':'Πάχος τοιχώματος (mm)';
   if(T.kind==='tube'&&isNaN(r.v[ti]))ti=r.v.findIndex(v=>!isNaN(v));
   cth.innerHTML=T.th.map((t,j)=>`<button data-j="${j}" class="${j===ti?'on':''}" ${T.kind==='tube'&&isNaN(r.v[j])?'disabled':''}>${T.kind==='sheet'?esc(t):fmt(t,t%1?1:0)}</button>`).join('');
   cfin.innerHTML=F.map((x,j)=>`<button data-j="${j}" class="${j===fi?'on':''}" style="min-width:0;padding:0 12px">${esc(x[1])}</button>`).join('');
   let note=f[2];if(f[0]==='mirror'&&T.kind==='tube'){const ok=mirrorOK(r.d);note+=ok===true?' Η διάσταση είναι μέσα στο εύρος του μηχανήματος γυαλίσματος.':ok===false?' Η διάσταση είναι εκτός του εύρους που δηλώνει η σελίδα «Φινίρισμα Καθρέφτη». Ρωτήστε μας.':' Ρωτήστε μας για τη διαθεσιμότητα.'}
   $('cfn').textContent=note;
   let body='',o1='',o1l='',o2='',o2l='',spec='';
   if(T.kind==='tube'){const kg=r.v[ti],t=T.th[ti];o1l='Βάρος ανά μέτρο';o1=fmt(kg,3)+' kg';o2l='Βέργα 6 m';o2=fmt(kg*6,2)+' kg';spec=`διάσταση ${r.d} mm, πάχος ${fmt(t,t%1?1:0)} mm, φινίρισμα ${f[1]}`;
    const dims=r.d.split(/[×x]/).map(num),round=dims.length===1,mx=Math.max(...dims),s=96/mx;
    if(round){const R=dims[0]/2*s,ri=Math.max(.5,(dims[0]/2-t)*s);body=`<circle class="m" r="${R}" fill="url(#gm)"/><circle r="${R}" fill="url(#tx)"/><circle class="m" r="${ri}" fill="#0a1f38"/>${K==='p-perforated'?`<circle r="${(R+ri)/2}" fill="none" stroke="#0a1f38" stroke-width="${Math.max(.8,(R-ri)*.5)}" stroke-dasharray="2 3"/>`:''}${f[0]==='weld'?`<circle cx="0" cy="${-R}" r="${Math.max(.8,(R-ri)*.5)}" fill="#8d9cad" stroke="#5d6e82" stroke-width=".3"/>`:''}`+dimLine(2*R,R+10,'Ø '+r.d)}
    else{const w=dims[0]*s,h=dims[1]*s,tt=Math.max(.6,t*s),ro=Math.min(w,h)*.08;body=`<rect class="m" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${ro}" fill="url(#gm)"/><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${ro}" fill="url(#tx)"/><rect class="m" x="${-w/2+tt}" y="${-h/2+tt}" width="${w-2*tt}" height="${h-2*tt}" rx="${Math.max(0,ro-tt)}" fill="#0a1f38"/>`+dimLine(w,h/2+10,r.d+' mm')}
    body+=`<text x="0" y="-52" fill="#8fd3ff" font-size="5" text-anchor="middle">πάχος ${fmt(t,t%1?1:0)} mm · σε κλίμακα</text>`}
   else if(T.kind==='spiral'){const D=num(r.d),s=96/600,R=D/2*s;o1l='Μήκη';o1='1 · 2 · 3 m';o2l='Υλικό';o2='Inox ή γαλβανιζέ';spec=`διάμετρος Ø${r.d} mm`;
    body=`<circle class="m" r="${R}" fill="none" stroke="#dfe7ef" stroke-width="1.6"/><circle r="${R}" fill="none" stroke="#8fd3ff" stroke-width=".5" stroke-dasharray="1 4"/><circle r="48" fill="none" stroke="rgba(143,211,255,.25)" stroke-dasharray="2 2"/><text x="0" y="-52" fill="#8fd3ff" font-size="5" text-anchor="middle">σε κλίμακα · διακεκομμένος κύκλος = Ø600</text>`+dimLine(2*R,R+10,'Ø '+r.d)}
   else if(T.kind==='sheet'){const kg=r.v[ti],sz=T.th[ti].split('×').map(num),L=Math.max(...sz),W=Math.min(...sz),s=96/6000,w=L*s,h=W*s;o1l='Βάρος ανά φύλλο';o1=fmt(kg,1)+' kg';o2l='10 φύλλα';o2=fmt(kg*10,0)+' kg';spec=`πάχος ${r.d} mm, μέγεθος ${T.th[ti]} mm, επιφάνεια ${f[1]}`;
    body=`<rect x="-48" y="-16" width="96" height="32" fill="none" stroke="rgba(143,211,255,.35)" stroke-dasharray="2 2" stroke-width=".5"/><rect class="m" x="${-w/2+2}" y="${-h/2+2}" width="${w}" height="${h}" fill="#071729"/><rect class="m" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="url(#gm)"/><rect class="m" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="url(#tx)"/><text x="0" y="-52" fill="#8fd3ff" font-size="5" text-anchor="middle">κάτοψη σε κλίμακα · διακεκομμένο = 6000×2000</text>`+dimLine(w,h/2+10,T.th[ti]+' mm')}
   else {const W=Math.max(0,num($('cw2').value)||0),kgm2=r.v[0];o1l='Βάρος ανά m²';o1=fmt(kgm2,3)+' kg';o2l=`Ανά μέτρο, πλάτος ${fmt(W,0)} mm`;o2=fmt(kgm2*W/1000,3)+' kg';spec=`πάχος ${r.d} mm, πλάτος ${fmt(W,0)} mm, επιφάνεια ${f[1]}`;
    const ro=44,ri=18;body=`<circle class="m" r="${ro}" fill="url(#gm)"/><circle r="${ro}" fill="url(#tx)"/>${[0.25,0.5,0.75].map(k=>`<circle r="${ri+(ro-ri)*k}" fill="none" stroke="rgba(10,31,56,.25)" stroke-width=".4"/>`).join('')}<circle r="${ri}" fill="#0a1f38"/><text x="0" y="-52" fill="#8fd3ff" font-size="5" text-anchor="middle">ρολό λωρίδας (ενδεικτικό σχέδιο)</text>`}
   svg.innerHTML=fillDef(f[0])+body;
   $('co1l').textContent=o1l;$('co1').textContent=o1;$('co2l').textContent=o2l;$('co2').textContent=o2;if($('srl')){$('srl').textContent=o1l;$('srw').textContent=o1;$('srv').textContent=$('cdv').textContent}
   last3=cfg3(r,f[0]);if(view3)view3.set(last3);
   $('ct').href='#'+K;
   $('cq').onclick=()=>{lastProd=P[K].title;prefill=TR(`Ενδιαφέρομαι για ${P[K].title}: ${spec}. Ποσότητα:`)+' '};
   $('ct').onclick=()=>{pending={r:+rng.value,q:''}}};
  const cfg3=(r,fin)=>{const q={k:K,fin,pos:+rng.value/Math.max(1,+rng.max),lab:[]};
   if(T.kind==='sheet'){const z=T.th[ti].split('×').map(num);q.d=[Math.min(...z),Math.max(...z)];q.t=num(r.d);q.lab=['',q.d[0]+' mm',q.d[1]+' mm']}
   else if(T.kind==='strip'){q.d=[];q.t=num(r.d);q.len=clampN(num($('cw2').value)||0,1,1500);q.lab=['','',fmt(q.len,0)+' mm']}
   else{q.d=r.d.split(/[×x]/).map(num);q.t=T.kind==='spiral'?1:T.th[ti];if(q.d.length>1)q.lab=[q.d[1]+' mm',q.d[0]+' mm'];else q.lab=['Ø '+r.d+' mm']}
   return q};
  let last3=null;
  const setK=k=>{K=k;T=build(k);rng.max=T.rows.length-1;rng.value=Math.floor(T.rows.length/2);ti=T.kind==='tube'?Math.min(2,T.th.length-1):0;fi=0;draw()};
  $('cshape').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#cshape button').forEach(x=>x.classList.toggle('on',x===b));setK(b.dataset.k)});
  rng.addEventListener('input',draw);$('cw2').addEventListener('input',draw);
  cth.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;ti=+b.dataset.j;draw()});
  cfin.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fi=+b.dataset.j;draw()});
  cfgSet=(k,r,j)=>{document.querySelectorAll('#cshape button').forEach(x=>x.classList.toggle('on',x.dataset.k===k));setK(k);if(r>=0)rng.value=r;if(j>=0)ti=j;draw();const g=$('cshape'),b=g.querySelector('.on');b&&g.scrollTo({left:b.offsetLeft-g.offsetLeft-g.clientWidth/2+b.offsetWidth/2})};
  setK('p-round');
  const stg=svg.parentElement;$('vsw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const on=b===$('vsw').children[0];[...$('vsw').children].forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});stg.classList.toggle('on3',on)});
  near(stg,()=>{view3=Steel.piece($('c3'),$('c3l'));stg.classList.add('on3','has3');view3.set(last3)})}
 wire3();
 ['conq','conq2'].forEach(id=>{const a=document.getElementById(id);a&&a.addEventListener('click',()=>{lastProd='Ειδικές κατασκευές'})});
 /* pdf viewer */
 const pvi=document.getElementById('pvi');
 if(pvi){let K='catalog',I=0;const pvt=document.getElementById('pvt');
  const src=(k,i)=>`img/pdf/${k}-${String(i+1).padStart(2,'0')}.webp`;
  const show=i=>{const n=pdfN(K);if(!n)return;I=(i+n)%n;pvi.src=src(K,I);document.getElementById('pvc').textContent=`Σελίδα ${I+1} από ${n}`;pvt.querySelectorAll('button').forEach((b,j)=>b.classList.toggle('on',j===I));const b=pvt.children[I];if(b){const v=getComputedStyle(pvt).flexDirection==='row';v?pvt.scrollTo({left:b.offsetLeft-pvt.clientWidth/2+b.clientWidth/2,behavior:'smooth'}):pvt.scrollTo({top:b.offsetTop-pvt.offsetTop-pvt.clientHeight/2+b.clientHeight/2,behavior:'smooth'})}};
  const load=k=>{K=k;const p=PDFS.find(x=>x.k===k);document.getElementById('pvdl').href=p.u;pvt.innerHTML=Array.from({length:pdfN(k)},(_,i)=>`<button data-i="${i}" aria-label="Σελίδα ${i+1}"><img src="${src(k,i)}" alt="" loading="lazy"></button>`).join('');show(0)};
  document.getElementById('pvdoc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#pvdoc button').forEach(x=>x.classList.toggle('on',x===b));load(b.dataset.k)});
  document.getElementById('pvp').onclick=()=>show(I-1);document.getElementById('pvn').onclick=()=>show(I+1);
  pvt.addEventListener('click',e=>{const b=e.target.closest('button');b&&show(+b.dataset.i)});
  pvi.addEventListener('click',()=>{LL=Array.from({length:pdfN(K)},(_,i)=>src(K,i));lb.classList.add('on');showLB(I)});
  let x0=null;pvi.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});pvi.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40)show(I+(dx<0?1:-1));x0=null});
  window._pvkey=e=>{if(lb.classList.contains('on'))return;if(e.key==='ArrowRight')show(I+1);if(e.key==='ArrowLeft')show(I-1)};
  load('catalog')} else window._pvkey=null;
 /* process steps */
 const st=document.getElementById('steps');
 if(st){const fill=st.querySelector('.fill'),items=[...st.querySelectorAll('.step')];const upd=()=>{const r=st.getBoundingClientRect(),mid=innerHeight*.6,p=Math.min(1,Math.max(0,(mid-r.top)/(r.height-16)));fill.style.height=p*(r.height-16)+'px';items.forEach(i=>i.classList.toggle('on',i.getBoundingClientRect().top+24<mid))};upd();onscroll_steps=upd}else onscroll_steps=null;
 /* contact form */
 const f=document.getElementById('qf');
 if(f)f.addEventListener('submit',e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));
  if(!d.name||!d.email||!/^\S+@\S+\.\S+$/.test(d.email)||!d.msg){toast('Συμπληρώστε όνομα, έγκυρο email και μήνυμα.');return}
  toast('Στην προεπισκόπηση το μήνυμα δεν αποστέλλεται. Στο τελικό site θα φτάνει στο '+D.email+'.');f.reset()});
}

/* global handlers */
const mnav=document.createElement('div');mnav.className='mnav';mnav.id='mnav';mnav.setAttribute('role','dialog');mnav.setAttribute('aria-modal','true');mnav.setAttribute('aria-label','Μενού');
mnav.innerHTML=`<div class="mtop"><a class="logo" href="#home"><img src="img/logo-390da.webp" alt="CST" width="116" height="34"></a><div class="mlang">${[["el","EL"],["en","EN"],["bg","BG"]].map(x=>`<button type="button" data-l="${x[0]}" class="${LANG===x[0]?'on':''}">${x[1]}</button>`).join('')}</div><button type="button" class="mx" aria-label="Κλείσιμο"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="mbody"><button type="button" class="msearch"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span>Προϊόν, υπηρεσία ή διάσταση, π.χ. 40x40 ή 42.4</span></button>
<div class="mtiles"><a href="#home" data-k="home"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg><span>Αρχική</span></a><a href="#company" data-k="company"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V8l7-4 7 4v13"/><path d="M9 21v-6h6v6"/></svg><span>Η εταιρεία</span></a><a href="#products" data-k="products"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/></svg><span>Προϊόντα</span></a><a href="#services" data-k="services"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z"/></svg><span>Υπηρεσίες</span></a><a href="#constructions" data-k="constructions"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M6 21V10h12v11"/><path d="M4 10l8-6 8 6"/></svg><span>Κατασκευές</span></a><a href="#steel" data-k="steel"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg><span>Περί χάλυβα</span></a><a href="#catalog" data-k="catalog"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h11l5 5v11H4z"/><path d="M14 4v6h6"/></svg><span>Κατάλογοι</span></a><a href="#news" data-k="news"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M8 9h5M8 13h5"/></svg><span>Νέα</span></a><a href="#contact" data-k="contact"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H7l-3 3z"/></svg><span>Επικοινωνία</span></a></div>
<div class="mlbl">Προϊόντα</div><div class="mprod">${D.products.map(p=>`<a href="#${p.id}" data-k="${p.id}"><span class="mi"><img src="${p.icon||cover[p.id]}" alt="" loading="lazy"></span><span>${esc(p.title)}</span></a>`).join('')}</div>
<div class="mlbl">Υπηρεσίες</div><div class="msvc">${D.services.map(s=>`<a href="#${s.id}" data-k="${s.id}">${esc(s.title)}</a>`).join('')}</div>
<div class="mcontact"><a href="tel:+302321077044" class="btn">Κλήση</a><a href="#contact" class="btn ghost">Ζητήστε προσφορά</a><p>Τομέας 1, Βιομηχανική Περιοχή Σερρών<br>62120 Σέρρες, Ελλάδα</p></div></div>`;
document.body.appendChild(mnav);
const setMenu=on=>{document.body.classList.toggle('menu',on);document.getElementById('burger').setAttribute('aria-expanded',on);if(on){const h=(location.hash||'#home').slice(1);mnav.querySelectorAll('[data-k]').forEach(a=>a.classList.toggle('on',a.dataset.k===h||(a.dataset.k==='products'&&h.startsWith('p-'))||(a.dataset.k==='services'&&h.startsWith('s-'))||(a.dataset.k==='news'&&h.startsWith('n-'))));mnav.scrollTop=0;mnav.querySelector('.mbody').scrollTop=0;setTimeout(()=>mnav.querySelector('.mx').focus(),50)}};
mnav.addEventListener('click',e=>{if(e.target.closest('.mx'))return setMenu(false);const l=e.target.closest('.mlang button');if(l){if(l.dataset.l!==LANG)setLang(l.dataset.l);return}if(e.target.closest('.msearch')){setMenu(false);openPal();return}if(e.target.closest('a[href^="#"]'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu'))setMenu(false)});

document.addEventListener('click',e=>{const m=e.target.closest('.more');if(!m)return;const x=m.previousElementSibling;const on=x.classList.toggle('open');m.textContent=TR(on?'Λιγότερα':'Περισσότερα')});
document.getElementById('nav').addEventListener('click',e=>{const t=e.target.closest('.ddt');if(!t)return;e.preventDefault();const p=t.parentElement,on=!p.classList.contains('open');p.classList.toggle('open',on);t.setAttribute('aria-expanded',on)});
document.getElementById('nav').addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))document.body.classList.remove('menu')});
const mbar=document.createElement('div');mbar.className='mbar';mbar.innerHTML=`<a href="tel:+302321077044"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg><span>Κλήση</span></a><a href="#products"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg><span>Προϊόντα</span></a><button type="button" id="mbs"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span>Αναζήτηση</span></button><a href="#contact" class="q"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v12H7l-3 3z"/></svg><span>Προσφορά</span></a>`;document.body.appendChild(mbar);

document.getElementById('nav').addEventListener('click',e=>{const b=e.target.closest('.langs button');if(b&&b.dataset.l&&b.dataset.l!==LANG)setLang(b.dataset.l)});
let onscroll_steps=null;const prog=document.createElement('div');prog.className='prog';document.body.appendChild(prog);
addEventListener('scroll',()=>{document.getElementById('top').classList.toggle('solid',scrollY>40);const m=document.documentElement.scrollHeight-innerHeight;prog.style.width=(m>0?scrollY/m*100:0)+'%';onscroll_steps&&onscroll_steps()},{passive:true});
/* search palette */
const IDX=[];
for(const p of D.products){IDX.push({t:p.title,s:p.cat,h:p.id});const t=p.tables.find(t=>t.rows.length>3&&/kg/i.test(t.rows[2]?.[1]||''));if(t)t.rows.slice(3).forEach((r,i)=>IDX.push({t:r[0]+' mm',s:p.title,h:p.id,r:i,q:r[0]}))}
for(const s of D.services)IDX.push({t:s.title,s:'Υπηρεσία',h:s.id});
for(const n of D.posts)IDX.push({t:n.title,s:n.cat,h:n.id});
[['Η εταιρεία','company'],['Κατασκευές: ταΐστρες, δεξαμενές','constructions'],['Κατάλογοι (PDF)','catalog'],['Περί χάλυβα','steel'],['Επικοινωνία','contact'],['Όροι και προϋποθέσεις','terms'],['Νέα','news']].forEach(x=>IDX.push({t:x[0],s:'Σελίδα',h:x[1]}));
IDX.forEach(x=>{x.t=TR(x.t);x.s=TR(x.s)});
const pal=document.createElement('div');pal.className='pal';pal.innerHTML='<div class="box" role="dialog" aria-label="Αναζήτηση"><input id="pq" placeholder="Προϊόν, υπηρεσία ή διάσταση, π.χ. 40x40 ή 42.4" autocomplete="off"><ul id="pr"></ul><div class="hint">↑ ↓ για επιλογή · Enter για άνοιγμα · Esc για κλείσιμο</div></div>';document.body.appendChild(pal);
const pq=pal.querySelector('#pq'),pr=pal.querySelector('#pr');let hits=[],sel=0;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/x/g,'×').replace(',','.');
const renderPal=()=>{const q=norm(pq.value.trim());hits=(q?IDX.filter(x=>norm(x.t+' '+x.s).includes(q)):IDX.filter(x=>x.r==null)).slice(0,12);sel=0;pr.innerHTML=hits.length?hits.map((x,i)=>`<li><a href="#${x.h}" data-i="${i}" class="${i?'':'act'}"><span>${esc(x.t)}</span><small>${esc(x.s)}</small></a></li>`).join(''):'<li style="padding:14px;color:var(--mut)">Δεν βρέθηκε κάτι.</li>'};
const openPal=()=>{pal.classList.add('on');pq.value='';renderPal();pq.focus()};const closePal=()=>pal.classList.remove('on');
const go=i=>{const x=hits[i];if(!x)return;if(x.r!=null)pending={r:x.r,q:x.q};closePal();if(location.hash==='#'+x.h)route();else location.hash=x.h};
pq.addEventListener('input',renderPal);
pq.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;pr.querySelectorAll('a').forEach((a,i)=>a.classList.toggle('act',i===sel))}if(e.key==='Enter'){e.preventDefault();go(sel)}});
pr.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();go(+a.dataset.i)});
pal.addEventListener('click',e=>{if(e.target===pal)closePal()});
document.getElementById('sbtn').addEventListener('click',openPal);document.getElementById('mbs').addEventListener('click',openPal);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal()}if(e.key==='Escape')closePal()});
/* lightbox */
const lb=document.getElementById('lb'),lbi=lb.querySelector('img');let LL=[],LI=0;
const showLB=i=>{LI=(i+LL.length)%LL.length;lbi.src=LL[LI]};const show=showLB;
document.addEventListener('click',e=>{const b=e.target.closest('[data-lb]');if(!b)return;const id=b.dataset.lb;LL=(window._gl&&window._gl[id])||(id==='g1'?GAL:[...document.querySelectorAll(`[data-lb="${id}"] img`)].map(i=>i.src));lb.classList.add('on');show(+b.dataset.i);lb.querySelector('.x').focus()});
lb.addEventListener('click',e=>{if(e.target===lb||e.target.classList.contains('x'))lb.classList.remove('on');else if(e.target.classList.contains('pv'))show(LI-1);else if(e.target.classList.contains('nx'))show(LI+1)});
addEventListener('keydown',e=>{if(window._pvkey&&!pal.classList.contains('on'))window._pvkey(e);if(!lb.classList.contains('on'))return;if(e.key==='Escape')lb.classList.remove('on');if(e.key==='ArrowLeft')show(LI-1);if(e.key==='ArrowRight')show(LI+1)});
addEventListener('hashchange',route);
document.getElementById('burger').addEventListener('click',()=>setMenu(!document.body.classList.contains('menu')));
route();
}
