/* V72: on the Mushaf the bottom bar folds into the player. One bar at the screen edge;
   a small button opens the app sections when they are needed. */
(()=>{const t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const app=document.querySelector('.app'),dock=document.getElementById('readerDock'),nav=document.querySelector('.app-bottom-nav');
if(!app||!dock||!nav)return;
const mq=matchMedia('(max-width: 899px)');
const btn=document.createElement('button');btn.type='button';btn.id='v72Nav';btn.className='dock-action v72-nav';
btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></svg>';
dock.appendChild(btn);
/* V73: the recite card keeps the sections button in its title row. */
const place=()=>{const head=dock.querySelector('.dock-heading');const want=dock.dataset.mode==='recite'&&head?head:dock;if(btn.parentElement!==want)want.appendChild(btn)};
const label=()=>{const open=app.classList.contains('v72-nav-open');const l=t(open?'إخفاء الأقسام':'الأقسام');if(btn.getAttribute('aria-label')!==l){btn.setAttribute('aria-label',l);btn.title=l}btn.setAttribute('aria-expanded',open?'true':'false')};
const view=()=>{try{return window.Wird?.readerState?.().view}catch(e){return''}};
const update=()=>{place();const m=dock.dataset.mode,v=view();const on=mq.matches&&app.dataset.screen==='reader'&&((m==='listen'&&['mushaf','listen','read'].includes(v))||(m==='recite'&&v==='recite'));
if(app.classList.contains('v72-bar')!==on)app.classList.toggle('v72-bar',on);
if(!on&&app.classList.contains('v72-nav-open'))app.classList.toggle('v72-nav-open',false);label()};
btn.addEventListener('click',e=>{e.stopPropagation();app.classList.toggle('v72-nav-open');label()});
nav.addEventListener('click',()=>{if(app.classList.contains('v72-nav-open'))app.classList.toggle('v72-nav-open',false);label()});
/* Reading again closes the sections. */
document.addEventListener('scroll',()=>{if(app.classList.contains('v72-nav-open')&&app.classList.contains('v68-immersive')){app.classList.toggle('v72-nav-open',false);label()}},true);
const mo=new MutationObserver(update);mo.observe(app,{attributes:true,attributeFilter:['data-screen']});mo.observe(dock,{attributes:true,attributeFilter:['data-mode']});
mq.addEventListener?.('change',update);addEventListener('hashchange',update);document.addEventListener('wird:i18n',label);
/* The thin progress line draws its filled part from the seek value. */
const seek=document.getElementById('dockSeek');let lastP='';
const paint=()=>{if(!seek||!app.classList.contains('v72-bar'))return;const max=+seek.max||0,p=max>0?Math.max(0,Math.min(100,(+seek.value||0)/max*100)).toFixed(1)+'%':'0%';
if(p!==lastP){lastP=p;dock.style.setProperty('--v72-p',p);dock.style.setProperty('--v72-dir',getComputedStyle(seek).direction==='rtl'?'to left':'to right')}};
seek?.addEventListener('input',paint);setInterval(paint,500);
update();setTimeout(update,600)})();
