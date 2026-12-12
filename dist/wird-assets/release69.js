/* V69: first-run screen. Adds short section labels, one hint line and a footer for the button; the choices and their handlers are the app's own. */
(()=>{const d=document.querySelector('#fontWelcome');if(!d||d.dataset.v69)return;d.dataset.v69='1';const t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const label=(text,before)=>{const el=document.createElement('span');el.className='v69-label';el.textContent=t(text);before?.before(el);return el};
label('لون التطبيق',d.querySelector('.welcome-palettes'));
const sizes=d.querySelector('.welcome-size-options');label('حجم الكتابة',sizes);
const hint=document.createElement('p');hint.className='v69-hint';hint.textContent=t('يمكنك تغيير ذلك لاحقًا من «المزيد».');sizes?.after(hint);
const go=d.querySelector('#fontWelcomeContinue');if(go){const f=document.createElement('div');f.className='v69-footer';go.before(f);f.append(go)}
})();
