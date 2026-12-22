export const STRENGTH = [
  ['push_ups','Push-ups',50], ['pull_ups','Pull-ups',20],
  ['chin_ups','Chin-ups',20], ['dips','Dips',25],
  ['diamond_push_ups','Diamond push-ups',30], ['pike_push_ups','Pike push-ups',25],
] as const;
export const SKILLS = [
  ['handstand','Handstand',45,'sec'], ['muscle_up','Muscle-up',5,'reps'],
  ['front_lever','Front lever',20,'sec'], ['back_lever','Back lever',20,'sec'],
  ['l_sit','L-sit',30,'sec'], ['human_flag','Human flag',15,'sec'], ['planche','Planche',10,'sec'],
] as const;
export const SCALE = [
  ['weight_kg','Weight','kg'],['height_cm','Height','cm'],['bmi','BMI',''],['body_fat_pct','Body fat','%'],
  ['muscle_mass_kg','Muscle mass','kg'],['muscle_pct','Muscle percentage','%'],['body_water_pct','Body water','%'],
  ['visceral_fat','Visceral fat','index'],['bone_mass_kg','Bone mass','kg'],
  ['bmr_kcal','BMR','kcal/day'],['protein_pct','Protein','%'],
  ['subcutaneous_fat_pct','Subcutaneous fat','%'],['fat_level','Fat level','index'],
] as const;
export const CIRCUMFERENCE = [
  ['waist_cm','Waist','cm'],['chest_cm','Chest','cm'],['thigh_cm','Thigh','cm'],
  ['forearm_cm','Forearm','cm'],['upper_arm_cm','Upper arm','cm'],
] as const;
export const BODY = [...SCALE,...CIRCUMFERENCE] as const;
// Neutral descriptive display bands, not age/sex-adjusted reference ranges,
// clinical cutoffs, body goals or a reproduction of a scale's proprietary model.
export const BODY_MATRIX_V1 = {fat:[20,30],muscleIndex:[16,22]} as const;
export const BODY_TYPES = [
  ['Higher fat · Lower muscle index','Higher fat · Mid muscle index','Higher fat · Higher muscle index'],
  ['Mid fat · Lower muscle index','Mid fat · Mid muscle index','Mid fat · Higher muscle index'],
  ['Lower fat · Lower muscle index','Lower fat · Mid muscle index','Lower fat · Higher muscle index'],
] as const;
export type BodyType=typeof BODY_TYPES[number][number];
export function bodyBounds(key:BodyKey){
  if(key==='height_cm')return {min:30,max:300,step:0.01};
  if(CIRCUMFERENCE.some(([k])=>k===key))return {min:0.1,max:998.9,step:0.1};
  if(key.endsWith('_pct'))return {min:0,max:100,step:0.01};
  if(key==='bmr_kcal')return {min:0.01,max:99999.99,step:0.01};
  return {min:key==='weight_kg'||key==='bmi'?0.01:0,max:998.99,step:0.01};
}
export type StrengthKey=typeof STRENGTH[number][0];
export type SkillKey=typeof SKILLS[number][0];
export type BodyKey=typeof BODY[number][0];
export type Values=Record<StrengthKey|SkillKey,number>;
export type Assessment=Values&{id?:string;tested_on:string;squat_reps?:number|null;plank_sec?:number|null};
// Separate optional movement benchmarks; not part of CI v1.
export const EXTRA_BENCHMARKS=[['squat_reps','Controlled bodyweight squats','reps',50],['plank_sec','Front plank','sec',120]] as const;
export type BenchmarkKey=typeof EXTRA_BENCHMARKS[number][0];
export function categoryAbility(rows:Assessment[]){
 const sorted=[...rows].sort((a,b)=>b.tested_on.localeCompare(a.tested_on));
 const latest=sorted[0],leg=sorted.find(a=>a.squat_reps!=null),core=sorted.find(a=>a.plank_sec!=null);
 const s=latest?score(latest):null;
 return [
  {category:'Push',value:s?.push??null,date:latest?.tested_on,detail:'Existing push performance score'},
  {category:'Pull',value:s?.pull??null,date:latest?.tested_on,detail:'Existing pull performance score'},
  {category:'Legs',value:leg?Math.round(ratio(leg.squat_reps!,50)*100):null,date:leg?.tested_on,detail:leg?leg.squat_reps+' squat reps / 50 anchor':'Controlled squat benchmark'},
  {category:'Core',value:core?Math.round(ratio(core.plank_sec!,120)*100):null,date:core?.tested_on,detail:core?core.plank_sec+' sec plank / 120 sec anchor':'Front plank benchmark'}
 ];
}
export type Measurement=Partial<Record<BodyKey,number|null>>&{id?:string;measured_on:string};
type BodyNumbers=Partial<Record<BodyKey,number|null>>;
function present(v:number|null|undefined):v is number{return typeof v==='number'&&Number.isFinite(v);}
const rounded=(v:number)=>Math.round((v+Number.EPSILON)*100)/100;

