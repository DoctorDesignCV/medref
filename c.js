
let AREAS=[];
const KEY='medref_v1',THK='medref_theme';
const APP_V='2027-01-01.214';
const SEED=window.SEED||{calls:[],products:[],pharmacies:[],doctors:[]};
let S=JSON.parse(JSON.stringify(SEED));
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
/* A newer data.js lands as a merge, not a reset: new records arrive, bundle-owned fields
   update on records that already exist, and anything the user edited himself stays his. */
const BFIELDS={calls:['title','tag','text'],products:['name','price','url','desc','img'],
pharmacies:['name','area','phone','loc','due','notes'],doctors:['name','area','spec','cls','clinic','loc','phone','notes']};
/* ===== v213: زيارات تقارير 26-30 ديسمبر تنزل على الدكاترة مرة واحدة ===== */
const SVM='2027-01-01.2';
function seedVisTop(){
if(S.svm===SVM)return;
const nm=x=>String(x||'').replace(/^\s*د\s*[\/\.،]?\s*/,'').replace(/\s+/g,' ').trim();
(SEED.doctors||[]).forEach(function(sd){
 let o=(S.doctors||[]).find(x=>x.id===sd.id);
 if(!o)o=(S.doctors||[]).find(x=>nm(x.name)===nm(sd.name)&&String(x.area||'')===String(sd.area||''));
 if(!o)return;
 if(!Array.isArray(o.vis))o.vis=[];
 (sd.vis||[]).forEach(function(sv){
  if(!o.vis.some(v=>String(v.d||'')===String(sv.d||'')))o.vis.push(JSON.parse(JSON.stringify(sv)));
 });
 o.vis.sort((a,b)=>String(a.d||'').localeCompare(String(b.d||'')));
 const ld=o.vis.length?String(o.vis[o.vis.length-1].d||''):'';
 if(ld&&ld>String(o.last||'')){o.last=ld;const ln=o.vis[o.vis.length-1].n;if(ln)o.notes=ln}
 if(sd.clinic&&!o.clinic)o.clinic=sd.clinic;
});
S.svm=SVM;save();
}
function mergeSeed(){
const sv=(window.SEED&&SEED.ver)||'',lv=localStorage.getItem('medref_seed_ver')||'';
if(!sv||sv===lv)return;
['calls','products','pharmacies','doctors'].forEach(k=>{
const arr=S[k]||(S[k]=[]);
(SEED[k]||[]).forEach(seed=>{
 const cur=arr.find(x=>x.id===seed.id);
 if(!cur){
  const nm=x=>String(x||'').replace(/^\s*د\s*[\/\.،]?\s*/,'').replace(/\s+/g,' ').trim();
  const twin=arr.find(x=>nm(x.name)===nm(seed.name)&&String(x.area||'')===String(seed.area||''));
  if(twin){
   BFIELDS[k].forEach(f=>{if(seed[f]!==undefined&&(twin[f]===undefined||twin[f]===null||twin[f]===''))twin[f]=seed[f]});
   ['ap','last'].forEach(f=>{if(seed[f]&&(twin[f]===undefined||twin[f]===null||twin[f]===''))twin[f]=JSON.parse(JSON.stringify(seed[f]))});
   if(Array.isArray(seed.vis)){twin.vis=twin.vis||[];seed.vis.forEach(sv2=>{if(!twin.vis.some(v=>v.d===sv2.d&&(v.n||'')===(sv2.n||'')))twin.vis.push(JSON.parse(JSON.stringify(sv2)))})}
   return;
  }
  arr.push(JSON.parse(JSON.stringify(seed)));return}
 const ue=cur.ue||{};
 BFIELDS[k].forEach(f=>{if(seed[f]!==undefined&&!ue[f])cur[f]=seed[f]});
 if(k==='doctors'&&Array.isArray(seed.vis)&&Array.isArray(cur.vis)&&!ue.vis){
  seed.vis.forEach(sv2=>{const m=cur.vis.find(v=>v.d===sv2.d&&(v.n||'')===(sv2.n||''));if(m&&sv2.v!==undefined)m.v=sv2.v});
 }
});
});
const ar=[...(S.areas||[])];(SEED.areas||[]).forEach(a=>{if(!ar.includes(a))ar.push(a)});S.areas=ar;
localStorage.setItem('medref_seed_ver',sv);
}
/* ===== v38: شيل حالات الزيارة اللي اتزرعت من الباندل (12 دكتور كفر الشيخ سنتر) مرة واحدة ===== */
const VCLR='2026-12-22.5';
const SEEDCLR=[['د/ ناصر سعيد','كلمته على تاتشو بلس وفلورين، وقال تمام تابع معايا وإن شاء الله نكتب.'],['د/ محمود ترك','كلمته على تاتشو بلس وفلورين، وقال تمام حاضر تابع معايا.'],['د/ حمدي إسماعيل','كان متجاوب جداً، وعجبه تاتشو بلس وفلورين، وقال تابع معايا وإن شاء الله نكتب.'],['د/ محمد عباس',''],['د/ محمد عمران',''],['د/ أحمد فؤاد','النهارده قفل الزيارة لحد انتهاء الكشوفات، والأسيستنت قالت أجي بكره الساعة ٢:٠٠.'],['د/ هاني الشاذلي',''],['د/ عبد الله شحاتة',''],['د/ هدير الهنداوي',''],['د/ وسام عبد الغفار',''],['د/ عمرو رزق',''],['د/ جيهان','']];
function clearSeedVisits(){
if(S.vclr===VCLR)return;
const nm=x=>String(x||'').replace(/^\s*د\s*[\/\.،]?\s*/,'').replace(/\s+/g,' ').trim();
SEEDCLR.forEach(function(it){
 const name=it[0],note=String(it[1]||'').trim();
 const o=(S.doctors||[]).find(d=>nm(d.name)===nm(name)&&String(d.area||'')==='كفر الشيخ سنتر');
 if(!o)return;
 if(Array.isArray(o.vis))o.vis=o.vis.filter(v=>!(String(v.d||'')==='2026-12-21'&&String(v.n||'').trim()===note));
 if(String(o.last||'')==='2026-12-21'&&!(o.vis||[]).some(v=>String(v.d||'')==='2026-12-21'))delete o.last;
});
S.vclr=VCLR;save();
}
/* v44: one page is built once and reused — a tab switch is a DOM swap, not a re-render */
const PGC=new Map();let DATA=0;const SCROLL={};
function pgKey(){return [tab,q,af,sf,DATA,tab==='plan'?planWeek():'',tab==='today'?curDay():''].join('|')}
function pgTry(){const c=PGC.get(pgKey());if(!c)return false;
const v=$('view');v.replaceChildren(...c.nodes);
if($('phw').innerHTML!==c.hero)$('phw').innerHTML=c.hero;
return true}
function pgStore(){const v=$('view');PGC.set(pgKey(),{nodes:[...v.childNodes],hero:$('phw').innerHTML});
if(PGC.size>8){const it=PGC.keys();for(let i=0;i<PGC.size-8;i++)PGC.delete(it.next().value)}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('تعذر الحفظ على الجهاز')}DATA++;bkSync()};
const arN=t=>String(t==null?'':t).toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآا]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const VST={met:'اتقابل',absent:'غايب',closed:'قافل'};
const DAYS=[[6,'السبت'],[0,'الأحد'],[1,'الاتنين'],[2,'التلات'],[3,'الأربع'],[4,'الخميس'],[5,'الجمعة']];
const DNL={0:'الأحد',1:'الاتنين',2:'التلات',3:'الأربع',4:'الخميس',5:'الجمعة',6:'السبت'};
const dOrd=d=>{const i=DAYS.findIndex(x=>x[0]===d);return i<0?99:i};
const tmin=t=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(t||''));return m?(+m[1])*60+(+m[2]):null};
const hmm=v=>{if(v==null||isNaN(v))return'';let h=Math.floor(v/60),m=v%60,x=h<12?'ص':'م';h=h%12||12;return h+':'+String(m).padStart(2,'0')+' '+x};
const hm=t=>hmm(tmin(t));
const apDays=ap=>(ap&&ap.days&&ap.days.length)?ap.days.slice().sort((a,b)=>dOrd(a)-dOrd(b)).map(d=>DNL[d]||'').filter(Boolean).join('، '):'';
const apText=ap=>{if(!ap)return'';const d=apDays(ap),f=hm(ap.from),t=hm(ap.to);let s=d;if(f||t)s+=(s?' · ':'')+(f||'')+(t?' – '+t:'');return s};
const apStart=ap=>{const v=tmin(ap&&ap.from);return v==null?9999:v};
function daysObj(){if(!S.days||typeof S.days!=='object'||Array.isArray(S.days))S.days={};return S.days}
function wdOf(d){const p=String(d).split('-');return p.length===3?new Date(+p[0],+p[1]-1,+p[2]).getDay():new Date().getDay()}
function migrateFb(){let ch=0;(S.doctors||[]).forEach(o=>{
if(Array.isArray(o.fb)){if(o.fb.length){o.vis=o.vis||[];o.fb.forEach(f=>{if(f&&(f.t||'').trim())o.vis.push({d:f.d||today(),n:String(f.t).trim(),v:''})})}delete o.fb;ch=1}});
if(ch)save()}
function specList(){const L=(Array.isArray(S.specs)?S.specs:[]).map(x=>String(x||'').trim()).filter(Boolean);
const u=[];L.forEach(x=>{if(u.indexOf(x)<0)u.push(x)});return u.sort((a,b)=>a.localeCompare(b,'ar'))}
function addSpec(v){v=String(v||'').trim();if(!v)return;if(!Array.isArray(S.specs))S.specs=[];
if(S.specs.indexOf(v)<0){S.specs.push(v);S.specs.sort((a,b)=>a.localeCompare(b,'ar'));save()}}
function specPick(){if(document.getElementById('spov'))return;
const cur=($('specval')||{}).value||'',L=specList();
const el=document.createElement('div');el.id='spov';el.className='spov';
el.innerHTML=`<div class="spsh"><div class="frmhd"><h2>التخصص</h2><div class="sp"></div><button class="frmx" data-spx="1" aria-label="إغلاق">✕</button></div><div class="frmb"><div class="spgrid">${['',...L].map(v=>`<button type="button" class="spchip${v===cur?' on':''}" data-specset="${E(v)}">${v?E(v):'بدون تخصص'}</button>`).join('')}</div><button type="button" class="btn" style="width:100%;margin-top:14px" data-spnew="1">➕ إضافة تخصص جديد</button><div id="spnb" style="display:none;margin-top:10px"><input id="spn" placeholder="اكتب اسم التخصص الجديد" autocomplete="off"><button type="button" class="btn p" style="width:100%;margin-top:8px" data-spadd="1">أضف التخصص واختاره</button></div></div></div>`;
document.body.appendChild(el)}
function specSet(v){const h=$('specval'),t=$('spectxt');if(h)h.value=v;if(t)t.textContent=v||'بدون تخصص';
const o=$('spov');if(o)o.remove()}
function specsIn(area){const st=new Set();S.doctors.forEach(d=>{if(area&&d.area!==area)return;st.add((d.spec||'').trim())});
if(!area)specList().forEach(x=>st.add(x));
return [...st].sort((x,y)=>{if(!x)return 1;if(!y)return -1;return x.localeCompare(y,'ar')})}
function migrateDays(){let ch=0;const D=daysObj();
if(S.tdy&&typeof S.tdy==='object'){const k=S.tdy.d||today(),ids=Array.isArray(S.tdy.ids)?S.tdy.ids:[];if(!Array.isArray(D[k]))D[k]=[];ids.forEach(id=>{if(D[k].indexOf(id)<0)D[k].push(id)});delete S.tdy;ch=1}
Object.keys(D).forEach(k=>{if(!Array.isArray(D[k])){D[k]=[];ch=1}});
if(ch)save()}
function dayIds(d){const D=daysObj();return Array.isArray(D[d])?D[d]:[]}
function curDay(){const d=S.dday;return(typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d))?d:today()}
function setDay(d){S.dday=d;save()}
function stripDays(){const all=dayList(),keep=all.slice(0,7),cd=curDay();if(keep.indexOf(cd)<0)keep.push(cd);return keep}
let cym='';
function calShift(n){const p=cym.split('-').map(Number),d=new Date(p[0],p[1]-1+n,1);cym=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function calSheet(){cym=curDay().slice(0,7);calRender()}
function calRender(){
const p=cym.split('-').map(Number),first=new Date(p[0],p[1]-1,1),title=first.toLocaleDateString('ar-EG',{month:'long',year:'numeric'});
const col=(first.getDay()+1)%7,nd=new Date(p[0],p[1],0).getDate(),cd=curDay(),td=today();
let cells='';
for(let i=0;i<col;i++)cells+='<span class="cald empty"></span>';
for(let d=1;d<=nd;d++){const k=p[0]+'-'+String(p[1]).padStart(2,'0')+'-'+String(d).padStart(2,'0'),n=dayIds(k).length;
cells+=`<button class="cald${n?' has':''}${k===cd?' on':''}${k===td?' td':''}" data-cald="${k}">${d}${n?`<i>${n}</i>`:''}</button>`}
modal(`<div class="frmhd"><h2>كل الأيام</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><div class="frmb"><div class="calh"><button class="calnav" data-calmv="-1" aria-label="الشهر السابق">›</button><b>${title}</b><button class="calnav" data-calmv="1" aria-label="الشهر الجاي">‹</button></div><div class="calw">${DAYS.map(d=>`<span>${d[1]}</span>`).join('')}</div><div class="calg">${cells}</div><div class="row" style="margin-top:12px"><button class="btn p" data-caltoday="1">روح لليوم</button></div></div>`,'frm');
}
function dayList(){const D=daysObj(),t=today(),st={};st[t]=1;Object.keys(D).forEach(k=>{if((D[k]||[]).length)st[k]=1});return Object.keys(st).sort().reverse()}
function inToday(id){return dayIds(today()).indexOf(id)>=0}
function addDay(d,id){const D=daysObj();if(!Array.isArray(D[d]))D[d]=[];if(D[d].indexOf(id)>=0)return false;D[d].push(id);save();return true}
function addToday(id){return addDay(today(),id)}
function tDocs(){const D=daysObj(),d=curDay(),ids=Array.isArray(D[d])?D[d]:[],ds=[];ids.forEach(id=>{const o=S.doctors.find(x=>x.id===id);if(o)ds.push(o)});if(ds.length!==ids.length){D[d]=ds.map(o=>o.id);save()}return ds}
function fmtD(s){if(!s)return'';const p=String(s).split('-');if(p.length!==3)return String(s);const d=new Date(+p[0],+p[1]-1,+p[2]);return d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}
const IC={
moon:'<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/></svg>',
bk:'<svg viewBox="0 0 24 24"><path d="M12 3.5v10.5"/><path d="m7.8 9.8 4.2 4.2 4.2-4.2"/><path d="M4.5 15.5v2.6a2.4 2.4 0 0 0 2.4 2.4h10.2a2.4 2.4 0 0 0 2.4-2.4v-2.6"/></svg>',
fs:'<svg viewBox="0 0 24 24"><path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5"/></svg>',
add:'<svg viewBox="0 0 24 24"><path d="M12 5.2v13.6"/><path d="M5.2 12h13.6"/></svg>',
chk:'<svg viewBox="0 0 24 24"><path d="m5 12.6 4.6 4.6L19 7.4"/></svg>',
clk:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 1.9"/></svg>',
chev:'<svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>',
go:'<svg class="chev go" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>'};
const CFG={
calls:{t:'الكول',ic:'📞',one:'كول',f:[['title','عنوان الكول','text'],['tag','التصنيف (دكتور / صيدلية / ...)','text'],['text','نص الكول','area']]},
products:{t:'المنتجات',ic:'💊',one:'منتج',f:[['name','اسم المنتج','text'],['price','السعر','text'],['url','رابط المنتج في الموقع الأصلي','url'],['desc','الوصف والمميزات','area']]},
pharmacies:{t:'الصيدليات',ic:'🏥',one:'صيدلية',f:[['name','اسم الصيدلية','text'],['area','المنطقة','sel'],['phone','التليفون','tel'],['loc','الموقع (رابط خرائط)','loc'],['due','المبلغ المستحق للتحصيل (ج.م)','num'],['notes','ملاحظات','area']]},
doctors:{t:'الدكاترة',ic:'👨‍⚕️',one:'دكتور',f:[['name','اسم الدكتور','text'],['area','المنطقة','sel'],['spec','التخصص','spec'],['cls','تصنيف الدكتور (A / B / C)','cls'],['clinic','العيادة / العنوان','text'],['loc','الموقع (رابط خرائط)','loc'],['phone','التليفون','tel'],['last','آخر زيارة','date'],['vst','حالة آخر زيارة','vst'],['next','الزيارة الجاية','date'],['ap','ميعاد الزيارة (أيام وساعات)','ap'],['notes','ملاحظات','area']]}
};
/* ألوان كل منتج مأخوذة من صورة العلبة نفسها */
const PAL={tatsho:['#d21f26','#7d0f14'],floreen:['#1b4bc4','#0c2563'],joblo:['#0f80d6','#083a6b'],mazenger:['#e8801f','#7a3d05'],omega:['#0aa6c4','#04465e'],folid:['#d62a25','#1b3f9e']};
const TABS=[['home','🏠','الرئيسية'],['today','📅','اليوم'],['calls','📞','الكول'],['products','💊','المنتجات'],['pharmacies','🏥','الصيدليات'],['doctors','👨‍⚕️','الدكاترة']];
let tab='home',q='',af='',sf='',sT=0,mk=0,sw=0,__drew=0,pFrom='home';const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const OP=new Set();
function curTheme(){return document.documentElement.dataset.theme||'dark'}
function applyTheme(t,persist){document.documentElement.dataset.theme=t;if(persist){try{localStorage.setItem(THK,t)}catch(e){}}
const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#05080a':'#0d9488');
document.querySelectorAll('[data-tgl]').forEach(b=>b.innerHTML=t==='dark'?IC.moon:IC.sun);window.__fxTheme&&window.__fxTheme()}
function iconBtns(cls){return`<button class="${cls} addbtn" data-add="1" aria-label="إضافة" title="إضافة">${IC.add}</button><button class="${cls}" data-tgl="1" aria-label="تبديل المظهر">${curTheme()==='dark'?IC.moon:IC.sun}</button><button class="${cls}" data-bk="1" data-bki="1" aria-label="نسخة احتياطية" title="نسخة احتياطية">${IC.bk}<span class="dot"></span></button>`}
function toast(m){document.querySelectorAll('.toast').forEach(x=>x.remove());const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),2400)}
function stats(p){let g=0,s=0;(p.log||[]).forEach(l=>{l.type==='given'?g+=+l.qty:s+=+l.qty});return{g,s,l:g-s}}
function wa(n){n=String(n||'').replace(/\D/g,'');if(n[0]==='0')n='20'+n.slice(1);return'https://wa.me/'+n}
function nav(){const n=$('nav'),nT=(tab==='plan'?'today':tab),i=TABS.findIndex(t=>t[0]===nT);
if(!n.firstChild)n.innerHTML='<span class="ind"></span>'+TABS.map(t=>`<button data-tab="${t[0]}" aria-label="${t[2]}"><i>${t[1]}</i><span>${t[2]}</span>${t[0]==='today'?'<b class="bdg" id="nbdg" hidden></b>':''}</button>`).join('');
n.style.setProperty('--i',i);n.querySelectorAll('button').forEach(b=>{const on=b.dataset.tab===nT;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});navBadge()}
function swap(dir,fn){const v=$('view'),k=++sw;if(RM||!v.firstElementChild){fn();return}
v.dataset.dir=dir>0?'n':'p';v.classList.add('out');setTimeout(()=>{if(k===sw)fn()},140)}
function stag(){[...$('view').children].forEach((c,i)=>c.style.setProperty('--i',Math.min(i,12)))}
function countUp(a){const els=[...document.querySelectorAll('[data-n]')];if(!els.length)return;
if(!a||RM){els.forEach(e=>e.textContent=e.dataset.n);return}
const t0=performance.now(),D=900;(function f(t){const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);els.forEach(el=>{el.textContent=Math.round(+el.dataset.n*e)});if(p<1&&document.body.contains(els[0]))requestAnimationFrame(f)})(t0)}

