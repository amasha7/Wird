/* Text matching summaries; never acoustic/tajweed grades. */
(function(root){
const profiles={ordinary:{label:'قراءة عادية',model:'Quran-Lab/zipformer_p-arabic-v3',engine:'local-quran',window:160,segment:6,cadence:.7},tartil:{label:'قراءة مرتّلة',model:'Quran-Lab/zipformer_p-arabic-v3',engine:'local-quran',window:100,segment:4,cadence:.9}};
function summarize(words,statuses,decisions={},full=true,assistance={}){let exact=0,near=0,mismatch=0,missing=0,corrected=0,confirmedErrors=0,hinted=0,skipped=0;const issues=[];
for(const w of words){const id=w.verse_key+':'+w.position,help=assistance[id]||{},status=help.hint?'hint':help.skip?'skipped':statuses[id]||'missing',decision=decisions[id];if(help.hint)hinted++;if(help.skip||statuses[id]==='skipped')skipped++;if(status==='exact'){exact++;continue}if(status==='near')near++;else if(status==='review')mismatch++;else if(status==='missing')missing++;if(decision==='correct'&&status!=='hint')corrected++;else if(decision==='error')confirmedErrors++;issues.push({id,text:w.text,key:w.verse_key,status,decision:decision||'pending'})}
const total=words.length,pending=issues.filter(i=>i.decision==='pending').length;return {total,exact,near,mismatch,missing,corrected,confirmedErrors,hinted,skipped,pending,issues,coverage:total?Math.round((exact+near+mismatch)/total*100):0,score:full&&total?Math.round((exact+corrected)/total*100):null,needsReview:pending>0||confirmedErrors>0||hinted>0,full};}

root.WirdRecitation={profiles,summarize};
})(typeof window!=='undefined'?window:globalThis);
