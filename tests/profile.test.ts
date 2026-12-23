import test from 'node:test';
import assert from 'node:assert/strict';
import {parseProfileSettings,profileForm,profileBodyMetrics,readDemoProfile} from '../src/profile.ts';
import type {Profile,ProfileForm} from '../src/profile.ts';
import {blankValues,score} from '../src/scoring.ts';

const today='2026-12-23';
const existing:Profile={display_name:'Athlete',share_leaderboard:true,onboarding_completed_at:'2026-10-01T01:00:00Z',expected_level:'Advanced',date_of_birth:'1990-12-24',calisthenics_started_on:'2026-06-01',needs_training_program:false};
test('profile edit uses only the allowed settings and keeps onboarding marker out of the update',()=>{
 const form=profileForm(existing);
 assert.deepEqual(form,{name:'Athlete',share:true,birthDate:'1990-12-24',started:'2026-06-01',program:'no',expected:'Advanced'});
 const patch=parseProfileSettings({...form,name:'  New name  ',share:false,program:'yes',expected:'Elite'},today);
 assert.deepEqual(patch,{display_name:'New name',share_leaderboard:false,date_of_birth:'1990-12-24',calisthenics_started_on:'2026-06-01',needs_training_program:true,expected_level:'Elite'});
 assert.ok(!('onboarding_completed_at' in patch));
 assert.ok(!('id' in patch));
 assert.ok(!('email' in patch));
});
test('profile fields preserve unknown preferences and can clear them explicitly',()=>{
 const unknown=profileForm({display_name:'Athlete',share_leaderboard:false});
 assert.deepEqual(unknown,{name:'Athlete',share:false,birthDate:'',started:'',program:'',expected:''});
 assert.deepEqual(parseProfileSettings(unknown,today),{display_name:'Athlete',share_leaderboard:false,date_of_birth:null,calisthenics_started_on:null,needs_training_program:null,expected_level:null});
});
test('profile rejects invalid names, future/invalid dates and invalid choices',()=>{
 const f=profileForm(existing);
 for(const patch of [{name:' '},{name:'a'},{name:'x'.repeat(41)},{started:'2026-12-24'},{started:'2026-02-31'},{started:'Bad Date'},{birthDate:'2026-12-24'},{birthDate:'2026-02-31'},{birthDate:'1899-12-31'},{expected:'Superman'},{program:'maybe'}]){
  assert.throws(()=>parseProfileSettings({...f,...patch} as ProfileForm,today));
 }
});
test('demo profile restores saved preferences but never publishes, and rejects malformed data',()=>{
 const restored=readDemoProfile(JSON.stringify(existing),today);
 assert.equal(restored.display_name,'Athlete');
 assert.equal(restored.expected_level,'Advanced');
 assert.equal(restored.date_of_birth,'1990-12-24');
 assert.equal(readDemoProfile(JSON.stringify({display_name:'Old demo',share_leaderboard:false}),today).date_of_birth,null);
 assert.equal(restored.share_leaderboard,false);
 assert.equal(restored.onboarding_completed_at,undefined);
 assert.equal(parseProfileSettings(profileForm(existing),today,true).share_leaderboard,false);
 assert.deepEqual(readDemoProfile('not json',today),{display_name:'Demo athlete',share_leaderboard:false});
 assert.deepEqual(readDemoProfile(JSON.stringify({display_name:'a'}),today),{display_name:'Demo athlete',share_leaderboard:false});
});
test('latest body values retain their exact dates across partial check-ins; no synthetic snapshot',()=>{
 const rows=[
  {measured_on:'2026-10-10',weight_kg:85,height_cm:175,waist_cm:100},
  {measured_on:'2026-11-10',weight_kg:82,waist_cm:97},
  {measured_on:'2026-12-10',body_fat_pct:21},
 ];
 const list=profileBodyMetrics(rows);
 assert.deepEqual(list.find(m=>m.key==='weight_kg'),{key:'weight_kg',label:'Weight',unit:'kg',value:82,date:'2026-11-10'});
 assert.equal(list.find(m=>m.key==='height_cm')?.date,'2026-10-10');
 assert.equal(list.find(m=>m.key==='body_fat_pct')?.date,'2026-12-10');
 assert.equal(list.find(m=>m.key==='bmi')?.date,'2026-10-10');
 assert.equal(list.find(m=>m.key==='muscle_mass_kg'),undefined);
 assert.equal(rows[0].weight_kg,85);
 assert.deepEqual(profileBodyMetrics([]),[]);
});
test('changing a target level or birth date cannot manually change assessed CI or skill achievements',()=>{
 const values=blankValues();
 const before=score(values);
 parseProfileSettings({...profileForm(existing),expected:'Elite',birthDate:'2000-12-23'},today);
 assert.equal(parseProfileSettings({...profileForm(existing),birthDate:''},today).date_of_birth,null);
 assert.deepEqual(score(values),before);
});
