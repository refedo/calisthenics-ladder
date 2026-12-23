import {LEVELS,BODY,deriveBodyNumbers} from './scoring.ts';
import type {BodyKey,Measurement} from './scoring.ts';
import type {Level} from './onboarding.ts';
import {parseBirthDate} from './age.ts';

export type Profile={
 display_name:string;share_leaderboard:boolean;onboarding_completed_at?:string|null;
 date_of_birth?:string|null;calisthenics_started_on?:string|null;needs_training_program?:boolean|null;expected_level?:Level|null;
};
export type ProfileSettings={
 display_name:string;share_leaderboard:boolean;date_of_birth:string|null;calisthenics_started_on:string|null;
 needs_training_program:boolean|null;expected_level:Level|null;
};
export type ProfileForm={
 name:string;share:boolean;birthDate:string;started:string;program:''|'yes'|'no';expected:Level|'';
};
export function profileForm(p:Profile):ProfileForm{
 return {name:p.display_name,share:p.share_leaderboard,birthDate:p.date_of_birth??'',started:p.calisthenics_started_on??'',
  program:p.needs_training_program==null?'':p.needs_training_program?'yes':'no',expected:p.expected_level??''};
}
export function parseProfileSettings(form:ProfileForm,today:string,demo=false):ProfileSettings{
 const name=form.name.trim();
 if(name.length<2||name.length>40)throw Error('Enter a display name between 2 and 40 characters.');
 if(form.started){
  const stamp=new Date(form.started+'T00:00:00Z');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(form.started)||!Number.isFinite(stamp.getTime())||
   stamp.toISOString().slice(0,10)!==form.started||form.started>today)
   throw Error('Enter a valid calisthenics start date that is not in the future.');
 }
 if(form.program!==''&&form.program!=='yes'&&form.program!=='no')throw Error('Choose a valid program preference.');
 if(form.expected&&!LEVELS.includes(form.expected))throw Error('Choose a valid target level.');
 return {display_name:name,share_leaderboard:demo?false:form.share,date_of_birth:parseBirthDate(form.birthDate,today),
  calisthenics_started_on:form.started||null,needs_training_program:form.program===''?null:form.program==='yes',
  expected_level:form.expected||null};
}
// Display the last known value for each field, not a synthetic same-day body
// snapshot. Each value retains its own measurement date and can be corrected
// through the existing dated measurement form.
export function profileBodyMetrics(rows:Measurement[]){
 const sorted=[...rows].sort((a,b)=>b.measured_on.localeCompare(a.measured_on)).map(row=>({...row,...deriveBodyNumbers(row)}));
 return BODY.flatMap(([key,label,unit])=>{
  const row=sorted.find(r=>typeof r[key]==='number'&&Number.isFinite(r[key]));
  return row?[{key:key as BodyKey,label,unit,value:row[key]!,date:row.measured_on}]:[];
 });
}
export function readDemoProfile(raw:string|null,today:string):Profile{
 const defaultProfile:Profile={display_name:'Demo athlete',share_leaderboard:false};
 if(!raw)return defaultProfile;
 try{
  const data=JSON.parse(raw) as Profile;
  return {...defaultProfile,...parseProfileSettings(profileForm(data),today,true)};
 }catch{return defaultProfile;}
}
