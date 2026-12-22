import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calendarDays,monthShift,trainingStatus,reusableSession,resetItems,scheduled} from '../src/training.ts';
const done={id:'a',name:'Pull-ups',details:'3 × 8',done:true};
const pending={...done,id:'b',done:false};
test('Only non-empty, fully checked sessions count as completed',()=>{
 assert.equal(trainingStatus(undefined),'unlogged');
 assert.equal(trainingStatus([]),'unlogged');
 assert.equal(trainingStatus([done,pending]),'partial');
 assert.equal(trainingStatus([done]),'completed');
 assert.equal(trainingStatus(resetItems([done])),'partial');
 assert.equal(done.done,true);
});
test('Calendar handles Saturday-first layout, leap days and year boundaries',()=>{
 const days=calendarDays('2024-02');
 assert.equal(days[5],'2024-02-01');
 assert.equal(days.filter(Boolean).length,29);
 assert.ok(days.includes('2024-02-29'));
 assert.equal(monthShift('2026-12',1),'2027-01');
 assert.equal(monthShift('2026-01',-1),'2025-12');
 for(const d of ['2026-12-19','2026-12-21','2026-12-23'])assert.ok(scheduled(d));
 assert.equal(scheduled('2026-12-22'),false);
});
test('Reuse favors same weekday and works when backfilling before first session',()=>{
 const rows=[{trained_on:'2026-12-12',items:[done]},{trained_on:'2026-12-14',items:[done]},{trained_on:'2026-12-19',items:[done]}];
 assert.equal(reusableSession(rows,'2026-12-21')?.trained_on,'2026-12-14');
 assert.equal(reusableSession(rows,'2026-12-05')?.trained_on,'2026-12-19');
 assert.equal(reusableSession(rows,'2026-12-19')?.trained_on,'2026-12-12');
});
import {trainingCoverage} from '../src/training.ts';
import {blankValues,categoryAbility} from '../src/scoring.ts';
test('Coverage counts checked, recent, categorized workouts and flags underrepresented categories',()=>{
 const push={...done,category:'Push' as const,focus:'Chest',sets:3};
 const rows=[
  {trained_on:'2026-12-12',items:[push,{...push,id:'b'},{...pending,category:'Pull' as const}]},
  {trained_on:'2026-12-14',items:[push]},
  {trained_on:'2026-12-19',items:[push]},
  {trained_on:'2026-10-01',items:[{...done,category:'Legs' as const}]},
 ];
 const result=trainingCoverage(rows,'2026-12-22');
 assert.equal(result.trainingDays,3);
 assert.deepEqual(result.neglected,['Pull','Legs','Core']);
 assert.deepEqual(result.counts[0],{category:'Push',days:3,exercises:4,sets:12,knownSets:4,focus:[['Chest',4]]});
 assert.equal(result.exercises[0].days,3);
 assert.equal(result.exercises[0].entries,4);
 assert.deepEqual(trainingCoverage(rows.slice(0,1),'2026-12-22').neglected,[]);
});
test('Ability is independent of workout counts and keeps missing data unassessed',()=>{
 const values=blankValues();
 assert.equal(categoryAbility([])[0].value,null);
 const ability=categoryAbility([{...values,tested_on:'2026-12-01',squat_reps:25,plank_sec:60},{...values,tested_on:'2026-12-21',push_ups:25}]);
 assert.equal(ability[0].value,13);
 assert.equal(ability[2].value,50);
 assert.equal(ability[3].value,50);
 assert.equal(ability[2].date,'2026-12-01');
});

import {plannedRepCount,setTrainingDone,repetitionSummary,itemPlannedReps} from '../src/training.ts';
test('Exact repetition targets are recognized without treating holds, distances or variable targets as reps',()=>{
 for(const [target,block,expected] of [
  ['50 reps','','50'],['25 reps total · +20 kg','','25'],['10 kg · 3 × 10 reps','','30'],
  ['10 reps per round','Finisher · 3 rounds','30'],['10 reps per set','Superset A · 3 sets','30'],
  ['10-8-6-4-2 reps (descending ladder)','','30'],['30 reps + final hold; board work/rest 8/2','','30']
 ])assert.equal(plannedRepCount(target,block),Number(expected),target);
 for(const [t,b] of [['1 km',''],['30 seconds',''],['5 rounds × 2–3 reps',''],['10 reps per round','AMRAP 12 min'],['Not specified',''],['15 × 5',''],['3 × 10 reps then 2 extra reps',''],['8 reps each weight per leg',''],['10–20 reps',''],['20 reps per side',''],['50 reps × 3','']])assert.equal(plannedRepCount(t,b),null,t);
});
test('Repetitions use confirmed actual totals, support adjustments and unchecking, and never infer older logs',()=>{
 const planned={...pending,name:'Wide pull-ups',category:'Pull' as const,target:'50 reps'};
 const checked=setTrainingDone(planned,true);
 assert.equal(checked.actual_reps,50);
 assert.equal(itemPlannedReps(planned),50);
 const adjusted=setTrainingDone({...planned,actual_reps:22},true);
 const alternative=setTrainingDone({...planned,name:'Pull-up / Australian pull-up',target:'20 reps'},true);
 const rows=[{trained_on:'2026-12-01',items:[checked,adjusted,alternative,setTrainingDone(checked,false),{...done,target:'100 reps'},setTrainingDone({...planned,target:'5 reps per round',block:'AMRAP'},true)]}];
 const summary=repetitionSummary(rows);
 assert.equal(summary.total,92);
 assert.equal(summary.families.find(f=>f.name==='Pull-up variants')?.reps,72);
 assert.equal(summary.categories.find(c=>c.name==='Pull')?.reps,92);
 assert.equal(summary.unrecorded,2);
 assert.equal(resetItems([checked])[0].actual_reps,null);
 assert.equal(repetitionSummary([{trained_on:'2026-12-01',items:[{...checked,actual_reps:-5},{...checked,actual_reps:2.5}]}]).total,0);
});
