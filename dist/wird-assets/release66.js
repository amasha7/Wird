/* V66: recitation guidance. Display only: it reads the word states app.js already sets from the Quran Lab engine and adds no scoring of its own. */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const dock=$('#readerDock');if(!dock)return;
const STATES='.mushaf-word.type-word:is(.unheard-word,.followed,.approximate,.needs-review,.skipped-word)';
const bar=document.createElement('div');bar.className='v66-progress';bar.hidden=true;bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');
bar.innerHTML='<span class="v66-track"><i></i></span><small></small>';
const anchor=$('.dock-heading',dock);(anchor||dock.firstChild)?.after?.(bar);
let lastDone=-1,lastKey='',hintSeen=false;
function num(n){const lang=document.documentElement.lang||'ar';try{return new Intl.NumberFormat(lang==='ar'?'ar-EG':lang).format(n)}catch{return String(n)}}
const ord=k=>{const[a,b]=String(k).split(':').map(Number);return a*1000+b};
function inRange(){let r=null;try{r=window.Wird?.dockState?.().range}catch{}if(!r?.start||!r?.end)return()=>true;const a=ord(r.start),b=ord(r.end);return w=>{const o=ord(w.dataset.key);return o>=a&&o<=b}}
function sync(){const reciting=dock.dataset.mode==='recite';const words=reciting?$$(STATES).filter(inRange()):[];
 const next=words.find(w=>w.classList.contains('unheard-word'));
 $$('.v66-next').forEach(w=>{if(w!==next)w.classList.remove('v66-next')});if(next&&!next.classList.contains('v66-next'))next.classList.add('v66-next');
 if(!words.length){if(!bar.hidden)bar.hidden=true;lastDone=-1;return}
 const verses=new Map();for(const w of words){const k=w.dataset.key;if(!verses.has(k))verses.set(k,true);if(w.classList.contains('unheard-word'))verses.set(k,false)}
 const total=verses.size,done=[...verses.values()].filter(Boolean).length,key=[...verses.keys()].join('|');
 if(bar.hidden)bar.hidden=false;$('i',bar).style.width=(total?done/total*100:0)+'%';
 const label=t('الآيات المكتملة: {done} من {total}').replace('{done}',num(done)).replace('{total}',num(total)),sm=$('small',bar);if(sm.textContent!==label)sm.textContent=label;
 bar.setAttribute('aria-valuemax',String(total));bar.setAttribute('aria-valuenow',String(done));
 if(key===lastKey&&done>lastDone&&lastDone>=0&&navigator.vibrate){try{navigator.vibrate(done===total?[30,60,30]:25)}catch{}}
 lastKey=key;lastDone=done}
/* The scoring reminder is useful at first; after three sessions it is hidden while it shows only that reminder. */
const HINT='المساعدة تقلل الدرجة · التخطي لا يُحسب صحيحا';let seen=0;try{seen=Number(localStorage.getItem('wird-v66-hint')||0)}catch{}
function syncHint(){const f=$('#dockFeedback');if(!f)return;const isHint=[HINT,t(HINT)].includes(f.textContent.trim());
 if(dock.dataset.mode==='recite'&&isHint&&!hintSeen){hintSeen=true;seen++;try{localStorage.setItem('wird-v66-hint',String(seen))}catch{}}
 if(dock.dataset.mode!=='recite')hintSeen=false;
 const hide=isHint&&seen>3;if(f.classList.contains('v66-hide')!==hide)f.classList.toggle('v66-hide',hide)}
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;sync();syncHint()})}
new MutationObserver(schedule).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class','data-mode'],childList:true,characterData:true});
schedule();
/* A small celebration the first time today's wird is complete. */
const count=$('#wirdPlanCount');let wasDone=null;
function syncDone(){const m=(count?.textContent||'').match(/(\d+)\s*\/\s*(\d+)/),done=!!m&&Number(m[1])>=Number(m[2])&&Number(m[2])>0;
 const today=new Date().toISOString().slice(0,10);let last='';try{last=localStorage.getItem('wird-v66-celebrated')||''}catch{}
 if(wasDone===false&&done&&last!==today){try{localStorage.setItem('wird-v66-celebrated',today)}catch{}
  const toast=$('#toast');if(toast){toast.textContent=t('أتممت ورد اليوم، تقبّل الله منك 🌿');toast.classList.add('visible');setTimeout(()=>toast.classList.remove('visible'),4200)}
  try{navigator.vibrate?.([40,80,40,80,60])}catch{}}
 wasDone=done}
if(count){new MutationObserver(syncDone).observe(count,{childList:true,characterData:true,subtree:true});syncDone()}
})();
/* V66: from the result straight back to the places to review: each place can be recited again on its own, or all of them in one range. */
(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const CR=window.WirdCompactReport;if(!CR||CR.v66)return;const rows=CR.rows;
CR.rows=(items,opts={})=>{const wrap=rows(items,opts),label=opts.label||(k=>k),seen=new Map();for(const it of items){const k=(it.issue||it).key;if(k&&!seen.has(label(k)))seen.set(label(k),k)}
 for(const h of wrap.querySelectorAll('.compact-review-location')){const k=seen.get(h.textContent);if(k)h.dataset.key=k}return wrap};CR.v66=true;
const body=$('#recitationReportBody');if(!body)return;
const order=k=>{const[s,a]=k.split(':').map(Number);return s*1000+a};
function sync(){const heads=$$('.compact-review-location[data-key]',body);
 for(const h of heads){if($('.v66-again',h))continue;const b=document.createElement('button');b.type='button';b.className='v66-again';b.textContent=t('أعد تسميعها');b.onclick=()=>window.Wird?.startReviewAyah?.(h.dataset.key);h.append(b)}
 const keys=[...new Set(heads.map(h=>h.dataset.key))].sort((a,b)=>order(a)-order(b));let all=$('.v66-review-all',body);
 if(keys.length<2){if(all)all.hidden=true;return}
 if(!all){all=document.createElement('button');all.type='button';all.className='button v66-review-all';$('.compact-review-list',body)?.after(all)}
 if(all.hidden)all.hidden=false;const label=t('سمّع مواضع المراجعة فقط');if(all.textContent!==label)all.textContent=label;all.onclick=()=>window.Wird?.startRecitationRange?.(keys[0],keys.at(-1))}
new MutationObserver(()=>sync()).observe(body,{childList:true,subtree:true});sync();
})();

/* V66: keep the last Mushaf lines readable: reserve the part of the page the floating dock covers. */
(()=>{const dock=document.querySelector('#readerDock'),content=document.querySelector('#mushafContent');if(!dock||!content)return;
let last=-1;function fit(){if(document.querySelector('.app.v68-immersive'))return;const d=dock.getBoundingClientRect(),c=content.getBoundingClientRect(),shown=d.height>0&&getComputedStyle(dock).display!=='none'&&getComputedStyle(dock).visibility!=='hidden';
 const clear=shown&&c.height>0?Math.max(0,Math.round(c.bottom-d.top)):0;if(clear!==last){last=clear;content.style.setProperty('--v66-dock-clear',clear+'px')}}
const ro=new ResizeObserver(fit);ro.observe(dock);ro.observe(content);addEventListener('resize',fit);
new MutationObserver(fit).observe(document.querySelector('.app')||document.body,{attributes:true,attributeFilter:['class','data-mode','hidden','data-idle']});
new MutationObserver(fit).observe(dock,{attributes:true});setTimeout(fit,500);fit()})();
