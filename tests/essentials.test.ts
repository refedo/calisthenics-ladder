import test from 'node:test';
import assert from 'node:assert/strict';
import {ESSENTIALS,dailyEssential} from '../src/essentials.ts';

test('athlete essentials cover warming up, recovery, sleep and food with habits and references',()=>{
 assert.deepEqual(ESSENTIALS.map(item=>item.id),['warmup','recovery','sleep','food','consistency','form','technique','injury']);
 for(const item of ESSENTIALS){
  assert.ok(item.why.length>0);
  assert.ok(item.habits.length>=3);
  assert.ok(item.source.url.startsWith('https://'));
 }
});
test('daily tips rotate through all eight pillars and handle an invalid date',()=>{
 const dates=Array.from({length:ESSENTIALS.length},(_,i)=>new Date(Date.UTC(2026,11,23+i)).toISOString().slice(0,10));
 assert.equal(new Set(dates.map(date=>dailyEssential(date).id)).size,ESSENTIALS.length);
 assert.equal(dailyEssential('2026-12-23').id,dailyEssential('2026-12-31').id);
 assert.equal(dailyEssential('invalid').id,'warmup');
});

test('warm-up emphasizes general movement, dynamic mobility, specific rehearsal and gradual readiness',()=>{
 const item=ESSENTIALS.find(item=>item.id==='warmup')!;
 assert.match(item.habits[0],/easy movement/i);
 assert.match(item.habits[1],/dynamic mobility/i);
 assert.match(item.habits[2],/planche.*handstand.*levers.*muscle-ups/i);
 assert.match(item.habits[3],/10–15 minutes as a starting example/);
 assert.match(item.why,/cannot guarantee injury prevention/);
 assert.match(item.habits[3],/Stop or regress painful movements/);
});
