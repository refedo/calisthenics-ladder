import {ALL_SKILLS,score} from './scoring.ts';
import type {SkillKey,Assessment,Values} from './scoring.ts';
import {normalizedExercise,repNumber} from './training.ts';
import type {TrainingSession,TrainingItem,SkillResult} from './training.ts';
import type {ProgramExercise,ProgramTemplate} from './programs.ts';

export type SkillMetric={name:string;unit:'reps'|'sec';bothSides?:boolean;category:ProgramExercise['category'];focus:string;aliases?:string[]};
export type Milestone=SkillMetric&{label:string;target:number;assessmentKey?:SkillKey};
const m=(label:string,name:string,target:number,unit:SkillMetric['unit'],category:SkillMetric['category']='Other',focus='Skill practice',bothSides=false,assessmentKey?:SkillKey,aliases?:string[]):Milestone=>({label,name,target,unit,category,focus,bothSides,assessmentKey,aliases});
export const MILESTONES:Record<SkillKey,Milestone[]>={
 l_sit:[
  m('Seated compression','Seated leg lifts',10,'reps','Core','Abdominals'),
  m('Supported tuck','Supported tuck sit',15,'sec','Core','Abdominals'),
  m('One-leg L-sit','One-leg L-sit',10,'sec','Core','Abdominals',true),
  m('Full L-sit','L-sit',15,'sec','Core','Abdominals',false,'l_sit')],
 handstand:[
  m('Wall-facing hold','Wall handstand hold',30,'sec','Push','Shoulders',false,undefined,['Wall-facing handstand hold']),
  m('Wall balance (heel pulls)','Wall balance drills',5,'reps'),
  m('Freestanding handstand','Handstand',5,'sec','Other','Skill practice',false,'handstand',['Freestanding handstand']),
  m('Controlled handstand','Handstand',15,'sec','Other','Skill practice',false,'handstand',['Freestanding handstand'])],
 muscle_up:[
  m('High pull','High pull-ups',5,'reps','Pull','Lats',false,undefined,['Chest-to-bar pull-ups','Explosive high pull-ups']),
  m('Straight-bar dip','Straight bar dips',10,'reps','Push','Lower chest'),
  m('Assisted transition','Muscle-up transition drill',5,'reps'),
  m('Strict bar muscle-up','Muscle-up',1,'reps','Other','Skill practice',false,'muscle_up',['Strict muscle-up','Strict bar muscle-up'])],
 back_lever:[
  m('Supported tuck','Supported tuck back lever',10,'sec'),
  m('Advanced tuck','Advanced tuck back lever',10,'sec'),
  m('One-leg or straddle','Straddle back lever',8,'sec','Other','Skill practice',false,undefined,['One-leg back lever']),
  m('Full back lever','Back lever',5,'sec','Other','Skill practice',false,'back_lever',['Full back lever'])],
 front_lever:[
  m('Tuck lever','Tuck front lever hold',15,'sec','Other','Skill practice',false,undefined,['Tuck front lever']),
  m('Advanced tuck','Advanced tuck front lever',10,'sec'),
  m('One-leg or straddle','Straddle front lever',8,'sec','Other','Skill practice',false,undefined,['One-leg front lever']),
  m('Full front lever','Front lever',5,'sec','Other','Skill practice',false,'front_lever',['Full front lever'])],
 human_flag:[
  m('Supported vertical flag','Supported vertical flag',10,'sec','Other','Skill practice',true),
  m('Tuck flag','Tuck human flag',8,'sec','Other','Skill practice',true,undefined,['Tuck flag']),
  m('Straddle flag','Straddle human flag',5,'sec','Other','Skill practice',true,undefined,['Straddle flag']),
  m('Full human flag','Human flag',5,'sec','Other','Skill practice',false,'human_flag',['Full human flag'])],
 planche:[
  m('Planche lean','Planche lean',20,'sec'),
  m('Tuck planche','Tuck planche',10,'sec'),
  m('Advanced tuck or straddle','Straddle planche',8,'sec','Other','Skill practice',false,undefined,['Advanced tuck planche']),
  m('Full planche','Planche',3,'sec','Other','Skill practice',false,'planche',['Full planche'])],
 handstand_push_up:[
  m('Elevated pike push-ups','Elevated pike push-ups',10,'reps','Push','Shoulders'),
  m('Wall handstand push-ups','Wall handstand push-ups',5,'reps','Push','Shoulders'),
  m('Controlled assisted negative','Assisted handstand push-up negative',3,'reps','Push','Shoulders'),
  m('Freestanding handstand push-up','Handstand push-up',1,'reps','Push','Shoulders',false,'handstand_push_up',['Freestanding handstand push-ups'])],
 one_arm_pull_up:[
  m('Archer pull-up','Archer pull-ups',5,'reps','Pull','Lats',true),
  m('Offset assisted pull','Offset assisted pull-ups',5,'reps','Pull','Lats',true),
  m('Assisted one-arm pull-up','Assisted one-arm pull-ups',3,'reps','Pull','Lats',true),
  m('Strict one-arm pull-up','One-arm pull-up',1,'reps','Pull','Lats',false,'one_arm_pull_up',['Strict one-arm pull-up'])],
 one_arm_handstand:[
  m('Weight shifts','Handstand weight shifts',10,'sec','Other','Skill practice',true),
  m('Fingertip-assisted','Fingertip-assisted handstand',8,'sec','Other','Skill practice',true),
  m('Assisted one-arm balance','Assisted one-arm handstand',5,'sec','Other','Skill practice',true),
  m('Freestanding one-arm handstand','One-arm handstand',3,'sec','Other','Skill practice',false,'one_arm_handstand',['Freestanding one-arm handstand'])],
};
// Supporting drills also have measurable quality goals. Their scores never replace the skill itself.
export const SUPPORT_GOALS:Partial<Record<SkillKey,Milestone[]>>={
 front_lever:[m('Scapular pull-ups','Scapular pull-ups',10,'reps','Pull','Lats'),m('Tuck front lever rows','Tuck front lever rows',8,'reps','Pull','Upper back'),m('Hollow hold','Hollow hold',30,'sec','Core','Abdominals')],
 back_lever:[m('Hollow hold','Hollow hold',30,'sec','Core','Abdominals')],
 human_flag:[m('Side plank','Side plank',30,'sec','Core','Obliques',true),m('Hanging oblique raises','Hanging oblique raises',8,'reps','Core','Obliques',true)],
 planche:[m('Pseudo planche push-ups','Pseudo planche push-ups',10,'reps','Push','Upper chest'),m('Hollow hold','Hollow hold',30,'sec','Core','Abdominals')],
 handstand_push_up:[m('Wall handstand hold','Wall handstand hold',45,'sec','Push','Shoulders')],
 one_arm_handstand:[m('Handstand shoulder taps','Handstand shoulder taps',5,'reps','Push','Shoulders',true)],
};
const movementKey=(name:string)=>normalizedExercise(name).replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();
const specs=[...Object.values(MILESTONES).flat(),...Object.values(SUPPORT_GOALS).flat()];
const matches=(spec:SkillMetric,name:string)=>[spec.name,...(spec.aliases??[])].some(n=>movementKey(n)===movementKey(name));
export const skillMetricForMovement=(name:string)=>specs.find(s=>matches(s,name));
export const SKILL_MOVEMENTS:ProgramExercise[]=Array.from(new Map(specs.flatMap(s=>[s.name,...(s.aliases??[])].map(name=>[movementKey(name),{name,category:s.category,focus:s.focus,target:'',block:'Skill technique'}] as const))).values());
const metricNumber=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=1000;
export function validSkillResult(result:unknown):result is SkillResult{
 if(!result||typeof result!=='object')return false;
 const r=result as SkillResult;
 return (r.unit==='reps'||r.unit==='sec')&&metricNumber(r.value)&&(r.other_side==null||metricNumber(r.other_side));
}
export function recordedMetric(item:TrainingItem,spec:SkillMetric):number|null{
 if(!item.done||item.category==='Aerobic'||!matches(spec,item.name))return null;
 const r=item.skill_result;
 if(validSkillResult(r)&&r.unit===spec.unit){
  if(spec.bothSides)return metricNumber(r.other_side)?Math.min(r.value,r.other_side):null;
  return r.other_side==null?r.value:Math.max(r.value,r.other_side);
 }
 // A legacy total is only a best set if the athlete actually recorded one set.
 // Never use a planned count, total across multiple sets, or free-text hold time.
 if(spec.unit==='reps'&&!spec.bothSides&&item.sets===1){const n=repNumber(item.actual_reps);return metricNumber(n)?n:null;}
 return null;
}
export function milestoneEvidence(spec:Milestone,rows:TrainingSession[],assessment?:Values){
 let best:number|null=null,date:string|null=null,source:'Training'|'Assessment'|null=null;
 const practice=new Set<string>();
 const a=spec.assessmentKey&&assessment?assessment[spec.assessmentKey]:null;
 if(metricNumber(a)){best=a;source='Assessment';}
 for(const row of rows)for(const item of row.items){
  if(item.done&&item.category!=='Aerobic'&&matches(spec,item.name))practice.add(row.trained_on);
  const n=recordedMetric(item,spec);
  if(n!==null&&(best===null||n>best||(n===best&&source==='Training'&&row.trained_on>(date??'')))){best=n;date=row.trained_on;source='Training';}
 }
 return {best,date,source,met:best!==null&&best>=spec.target,practiceSessions:practice.size,lastPractice:[...practice].sort().at(-1)??null};
}
export function checkpointStatus(key:SkillKey,rows:TrainingSession[],assessment?:Values){
 return MILESTONES[key].map((spec,index)=>({...spec,index,...milestoneEvidence(spec,rows,assessment)}));
}
export function withTrainingSkills(assessment:Assessment|undefined,rows:TrainingSession[]):Assessment|undefined{
 if(!assessment)return assessment;
 // Roadmap unlocks may use an actual full skill result; CI still scores assessment only.
 const v={...assessment};
 for(const [key] of ALL_SKILLS){
  const full=MILESTONES[key].at(-1)!;
  const {best}=milestoneEvidence(full,rows,assessment);
  if(best!==null)v[key]=best;
 }
 return v;
}
export function milestoneWorkout(assessment:Assessment,key:SkillKey,index:number,ci:Values=assessment):ProgramTemplate{
 const s=MILESTONES[key][index];
 const skill=ALL_SKILLS.find(x=>x[0]===key)![1];
 const goal=s.target+' '+s.unit+(s.bothSides?' each side':'');
 return {id:'milestone-'+key+'-'+index,theme:'milestone-'+key+'-'+index,title:skill+' · '+s.label,collection:'Skills Roadmap',level:score(ci).level,source_on:null,weekday:null,published:true,notes:'Log a clean result from practice you can already perform. The milestone is a goal, not a direction to attempt an unsafe progression.',exercises:[{name:s.name,category:s.category,focus:s.focus,target:'Record best '+(s.unit==='sec'?'hold':'set')+' · goal '+goal,block:'Skill milestone'}]};
}