function go(t){if(t==='plan'&&tab!=='plan')pFrom=tab;if(t===tab){q='';af='';sf='';draw();scrEl().scrollTo({top:0,behavior:'smooth'});return}
SCROLL[tab]=scrEl().scrollTop;
const dir=TABS.findIndex(x=>x[0]===t)-TABS.findIndex(x=>x[0]===tab);tab=t;q='';af='';sf='';nav();
const hit=PGC.has(pgKey());
if(!hit){$('view').dataset.dir=dir>0?'n':'p';scrEl().scrollTop=0}
draw(hit?0:1);
if(hit)scrEl().scrollTop=SCROLL[t]||0;try{kbApply()}catch(_){}}
function dayNotes(d,dv){
const out=[],seen={};
const add=v=>{const t=String((v&&v.n)||'').trim();if(!t)return;const k=arN(t);if(seen[k])return;seen[k]=1;out.push({n:t})};
(d.vis||[]).forEach(v=>{if(v.d===dv)add(v)});
nlog(d).forEach(n=>{if(n.t===dv)add(n)});
return out}
function nRecover(d,txt){const t=String(txt||'').trim();if(!t)return'';
const vs=(d.vis||[]).filter(v=>String(v.n||'').trim()&&v.d);
const ex=vs.filter(v=>String(v.n).trim()===t).sort((a,b)=>String(b.d).localeCompare(String(a.d)));
if(ex.length)return String(ex[0].d);
const pr=vs.find(v=>{const s=String(v.n).trim();return s.length>=15&&(t.indexOf(s)===0||s.indexOf(t)===0)});
return pr?String(pr.d):''}
function nlog(d){if(!Array.isArray(d.nlog))d.nlog=[];
if(!d.nmig){d.nmig=1;const t=String(d.notes||'').trim();
if(t){d.nlog.push({id:uid(),t:nRecover(d,t),n:t,lg:1});save()}}
return d.nlog}
function nkey(n){return String(n.t||'0000-00-00')+'|'+String(n.ts||0).padStart(15,'0')}
function fmtNote(t,ts,multi){if(!t)return'';const p=String(t).split('-');if(p.length!==3)return String(t);
let s=new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('ar-EG',{day:'numeric',month:'long',year:'numeric'});
if(multi&&ts)s+=' · '+new Date(ts).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'});
return s}
function noteBlock(o){
const L=nlog(o).slice().sort((a,b)=>nkey(b).localeCompare(nkey(a)));
if(!L.length)return `<button class="ntsbtn" data-notes="${o.id}"><span class="nt empty">📝 مفيش ملاحظات — اضغط تضيف</span></button>`;
const n=L[0],more=L.length>1?`<span class="nd">و${L.length-1} ملاحظات قبل كده · اضغط تشوفها كلها</span>`:'';
return `<button class="ntsbtn" data-notes="${o.id}">${n.t?`<span class="nd">${E(fmtNote(n.t))}</span>`:''}<span class="nt">${E(n.n)}</span>${more}</button>`}
function noteLine(o){const L=nlog(o),nt=L.slice().sort((a,b)=>nkey(b).localeCompare(nkey(a)))[0];
return `<button class="fbl nbtn" data-notes="${o.id}">📝 ${nt?E(nt.n)+(nt.t?' · '+E(fmtNote(nt.t)):''):'مفيش ملاحظات — اضغط تضيف'}</button>`}
function todayReport(dv){
dv=dv||curDay();
const docs=tDocs().slice(),wd=wdOf(dv);
const off=d=>{const a=d.ap;return a&&a.days&&a.days.length&&a.days.indexOf(wd)<0?1:0};
docs.sort((x,y)=>off(x)-off(y)||apStart(x.ap)-apStart(y.ap)||String(x.name||'').localeCompare(String(y.name||''),'ar'));
const phs=phToday(dv);
const rows=docs.map((d,i)=>{
 const ns=dayNotes(d,dv);
 const addr=(d.clinic||'').trim()||(d.loc||'').trim();
 return `<div class="pr"><div class="prh"><b>${i+1}. ${E(d.name)}</b>${d.spec?`<span>${E(d.spec)}</span>`:''}</div>${addr?`<div class="prm">${E(addr)}</div>`:''}${ns.map(v=>`<div class="prf">${E(v.n)}</div>`).join('')}</div>`}).join('');
return `<div class="prt-h"><div class="prt-t">${dv===today()?'تقرير زيارات اليوم':'تقرير زيارات '+DNL[wdOf(dv)]}</div><div class="prt-d">د أحمد التركي</div><div class="prt-d">${fmtDFull(dv)}</div></div><div class="prt-s"><span>${docs.length} دكتور</span>${phs.length?`<span>${phs.length} صيدلية</span>`:''}</div>${rows||'<div class="prf em">القايمة فاضية</div>'}`;
}
function phToday(dv){return S.pharmacies.filter(p=>(p.log||[]).some(l=>l.date===dv))}
function oneLine(t){return String(t==null?'':t).replace(/\r/g,'').replace(/\n+/g,' — ').trim()}
function dayPayload(dv){
dv=dv||curDay();
const docs=tDocs().slice(),wd=wdOf(dv);
const off=d=>{const a=d.ap;return a&&a.days&&a.days.length&&a.days.indexOf(wd)<0?1:0};
docs.sort((x,y)=>off(x)-off(y)||apStart(x.ap)-apStart(y.ap)||String(x.name||'').localeCompare(String(y.name||''),'ar'));
const areas=[];
const blocks=docs.map((d,i)=>{
 const ns=dayNotes(d,dv);
 if(d.area&&areas.indexOf(d.area)<0)areas.push(d.area);
 const b=[];
 b.push((i+1)+') '+(d.name||'دكتور من غير اسم'));
 if(d.spec)b.push('التخصص: '+oneLine(d.spec));
 const addr=(d.clinic||'').trim()||(d.loc||'').trim();
 if(addr)b.push('العنوان: '+oneLine(addr));
 if(ns.length){b.push('الملاحظات:');ns.forEach(v=>{String(v.n||'').replace(/\r/g,'').split('\n').forEach((ln,j)=>{ln=ln.trim();if(ln)b.push((j?'   ':'   • ')+ln)})})}

 return b.join('\n');
});
const phs=phToday(dv).map(p=>{
 const ls=(p.log||[]).filter(l=>l.date===dv),b=['- '+p.name+' ('+(p.area||'غير محدد')+')'];
 ls.forEach(l=>b.push('  '+(l.type==='given'?'تسليم':'تصريف')+': '+l.prod+' × '+l.qty));
 if(String(p.notes||'').trim())b.push('  ملاحظات: '+oneLine(p.notes));
 if(+p.due>0)b.push('  مستحق للتحصيل: '+p.due+' ج');
 return b.join('\n');
});
const h=[];
h.push('تقرير زيارات — '+fmtDFull(dv)+' ('+dv+')');
h.push('د أحمد التركي');
if(areas.length)h.push('المناطق: '+areas.join('، '));
h.push('الملخص: '+docs.length+' دكتور'+(phs.length?' · '+phs.length+' صيدلية':''));
h.push('');
h.push(docs.length?blocks.join('\n\n'):'مفيش دكاترة مسجلين في اليوم ده');
if(phs.length){h.push('');h.push('الصيدليات:');h.push(phs.join('\n'))}
return h.join('\n');
}
function showDayText(txt,title){
modal(`<div class="frmhd"><h2>${E(title)}</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><div class="frmb"><div class="mu">انسخ النص ده والصقه في الشات مع Instinct.</div><textarea id="dpt" readonly style="min-height:240px;direction:rtl">${E(txt)}</textarea><div class="row"><button class="btn p" data-dpcopy="1">📋 نسخ النص</button><button class="btn" data-x="1">إغلاق</button></div></div>`,'frm');
const t=$('dpt');if(t){try{t.focus();t.setSelectionRange(0,0)}catch(e){}}
}
async function sendDay(dv){
dv=dv||curDay();
const txt=dayPayload(dv),title='زيارات '+fmtD(dv);
if(navigator.share){
 try{await navigator.share({title:title,text:txt});toast('اتفتح شيت المشاركة ✓');return}
 catch(e){if(e&&e.name==='AbortError')return}
}
try{await navigator.clipboard.writeText(txt);toast('النص اتنسخ — الصقه في الشات عند Instinct');return}
catch(e){}
showDayText(txt,title);
}
const AVMETA='2026-12-22.10';
function pdfBytes(dataUrl){const b64=String(dataUrl).split(',')[1]||'',bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
function makePdf(imgs){
const enc=new TextEncoder(),parts=[];let len=0;
const push=u=>{parts.push(u);len+=u.length},pushS=t=>push(enc.encode(t));
pushS('%PDF-1.4\n');
const offs={},kids=[];let id=3;
imgs.forEach(im=>{
 const p=id++,c=id++,m=id++;kids.push(p+' 0 R');
 offs[p]=len;pushS(p+' 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</Im0 '+m+' 0 R>>>>/Contents '+c+' 0 R>>\nendobj\n');
 const cs='q 595 0 0 842 0 0 cm /Im0 Do Q\n';
 offs[c]=len;pushS(c+' 0 obj\n<</Length '+cs.length+'>>\nstream\n'+cs+'endstream\nendobj\n');
 offs[m]=len;pushS(m+' 0 obj\n<</Type/XObject/Subtype/Image/Width '+im.w+'/Height '+im.h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+im.b.length+'>>\nstream\n');
 push(im.b);pushS('\nendstream\nendobj\n');
});
offs[1]=len;pushS('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
offs[2]=len;pushS('2 0 obj\n<</Type/Pages/Count '+imgs.length+'/Kids['+kids.join(' ')+']>>\nendobj\n');
const xr=len;let x='xref\n0 '+id+'\n0000000000 65535 f \n';
for(let i=1;i<id;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
pushS(x+'trailer\n<</Size '+id+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');
const total=parts.reduce((n,u)=>n+u.length,0),buf=new Uint8Array(total);let o=0;
parts.forEach(u=>{buf.set(u,o);o+=u.length});
return new Blob([buf],{type:'application/pdf'});
}
function pdfBuild(dv){
const W=1190,H=1684,M=72,LW=W-M*2;
let pages=[],cv,cx,y=0;
function start(){cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.direction='rtl';cx.textAlign='right';y=M}
function need(h){if(y+h>H-M){pages.push(cv);start()}}
function text(t,size,weight,color,gap){
 cx.font=weight+' '+size+'px "Cairo",Tahoma,Arial,sans-serif';cx.fillStyle=color||'#111';
 const words=String(t==null?'':t).split(/\s+/).filter(Boolean),lines=[];let line='';
 for(const w of words){const t2=line?line+' '+w:w;if(cx.measureText(t2).width>LW&&line){lines.push(line);line=w}else line=t2}
 if(line)lines.push(line);
 lines.forEach(ln=>{need(size*1.7);cx.fillText(ln,W-M,y+size);y+=Math.round(size*1.6)});
 y+=gap||0;
}
start();
const docs=tDocs().slice(),wd=wdOf(dv);
const off=d=>{const a=d.ap;return a&&a.days&&a.days.length&&a.days.indexOf(wd)<0?1:0};
docs.sort((x1,y1)=>off(x1)-off(y1)||apStart(x1.ap)-apStart(y1.ap)||String(x1.name||'').localeCompare(String(y1.name||''),'ar'));
const phs=phToday(dv);
text(dv===today()?'تقرير زيارات اليوم':'تقرير زيارات '+DNL[wdOf(dv)],44,'800','#111',2);
text('د أحمد التركي',23,'700','#333',2);
text(fmtDFull(dv),21,'600','#555',8);
const rows=docs.map(d=>({d,ns:dayNotes(d,dv)}));
text(docs.length+' دكتور'+(phs.length?' · '+phs.length+' صيدلية':''),20,'700','#333',6);
need(14);cx.fillStyle='#111';cx.fillRect(M,y,W-M*2,2);y+=20;
rows.forEach((r,i)=>{
 text((i+1)+'. '+r.d.name,26,'800','#111',1);
 if(r.d.spec)text(oneLine(r.d.spec),19,'600','#555',2);
 const addr=(r.d.clinic||'').trim()||(r.d.loc||'').trim();
 if(addr)text(oneLine(addr),18,'400','#777',3);
 if(r.ns.length)r.ns.forEach(v=>{const ln=String(v.n||'').replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean);ln.forEach((x,j)=>text((j?'':'\u200F• ')+x,20,'400','#222',j?1:2))});

 y+=10;
});
pages.push(cv);
return pages;
}
async function exportPdf(dv){
dv=dv||curDay();
try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(e){}
let pages;try{pages=pdfBuild(dv)}catch(e){toast('تعذر تجهيز التقرير');return}
const imgs=pages.map(c=>({b:pdfBytes(c.toDataURL('image/jpeg',.82)),w:c.width,h:c.height}));
const blob=makePdf(imgs),name='ziarat-'+dv+'.pdf';
const file=(typeof File!=='undefined')?new File([blob],name,{type:'application/pdf'}):null;
if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
 try{await navigator.share({files:[file],title:'تقرير زيارات اليوم'});return}catch(e){if(e&&e.name==='AbortError')return}
}
try{
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),6000);
 toast('التقرير جاهز — احفظه PDF من التنزيل');
 return;
}catch(e){}
printToday(dv);
}
function printToday(dv){
let el=document.getElementById('prt');
if(!el){el=document.createElement('div');el.id='prt';document.body.appendChild(el)}
el.innerHTML=todayReport(dv);
try{window.print()}catch(e){toast('المتصفح منع الطباعة، جرّب من قايمة المشاركة')}
}
function drawToday(a){
if(pgTry()){$('view').classList.add('noa');return}
const dv=curDay(),isT=dv===today(),docs=tDocs(),now=new Date(),nm=now.getHours()*60+now.getMinutes(),wd=wdOf(dv);
$('phw').innerHTML=`<div class="phero tp"><div class="mesh"></div><svg class="ecg" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M0 22H100L112 22L120 6L130 36L140 14L148 22H250L262 22L270 8L280 34L290 16L298 22H400"/></svg><div class="hbrand"><div class="htools">${iconBtns('ib').replace('data-add="1"','data-pickopen="1"')}<button class="ib fs" data-fs="1" aria-label="ملء الشاشة" title="ملء الشاشة">${IC.fs}</button></div></div><div class="hcontent"><div class="hlogo">📅</div><h1>${isT?'زيارات اليوم':'زيارات '+DNL[wd]}</h1></div></div>`;
const off=d=>{const a=d.ap;return a&&a.days&&a.days.length&&a.days.indexOf(wd)<0?1:0};
docs.sort((x,y)=>off(x)-off(y)||apStart(x.ap)-apStart(y.ap)||String(x.name||'').localeCompare(String(y.name||''),'ar'));
const done=docs.filter(d=>{const l=(d.vis||[]).slice(-1)[0]||{};return l.d===dv&&l.v}).length;
const plDocs=tPlanIds(dv).filter(id=>!docs.some(o=>o.id===id)).map(id=>S.doctors.find(o=>o.id===id)).filter(Boolean),total=docs.length+plDocs.length;
let h='<div class="drow"><div class="dstrip">'+stripDays().map(d=>{const n=dayIds(d).length,on=d===dv;return`<button class="dchip${on?' on':''}" data-dday="${d}"><b>${+String(d).slice(8)}</b><span>${DNL[wdOf(d)]}</span>${n?`<i>${n}</i>`:''}</button>`}).join('')+'</div><button class="dcal" data-dcal="1" aria-label="كل الأيام" title="كل الأيام"><b>📅</b></button></div>';
let bar='<div class="card tbar"><div class="row tba"><span class="phc">'+total+' دكتور</span>'+'<button class="btn p sm" data-pickopen="1">➕ ضيف</button>'+(total?'<button class="btn sm" data-tpdf="1">🖨 PDF</button><button class="btn d sm" data-tclear="1">🗑 مسح</button>':'')+(isT?'':'<button class="btn sm" data-dtoday="1">↩ اليوم</button>')+'</div>'+(total?'<div class="row" style="margin-top:6px"><button class="btn sm send" data-tsend="1" style="flex:1;justify-content:center">📤 ابعت للـ Instinct</button></div>':'')+'</div>';h+=bar;
h+=total?(docs.map((d,i)=>tcard(d,i,nm,wd,dv)).join('')+plDocs.map((d,i)=>tcard(d,i+docs.length,nm,wd,dv,true)).join('')):`<div class="emp"><i>📅</i>${isT?'القايمة فاضية<br>ضيف الدكاترة اللي هتزورهم النهارده':'مفيش زيارات مسجلة في اليوم ده'}</div>`;
$('view').innerHTML=h;stag();pgStore();
}
function tcard(d,i,nm,wd,dv,pl){
const lv=((d.vis||[]).slice(-1)[0]||{}).v||'',ap=d.ap||{},st=apStart(ap),en=tmin(ap.to);
const inDay=!(ap.days&&ap.days.length)||ap.days.indexOf(wd)>=0;
const isNow=dv===today()&&st!==9999&&nm>=st&&(en==null||nm<=en);
const l=(d.vis||[]).slice(-1)[0]||{},dDone=l.d===dv&&l.v;
const ds=apDays(ap),f=hm(ap.from),to=hm(ap.to),tr=(f||to)?((f||'')+(to?' – '+to:'')):'',ns=dayNotes(d,dv);
const sub=[(d.spec||''),(d.area||'')].filter(Boolean).join(' · ');
const plTag=pl?'<span class="pchip">من الخطة</span>':'';
const xb=pl?`<button class="xdel" data-pdel="${d.id}|${dv}" aria-label="شيل من الخطة" title="شيل من الخطة">✕</button>`:`<button class="xdel" data-tdel="${d.id}|${dv}" aria-label="شيل" title="شيل">✕</button>`;
const vb=pl?`<button class="btn p" data-pvisit="${d.id}|${dv}">✔ سجّل زيارة</button>`:`<button class="btn p" data-visit="${d.id}">✔ سجّل زيارة</button>`;
return`<div class="card tcard${pl?' pln':''}" style="animation-delay:${(Math.min(i,8)*.03).toFixed(2)}s"><div class="row">${(!pl&&lv)?`<span class="vdot ${lv}"></span>`:''}<b class="tnm">${E(d.name)}</b>${tr?`<span class="tchip${isNow&&!dDone&&!pl?' now':''}">${isNow&&!dDone&&!pl?'دلوقتي · ':''}${E(tr)}</span>`:'<span class="tchip">ميعاد مش محدد</span>'}${xb}</div><div class="mu tsub">${plTag}${tr?`<span class="tmore">${E(tr)} · </span>`:''}${E(sub)}${ds?' · '+E(ds):''}${inDay?'':' '}<span class="warn">${inDay?'':'ميعاده مش النهارده'}</span></div>${ns.length?`<div class="fbl">📝 ${E(ns[ns.length-1].n)}</div>`:''}${(!pl&&dDone&&lv)?`<div class="vrow"><span class="vchip ${lv}">${VST[lv]}</span></div>`:''}<div class="row" style="margin-top:8px">${vb}<button class="btn" data-hist="${d.id}">📜 السجل</button></div></div>`}
function pickDoc(){
const dv=curDay(),sp=specsIn('');
modal(`<div class="frmhd"><h2>ضيف دكتور لزيارات ${dv===today()?'اليوم':fmtD(dv)}</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><div class="frmb"><div class="pkf"><select id="pa"><option value="">كل المناطق</option>${AREAS.map(a=>`<option value="${E(a)}">${E(a)}</option>`).join('')}</select><select id="ps"><option value="">كل التخصصات</option>${sp.map(x=>x===''?'#none':x).map(v=>`<option value="${E(v)}">${v==='#none'?'غير محدد':E(v)}</option>`).join('')}</select></div><input class="srch" id="pq" placeholder="🔍 دوّر باسم الدكتور"><div id="plist"></div></div><div class="frmf"><button class="btn p" data-x="1">خلصت</button></div>`,'frm');
pickList();
const a=$('pa'),b2=$('ps'),qq=$('pq');
if(a)a.onchange=()=>{const cur=b2.value;b2.innerHTML='<option value="">كل التخصصات</option>'+specsIn(a.value).map(x=>x===''?'#none':x).map(v=>`<option value="${E(v)}">${v==='#none'?'غير محدد':E(v)}</option>`).join('');b2.value=[...b2.options].some(o=>o.value===cur)?cur:'';pickList()};
if(b2)b2.onchange=()=>pickList();
if(qq)qq.oninput=()=>pickList();
}
function pickList(){
const el=$('plist');if(!el)return;
const s=(($('pq')||{}).value||'').trim().toLowerCase(),dv=curDay(),cur=dayIds(dv);
const fa=(($('pa')||{}).value||''),fs=(($('ps')||{}).value||'');
const rows=S.doctors.filter(d=>{if(fa&&d.area!==fa)return false;if(fs){const sp=(d.spec||'').trim();if(fs==='#none'?sp!=='':sp!==fs)return false}return !s||JSON.stringify(d).toLowerCase().includes(s)});
el.innerHTML=rows.length?rows.map(d=>{const on=cur.indexOf(d.id)>=0,ap=apText(d.ap);return`<div class="pk"><div class="sp"><b>${E(d.name)}</b><div class="mu">${E([d.spec,d.area].filter(Boolean).join(' · '))}${ap?' · '+E(ap):''}</div></div><button class="tadd${on?' on':''}" data-pick="${d.id}" aria-label="ضيف" ${on?'disabled':''}>${on?IC.chk:IC.add}</button></div>`}).join(''):'<div class="mu" style="padding:14px 2px">مفيش نتايج</div>';
}

