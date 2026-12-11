/* Acoustic-symbol tracking, independent of language-model transcription. */
(function(root){'use strict';
function fold(value){return String(value||'').replace(/ۥ/g,'و').replace(/ۦ/g,'ي').replace(/[ںڽ]/g,'ن').replace(/۾/g,'م').replace(/ڇ/g,'').normalize('NFD').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\s]/g,'').replace(/[ءأإآٱ]/g,'ا').replace(/ة/g,'ت').replace(/ى/g,'ي').replace(/[^\u0621-\u063a\u0641-\u064a]/g,'').replace(/(.)\1+/g,'$1');}
function symbolOffsets(raw){const positions=[];let at=0;for(const char of String(raw||'')){const end=at+char.length,letters=fold(char);if(!letters&&positions.length)positions.at(-1).end=end;for(const letter of letters){if(positions.at(-1)?.letter===letter)positions.at(-1).end=end;else positions.push({letter,start:at,end});}at=end;}return positions;}
function sliceSymbols(raw,start=0,end=Infinity){const positions=symbolOffsets(raw),last=Math.min(positions.length,end)-1;if(!positions[start]||last<start)return '';return String(raw).slice(positions[start].start,positions[last].end).trim();}
function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=0;i<a.length;i++){const next=[i+1];for(let j=0;j<b.length;j++)next[j+1]=Math.min(next[j]+1,row[j+1]+1,row[j]+(a[i]!==b[j]));row=next;}return row[b.length];}
function splitPhones(phones,texts){
 const p=fold(phones);if(texts.length===1)return[p];
 const letters=texts.map(fold),target=letters.join(''),owners=letters.flatMap((s,i)=>Array.from(s,()=>i));
 const rows=Array.from({length:target.length+1},()=>new Uint16Array(p.length+1));
 for(let i=0;i<=target.length;i++)rows[i][0]=i;for(let j=0;j<=p.length;j++)rows[0][j]=j;
 for(let i=1;i<=target.length;i++)for(let j=1;j<=p.length;j++)rows[i][j]=Math.min(rows[i-1][j]+1,rows[i][j-1]+1,rows[i-1][j-1]+(target[i-1]!==p[j-1]));
 const ends=Array(texts.length).fill(0);let i=target.length,j=p.length;
 while(i||j){if(i&&j&&rows[i][j]===rows[i-1][j-1]+(target[i-1]!==p[j-1])){ends[owners[i-1]]=Math.max(ends[owners[i-1]],j);i--;j--;}else if(i&&rows[i][j]===rows[i-1][j]+1){ends[owners[i-1]]=Math.max(ends[owners[i-1]],j);i--;}else j--;}
 const result=[];let start=0;for(let n=0;n<texts.length;n++){const end=n===texts.length-1?p.length:Math.max(start,Math.min(p.length,ends[n]));result.push(p.slice(start,end)||fold(texts[n]));start=end;}return result;
}
function buildIndex(data){const verses=new Map(),starts=new Map();
 for(const [key,r]of Object.entries(data)){
  const text=r.aya_text.trim().split(/\s+/),groups=r.display_groups||text,parts=r.aya_phonemes_list;let phones=[];
  if(groups.length===parts.length){for(let i=0;i<parts.length;i++)phones.push(...splitPhones(parts[i],groups[i].split(/\s+/)));}
  else phones=splitPhones(r.aya_phoneme,text);
  if(phones.length!==text.length)phones=splitPhones(r.aya_phoneme,text);
  const entry={key,text,phones};verses.set(key,entry);
 }
 const streams=new Map();for(const row of verses.values()){const surah=row.key.split(':')[0];if(!streams.has(surah))streams.set(surah,[]);row.phones.forEach((phones,position)=>streams.get(surah).push({key:row.key,position:position+1,phones}));}
 for(const stream of streams.values())for(let i=0;i<stream.length;i++){const c=stream[i],phrase=fold(stream.slice(i,i+12).map(w=>w.phones).join('')).slice(0,120);if(phrase.length<10)continue;const gram=phrase.slice(0,3);if(!starts.has(gram))starts.set(gram,[]);starts.get(gram).push({key:c.key,position:c.position,phrase});}
 return {verses,locate(raw){const heard=fold(raw);if(heard.length<12)return null;let hits=[];
  for(let offset=0;offset<=Math.min(heard.length-12,45);offset++){const q=heard.slice(offset);for(const c of starts.get(q.slice(0,3))||[]){let length=0;while(length<Math.min(q.length,c.phrase.length)&&q[length]===c.phrase[length])length++;if(length>=12)hits.push({...c,length,offset,quality:length/q.length});}}
  hits.sort((a,b)=>b.quality-a.quality||b.length-a.length||a.offset-b.offset);if(!hits.length)return null;const best=hits[0],rival=hits.find(h=>h.offset===best.offset&&(h.key!==best.key||h.position!==best.position));if(rival&&rival.quality>=best.quality-.1&&rival.length>=best.length-2)return null;return {key:best.key,position:best.position,offset:best.offset};
 }};
}
function candidate(heard,offset,pattern,forgiving){if(!pattern)return null;if(heard.startsWith(pattern,offset))return{at:offset,end:offset+pattern.length,cost:0,noise:0,rank:0,heard:pattern};const maxErrors=forgiving&&pattern.length>=5?Math.min(2,Math.floor(pattern.length*.26)):0;let best=null;
 for(let noise=0;noise<=Math.min(8,Math.max(0,heard.length-offset-pattern.length+maxErrors));noise++){
  const at=offset+noise;for(let len=Math.max(1,pattern.length);len<=Math.min(heard.length-at,pattern.length+maxErrors);len++){
   const cost=distance(pattern,heard.slice(at,at+len));if(cost>maxErrors)continue;const rank=cost*4+noise;
   if(!best||rank<best.rank)best={at,end:at+len,cost,noise,rank,heard:heard.slice(at,at+len)};
  }if(best?.rank===0)break;
 }return best;
}
/* Resume on acoustic context after a doubtful gap. Unheard gap words remain review items. */
function recovery(heard,offset,reference,index){let best=null;
 for(let skip=1;skip<=Math.min(4,reference.length-index-1);skip++){
  const first=reference[index+skip].phones;if(!first)continue;
  for(let at=offset;at<=Math.min(offset+128,heard.length-first.length);at++){
   if(!heard.startsWith(first,at))continue;let end=at,count=0,letters=0;
   while(index+skip+count<reference.length&&count<3){const pattern=reference[index+skip+count].phones;if(!pattern||!heard.startsWith(pattern,end))break;end+=pattern.length;letters+=pattern.length;count++;}
   // Two distinctive words anchor ordinary recovery. An exact final word can anchor a single gap when it is distinctive or earlier context is established.
   const strong=count>=2&&letters>=6||skip===1&&count===1&&index+skip===reference.length-1&&(letters>=5||letters>=3&&index>=2);
   if(!strong)continue;const rank=skip*4+(at-offset)*.25-count;
   if(!best||rank<best.rank)best={skip,at,end,count,rank};
  }
 }return best;
}
function follow(raw,reference,{forgiving=true}={}){const heard=fold(raw),source=String(raw||''),positions=symbolOffsets(source),rawSlice=(a,b)=>positions[a]&&positions[b-1]?source.slice(positions[a].start,positions[b-1].end).trim():'',matches=[],reviews=[];let offset=0,cursor=0;
 for(let i=0;i<reference.length;i++){
  const pattern=reference[i].phones;let match=candidate(heard,offset,pattern,forgiving);
  if(!match&&!matches.length&&i===0){for(let at=Math.max(9,heard.length-160);at<=heard.length-pattern.length;at++){if(!heard.startsWith(pattern,at))continue;const next=reference[1]?.phones;if((pattern.length>=6)||next&&heard.startsWith(next,at+pattern.length)){match={at,end:at+pattern.length,cost:0,noise:at,rank:at,heard:pattern};break;}}}
  if(!match&&offset&&heard[offset-1]===pattern[0]&&pattern.length>1){const shared=candidate(heard,offset-1,pattern,forgiving);if(shared&&shared.end>offset)match=shared;}
  if(match){matches.push({index:i,approximate:match.cost>0||match.noise>1,heard:match.heard,rawHeard:rawSlice(match.at,match.end)});offset=match.end;cursor=i+1;continue;}
  const found=recovery(heard,offset,reference,i);
  if(found){const gap=heard.slice(offset,found.at);for(let j=0;j<found.skip;j++)reviews.push({index:i+j,heard:gap,rawHeard:rawSlice(offset,found.at),sharedSpan:found.skip>1,omitted:!gap});let at=found.at;for(let j=0;j<found.count;j++){const index=i+found.skip+j,phones=reference[index].phones;matches.push({index,approximate:false,heard:heard.slice(at,at+phones.length),rawHeard:rawSlice(at,at+phones.length)});at+=phones.length;}offset=found.end;cursor=i+found.skip+found.count;i=cursor-1;continue;}
  break;
 }return {matches,reviews,cursor,consumed:offset,heard};}
function stablePrefix(a,b){let i=0;while(i<Math.min(a.length,b.length)&&a[i]===b[i])i++;return b.slice(0,i);}
const api={fold,sliceSymbols,distance,splitPhones,buildIndex,follow,stablePrefix};if(typeof module==='object')module.exports=api;else root.WirdQuranMatch=api;
})(typeof window==='object'?window:globalThis);
