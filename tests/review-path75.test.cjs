const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const R=require('../dist/wird-assets/review-path.js');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('dist/wird-assets/quran-data.js','utf8'),ctx);
const D=ctx.QURAN_DATA||ctx.window.QURAN_DATA;
const rec=(id,day,statuses,extra={})=>({id,endedAt:day+'T10:00:00',statuses,...extra});
const exact=(...keys)=>Object.fromEntries(keys.map(k=>[k+':1','exact']));

test('a stumbled verse comes back after 1, 3, 7, 14 and 30 days, then holds',()=>{
 let s=R.spacedUpdate({},[rec('a','2026-01-01',{'2:5:1':'exact','2:5:2':'review'})]);
 assert.deepEqual(R.spacedDue(s,'2026-01-01'),[]);
 assert.equal(R.spacedDue(s,'2026-01-02')[0].key,'2:5');
 const steps=[['2026-01-02','2026-01-05'],['2026-01-05','2026-01-12'],['2026-01-12','2026-01-26'],['2026-01-26','2026-02-25']];
 let n=0;for(const [day,due] of steps){s=R.spacedUpdate(s,[rec('c'+(n++),day,exact('2:5'))]);assert.equal(s.items['2:5'].due,due)}
 s=R.spacedUpdate(s,[rec('last','2026-02-25',exact('2:5'))]);
 assert.ok(s.items['2:5'].done);assert.deepEqual(R.spacedDue(s,'2026-12-01'),[]);
});

test('practising before the due day does not count; a new stumble starts again',()=>{
 let s=R.spacedUpdate({},[rec('a','2026-01-01',{'1:2:1':'review'})]);
 s=R.spacedUpdate(s,[rec('b','2026-01-01',exact('1:2'))]);
 assert.equal(s.items['1:2'].stage,0);assert.equal(s.items['1:2'].due,'2026-01-02');
 s=R.spacedUpdate(s,[rec('c','2026-01-02',exact('1:2'))]);assert.equal(s.items['1:2'].stage,1);
 s=R.spacedUpdate(s,[rec('d','2026-01-05',{'1:2:1':'exact'},{assistance:{'1:2:1':{hint:true}}})]);
 assert.equal(s.items['1:2'].stage,0);assert.equal(s.items['1:2'].lapses,2);
});

test('a word the learner marked correct is clean, records are read once, manual ones never',()=>{
 let s=R.spacedUpdate({},[rec('a','2026-01-01',{'3:1:1':'review'},{decisions:{'3:1:1':'correct'}}),rec('m','2026-01-01',{'3:2:1':'review'},{source:'manual'})]);
 assert.deepEqual(Object.keys(s.items),[]);
 const once=R.spacedUpdate({},[rec('x','2026-01-01',{'4:1:1':'review'})]);
 const again=R.spacedUpdate(once,[rec('x','2026-01-01',{'4:1:1':'review'})]);
 assert.equal(again.items['4:1'].lapses,1);
});

test('consecutive verses of one surah are grouped into ranges',()=>{
 assert.deepEqual(R.groupRanges(['2:3','2:4','2:5','2:9','3:1']).map(r=>[r.start,r.end]),[['2:3','2:5'],['2:9','2:9'],['3:1','3:1']]);
});

test('memorizing from Juz Amma goes surah by surah upwards, verses in order',()=>{
 const seq=R.sequence(D,'backward');assert.equal(seq[0].key,'114:1');assert.equal(seq[6].key,'113:1');
 const fwd=R.sequence(D,'forward');assert.equal(fwd[0].key,'1:1');assert.equal(fwd.length,6236);
});

test('the daily method gives new, recent and old portions and moves on when new is done',()=>{
 let st={dir:'forward',next:'2:20',newAmount:'3',recentPages:2,oldPages:2,oldCursor:0};
 const t=R.hifzToday(D,st,'2026-03-01');
 assert.deepEqual(t.new.keys,['2:20','2:21','2:22']);
 assert.equal(t.memorizedCount,7+19);
 assert.ok(t.recent.keys.includes('2:19'));
 assert.ok(t.old.keys.includes('1:1'));
 st=R.hifzMark(D,st,'new','2026-03-01');
 assert.equal(st.next,'2:23');
 assert.deepEqual([...R.hifzToday(D,st,'2026-03-01').new.keys],['2:20','2:21','2:22'],'today keeps its portion');
 st=R.hifzMark(D,st,'new','2026-03-01',false);assert.equal(st.next,'2:20','undo returns the portion');
 st=R.hifzMark(D,st,'new','2026-03-01');
 assert.deepEqual([...R.hifzToday(D,st,'2026-03-02').new.keys],['2:23','2:24','2:25']);
});

test('a new portion never crosses into another surah, and the old part rotates',()=>{
 const st={dir:'backward',next:'112:3',newAmount:'5',recentPages:0,oldPages:1,oldCursor:0};
 assert.deepEqual([...R.hifzToday(D,st,'2026-03-01').new.keys],['112:3','112:4']);
 let s2={dir:'forward',next:'3:1',newAmount:'page',recentPages:1,oldPages:10,oldCursor:0};
 const a=R.hifzToday(D,s2,'2026-03-01');assert.ok(a.old.rounds>=2);
 s2=R.hifzMark(D,s2,'old','2026-03-01');assert.equal(R.hifzToday(D,s2,'2026-03-02').old.round,2);
 const done=R.hifzToday(D,{dir:'forward',next:'end',newAmount:'3',recentPages:1,oldPages:5},'2026-03-01');
 assert.equal(done.new.keys.length,0);assert.ok(done.finished);
});

test('recent counts real pages, even when one page holds several short surahs',()=>{
 const st={dir:'backward',next:'100:1',newAmount:'3',recentPages:5,oldPages:5,oldCursor:0};
 const t=R.hifzToday(D,st,'2026-03-01');
 assert.equal(new Set(t.recent.pages).size,t.recent.pages.length);
 assert.equal(t.recent.pages.length,Math.min(5,new Set(t.recent.keys.map(k=>D.surahs[Number(k.split(':')[0])-1].ayahs[Number(k.split(':')[1])-1].page)).size));
});
