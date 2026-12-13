/* V75: stop the recitation by itself after 15, 30 or 60 minutes, or at the end of the surah.
   The last seconds fade out gently. Lives in the reciter picker. */
(()=>{'use strict';
const t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const audio=document.getElementById('audio'),picker=document.getElementById('reciterPickerDialog');if(!audio||!picker)return;
const lang=()=>document.documentElement.lang||localStorage.getItem('wird-language-v1')||'ar';
const num=n=>{try{return new Intl.NumberFormat(lang().startsWith('ar')?'ar-EG':lang()).format(n)}catch(e){return String(n)}};
let mode='off',until=0,surah=0,timer=0,fading=0,stopNext=false;
const state=()=>{try{return window.Wird?.dockState?.()||{}}catch(e){return{}}};
function stop(){clear();if(audio.paused)return;const start=audio.volume,steps=16;let i=0;
 fading=setInterval(()=>{i++;audio.volume=Math.max(0,start*(1-i/steps));if(i>=steps){clearInterval(fading);fading=0;if(!audio.paused)window.Wird?.toggleReaderAudio?.();if(!audio.paused)audio.pause();audio.volume=start;window.Wird?.notify?.(t('توقفت التلاوة بالمؤقت. تصبح على خير.'))}},500)}
function clear(){clearTimeout(timer);timer=0;mode='off';until=0;stopNext=false;render()}
function set(m){clearTimeout(timer);timer=0;stopNext=false;mode=m;
 if(m==='off'){until=0;render();return}
 if(m==='surah'){surah=Number(state().surah)||0;until=0;window.Wird?.notify?.(t('ستتوقف التلاوة في نهاية السورة.'))}
 else{const min=Number(m);until=Date.now()+min*60000;timer=setTimeout(stop,min*60000);window.Wird?.notify?.(t('ستتوقف التلاوة بعد {n} دقيقة.').replace('{n}',num(min)))}
 render()}
audio.addEventListener('ended',()=>{if(mode==='surah')stopNext=true});
audio.addEventListener('play',()=>{if(stopNext){stopNext=false;setTimeout(()=>{if(!audio.paused)window.Wird?.toggleReaderAudio?.();clear();window.Wird?.notify?.(t('توقفت التلاوة بالمؤقت. تصبح على خير.'))},0)}});
audio.addEventListener('timeupdate',()=>{if(mode==='surah'&&surah&&!audio.paused){const s=Number(state().surah)||0;if(s&&s!==surah)stop()}});

const box=document.createElement('section');box.className='v75-sleep';box.setAttribute('aria-labelledby','v75SleepTitle');
function render(){const left=until?Math.max(1,Math.ceil((until-Date.now())/60000)):0;
 const opts=[['off',t('بدون')],['surah',t('نهاية السورة')],['15',t('{n} د').replace('{n}',num(15))],['30',t('{n} د').replace('{n}',num(30))],['60',t('{n} د').replace('{n}',num(60))]];
 const html='<h3 id="v75SleepTitle">'+t('إيقاف تلقائي')+(left?' <small>· '+t('بعد {n} دقيقة').replace('{n}',num(left))+'</small>':'')+'</h3><div class="v75-sleep-chips" role="group" aria-labelledby="v75SleepTitle">'+
  opts.map(([v,l])=>'<button type="button" data-sleep="'+v+'" aria-pressed="'+(mode===v?'true':'false')+'">'+l+'</button>').join('')+'</div>';
 if(box.innerHTML!==html)box.innerHTML=html}
box.addEventListener('click',e=>{const b=e.target.closest('[data-sleep]');if(b)set(b.dataset.sleep)});
const place=()=>{const list=picker.querySelector('#reciterChoiceList');if(list&&box.nextElementSibling!==list)list.before(box)};
new MutationObserver(()=>{if(picker.open){place();render();setTimeout(place,0);setTimeout(place,150)}}).observe(picker,{attributes:true,attributeFilter:['open']});
place();render();
window.WirdSleepTimer={set,get:()=>({mode,until})}})();
