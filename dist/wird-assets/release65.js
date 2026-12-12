/* V65: home puts today's wird and «continue reading» first, goals offer one-tap templates, and «المزيد» is grouped.
   Everything here reuses the existing controls (it clicks the real buttons) so plan logic, progress and storage stay where they were. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const svg=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const ICON={calendar:'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18',guide:'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M9 7h6M9 11h6',quiz:'M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V14M12 18h.01M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0'};



/* ---------- Home: today's wird card ---------- */
const home=$('#view-home');
const card=document.createElement('section');card.id='homeTodayWird';card.className='home-today-wird';card.hidden=true;
card.innerHTML='<div class="today-wird-head"><span class="today-wird-icon">'+svg(ICON.calendar)+'</span><div><small>ورد اليوم</small><strong></strong><span class="today-wird-detail"></span></div></div><progress max="1" value="0"></progress><div class="today-wird-actions"><button type="button" class="button green today-wird-start">ابدأ ورد اليوم</button><button type="button" class="today-wird-all">كل الأوراد ←</button></div>';
if(home){const heading=$('.dashboard-heading',home);(heading||home.firstChild)?.after?.(card)}
function plans(){return $$('#wirdPlansList article.wird-plan')}
function syncHome(){if(!home)return;const list=plans();if(!list.length){card.hidden=true;return}
 const open=list.find(a=>{const b=$('.wird-actions .button.green',a);return b&&!b.disabled&&!a.classList.contains('done')})||list[0];
 const title=$('h3',open)?.textContent.trim()||'',detail=$('p',open)?.textContent.trim()||'',prog=$('progress',open);
 $('strong',card).textContent=title;$('.today-wird-detail',card).textContent=detail;
 const pr=$('progress',card);if(prog){pr.max=Number(prog.max)||1;pr.value=Number(prog.value)||0}
 const count=$('#wirdPlanCount')?.textContent.trim()||'',m=count.match(/(\d+)\s*\/\s*(\d+)/),done=m&&Number(m[1])>=Number(m[2])&&Number(m[2])>0;
 const start=$('.today-wird-start',card);start.textContent=t(done?'أتممت ورد اليوم ✓':'ابدأ ورد اليوم');start.classList.toggle('is-done',!!done);
 card.dataset.planIndex=String(list.indexOf(open));card.hidden=false}
card.addEventListener('click',e=>{if(e.target.closest('.today-wird-all'))return window.Wird?.navigate?.('goals');if(e.target.closest('.today-wird-start')){const a=plans()[Number(card.dataset.planIndex)||0],b=a&&$('.wird-actions .button.green',a);if(b)b.click();else window.Wird?.navigate?.('goals')}});

/* Empty statistics read as failure on a first visit: hide them until there is something to show. */
function syncStats(){const stats=$('#homeInsightsOpen'),week=$('#homeReviewWeek');
 if(stats){const vals=$$('strong',stats).map(s=>s.textContent.replace(/[٠۰]/g,'0').replace(/\s/g,''));stats.classList.toggle('v65-empty',vals.length>0&&vals.every(v=>/^0(\/0)?$/.test(v)))}
 if(week){const vals=$$('.home-review-bars small:first-child',week).map(s=>s.textContent.replace(/[٠۰]/g,'0').trim());week.classList.toggle('v65-empty',vals.length>0&&vals.every(v=>v==='0'))}}

/* ---------- Goals: one-tap templates and filters only when useful ---------- */
const form=$('#goalForm'),details=$('#newWirdForm');
const templates=[
 {label:'صفحة واحدة يوميًا',kind:'free',type:'read',amount:1,unit:'page'},
 {label:'جزء واحد يوميًا',kind:'free',type:'read',amount:1,unit:'juz'},
 {label:'ختمة في شهر',kind:'khatma',type:'read',days:30},
 {label:'حفظ آيتين يوميًا',kind:'free',type:'memorize',amount:2,unit:'ayah'}];
