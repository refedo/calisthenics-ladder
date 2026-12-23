import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankValues,ALL_SKILLS,score,ROADMAP} from '../src/scoring.ts';
import {MILESTONES,SUPPORT_GOALS,checkpointStatus,milestoneEvidence,withTrainingSkills,skillMetricForMovement,milestoneWorkout,validSkillResult,FOUNDATIONS,foundationStatus,foundationWorkout,nextCheckpoint,nextSkillCheckpoint} from '../src/skillMilestones.ts';
import type {TrainingItem,TrainingSession} from '../src/training.ts';
import {resetItems,normalizedExercise} from '../src/training.ts';
import {roadmapWorkout,skillPlan} from '../src/skillRoadmap.ts';
import {exerciseLibrary,validateProgram,programItems} from '../src/programs.ts';

const row=(name:string,extra:Partial<TrainingItem>={},date='2026-12-23'):TrainingSession=>({trained_on:date,items:[{id:'a',name,details:'',done:true,category:'Other',...extra}]});
const v={...blankValues(),tested_on:'2026-12-23'};
test('each of ten skills has structured movement benchmarks and its full skill uses the actual unlock target',()=>{
 const library=exerciseLibrary([]);
 for(const [key] of ALL_SKILLS){
  const checks=MILESTONES[key];
  assert.equal(checks.length,ROADMAP.find(r=>r.key===key)!.stages.length);assert.equal(checks.at(-1)!.assessmentKey,key);
  assert.equal(checks.at(-1)!.target,ROADMAP.find(r=>r.key===key)!.milestone);
  for(const [i,c] of checks.entries()){
   assert.ok(skillMetricForMovement(c.name));
   assert.ok(library.some(x=>normalizedExercise(x.name)===normalizedExercise(c.name)),c.name);
   assert.ok(validateProgram(milestoneWorkout(v,key,i)));
   assert.equal(programItems(milestoneWorkout(v,key,i),()=>'test')[0].done,false);
  }
 }
 for(const m of Object.values(SUPPORT_GOALS).flat())assert.ok(skillMetricForMovement(m.name));
});
test('completed practice is visible but totals, planned amounts, text and unfinished exercises cannot certify best holds',()=>{
 const spec=MILESTONES.front_lever.find(s=>s.name==='Tuck front lever hold')!;
 const results=[row('Tuck front lever hold',{target:'3 × 15 sec',actual_reps:45,details:'30 seconds'}),row('Tuck front lever hold',{done:false,skill_result:{unit:'sec',value:20}}),row('Advanced tuck front lever',{skill_result:{unit:'sec',value:30}})];
 const e=milestoneEvidence(spec,results);
 assert.equal(e.best,null);assert.equal(e.met,false);assert.equal(e.practiceSessions,1);
 assert.equal(milestoneEvidence(spec,[row(spec.name,{skill_result:{unit:'sec',value:14}})]).met,false);
 assert.equal(milestoneEvidence(spec,[row('Tuck front lever',{skill_result:{unit:'sec',value:15}})]).met,true);
});
test('strict high pulls mean explicitly logged clean chest-to-bar sets, never summed or planned reps',()=>{
 const spec=MILESTONES.muscle_up.find(s=>s.name==='High pull-ups')!;
 assert.equal(milestoneEvidence(spec,[row('High pull-ups',{sets:3,actual_reps:15})]).met,false);
 assert.equal(milestoneEvidence(spec,[row('High pull-ups',{sets:1,actual_reps:5})]).met,false);
 assert.equal(milestoneEvidence(spec,[row('High pull-ups',{skill_result:{unit:'reps',value:5}})]).met,true);
 assert.equal(milestoneEvidence(spec,[row('High pull-ups',{skill_result:{unit:'sec',value:50}})]).met,false);
});
test('bilateral milestones require both sides and use the weaker result',()=>{
 const spec=MILESTONES.one_arm_pull_up[0];
 assert.equal(milestoneEvidence(spec,[row('Archer pull-ups',{skill_result:{unit:'reps',value:8}})]).met,false);
 assert.equal(milestoneEvidence(spec,[row('Archer pull-ups',{skill_result:{unit:'reps',value:8,other_side:4}})]).best,4);
 assert.equal(milestoneEvidence(spec,[row('Archer pull-ups',{skill_result:{unit:'reps',value:8,other_side:5}})]).met,true);
 assert.equal(milestoneEvidence(spec,[row('Archer pull-ups',{skill_result:{unit:'reps',value:5}}),row('Archer pull-ups',{skill_result:{unit:'reps',value:5,other_side:2}})]).met,false);
});
test('a clean full skill training record unlocks roadmap but does not change assessment CI or other drills',()=>{
 const logs=[row('One-arm pull-up',{skill_result:{unit:'reps',value:1}}),row('Front lever',{skill_result:{unit:'sec',value:5}})];
 const merged=withTrainingSkills(v,logs)!;
 assert.equal(skillPlan(merged,'one_arm_pull_up').unlocked,true);
 assert.equal(skillPlan(merged,'front_lever').unlocked,true);
 assert.equal(score(v).ci,0);assert.equal(v.front_lever,0);
 assert.equal(checkpointStatus('front_lever',logs,v).filter(x=>x.met).length,1);
 assert.equal(withTrainingSkills(v,[row('One-arm pull-up',{done:false,skill_result:{unit:'reps',value:1}})])?.one_arm_pull_up,undefined);
});
test('reuse clears actual skill results; edits recalculate, and explicit zero is not a completed milestone',()=>{
 const successful=row('Tuck front lever',{skill_result:{unit:'sec',value:15}});
 assert.equal(checkpointStatus('front_lever',[successful],v).find(s=>s.name==='Tuck front lever hold')!.met,true);
 assert.equal(checkpointStatus('front_lever',[{...successful,items:resetItems(successful.items)}],v).find(s=>s.name==='Tuck front lever hold')!.met,false);
 assert.equal(checkpointStatus('front_lever',[row('Tuck front lever',{skill_result:{unit:'sec',value:0}})],v).find(s=>s.name==='Tuck front lever hold')!.met,false);
 for(const r of [{unit:'sec',value:-1},{unit:'rep',value:10},{unit:'sec',value:1001},{unit:'reps',value:2.5},{unit:'reps',value:10,other_side:'3'}])assert.equal(validSkillResult(r),false);
});
test('the prescribed roadmap workout advances to the next outstanding milestone based on practice',()=>{
 const a={...v,pull_ups:12,chin_ups:10,l_sit:15};
 const logs=[row('Tuck front lever hold',{skill_result:{unit:'sec',value:15}})];
 const workout=roadmapWorkout(a,'front_lever',a,logs,a)!;
 assert.equal(workout.exercises[0].name,'Band-assisted advanced tuck front lever');
 assert.ok(workout.id.endsWith('-2'));
});

