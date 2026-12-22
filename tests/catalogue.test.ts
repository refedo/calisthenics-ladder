import test from 'node:test';
import assert from 'node:assert/strict';
import {CATALOGUE} from '../src/catalogue.ts';
import {exerciseLibrary,exercisesFor} from '../src/programs.ts';
import {FOCUSES,normalizedExercise} from '../src/training.ts';

test('every Push, Pull, Legs and Core focus has a good choice of exercises',()=>{
 const library=exerciseLibrary([]);
 for(const category of ['Push','Pull','Legs','Core'] as const)
  for(const focus of FOCUSES[category].filter(f=>f!=='General'))
   assert.ok(exercisesFor(library,category,focus).length>=8,category+' '+focus);
});
test('Push offers lower chest',()=>assert.ok(FOCUSES.Push.includes('Lower chest')));
test('catalogue names are unique and each focus is valid',()=>{
 const names=CATALOGUE.map(e=>normalizedExercise(e.name));
 assert.equal(new Set(names).size,names.length,names.filter((n,i)=>names.indexOf(n)!==i).join());
 for(const e of CATALOGUE)assert.ok(FOCUSES[e.category].includes(e.focus),e.name);
});
test('the list follows the category and focus, General shows the whole category',()=>{
 const library=exerciseLibrary([]);
 assert.ok(exercisesFor(library,'Push','Triceps').every(e=>e.category==='Push'&&e.focus==='Triceps'));
 assert.equal(exercisesFor(library,'Push','General').length,library.filter(e=>e.category==='Push').length);
});
