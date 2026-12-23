import test from 'node:test';
import assert from 'node:assert/strict';
import {MILESTONES} from '../src/skillMilestones.ts';
import {PLANCHE_HORIZONS} from '../src/journeyHorizons.ts';
test('every trackable planche rung has a conceptual cumulative time range; the risky mastery feat is not a scored or prescribed rung',()=>{
 assert.deepEqual(Object.keys(PLANCHE_HORIZONS),MILESTONES.planche.map(s=>s.name));
 assert.equal(MILESTONES.planche.at(-1)!.name,'Planche');
 assert.ok(Object.values(MILESTONES).flat().every(s=>!/two.finger/i.test(s.name)));
});