// Height and weight determine BMI; total muscle mass and total muscle percentage
// are equivalent expressions of the same measurement. Don't use skeletal-only
// muscle percentage to derive total muscle mass.
export function deriveBodyNumbers(input:BodyNumbers):BodyNumbers{
  const out={...input};
  const w=input.weight_kg,h=input.height_cm,m=input.muscle_mass_kg,p=input.muscle_pct;
  if(present(w)&&w>0&&present(h)&&h>0)out.bmi=rounded(w/(h/100)**2);
  if(present(w)&&w>0){
    if(present(m))out.muscle_pct=rounded(100*m/w);
    else if(present(p)&&p>=0&&p<=100)out.muscle_mass_kg=rounded(w*p/100);
  }
  return out;
}
export function bodyConsistency(input:BodyNumbers):string|null{
  const {weight_kg:w,muscle_mass_kg:m,muscle_pct:p,body_fat_pct:f}=input;
  if(present(w)&&w>0&&present(m)&&m>w)return 'Muscle mass cannot exceed body weight. Check the units.';
  if(present(w)&&w>0&&present(m)&&present(p)&&Math.abs(100*m/w-p)>0.5)return 'Muscle mass and percentage disagree. Check that both describe total muscle mass.';
  const fraction=present(m)&&present(w)&&w>0?100*m/w:p;
  if(present(f)&&present(fraction)&&f+fraction>100.5)return 'Body fat and muscle percentages exceed 100% combined. Check the readings and units.';
  return null;
}
export function classifyBody(input:BodyNumbers){
  if(bodyConsistency(input))return null;
  const v=deriveBodyNumbers(input);
  const {weight_kg:w,height_cm:h,body_fat_pct:f,muscle_mass_kg:m,muscle_pct:p}=v;
  if(!present(w)||w<=0||!present(h)||h<30||h>300||!present(f)||f<0||f>100||
     !present(m)||m<0||m>w||!present(p)||p<0||p>100)return null;
  const bmi=w/(h/100)**2;
  // BMI × the unrounded total muscle fraction = muscle kg / height².
  const muscleIndex=bmi*(m/w);
  const col=muscleIndex<BODY_MATRIX_V1.muscleIndex[0]?0:muscleIndex<BODY_MATRIX_V1.muscleIndex[1]?1:2;
  const row=f<BODY_MATRIX_V1.fat[0]?2:f<BODY_MATRIX_V1.fat[1]?1:0;
  return {type:BODY_TYPES[row][col],row,col,bmi:rounded(bmi),muscleIndex:rounded(muscleIndex),fatPct:f,musclePct:rounded(p),muscleMass:m};
}
export const LEVELS=['Beginner','Novice','Intermediate','Advanced','Expert','Elite'] as const;
export const MIN=[0,25,45,65,75,90];
export const MAX=[24,44,64,74,89,100];
const ratio=(v:number,max:number)=>Math.min(1,Math.max(0,(Number.isFinite(v)?v:0)/max));
export function qualification(v:Values){
  const feats=[v.handstand>=15,v.muscle_up>=1,v.front_lever>=5,v.back_lever>=5,v.l_sit>=15,v.human_flag>=5,v.planche>=3].filter(Boolean).length;
  if(v.push_ups>=45 && v.pull_ups>=18 && v.dips>=22 && feats>=5 && (v.front_lever>=10||v.planche>=5))return 5;
  if(v.push_ups>=35 && v.pull_ups>=12 && v.dips>=15 && feats>=3)return 4;
  if(v.push_ups>=25 && v.pull_ups>=8 && v.dips>=10 && feats>=2)return 3;
  if(v.push_ups>=15 && v.pull_ups>=5 && v.dips>=5 && (v.handstand>=10||v.l_sit>=10||feats>=1))return 2;
  if(v.push_ups>=5 && v.pull_ups>=1 && v.dips>=1)return 1;
  return 0;
}
export function score(v:Values){
  const push=100*(ratio(v.push_ups,50)+ratio(v.dips,25)+ratio(v.diamond_push_ups,30)+ratio(v.pike_push_ups,25))/4;
  const pull=100*(ratio(v.pull_ups,20)+ratio(v.chin_ups,20))/2;
  const skills=100*SKILLS.reduce((total,[key,,max])=>total+ratio(v[key],max),0)/SKILLS.length;
  const raw=Math.round((push*.3+pull*.3+skills*.4)+1e-9);
  const gate=qualification(v);
  const ci=Math.min(raw,MAX[gate]);
  const level=LEVELS[MIN.reduce((n,m,i)=>ci>=m?i:n,0)];
  return {ci,level,raw,gate:LEVELS[gate],push:Math.round(push),pull:Math.round(pull),skills:Math.round(skills)};
}
export const blankValues=()=>Object.fromEntries([...STRENGTH,...SKILLS].map(([k])=>[k,0])) as Values;
export const ROADMAP: {key:SkillKey;prerequisites:string;ready:(v:Values)=>boolean;stages:string[];milestone:number}[]=[
  {key:'l_sit',prerequisites:'5 controlled dips',ready:v=>v.dips>=5,stages:['Seated compression','Supported tuck sit','One-leg L-sit','Full L-sit'],milestone:15},
  {key:'handstand',prerequisites:'10 push-ups and 5 pike push-ups',ready:v=>v.push_ups>=10&&v.pike_push_ups>=5,stages:['Wall-facing hold','Wall balance drills','Freestanding attempts','Controlled freestanding hold'],milestone:15},
  {key:'muscle_up',prerequisites:'8 pull-ups and 10 dips',ready:v=>v.pull_ups>=8&&v.dips>=10,stages:['High pull-up','Straight-bar support and dip','Assisted transition','Strict muscle-up'],milestone:1},
  {key:'back_lever',prerequisites:'8 pull-ups and 15-second L-sit',ready:v=>v.pull_ups>=8&&v.l_sit>=15,stages:['Tuck','Advanced tuck','One-leg / straddle','Full back lever'],milestone:5},
  {key:'front_lever',prerequisites:'10 pull-ups and 15-second L-sit',ready:v=>v.pull_ups>=10&&v.l_sit>=15,stages:['Tuck','Advanced tuck','One-leg / straddle','Full front lever'],milestone:5},
  {key:'human_flag',prerequisites:'12 pull-ups and 15 dips',ready:v=>v.pull_ups>=12&&v.dips>=15,stages:['Supported vertical flag','Tuck flag','Straddle flag','Full human flag'],milestone:5},
  {key:'planche',prerequisites:'15 dips, 15 pike push-ups and 15-second L-sit',ready:v=>v.dips>=15&&v.pike_push_ups>=15&&v.l_sit>=15,stages:['Planche lean','Tuck planche','Advanced tuck / straddle','Full planche'],milestone:3},
];
export function nextSkill(v:Values){return ROADMAP.find(s=>s.ready(v)&&v[s.key]<s.milestone)??ROADMAP.find(s=>v[s.key]<s.milestone);}
export function monthKey(date:string){return date.slice(0,7);}
export function monthly<T>(rows:T[],date:(row:T)=>string):T[]{
  const latest=new Map<string,T>();
  [...rows].sort((a,b)=>date(a).localeCompare(date(b))).forEach(row=>latest.set(monthKey(date(row)),row));
  return [...latest.values()];
}
export function previousMonth(date:string){
  const [y,m]=date.split('-').map(Number);
  return m===1?`${y-1}-12`:`${y}-${String(m-1).padStart(2,'0')}`;
}


// Take the latest actual value for each metric within a month, even if a
// subsequent partial check-in leaves that metric blank.
export function bodyTrend(rows:Measurement[],key:BodyKey){
  return monthly(rows.map(row=>({...row,...deriveBodyNumbers(row)})).filter(row=>row[key]!=null),row=>row.measured_on)
    .map(row=>({date:row.measured_on,value:Number(row[key])}));
}

