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

import {classifyMovement,plannedDistance,monthlyTraining} from '../src/training.ts';
test('Aerobic aliases classify old logs and use confirmed distance separately from strength reps',()=>{
 const run={...pending,name:'Run',category:'Other' as const,focus:'Warm-up',target:'500 m'};
 const ski={...pending,id:'ski',name:'Ski erg',category:'Other' as const,target:'1 km',actual_reps:9};
 const row={...pending,id:'row',name:'Row erg',category:'Pull' as const,target:'400 m per round',block:'4 rounds'};
 assert.equal(classifyMovement(run).category,'Aerobic');
 assert.equal(classifyMovement(row).focus,'Endurance');
 assert.equal(plannedDistance(row.target,row.block),1600);
 assert.equal(plannedDistance('400 m per round','AMRAP 12 min'),null);
 assert.equal(plannedDistance('300–500 m'),null);
 const result=repetitionSummary([{trained_on:'2026-12-01',items:[setTrainingDone(run,true),setTrainingDone(ski,true),setTrainingDone(row,true),{...run,done:true,id:'old'},setTrainingDone({...row,actual_distance_m:999},false)]}]);
 assert.equal(result.total,0);
 assert.equal(result.aerobic.find(e=>e.name==='Running')?.metres,500);
 assert.equal(result.aerobic.find(e=>e.name==='Running')?.known,1);
 assert.equal(result.aerobic.find(e=>e.name==='Row erg')?.metres,1600);
 assert.equal(result.aerobic.find(e=>e.name==='Ski erg')?.metres,1000);
});
test('Muscle totals and monthly trends use updated checked training reps, not planned targets',()=>{
 const squat={...done,name:'Squat',category:'Legs' as const,focus:'Quads',actual_reps:30};
 const lunge={...squat,id:'lunge',name:'Lunge',actual_reps:50};
 const core={...done,id:'core',name:'Leg raise',category:'Core' as const,focus:'Abdominals',actual_reps:30};
 const rows=[{trained_on:'2026-11-01',items:[squat]},{trained_on:'2026-12-01',items:[lunge,core,{...squat,done:false}]}];
 const summary=repetitionSummary(rows);
 assert.equal(summary.total,110);
 assert.equal(summary.categories.find(c=>c.name==='Legs')?.focus.find(f=>f.name==='Quads')?.reps,80);
 assert.deepEqual(monthlyTraining(rows).map(m=>m.total),[30,80]);
 rows[1].items[0]={...lunge,actual_reps:75};
 const updated=repetitionSummary(rows);
 assert.equal(updated.total,135);
 assert.equal(updated.categories.find(c=>c.name==='Legs')?.focus.find(f=>f.name==='Quads')?.reps,105);
 assert.deepEqual(monthlyTraining(rows).map(m=>m.total),[30,105]);
});

test('Aerobic minutes and calories are totalled only from confirmed, valid entries',()=>{
 const run={id:'r',name:'Running',details:'',done:true,actual_distance_m:5000,actual_minutes:30,actual_calories:320};
 const result=repetitionSummary([{trained_on:'2026-12-01',items:[run,{...run,id:'r2',actual_distance_m:null,actual_minutes:10,actual_calories:null},{...run,id:'r3',done:false},{...run,id:'r4',actual_minutes:-5,actual_calories:1.5,actual_distance_m:null}]}]);
 assert.deepEqual(result.aerobic,[{name:'Running',entries:3,metres:5000,known:1,minutes:40,timed:2,calories:320,burned:1}]);
 assert.equal(result.total,0);
});
test('Reusing a workout clears aerobic results',()=>{
 const [copy]=resetItems([{id:'r',name:'Running',details:'',done:true,actual_minutes:30,actual_calories:320}]);
 assert.equal(copy.actual_minutes,null);assert.equal(copy.actual_calories,null);
});
