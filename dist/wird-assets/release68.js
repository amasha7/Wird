/* V68: immersive reading. Scrolling down through the Mushaf hides the player and the bottom bar; scrolling up, reaching the top, or tapping a verse shows them again. Never while reciting. */
(()=>{const app=document.querySelector('.app'),content=document.querySelector('#mushafContent'),nav=document.querySelector('.app-bottom-nav'),dock=document.querySelector('#readerDock');if(!app||!content)return;
let lastY=content.scrollTop,acc=0,settleUntil=0;
const allowed=()=>{const s=window.Wird?.readerState?.();return !!s&&s.mode!=='recite'&&['mushaf','listen','read'].includes(s.view)&&!document.querySelector('dialog[open]')};
function set(on){on=on&&allowed();if(app.classList.contains('v68-immersive')===on)return;if(on&&nav)app.style.setProperty('--v68-nav-h',Math.ceil(nav.getBoundingClientRect().height+12)+'px');const before=content.getBoundingClientRect().top;app.classList.toggle('v68-immersive',on);settleUntil=performance.now()+450;acc=0;
 /* If the top bar folded away (short landscape screens), keep the text where the reader's eyes are. */
 const shift=content.getBoundingClientRect().top-before;if(shift){content.scrollTop+=shift;lastY=content.scrollTop}}
content.addEventListener('scroll',()=>{const y=content.scrollTop,d=y-lastY;lastY=y;
 /* Showing or hiding the bars resizes the page; the scroll that causes is not the reader's. */
 if(performance.now()<settleUntil)return;
 if(y<24){acc=0;set(false);return}
 acc=(Math.sign(d)===Math.sign(acc)?acc:0)+d;
 if(acc>36)set(true);else if(acc<-28)set(false)},{passive:true});
content.addEventListener('click',()=>set(false));
document.addEventListener('wird:navigate',()=>set(false));
if(dock)new MutationObserver(()=>{if(dock.dataset.mode==='recite')set(false)}).observe(dock,{attributes:true,attributeFilter:['data-mode']});
addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
})();