test('band-assisted, kipping and strict muscle-ups are distinct, optional kipping cannot block progress',()=>{
 const checks=checkpointStatus('muscle_up',[row('Muscle-up with band',{skill_result:{unit:'reps',value:1}}),row('Muscle-up with kipping',{skill_result:{unit:'reps',value:3}})],v);
 assert.equal(checks.find(s=>s.name==='Band-assisted muscle-up')!.met,true);
 assert.equal(checks.find(s=>s.optional)!.met,true);
 assert.equal(checks.at(-1)!.met,false);
 assert.equal(nextCheckpoint(checks)!.label,'Strict bar muscle-up');
 assert.equal(withTrainingSkills(v,[row('Kipping muscle-up',{skill_result:{unit:'reps',value:3}})])!.muscle_up,0);
 assert.equal(withTrainingSkills(v,[row('Clean muscle-up',{skill_result:{unit:'reps',value:1}})])!.muscle_up,1);
});
test('all requested hold skills have distinct assisted tuck and full hold stages; assistance does not unlock strict holds',()=>{
 for(const key of ['front_lever','back_lever','planche','l_sit','human_flag'] as const){
  const milestones=MILESTONES[key],bandStages=milestones.filter(s=>s.quality==='assisted');
  assert.ok(bandStages.length>=3,key);
  const full=milestones.at(-1)!;
  assert.equal(full.quality,'strict');
  for(const stage of bandStages){
   const rows=[row(stage.name,{skill_result:{unit:'sec',value:30,other_side:30}})];
   assert.equal(milestoneEvidence(stage,rows).met,true);
   assert.equal(milestoneEvidence(full,rows).met,false);
  }
 }
});
test('first strict rep uses explicit result or assessment, never assisted, negative, planned or unfinished reps',()=>{
 const spec=FOUNDATIONS.pull_ups.stages.at(-1)!;
 for(const entry of [
  row('Band-assisted pull-ups',{skill_result:{unit:'reps',value:10}}),
  row('Negative pull-ups',{skill_result:{unit:'reps',value:3}}),
  row('Pull-ups',{sets:1,actual_reps:5,target:'5 reps'}),
  row('Pull-ups',{done:false,skill_result:{unit:'reps',value:1}})
 ])assert.equal(milestoneEvidence(spec,[entry],v).met,false);
 assert.equal(foundationStatus('pull_ups',[row('Pull-up',{skill_result:{unit:'reps',value:1}})],v).at(-1)!.met,true);
 assert.equal(foundationStatus('pull_ups',[],{...v,pull_ups:1}).at(-1)!.met,true);
 assert.equal(nextCheckpoint(foundationStatus('pull_ups',[],{...v,pull_ups:1})),undefined);
 assert.equal(foundationStatus('squat_reps',[],{...v,squat_reps:1}).at(-1)!.met,true);
});
test('foundation progressions are in the exercise library and each has a valid log template',()=>{
 const library=exerciseLibrary([]);
 for(const key of Object.keys(FOUNDATIONS) as (keyof typeof FOUNDATIONS)[]){
  const stages=FOUNDATIONS[key].stages;
  assert.equal(stages.at(-1)!.target,1);
  for(const [i,stage] of stages.entries()){
   assert.ok(library.some(e=>normalizedExercise(e.name)===normalizedExercise(stage.name)),stage.name);
   assert.ok(skillMetricForMovement(stage.name));
   assert.ok(validateProgram(foundationWorkout(key,i,v)));
  }
 }
});
test('a later verified milestone skips earlier coaching steps without fabricating their results',()=>{
 const rows=[row('Tuck front lever hold',{skill_result:{unit:'sec',value:15}})];
 const stages=checkpointStatus('front_lever',rows,v);
 assert.equal(stages[0].met,false);
 assert.equal(nextCheckpoint(stages)!.name,'Band-assisted advanced tuck front lever');
});

