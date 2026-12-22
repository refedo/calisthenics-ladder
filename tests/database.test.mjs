import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {score,blankValues,STRENGTH,SKILLS} from '../src/scoring.ts';
const db=new PGlite();
await db.exec(`create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$; grant usage on schema auth to authenticated,anon; grant execute on function auth.uid() to authenticated,anon;`);
await db.exec(fs.readFileSync('supabase/schema.sql','utf8'));
const A='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', B='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
await db.query('insert into auth.users values ($1),($2)',[A,B]);
const keys=[...STRENGTH,...SKILLS].map(x=>x[0]);
const insert=async (user,date,v)=>db.query(`insert into public.assessments(user_id,tested_on,${keys.join(',')}) values (${Array.from({length:2+keys.length},(_,i)=>'$'+(i+1)).join(',')})`,[user,date,...keys.map(k=>v[k])]);
const zero=blankValues(),max=Object.fromEntries([...STRENGTH,...SKILLS].map(([k,,n])=>[k,n]));
await db.query('insert into public.profiles values($1,$2,true,now()),($3,$4,false,now())',[A,'Athlete A',B,'Athlete B']);
await insert(A,'2025-10-01',zero);await insert(A,'2025-11-01',max);await insert(B,'2025-11-02',max);
await db.query('insert into public.body_measurements(user_id,measured_on,weight_kg) values($1,$2,$3)',[B,'2025-11-02',80]);
await db.exec(fs.readFileSync('supabase/upgrade_body_composition.sql','utf8'));
assert.equal(Number((await db.query('select weight_kg from public.body_measurements')).rows[0].weight_kg),80);
const parity=(await db.query('select tested_on,public.ci_v1(a) ci from public.assessments a order by tested_on')).rows;
assert.deepEqual(parity.map(x=>x.ci),[score(zero).ci,score(max).ci,score(max).ci]);
await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub','${A}',false);`);
assert.equal((await db.query('select * from public.assessments')).rows.length,2);
assert.equal((await db.query('select * from public.body_measurements')).rows.length,0);
await db.query(`insert into public.body_measurements(user_id,measured_on,weight_kg,height_cm,bmi,body_fat_pct,muscle_mass_kg,muscle_pct,body_water_pct,visceral_fat,bone_mass_kg,bmr_kcal,protein_pct,subcutaneous_fat_pct,fat_level)
 values($1,'2025-11-03',77.35,179,24.14,17.5,59.1,76.41,58.2,7,3.1,1702,18.4,15,20)`,[A]);
let body=(await db.query('select * from public.body_measurements')).rows[0];
assert.equal(Number(body.weight_kg),77.35);
assert.equal(Number(body.body_fat_pct),17.5);
assert.equal(Number(body.height_cm),179);
assert.equal(Number(body.muscle_pct),76.41);
await db.query("insert into public.body_measurements(user_id,measured_on,muscle_pct) values($1,'2025-11-04',70)",[A]);
await db.query("insert into public.body_measurements(user_id,measured_on,body_fat_pct) values($1,'2025-11-05',0)",[A]);
for(const sql of [
  "insert into public.body_measurements(user_id,measured_on) values($1,'2025-11-06')",
  "insert into public.body_measurements(user_id,measured_on,body_fat_pct) values($1,'2025-11-06',101)",
  "insert into public.body_measurements(user_id,measured_on,muscle_pct) values($1,'2025-11-06',101)",
  "insert into public.body_measurements(user_id,measured_on,height_cm) values($1,'2025-11-06',0)",
]){
  await assert.rejects(db.query(sql,[A]));
}
await assert.rejects(db.query("insert into public.body_measurements(user_id,measured_on,bmi) values($1,'2025-11-06',25)",[B]));
await db.query("update public.body_measurements set body_fat_pct=18 where measured_on='2025-11-03'");
assert.equal(Number((await db.query("select body_fat_pct from public.body_measurements where measured_on='2025-11-03'")).rows[0].body_fat_pct),18);

assert.equal((await db.query('select * from public.profiles')).rows.length,1);
let board=(await db.query('select * from public.leaderboard')).rows;
assert.equal(board.length,1); assert.equal(board[0].display_name,'Athlete A'); assert.equal(board[0].score,100); assert.equal(board[0].improvement,100);
let denied=false;try{await insert(B,'2025-11-03',zero)}catch{denied=true}assert.equal(denied,true);
await db.exec(`select set_config('request.jwt.claim.sub','${B}',false);`);
assert.equal((await db.query('select * from public.assessments')).rows.length,1);
assert.equal((await db.query('select * from public.body_measurements')).rows.length,1);
assert.equal((await db.query('select muscle_pct from public.body_measurements')).rows[0].muscle_pct,null);
assert.equal((await db.query("update public.body_measurements set muscle_pct=50 where user_id=$1 returning id",[A])).rows.length,0);
await db.query('update public.profiles set share_leaderboard=true where id=$1',[B]);
assert.equal((await db.query('select * from public.leaderboard')).rows.length,2);
await db.exec("select set_config('request.jwt.claim.sub','',false)");
assert.equal((await db.query('select * from public.leaderboard')).rows.length,0);
await db.exec("reset role; set role anon; select set_config('request.jwt.claim.sub','',false)");
denied=false;try{await db.query('select * from public.leaderboard')}catch{denied=true}assert.equal(denied,true);
await assert.rejects(db.query('select * from public.body_measurements'));
console.log('Body composition upgrade and precision, SQL migration, score parity, two-account RLS, leaderboard opt-in and anonymous access denial passed.');
await db.close();

