import test from 'node:test';
import assert from 'node:assert/strict';
import {ESSENTIALS,dailyEssential} from '../src/essentials.ts';

test('athlete essentials cover recovery, sleep and food with habits and references',()=>{
 assert.deepEqual(ESSENTIALS.map(item=>item.id),['recovery','sleep','food','consistency','form','technique','injury']);
 for(const item of ESSENTIALS){
  assert.ok(item.why.length>0);
  assert.ok(item.habits.length>=3);
  assert.ok(item.source.url.startsWith('https://'));
 }
});
test('daily tips rotate through all seven pillars and handle an invalid date',()=>{
 const dates=Array.from({length:ESSENTIALS.length},(_,i)=>new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10));
 assert.equal(new Set(dates.map(date=>dailyEssential(date).id)).size,ESSENTIALS.length);
 assert.equal(dailyEssential('2026-12-23').id,dailyEssential('2026-12-30').id);
 assert.equal(dailyEssential('invalid').id,'recovery');
});
