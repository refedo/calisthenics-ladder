import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankValues,ROADMAP,ALL_SKILLS,nextSkill,score,roadmapAssessment} from '../src/scoring.ts';
import {PATHS,goalRows,skillPlan,recommendedPlan,roadmapWorkout} from '../src/skillRoadmap.ts';
import {validateProgram,programItems,exerciseLibrary} from '../src/programs.ts';
import {normalizedExercise} from '../src/training.ts';

test('every scored skill including muscle-up has measurable goals, specific drills and a progression',()=>{
 assert.deepEqual(new Set(ROADMAP.map(s=>s.key)),new Set(ALL_SKILLS.map(s=>s[0])));
 for(const s of ROADMAP){
  assert.ok(s.goals.length>=2);
  assert.equal(PATHS[s.key].checks.length,s.stages.length);
  assert.ok(PATHS[s.key].drills.length>=2);
  assert.ok(PATHS[s.key].drills.every(d=>d.target&&d.goal));
 }
 assert.match(PATHS.muscle_up.extra!,/weighted pull-ups/);
});
test('a beginner gets regressions and an achievable foundation rather than advanced skill practice',()=>{
 const v=blankValues(),p=recommendedPlan(v)!;
 assert.equal(p.key,'l_sit');
 assert.equal(p.phase,'Build strength');
 assert.equal(p.met,0);
 assert.ok(p.exercises.every(e=>e.name.includes('Assisted')||e.name.includes('Incline')));
 assert.deepEqual(goalRows(v,'muscle_up').map(g=>g.gap),[10,12,8]);
});
test('front lever becomes the next recommendation after L-sit, handstand and back lever are unlocked',()=>{
 const v={...blankValues(),l_sit:15,handstand:15,back_lever:7,pull_ups:10,chin_ups:8,dips:15};
 assert.equal(nextSkill(v)?.key,'front_lever');
 const p=recommendedPlan(v)!;
 assert.equal(p.phase,'Build strength');
 assert.deepEqual(p.missing.map(g=>[g.label,g.gap]),[['Pull-ups',2],['Chin-ups',2]]);
 assert.equal(p.goals.find(g=>g.key==='l_sit')?.met,true);
});
test('the next assessment updates foundation gaps, readiness and recommended workout',()=>{
 const v={...blankValues(),l_sit:15,handstand:15,back_lever:7,pull_ups:12,chin_ups:10};
 const p=skillPlan(v,'front_lever');
 assert.equal(p.ready,true);assert.equal(p.unlocked,false);
 assert.equal(p.phase,'Skill practice');
 assert.ok(p.exercises.some(e=>e.name==='Scapular pull-ups'));
 assert.ok(p.exercises.every(e=>e.block==='Skill technique'));
 const achieved=skillPlan({...v,front_lever:5},'front_lever');
 assert.equal(achieved.unlocked,true);
 assert.equal(achieved.exercises.length,0);
 assert.notEqual(recommendedPlan({...v,front_lever:5})?.key,'front_lever');
});
test('roadmap exercises are valid training templates mapped to the movement library',()=>{
 const library=exerciseLibrary([]);
 for(const {key,goals} of ROADMAP){
  for(const v of [blankValues(),{...blankValues(),...Object.fromEntries(goals.map(g=>[g.key,g.target]))}]){
   const a={...v,tested_on:'2026-12-23'},t=roadmapWorkout(a,key)!;
   assert.equal(t.level,score(v).level);assert.equal(t.collection,'Skills Roadmap');
   validateProgram(t);
   for(const exercise of t.exercises)assert.ok(library.some(x=>normalizedExercise(x.name)===normalizedExercise(exercise.name)),exercise.name);
   assert.ok(programItems(t,()=> 'test').every(x=>!x.done&&x.actual_reps===null));
  }
 }
});
test('skill mastery comes only from the assessment, not completed training reps or goal readiness',()=>{
 const v={...blankValues(),pull_ups:50,chin_ups:50,dips:50,pike_push_ups:30,push_ups:50,l_sit:30};
 const p=skillPlan(v,'muscle_up');
 assert.equal(p.ready,true);assert.equal(p.current,0);assert.equal(p.unlocked,false);
 assert.equal(skillPlan({...v,muscle_up:1},'muscle_up').unlocked,true);
});
test('all skill milestones achieved yields no new locked-skill recommendation',()=>{
 const v={...blankValues(),...Object.fromEntries(ROADMAP.map(s=>[s.key,s.milestone]))};
 assert.equal(recommendedPlan(v),null);
 assert.equal(roadmapWorkout({...v,tested_on:'2026-12-23'},'muscle_up'),null);
});

test('advanced skill tracks are selectable and untested values stay unknown',()=>{
 const v=blankValues();
 for(const key of ['handstand_push_up','one_arm_pull_up','one_arm_handstand'] as const){
  const p=skillPlan(v,key);assert.equal(p.current,null);assert.equal(p.advanced,true);assert.equal(p.unlocked,false);
  assert.equal(p.ready,false);assert.ok(p.exercises.length);
  assert.equal(skillPlan({...v,[key]:p.milestone},key).unlocked,true);
 }
});
test('advanced tests do not lower core CI and are capped; roadmap retains last recorded optional test',()=>{
 const v={...blankValues(),push_ups:35,pull_ups:12,dips:15,handstand:25,l_sit:20,muscle_up:1};
 assert.equal(score({...v,one_arm_pull_up:null}).ci,score(v).ci);
 assert.ok(score({...v,handstand_push_up:5,one_arm_pull_up:3,one_arm_handstand:10}).skills>score(v).skills);
 const last=roadmapAssessment([{...v,one_arm_pull_up:1,tested_on:'2026-11-01'},{...v,one_arm_pull_up:null,tested_on:'2026-12-01'}])!;
 assert.equal(last.one_arm_pull_up,1);
});