/* ================= خطة الأسبوع ================= */
function dAdd(ds,n){const p=String(ds).split('-'),t=new Date(+p[0],+p[1]-1,+p[2]);t.setDate(t.getDate()+n);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')}
function wkStart(ds){const off=(wdOf(ds)+1)%7;return dAdd(ds,-off)}
function wkDays(ws){return [0,1,2,3,4,5].map(i=>dAdd(ws,i))}
function fmtDFull(s){if(!s)return'';const p=String(s).split('-');if(p.length!==3)return String(s);return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}
function fmtShort(d){const p=String(d).split('-');if(p.length!==3)return String(d);return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('ar-EG',{day:'numeric',month:'long'})}
function weekLabel(ws){const a=wkDays(ws);return 'من السبت '+fmtShort(a[0])+' لـ الخميس '+fmtShort(a[5])}
let pwk=null,vDay=null;
function planWeek(){if(!pwk)pwk=wkStart(today());return pwk}
function planObj(){if(!S.plan||typeof S.plan!=='object'||Array.isArray(S.plan))S.plan={};return S.plan}
function pGet(d){const v=planObj()[d];return(v&&typeof v==='object')?v:null}
function pEnsure(d){const P=planObj();if(!P[d]||typeof P[d]!=='object')P[d]={a:'',d:[],n:''};if(!Array.isArray(P[d].d))P[d].d=[];return P[d]}
function pTidy(d){const P=planObj(),v=P[d];if(v&&!v.a&&!(v.d||[]).length&&!String(v.n||'').trim())delete P[d]}
function pAddr(o){return String((o.clinic||'')||(o.loc||'')).trim()}
function pWeekDocs(d){const p=pGet(d);return((p&&p.d)||[]).filter(id=>S.doctors.some(o=>o.id===id))}
function tPlanIds(d){return pWeekDocs(d)}
function planDayCard(d){
const p=pGet(d)||{a:'',d:[],n:''},ids=pWeekDocs(d),ws=wkStart(d),days=wkDays(ws);
const rows=ids.map((id,i)=>{const o=S.doctors.find(x=>x.id===id);const last=(o.vis||[]).slice(-1)[0]||{};
 const visited=(o.vis||[]).some(v=>v.d>=ws&&v.d<=days[5]);
 return `<div class="prow"><span class="ptxt"><span class="pn">${E(o.name)}</span>${o.spec?`<span class="ps">${E(o.spec)}</span>`:''}${last.v==='closed'?'<span class="hint r">قافل</span>':''}${visited?'<span class="hint w">اتزار</span>':''}</span><span class="pacts"><button data-pup="${d}|${i}"${i?'':' disabled'} aria-label="فوق">↑</button><button data-pdn="${d}|${i}"${i<ids.length-1?'':' disabled'} aria-label="تحت">↓</button><button data-pmv="${d}|${i}" aria-label="نقل ليوم تاني">⇄</button><button data-prm="${d}|${i}" aria-label="شيل">✕</button></span></div>`}).join('');
return `<div class="card pcard"><button class="phd" data-pday="${d}"><b>${DNL[wdOf(d)]}</b><span class="pdt">${fmtShort(d)}</span><span class="pgo">زيارات اليوم ›</span></button><select class="parea" data-parea="${d}"><option value="">اختار المنطقة</option>${AREAS.map(a=>`<option value="${E(a)}"${p.a===a?' selected':''}>${E(a)}</option>`).join('')}</select>${rows}<button class="btn sm padd" data-padd="${d}">➕ ضيف دكتور</button><textarea class="pnote" data-pnote="${d}" placeholder="ملاحظة اليوم (اختياري)">${E(p.n||'')}</textarea></div>`;
}
function drawPlan(a){
if(pgTry()){$('view').classList.add('noa');return}
const ws=planWeek(),days=wkDays(ws),isNow=ws===wkStart(today());
$('phw').innerHTML=`<div class="phero tp"><div class="mesh"></div><svg class="ecg" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M0 22H100L112 22L120 6L130 36L140 14L148 22H250L262 22L270 8L280 34L290 16L298 22H400"/></svg><div class="hbrand"><div class="htools"><button class="ib" data-pback="1" aria-label="رجوع" title="رجوع"><svg viewBox="0 0 24 24" style="transform:rotate(-90deg)">${IC.chev.replace(/<\/?svg[^>]*>/g,'')}</svg></button><button class="ib" data-tgl="1" aria-label="تبديل المظهر">${curTheme()==='dark'?IC.moon:IC.sun}</button><button class="ib" data-bk="1" data-bki="1" aria-label="نسخة احتياطية" title="نسخة احتياطية">${IC.bk}<span class="dot"></span></button></div></div><div class="hcontent"><div class="hlogo">🗓️</div><h1>خطة الأسبوع</h1></div></div>`;
let h='';
h+=`<div class="pwk"><button class="pnav" data-pwk="-1" aria-label="الأسبوع اللي فات">›</button><b>${weekLabel(ws)}</b><button class="pnav" data-pwk="1" aria-label="الأسبوع الجاي">‹</button></div>`;
if(!isNow)h+=`<div class="row" style="margin-bottom:8px"><button class="btn sm" data-pwnow="1" style="flex:1">↩ الأسبوع الحالي</button></div>`;
h+=`<div class="row" style="margin-bottom:10px"><button class="btn p sm" data-wpdf="1" style="flex:1">📄 PDF</button><button class="btn sm" data-wsend="1" style="flex:1">📤 ابعت للـ Instinct</button></div>`;
h+=days.map(d=>planDayCard(d)).join('');
h+=`<div class="row" style="margin:4px 0 16px"><button class="btn sm" data-wcopy="1" style="flex:1">📋 انسخ خطة الأسبوع اللي فات</button><button class="btn sm d" data-wclear="1" style="flex:none">🗑</button></div>`;
$('view').innerHTML=h;stag();
$('view').querySelectorAll('[data-parea]').forEach(sel=>{sel.onchange=()=>{const d=sel.dataset.parea,pr=pEnsure(d);pr.a=sel.value;pTidy(d);save();drawPlan()}});
$('view').querySelectorAll('[data-pnote]').forEach(t=>{let tm=null;t.oninput=()=>{const d=t.dataset.pnote;clearTimeout(tm);tm=setTimeout(()=>{const pr=pEnsure(d);pr.n=t.value;pTidy(d);save()},350)}});
pgStore();
}
function planPick(d){
const p=pGet(d)||{},area=p.a||'';
modal(`<div class="frmhd"><h2>ضيف دكتور — ${DNL[wdOf(d)]} ${fmtShort(d)}</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><div class="frmb">${area?'<div class="mu">المنطقة: '+E(area)+'</div>':'<div class="mu">اختار المنطقة من كارت اليوم الأول.</div>'}<input class="srch" id="ppq" placeholder="🔍 دوّر باسم الدكتور"><div id="pplist"></div></div><div class="frmf"><button class="btn p" data-x="1">خلصت</button></div>`,'frm');
const inp=$('ppq');if(inp)inp.oninput=()=>ppList(d);
ppList(d);
}
function ppList(d){
const p=pGet(d)||{},ids=p.d||[],ws=wkStart(d),days=wkDays(ws);
const term=(($('ppq')||{}).value||'').trim().toLowerCase();
let arr=S.doctors.filter(o=>!p.a||o.area===p.a);
if(term)arr=arr.filter(o=>arN((o.name||'')+' '+(o.spec||'')+' '+(o.clinic||'')+' '+(o.area||'')+' '+(o.loc||'')).includes(arN(term)));
arr.sort((x,y)=>String(x.name||'').localeCompare(String(y.name||''),'ar'));
$('pplist').innerHTML=arr.length?arr.map(o=>{
 const on=ids.indexOf(o.id)>=0,last=(o.vis||[]).slice(-1)[0]||{};
 const visited=(o.vis||[]).some(v=>v.d>=ws&&v.d<=days[5]);
 const ad=pAddr(o);
 return `<button class="pitem${on?' on':''}" data-paddd="${d}|${o.id}"><span class="pcol"><span class="prow1"><span class="pn">${E(o.name)}</span>${o.spec?`<span class="ps">${E(o.spec)}</span>`:''}${last.v==='closed'?'<span class="hint r">قافل</span>':''}${visited?'<span class="hint w">اتزار الأسبوع ده</span>':''}</span>${ad?`<span class="padr">${E(ad)}</span>`:`<span class="padr">${E(o.area||'')}</span>`}</span><span class="pck">${on?'✓':''}</span></button>`}).join(''):'<div class="mu">مفيش دكاترة في المنطقة دي.</div>';
}
function planMove(d,i){
const p=pGet(d);if(!p||!p.d[i])return;
const ws=wkStart(d),days=wkDays(ws).filter(x=>x!==d);
modal(`<div class="frmhd"><h2>انقل الدكتور ليوم تاني</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><div class="frmb">${days.map(x=>`<button class="btn" style="width:100%;margin-bottom:8px" data-pmvt="${d}|${i}|${x}">${DNL[wdOf(x)]} ${fmtShort(x)}</button>`).join('')}</div>`,'frm');
}
function planCopyPrev(){
const ws=planWeek(),prev=dAdd(ws,-7),pd=wkDays(prev),cd=wkDays(ws);let n=0;
pd.forEach((src,i)=>{const s2=pGet(src);if(!s2)return;const dst=cd[i],cur=pGet(dst);
 if(cur&&(cur.a||(cur.d||[]).length||String(cur.n||'').trim()))return;
 const P=planObj();P[dst]={a:s2.a||'',d:(s2.d||[]).slice(),n:s2.n||''};n++});
save();drawPlan();toast(n?('اتنسخت خطة '+n+' يوم — عدّلها زي ما تحب'):'مفيش أيام فاضية تنسخ فيها');
}
function planClear(){
const ws=planWeek();
modal(`<h2>مسح خطة الأسبوع</h2><div class="mu">هتتشال خطة ${weekLabel(ws)} بس. زياراتك المسجلة وبيانات الدكاترة مش هتتأثر خالص.</div><div class="row"><button class="btn d" data-wclear2="1">أيوه امسح</button><button class="btn" data-x="1">لأ</button></div>`);
}
function weekPayload(ws){
ws=ws||planWeek();const days=wkDays(ws),areas=[];
const blocks=days.map(d=>{
 const p=pGet(d);if(!p)return'';
 const ids=pWeekDocs(d),note=String(p.n||'').trim();
 if(!p.a&&!ids.length&&!note)return'';
 const b=[];
 b.push(DNL[wdOf(d)]+' '+fmtShort(d));
 if(p.a){b.push('المنطقة: '+p.a);if(areas.indexOf(p.a)<0)areas.push(p.a)}
 ids.forEach(id=>{const o=S.doctors.find(x=>x.id===id);const ad=pAddr(o);
  b.push('- '+o.name+(o.spec?' · '+o.spec:'')+(ad?' · '+ad:''))});
 if(note){b.push('ملاحظة:');String(p.n).replace(/\r/g,'').split('\n').forEach((ln,j)=>{ln=ln.trim();if(ln)b.push((j?'   ':'   • ')+ln)})}
 return b.join('\n');
}).filter(Boolean);
const h=[];
h.push('خطة الأسبوع — '+weekLabel(ws));
h.push('د أحمد التركي');
if(areas.length)h.push('المناطق: '+areas.join('، '));
h.push('');
h.push(blocks.length?blocks.join('\n\n'):'مفيش خطة مسجلة للأسبوع ده');
return h.join('\n');
}
function pdfWeekBuild(ws){
ws=ws||planWeek();
const W=1190,H=1684,M=72,LW=W-M*2;
let pages=[],cv,cx,y=0;
function start(){cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.direction='rtl';cx.textAlign='right';y=M}
function need(h){if(y+h>H-M){pages.push(cv);start()}}
function text(t,size,weight,color,gap){
 cx.font=weight+' '+size+'px "Cairo",Tahoma,Arial,sans-serif';cx.fillStyle=color||'#111';
 const words=String(t==null?'':t).split(/\s+/).filter(Boolean),lines=[];let line='';
 for(const w of words){const t2=line?line+' '+w:w;if(cx.measureText(t2).width>LW&&line){lines.push(line);line=w}else line=t2}
 if(line)lines.push(line);
 lines.forEach(ln=>{need(size*1.7);cx.fillText(ln,W-M,y+size);y+=Math.round(size*1.6)});
 y+=gap||0;
}
start();
const days=wkDays(ws),areas=[];
const rows=days.map(d=>{const p=pGet(d);if(!p)return null;
 const ids=pWeekDocs(d),note=String(p.n||'').trim();
 if(!p.a&&!ids.length&&!note)return null;
 if(p.a&&areas.indexOf(p.a)<0)areas.push(p.a);
 return {d,p,ids,note}}).filter(Boolean);
text('خطة الأسبوع',44,'800','#111',2);
text('د أحمد التركي · '+weekLabel(ws),22,'600','#555',8);
if(areas.length)text('المناطق: '+areas.join('، '),20,'700','#333',6);
need(14);cx.fillStyle='#111';cx.fillRect(M,y,W-M*2,2);y+=22;
if(!rows.length)text('مفيش خطة مسجلة للأسبوع ده',20,'400','#999',4);
rows.forEach(r=>{
 text(DNL[wdOf(r.d)]+' '+fmtShort(r.d),26,'800','#111',1);
 if(r.p.a)text('المنطقة: '+r.p.a,19,'600','#555',3);
 r.ids.forEach(id=>{const o=S.doctors.find(x=>x.id===id);const ad=pAddr(o);
  text('• '+o.name+(o.spec?' · '+o.spec:'')+(ad?' · '+ad:''),19,'400','#222',2)});
 if(r.note)String(r.note).replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean).forEach((ln,j)=>text((j?'':'ملاحظة: ')+ln,18,'400','#666',j?1:2));
 y+=12;
});
pages.push(cv);
return pages;
}
async function exportWeekPdf(ws){
ws=ws||planWeek();
try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(e){}
let pages;try{pages=pdfWeekBuild(ws)}catch(e){toast('تعذر تجهيز التقرير');return}
const imgs=pages.map(c=>({b:pdfBytes(c.toDataURL('image/jpeg',.82)),w:c.width,h:c.height}));
const blob=makePdf(imgs),name='khitat-'+ws+'.pdf';
const file=(typeof File!=='undefined')?new File([blob],name,{type:'application/pdf'}):null;
if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
 try{await navigator.share({files:[file],title:'خطة الأسبوع'});return}catch(e){if(e&&e.name==='AbortError')return}
}
try{
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),6000);
 toast('الخطة جاهزة — احفظها PDF من التنزيل');
 return;
}catch(e){}
showDayText(weekPayload(ws),'خطة الأسبوع');
}
async function sendWeek(ws){
ws=ws||planWeek();
const txt=weekPayload(ws),title='خطة الأسبوع';
if(navigator.share){
 try{await navigator.share({title:title,text:txt});toast('اتفتح شيت المشاركة ✓');return}
 catch(e){if(e&&e.name==='AbortError')return}
}
try{await navigator.clipboard.writeText(txt);toast('النص اتنسخ — الصقه في الشات عند Instinct');return}
catch(e){}
showDayText(txt,title);
}
function draw(a){
bkSync();document.body.dataset.tab=tab;
const v=$('view');v.classList.remove('out');
if(pgTry()){v.classList.add('noa');return}
v.classList.toggle('noa',!a);if(a){v.style.animation='none';v.offsetHeight;v.style.animation=''}
const fw=$('fabw');if(fw.firstChild)fw.innerHTML='';
if(tab==='home'){$('phw').innerHTML='';home(a);pgStore();return}
if(tab==='today')return drawToday(a);
if(tab==='plan')return drawPlan(a);
const c=CFG[tab];
$('phw').innerHTML=`<div class="phero"><div class="mesh"></div><svg class="ecg" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M0 22H100L112 22L120 6L130 36L140 14L148 22H250L262 22L270 8L280 34L290 16L298 22H400"/></svg><div class="hbrand"><div class="htools">${iconBtns('ib')}<button class="ib fs" data-fs="1" aria-label="ملء الشاشة" title="ملء الشاشة">${IC.fs}</button></div></div><div class="hcontent"><div class="hlogo">${c.ic}</div><h1>${c.t}</h1></div></div>`;
let h=`<div class="ph"><div class="pht"><span class="phc" id="phc">${(S[tab]||[]).length} ${c.one}</span><div class="sp"></div></div><input class="srch" id="q" placeholder="🔍 بحث في ${c.t}" value="${E(q)}"></div>`;
if(tab==='pharmacies'||tab==='doctors')h+='<div class="chips">'+['',...AREAS].map(a=>`<button class="f ${af===a?'on':''}" data-af="${E(a)}">${a||'الكل'}</button>`).join('')+'<button class="f" data-am="1">⚙️ المناطق</button></div>';
if(tab==='doctors')h+=specRow();
v.innerHTML=h+'<div id="list"></div>';
$('q').oninput=e=>{q=e.target.value;clearTimeout(sT);sT=setTimeout(()=>list(0),90)};list(a);stag();pgStore();
}
function specOK(o){if(!sf)return true;const sp=(o.spec||'').trim();return sf==='#none'?sp==='':sp===sf}
function match(o){const s=arN(q);if(af&&o.area!==af)return false;if(!specOK(o))return false;return!s||arN(JSON.stringify(o)).includes(s)}
function specRow(){const list=specsIn(af).map(x=>x===''?'#none':x);return '<div class="chips" id="specrow">'+['',...list].map(v=>`<button class="f ${sf===v?'on':''}" data-sf="${E(v)}">${v===''?'كل التخصصات':(v==='#none'?'غير محدد':E(v))}</button>`).join('')+'</div>'}
function list(an){
const a=S[tab].filter(match),c=CFG[tab],pc=$('phc');$('list').className=an?'':'na';if(pc)pc.textContent=a.length+' '+c.one;
if(!a.length){$('list').innerHTML=`<div class="emp"><i>${c.ic}</i>مفيش ${c.t} هنا لسه<br>اضغط + عشان تضيف ${c.one}</div>`;return}
if(tab==='doctors'){$('list').innerHTML=docGroups(a);return}
$('list').innerHTML=a.map((o,i)=>card(o,i)).join('');
}
function docGroups(a){
const byArea=new Map();
a.forEach(o=>{const k=(o.area||'').trim()||'غير محدد';if(!byArea.has(k))byArea.set(k,[]);byArea.get(k).push(o)});
const areas=[...byArea.keys()].sort((x,y)=>{const ix=AREAS.indexOf(x),iy=AREAS.indexOf(y);return(ix<0?99:ix)-(iy<0?99:iy)});
let n=0,out='';
areas.forEach(ak=>{
 if(!af)out+=`<div class="grp">${E(ak)}</div>`;
 const g=new Map();
 byArea.get(ak).forEach(o=>{const k=(o.spec||'').trim();if(!g.has(k))g.set(k,[]);g.get(k).push(o)});
 const specs=[...g.keys()].sort((x,y)=>{if(!x)return 1;if(!y)return -1;return x.localeCompare(y,'ar')});
 specs.forEach(sk=>{
  const rows=g.get(sk);
  out+=`<div class="gsub"><span>${sk?E(sk):'غير محدد'}</span><b>${rows.length}</b></div>`;
  out+=rows.map(o=>card(o,n++)).join('');
 });
});
return out}
function geoHref(o){const g=o&&o.geo;if(!g)return'';const nm=encodeURIComponent(o.name||'');
const ua=navigator.userAgent||'';
if(/iPhone|iPad|iPod/.test(ua))return 'https://maps.apple.com/?ll='+g.lat+','+g.lon+'&q='+nm;
if(/Android/.test(ua))return 'geo:'+g.lat+','+g.lon+'?q='+g.lat+','+g.lon+'('+nm+')';
return 'https://www.google.com/maps/search/?api=1&query='+g.lat+','+g.lon}
function geoWhen(g){try{return new Date(g.ts).toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return''}}
function geoBlock(o){const g=o.geo;
return `<div class="geob${g?' on':''}" id="geob"><div class="row"><button class="btn sm${g?'':' p'}" data-geo="${o.id}" style="flex:1">${g?'🔄 حدّث اللوكيشن':'📍 حفظ اللوكيشن الحالي'}</button>${g?`<a class="btn sm" href="${geoHref(o)}" target="_blank" rel="noopener">🗺️ افتح الخريطة</a>`:''}</div><div class="mu" id="geos">${g?`اللوكيشن محفوظ ✓ · دقة ±${g.acc||0}م · ${E(geoWhen(g))}`:'لسه مفيش لوكيشن محفوظ للدكتور ده'}</div><button class="btn sm" data-share="${o.id}" style="width:100%;justify-content:center;margin-top:10px">📤 ابعت الزيارة للجروب</button></div>`}
function geoGet(id){
const o=S.doctors.find(x=>x.id===id);if(!o)return;
const st=$('geos');
const say=m=>{if(st)st.textContent=m};
if(!navigator.geolocation){say('جهازك أو المتصفح مش بيدعم تحديد الموقع. سجّل الزيارة عادي، اللوكيشن بس هو اللي مش هيتحفظ.');return}
say('بنطلب إذن الموقع من المتصفح… لو ظهرلك طلب اضغط «السماح».');
let done=0;
const fail=e=>{if(done)return;done=1;const c=e&&e.code;
say(c===1?'المتصفح رفض إذن الموقع. فعّله للموقع من إعدادات المتصفح (على الآيفون: إعدادات › Safari › الموقع) وجرّب تاني.':c===3?'خد وقت طويل وملقاش الموقع. جرّب تاني في مكان مفتوح.':'مش قادر يحدد موقعك دلوقتي. جرّب تاني بعد شوية.');
toast('اللوكيشن مااتحفظش — الزيارة بتتسجل عادي')};
try{navigator.geolocation.getCurrentPosition(p=>{
 if(done)return;done=1;const c=p.coords;
 o.geo={lat:+c.latitude.toFixed(6),lon:+c.longitude.toFixed(6),acc:Math.round(c.accuracy||0),ts:Date.now()};
 save();
 const b=$('geob');if(b)b.outerHTML=geoBlock(o);
 if($('shtx'))vSheet(o.id);
 if(tab==='doctors')draw();
 toast('اللوكيشن اتحفظ 📍');
},fail,{enableHighAccuracy:true,timeout:12000,maximumAge:0})}catch(e){fail({code:0})}}
function vMsg(o){const g=o.geo||{};
const map=(g.lat!=null&&g.lon!=null)?('https://maps.google.com/?q='+g.lat+','+g.lon):String(o.loc||'').trim();
const nm=String(o.name||'').replace(/^\s*د\s*\/\s*/,'').trim();
const who=['د/ '+nm,String(o.spec||'').trim(),String(o.area||'').trim()].filter(Boolean).join(' — ');
return 'زيارة دكتور\n'+who+(map?('\nاللوكيشن: '+map):'')}
function vWa(t){try{const w=window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');if(!w)toast('افتح واتساب وابعت النص اللي نسخته')}catch(e){toast('افتح واتساب وابعت النص اللي نسخته')}}
function vShare(id){const o=S.doctors.find(x=>x.id===id);if(!o)return;const t=vMsg(o);
if(navigator.share){try{const pr=navigator.share({title:'زيارة دكتور',text:t});
 if(pr&&pr.then)pr.then(()=>{}).catch(e=>{if(!e||e.name!=='AbortError')vWa(t)});
 return}catch(e){}}
vWa(t)}
function vCopy(t){try{navigator.clipboard.writeText(t).then(()=>toast('النص اتنسخ — الصقه في الجروب'),()=>toast('النسخ غير متاح، حدد النص وانسخه'))}catch(e){toast('النسخ غير متاح، حدد النص وانسخه')}}
function vSheet(id){const o=S.doctors.find(x=>x.id===id);if(!o)return;const t=vMsg(o),has=!!o.geo;
modal(`<div class="frmhd"><h2>📤 ابعت للجروب</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><div class="frmb">${has?'':'<div class="mu" style="margin:0 0 10px">الدكتور ده لسه مافيش لوكيشن محفوظ — تحب نحفظه الأول؟</div>'}<div class="shtx" id="shtx">${E(t)}</div><div class="row" style="margin-top:12px"><button class="btn p" style="flex:1" data-shnow="${o.id}">📤 ابعت على واتساب</button></div><div class="row">${has?'':`<button class="btn" style="flex:1" data-geo="${o.id}">📍 احفظ اللوكيشن</button>`}<button class="btn" style="flex:1" data-shcopy="${o.id}">📋 انسخ النص</button></div><div class="mu" style="margin-top:10px">هيتفتح واتساب والنص جاهز — تختار الجروب وتدوس إرسال. التطبيق مابيبعتش لوحده.</div></div>`,'frm')}
function card(o,i){
const d=(Math.min(i,8)*.04).toFixed(2),op=OP.has(tab+':'+o.id)?' open':'';
if(tab==='calls')return`<div class="card ex${op}" style="animation-delay:${d}s"><button class="exh" data-oc="${o.id}"><span class="t">${E(o.title)}</span>${o.tag?`<span class="chip">${E(o.tag)}</span>`:''}${IC.chev}</button><div class="exb"><div class="pre">${E(o.text)}</div><div class="row"><button class="btn p" data-copy="${o.id}">📋 نسخ</button><button class="btn" data-edit="${o.id}">تعديل</button></div></div></div>`;
if(tab==='products'){const c1=(PAL[o.id]||['#0f766e'])[0];return`<div class="card ex" style="animation-delay:${d}s;border-inline-start-color:${c1}"><button class="exh" data-pd="${o.id}" style="padding:12px 14px">${o.img?`<img class="pth" src="${E(o.img)}" alt="" width="46" height="46" loading="lazy" decoding="async">`:''}<span class="pdcol"><span class="t">${E(o.name)}</span>${o.price?`<span class="pprice">${E(o.price)}</span>`:''}</span>${IC.go}</button></div>`}
if(tab==='pharmacies'){const s=stats(o);return`<div class="card ex${op}" style="animation-delay:${d}s"><button class="exh" data-oc="${o.id}"><span class="t">${E(o.name)}</span><span class="chip">${E(o.area)}</span>${IC.chev}</button><div class="exb">
<div class="row"><span class="chip ${s.l>0?'r':''}">متبقي: ${s.l}</span>${+o.due>0?`<span class="chip w">مستحق ${E(o.due)} ج</span>`:''}<span class="mu" style="margin:0">استلموا ${s.g} · اتصرف ${s.s}</span></div>
<div class="bar"><div style="width:${s.g?Math.round(s.s/s.g*100):0}%"></div></div>
${o.notes?`<div class="mu" style="margin-top:8px">${E(o.notes)}</div>`:''}
<div class="row" style="margin-top:10px"><button class="btn p" data-ph="${o.id}">📦 التصريف</button>${o.phone?`<a class="btn" href="tel:${E(o.phone)}">📞</a><a class="btn" target="_blank" rel="noopener" href="${wa(o.phone)}">💬</a>`:''}${o.loc?`<a class="btn" target="_blank" rel="noopener" href="${E(o.loc)}">📍</a>`:''}<button class="btn" data-edit="${o.id}">تعديل</button></div></div></div>`}
const lv=((o.vis||[]).slice(-1)[0]||{}).v||'',apt=apText(o.ap),inT=inToday(o.id),fbl=(o.vis||[]).filter(v=>(v.n||'').trim()).slice(-1)[0];
return`<div class="card ex${op}" style="animation-delay:${d}s"><div class="drow"><button class="exh wrap" data-oc="${o.id}"><span class="t">${E(o.name)}</span>${o.spec?`<span class="fspec">${E(o.spec)}</span>`:''}${o.area?`<span class="chip areac">${E(o.area)}</span>`:''}${IC.chev}</button><button class="tadd${inT?' on':''}" data-addtoday="${o.id}" aria-label="ضيف لزيارات اليوم" title="ضيف لزيارات اليوم">${inT?IC.chk:IC.add}</button></div>${o.geo?`<a class="geol" href="${geoHref(o)}" target="_blank" rel="noopener">📍 المكان المحفوظ<span class="sp2">افتح في الخرائط ›</span></a>`:''}${apt?`<div class="fap">${IC.clk}<span>${E(apt)}</span></div>`:''}<div class="exb">${o.cls?`<div class="row"><span class="chip w">${E(o.cls)}</span></div>`:''}${o.clinic?`<div class="mu">${E(o.clinic)}</div>`:''}<div class="mu">${o.last?'آخر زيارة: '+E(o.last):''}${o.next?' · الجاية: '+E(o.next):''}</div>
<div class="row">${o.phone?`<a class="btn" href="tel:${E(o.phone)}">📞</a><a class="btn" target="_blank" rel="noopener" href="${wa(o.phone)}">💬</a>`:''}${o.loc?`<a class="btn" target="_blank" rel="noopener" href="${E(o.loc)}">📍</a>`:''}<button class="btn" data-share="${o.id}" aria-label="ابعت الزيارة للجروب" title="ابعت الزيارة للجروب">📤</button><button class="btn p" data-visit="${o.id}">✔ سجّل زيارة</button><button class="btn" data-edit="${o.id}">تعديل</button><button class="btn" data-notes="${o.id}">📝 الملاحظات</button></div></div></div>`;
}
function home(a){
const left=S.pharmacies.reduce((n,p)=>n+stats(p).l,0);
const due$=S.pharmacies.reduce((n,p)=>n+(+p.due||0),0),mo=today().slice(0,7);
const mstat=d=>{const vs=(d.vis||[]).filter(v=>(v.d||'').startsWith(mo));return vs.length?(vs[vs.length-1].v||''):null};
const sts=S.doctors.map(mstat),vm=sts.filter(x=>x==='met').length,nAbs=sts.filter(x=>x==='absent').length,nClo=sts.filter(x=>x==='closed').length,nUnk=sts.filter(x=>x==='').length,pc=Math.min(100,Math.round(vm/S.target*100));
const due=S.doctors.filter(d=>d.next&&d.next<=today());
const ph=S.pharmacies.filter(p=>stats(p).l>0).sort((a,b)=>stats(b).l-stats(a).l);
const tdl=dayIds(today()).map(id=>S.doctors.find(x=>x.id===id)).filter(Boolean),tfirst=tdl.map(d=>apStart(d.ap)).filter(x=>x!==9999).sort((a,b)=>a-b)[0];
$('view').innerHTML=banner()+`<div class="tqgrid"><button class="card tq" data-tplan="1"><span class="tqi">🗓️</span><span class="sp"><b>خطة الأسبوع</b><div class="mu">${(()=>{const ws=wkStart(today()),dd=wkDays(ws).filter(x=>{const p=pGet(x);return p&&(p.a||(p.d||[]).length)});return dd.length?('مخططة '+dd.length+' أيام من 6'):'لسه فاضية — خطط أسبوعك من هنا'})()}</div></span>${IC.go}</button>`+`<button class="card tq" data-tgo="1"><span class="tqi">📅</span><span class="sp"><b>زيارات اليوم</b><div class="mu">${tdl.length?tdl.length+' دكتور'+(tfirst!=null?' · أول ميعاد '+hmm(tfirst):''):'القايمة فاضية، اضغط تضيف دكاترة'}</div></span>${tdl.length?`<span class="tqn">${tdl.length}</span>`:''}${IC.go}</button></div><div class="card tgt"><svg class="tg-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--bd)" stroke-width="4"/><circle id="rg" cx="18" cy="18" r="15.9" fill="none" stroke="var(--pr2)" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 18 18)" style="transition:stroke-dasharray 1.2s ease"/></svg><div class="sp"><b class="tg-t">هدف الزيارات الشهري</b><div class="mu">${vm} من ${S.target} زيارة · ${pc}%</div></div><button class="btn" data-tg="1">تغيير</button></div>${(nAbs+nClo+nUnk)?`<div class="vsum"><span><i class="vdot met"></i>${vm} اتقابل</span>${nAbs?`<span><i class="vdot absent"></i>${nAbs} غايب</span>`:''}${nClo?`<span><i class="vdot closed"></i>${nClo} قافل</span>`:''}${nUnk?`<span><i class="vdot"></i>${nUnk} غير محدد</span>`:''}</div>`:''}<div class="stats">
<div class="st"><b data-n="${S.pharmacies.length}">0</b><span>صيدلية</span></div>
<div class="st"><b data-n="${S.doctors.length}">0</b><span>دكتور</span></div>
<div class="st"><b data-n="${left}">0</b><span>عبوة تحت التصريف</span></div>
<div class="st"><b data-n="${S.products.length}">0</b><span>منتج</span></div><div class="st"><b data-n="${due$}">0</b><span>ج مستحق للتحصيل</span></div><div class="st"><b data-n="${vm}">0</b><span>زيارة فعلية</span></div></div>
<h2>⏰ زيارات دكاترة مستحقة</h2>${due.length?due.map(d=>`<div class="card"><div class="row"><h3 class="sp">${E(d.name)}</h3><span class="chip r">${E(d.next)}</span></div><div class="mu">${E(d.area)}</div></div>`).join(''):'<div class="mu" style="padding:0 6px">مفيش زيارات مستحقة ✅</div>'}
<h2>📦 صيدليات محتاجة متابعة</h2>${ph.length?ph.slice(0,8).map(p=>`<div class="card"><div class="row"><h3 class="sp">${E(p.name)}</h3><span class="chip r">${stats(p).l} عبوة</span></div><div class="mu">${E(p.area)}</div></div>`).join(''):'<div class="mu" style="padding:0 6px">مفيش عبوات متبقية حاليًا</div>'}
<h2>🗂️ نسخة احتياطية</h2><div class="card"><div class="mu">بياناتك محفوظة على جهازك فقط. خد نسخة احتياطية من وقت للتاني.</div><button class="btn p" data-bk="1">نسخ / استرجاع البيانات</button></div><div class="verstamp">الإصدار <span dir="ltr">${APP_V}</span></div>`;
const rg=$('rg');if(rg){if(a&&!RM)setTimeout(()=>{rg.style.strokeDasharray=pc+' 100'},350);else{rg.style.transition='none';rg.style.strokeDasharray=pc+' 100'}}
countUp(a&&__drew>0);stag();__drew=1;
}
function boom(){for(let i=0;i<28;i++){const s=document.createElement('span');s.textContent=['🎉','✨','💊','⭐'][i%4];s.style.cssText=`position:fixed;top:40%;left:50%;font-size:${14+Math.random()*14}px;z-index:70;pointer-events:none;transition:all 1.1s cubic-bezier(.2,.8,.3,1);opacity:1`;document.body.appendChild(s);requestAnimationFrame(()=>{s.style.transform=`translate(${(Math.random()-.5)*340}px,${-120+Math.random()*320}px) rotate(${Math.random()*540}deg)`;s.style.opacity=0});setTimeout(()=>s.remove(),1200)}}
function am(){modal(`<h2>⚙️ المناطق</h2>${AREAS.map((a,i)=>`<div class="card" style="padding:10px"><div class="row"><b class="sp">${E(a)}</b><button class="btn d" data-da="${i}">حذف</button></div></div>`).join('')}<input id="na" placeholder="اسم منطقة جديدة"><div class="row"><button class="btn p sp" data-aa="1">➕ إضافة منطقة</button><button class="btn" data-x="1">إغلاق</button></div>`)}
function stOK(){try{localStorage.setItem('__t','1');localStorage.removeItem('__t');return true}catch(e){return false}}
function bkDue(){const n=S.pharmacies.length+S.doctors.length+S.calls.length+S.products.length,d=S.lastBk?Math.floor((Date.now()-S.lastBk)/864e5):999;return!!n&&d>=7}
function bkSync(){navBadge();document.querySelectorAll('[data-bki]').forEach(b=>b.classList.toggle('due',bkDue()))}
function banner(){let h='';if(!stOK())h+='<div class="card wn">⚠️ التخزين مش شغال في المتصفح ده (غالبًا تصفح خفي أو داخل تطبيق). البيانات مش هتتحفظ! افتح التطبيق في نافذة عادية.</div>';
const n=S.pharmacies.length+S.doctors.length+S.calls.length+S.products.length;
if(n&&window.PERSIST===false)h+='<div class="card wn" style="border-color:var(--ac)">ℹ️ المتصفح لم يؤكد التخزين الدائم. ثبّت التطبيق على الشاشة الرئيسية وخد نسخ احتياطية.</div>';return h}
function modal(h,cls){mk++;bodyLock();document.body.classList.add('mo');$('mw').innerHTML=`<div class="ov" data-close="1"><div class="md ${cls||''}">${h}</div></div>`}
function closeM(){const o=document.querySelector('#mw .ov');document.body.classList.remove('mo');if(!o){bodyUnlock();return}const k=++mk;o.classList.add('bye');setTimeout(()=>{if(k===mk){$('mw').innerHTML='';bodyUnlock()}},170)}
function addMenu(){const items=[['calls','📞','كول جديد'],['products','💊','منتج جديد'],['pharmacies','🏥','صيدلية جديدة'],['doctors','👨‍⚕️','دكتور جديد']];
modal(`<h2 style="font-size:16px;margin-bottom:10px">➕ إضافة</h2><div class="mng">${items.map(x=>`<button data-new="${x[0]}"><i>${x[1]}</i>${x[2]}</button>`).join('')}</div><button class="btn" data-x="1" style="width:100%;justify-content:center">إغلاق</button>`,'mnu')}
function pdetail(id){const p=S.products.find(x=>x.id===id);if(!p)return;const[c1,c2]=PAL[id]||['#0f766e','#14b8a6'];
modal(`<div class="pdh" style="--c1:${c1};--c2:${c2}">${p.img?`<img src="${E(p.img)}" alt="${E(p.name)}">`:''}</div><div class="pdb" style="--c1:${c1};--c2:${c2}"><h2>${E(p.name)}</h2>${p.price?`<span class="pdprice">${E(p.price)}</span>`:''}<div class="pre">${E(p.desc)}</div><div class="row">${p.url?`<a class="btn p" target="_blank" rel="noopener" href="${E(p.url)}">🌐 الموقع الأصلي</a>`:''}<button class="btn p" data-pde="${p.id}">تعديل</button><button class="btn" data-x="1">إغلاق</button></div></div>`,'pdm')}
function form(kind,id){
const c=CFG[kind],o=S[kind].find(x=>x.id===id)||{};
const fs=c.f.map(f=>{const[k,l,t]=f,v=t==='vst'?(((o.vis||[]).slice(-1)[0]||{}).v||''):(o[k]||'');let i;
if(kind==='doctors'&&k==='notes')return id?`<label>ملاحظات</label><button type="button" class="btn" style="width:100%" data-notes="${id}">📝 الملاحظات (${nlog(o).length})</button><div class="mu" style="margin:-6px 0 12px;font-size:11.5px">كل ملاحظة بتاريخها — تعدّلها أو تشيلها من هناك</div>`:'';
if(t==='area')i=`<textarea name="${k}">${E(v)}</textarea>`;
else if(t==='sel')i=`<select name="${k}">${AREAS.map(a=>`<option ${a===(v||af)?'selected':''}>${a}</option>`).join('')}</select>`;
else if(t==='spec'){const cur=String(v||'').trim();
 i=`<input type="hidden" name="${k}" id="specval" value="${E(cur)}"><button type="button" class="pick" data-specpick="1"><span id="spectxt">${cur?E(cur):'بدون تخصص'}</span><span class="pc">▾</span></button>`}
else if(t==='cls')i=`<select name="${k}">${['','A','B','C'].map(a=>`<option ${a===v?'selected':''}>${a}</option>`).join('')}</select>`;
else if(t==='vst')i=`<select name="${k}">${[['','غير محدد'],['met','اتقابل'],['absent','غايب'],['closed','قافل']].map(x=>`<option value="${x[0]}" ${x[0]===v?'selected':''}>${x[1]}</option>`).join('')}</select>`;
else if(t==='ap'){const ap=o.ap||{},ds=ap.days||[];i=`<div class="dps">${DAYS.map(x=>`<button type="button" class="dp${ds.indexOf(x[0])>=0?' on':''}" data-dp="${x[0]}">${x[1]}</button>`).join('')}</div><input type="hidden" name="ap" value="${ds.join(',')}"><div class="tr2"><div><label>من الساعة</label><input type="time" name="apf" value="${E(ap.from||'')}"></div><div><label>لحد الساعة</label><input type="time" name="apt" value="${E(ap.to||'')}"></div></div>`}
else if(t==='loc')i=`<input name="${k}" value="${E(v)}" placeholder="الصق رابط خرائط جوجل"><button type="button" class="btn" data-gps="1" style="margin:-4px 0 10px">📍 استخدم موقعي الحالي</button>`;
else i=`<input name="${k}" type="${t==='num'?'number':t==='tel'?'tel':t==='date'?'date':t==='url'?'url':'text'}" value="${E(v)}">`;
return`<label>${l}</label>${i}`}).join('');
modal(`<div class="frmhd"><h2>${id?'تعديل':'إضافة'} ${c.one}</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><form id="fm" onsubmit="return false"><div class="frmb">${fs}</div><div class="frmf"><button type="button" class="btn p" data-save="${kind}|${id||''}">حفظ</button>${id?`<button type="button" class="btn d" data-askdel="${kind}|${id}">حذف</button>`:''}<button type="button" class="btn" data-x="1">إلغاء</button></div></form>`,'frm');
}
function saveForm(kind,id){
const c=CFG[kind],fm=$('fm'),d={};
c.f.forEach(f=>{const el=fm.elements[f[0]];if(!el)return;d[f[0]]=(el.value||'').trim()});
if(kind==='doctors'&&d.spec)addSpec(d.spec);
const key=c.f[0][0];
if(!d[key]){toast('اكتب '+c.f[0][1]+' الأول');return}
const vst=d.vst;delete d.vst;const aps=d.ap,apf=(fm.elements['apf']||{}).value||'',apt=(fm.elements['apt']||{}).value||'';delete d.ap;delete d.apf;delete d.apt;let rec;
if(id){rec=S[kind].find(x=>x.id===id);Object.assign(rec,d)}
else{rec=Object.assign({id:uid()},kind==='doctors'?{vis:[]}:{log:[]},d);S[kind].unshift(rec)}
rec.ue=rec.ue||{};c.f.forEach(f=>{const nm=f[0];if(nm!=='ap'&&nm!=='vst')rec.ue[nm]=1});if(vst!==undefined)rec.ue.vis=1;
if(kind==='doctors'){const dd=String(aps||'').split(',').filter(x=>x!=='').map(Number).filter(x=>!isNaN(x));
rec.ap=(dd.length||apf||apt)?{days:dd,from:apf||'',to:apt||''}:null;
if(vst!==undefined){rec.vis=rec.vis||[];if(rec.vis.length)rec.vis[rec.vis.length-1].v=vst;else if(vst&&rec.last)rec.vis.push({d:rec.last,n:'',v:vst})}}
save();closeM();draw();if(!id)boom();toast('تم الحفظ ✅');
}
function docNotes(id){const o=S.doctors.find(x=>x.id===id);if(!o)return;
const L=nlog(o).slice(),used={},rows=[];
(o.vis||[]).slice().sort((a,b)=>String(b.d).localeCompare(String(a.d))).forEach(v=>{
 const txt=String(v.n||'').trim();let m=null;
 if(txt)m=L.find(n=>!used[n.id]&&String(n.n||'').trim()===txt&&String(n.t||'')===String(v.d||''));
 if(m)used[m.id]=1;
 rows.push({d:String(v.d||''),ts:m?(+m.ts||0):0,txt:txt,nid:m?m.id:null,st:v.v||''})});
L.forEach(n=>{if(used[n.id])return;const txt=String(n.n||'').trim();if(!txt)return;rows.push({d:String(n.t||''),ts:+n.ts||0,txt:txt,nid:n.id,st:''})});
rows.sort((a,b)=>b.d.localeCompare(a.d)||b.ts-a.ts);
const cnt={};rows.forEach(r=>{if(r.d)cnt[r.d]=(cnt[r.d]||0)+1});
const body=rows.map(r=>`<div class="card nrow" style="padding:10px;margin-bottom:8px"><div class="row"><span class="nd">${r.d?E(fmtNote(r.d,r.ts,cnt[r.d]>1)):'بدون تاريخ'}</span>${r.st?`<span class="vchip ${r.st}">${VST[r.st]}</span>`:''}<span class="sp"></span>${r.nid?`<button class="btn sm" data-ned="${o.id}|${r.nid}">تعديل</button><button class="btn sm d" data-ndel="${o.id}|${r.nid}">✕</button>`:''}</div>${r.txt?`<div class="pre" style="margin:4px 0 0">${E(r.txt)}</div>`:''}</div>`).join('');
modal(`<div class="frmhd"><h2>📝 ${E(o.name)}</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><div class="frmb"><div class="mu" style="margin:0 0 10px">الزيارات والملاحظات — كلها بتاريخها</div><button class="btn p" data-nadd="${o.id}" style="width:100%;margin-bottom:12px">➕ أضف ملاحظة</button>${body||'<div class="mu" style="padding:6px 2px 14px">مفيش زيارات أو ملاحظات لسه</div>'}</div><div class="frmf"><button class="btn" data-x="1">إغلاق</button></div>`,'frm')}
function noteEd(id,nid){const o=S.doctors.find(x=>x.id===id);if(!o)return;
const n=nid?nlog(o).find(x=>x.id===nid):null;
modal(`<div class="frmhd"><h2>${nid?'تعديل ملاحظة':'ملاحظة جديدة'}</h2><div class="sp"></div><button class="frmx" data-x="1" aria-label="إغلاق" title="إغلاق">✕</button></div><form id="nf" onsubmit="return false"><div class="frmb"><div class="mu" style="margin:0 0 10px">${E(o.name)}</div><label>الملاحظة</label><textarea id="nn" style="min-height:130px" placeholder="اكتب الملاحظة...">${E(n?n.n:'')}</textarea>${n?(n.t?`<div class="mu">تاريخها: ${E(fmtNote(n.t,n.ts,false))}</div>`:'<div class="mu">الملاحظة دي بدون تاريخ</div>'):'<div class="mu">التاريخ هيتسجل لوحده</div>'}</div><div class="frmf"><button type="button" class="btn p" data-nsave="${id}|${nid||''}">حفظ</button><button type="button" class="btn" data-x="1">إلغاء</button></div></form>`,'frm');
setTimeout(()=>{const t=$('nn');if(t){t.focus();try{t.setSelectionRange(t.value.length,t.value.length)}catch(e){}}},260)}
function ph(id){
const p=S.pharmacies.find(x=>x.id===id);if(!p)return;const s=stats(p);
const opts=S.products.map(x=>`<option>${E(x.name)}</option>`).join('');
modal(`<h2>📦 ${E(p.name)}</h2><div class="row"><span class="chip">استلموا ${s.g}</span><span class="chip">اتصرف ${s.s}</span><span class="chip r">متبقي ${s.l}</span></div>
<h2>تسجيل حركة</h2>
<select id="lt"><option value="given">تسليم عبوات للصيدلية</option><option value="sold">تصريف / مبيعات</option></select>
${S.products.length?`<select id="lp">${opts}</select>`:'<input id="lp" placeholder="اسم المنتج">'}
<input id="lq" type="number" min="1" placeholder="عدد العبوات" inputmode="numeric">
<button class="btn p" data-addlog="${id}">إضافة</button>
<h2>السجل</h2>${(p.log||[]).length?[...p.log].reverse().map(l=>`<div class="card" style="padding:10px"><div class="row"><span class="chip ${l.type==='given'?'w':''}">${l.type==='given'?'تسليم':'تصريف'}</span><b class="sp">${E(l.prod)} × ${E(l.qty)}</b><span class="mu">${E(l.date)}</span><button class="btn d" data-dl="${id}|${l.id}">✕</button></div></div>`).join(''):'<div class="mu">مفيش حركات لسه</div>'}
<div class="row" style="margin-top:12px"><button class="btn sp" data-x="1">إغلاق</button></div>`);
}
function bk(){
modal(`<h2>🗂️ نسخة احتياطية</h2><div class="mu" style="font-size:11.5px;opacity:.75">الإصدار <bdi dir="ltr">${AVMETA}</bdi></div><div class="mu">انسخ النص ده واحفظه في مكان آمن (ملاحظات أو واتساب). للاسترجاع الصقه هنا واضغط استرجاع.</div><textarea id="bt" style="min-height:160px;direction:ltr">${E(JSON.stringify(S))}</textarea><div class="row"><button class="btn p" data-bc="1">📋 نسخ</button><button class="btn d" data-br="1">استرجاع من النص</button><button class="btn" data-x="1">إغلاق</button></div>`);
}
document.addEventListener('click',e=>{
const t=e.target.closest('button,[data-close]');if(!t)return;if(e.detail>1)return;const d=t.dataset;
if(d.close&&e.target===t&&t.classList.contains('ov'))return closeM();
if(d.x)return closeM();
if(d.vapd!==undefined){t.classList.toggle('on');return}
if(d.tab)return go(d.tab);
if(d.tgl!==undefined)return applyTheme(curTheme()==='dark'?'light':'dark',true);
if(d.af!==undefined){af=d.af;t.parentNode.querySelectorAll('[data-af]').forEach(b=>b.classList.toggle('on',b===t));if(sf&&specsIn(af).map(x=>x===''?'#none':x).indexOf(sf)<0)sf='';const sr=$('specrow');if(sr)sr.outerHTML=specRow();list(1);return}
if(d.sf!==undefined){sf=d.sf;t.parentNode.querySelectorAll('[data-sf]').forEach(b=>b.classList.toggle('on',b===t));list(1);return}
if(d.add)return addMenu();
if(d.pickopen)return pickDoc();
if(d.tplan)return go('plan');
if(d.pwk!==undefined){pwk=dAdd(planWeek(),(+d.pwk)*7);drawPlan();return}
if(d.pwnow){pwk=wkStart(today());drawPlan();return}
if(d.wpdf){exportWeekPdf(planWeek());return}
if(d.wsend){sendWeek(planWeek());return}
if(d.wcopy){planCopyPrev();return}
if(d.wclear){planClear();return}
if(d.wclear2){const P=planObj();wkDays(planWeek()).forEach(x=>{delete P[x]});save();closeM();drawPlan();toast('خطة الأسبوع اتشالت');return}
if(d.padd){const dd=d.padd;if(!(pGet(dd)||{}).a){toast('اختار المنطقة الأول');return}planPick(dd);return}
if(d.paddd){const[dd,id]=String(d.paddd).split('|'),pr=pEnsure(dd),i=pr.d.indexOf(id);if(i>=0)pr.d.splice(i,1);else pr.d.push(id);pTidy(dd);save();ppList(dd);drawPlan();return}
if(d.prm){const[dd,i]=String(d.prm).split('|'),pr=pEnsure(dd);pr.d.splice(+i,1);pTidy(dd);save();drawPlan();return}
if(d.pup||d.pdn){const key=d.pup||d.pdn,[dd,i]=String(key).split('|'),pr=pEnsure(dd),j=+i,k=d.pup?j-1:j+1;if(k>=0&&k<pr.d.length){const t=pr.d[j];pr.d[j]=pr.d[k];pr.d[k]=t;save();drawPlan()}return}
if(d.pmv){const[dd,i]=String(d.pmv).split('|');planMove(dd,+i);return}
if(d.pmvt){const[dd,i,tx]=String(d.pmvt).split('|'),src=pEnsure(dd),id=src.d[+i];if(id){src.d.splice(+i,1);const dst=pEnsure(tx);if(dst.d.indexOf(id)<0)dst.d.push(id);pTidy(dd);save()}closeM();drawPlan();toast('اتنقل');return}
if(d.tpdf){exportPdf(curDay());return}
if(d.tsend){sendDay(curDay());return}
if(d.dpcopy){const t=$('dpt');if(t){try{t.focus();t.select();document.execCommand('copy');toast('اتنسخ ✓')}catch(e){toast('حدد النص وانسخه بإيدك')}}return}
if(d.pick){const dv=curDay();if(addDay(dv,d.pick)){pickList();if(tab==='today')drawToday();toast(dv===today()?'اتضاف لزيارات اليوم ✓':'اتضاف لزيارات '+fmtD(dv))}return}
if(d.addtoday){if(addToday(d.addtoday)){t.classList.add('on','just');t.innerHTML=IC.chk;toast('اتضاف لزيارات اليوم ✓')}else toast('موجود في زيارات اليوم');return}
if(d.tgo)return go('today');
if(d.dday){setDay(d.dday);drawToday();return}
if(d.dcal)return calSheet();
if(d.calmv!==undefined){calShift(+d.calmv);calRender();return}
if(d.cald){setDay(d.cald);closeM();drawToday();toast('زيارات '+fmtD(d.cald));return}
if(d.caltoday){setDay(today());closeM();drawToday();return}
if(d.dtoday){setDay(today());drawToday();return}
if(d.tdel){const pz=String(d.tdel).split('|'),dv=pz[1]||curDay(),c=t.closest('.tcard'),fin=()=>{const D=daysObj();D[dv]=(D[dv]||[]).filter(x=>x!==pz[0]);save();draw();toast('اتشال من زيارات '+fmtD(dv))};
if(c&&!RM){c.style.setProperty('--h',c.offsetHeight+'px');c.classList.add('gone');setTimeout(fin,240)}else fin();return}
if(d.tclear){const dv=curDay();modal(`<h2>مسح زيارات ${dv===today()?'اليوم':fmtD(dv)}</h2><div class="mu">هتتشال ${dayIds(dv).length} دكتور من قايمة ${fmtD(dv)} بس. باقي الأيام وبيانات الدكاترة نفسها مش هتتأثر.</div><div class="row"><button class="btn d" data-tdoclear="${dv}">أيوه امسح</button><button class="btn" data-x="1">لأ</button></div>`);return}
if(d.tdoclear){const dv=d.tdoclear||curDay(),D=daysObj();D[dv]=[];save();closeM();draw();toast('قايمة '+fmtD(dv)+' اتفرغت');return}
if(d.tnewday){setDay(today());save();draw();toast('يوم جديد ✅');return}
if(d.dp!==undefined){const hid=document.querySelector('#fm [name=ap]');if(!hid)return;const cur=(hid.value||'').split(',').filter(x=>x!==''),v=String(d.dp),i=cur.indexOf(v);if(i>=0)cur.splice(i,1);else cur.push(v);hid.value=cur.join(',');const box=t.closest('.dps');if(box)box.querySelectorAll('[data-dp]').forEach(x=>x.classList.toggle('on',cur.indexOf(x.dataset.dp)>=0));return}
if(d.new)return form(d.new);
if(d.oc){const k=tab+':'+d.oc,c=t.closest('.ex');OP.has(k)?OP.delete(k):OP.add(k);if(c)c.classList.toggle('open',OP.has(k));return}
if(d.pd)return pdetail(d.pd);
if(d.pde)return form('products',d.pde);
if(d.edit)return form(tab,d.edit);
if(d.save){const[k,i]=d.save.split('|');return saveForm(k,i)}
if(d.askdel){const[k,i]=d.askdel.split('|');modal(`<h2>تأكيد الحذف</h2><div class="mu">هتتحذف نهائيًا. متأكد؟</div><div class="row"><button class="btn d" data-del="${k}|${i}">أيوه احذف</button><button class="btn" data-x="1">لأ</button></div>`);return}
if(d.del){const[k,i]=d.del.split('|');S[k]=S[k].filter(x=>x.id!==i);save();closeM();draw();toast('تم الحذف');return}
if(d.copy){const o=S.calls.find(x=>x.id===d.copy);try{navigator.clipboard.writeText(o.text).then(()=>toast('تم النسخ 📋'),()=>toast('النسخ غير متاح'))}catch(x){toast('النسخ غير متاح')}return}
if(d.ph)return ph(d.ph);
if(d.addlog){const p=S.pharmacies.find(x=>x.id===d.addlog),qn=+$('lq').value,pr=($('lp').value||'').trim();
if(!(qn>0)||!pr){toast('اكتب المنتج والعدد');return}
const s=stats(p);if($('lt').value==='sold'&&qn>s.l){toast('التصريف أكبر من المتبقي ('+s.l+')');return}
p.log=p.log||[];p.log.push({id:uid(),type:$('lt').value,prod:pr,qty:qn,date:today()});save();ph(p.id);draw();toast('تمت الإضافة ✅');return}
if(d.dl){const[pi,li]=d.dl.split('|'),p=S.pharmacies.find(x=>x.id===pi);p.log=p.log.filter(l=>l.id!==li);save();ph(pi);draw();return}
if(d.notes)return docNotes(d.notes);
if(d.nadd)return noteEd(d.nadd,'');
if(d.ned){const[a,b]=d.ned.split('|');return noteEd(a,b)}
if(d.nsave){const[a,b]=d.nsave.split('|'),o=S.doctors.find(x=>x.id===a),v=(($('nn')||{}).value||'').trim();
if(!o)return;if(!v){toast('اكتب الملاحظة الأول');return}
const L=nlog(o);
if(b){const n=L.find(x=>x.id===b);if(n){const old=String(n.n||'').trim();n.n=v;
 if(old&&old!==v){const mt=(o.vis||[]).filter(x=>String(x.d||'')===String(n.t||'')&&String(x.n||'').trim()===old);if(mt.length)mt[mt.length-1].n=v}}}
else L.push({id:uid(),t:today(),ts:Date.now(),n:v});
save();draw();docNotes(a);toast(b?'الملاحظة اتعدلت ✓':'الملاحظة اتضافت ✓');return}
if(d.ndel){const[a,b]=d.ndel.split('|');modal(`<h2>تأكيد الحذف</h2><div class="mu">الملاحظة هتتشال نهائيًا.</div><div class="row"><button class="btn d" data-ndely="${a}|${b}">أيوه احذف</button><button class="btn" data-x="1">لأ</button></div>`);return}
if(d.ndely){const[a,b]=d.ndely.split('|'),o=S.doctors.find(x=>x.id===a);if(o){const n=(o.nlog||[]).find(x=>x.id===b);
 if(n){const t=String(n.n||'').trim();(o.vis||[]).forEach(x=>{if(String(x.d||'')===String(n.t||'')&&String(x.n||'').trim()===t)x.n=''})}
 o.nlog=(o.nlog||[]).filter(x=>x.id!==b);save()}draw();docNotes(a);toast('الملاحظة اتشالت');return}
if(d.visit){openVisit(d.visit);return}
if(d.pvisit){const[id,dv2]=String(d.pvisit).split('|');addDay(dv2,id);save();drawToday();openVisit(id,dv2);return}
if(d.pdel){const[id,dv2]=String(d.pdel).split('|'),pp=pGet(dv2);if(pp){pp.d=(pp.d||[]).filter(x=>x!==id);pTidy(dv2);save()}drawToday();toast('اتشال من الخطة');return}
if(d.pday){setDay(d.pday);go('today');return}
if(d.pback){go(pFrom||'home');return}
function openVisit(vid,day){vDay=day||curDay();const o=S.doctors.find(x=>x.id===vid),n=ymd(new Date(Date.now()+14*864e5));
const recs=(o.vis||[]).filter(v=>v.d===vDay),curSt=(recs.length?((recs[recs.length-1]||{}).v||''):'');
modal(`<h2>زيارة ${E(o.name)}</h2><div class="mu" style="margin:-6px 0 10px">إيه اللي حصل في الزيارة؟</div><div class="vst3"><button class="vm${curSt==='met'?' on':''}" data-vs="${o.id}|met">اتقابل</button><button class="va${curSt==='absent'?' on':''}" data-vs="${o.id}|absent">غايب</button><button class="vc${curSt==='closed'?' on':''}" data-vs="${o.id}|closed">قافل</button></div><div class="mu" style="margin:-8px 0 12px;font-size:11.5px;opacity:.75">اضغط نفس النتيجة تاني لو عايز تشيلها</div>${geoBlock(o)}<div class="apv"><label>أيام الزيارة</label><div class="dps" id="vapd">${DAYS.map(x=>`<button type="button" class="dp${((((o.ap||{}).days)||[]).indexOf(x[0])>=0)?' on':''}" data-vapd="${x[0]}">${x[1]}</button>`).join('')}</div><div class="tr2"><div><label>من الساعة</label><input type="time" id="vapf" value="${E(((o.ap||{}).from)||'')}"></div><div><label>لحد الساعة</label><input type="time" id="vapt" value="${E(((o.ap||{}).to)||'')}"></div></div></div><label>ملاحظات الزيارة</label><textarea id="vn" placeholder="اتكلمنا عن إيه، عينات، اعتراضات..."></textarea><label>الزيارة الجاية</label><input id="vx" type="date" value="${n}"><button class="btn" data-x="1" style="width:100%;justify-content:center">إلغاء</button>`);return}
if(d.specpick){specPick();return}
if(d.spx){const o=$('spov');if(o)o.remove();return}
if(d.specset!==undefined){specSet(d.specset);return}
if(d.spnew){const b=$('spnb');if(b){b.style.display='block';const i=$('spn');if(i)setTimeout(()=>{try{i.focus()}catch(e){}},60)}return}
if(d.spadd){const i=$('spn'),v=((i&&i.value)||'').trim();if(!v){toast('اكتب اسم التخصص الأول');return}addSpec(v);specSet(v);toast('اتضاف التخصص ✓');return}
if(d.share){vSheet(d.share);return}
if(d.shnow){vShare(d.shnow);return}
if(d.shcopy){const o=S.doctors.find(x=>x.id===d.shcopy);if(o)vCopy(vMsg(o));return}
if(d.geo){geoGet(d.geo);return}
if(d.vs){const pz=d.vs.split('|'),o=S.doctors.find(x=>x.id===pz[0]),st=pz[1],vd=vDay||curDay(),nt=($('vn').value||'').trim();o.vis=o.vis||[];
const recs=o.vis.filter(v=>v.d===vd),lastR=recs.length?recs[recs.length-1]:null;
if(!nt&&lastR&&(lastR.v||'')===st){if(String(lastR.n||'').trim())lastR.v='';else o.vis=o.vis.filter(v=>v!==lastR);
o.ue=o.ue||{};o.ue.vis=1;o.last=(o.vis.map(v=>v.d).filter(Boolean).sort().pop())||'';save();closeM();draw();toast('اتشالت — النتيجة رجعت غير محددة');if(o.geo)vSheet(o.id);return}
o.vis.push({d:vd,n:nt,v:st});if(nt){const L=nlog(o);L.push({id:uid(),t:vd,ts:Date.now(),n:nt})}o.ue=o.ue||{};o.ue.vis=1;o.last=vd;o.next=$('vx').value;const apd=[...document.querySelectorAll('#vapd .dp.on')].map(b=>+b.dataset.vapd),apf=(($('vapf')||{}).value||''),apt=(($('vapt')||{}).value||'');if(apd.length||apf||apt){o.ap={days:apd,from:apf,to:apt};o.ue=o.ue||{};o.ue.ap=1}save();closeM();draw();boom();toast(st==='met'?'تم تسجيل زيارة ✅':st==='absent'?'تم تسجيل إنه كان غايب':'تم تسجيل إنه كان قافل');if(o.geo)vSheet(o.id);return}
if(d.hist){const o=S.doctors.find(x=>x.id===d.hist),vs=(o.vis||[]).slice().sort((a,b)=>String(a.d).localeCompare(String(b.d))).reverse();modal(`<h2>📜 ${E(o.name)}</h2>${vs.length?vs.map(v=>`<div class="card" style="padding:10px;margin-bottom:8px"><div class="row"><b class="sp">${E(fmtD(v.d))}</b>${v.v?`<span class="vchip ${v.v}">${VST[v.v]}</span>`:''}</div>${(v.n||'').trim()?`<div class="pre" style="margin-top:4px">${E(v.n)}</div>`:''}</div>`).join(''):'<div class="mu">مفيش زيارات مسجلة</div>'}<button class="btn" data-x="1">إغلاق</button>`);return}
if(d.gps){const i=document.querySelector('#fm [name=loc]');try{navigator.geolocation.getCurrentPosition(p=>{i.value='https://maps.google.com/?q='+p.coords.latitude.toFixed(6)+','+p.coords.longitude.toFixed(6);toast('تم التقاط الموقع 📍')},()=>toast('الموقع غير متاح، الصق رابط الخريطة'),{enableHighAccuracy:true,timeout:10000})}catch(x){toast('الموقع غير متاح، الصق رابط الخريطة')}return}
if(d.am)return am();
if(d.aa){const v=($('na').value||'').trim();if(!v)return;if(AREAS.includes(v)){toast('المنطقة موجودة بالفعل');return}AREAS.push(v);save();am();draw();toast('تمت إضافة المنطقة ✅');return}
if(d.da!==undefined){const a=AREAS[+d.da],n=[...S.pharmacies,...S.doctors].filter(o=>o.area===a).length;if(n){toast('فيها '+n+' سجل، غيّر منطقتهم الأول');return}AREAS.splice(+d.da,1);if(af===a)af='';save();am();draw();return}
if(d.tg){modal(`<h2>🎯 الهدف الشهري</h2><label>عدد الزيارات المستهدفة</label><input id="tv" type="number" value="${S.target}"><div class="row"><button class="btn p sp" data-ts="1">حفظ</button><button class="btn" data-x="1">إلغاء</button></div>`);return}
if(d.ts){S.target=Math.max(1,+$('tv').value||60);save();closeM();draw();return}
if(d.fs){const el=document.documentElement,on=document.fullscreenElement||document.webkitFullscreenElement;try{if(on){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{const f=el.requestFullscreen||el.webkitRequestFullscreen;if(!f)throw 0;const p=f.call(el);if(p&&p.catch)p.catch(()=>toast('المتصفح منع ملء الشاشة هنا، أضف التطبيق للشاشة الرئيسية'))}}catch(x){toast('جهازك مش بيدعم ملء الشاشة هنا، أضف التطبيق للشاشة الرئيسية')}return}
if(d.bk)return bk();
if(d.bc){const el=$('bt');el.select();S.lastBk=Date.now();save();try{navigator.clipboard.writeText(el.value).then(()=>toast('تم النسخ 📋'),()=>toast('حدد النص وانسخه يدويًا'))}catch(x){toast('حدد النص وانسخه يدويًا')}return}
if(d.br){try{const j=JSON.parse($('bt').value);if(!j||typeof j!=='object'||!Array.isArray(j.pharmacies))throw 0;S=Object.assign({calls:[],products:[],pharmacies:[],doctors:[]},j);initAreas();closeM();draw();toast('تم الاسترجاع ✅')}catch(x){toast('النص غير صالح')}return}
});
function initAreas(){const MG='قرى الحامول وبلطيم';if(!Array.isArray(S.areas)||!S.areas.length){S.areas=['الحامول','بلطيم','بيلا','كفر الشيخ (المركز)','مسير',MG];S.mg=1}if(!S.mg){S.areas=S.areas.filter(a=>a!=='قرى الحامول'&&a!=='قرى بلطيم');S.areas.push(MG);S.mg=1}['pharmacies','doctors'].forEach(k=>S[k].forEach(o=>{if(o.area==='قرى الحامول'||o.area==='قرى بلطيم')o.area=MG}));AREAS=S.areas;
if(!Array.isArray(S.specs))S.specs=[];
S.doctors.forEach(d=>{const sp=String(d.spec||'').trim();if(sp&&S.specs.indexOf(sp)<0)S.specs.push(sp)});
S.specs.sort((a,b)=>a.localeCompare(b,'ar'));
if(!S.target)S.target=60;migrateDays();migrateFb();S.dday=today();save();$('sub').textContent=(new Date().getHours()<12?'صباح الخير ☀️':'مساء الخير 🌙')+' · '+new Date().toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}
applyTheme(document.documentElement.dataset.theme||'dark',false);
$('htools').innerHTML=iconBtns('ib')+'<button class="ib fs" data-fs="1" aria-label="ملء الشاشة" title="ملء الشاشة">'+IC.fs+'</button>';
try{mergeSeed()}catch(e){}try{seedVisTop()}catch(e){}initAreas();try{clearSeedVisits()}catch(e){}
let __td=today();setInterval(()=>{const n=today();if(n===__td)return;const wasToday=curDay()===__td;__td=n;if(wasToday){S.dday=n;save()}if(tab==='today')drawToday();else if(tab==='plan')drawPlan();},60000);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().then(p=>{window.PERSIST=p})}catch(x){}nav();draw(1);
(function(){const cv=$('fx');if(!cv||!cv.getContext)return;const hd=cv.parentNode,cx=cv.getContext('2d');
let W=0,H=0,P=[],pl=[],pt={x:0,y:0,on:0},run=0,raf=0,vis=0,col='94,234,212';
const mkp=()=>{const c=Math.random()<.2;return{x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.38,vy:(Math.random()-.5)*.38,r:c?4.5:1.2+Math.random()*1.7,c,a:.4+Math.random()*.5,ph:Math.random()*6.28}};
function size(){const r=hd.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(window.devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);cx.setTransform(d,0,0,d,0,0);const n=Math.round(Math.min(52,Math.max(22,W*H/8500)));while(P.length<n)P.push(mkp());P.length=n;if(!run)paint(0)}
function step(){for(const p of P){p.x+=p.vx;p.y+=p.vy;if(p.x<-10)p.x=W+10;else if(p.x>W+10)p.x=-10;if(p.y<-10)p.y=H+10;else if(p.y>H+10)p.y=-10;
if(pt.on){const dx=p.x-pt.x,dy=p.y-pt.y,d=dx*dx+dy*dy;if(d<16900&&d>1){const s=Math.sqrt(d),f=(1-s/130)*2.4;p.x+=dx/s*f;p.y+=dy/s*f}}}
pl.forEach(o=>o.r+=3);pl=pl.filter(o=>o.r<150)}
function paint(t){cx.clearRect(0,0,W,H);cx.fillStyle=cx.strokeStyle='rgb('+col+')';cx.lineWidth=1;
for(let i=0;i<P.length;i++){const a=P[i];
for(let j=i+1;j<P.length;j++){const b=P[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;if(d<12100){cx.globalAlpha=(1-d/12100)*.3;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}
if(pt.on){const dx=a.x-pt.x,dy=a.y-pt.y,d=dx*dx+dy*dy;if(d<24000){cx.globalAlpha=(1-d/24000)*.65;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(pt.x,pt.y);cx.stroke()}}}
for(const p of P){cx.globalAlpha=p.a*(p.c?.6+.4*Math.sin(t/700+p.ph):1);
if(p.c){const s=p.r;cx.fillRect(p.x-s,p.y-s/3.2,s*2,s/1.6);cx.fillRect(p.x-s/3.2,p.y-s,s/1.6,s*2)}else{cx.beginPath();cx.arc(p.x,p.y,p.r,0,6.283);cx.fill()}}
cx.lineWidth=2;for(const o of pl){cx.globalAlpha=Math.max(0,.6*(1-o.r/150));cx.beginPath();cx.arc(o.x,o.y,o.r,0,6.283);cx.stroke()}cx.globalAlpha=1}
function frame(t){raf=0;if(!run)return;step();paint(t);raf=requestAnimationFrame(frame)}
function upd(){const v=vis&&!document.hidden&&!document.body.classList.contains('kb');if(v&&!run){run=1;if(RM)paint(0);else raf=requestAnimationFrame(frame)}else if(!v&&run){run=0;cancelAnimationFrame(raf);raf=0}}
const pos=e=>{const r=hd.getBoundingClientRect();pt.x=e.clientX-r.left;pt.y=e.clientY-r.top};
hd.addEventListener('pointermove',e=>{pos(e);pt.on=1},{passive:true});
hd.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;pos(e);pt.on=1;pl.push({x:pt.x,y:pt.y,r:6});if(pl.length>4)pl.shift()},{passive:true});
hd.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')setTimeout(()=>{pt.on=0},350)},{passive:true});
['pointerleave','pointercancel'].forEach(n=>hd.addEventListener(n,()=>{pt.on=0},{passive:true}));
if('IntersectionObserver' in window)new IntersectionObserver(en=>{vis=en[en.length-1].isIntersecting;upd()}).observe(hd);else{vis=1;upd()}
document.addEventListener('visibilitychange',upd);
if('ResizeObserver' in window)new ResizeObserver(size).observe(hd);else addEventListener('resize',size);
window.__fxTheme=()=>{col=curTheme()==='dark'?'94,234,212':'255,255,255';if(!run&&W)paint(0)};
window.__fxUpd=upd;
window.__fxTheme();size()})();
const VV=window.visualViewport;
let KBV=-1,VHV=-1,NBV=-1,kbTimer=0,__sy=0;
function kbApply(){
const v=VV,H=window.innerHeight;
let h=v?Math.round(v.height):H;const top=v?Math.round(v.offsetTop):0;
let k=Math.max(0,H-top-h);
if(k<130)k=0;
if(k&&h>H-k)h=H-k;
navB(k,H,v);
if(Math.abs(k-KBV)<=4&&Math.abs(h-VHV)<=4)return;
KBV=k;VHV=h;
const r=document.documentElement.style;
r.setProperty('--kb',k+'px');r.setProperty('--vvh',h+'px');
document.body.classList.toggle('kb',k>0);
if(window.__fxUpd)window.__fxUpd();
if(k)kbKeep();
}
function navB(k,H,v){
let b=0;
if(v&&!k){const tb=Math.round(H-v.offsetTop-v.height);if(tb>0&&tb<130)b=tb}
if(b===NBV)return;NBV=b;
document.documentElement.style.setProperty('--navb',b+'px');
}
function kbSoon(){clearTimeout(kbTimer);kbTimer=setTimeout(kbApply,110)}
if(VV){VV.addEventListener('resize',kbSoon);VV.addEventListener('scroll',kbSoon)}
addEventListener('resize',kbSoon);
addEventListener('orientationchange',()=>setTimeout(kbApply,260));
function scrollBox(el){let p=el.parentElement;while(p&&p!==document.body){const st=getComputedStyle(p);if(/(auto|scroll)/.test(st.overflowY)&&p.scrollHeight>p.clientHeight+2)return p;p=p.parentElement}return null}
function kbKeep(){
const a=document.activeElement;if(!a||!a.matches||!a.matches('input,textarea,select'))return;
const box=scrollBox(a);if(!box)return;
const rb=box.getBoundingClientRect(),ra=a.getBoundingClientRect(),pad=14;
if(ra.bottom>rb.bottom-pad)box.scrollTop+=Math.ceil(ra.bottom-rb.bottom+pad);
else if(ra.top<rb.top+pad)box.scrollTop-=Math.ceil(rb.top-ra.top+pad);
}
function bodyLock(){}
function bodyUnlock(){}
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('input,textarea,select')){[130,380,800].forEach(ms=>setTimeout(kbApply,ms))}});
document.addEventListener('focusout',()=>setTimeout(kbApply,80));
kbApply();
const scrEl=()=>document.getElementById('scr');
function navBadge(){const b=document.getElementById('nbdg');if(!b)return;let n=0;try{const td=today();dayIds(td).forEach(id=>{const d=S.doctors.find(x=>x.id===id);if(!d)return;const l=(d.vis||[]).slice(-1)[0]||{};if(!(l.d===td&&l.v))n++})}catch(e){}
const s=n>99?'99+':String(n);if(b.textContent!==s){b.textContent=s;if(n){b.classList.remove('pp');void b.offsetWidth;b.classList.add('pp')}}b.hidden=!n}
/* The app is a fixed shell sized to the *visible* viewport: the bar is its last flex row, so it can
   never drift behind a browser toolbar, the home indicator or the keyboard, on any browser. */
