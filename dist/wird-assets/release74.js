/* V74: ready for launch.
   1. Backup: save all of the learner's Wird data to a file, bring it back, or erase it.
   2. Privacy: what stays on the device, what the microphone is for, what Quran Lab receives.
   3. Lock screen: the recitation audio shows its reciter and verse and answers play, pause, next and previous. */
(()=>{'use strict';
const t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const lang=()=>document.documentElement.lang||localStorage.getItem('wird-language-v1')||'ar';
const $=(s,r=document)=>r.querySelector(s);
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const ICON={backup:'<path d="M12 3v11"/><path d="m7.5 9.5 4.5 4.5 4.5-4.5"/><path d="M4 16v2.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V16"/>',
privacy:'<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>'};

/* ---------- 1. Backup ---------- */
const OWN=k=>/^wird[-_]/i.test(k);
const collect=()=>{const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(OWN(k))data[k]=localStorage.getItem(k)}return data};
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())};
function exportFile(){const body=JSON.stringify({app:'wird',kind:'backup',version:1,created:new Date().toISOString(),data:collect()},null,1);
 const name='wird-backup-'+stamp()+'.json',blob=new Blob([body],{type:'application/json'});
 const file=typeof File==='function'?new File([blob],name,{type:'application/json'}):null;
 if(file&&navigator.canShare?.({files:[file]})&&matchMedia('(pointer:coarse)').matches){navigator.share({files:[file],title:t('نسخة احتياطية من وِرد')}).then(()=>note(t('تم حفظ النسخة الاحتياطية.'))).catch(e=>{if(e?.name!=='AbortError')download(blob,name)});return}
 download(blob,name)}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.replaceWith()},1500);note(t('تم حفظ النسخة الاحتياطية.'))}
function note(msg){if(window.Wird?.notify)window.Wird.notify(msg);const s=$('#v74BackupStatus');if(s)s.textContent=msg}
async function importFile(file){if(!file)return;let parsed;
 try{parsed=JSON.parse(await file.text())}catch(e){note(t('هذا الملف ليس نسخة احتياطية من وِرد.'));return}
 const data=parsed&&parsed.app==='wird'&&parsed.kind==='backup'&&parsed.data&&typeof parsed.data==='object'?parsed.data:null;
 const keys=data?Object.keys(data).filter(k=>OWN(k)&&typeof data[k]==='string'):[];
 if(!keys.length){note(t('هذا الملف ليس نسخة احتياطية من وِرد.'));return}
 const when=parsed.created?new Date(parsed.created):null;
 const msg=t('ستحل بيانات هذا الملف محل بياناتك الحالية على هذا الجهاز. هل تريد المتابعة؟')+(when&&!isNaN(when)?'\n'+when.toLocaleString(lang()):'');
 if(!confirm(msg))return;
 for(const k of Object.keys(collect()))if(!(k in data))localStorage.removeItem(k);
 for(const k of keys)localStorage.setItem(k,data[k]);
 note(t('تمت استعادة بياناتك. سيُعاد فتح التطبيق.'));setTimeout(()=>location.reload(),900)}
function eraseAll(){if(!confirm(t('سيُحذف كل تقدمك وأورادك وإعداداتك من هذا الجهاز، ولا يمكن التراجع. احفظ نسخة احتياطية أولًا إن أردت. هل تريد الحذف؟')))return;
 for(const k of Object.keys(collect()))localStorage.removeItem(k);location.reload()}

