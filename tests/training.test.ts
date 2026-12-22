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
