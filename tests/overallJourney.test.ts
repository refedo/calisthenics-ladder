import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ALL_SKILLS,blankValues,ROADMAP,score} from '../src/scoring.ts';
import {overallJourney,OVERALL_SKILL_ORDER} from '../src/overallJourney.ts';
import {MILESTONES,skillMetricForMovement,checkpointStatus,withTrainingSkills,milestoneWorkout} from '../src/skillMilestones.ts';
import {canonicalExerciseName,exerciseKey} from '../src/exerciseNames.ts';
import type {TrainingItem,TrainingSession} from '../src/training.ts';

const baseline={...blankValues(),tested_on:'2026-12-23'};
const log=(name:string,extra:Partial<TrainingItem>):TrainingSession=>({trained_on:'2026-12-23',items:[{id:'test',name,category:'Other',done:true,details:'',...extra}]});
test('combined journey starts with frog, includes all ten skills once, ends with unscored mastery',()=>{
 const journey=overallJourney(baseline,[]);
 assert.equal(journey.nodes.length,12);
 assert.equal(journey.nodes[0].id,'frog');
 assert.equal(journey.nodes.at(-1)!.id,'mastery');
 assert.deepEqual([...OVERALL_SKILL_ORDER].sort(),ALL_SKILLS.map(([key])=>key).sort());
 assert.equal(journey.nodes.at(-1)!.status,'mastery');
 assert.equal(journey.total,10);
 assert.equal(journey.unlocked,0);
 assert.equal(journey.next?.id,'frog');
 assert.equal(journey.upcoming.length,2);
});
test('actual frog recording advances the recommended focus without adding to ten tracked skill count',()=>{
 const journey=overallJourney(baseline,[log('Frog stand',{skill_result:{unit:'sec',value:10}})]);
 assert.equal(journey.nodes[0].met,true);
 assert.equal(journey.unlocked,0);
 assert.equal(journey.next?.id,'l_sit');
 assert.ok(journey.upcoming.every(n=>!n.met&&n.id!==journey.next?.id));
});
test('existing skills from assessments and training are recognized independently; front lever is suggested',()=>{
 const a={...baseline,l_sit:15,handstand:15,back_lever:5};
 const journey=overallJourney(a,[log('Clean muscle-up',{skill_result:{unit:'reps',value:1}})]);
 assert.equal(journey.unlocked,4);
 assert.equal(journey.next?.id,'front_lever');
 assert.equal(journey.nodes.find(n=>n.id==='muscle_up')?.met,true);
 assert.equal(journey.nodes[0].met,false);
 assert.equal(journey.nodes[0].status,'unrecorded');
 assert.equal(a.muscle_up,0);
 assert.equal(score(a).ci,score({...a}).ci);
});
test('assistance, kipping, wrong units, raw totals and incomplete training cannot unlock full skills',()=>{
 const rows=[
  log('Band-assisted full planche',{skill_result:{unit:'sec',value:20}}),
  log('Kipping muscle-up',{skill_result:{unit:'reps',value:5}}),
  log('Front lever',{skill_result:{unit:'reps',value:5}}),
  log('Muscle-up',{sets:1,actual_reps:5}),
  log('Handstand',{done:false,skill_result:{unit:'sec',value:30}}),
 ];
 assert.equal(overallJourney(baseline,rows).unlocked,0);
 assert.equal(overallJourney(undefined,rows).unlocked,0);
});
test('later planche stages do not fabricate frog completion or a frog requirement',()=>{
 const journey=overallJourney(baseline,[log('Tuck planche',{skill_result:{unit:'sec',value:10}})]);
 assert.equal(journey.nodes[0].met,false);
 assert.notEqual(journey.next?.id,'frog');
});
test('all tracked skills achieved never suggests or unlocks two-finger mastery',()=>{
 const full={...baseline,...Object.fromEntries(ROADMAP.map(d=>[d.key,d.milestone]))};
 const journey=overallJourney(full,[log('Two-finger planche',{skill_result:{unit:'sec',value:30}})]);
 assert.equal(journey.unlocked,10);
 assert.equal(journey.next,undefined);
 assert.deepEqual(journey.upcoming,[]);
 assert.equal(journey.nodes.at(-1)!.met,false);
});
test('one-arm handstand hold rename preserves stable assessment key, seconds unit, legacy logs and workout ID',()=>{
 const label=ALL_SKILLS.find(([k])=>k==='one_arm_handstand')!;
 assert.deepEqual(label,['one_arm_handstand','One-arm handstand hold',10,'sec']);
 const strict=MILESTONES.one_arm_handstand.at(-1)!;
 assert.equal(strict.name,'One-arm handstand hold');
 for(const alias of ['One-arm handstand','One arm handstand','One-hand handstand','One hand handstand','Freestanding one-arm handstand','One-arm handstand hold']){
  assert.equal(canonicalExerciseName(alias),strict.name);
  assert.equal(skillMetricForMovement(alias)?.unit,'sec');
  const rows=[log(alias,{skill_result:{unit:'sec',value:3}})];
  assert.equal(checkpointStatus('one_arm_handstand',rows,baseline).at(-1)!.met,true);
  assert.equal(withTrainingSkills(baseline,rows)?.one_arm_handstand,3);
  assert.equal(overallJourney(baseline,rows).nodes.find(n=>n.id==='one_arm_handstand')?.met,true);
 }
 assert.notEqual(exerciseKey('Assisted one-arm handstand'),exerciseKey(strict.name));
 assert.equal(overallJourney(baseline,[log('Assisted one-arm handstand',{skill_result:{unit:'sec',value:20,other_side:20}})]).unlocked,0);
 assert.equal(milestoneWorkout(baseline,'one_arm_handstand',3).id,'milestone-one_arm_handstand-3');
});
test('unassessed athletes can see genuine training evidence without assigning an invented CI level',()=>{
 const journey=overallJourney(undefined,[log('L-sit',{skill_result:{unit:'sec',value:15}})]);
 assert.equal(journey.assessed,false);
 assert.equal(journey.unlocked,1);
 assert.equal(journey.next,undefined);
});
