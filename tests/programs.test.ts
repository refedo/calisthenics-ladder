import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DEMO_PROGRAMS,programItems,addProgramItems,parseProgramImport,validateProgram,exerciseLibrary} from '../src/programs.ts';
test('Program import always creates drafts and rejects duplicate template identifiers',()=>{
 const row=DEMO_PROGRAMS[0];
 assert.equal(parseProgramImport(JSON.stringify({format:'calisthenics-ladder-programs-v1',sessions:[row]}))[0].published,false);
 assert.throws(()=>parseProgramImport(JSON.stringify({format:'calisthenics-ladder-programs-v1',sessions:[row,row]})));
 assert.throws(()=>parseProgramImport(JSON.stringify({format:'calisthenics-ladder-programs-v1',sessions:[row,{...row,id:'second'}]})));
});
test('Unconfirmed targets cannot be published; category focus and invalid dates are rejected',()=>{
 const row=DEMO_PROGRAMS[0];
 assert.throws(()=>validateProgram({...row,exercises:[{...row.exercises[0],target:'Not recorded'}]}));
 assert.throws(()=>validateProgram({...row,source_on:'2026-02-30'}));
 assert.throws(()=>validateProgram({...row,exercises:[{...row.exercises[0],focus:'Calves'}]}));
 assert.equal(validateProgram({...row,published:false,exercises:[{...row.exercises[0],target:''}]}).published,false);
});
test('Copying planned targets never creates completed or actual performance data and repeated imports do not duplicate entries',()=>{
 const t=DEMO_PROGRAMS[0];let n=0;const id=()=>String(++n);
 const items=programItems(t,id);
 assert.equal(items[0].target,t.exercises[0].target);assert.ok(items.every(i=>!i.done&&i.sets===null&&i.details===''));
 const completed={...items[0],done:true,sets:2,details:'6 reps'};
 const merged=addProgramItems([completed],t,id);
 assert.equal(merged.length,t.exercises.length);assert.deepEqual(merged[0],completed);
 assert.deepEqual(addProgramItems(merged,t,id),merged);
 assert.equal(exerciseLibrary([t,t]).length,t.exercises.length);
});

import {archivedProgramsForDate} from '../src/programs.ts';
test('Calendar resolves only published templates on the exact source date, supporting multiple sessions without logging them',()=>{
 const row=DEMO_PROGRAMS[0],source_on='2026-12-14';
 const first={...row,id:'example-a',source_on,exercises:[{...row.exercises[0],target:'3 × 10 reps'}]};
 const extra={...row,id:'example-b',source_on};
 const matches=archivedProgramsForDate([extra,{...row,id:'draft',source_on,published:false},row,first],source_on);
 assert.deepEqual(matches.map(t=>t.id),['example-a','example-b']);
 assert.deepEqual(archivedProgramsForDate(matches,'2026-12-15'),[]);
 assert.equal(programItems(first)[0].planned_reps,30);
 assert.equal(programItems(first)[0].actual_reps,null);
 assert.equal(programItems(first)[0].done,false);
});
