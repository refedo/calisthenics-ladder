import test from 'node:test';
import assert from 'node:assert/strict';
import {translate,parseLanguage,setLanguage,getLanguage,LANGUAGE_KEY,tr,dateLocale} from '../src/i18n.ts';
import {LEVELS,STRENGTH} from '../src/scoring.ts';
import {TABS} from '../src/nav.ts';

test('English is unchanged and navigation, levels and standard assessments have Arabic labels',()=>{
 for(const name of [...TABS.map(t=>t.label),...LEVELS,...STRENGTH.map(s=>s[1])]){
  assert.equal(translate(name,'en'),name);
  assert.match(translate(name,'ar'),/[\u0600-\u06ff]/);
 }
 assert.equal(translate('Home','ar'),'الرئيسية');
 assert.equal(translate('  Pull-ups ','ar'),'  العقلة ');
 assert.equal(translate('Beginner','ar'),'مبتدئ');
 assert.equal(translate('Unknown custom movement','ar'),'Unknown custom movement');
 assert.equal(translate('12 reps','ar'),'12 تكرارات');
 assert.match(translate('Higher fat · Lower muscle index','ar'),/دهون مرتفعة · مؤشر عضلات منخفض/);
 assert.equal(STRENGTH[1][0],'pull_ups');
 assert.equal(LEVELS[0],'Beginner');
});
test('language switching does not mutate keys, values, or object identities',()=>{
 try{
  assert.equal(parseLanguage('other'),'en');
  assert.equal(LANGUAGE_KEY,'cl-language-v1');
  setLanguage('ar');
  assert.equal(getLanguage(),'ar');
  assert.match(tr('Training'),/[\u0600-\u06ff]/);
  assert.equal(tr(40),40);
  const row={name:'Pull-ups',category:'Pull'};
  assert.equal(tr(row),row);
  assert.equal(row.name,'Pull-ups');
  assert.match(dateLocale(),/ca-gregory/);
  setLanguage('en');
  assert.equal(tr('Training'),'Training');
 }finally{setLanguage('en')}
});
