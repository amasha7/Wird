/* V75: «ورد اليوم» on the home screen.
   - Spaced review: verses the learner stumbled on come back after 1, 3, 7, 14 and 30 days (logic in review-path.js).
   - The daily memorization method: new, recent and old portions; each is marked done by the learner. */
(()=>{'use strict';
const R=window.WirdReviewPath,D=window.QURAN_DATA,W=()=>window.Wird;if(!R||!D)return;
const t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const lang=()=>document.documentElement.lang||localStorage.getItem('wird-language-v1')||'ar';
const num=n=>{try{return new Intl.NumberFormat(lang().startsWith('ar')?'ar-EG':lang()).format(n)}catch(e){return String(n)}};
const SKEY='wird-spaced-v1',HKEY='wird-hifz-v1';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strip=s=>String(s||'').normalize('NFC').replace(/[ؐ-ًؚ-ٰٟۖ-ۭ]/g,'').replace(/^سورة\s+/,'').trim();
const surahName=n=>{const s=D.surahs[n-1];if(!s)return String(n);const ar=strip(s.name);if(lang().startsWith('ar'))return ar;const tr=t(ar);return tr&&tr!==ar?tr:(s.englishName||ar)};
const rangeText=r=>surahName(r.surah)+' '+(r.from===r.to?num(r.from):num(r.from)+'–'+num(r.to));
const rangesText=list=>{if(!list.length)return'';const shown=list.slice(0,2).map(rangeText).join(' · ');return list.length>2?shown+' …':shown};
const pagesText=p=>!p?.length?'':(p.length===1?t('صفحة {n}').replace('{n}',num(p[0])):t('صفحات {a}–{b}').replace('{a}',num(Math.min(...p))).replace('{b}',num(Math.max(...p))));
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const ICON={review:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',new:'<path d="M12 5v14M5 12h14"/>',recent:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/>',old:'<path d="M4 6h16M4 12h16M4 18h10"/>',check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',edit:'<path d="M4 20h4l10.5-10.5-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'};

/* ---------- state ---------- */
function spaced(){const s=R.spacedUpdate(read(SKEY)||{},W()?.getRecitationHistory?.()||[]);write(SKEY,s);return s}
const hifz=()=>{const h=read(HKEY);return h&&h.active?h:null};

/* ---------- home card ---------- */
function card(){let c=document.getElementById('v75Today');const home=document.getElementById('view-home');if(!home)return null;
 if(!c){c=document.createElement('section');c.id='v75Today';c.className='v75-today';c.setAttribute('aria-labelledby','v75TodayTitle');
  const anchor=home.querySelector('.sanctuary');if(anchor)anchor.after(c);else{const p=home.querySelector('#homePractice');if(p)p.before(c);else home.append(c)}
  c.addEventListener('click',onClick)}
 return c}
function render(){const c=card();if(!c)return;const today=R.dayKey(),due=R.spacedDue(spaced(),today),h=hifz();
 if(!due.length&&!h){c.hidden=true;c.innerHTML='';return}
 c.hidden=false;let html='<div class="v75-head"><h2 id="v75TodayTitle">'+esc(t('ورد اليوم'))+'</h2>'+(h?'<button type="button" class="v75-link" data-v75="edit">'+svg(ICON.edit)+'<span>'+esc(t('تعديل المنهج'))+'</span></button>':'')+'</div>';
 if(due.length){const ranges=R.groupRanges(due.map(d=>d.key));
  html+=row('review',ICON.review,t('مراجعة متباعدة'),t('{n} آيات تعثّرت فيها تعود اليوم').replace('{n}',num(due.length))+' · '+rangesText(ranges),
   '<button type="button" class="v75-go" data-v75="review">'+esc(t('سمّعها'))+'</button>',false)}
 if(h){const d=R.hifzToday(D,h,today);
  if(d.finished)html+=row('new',ICON.new,t('حفظ جديد'),t('أتممت حفظ ما اخترته. بارك الله فيك.'),'',true);
  else html+=row('new',ICON.new,t('حفظ جديد'),rangesText(d.new.ranges),
   '<button type="button" class="v75-go v75-soft" data-v75="learn">'+esc(t('احفظ مع القارئ'))+'</button><button type="button" class="v75-go" data-v75="recite-new">'+esc(t('سمّع'))+'</button>'+tick('new',d.new.done),d.new.done);
  if(d.recent.keys.length)html+=row('recent',ICON.recent,t('مراجعة القريب'),pagesText(d.recent.pages)+' · '+rangesText(d.recent.ranges),
   '<button type="button" class="v75-go" data-v75="recite-recent">'+esc(t('سمّع'))+'</button>'+tick('recent',d.recent.done),d.recent.done);
  if(d.old.keys.length)html+=row('old',ICON.old,t('مراجعة البعيد'),pagesText(d.old.pages)+' · '+t('الدورة {a} من {b}').replace('{a}',num(d.old.round)).replace('{b}',num(d.old.rounds)),
   '<button type="button" class="v75-go" data-v75="recite-old">'+esc(t('سمّع'))+'</button>'+tick('old',d.old.done),d.old.done);
  if(!d.recent.keys.length&&!d.old.keys.length&&!d.finished)html+='<p class="v75-note">'+esc(t('تظهر مراجعة القريب والبعيد بعد أن تحفظ أول مقدار.'))+'</p>'}
 if(c.innerHTML!==html)c.innerHTML=html}
const row=(id,icon,title,sub,actions,done)=>'<div class="v75-row'+(done?' v75-done':'')+'" data-part="'+id+'"><i class="v75-icon">'+svg(done?ICON.check:icon)+'</i><div class="v75-text"><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></div><div class="v75-actions">'+actions+'</div></div>';
const tick=(part,done)=>'<button type="button" class="v75-tick" data-v75="tick" data-part="'+part+'" aria-pressed="'+(done?'true':'false')+'" aria-label="'+esc(done?t('ألغِ علامة الإتمام'):t('علّمه تمّ'))+'" title="'+esc(done?t('ألغِ علامة الإتمام'):t('علّمه تمّ'))+'">'+svg(ICON.check)+'</button>';

function onClick(e){const b=e.target.closest('[data-v75]');if(!b)return;const a=b.dataset.v75,w=W();if(!w)return;const today=R.dayKey();
 if(a==='edit')return openSetup();
 if(a==='review'){const due=R.spacedDue(spaced(),today);const g=R.groupRanges(due.map(d=>d.key))[0];if(g)w.startRecitationRange(g.start,g.end);return}
 const h=hifz();if(!h)return;const d=R.hifzToday(D,h,today);
 const first=part=>d[part].ranges[0];
 if(a==='learn'){const g=first('new');if(g)w.startPlanRange('memorize',g.start,g.end);return}
 if(a.startsWith('recite-')){const g=first(a.slice(7));if(g){w.startRecitationRange(g.start,g.end);if(d[a.slice(7)].ranges.length>1)w.notify?.(t('بدأنا بأول جزء، والباقي في نفس البطاقة.'))}return}
 if(a==='tick'){const part=b.dataset.part,now=!d[part].done;write(HKEY,R.hifzMark(D,h,part,today,now));render();if(now)w.notify?.(t('بارك الله فيك. سُجّل الإتمام.'))}}

/* ---------- setup ---------- */
function openSetup(){let d=document.getElementById('v75Setup');const h=read(HKEY)||{};
 if(!d){d=document.createElement('dialog');d.id='v75Setup';d.className='small-dialog v74-dialog v75-setup';document.body.append(d);
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.v74-close'))d.close()})}
 const opt=(name,val,label,cur)=>'<label class="v75-chip"><input type="radio" name="'+name+'" value="'+val+'"'+(String(cur)===String(val)?' checked':'')+'><span>'+esc(label)+'</span></label>';
 const dir=h.dir||'backward',next=h.next&&h.next!=='end'?h.next:(dir==='backward'?'114:1':'1:1'),[ns,na]=next.split(':').map(Number);
 const surahs=D.surahs.map((s,i)=>'<option value="'+(i+1)+'"'+(i+1===ns?' selected':'')+'>'+num(i+1)+'. '+esc(surahName(i+1))+'</option>').join('');
 d.innerHTML='<div class="dialog-heading"><h2>'+esc(t('منهج الحفظ اليومي'))+'</h2><button type="button" class="icon-button close-dialog v74-close" aria-label="'+esc(t('إغلاق'))+'">'+svg('<path d="M6 6l12 12M18 6 6 18"/>')+'</button></div>'+
 '<form class="v74-body v75-form" method="dialog"><p class="v74-lead">'+esc(t('كل يوم ثلاثة أجزاء: حفظ جديد، ومراجعة ما حفظته قريبًا، ومراجعة دوّارة لما حفظته من قبل.'))+'</p>'+
 '<fieldset><legend>'+esc(t('اتجاه الحفظ'))+'</legend><div class="v75-chips">'+opt('dir','backward',t('من جزء عمّ صعودًا'),dir)+opt('dir','forward',t('من أول المصحف'),dir)+'</div></fieldset>'+
 '<fieldset><legend>'+esc(t('أول آية لم تحفظها بعد'))+'</legend><div class="v75-where"><select name="surah" aria-label="'+esc(t('السورة'))+'">'+surahs+'</select><input name="ayah" type="number" inputmode="numeric" min="1" value="'+na+'" aria-label="'+esc(t('الآية'))+'"></div><small class="v75-hint">'+esc(t('ما قبلها في اتجاه الحفظ يُعدّ محفوظًا ويدخل في المراجعة.'))+'</small></fieldset>'+
 '<fieldset><legend>'+esc(t('الحفظ الجديد كل يوم'))+'</legend><div class="v75-chips">'+opt('amount','3',t('٣ آيات'),h.newAmount||'3')+opt('amount','5',t('٥ آيات'),h.newAmount)+opt('amount','half',t('نصف صفحة'),h.newAmount)+opt('amount','page',t('صفحة'),h.newAmount)+'</div></fieldset>'+
 '<fieldset><legend>'+esc(t('القريب: آخر ما حفظته'))+'</legend><div class="v75-chips">'+[3,5,10,20].map(n=>opt('recent',n,t('{n} صفحات').replace('{n}',num(n)),h.recentPages??5)).join('')+'</div></fieldset>'+
 '<fieldset><legend>'+esc(t('البعيد كل يوم'))+'</legend><div class="v75-chips">'+[2,5,10,20].map(n=>opt('old',n,t('{n} صفحات').replace('{n}',num(n)),h.oldPages??5)).join('')+'</div></fieldset>'+
 '<div class="v75-buttons"><button type="submit" class="v75-save">'+esc(t('حفظ المنهج'))+'</button>'+(h.active?'<button type="button" class="v75-stop">'+esc(t('إيقاف المنهج'))+'</button>':'')+'</div></form>';
 const f=d.querySelector('form'),sel=f.surah,ay=f.ayah;
 const clamp=()=>{const max=D.surahs[Number(sel.value)-1]?.ayahs.length||1;ay.max=max;if(Number(ay.value)>max)ay.value=max;if(Number(ay.value)<1)ay.value=1};
 sel.onchange=()=>{ay.value=1;clamp()};clamp();
 f.addEventListener('change',e=>{if(e.target.name==='dir'&&!h.active){sel.value=e.target.value==='backward'?'114':'1';ay.value=1;clamp()}});
 f.onsubmit=e=>{e.preventDefault();clamp();const v=n=>f.querySelector('input[name="'+n+'"]:checked')?.value;
  const st={...h,active:true,dir:v('dir')||'backward',next:sel.value+':'+ay.value,newAmount:v('amount')||'3',recentPages:Number(v('recent')||5),oldPages:Number(v('old')||5)};
  if(st.dir!==h.dir||st.next!==h.next){st.oldCursor=0;st.today=null}
  write(HKEY,st);d.close();if(W()?.navigate)W().navigate('home');render();W()?.notify?.(t('بدأ منهج الحفظ. تجده في «ورد اليوم» على الرئيسية.'))};
 const stop=f.querySelector('.v75-stop');if(stop)stop.onclick=()=>{if(!confirm(t('إيقاف المنهج؟ يبقى تقدمك محفوظًا إن عدت إليه.')))return;write(HKEY,{...h,active:false});d.close();render()};
 for(const x of document.querySelectorAll('dialog[open]'))if(x!==d)x.close();d.showModal()}

/* ---------- keep fresh ---------- */
let queued=0;const soon=()=>{if(queued)return;queued=requestAnimationFrame(()=>{queued=0;try{render()}catch(e){console.warn(e)}})};
const app=document.querySelector('.app');if(app)new MutationObserver(()=>{if(app.dataset.screen==='home')soon()}).observe(app,{attributes:true,attributeFilter:['data-screen']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)soon()});
addEventListener('storage',e=>{if(e.key===HKEY||e.key===SKEY||e.key==='wird-v2')soon()});
setTimeout(soon,300);setTimeout(soon,1500);
window.WirdToday={render,openSetup}})();
