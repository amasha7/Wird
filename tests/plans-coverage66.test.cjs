const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const ctx={};vm.createContext(ctx);for(const file of ['plans.js','goal-progress.js'])vm.runInContext(fs.readFileSync('dist/wird-assets/'+file,'utf8'),ctx);
const G=ctx.WirdGoalProgress,P=ctx.WirdPlans,all=['1:1','1:2','1:3','2:1','2:2','2:3','2:4','3:1'];
const plan=()=>({type:'read',method:'range',scheduleVersion:2,start:'1:1',end:'2:4',dailyAyahs:2});

test('reading the same verses again on the same day does not move the plan forward twice',()=>{const goal=plan();
 assert.equal(G.apply(goal,{type:'read',keys:['1:1','1:2']},all,P,'2026-12-01'),true);
 assert.equal(G.apply(goal,{type:'read',keys:['1:1','1:2']},all,P,'2026-12-01'),false);
 assert.equal(goal.coverage.cursor,2);
 const t=P.today(goal,all,'2026-12-02');assert.equal(t.start,'1:3');assert.equal(t.end,'2:1')});

test('reading ahead is kept, and the next day starts after what was actually read',()=>{const goal=plan();
 G.apply(goal,{type:'read',keys:['1:1','1:2','1:3','2:1','2:2']},all,P,'2026-12-01');
 assert.equal(goal.coverage.cursor,5);
 const t=P.today(goal,all,'2026-12-02');assert.equal(t.start,'2:3');assert.equal(t.end,'2:4');
 assert.equal(G.apply(goal,{type:'read',keys:['2:3','2:4']},all,P,'2026-12-02'),true);
 assert.equal(P.today(goal,all,'2026-12-03').finished,true)});

test('verses read out of order count once the gap before them is read',()=>{const goal=plan();
 assert.equal(G.apply(goal,{type:'read',keys:['1:2']},all,P,'2026-12-01'),false);
 assert.equal(goal.coverage.cursor,0);
 assert.equal(G.apply(goal,{type:'read',keys:['1:1']},all,P,'2026-12-01'),true);
 assert.equal(goal.coverage.cursor,2)});

test('listening does not advance a reading plan',()=>{const goal=plan();
 assert.equal(G.apply(goal,{type:'listen',keys:['1:1','1:2']},all,P,'2026-12-01'),false);
 assert.equal(goal.coverage?.cursor||0,0)});
