/* Device keyboard owns speech capture. Wird receives text input only. */
(function(root){'use strict';
class KeyboardText{
 constructor(result){this.result=result;this.value='';this.active=true}
 input(value){if(!this.active)return;this.value=String(value||'').slice(0,6000);this.result(this.value,false)}
 commit(){if(!this.active||!this.value.trim())return false;const value=this.value;this.value='';this.result(value,true);return true}
 rebase(){this.value=''}
 stop(){this.active=false;this.value=''}
}
class KeyboardDictation{
 constructor(cb={}){this.cb=cb;this.active=false}
 start(){this.stop();this.active=true;this.text=new KeyboardText((value,final)=>{if(this.active)this.cb.result?.(value,final)});this.panel=document.createElement('section');this.panel.id='keyboardDictation';this.panel.className='keyboard-dictation';this.panel.setAttribute('aria-label','إملاء كيبورد الجوال');this.panel.innerHTML='<textarea rows="1" lang="ar" dir="rtl" inputmode="text" enterkeyhint="done" spellcheck="false" autocorrect="off" autocomplete="off" autocapitalize="off" aria-label="إدخال إملاء لوحة المفاتيح" aria-description="اضغط ميكروفون الكيبورد. يتم تثبيت النص عند إيقاف الإملاء."></textarea>';
 document.body.append(this.panel);document.body.classList.add('keyboard-dictation-open');this.field=this.panel.querySelector('textarea');this.field.oninput=()=>this.text.input(this.field.value);this.field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();this.commit()}};
 this.field.onblur=()=>{clearTimeout(this.blurTimer);this.blurTimer=setTimeout(()=>{if(this.active)this.commit(false)},250)};
 this.viewport=()=>{if(!this.panel)return;const v=window.visualViewport,cover=v?Math.max(0,window.innerHeight-v.height-v.offsetTop):0;document.body.style.setProperty('--dictation-cover',cover+'px')};window.visualViewport?.addEventListener('resize',this.viewport);window.visualViewport?.addEventListener('scroll',this.viewport);window.addEventListener('resize',this.viewport);this.viewport();this.cb.started?.();this.focus()}
 focus(){if(this.active)this.field?.focus({preventScroll:true})}
 commit(refocus=true){if(!this.active)return;this.text.input(this.field.value);const committed=this.text.commit();if(committed&&this.active){this.field.value='';this.cb.segment?.()}if(refocus)this.focus()}
 rebase(){if(!this.active)return;this.text.rebase();this.field.value='';this.focus()}
 stop(){this.active=false;clearTimeout(this.blurTimer);this.text?.stop();if(this.field){this.field.onblur=null;this.field.oninput=null;this.field.blur()}if(this.viewport){window.visualViewport?.removeEventListener('resize',this.viewport);window.visualViewport?.removeEventListener('scroll',this.viewport);window.removeEventListener('resize',this.viewport)}this.panel?.remove();this.panel=null;this.field=null;document.body.style.removeProperty('--dictation-cover');document.body.classList.remove('keyboard-dictation-open')}
}
root.WirdKeyboardText=KeyboardText;root.WirdKeyboardDictation=KeyboardDictation;
})(typeof window!=='undefined'?window:globalThis);
