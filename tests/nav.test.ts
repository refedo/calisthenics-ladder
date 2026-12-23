import test from 'node:test';
import assert from 'node:assert/strict';
import {TABS,tabOf,titleOf} from '../src/nav.ts';

test('the navigation has five tabs including Profile',()=>{
 assert.deepEqual(TABS.map(t=>t.label),['Home','Train','Progress','Ranks','Profile']);
});
test('every screen belongs to one tab',()=>{
 const expected={Dashboard:'Home',Essentials:'Home',Training:'Train',Programs:'Train',Exercises:'Train',Progress:'Progress',Tests:'Progress',Roadmap:'Progress',Assessment:'Progress',Leaderboard:'Ranks',Profile:'Profile',Updates:'Home'} as const;
 for(const [page,tab] of Object.entries(expected))assert.equal(tabOf(page as keyof typeof expected).label,tab,page);
});
test('the assessment form keeps its own title, other screens use the tab name',()=>{
 assert.equal(titleOf('Assessment'),'Assessment');
 assert.equal(titleOf('Roadmap'),'Progress');
 assert.equal(titleOf('Dashboard'),'Home');
 assert.equal(titleOf('Profile'),'Profile');
 assert.equal(titleOf('Essentials'),'Athlete Essentials');
 assert.equal(titleOf('Updates'),"What's New");
 assert.ok(TABS[0].sections.some(([page,label])=>page==='Updates'&&label==="What's New"));
});
