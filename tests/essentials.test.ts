import test from 'node:test';
import assert from 'node:assert/strict';
import {ESSENTIALS,dailyEssential} from '../src/essentials.ts';

test('athlete essentials cover recovery, sleep and food with habits and references',()=>{
 assert.deepEqual(ESSENTIALS.map(item=>item.id),['recovery','sleep','food']);
 for(const item of ESSENTIALS){
  assert.ok(item.why.length>0);
  assert.ok(item.habits.length>=3);
  assert.ok(item.source.url.startsWith('https://'));
 }
});
test('daily tips rotate through all three pillars and handle an invalid date',()=>{
 const dates=['2026-12-23','2026-12-24','2026-12-25'];
 assert.equal(new Set(dates.map(date=>dailyEssential(date).id)).size,3);
 assert.equal(dailyEssential('2026-12-23').id,dailyEssential('2026-12-26').id);
 assert.equal(dailyEssential('invalid').id,'recovery');
});
