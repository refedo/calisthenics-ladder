import {ALL_SKILLS,ROADMAP,STRENGTH,score} from './scoring.ts';
import type {SkillKey,StrengthKey,Assessment,Values} from './scoring.ts';
import {normalizedExercise,repNumber} from './training.ts';
import type {TrainingSession,TrainingItem,SkillResult} from './training.ts';
import type {ProgramExercise,ProgramTemplate} from './programs.ts';

export type SkillMetric={name:string;unit:'reps'|'sec';bothSides?:boolean;category:ProgramExercise['category'];focus:string;aliases?:string[];quality?:'assisted'|'momentum'|'strict';minAddedLoadRatio?:number;formCue?:string};
export type Milestone=SkillMetric&{label:string;target:number;assessmentKey?:SkillKey|StrengthKey|'squat_reps';optional?:boolean};
const m=(label:string,name:string,target:number,unit:SkillMetric['unit'],category:SkillMetric['category']='Other',focus='Skill practice',bothSides=false,assessmentKey?:Milestone['assessmentKey'],aliases?:string[]):Milestone=>({label,name,target,unit,category,focus,bothSides,assessmentKey,aliases});
const band=(label:string,name:string,target:number,unit:SkillMetric['unit'],category:SkillMetric['category']='Other',focus='Skill practice'):Milestone=>({...m(label,name,target,unit,category,focus),quality:'assisted'});
const strict=(spec:Milestone):Milestone=>({...spec,quality:'strict'});
const bilateral=(spec:Milestone):Milestone=>({...spec,bothSides:true});
export type FoundationKey='push_ups'|'pull_ups'|'chin_ups'|'dips'|'squat_reps';
export const FOUNDATIONS:Record<FoundationKey,{label:string;form:string;stages:Milestone[]}>={
 push_ups:{label:'Push-up',form:'Straight body, controlled chest lowering to a consistent depth, then full arm extension.',stages:[
  m('Incline push-up','Incline push-ups',5,'reps','Push','Lower chest'),
  m('Controlled negative','Negative push-ups',3,'reps','Push','Chest'),
  strict(m('First clean push-up','Push-ups',1,'reps','Push','Chest',false,'push_ups'))]},
 pull_ups:{label:'Pull-up',form:'Start from a controlled long-arm hang, pull chin above the bar without swinging, then lower smoothly.',stages:[
  band('Band-assisted pull-up','Band-assisted pull-ups',3,'reps','Pull','Lats'),
  m('Top-position hold','Pull-up hold',5,'sec','Pull','Lats'),
  m('Controlled negative','Negative pull-ups',3,'reps','Pull','Lats'),
  strict(m('First clean pull-up','Pull-ups',1,'reps','Pull','Lats',false,'pull_ups'))]},
 chin_ups:{label:'Chin-up',form:'Use an underhand grip, controlled full comfortable range, and no leg drive.',stages:[
  band('Band-assisted chin-up','Band-assisted chin-ups',3,'reps','Pull','Biceps'),
  m('Top-position hold','Chin-up hold',5,'sec','Pull','Biceps'),
  m('Controlled negative','Negative chin-ups',3,'reps','Pull','Biceps'),
  strict(m('First clean chin-up','Chin-ups',1,'reps','Pull','Biceps',false,'chin_ups'))]},
 dips:{label:'Dip',form:'Stable shoulders, controlled pain-free depth, then press back to supported straight arms. No bounce.',stages:[
  m('Supported hold','Dip support hold',5,'sec','Push','Triceps'),
  band('Band-assisted dip','Band-assisted dips',3,'reps','Push','Triceps'),
  m('Controlled negative','Negative dips',3,'reps','Push','Triceps'),
  strict(m('First clean dip','Dips',1,'reps','Push','Triceps',false,'dips'))]},
 squat_reps:{label:'Squat',form:'Feet stable, knees tracking comfortably, controlled depth and return to standing without losing balance.',stages:[
  m('Supported squat','Supported squats',5,'reps','Legs','Quads'),
  m('Paused squat','Pause squats',3,'reps','Legs','Quads'),
  strict(m('First clean squat','Bodyweight squats',1,'reps','Legs','Quads',false,'squat_reps'))]},
};
export const MILESTONES:Record<SkillKey,Milestone[]>={
 l_sit:[
  m('Seated compression','Seated leg lifts',10,'reps','Core','Abdominals'),
  m('Supported tuck','Supported tuck sit',15,'sec','Core','Abdominals'),
  band('Band-assisted tuck','Band-assisted tuck L-sit',5,'sec','Core','Abdominals'),
  m('Tuck L-sit','Tuck L-sit',10,'sec','Core','Abdominals'),
  bilateral(band('Band-assisted one-leg L-sit','Band-assisted one-leg L-sit',5,'sec','Core','Abdominals')),
  m('One-leg L-sit','One-leg L-sit',10,'sec','Core','Abdominals',true),
  band('Band-assisted full hold','Band-assisted L-sit',5,'sec','Core','Abdominals'),
  m('Full L-sit','L-sit',15,'sec','Core','Abdominals',false,'l_sit')],
 handstand:[
  m('Wall-facing hold','Wall handstand hold',30,'sec','Push','Shoulders',false,undefined,['Wall-facing handstand hold']),
  m('Wall balance (heel pulls)','Wall balance drills',5,'reps'),
  m('Freestanding handstand','Handstand',5,'sec','Other','Skill practice',false,'handstand',['Freestanding handstand']),
  m('Controlled handstand','Handstand',15,'sec','Other','Skill practice',false,'handstand',['Freestanding handstand'])],
 muscle_up:[
  strict(m('Strict pull-up foundation','Pull-ups',10,'reps','Pull','Lats',false,'pull_ups')),
  {...strict(m('Clean weighted pull-ups','Weighted pull-ups',5,'reps','Pull','Lats')),minAddedLoadRatio:.1,formCue:'Controlled full comfortable range, chin over the bar, no leg drive. Record the actual load for the same set.'},
  {...band('Band-assisted chest-to-bar high pull','Band-assisted high pull-ups',5,'reps','Pull','Lats'),aliases:['Band-assisted chest-to-bar pull-ups','Band-assisted chest to bar pull-ups'],formCue:'Count only controlled reps reaching chest-to-bar height. Do not launch from the band.'},
  {...strict(m('Strict chest-to-bar high pull','High pull-ups',5,'reps','Pull','Lats',false,undefined,['Chest-to-bar pull-ups','Explosive high pull-ups'])),formCue:'From a controlled hang, reach chest-to-bar height without leg drive or assistance.'},
  {...strict(m('Straight-bar dip','Straight bar dips',10,'reps','Push','Lower chest')),formCue:'Stable bar support, comfortable controlled depth and full supported arm extension; no bouncing.'},
  m('Assisted transition','Muscle-up transition drill',5,'reps'),
  band('Band-assisted muscle-up','Band-assisted muscle-up',1,'reps'),
  {...m('Kipping muscle-up (optional)','Kipping muscle-up',1,'reps'),quality:'momentum',optional:true},
  {...m('Strict bar muscle-up','Muscle-up',1,'reps','Other','Skill practice',false,'muscle_up',['Strict muscle-up','Strict bar muscle-up','Clean muscle-up']),formCue:'Unassisted pull, controlled turnover and full support above the bar; no kick or kip.'}],
 back_lever:[
  m('Supported tuck','Supported tuck back lever',10,'sec'),
  band('Band-assisted tuck','Band-assisted tuck back lever',5,'sec'),
  m('Tuck back lever','Tuck back lever',10,'sec'),
  band('Band-assisted advanced tuck','Band-assisted advanced tuck back lever',5,'sec'),
  m('Advanced tuck','Advanced tuck back lever',10,'sec'),
  band('Band-assisted one-leg or straddle','Band-assisted straddle back lever',5,'sec'),
  m('One-leg or straddle','Straddle back lever',8,'sec','Other','Skill practice',false,undefined,['One-leg back lever']),
  band('Band-assisted full hold','Band-assisted back lever',5,'sec'),
  m('Full back lever','Back lever',5,'sec','Other','Skill practice',false,'back_lever',['Full back lever'])],
 front_lever:[
  band('Band-assisted tuck','Band-assisted tuck front lever',5,'sec'),
  m('Tuck lever','Tuck front lever hold',15,'sec','Other','Skill practice',false,undefined,['Tuck front lever']),
  band('Band-assisted advanced tuck','Band-assisted advanced tuck front lever',5,'sec'),
  m('Advanced tuck','Advanced tuck front lever',10,'sec'),
  band('Band-assisted one-leg or straddle','Band-assisted straddle front lever',5,'sec'),
  m('One-leg or straddle','Straddle front lever',8,'sec','Other','Skill practice',false,undefined,['One-leg front lever']),
  band('Band-assisted full hold','Band-assisted front lever',5,'sec'),
  m('Full front lever','Front lever',5,'sec','Other','Skill practice',false,'front_lever',['Full front lever'])],
 human_flag:[
  m('Supported vertical flag','Supported vertical flag',10,'sec','Other','Skill practice',true),
  {...band('Band-assisted tuck flag','Band-assisted tuck human flag',5,'sec'),bothSides:true},
  m('Tuck flag','Tuck human flag',8,'sec','Other','Skill practice',true,undefined,['Tuck flag']),
  bilateral(band('Band-assisted straddle flag','Band-assisted straddle human flag',5,'sec')),
  m('Straddle flag','Straddle human flag',5,'sec','Other','Skill practice',true,undefined,['Straddle flag']),
  {...band('Band-assisted full hold','Band-assisted human flag',5,'sec'),bothSides:true},
  m('Full human flag','Human flag',5,'sec','Other','Skill practice',false,'human_flag',['Full human flag'])],
 planche:[
  m('Frog hold','Frog hold',10,'sec','Other','Skill practice',false,undefined,['Frog stand']),
  m('Planche lean','Planche lean',20,'sec'),
  band('Band-assisted tuck','Band-assisted tuck planche',5,'sec'),
  m('Tuck planche','Tuck planche',10,'sec'),
  band('Band-assisted advanced tuck','Band-assisted advanced tuck planche',5,'sec'),
  m('Advanced tuck planche','Advanced tuck planche',8,'sec'),
  band('Band-assisted straddle','Band-assisted straddle planche',5,'sec'),
  m('Straddle planche','Straddle planche',8,'sec'),
  band('Band-assisted full hold','Band-assisted planche',5,'sec'),
  m('Full planche','Planche',3,'sec','Other','Skill practice',false,'planche',['Full planche'])],
 handstand_push_up:[
  m('Elevated bike push-ups','Elevated bike push-ups',10,'reps','Push','Shoulders'),
  m('Wall handstand push-ups','Wall handstand push-ups',5,'reps','Push','Shoulders'),
  m('Controlled assisted negative','Assisted handstand push-up negative',3,'reps','Push','Shoulders'),
  m('Freestanding handstand push-up','Handstand push-up',1,'reps','Push','Shoulders',false,'handstand_push_up',['Freestanding handstand push-ups'])],
 one_arm_pull_up:[
  m('Archer pull-up','Archer pull-ups',5,'reps','Pull','Lats',true),
  m('Offset assisted pull','Offset assisted pull-ups',5,'reps','Pull','Lats',true),
  m('Assisted one-arm pull-up','Assisted one-arm pull-ups',3,'reps','Pull','Lats',true),
  {...band('Band-assisted one-arm pull-up','Band-assisted one-arm pull-up',1,'reps','Pull','Lats'),bothSides:true},
  m('Strict one-arm pull-up','One-arm pull-up',1,'reps','Pull','Lats',false,'one_arm_pull_up',['Strict one-arm pull-up'])],
 one_arm_handstand:[
  m('Weight shifts','Handstand weight shifts',10,'sec','Other','Skill practice',true),
  m('Fingertip-assisted','Fingertip-assisted handstand',8,'sec','Other','Skill practice',true),
  m('Assisted one-arm balance','Assisted one-arm handstand hold',5,'sec','Other','Skill practice',true,undefined,['Assisted one-arm handstand']),
  m('Freestanding one-arm handstand hold','One-arm handstand hold',3,'sec','Other','Skill practice',false,'one_arm_handstand',['One-arm handstand','Freestanding one-arm handstand','One-hand handstand','One-hand handstand hold','Freestanding one-arm handstand hold'])],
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
for(const stages of Object.values(MILESTONES))for(const stage of stages)if(stage.assessmentKey)stage.quality='strict';
// Roadmap strength prerequisites also accept explicitly recorded clean best sets.
// These affect recommendations only; assessment values and CI remain unchanged.
export const ROADMAP_STRENGTH=[
 ...(['push_ups','pull_ups','chin_ups','dips'] as const).map(key=>FOUNDATIONS[key].stages.at(-1)!),
 strict(m('Bike push-ups','Bike push-ups',1,'reps','Push','Shoulders',false,'pike_push_ups',['Pike push-ups']))
];
const specs=[...Object.values(MILESTONES).flat(),...Object.values(SUPPORT_GOALS).flat(),...Object.values(FOUNDATIONS).flatMap(f=>f.stages),...ROADMAP_STRENGTH];
const matches=(spec:SkillMetric,name:string)=>[spec.name,...(spec.aliases??[])].some(n=>movementKey(n)===movementKey(name));
export const skillMetricForMovement=(name:string)=>specs.find(s=>matches(s,name));
// Prefer roadmap names when an alias normalizes to the same movement. Preserve
// alternative variants with separate identities (e.g. one-leg and straddle).
const skillMovements=new Map<string,ProgramExercise>();
for(const nameOf of [(s:SkillMetric)=>[s.name],(s:SkillMetric)=>s.aliases??[]]){
 for(const s of specs)for(const name of nameOf(s)){
  const key=movementKey(name);
  if(!skillMovements.has(key))skillMovements.set(key,{name,category:s.category,focus:s.focus,target:'',block:'Skill technique'});
 }
}
export const SKILL_MOVEMENTS=[...skillMovements.values()];
// Search by a roadmap label, skill track, prerequisite, or historical spelling.
const searchTermsByMovement=new Map<string,Set<string>>();
function indexTerms(name:string,terms:string[]){
 const key=movementKey(name),all=searchTermsByMovement.get(key)??new Set<string>();
 terms.forEach(term=>all.add(term));searchTermsByMovement.set(key,all);
}
function indexSpec(spec:Milestone,labels:string[]){
 const names=[spec.name,...(spec.aliases??[])];
 for(const name of names)indexTerms(name,['Skills Roadmap',...labels,spec.label,...names]);
}
for(const [key,label] of ALL_SKILLS){
 for(const spec of [...MILESTONES[key],...(SUPPORT_GOALS[key]??[])])indexSpec(spec,[label]);
 for(const goal of ROADMAP.find(r=>r.key===key)!.goals){
  const definition=[...STRENGTH,...ALL_SKILLS].find(s=>s[0]===goal.key)!;
  indexTerms(definition[1],[label]);
  // Include easier foundation variations linked to that strength target.
  if(goal.key in FOUNDATIONS)for(const stage of FOUNDATIONS[goal.key as FoundationKey].stages)indexSpec(stage,[label]);
 }
}
for(const track of Object.values(FOUNDATIONS))for(const spec of track.stages)indexSpec(spec,[track.label]);
for(const spec of ROADMAP_STRENGTH)indexSpec(spec,[]);
export const skillMovementSearchTerms=(name:string)=>[...(searchTermsByMovement.get(movementKey(name))??[])];
const loadNumber=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<=1000;
const metricNumber=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=1000;
export function validSkillResult(result:unknown):result is SkillResult{
 if(!result||typeof result!=='object')return false;
 const r=result as SkillResult;
 return (r.unit==='reps'||r.unit==='sec')&&metricNumber(r.value)&&(r.other_side==null||metricNumber(r.other_side))&&(r.load_kg==null||loadNumber(r.load_kg))&&(r.body_weight_kg==null||loadNumber(r.body_weight_kg));
}
export function recordedMetric(item:TrainingItem,spec:SkillMetric):number|null{
 if(!item.done||item.category==='Aerobic'||!matches(spec,item.name))return null;
 const r=item.skill_result;
 if(validSkillResult(r)&&r.unit===spec.unit){
  if(spec.minAddedLoadRatio!=null&&(!loadNumber(r.load_kg)||!loadNumber(r.body_weight_kg)||r.load_kg+1e-9<r.body_weight_kg*spec.minAddedLoadRatio))return null;
  if(spec.bothSides)return metricNumber(r.other_side)?Math.min(r.value,r.other_side):null;
  return r.other_side==null?r.value:Math.max(r.value,r.other_side);
 }
 // A legacy total is only a best set if the athlete actually recorded one set.
 // Never use a planned count, total across multiple sets, or free-text hold time.
 if(spec.unit==='reps'&&!spec.bothSides&&!spec.quality&&item.sets===1){const n=repNumber(item.actual_reps);return metricNumber(n)?n:null;}
 return null;
}
export function milestoneEvidence(spec:Milestone,rows:TrainingSession[],assessment?:Values&{squat_reps?:number|null}){
 let best:number|null=null,date:string|null=null,source:'Training'|'Assessment'|null=null,loadKg:number|null=null,bodyWeightKg:number|null=null;
 const practice=new Set<string>();
 const a=spec.assessmentKey&&assessment?assessment[spec.assessmentKey]:null;
 if(metricNumber(a)){best=a;source='Assessment';}
 for(const row of rows)for(const item of row.items){
  if(item.done&&item.category!=='Aerobic'&&matches(spec,item.name))practice.add(row.trained_on);
  const n=recordedMetric(item,spec);
  if(n!==null&&(best===null||n>best||(n===best&&source==='Training'&&row.trained_on>(date??'')))){best=n;date=row.trained_on;source='Training';loadKg=item.skill_result?.load_kg??null;bodyWeightKg=item.skill_result?.body_weight_kg??null;}
 }
 return {best,date,source,loadKg,bodyWeightKg,met:best!==null&&best>=spec.target,practiceSessions:practice.size,lastPractice:[...practice].sort().at(-1)??null};
}
export function checkpointStatus(key:SkillKey,rows:TrainingSession[],assessment?:Values){
 return MILESTONES[key].map((spec,index)=>({...spec,index,...milestoneEvidence(spec,rows,assessment)}));
}
// A documented later stage makes earlier stages unnecessary for recommendation,
// but does not fabricate a completion record. Momentum practice is never required.
export function nextCheckpoint<T extends {met:boolean;optional?:boolean}>(stages:T[]):T|undefined{
 let last=-1;
 for(let i=0;i<stages.length;i++)if(stages[i].met&&!stages[i].optional)last=i;
 return stages.slice(last+1).find(s=>!s.met&&!s.optional);
}
// Pull height, weighted strength and dip strength are independent muscle-up
// benchmarks; completing a later assisted movement does not attest to them.
export function nextSkillCheckpoint<T extends {met:boolean;optional?:boolean}>(key:SkillKey,stages:T[]):T|undefined{
 if(key!=='muscle_up')return nextCheckpoint(stages);
 if(stages.at(-1)?.met)return undefined;
 return stages.find(s=>!s.met&&!s.optional);
}
export function foundationStatus(key:FoundationKey,rows:TrainingSession[],assessment?:Assessment){
 return FOUNDATIONS[key].stages.map((spec,index)=>({...spec,index,...milestoneEvidence(spec,rows,assessment)}));
}
export function withTrainingSkills(assessment:Assessment|undefined,rows:TrainingSession[]):Assessment|undefined{
 if(!assessment)return assessment;
 // Only roadmap readiness/unlocks use actual best sets and holds; CI still scores assessment only.
 const v={...assessment};
 for(const spec of ROADMAP_STRENGTH){
  const key=spec.assessmentKey as StrengthKey;
  const {best}=milestoneEvidence(spec,rows,assessment);
  if(best!==null)v[key]=best;
 }
 for(const [key] of ALL_SKILLS){
  const full=MILESTONES[key].at(-1)!;
  const {best}=milestoneEvidence(full,rows,assessment);
  if(best!==null)v[key]=best;
 }
 return v;
}
// Retain old template IDs for existing milestones whose position has shifted.
const previousStages:Partial<Record<SkillKey,string[]>>={
 l_sit:['Seated leg lifts','Supported tuck sit','One-leg L-sit','L-sit'],
 muscle_up:['High pull-ups','Straight bar dips','Muscle-up transition drill','Muscle-up'],
 back_lever:['Supported tuck back lever','Advanced tuck back lever','Straddle back lever','Back lever'],
 front_lever:['Tuck front lever hold','Advanced tuck front lever','Straddle front lever','Front lever'],
 human_flag:['Supported vertical flag','Tuck human flag','Straddle human flag','Human flag'],
 planche:['Planche lean','Tuck planche','Straddle planche','Planche'],
 one_arm_pull_up:['Archer pull-ups','Offset assisted pull-ups','Assisted one-arm pull-ups','One-arm pull-up']
};
export function milestoneWorkout(assessment:Assessment,key:SkillKey,index:number,ci:Values=assessment):ProgramTemplate{
 const s=MILESTONES[key][index];
 const skill=ALL_SKILLS.find(x=>x[0]===key)![1];
 const legacy=previousStages[key]?.indexOf(s.name)??index;
 const id=legacy<0?movementKey(s.name).replace(/ /g,'-'):String(legacy);
 return resultWorkout(s,skill,'milestone-'+key+'-'+id,ci);
}
export function foundationWorkout(key:FoundationKey,index:number,ci:Values):ProgramTemplate{
 return resultWorkout(FOUNDATIONS[key].stages[index],FOUNDATIONS[key].label,'foundation-'+key+'-'+index,ci);
}
function resultWorkout(s:Milestone,skill:string,id:string,ci:Values):ProgramTemplate{
 const goal=s.target+' '+(s.unit==='reps'&&s.target===1?'rep':s.unit)+(s.bothSides?' each side':'')+(s.minAddedLoadRatio?' at +'+Math.round(s.minAddedLoadRatio*100)+'% body weight':'');
 return {id,theme:id,title:skill+' · '+s.label,collection:'Skills Roadmap',level:score(ci).level,source_on:null,weekday:null,published:true,notes:(s.formCue?s.formCue+' ':'')+(s.minAddedLoadRatio?'Record your actual added weight and body weight for this set. The goal is an example; use only a comfortable load you have built up to. ':s.quality==='assisted'?'Record the band assistance in exercise details. ':s.quality==='momentum'?'Optional supervised technique practice; this is not a strict rep. ':'')+'Log a controlled result from practice you can already perform. The milestone is a goal, not a direction to attempt an unsafe progression.',exercises:[{name:s.name,category:s.category,focus:s.focus,target:'Record best '+(s.unit==='sec'?'hold':'set')+' · goal '+goal,block:'Skill milestone'}]};
}