(function(){const r=document.documentElement.style,v=window.visualViewport;let H0=-1,T0=-1,N0=-1,raf=0;
function fit(){raf=0;
if(v&&v.scale<=1.02){const h=Math.round(v.height),t=Math.round(v.offsetTop);if(h>0&&(h!==H0||t!==T0)){H0=h;T0=t;r.setProperty('--ah',h+'px');r.setProperty('--at',t+'px')}}
const n=document.getElementById('nav');if(n&&n.offsetParent!==null){const nb=Math.round(document.body.getBoundingClientRect().bottom-n.getBoundingClientRect().top);if(nb>0&&nb!==N0){N0=nb;r.setProperty('--nb',nb+'px')}}}
const soon=()=>{if(!raf)raf=requestAnimationFrame(fit)};
if(v){v.addEventListener('resize',soon);v.addEventListener('scroll',soon)}
addEventListener('resize',soon);addEventListener('orientationchange',()=>setTimeout(soon,250));addEventListener('pageshow',soon);
document.addEventListener('focusin',()=>[120,400].forEach(ms=>setTimeout(soon,ms)));document.addEventListener('focusout',()=>setTimeout(soon,120));
if('ResizeObserver' in window){const n=document.getElementById('nav');if(n)new ResizeObserver(soon).observe(n)}
fit()})();
(function(){const s=scrEl();if(!s)return;let tk=0,last=-1;s.addEventListener('scroll',()=>{if(tk)return;tk=1;requestAnimationFrame(()=>{tk=0;const y=Math.max(0,Math.min(s.scrollTop,420));if(y===last)return;last=y;const el=tab==='home'?document.getElementById('hero'):document.querySelector('#phw .phero');if(el)el.style.setProperty('--sy',y)})},{passive:true})})();
(function(){const mw=$('mw');let md=null,sy=0,dy=0,on=0,ok=0;
mw.addEventListener('touchstart',e=>{md=null;const m=e.target.closest&&e.target.closest('.md');if(!m||e.target.closest('input,textarea,select'))return;const r=m.getBoundingClientRect(),y=e.touches[0].clientY;md=m;sy=y;dy=0;on=0;ok=(y-r.top)<70?2:1},{passive:true});
mw.addEventListener('touchmove',e=>{if(!md)return;const d=e.touches[0].clientY-sy;
if(!on){if(d<=8)return;const el=e.target.closest('.frmb')||md;if(ok===1&&el.scrollTop>0){md=null;return}on=1;md.style.transition='none'}
dy=Math.max(0,d);md.style.translate='0 '+dy+'px';md.parentNode.style.background='rgba(0,0,0,'+(.55*(1-Math.min(1,dy/520))).toFixed(3)+')';if(e.cancelable)e.preventDefault()},{passive:false});
const end=()=>{if(!md)return;const m=md;md=null;if(!on)return;on=0;
if(dy>110){m.style.transition='translate .2s ease-in';m.style.translate='0 100%';m.parentNode.style.background='rgba(0,0,0,0)';setTimeout(closeM,130)}
else{m.style.transition='translate .28s cubic-bezier(.22,1,.36,1)';m.style.translate='';m.parentNode.style.background='';setTimeout(()=>{m.style.transition=''},300)}};
mw.addEventListener('touchend',end,{passive:true});mw.addEventListener('touchcancel',end,{passive:true})})();
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.btn,.f,nav button,.fab,.exh');if(!b)return;const r=b.getBoundingClientRect(),s=document.createElement('span'),z=Math.max(r.width,r.height)*2;s.className='rip';s.style.cssText=`width:${z}px;height:${z}px;left:${e.clientX-r.left-z/2}px;top:${e.clientY-r.top-z/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),650);if(b.matches('nav button,.fab'))try{navigator.vibrate&&navigator.vibrate(8)}catch(x){}});
let tx=0,ty=0;document.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
document.addEventListener('touchend',e=>{if($('mw').innerHTML||e.target.closest('.chips,input,textarea,.md'))return;const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(dx)<80||Math.abs(dy)>50)return;const i=TABS.findIndex(x=>x[0]===tab),n=i+(dx>0?1:-1);if(n>=0&&n<TABS.length)go(TABS[n][0])},{passive:true});
/* iOS resumes an installed app instead of reloading it, so a stale cached build can stay on screen
   for days. Ask for the deployed version and reload once if this page is not it. */
