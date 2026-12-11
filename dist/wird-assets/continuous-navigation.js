/* Keep one app navigation bar; dialogs contain only their own task. */
(()=>{'use strict';const W=window.Wird,main=document.querySelector('.app-bottom-nav');
function route(destination){document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(destination==='more'){W.openMenu();return;}W.navigate({read:'mushaf',recite:'recite-hub',memorize:'memorize-hub'}[destination]||destination);sync();}
function wire(nav){nav.querySelectorAll('[data-bottom-view]').forEach(b=>{b.removeAttribute('onclick');b.onclick=()=>route(b.dataset.bottomView);});}
function sync(){const s=W.readerState(),active=s.view==='home'?'home':s.view==='goals'?'more':s.view==='recite-hub'||s.mode==='recite'&&s.view==='recite'?'recite':s.view==='memorize-hub'||s.mode==='memorize'&&s.view==='memorize'?'memorize':'read';document.querySelectorAll('.app-bottom-nav,[data-task-navigation]').forEach(nav=>nav.querySelectorAll('[data-bottom-view]').forEach(b=>{const on=b.dataset.bottomView===active;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}));}
wire(main);document.addEventListener('wird:navigate',sync);document.addEventListener('wird:page-ready',sync);window.WirdNavigation={route,sync};sync();
})();
