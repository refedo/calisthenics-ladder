import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canonicalExerciseName} from '../src/exerciseNames.ts';
import {normalizedExercise,classifyMovement,repetitionSummary,monthlyTraining,trainingCoverage} from '../src/training.ts';
import type {TrainingItem,TrainingSession} from '../src/training.ts';
import {exerciseLibrary,DEMO_PROGRAMS,programItems,validateProgram,canonicalProgram} from '../src/programs.ts';
import {CATALOGUE} from '../src/catalogue.ts';
import {MILESTONES,milestoneEvidence} from '../src/skillMilestones.ts';
import {STRENGTH} from '../src/scoring.ts';

const variants=[
 ['Bike push-ups','Pike push-up','PIKE PUSH UPS','Bike push-up (likely pike)','Bike pushups'],
 ['Elevated bike push-ups','Elevated pike push-up','elevated bike push ups'],
 ['Hammer curl','Hammer raises','Hammer raise (as posted)','hammer curls','hammer-raise'],
 ['Leg raises','Leg raise',' LEG RAISES ','leg-raise'],
 ['Pull-ups','Pull up','pullup','PULL‑UPS'],
 ['Wide-grip pull-ups','Wide pull-up','Wide pull-ups','Wide grip pull up'],
 ['Clap push-ups','Clapping push-up'],
 ['Pseudo planche push-ups','Pseudo push-up'],
 ['Bodyweight squats','Bodyweight squat','Body weight squat'],
 ['Russian twists','Russian twist'],
 ['Biceps curls','Biceps curl'],
 ['V-ups','V-up'],
 ['Mountain climbers','Mountain climber'],
 ['Glute bridges','Glute bridge'],
 ['Ring flyes','ring fly','ring flies'],
 ['Shoulder presses','Shoulder press'],
 ['Hanging knee raises','Hanging knee raise'],
 ['Straight bar dips','Straight-bar dip'],
 ['Handstand','Freestanding handstand'],
 ['Tuck front lever hold','Tuck front lever'],
 ['Planche','Full planche'],
];
test('Canonical identity handles the requested renames and archive naming duplicates',()=>{
 for(const [canonical,...old] of variants){
  assert.equal(canonicalExerciseName(canonical),canonical);
  for(const alias of old){
   assert.equal(normalizedExercise(alias),normalizedExercise(canonical),alias);
   assert.equal(canonicalExerciseName(alias),canonical,alias);
  }
 }
});
test('Actual distinct variants and ambiguous alternatives stay separate',()=>{
 for(const names of [
  ['Leg raises','Hanging leg raises','Left leg raise','Right leg raise','Seated leg lifts','Hanging knee raises'],
  ['Bike','Bike push-ups','Elevated bike push-ups','Bicycle crunches'],
  ['Pull-ups','Weighted pull-ups','Band-assisted pull-ups','Wide-grip pull-ups','Ultra-wide pull-ups','Australian pull-ups','Pull-up / Australian pull-up'],
  ['Push-ups','Push-up + isometric hold','Diamond push-ups','Incline push-ups','Wall push-ups'],
  ['Handstand push-up','Wall handstand push-up','Deep handstand push-up','Assisted handstand push-up negative'],
 ])assert.equal(new Set(names.map(normalizedExercise)).size,names.length);
});
test('Every catalogue entry has a stable canonical label and identity',()=>{
 for(const {name} of CATALOGUE){
  assert.equal(canonicalExerciseName(name),name,name);
  assert.equal(normalizedExercise(canonicalExerciseName(name)),normalizedExercise(name),name);
 }
});
const entry=(id:string,name:string,actual_reps:number,category:TrainingItem['category']='Core',focus='Abdominals',done=true):TrainingItem=>({id,name,category,focus,actual_reps,done,details:'',sets:2});
test('Historical aliases combine lifetime, monthly and coverage totals without losing entries',()=>{
 const rows:TrainingSession[]=[
  {trained_on:'2026-11-30',items:[entry('a','Leg raise',20),entry('b','Leg raises',30),entry('c','Leg raises',90,'Core','Abdominals',false),entry('d','Hammer raise (as posted)',10,'Push','Shoulders')]},
  {trained_on:'2026-12-01',items:[entry('e','Leg raises',40),entry('f','Hammer curls',15,'Pull','Biceps'),entry('g','Pike push-up',8,'Push','Shoulders'),entry('h','Bike push-ups',12,'Push','Shoulders'),entry('i','Hanging leg raises',5)]}
 ];
 const summary=repetitionSummary(rows);
 assert.equal(summary.total,140);
 assert.deepEqual(summary.exercises.find(e=>e.name==='Leg raises'),{name:'Leg raises',category:'Core',reps:90});
 assert.deepEqual(summary.exercises.find(e=>e.name==='Hammer curl'),{name:'Hammer curl',category:'Pull',reps:25});
 assert.equal(summary.categories.find(c=>c.name==='Pull')?.focus.find(f=>f.name==='Biceps')?.reps,25);
 assert.equal(summary.categories.find(c=>c.name==='Push')?.focus.find(f=>f.name==='Shoulders')?.reps,20);
 assert.equal(summary.exercises.find(e=>e.name==='Bike push-ups')?.reps,20);
 assert.equal(summary.exercises.find(e=>e.name==='Hanging leg raises')?.reps,5);
 assert.deepEqual(monthlyTraining(rows).map(m=>m.exercises.find(e=>e.name==='Leg raises')?.reps),[50,40]);
 const coverage=trainingCoverage(rows,'2026-12-01');
 assert.equal(coverage.exercises.find(e=>e.name==='Leg raises')?.days,2);
 assert.equal(coverage.exercises.find(e=>e.name==='Leg raises')?.entries,3);
 assert.equal(coverage.exercises.find(e=>e.name==='Hammer curl')?.entries,2);
 assert.equal(rows[0].items[3].name,'Hammer raise (as posted)'); // normalization is non-destructive.
});
test('Same movement with inconsistent categories remains one exercise; raw muscle attribution remains intact',()=>{
 const rows=[{trained_on:'2026-12-01',items:[entry('a','Mountain climber',20),entry('b','Mountain climbers',10,'Other','Conditioning')]}];
 const summary=repetitionSummary(rows);
 assert.deepEqual(summary.exercises,[{name:'Mountain climbers',category:'Multiple categories',reps:30}]);
 assert.equal(summary.categories.find(c=>c.name==='Core')?.reps,20);
 assert.equal(summary.categories.find(c=>c.name==='Other')?.reps,10);
 assert.equal(trainingCoverage(rows,'2026-12-01').exercises.length,1);
});
test('Program imports and movement picker share names and retain the original targets',()=>{
 const t={...DEMO_PROGRAMS[0],exercises:[
  {name:'Hammer raise (as posted)',category:'Push' as const,focus:'Shoulders',target:'10 reps',block:'Strength'},
  {name:'Hammer curls',category:'Pull' as const,focus:'Biceps',target:'20 reps',block:'Strength'},
  {name:'Leg raise',category:'Core' as const,focus:'Abdominals',target:'15 reps',block:'Strength'},
  {name:'Bike push-up (likely pike)',category:'Push' as const,focus:'Shoulders',target:'8 reps',block:'Strength'}
 ]};
 const library=exerciseLibrary([t]);
 assert.equal(library.filter(e=>e.name==='Hammer curl').length,1);
 assert.equal(library.find(e=>e.name==='Hammer curl')?.target,'10 reps');
 assert.equal(library.find(e=>e.name==='Hammer curl')?.focus,'Biceps');
 assert.equal(library.find(e=>e.name==='Bike push-ups')?.target,'8 reps');
 assert.equal(library.filter(e=>e.name==='Leg raises').length,1);
 assert.deepEqual(validateProgram(t).exercises.map(e=>e.name),['Hammer curl','Hammer curl','Leg raises','Bike push-ups']);
 assert.deepEqual(programItems(t).map(e=>e.name),['Hammer curl','Hammer curl','Leg raises','Bike push-ups']);
 assert.equal(classifyMovement(entry('a','Hammer raises',5,'Push','Shoulders')).focus,'Biceps');
});
test('Legacy pike result still counts toward the renamed bike milestone',()=>{
 const spec=MILESTONES.handstand_push_up[0];
 assert.equal(spec.name,'Elevated bike push-ups');
 const r=milestoneEvidence(spec,[{trained_on:'2026-12-01',items:[{...entry('a','Elevated pike push-up',12,'Push','Shoulders'),skill_result:{unit:'reps',value:10}}]}]);
 assert.equal(r.met,true);
 assert.equal(r.best,10);
});

test('Assessment labels and archived naming notes show the confirmed names',()=>{
 assert.equal(STRENGTH.find(x=>x[0]==='pike_push_ups')?.[1],'Bike push-ups');
 const t=canonicalProgram({...DEMO_PROGRAMS[0],notes:'Names Bike and hammer raise are ambiguous; retain source wording pending review. No actual AMRAP round count was recorded.'});
 assert.equal(t.notes,'Movement names confirmed: Bike push-ups and Hammer curl. No actual AMRAP round count was recorded.');
 assert.equal(canonicalProgram({...t,notes:'Bike/Pike name needs confirmation.'}).notes,'Movement name confirmed: Bike push-ups.');
});