const __AV=(document.querySelector('meta[name="app-version"]')||{}).content||APP_V||'';
const __fresh=()=>{if(!__AV)return;fetch('version.json?v='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
  if(!j||!j.v||j.v===__AV)return;
  try{if(sessionStorage.getItem('medref_fr_'+j.v))return;sessionStorage.setItem('medref_fr_'+j.v,'1')}catch(e){}
  location.reload();
}).catch(()=>{})};
addEventListener('pageshow',e=>{if(e.persisted)__fresh()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')__fresh()});
setTimeout(__fresh,1500);
if('serviceWorker' in navigator){
let __swHad=!!navigator.serviceWorker.controller,__swRl=false;
try{if(sessionStorage.getItem('medref_sw_rl')==='1')__swRl=true}catch(e){}
const swReload=()=>{if(!__swHad||__swRl)return;__swRl=true;try{sessionStorage.setItem('medref_sw_rl','1');setTimeout(()=>{try{sessionStorage.removeItem('medref_sw_rl')}catch(e){}},20000)}catch(e){}location.reload()};
navigator.serviceWorker.addEventListener('controllerchange',swReload);
navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='sw-activated')swReload()});
const swUpd=()=>{try{navigator.serviceWorker.getRegistration().then(r=>{if(r)r.update().catch(()=>{})}).catch(()=>{})}catch(e){}};
window.addEventListener('load',()=>{navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>setTimeout(swUpd,600)).catch(()=>{})});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')swUpd()});
addEventListener('pageshow',()=>swUpd());
}
