import test from 'node:test';
import assert from 'node:assert/strict';
import {ageInYears,parseBirthDate,validBirthDate} from '../src/age.ts';

const today='2026-12-23';
test('completed calendar years update exactly on the birthday',()=>{
 assert.equal(ageInYears('1990-12-24',today),35);
 assert.equal(ageInYears('1990-12-23',today),36);
 assert.equal(ageInYears('1990-12-22',today),36);
 assert.equal(ageInYears('1990-12-24','2026-12-24'),36);
});
test('leap-day birthdays and invalid calendar values are deterministic',()=>{
 assert.equal(ageInYears('2000-02-29','2026-02-28'),25);
 assert.equal(ageInYears('2000-02-29','2026-03-01'),26);
 assert.equal(ageInYears('2000-02-29','2028-02-29'),28);
 for(const bad of ['1900-02-29','2026-02-29','2026-04-31','2026-12-24','1899-12-31','12/23/1990','2026-1-1','invalid']){
  assert.equal(validBirthDate(bad,today),false);
  assert.equal(ageInYears(bad,today),null);
  assert.throws(()=>parseBirthDate(bad,today));
 }
});
test('missing date is optional, not age zero, and boundaries match the database',()=>{
 assert.equal(parseBirthDate('',today),null);
 assert.equal(ageInYears(null,today),null);
 assert.equal(ageInYears(undefined,today),null);
 assert.equal(ageInYears('',today),null);
 assert.equal(parseBirthDate('1900-01-01',today),'1900-01-01');
 assert.equal(ageInYears(today,today),0);
});
