/* V75 logic, kept free of the page so it can be tested.
   spaced*: verses the learner stumbled on come back after 1, 3, 7, 14 and 30 days until they hold.
            Built only on what the recitation report already recorded (the documented engine's word
            statuses, the learner's own decisions, hints and skips): no new judgement of the audio.
   hifz*:   the daily memorization method of new, recent and old portions. Completion is explicit. */
(function(root){'use strict';
const INTERVALS=[1,3,7,14,30];
const dayKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const addDays=(day,n)=>{const d=new Date(day+'T12:00:00');d.setDate(d.getDate()+n);return dayKey(d)};
const ayahOf=id=>id.split(':').slice(0,2).join(':');
const order=k=>{const [s,a]=k.split(':').map(Number);return s*1000+a};

/* Which verses of one saved recitation need another look. Same reading as the review list. */
function outcomes(record){const out=new Map();
 for(const [id,status] of Object.entries(record.statuses||{})){const key=ayahOf(id),decision=record.decisions?.[id],help=record.assistance?.[id];
  const clean=decision==='correct'||(status==='exact'&&!help?.hint&&!help?.skip);
  if(!out.has(key))out.set(key,true);if(!clean)out.set(key,false)}
 return out}

function spacedUpdate(state,history){state=state&&typeof state==='object'?state:{};
 const seen=new Set(state.seen||[]),items={...(state.items||{})};
 const fresh=(history||[]).filter(r=>r&&r.id&&r.source!=='manual'&&!seen.has(r.id)&&r.statuses)
  .sort((a,b)=>String(a.endedAt||a.startedAt||'').localeCompare(String(b.endedAt||b.startedAt||'')));
 for(const r of fresh){const when=new Date(r.endedAt||r.startedAt||Date.now()),day=dayKey(isNaN(when)?new Date():when);
  for(const [key,clean] of outcomes(r)){const it=items[key];
   if(!clean){items[key]={stage:0,last:day,due:addDays(day,INTERVALS[0]),lapses:(it?.lapses||0)+1};continue}
   if(!it||it.done||day<it.due)continue;
   const stage=it.stage+1;
   if(stage>=INTERVALS.length)items[key]={...it,stage,last:day,due:null,done:day};
   else items[key]={...it,stage,last:day,due:addDays(day,INTERVALS[stage])}}
  seen.add(r.id)}
 return {version:1,seen:[...seen].slice(-300),items}}

function spacedDue(state,today=dayKey()){return Object.entries(state?.items||{}).filter(([,it])=>!it.done&&it.due&&it.due<=today).map(([key,it])=>({key,...it})).sort((a,b)=>order(a.key)-order(b.key))}
function spacedUpcoming(state,today=dayKey()){return Object.entries(state?.items||{}).filter(([,it])=>!it.done&&it.due&&it.due>today).map(([key,it])=>({key,...it})).sort((a,b)=>a.due.localeCompare(b.due)||order(a.key)-order(b.key))}

/* Consecutive verses of one surah become one range. Keys must be in mushaf order. */
function groupRanges(keys){const out=[];for(const k of keys){const [s,a]=k.split(':').map(Number),last=out.at(-1);
 if(last&&last.surah===s&&last.to===a-1){last.to=a;last.end=k;last.keys.push(k)}else out.push({surah:s,from:a,to:a,start:k,end:k,keys:[k]})}return out}

/* ---------- daily memorization: new, recent, old ---------- */
function verses(D){return D.surahs.flatMap((s,i)=>s.ayahs.map(a=>({key:(i+1)+':'+a.numberInSurah,surah:i+1,page:a.page})))}
function sequence(D,dir='forward'){const all=verses(D);if(dir!=='backward')return all;
 const bySurah=new Map();for(const v of all){if(!bySurah.has(v.surah))bySurah.set(v.surah,[]);bySurah.get(v.surah).push(v)}
 return [...bySurah.keys()].sort((a,b)=>b-a).flatMap(s=>bySurah.get(s))}
function newPortion(seq,at,amount){if(at<0||at>=seq.length)return [];const first=seq[at],same=v=>v.surah===first.surah;let n;
 if(amount==='page'||amount==='half'){let j=at;while(j<seq.length&&same(seq[j])&&seq[j].page===first.page)j++;const rest=j-at;n=amount==='page'?rest:Math.max(1,Math.ceil(rest/2))}
 else n=Math.max(1,Number(amount)||3);
 const out=[];for(let j=at;j<seq.length&&out.length<n&&same(seq[j]);j++)out.push(seq[j]);return out}
/* Pages of the memorized part, newest last, each as its verses in sequence order. */
function memorizedPages(memorized){const pages=[];for(const v of memorized){const last=pages.at(-1);if(last&&last.page===v.page)last.verses.push(v);else pages.push({page:v.page,verses:[v]})}return pages}
function hifzToday(D,state,today=dayKey()){const seq=sequence(D,state.dir),index=new Map(seq.map((v,i)=>[v.key,i]));
 let at=state.next==='end'?seq.length:index.has(state.next)?index.get(state.next):0;
 const frozen=state.today?.date===today?state.today:null;
 const fresh=frozen?.newStart&&index.has(frozen.newStart)?seq.slice(index.get(frozen.newStart),index.get(frozen.newEnd)+1):newPortion(seq,at,state.newAmount);
 const memoEnd=fresh.length?index.get(fresh[0].key):at,memorized=seq.slice(0,memoEnd);
 const pages=memorizedPages(memorized),recentCount=Math.max(0,Number(state.recentPages)||0),recentPages=pages.slice(Math.max(0,pages.length-recentCount));
 const oldPages=pages.slice(0,Math.max(0,pages.length-recentCount)),per=Math.max(1,Number(state.oldPages)||5),chunks=[];
 for(let i=0;i<oldPages.length;i+=per)chunks.push(oldPages.slice(i,i+per));
 const oldIndex=chunks.length?(frozen&&Number.isInteger(frozen.oldIndex)?frozen.oldIndex:(state.oldCursor||0))%chunks.length:-1;
 const keysOf=list=>list.flatMap(p=>p.verses.map(v=>v.key)).sort((a,b)=>order(a)-order(b));
 const done=state.done?.[today]||{};
 return {date:today,finished:!fresh.length&&at>=seq.length,
  new:{keys:fresh.map(v=>v.key),ranges:groupRanges(fresh.map(v=>v.key).sort((a,b)=>order(a)-order(b))),done:!!done.new},
  recent:{keys:keysOf(recentPages),ranges:groupRanges(keysOf(recentPages)),pages:recentPages.map(p=>p.page),done:!!done.recent},
  old:{keys:oldIndex<0?[]:keysOf(chunks[oldIndex]),ranges:oldIndex<0?[]:groupRanges(keysOf(chunks[oldIndex])),pages:oldIndex<0?[]:chunks[oldIndex].map(p=>p.page),round:oldIndex<0?0:oldIndex+1,rounds:chunks.length,done:!!done.old},
  memorizedCount:memorized.length,total:seq.length}}
/* Freeze today's portions, then mark one part done. Marking "new" moves the start of tomorrow's portion. */
function hifzMark(D,state,part,today=dayKey(),value=true){const t=hifzToday(D,state,today),next={...state,done:{...(state.done||{})}};
 next.today={date:today,newStart:t.new.keys[0]||null,newEnd:t.new.keys.at(-1)||null,oldIndex:t.old.round?t.old.round-1:0};
 const before=!!next.done[today]?.[part];next.done[today]={...(next.done[today]||{}),[part]:value};
 if(part==='new'&&t.new.keys.length&&value!==before){const seq=sequence(D,state.dir),index=new Map(seq.map((v,i)=>[v.key,i]));
  next.next=value?(seq[index.get(t.new.keys.at(-1))+1]?.key||'end'):t.new.keys[0]}
 if(part==='old'&&t.old.rounds&&value!==before)next.oldCursor=Math.max(0,(state.oldCursor||0)+(value?1:-1));
 const days=Object.keys(next.done).sort();for(const d of days.slice(0,Math.max(0,days.length-60)))delete next.done[d];
 return next}

const api={INTERVALS,dayKey,addDays,outcomes,spacedUpdate,spacedDue,spacedUpcoming,groupRanges,sequence,newPortion,hifzToday,hifzMark};
if(typeof module==='object'&&module.exports)module.exports=api;else root.WirdReviewPath=api})(typeof window!=='undefined'?window:globalThis);
