import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exerciseLibrary,DEMO_PROGRAMS,exercisesFor} from '../src/programs.ts';
import {MILESTONES,SUPPORT_GOALS,FOUNDATIONS,ROADMAP_STRENGTH,skillMetricForMovement,milestoneEvidence,withTrainingSkills} from '../src/skillMilestones.ts';
import {PATHS,skillPlan,goalRows} from '../src/skillRoadmap.ts';
import {blankValues,ALL_SKILLS,score} from '../src/scoring.ts';
import {classifyMovement,normalizedExercise} from '../src/training.ts';
import type {TrainingSession} from '../src/training.ts';
import {searchExercises} from '../src/exerciseSearch.ts';
import {translate} from '../src/i18n.ts';
const library=exerciseLibrary([]);
const baseline={...blankValues(),tested_on:'2026-12-24'};
test('Every milestone, supporting drill, foundation movement and suggested exercise is available under its exact roadmap name',()=>{
 const specs=[...Object.values(MILESTONES).flat(),...Object.values(SUPPORT_GOALS).flat(),...Object.values(FOUNDATIONS).flatMap(f=>f.stages),...ROADMAP_STRENGTH];
 for(const spec of specs){
  const selected=library.find(e=>e.name===spec.name);
  assert.ok(selected,spec.name);
  assert.equal(selected.category,spec.category,spec.name);
  assert.equal(selected.focus,spec.focus,spec.name);
  assert.ok(searchExercises(library,spec.name).includes(selected),spec.name);
  assert.equal(skillMetricForMovement(selected.name)?.unit,spec.unit,spec.name);
  const item=classifyMovement({...selected,id:'a',details:'',done:true,skill_result:{unit:spec.unit,value:spec.target,other_side:spec.bothSides?spec.target:null,...(spec.minAddedLoadRatio?{load_kg:10,body_weight_kg:80}:{})}});
  assert.equal(item.name,spec.name);
  const rows=[{trained_on:baseline.tested_on,items:[item]}];
  assert.equal(milestoneEvidence(spec,rows,baseline).met,true,spec.name);
  assert.equal(milestoneEvidence(spec,[{...rows[0],items:[{...item,done:false}]}],baseline).met,false,spec.name);
 }
 for(const [key,label] of ALL_SKILLS){
  const search=searchExercises(library,label);
  for(const drill of PATHS[key].drills){
   const selected=library.find(e=>e.name===drill.name);
   assert.ok(selected,drill.name);
   assert.ok(search.includes(selected),label+': '+drill.name);
   assert.ok(skillMetricForMovement(drill.name),drill.name);
  }
  for(const goal of goalRows(baseline,key))assert.ok(library.some(e=>e.name===goal.exercise.name),goal.exercise.name);
 }
});
test('Global search locates exercises outside the current category, with partial terms, variants and Arabic text',()=>{
 const push=exercisesFor(library,'Push','Chest');
 assert.ok(!push.some(e=>e.name==='Tuck front lever hold'));
 const names=(q:string)=>searchExercises(library,q,s=>translate(s,'ar')).map(e=>e.name);
 assert.ok(names('tuck front').includes('Tuck front lever hold'));
 assert.ok(names('front lever').includes('Hollow hold')); // linked drill, not just text match
 assert.ok(names('pike pushup').includes('Bike push-ups'));
 assert.ok(names('frog stand').includes('Frog hold'));
 assert.ok(names('chest to bar').includes('High pull-ups'));
 assert.ok(names(translate('Tuck front lever hold','ar')).includes('Tuck front lever hold'));
 assert.deepEqual(names('unmatchedxyz'),[]);
 assert.equal(names('  ').length,library.length);
});
test('Imported prescriptions retain matching-level targets but have the roadmap movement category and focus',()=>{
 const base=DEMO_PROGRAMS[0];
 const t={...base,exercises:[{name:'Tuck front lever hold',category:'Push' as const,focus:'Chest',target:'3 × 5 sec',block:'Skill'}]};
 const e=exerciseLibrary([t],base.level).find(e=>e.name==='Tuck front lever hold')!;
 assert.deepEqual(e,{name:'Tuck front lever hold',category:'Other',focus:'Skill practice',target:'3 × 5 sec',block:'Skill'});
});
test('Explicit clean sets update strength readiness, not CI, and edits or deletion recompute',()=>{
 const a={...baseline,l_sit:15,pull_ups:4,chin_ups:4};
 const row=(name:string,value:number,done=true):TrainingSession=>({trained_on:a.tested_on,items:[{id:name,name,details:'',category:'Pull',done,skill_result:{unit:'reps',value}}]});
 const rows=[row('Pull-ups',12),row('Chin-ups',10),row('Bike push-ups',15)];
 const v=withTrainingSkills(a,rows)!;
 assert.equal(skillPlan(v,'front_lever').ready,true);
 assert.equal(v.pike_push_ups,15);
 assert.equal(a.pull_ups,4);
 assert.equal(score(a).ci,score({...a}).ci);
 assert.equal(skillPlan(withTrainingSkills(a,[row('Pull-ups',8),rows[1]])!,'front_lever').ready,false);
 assert.equal(skillPlan(withTrainingSkills(a,[row('Pull-ups',12,false),rows[1]])!,'front_lever').ready,false);
 assert.equal(withTrainingSkills(a,[row('Band-assisted pull-ups',50)])!.pull_ups,4);
 const totals={trained_on:a.tested_on,items:[{id:'a',name:'Pull-ups',details:'',done:true,sets:3,actual_reps:30}]};
 assert.equal(withTrainingSkills(a,[totals])!.pull_ups,4);
 assert.equal(withTrainingSkills(a,[])!.pull_ups,4);
});
