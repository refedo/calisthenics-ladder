import {test} from 'node:test';
import assert from 'node:assert/strict';
import { blankValues,score,nextSkill,monthly,previousMonth,STRENGTH,SKILLS } from '../src/scoring.ts';
test('zero score, beginner',()=>assert.deepEqual(score(blankValues()),{ci:0,level:'Beginner',raw:0,gate:'Beginner',push:0,pull:0,skills:0}));
test('all anchors give elite',()=>{const v=blankValues();for(const [k,,cap] of [...STRENGTH,...SKILLS])v[k]=cap;assert.equal(score(v).ci,100);assert.equal(score(v).level,'Elite');});
test('gate prevents push-only athlete advancing',()=>{const v={...blankValues(),push_ups:100,dips:100,diamond_push_ups:100,pike_push_ups:100};assert.equal(score(v).raw,30);assert.equal(score(v).ci,24);});
test('skills are capped and do not exceed 100',()=>{const v=blankValues();for(const [k] of [...STRENGTH,...SKILLS])v[k]=1000;assert.equal(score(v).ci,100);});
test('roadmap suggests fundamentals if none ready',()=>assert.equal(nextSkill(blankValues())?.key,'l_sit'));
test('monthly snapshots take latest date and preserve gaps',()=>{const rows=[{d:'2026-01-02'},{d:'2026-03-01'},{d:'2026-01-20'}];assert.deepEqual(monthly(rows,r=>r.d).map(r=>r.d),['2026-01-20','2026-03-01']);assert.equal(previousMonth('2026-01-20'),'2025-12');});
