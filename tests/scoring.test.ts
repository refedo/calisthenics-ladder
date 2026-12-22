import {test} from 'node:test';
import assert from 'node:assert/strict';
import { blankValues,score,nextSkill,monthly,previousMonth,STRENGTH,SKILLS,bodyTrend,BODY_TYPES,bodyBounds,classifyBody,deriveBodyNumbers,bodyConsistency } from '../src/scoring.ts';
test('zero score, beginner',()=>assert.deepEqual(score(blankValues()),{ci:0,level:'Beginner',raw:0,gate:'Beginner',push:0,pull:0,skills:0}));
test('all anchors give elite',()=>{const v=blankValues();for(const [k,,cap] of [...STRENGTH,...SKILLS])v[k]=cap;assert.equal(score(v).ci,100);assert.equal(score(v).level,'Elite');});
test('gate prevents push-only athlete advancing',()=>{const v={...blankValues(),push_ups:100,dips:100,diamond_push_ups:100,pike_push_ups:100};assert.equal(score(v).raw,30);assert.equal(score(v).ci,24);});
test('skills are capped and do not exceed 100',()=>{const v=blankValues();for(const [k] of [...STRENGTH,...SKILLS])v[k]=1000;assert.equal(score(v).ci,100);});
test('roadmap suggests fundamentals if none ready',()=>assert.equal(nextSkill(blankValues())?.key,'l_sit'));
test('monthly snapshots take latest date and preserve gaps',()=>{const rows=[{d:'2026-01-02'},{d:'2026-03-01'},{d:'2026-01-20'}];assert.deepEqual(monthly(rows,r=>r.d).map(r=>r.d),['2026-01-20','2026-03-01']);assert.equal(previousMonth('2026-01-20'),'2025-12');});


test('body trends preserve latest actual value across partial check-ins and zero values',()=>{assert.deepEqual(bodyTrend([{measured_on:'2025-01-02',body_fat_pct:21},{measured_on:'2025-01-10',body_fat_pct:20},{measured_on:'2025-01-12',waist_cm:90},{measured_on:'2025-03-05',body_fat_pct:0}],'body_fat_pct'),[{date:'2025-01-10',value:20},{date:'2025-03-05',value:0}]);});
test('matrix has nine unique calculated categories and scale inputs allow decimal weight',()=>{assert.equal(new Set(BODY_TYPES.flat()).size,9);assert.equal(bodyBounds('weight_kg').step,0.01);assert.equal(bodyBounds('body_fat_pct').max,100);});

test('BMI and muscle percent derive from weight, height and muscle mass',()=>{
 const reading={weight_kg:80,height_cm:180,body_fat_pct:24,muscle_mass_kg:56};
 const d=deriveBodyNumbers(reading);assert.equal(d.bmi,24.69);assert.equal(d.muscle_pct,70);
 const result=classifyBody(reading)!;assert.equal(result.muscleIndex,17.28);assert.equal(result.type,BODY_TYPES[1][1]);
 const percentReading={weight_kg:80,height_cm:180,body_fat_pct:24,muscle_pct:70};
 assert.equal(deriveBodyNumbers(percentReading).muscle_mass_kg,56);
 assert.deepEqual(classifyBody(percentReading),result);
});
test('all nine categories are determined from the numeric readings',()=>{
 for(const [row,f] of [[0,35],[1,25],[2,10]])for(const [col,mass] of [[0,40],[1,72],[2,92]]){
   const reading={weight_kg:150,height_cm:200,body_fat_pct:f,muscle_mass_kg:mass};
   const r=classifyBody(reading)!;assert.equal(r.row,row);assert.equal(r.col,col);assert.equal(r.type,BODY_TYPES[row][col]);
 }
});
test('boundary values use deterministic half-open ranges',()=>{
 assert.equal(classifyBody({weight_kg:100,height_cm:200,body_fat_pct:20,muscle_mass_kg:64})?.type,BODY_TYPES[1][1]);
 assert.equal(classifyBody({weight_kg:140,height_cm:200,body_fat_pct:30,muscle_mass_kg:88})?.type,BODY_TYPES[0][2]);
});
test('partial or inconsistent measurements never yield a body category',()=>{
 const v={weight_kg:80,height_cm:180,body_fat_pct:25,muscle_mass_kg:50};
 assert.equal(classifyBody({...v,height_cm:null}),null);
 assert.equal(classifyBody({...v,body_fat_pct:null}),null);
 assert.equal(classifyBody({...v,muscle_mass_kg:null}),null);
 assert.equal(classifyBody({...v,muscle_mass_kg:81}),null);
 assert.equal(classifyBody({...v,muscle_pct:90}),null);
 assert.equal(classifyBody({...v,muscle_mass_kg:70}),null);
 assert.ok(bodyConsistency({...v,muscle_pct:90}));
});
test('height and muscle mass can change the matrix independently from body fat',()=>{
 const baseline={weight_kg:100,height_cm:180,body_fat_pct:20,muscle_mass_kg:60};
 assert.equal(classifyBody(baseline)?.col,1);
 assert.equal(classifyBody({...baseline,muscle_mass_kg:48})?.col,0);
 assert.equal(classifyBody({...baseline,height_cm:200})?.col,0);
});

test('historical trends derive BMI and muscle percentage from raw same-date readings',()=>{const row={measured_on:'2025-01-01',weight_kg:80,height_cm:180,muscle_mass_kg:56};assert.equal(bodyTrend([row],'bmi')[0].value,24.69);assert.equal(bodyTrend([row],'muscle_pct')[0].value,70);});