/* ---------- 2. Privacy (Arabic for Arabic, English for every other language) ---------- */
const PRIVACY={ar:[
['بدون حساب ولا إعلانات','لا يطلب وِرد إنشاء حساب ولا يعرض إعلانات.'],
['بياناتك على جهازك','تقدّمك وأورادك وسجل التسميع وإعداداتك وتأملاتك محفوظة في متصفحك على هذا الجهاز فقط. لا نرسلها إلى أي خادم. لنقلها إلى جهاز آخر استخدم «النسخة الاحتياطية».'],
['الميكروفون','لا يعمل الميكروفون إلا حين تبدأ التسميع بنفسك، ويتوقف حين تنهيه. يحلل نموذج Quran Lab الصوت على جهازك، ولا يرفع وِرد تسجيلاتك إلى أي مكان.'],
['مشاركة التسجيلات مع Quran Lab','قد تسألك Quran Lab إن كنت تريد مشاركة تسجيلات تلاوتك لتحسين التعرّف على التلاوة. القرار لك وحدك، ولا يُشارك شيء دون موافقتك.'],
['إحصاءات مجهولة','ترسل أداة Quran Lab إحصاءات يومية مجهولة: أعداد ومدد فقط، دون صوت أو نص أو أسماء أو معرّفات للجهاز.'],
['التلاوات والمصادر','تُشغَّل التلاوات وتُحمَّل الخطوط والتفاسير من خوادم مصادرها (مثل mp3quran.net وeveryayah.com وQuran.com)، وهذه الخوادم ترى الطلب كأي موقع تزوره.'],
['التذكيرات','إشعارات الأوراد تُنشأ على جهازك ولا تعمل إلا إذا فعّلتها.'],
['حذف بياناتك','يمكنك حذف كل بياناتك من «المزيد» ← «النسخة الاحتياطية» ← «حذف كل بياناتي»، أو بمسح بيانات الموقع من المتصفح.']],
en:[
['No account, no ads','Wird asks for no account and shows no ads.'],
['Your data stays on your device','Your progress, plans, recitation history, settings and reflections are kept in your browser on this device only. We send them to no server. To move them to another device, use “Backup”.'],
['The microphone','The microphone runs only when you start a recitation yourself, and stops when you finish. Quran Lab’s model analyses the sound on your device; Wird uploads none of your recordings.'],
['Sharing recordings with Quran Lab','Quran Lab may ask whether you want to share recordings of your recitation to improve recitation recognition. The choice is yours alone, and nothing is shared without your yes.'],
['Anonymous statistics','The Quran Lab SDK sends anonymous daily statistics: counts and durations only, never audio, text, names or device identifiers.'],
['Recitations and sources','Recitations play, and fonts and tafsir load, from their sources’ servers (such as mp3quran.net, everyayah.com and Quran.com), which see the request like any website you visit.'],
['Reminders','Plan reminders are created on your device and only run if you turn them on.'],
['Deleting your data','Delete all of it from More → Backup → “Erase all my data”, or by clearing this site’s data in your browser.']]};

/* ---------- dialogs ---------- */
const head=title=>'<div class="dialog-heading"><h2>'+title+'</h2><button type="button" class="icon-button close-dialog v74-close" aria-label="'+t('إغلاق')+'">'+svg('<path d="M6 6l12 12M18 6 6 18"/>')+'</button></div>';
function dialog(id){let d=document.getElementById(id);if(!d){d=document.createElement('dialog');d.id=id;d.className='small-dialog v74-dialog';document.body.append(d);
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('.v74-close'))d.close()})}return d}
function openBackup(){const d=dialog('v74Backup');const n=Object.keys(collect()).length;
 d.innerHTML=head(t('النسخة الاحتياطية'))+'<div class="v74-body"><p class="v74-lead">'+t('احفظ تقدمك وأورادك وإعداداتك في ملف، واستعدها على هذا الجهاز أو على جهاز آخر.')+'</p>'+
 '<button type="button" class="v74-row v74-export">'+svg(ICON.backup)+'<span><b>'+t('حفظ نسخة احتياطية')+'</b><small>'+t('ملف صغير تحفظه أو ترسله لنفسك')+'</small></span></button>'+
 '<label class="v74-row v74-import">'+svg('<path d="M12 21V10"/><path d="m7.5 14.5 4.5-4.5 4.5 4.5"/><path d="M4 8V5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5V8"/>')+'<span><b>'+t('استعادة من ملف')+'</b><small>'+t('تحل محل البيانات الحالية على هذا الجهاز')+'</small></span><input type="file" accept="application/json,.json" hidden></label>'+
 '<p class="v74-status" id="v74BackupStatus" role="status" aria-live="polite"></p>'+
 '<button type="button" class="v74-erase"'+(n?'':' disabled')+'>'+t('حذف كل بياناتي')+'</button></div>';
 d.querySelector('.v74-export').onclick=exportFile;
 const inp=d.querySelector('.v74-import input');inp.onchange=()=>{importFile(inp.files[0]);inp.value=''};
 d.querySelector('.v74-erase').onclick=eraseAll;
 closeOthers();d.showModal()}
