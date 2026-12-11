const {test}=require('node:test');
const assert=require('node:assert/strict');
const {follow}=require('../dist/quranlab/phoneme-follow.js');
test('no future words from silence or unrelated speech',()=>{
 const words=['قُل','هُوَ','للَااهُ','ءَحَدڇ'];
 assert.equal(follow('',words).count,0);
 assert.equal(follow('كلامغيرمطابق',words).count,0);
 assert.equal(follow('قُ',words).count,0);
 assert.equal(follow('قُل',words).count,1);
 assert.equal(follow('قُلهُوَ',words).count,2);
});
test('letter names follow the emitted sounds, not the written abbreviation',()=>{
 const letters=['ءَلِف','لَااااااممم','مِۦۦۦۦۦۦم'];
 assert.equal(follow('ءَلِ',letters).count,0);
 assert.equal(follow('ءَلِف',letters).count,1);
 assert.equal(follow(letters.join(''),letters).count,3);
});