if(details&&form){const box=document.createElement('div');box.className='wird-templates';box.innerHTML='<p class="wird-templates-title">ابدأ بضغطة</p><div class="wird-template-grid"></div><p class="wird-templates-or">أو صمّم وردك</p>';
 const grid=$('.wird-template-grid',box);for(const tp of templates){const b=document.createElement('button');b.type='button';b.textContent=tp.label;b.onclick=()=>applyTemplate(tp);grid.append(b)}
 details.before(box);
 function fire(el,type){el.dispatchEvent(new Event(type,{bubbles:true}))}
 function applyTemplate(tp){details.open=true;$(`[data-kind="${tp.kind}"]`,form)?.click();$(`[data-new-type="${tp.type}"]`,form)?.click();
  if(tp.kind==='free'){const a=$('#planAmount'),u=$('#planUnit');if(a){a.value=String(tp.amount);fire(a,'input');fire(a,'change')}if(u){u.value=tp.unit;fire(u,'change')}}
  if(tp.kind==='khatma'){const preset=$(`[data-days="${tp.days}"]`,form);if(preset)preset.click();else{const d=$('#planKhatmaDays');d.value=String(tp.days);fire(d,'input')}}
  const submit=[...form.querySelectorAll('button[type=submit]')].find(b=>b.offsetParent!==null)||form.querySelector('button[type=submit]');
  if(form.requestSubmit)form.requestSubmit(submit||undefined);else submit?.click()}}
function syncGoals(){const n=plans().length,filter=$('.plan-filter');if(filter)filter.hidden=n<3;$('.wird-templates')?.classList.toggle('has-plans',n>0)}

/* ---------- «المزيد»: grouped, no duplicate of the bottom bar ---------- */
const menu=$('#menuDialog .app-menu');
if(menu&&!menu.dataset.v65){menu.dataset.v65='1';
 const pick=sel=>$(sel,menu)||$(sel,$('#menuDialog'));
 const lang=$$('button',menu).find(b=>!b.id&&!b.getAttribute('onclick')&&!b.dataset.menuView&&!b.classList.contains('profile-menu-button'));
 const guide=pick('#openTajweedGuide');if(guide){guide.className='';guide.innerHTML='<i class="v65-icon">'+svg(ICON.guide)+'</i><span>'+guide.textContent.trim()+'</span>'}
 if(lang&&!lang.querySelector('svg,i'))lang.insertAdjacentHTML('afterbegin','<i class="v65-icon">'+svg(ICON.globe)+'</i>');
 const tests=$$('#menuDialog button.button.outline.full').find(b=>!menu.contains(b));if(tests){tests.className='';tests.innerHTML='<i class="v65-icon">'+svg(ICON.quiz)+'</i><span>'+tests.textContent.trim()+'</span>'}
 const back=pick('[data-menu-view="mushaf"]');if(back)back.hidden=true;
 const by=f=>$$('button',menu).find(f)||null,on=s=>b=>(b.getAttribute('onclick')||'').includes(s);
 const groups=[
  ['القراءة والاستماع',[by(on('openIndex')),by(on("openTool('listen')")),by(on("openTool('memorize')")),by(on("openTool('children')"))]],
  ['التسميع والمتابعة',[by(on('openRecitationHistory')),tests,by(b=>b.dataset.menuView==='goals'),guide]],
  ['إعداداتي',[by(b=>b.classList.contains('profile-menu-button')),lang,pick('#changeUiSize')]],
  ['عن وِرد',[by(on('openSources'))]]];
 for(const [title,items] of groups){const list=items.filter(Boolean);if(!list.length)continue;const h=document.createElement('h3');h.className='menu-group-title';h.textContent=title;menu.append(h,...list)}
 if(back)menu.append(back)}

/* ---------- keep in sync ---------- */
const sync=()=>{syncHome();syncStats();syncGoals()};
const list=$('#wirdPlansList');if(list)new MutationObserver(sync).observe(list,{childList:true,subtree:true,characterData:true,attributes:true});
for(const id of ['#homeInsightsOpen','#homeReviewWeek','#wirdPlanCount']){const e=$(id);if(e)new MutationObserver(sync).observe(e,{childList:true,subtree:true,characterData:true})}
document.addEventListener('click',()=>setTimeout(sync,60));
setTimeout(sync,300);sync();
})();
