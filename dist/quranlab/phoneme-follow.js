/* Conservative phoneme prefix tracking; does not grade pronunciation/tajweed. */
(function(root){
 function normalize(s){return s.replace(/\s/g,'');}
 function distance(a,b){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=0;i<a.length;i++){let next=[i+1];for(let j=0;j<b.length;j++)next[j+1]=Math.min(next[j]+1,row[j+1]+1,row[j]+(a[i]!==b[j]));row=next;}return row[b.length];}
 function follow(heard,words){
  heard=normalize(heard);let offset=0,count=0;
  for(const word of words){
   const expected=normalize(word);let best=null;
   for(let length=Math.max(1,expected.length-2);length<=Math.min(heard.length-offset,expected.length+2);length++){
    const errors=distance(expected,heard.slice(offset,offset+length));
    const score=errors/Math.max(expected.length,length);
    if(score<=.16&&(!best||score<best.score)){best={score,length};}
   }
   if(!best)break;
   offset+=best.length;count++;
  }
  return {count,consumed:offset};
 }
 const api={follow,distance};if(typeof module==='object')module.exports=api;else root.QuranPhonemeFollow=api;
})(typeof self==='object'?self:this);
