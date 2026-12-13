/* V75: send the recitation report to a teacher as an image (WhatsApp or any app), or save it.
   The image only repeats what the report already shows, with the same note about what the result means. */
(()=>{'use strict';
const t=s=>window.WirdI18n?.t?window.WirdI18n.t(s):s;
const dlg=document.getElementById('recitationReportDialog'),body=document.getElementById('recitationReportBody');if(!dlg||!body)return;
const lang=()=>document.documentElement.lang||localStorage.getItem('wird-language-v1')||'ar';
const rtl=()=>getComputedStyle(body).direction!=='ltr';
const btn=document.createElement('button');btn.type='button';btn.id='v75ShareReport';btn.className='button outline full v75-share';
btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7.5 7.5 4.5-4.5 4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/></svg><span></span>';
const label=()=>{const l=t('أرسل التقرير لمحفّظك');const s=btn.querySelector('span');if(s.textContent!==l)s.textContent=l};
const anchor=document.getElementById('saveRecitationReport');if(anchor)anchor.before(btn);else dlg.append(btn);label();

function read(){const sum=body.querySelector('.recite-result-summary'),items=[];
 for(const h of body.querySelectorAll('.compact-review-location')){const place=[...h.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
  const row=h.nextElementSibling?.classList.contains('compact-review-row')?h.nextElementSibling:null;
  const parts=row?[...row.children].map(c=>({k:c.querySelector('small')?.textContent.trim()||'',v:[...c.children].filter(x=>x.tagName!=='SMALL').map(x=>x.textContent.trim()).join(' ')})):[];
  items.push({place,parts})}
 const clear=body.querySelector('.report-clear')?.textContent.trim()||'';
 const note=body.querySelector('.report-note')?.textContent.trim()||'';
 return {score:sum?.querySelector('strong')?.textContent.trim()||'',scoreLabel:sum?.querySelector('span')?.textContent.trim()||'',count:sum?.querySelector('small')?.textContent.trim()||'',items,clear,note}}

function wrap(ctx,text,max){const words=String(text).split(/\s+/),lines=[];let line='';for(const w of words){const test=line?line+' '+w:w;if(ctx.measureText(test).width>max&&line){lines.push(line);line=w}else line=test}if(line)lines.push(line);return lines}

async function draw(){const r=read(),W=1080,P=72,dir=rtl();
 try{await document.fonts?.ready}catch(e){}
 const cs=getComputedStyle(document.body),font=cs.fontFamily||'sans-serif';
 const accent=getComputedStyle(document.querySelector('.app')||document.body).getPropertyValue('--accent').trim()||'#79639e';
 const name=window.Wird?.getProfile?.().name||'';
 const date=new Date().toLocaleDateString(lang(),{weekday:'long',year:'numeric',month:'long',day:'numeric'});
 const c=document.createElement('canvas'),ctx=c.getContext('2d');
 const rows=r.items.slice(0,14),plan=[];let y=0;
 // measure first
 ctx.font='400 30px '+font;
 const noteLines=wrap(ctx,r.note,W-2*P);
 const H=420+(rows.length?rows.length*118+40:120)+(r.items.length>rows.length?50:0)+noteLines.length*44+150;
 c.width=W;c.height=H;ctx.direction=dir?'rtl':'ltr';
 const x0=dir?W-P:P,align=dir?'right':'left';ctx.textAlign=align;ctx.textBaseline='alphabetic';
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
 ctx.fillStyle=accent;ctx.fillRect(0,0,W,14);
 y=110;ctx.fillStyle='#1b1a1f';ctx.font='700 52px '+font;ctx.fillText(t('تقرير تسميع'),x0,y);
 ctx.font='400 30px '+font;ctx.fillStyle='#5f5d68';y+=56;ctx.fillText((name?name+' · ':'')+date,x0,y);
 // score box
 y+=50;const boxH=140;ctx.fillStyle='#f4f1f9';roundRect(ctx,P,y,W-2*P,boxH,28);ctx.fill();
 ctx.fillStyle=accent;ctx.font='700 64px '+font;ctx.fillText(r.score||'—',dir?W-P-36:P+36,y+92);
 const sw=ctx.measureText(r.score||'—').width;ctx.font='400 30px '+font;ctx.fillStyle='#1b1a1f';
 const lx=dir?W-P-36-sw-28:P+36+sw+28;ctx.fillText(r.scoreLabel,lx,y+62);ctx.fillStyle='#5f5d68';ctx.fillText(r.count||r.clear,lx,y+104);
 y+=boxH+70;
 if(rows.length){ctx.fillStyle='#1b1a1f';ctx.font='700 34px '+font;ctx.fillText(t('مواضع للمراجعة'),x0,y);y+=24;
  for(const it of rows){y+=24;ctx.strokeStyle='#e7e5ee';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(P,y);ctx.lineTo(W-P,y);ctx.stroke();y+=48;
   ctx.fillStyle=accent;ctx.font='700 32px '+font;ctx.fillText(it.place,x0,y);y+=46;
   ctx.font='400 30px '+font;ctx.fillStyle='#1b1a1f';const txt=it.parts.map(p=>p.k+': '+p.v).join('   ·   ');ctx.fillText(fit(ctx,txt,W-2*P),x0,y)}
  if(r.items.length>rows.length){y+=56;ctx.fillStyle='#5f5d68';ctx.font='400 28px '+font;ctx.fillText(t('و{n} مواضع أخرى في التطبيق').replace('{n}',num(r.items.length-rows.length)),x0,y)}}
 else{ctx.fillStyle='#1b1a1f';ctx.font='400 34px '+font;ctx.fillText(r.clear||t('لا توجد مواضع تحتاج مراجعة.'),x0,y+20);y+=60}
 y+=80;ctx.fillStyle='#5f5d68';ctx.font='400 28px '+font;for(const l of noteLines){ctx.fillText(l,x0,y);y+=44}
 ctx.fillStyle=accent;ctx.font='700 30px '+font;ctx.fillText('وِرد · Wird',x0,H-56);
 return c}
const num=n=>{try{return new Intl.NumberFormat(lang().startsWith('ar')?'ar-EG':lang()).format(n)}catch(e){return String(n)}};
function fit(ctx,text,max){if(ctx.measureText(text).width<=max)return text;let s=text;while(s.length>4&&ctx.measureText(s+'…').width>max)s=s.slice(0,-1);return s+'…'}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}

btn.addEventListener('click',async()=>{btn.disabled=true;try{const c=await draw();const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)throw Error('no image');
 const d=new Date(),name='wird-report-'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'.png';
 const file=typeof File==='function'?new File([blob],name,{type:'image/png'}):null;
 if(file&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:t('تقرير تسميع')});return}catch(e){if(e?.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.replaceWith()},1500);window.Wird?.notify?.(t('حُفظت صورة التقرير. أرسلها لمحفّظك.'))}
 catch(e){console.warn(e);window.Wird?.notify?.(t('تعذّر تجهيز صورة التقرير.'))}finally{btn.disabled=false}});
new MutationObserver(()=>{label();btn.hidden=!body.querySelector('.recite-result-summary')}).observe(dlg,{attributes:true,attributeFilter:['open'],subtree:false});
window.WirdReportShare={draw}})();