function openPrivacy(){const d=dialog('v74Privacy');const L=lang().startsWith('ar')?'ar':'en';
 d.innerHTML=head(t('الخصوصية'))+'<div class="v74-body v74-privacy" dir="'+(L==='ar'?'rtl':'ltr')+'" lang="'+L+'">'+PRIVACY[L].map(([h,p])=>'<section><h3>'+h+'</h3><p>'+p+'</p></section>').join('')+
 '<p class="v74-more"><a href="privacy.html" target="_blank" rel="noopener">'+t('صفحة الخصوصية الكاملة')+'</a> · <a href="https://sdk.quranlab.ai/privacy" target="_blank" rel="noopener">Quran Lab</a></p></div>';
 closeOthers();d.showModal()}
function closeOthers(){for(const x of document.querySelectorAll('dialog[open]'))x.close()}

/* ---------- menu entries ---------- */
function mkBtn(cls,icon,label,fn){const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML='<i class="v65-icon">'+svg(icon)+'</i><span>'+t(label)+'</span>';b.dataset.v74Label=label;b.addEventListener('click',fn);return b}
function addMenu(){const menu=$('#menuDialog .app-menu');if(!menu||$('.v74-backup-entry',menu))return;
 const size=$('#changeUiSize',menu),about=[...menu.querySelectorAll('button')].find(b=>(b.getAttribute('onclick')||'').includes('openSources'));
 if(size)size.after(mkBtn('v74-backup-entry',ICON.backup,'النسخة الاحتياطية',openBackup));
 if(about)about.after(mkBtn('v74-privacy-entry',ICON.privacy,'الخصوصية',openPrivacy))}
function relabel(){for(const b of document.querySelectorAll('[data-v74-label]')){const s=b.querySelector('span'),l=t(b.dataset.v74Label);if(s&&s.textContent!==l)s.textContent=l}}

/* ---------- 3. Lock screen and headphone controls ---------- */
function media(){const ms=navigator.mediaSession,audio=document.getElementById('audio');if(!ms||!audio||!window.Wird)return;
 const icon=new URL('wird-assets/icon.svg',location.href).href;let last='';
 const meta=()=>{let s;try{s=window.Wird.dockState?.()}catch(e){}if(!s||!s.surah)return;
  const title=s.title+' · '+t('الآية {n}').replace('{n}',num(s.ayah));const key=title+'|'+s.reciter;if(key===last)return;last=key;
  try{ms.metadata=new MediaMetadata({title,artist:s.reciter||'',album:'وِرد',artwork:[{src:icon,sizes:'512x512',type:'image/svg+xml'}]})}catch(e){}};
 const set=(a,fn)=>{try{ms.setActionHandler(a,fn)}catch(e){}};
 set('play',()=>{if(audio.paused)window.Wird.toggleReaderAudio?.()});
 set('pause',()=>{if(!audio.paused)window.Wird.toggleReaderAudio?.()});
 set('nexttrack',()=>window.Wird.dockStepAyah?.(1));
 set('previoustrack',()=>window.Wird.dockStepAyah?.(-1));
 set('seekto',d=>{if(d&&isFinite(d.seekTime))audio.currentTime=d.seekTime});
 const state=()=>{try{ms.playbackState=audio.paused?'paused':'playing'}catch(e){}};
 for(const ev of ['play','playing','loadedmetadata','durationchange'])audio.addEventListener(ev,()=>{meta();state()});
 audio.addEventListener('pause',state);
 audio.addEventListener('timeupdate',()=>{meta();if(ms.setPositionState&&isFinite(audio.duration)&&audio.duration>0){try{ms.setPositionState({duration:audio.duration,playbackRate:audio.playbackRate||1,position:Math.min(audio.currentTime,audio.duration)})}catch(e){}}})}
const num=n=>{try{return new Intl.NumberFormat(lang().startsWith('ar')?'ar-EG':lang()).format(n)}catch(e){return String(n)}};

const init=()=>{addMenu();relabel();media()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
setTimeout(addMenu,800);
const menuDlg=document.getElementById('menuDialog');if(menuDlg)new MutationObserver(()=>{addMenu();relabel()}).observe(menuDlg,{attributes:true,attributeFilter:['open']});
window.WirdBackup={exportFile,importFile,openBackup,openPrivacy,collect}})();
