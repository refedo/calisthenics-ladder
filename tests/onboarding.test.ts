import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankValues,score,STRENGTH,SKILLS} from '../src/scoring.ts';
import {nextTarget,parseBaseline} from '../src/onboarding.ts';
const empty=Object.fromEntries([...STRENGTH,...SKILLS].map(([key])=>[key,'0']));
test('onboarding baseline validates required tests and keeps missing optional benchmarks null',()=>{
 const baseline=parseBaseline({...empty,push_ups:'12',plank_sec:'20'},'2026-12-22');
 assert.equal(baseline.push_ups,12);
 assert.equal(baseline.squat_reps,null);
 assert.equal(baseline.plank_sec,20);
 assert.throws(()=>parseBaseline({...empty,pull_ups:''},'2026-12-22'));
 for(const value of ['-1','1.5','1001','NaN','   '])assert.throws(()=>parseBaseline({...empty,planche:value},'2026-12-22'));
 assert.throws(()=>parseBaseline({...empty,squat_reps:'0.5'},'2026-12-22'));
});
test('next target follows the existing CI ladder and is not the aspirational level',()=>{
 const begin=blankValues(),elite=Object.fromEntries([...STRENGTH,...SKILLS].map(([key,,max])=>[key,max])) as ReturnType<typeof blankValues>;
 assert.equal(score(begin).level,'Beginner');
 assert.deepEqual(nextTarget(begin).level,{level:'Novice',points:25,gap:25});
 assert.equal(nextTarget(begin).skill?.label,'L-sit');
 assert.equal(nextTarget(begin).skill?.ready,false);
 assert.equal(score(elite).level,'Elite');
 assert.equal(nextTarget(elite).level,null);
});
