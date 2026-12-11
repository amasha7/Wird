/* Context-bound ASR alignment. Approximate matches are navigation hints, not recitation grades. */
(function(root){
 function normalize(s){return String(s).normalize('NFD').replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\ufeff]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^\u0621-\u063a\u0641-\u064a]/g,'')}
 function distance(a,b){let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=next}return prev[b.length]}
 function near(a,b){const n=Math.max(a.length,b.length);if(Math.min(a.length,b.length)<4)return false;const d=distance(a,b);return d<=(n>=9?3:n>=6?2:1)&&1-d/n>=.6}
 function align(reference,text,cursor=0,forgiving=true){const tokens=String(text).split(/\s+/).map(normalize).filter(Boolean);if(!tokens.length)return {matches:[],cursor};const normalized=reference.map(w=>typeof w==='string'?normalize(w):(w.normalized||normalize(w.text)));let best={matches:[],score:-Infinity,cursor};
  for(let start=Math.max(0,cursor-7);start<=Math.min(normalized.length-1,cursor+2);start++){
   let pos=start,score=-Math.abs(start-cursor)*.13,exact=0;const matches=[];
   for(const token of tokens){let at=-1,approx=false,joined=false;
    for(let j=pos;j<Math.min(pos+4,normalized.length);j++){if(token===normalized[j]){at=j;break}}
    if(at<0&&pos+1<normalized.length&&token===normalized[pos]+normalized[pos+1]){at=pos;joined=true}
    if(at<0&&forgiving&&pos<normalized.length&&near(token,normalized[pos])){at=pos;approx=true}
    if(at<0){score-=1.2;continue}
    score+=(approx?1.6:3)-(at-pos)*.65;if(!approx)exact++;
    matches.push({index:at,approximate:approx});if(joined)matches.push({index:at+1,approximate:false});pos=at+(joined?2:1);
   }
   const accepted=matches.filter(m=>!m.approximate||exact>0||(tokens.length===1&&normalized[m.index].length>=7));
   if(!accepted.length)continue;
   if(score>best.score){best={matches:accepted,score,cursor:Math.max(cursor,...accepted.map(m=>m.index+1))}}
  }
  return best.matches.length?best:{matches:[],cursor};
 }
 function review(reference,text,cursor=0,result=align(reference,text,cursor),final=true){
 const words=String(text).trim().split(/\s+/).filter(Boolean),norm=reference.map(w=>typeof w==='string'?normalize(w):(w.normalized||normalize(w.text)));
 const accepted=new Map(result.matches.map(m=>[m.index,m]));let pos=result.matches.length?Math.min(cursor,result.matches[0].index):cursor;const tokens=[],mismatches=[];
 words.forEach((word,i)=>{const token=normalize(word);if(!token)return;let index=-1,joined=false;
 for(let j=Math.max(0,pos);j<Math.min(norm.length,pos+4);j++){if(accepted.has(j)&&(token===norm[j]||(accepted.get(j).approximate&&near(token,norm[j])))){index=j;break}}
 if(index<0&&accepted.has(pos)&&accepted.has(pos+1)&&token===norm[pos]+norm[pos+1]){index=pos;joined=true}
 if(index>=0){tokens.push({text:word,status:accepted.get(index).approximate?'near':'exact',index});pos=index+(joined?2:1);return}
 const partial=!final&&i===words.length-1&&norm[pos]?.startsWith(token);
 tokens.push({text:word,status:partial?'pending':'review',index:pos});if(!partial&&pos<norm.length)mismatches.push({index:pos,text:word});if(!partial)pos++;
 });return {tokens,mismatches};
 }
 // Letter names are valid only at known muqatta'at positions, never ordinary words.
 const openings={'2:1':'الم','3:1':'الم','7:1':'المص','10:1':'الر','11:1':'الر','12:1':'الر','13:1':'المر','14:1':'الر','15:1':'الر','19:1':'كهيعص','20:1':'طه','26:1':'طسم','27:1':'طس','28:1':'طسم','29:1':'الم','30:1':'الم','31:1':'الم','32:1':'الم','36:1':'يس','38:1':'ص','40:1':'حم','41:1':'حم','42:1':'حم','42:2':'عسق','43:1':'حم','44:1':'حم','45:1':'حم','46:1':'حم','50:1':'ق','68:1':'ن'};
 const names={'ا':['الف'],'ل':['لام'],'م':['ميم'],'ص':['صاد'],'ر':['راء','را'],'ك':['كاف'],'ه':['هاء','ها'],'ي':['ياء','يا'],'ع':['عين'],'ط':['طاء','طا'],'س':['سين'],'ح':['حاء','حا'],'ق':['قاف'],'ن':['نون']};
 function opening(word){if(!word||typeof word==='string'||Number(word.position)!==1)return null;const value=openings[word.verse_key];return value&&normalize(word.text)===value?value:null}
 function namedLetters(token,letters,count){if(!token)return 0;let best=0;for(const name of names[letters[count]]||[]){if(token===name)best=Math.max(best,1);else if(token.startsWith(name)&&count+1<letters.length){const rest=namedLetters(token.slice(name.length),letters,count+1);if(rest)best=Math.max(best,1+rest)}}return best}
 // Later words can resume following when two actually heard words anchor a gap.
 // Gap words stay uncredited and carry their actual recognition evidence.
 function follow(reference,text,cursor=0,forgiving=true,final=true,previousLetters=null){
  const norm=reference.map(w=>typeof w==='string'?normalize(w):(w.normalized||normalize(w.text)));
  const words=String(text).trim().split(/\s+/).filter(w=>normalize(w));
  let best=null;
  for(let start=Math.max(0,cursor-10);start<=Math.min(cursor,norm.length);start++){
   let pos=start,score=0,letterProgress=null;const matches=[],tokens=[],mismatches=[],recoveries=[];
   for(let i=0;i<words.length;i++){
    const word=words[i],token=normalize(word),expected=norm[pos],letters=opening(reference[pos]);
    if(letters&&token!==expected){const ref=reference[pos],prior=letterProgress||previousLetters,count=i===0&&namedLetters(token,letters,0)?0:prior?.key===ref.verse_key&&prior?.position===ref.position?prior.count:0,n=namedLetters(token,letters,count)||(final&&letters.slice(count).startsWith(token)?token.length:0);if(n){const complete=count+n===letters.length;tokens.push({text:word,index:pos,status:complete?'exact':'pending'});score+=n;if(complete){matches.push({index:pos,approximate:false});pos++;letterProgress=null}else letterProgress={key:ref.verse_key,position:ref.position,count:count+n};continue}}
    if(letters&&token===expected&&!final){tokens.push({text:word,index:pos,status:'pending'});score++;continue}
    const partial=!final&&i===words.length-1&&expected?.startsWith(token)&&token!==expected;
    const exact=!!expected&&token===expected;
    const joined=!!norm[pos+1]&&token===expected+norm[pos+1];
    const nextToken=normalize(words[i+1]||'');const split=!!expected&&!!nextToken&&token+nextToken===expected;
    const approximate=forgiving&&!letters&&!partial&&(final||i<words.length-1)&&!!expected&&near(token,expected);
    if(exact||joined||split||approximate){
     matches.push({index:pos,approximate:!exact&&!joined&&!split});
     tokens.push({text:word,index:pos,status:exact||joined||split?'exact':'near'});
     if(split){tokens.push({text:words[++i],index:pos,status:'exact'})}
     score+=exact||joined||split?3:1;pos++;letterProgress=null;
     if(joined){matches.push({index:pos,approximate:false});pos++;score+=3}
    }else{
     let anchor=-1;if(!partial&&pos>=cursor)for(let j=pos+1;j<Math.min(pos+5,norm.length-1);j++){if(token===norm[j]&&nextToken===norm[j+1]&&token.length+nextToken.length>=6){anchor=j;break;}}
     if(anchor<0&&!partial&&final&&pos===norm.length-2&&token===norm[pos+1]&&(token.length>=5||token.length>=3&&pos>=2))anchor=pos+1;
     if(anchor>=0){const heard=mismatches.filter(m=>m.index===pos).map(m=>m.text).join(' ');for(let j=pos;j<anchor;j++)recoveries.push({index:j,text:heard,omitted:!heard,sharedSpan:anchor-pos>1});matches.push({index:anchor,approximate:false});tokens.push({text:word,index:anchor,status:'exact'});pos=anchor+1;letterProgress=null;score+=3;continue;}
     tokens.push({text:word,index:pos,status:partial?'pending':'review'});
     if(!partial&&expected)mismatches.push({index:pos,text:word});
     score-=1;
    }
   }
   // A backward candidate must begin with a recognized word, not discard an
   // entire unknown prefix to attach itself to a repeated Quran word later.
   if(start<cursor&&tokens[0]?.status!=='exact')continue;
   if(!best||score>best.score||(score===best.score&&start>best.start))
    best={matches,tokens,mismatches,recoveries,letterProgress:letterProgress||(matches.length?null:previousLetters),cursor:Math.max(cursor,pos),score,start};
  }
  return best||{matches:[],tokens:[],mismatches:[],cursor};
 }
 function letterNames(word){return [...(opening(word)||'')].map(letter=>letter==='ا'?'ألف':names[letter][0])}
 root.WirdMatch={normalize,distance,near,align,review,follow,openings,letterNames};
})(typeof window!=='undefined'?window:globalThis);