test('inserted band stages retain distinct template IDs from existing same-day skills',()=>{
 const stages=MILESTONES.front_lever;
 const tuck=stages.findIndex(s=>s.name==='Tuck front lever hold');
 assert.equal(milestoneWorkout(v,'front_lever',tuck).id,'milestone-front_lever-0');
 assert.notEqual(milestoneWorkout(v,'front_lever',0).id,'milestone-front_lever-0');
 for(const [key] of ALL_SKILLS){
  const ids=MILESTONES[key].map((_,i)=>milestoneWorkout(v,key,i).id);
  assert.equal(new Set(ids).size,ids.length);
 }
});

test('the weighted muscle-up strength benchmark uses added load relative to body weight for the SAME set',()=>{
 const spec=MILESTONES.muscle_up.find(s=>s.name==='Weighted pull-ups')!;
 const check=(value:number,load_kg?:number,body_weight_kg?:number)=>row('Weighted pull-ups',{skill_result:{unit:'reps',value,load_kg,body_weight_kg}});
 assert.equal(milestoneEvidence(spec,[check(5)]).met,false);
 assert.equal(milestoneEvidence(spec,[check(10,4,80)]).met,false);
 assert.equal(milestoneEvidence(spec,[check(4,12,80),check(10,4,80)]).met,false);
 const good=milestoneEvidence(spec,[check(5,8,80)]);
 assert.equal(good.met,true);assert.equal(good.loadKg,8);assert.equal(good.bodyWeightKg,80);
 assert.equal(withTrainingSkills(v,[check(5,8,80)])!.muscle_up,0);
 for(const bad of [{unit:'reps',value:5,load_kg:-1},{unit:'reps',value:5,body_weight_kg:0}])assert.equal(validSkillResult(bad),false);
});
test('muscle-up prerequisites remain separate even if a later assisted movement has been recorded',()=>{
 const a={...v,pull_ups:10};
 const banded=row('Band-assisted muscle-up',{skill_result:{unit:'reps',value:1}});
 const stages=checkpointStatus('muscle_up',[banded],a);
 assert.equal(nextSkillCheckpoint('muscle_up',stages)!.name,'Weighted pull-ups');
 const high=MILESTONES.muscle_up.find(s=>s.name==='High pull-ups')!;
 assert.equal(milestoneEvidence(high,[row('Band-assisted high pull-ups',{skill_result:{unit:'reps',value:10}})]).met,false);
 assert.equal(nextSkillCheckpoint('muscle_up',checkpointStatus('muscle_up',[],{...v,muscle_up:1})),undefined);
});
test('planche progressions have a separate banded bridge before tuck, advanced tuck, straddle, and full planche',()=>{
 const stages=MILESTONES.planche;
 assert.equal(stages[0].name,'Frog hold');
 for(const name of ['Tuck planche','Advanced tuck planche','Straddle planche','Planche']){
  const i=stages.findIndex(s=>s.name===name);
  assert.equal(stages[i-1].quality,'assisted',name);
 }
 const advanced=row('Advanced tuck planche',{skill_result:{unit:'sec',value:10}});
 const straddle=stages.find(s=>s.name==='Straddle planche')!;
 assert.equal(milestoneEvidence(straddle,[advanced]).met,false);
 assert.equal(stages.at(-1)!.assessmentKey,'planche');
});
