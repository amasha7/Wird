/* V70: hizb divisions and sajdas of recitation, from the verse data (hizbQuarter, sajda).
   Marks the verse where each quarter begins and each sajda verse, lists them at the top of the page,
   and tells the reader once when a page with one of them opens. The Quran text itself is untouched. */
(()=>{const D=window.QURAN_DATA,paper=document.querySelector('#paper'),content=document.querySelector('#mushafContent');if(!D?.surahs||!paper||!content)return;
const t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const num=n=>{const lang=document.documentElement.lang||'ar';try{return new Intl.NumberFormat(lang==='ar'?'ar-EG':lang).format(n)}catch{return String(n)}};
const fill=(key,n)=>t(key).replace('{n}',num(n));

/* Where each quarter begins, and which verses carry a sajda. */
const quarters=new Map(),sajdas=new Map();let prev=0;
D.surahs.forEach((s,i)=>s.ayahs.forEach(a=>{const key=(i+1)+':'+a.numberInSurah;if(a.hizbQuarter!==prev){quarters.set(key,a.hizbQuarter);prev=a.hizbQuarter}if(a.sajda)sajdas.set(key,a.sajda)}));
function quarterLabel(q){const h=Math.ceil(q/4),r=(q-1)%4;
 if(r===0)return (q-1)%8===0?fill('بداية الجزء {n}',(q-1)/8+1)+' · '+fill('الحزب {n}',h):fill('بداية الحزب {n}',h);
 return fill(['','ربع الحزب {n}','نصف الحزب {n}','ثلاثة أرباع الحزب {n}'][r],h)}
const ayahLabel=key=>{const[s,a]=key.split(':').map(Number);const name=D.chapters?.[s-1]?.name_arabic||'';return (name&&document.documentElement.lang==='ar'?name+' · ':'')+fill('الآية {n}',a)};

function eventsFor(page){const p=D.pages?.[page-1];if(!p)return[];const keys=[...new Set(p.lines.flatMap(l=>l.words).filter(w=>w.verse_key).map(w=>w.verse_key))];const out=[];
 for(const k of keys){if(quarters.has(k))out.push({kind:'quarter',key:k,mark:'۞',text:quarterLabel(quarters.get(k))});if(sajdas.has(k))out.push({kind:'sajda',key:k,mark:'۩',text:t('سجدة تلاوة')})}return out}

/* Drawn rather than typed: the interface fonts have no glyph for the hizb star or the sajda sign. */
const ICONS={quarter:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="5.5" y="5.5" width="13" height="13"/><rect x="5.5" y="5.5" width="13" height="13" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="2.6"/></svg>',
 sajda:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M6 20V11a6 6 0 0 1 12 0v9"/><path d="M4 20h16"/><path d="M12 3v2"/></svg>'};
/* The row at the top of the page. */
const row=document.createElement('div');row.className='v70-marks';row.hidden=true;
(paper.querySelector('.paper-meta')||paper.firstChild)?.after?.(row);
function focusAyah(key){const w=content.querySelector('.mushaf-word[data-key="'+key+'"]');if(!w)return;w.scrollIntoView({block:'center',behavior:'smooth'});
 const all=content.querySelectorAll('.mushaf-word[data-key="'+key+'"]');all.forEach(x=>x.classList.add('v70-flash'));setTimeout(()=>all.forEach(x=>x.classList.remove('v70-flash')),1600)}

let shownPage=null,lastSig='';
function sync(){const s=window.Wird?.readerState?.();if(!s||!s.page)return;const events=eventsFor(s.page),sig=s.page+'|'+(document.documentElement.lang||'')+'|'+s.layout+'|'+content.childElementCount;
 if(sig===lastSig&&shownPage===s.page)return;lastSig=sig;
 row.replaceChildren(...events.map(e=>{const b=document.createElement('button');b.type='button';b.className='v70-chip v70-chip-'+e.kind;const m=document.createElement('b');m.setAttribute('aria-hidden','true');m.innerHTML=ICONS[e.kind];const span=document.createElement('span');span.textContent=e.text+' · '+ayahLabel(e.key);b.append(m,span);b.onclick=()=>focusAyah(e.key);return b}));
 row.hidden=!events.length;
 /* Tell the reader once each time they arrive on such a page. */
 const reading=['mushaf','listen','read'].includes(s.view);
 if(events.length&&shownPage!==s.page&&reading){const toast=document.querySelector('#toast');if(toast){toast.textContent=t('في هذه الصفحة')+': '+events.map(e=>e.text).join(' · ');toast.classList.add('visible');clearTimeout(sync.timer);sync.timer=setTimeout(()=>toast.classList.remove('visible'),4200)}}
 if(reading)shownPage=s.page}
let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;sync()})};
document.addEventListener('wird:page-ready',schedule);document.addEventListener('wird:navigate',schedule);document.addEventListener('wird:language-change',()=>{lastSig='';schedule()});
new MutationObserver(schedule).observe(content,{childList:true});
setTimeout(schedule,400);
})();
