import {exerciseKey,canonicalExerciseName} from './exerciseNames.ts';
export const CATEGORIES=['Push','Pull','Legs','Core','Aerobic','Other'] as const;
export type TrainingCategory=typeof CATEGORIES[number];
export const FOCUSES:Record<TrainingCategory,readonly string[]>={
 Push:['General','Chest','Upper chest','Lower chest','Shoulders','Triceps'],
 Pull:['General','Lats','Upper back','Rear shoulders','Biceps','Forearms'],
 Legs:['General','Quads','Hamstrings','Glutes','Calves'],
 Core:['General','Abdominals','Obliques','Lower back'],
 Aerobic:['Endurance'],
 Other:['General','Skill practice','Mobility','Warm-up','Conditioning']
};
export type SkillResult={unit:'reps'|'sec';value:number;other_side?:number|null;load_kg?:number|null;body_weight_kg?:number|null};
export type TrainingItem={id:string;name:string;details:string;done:boolean;category?:TrainingCategory;focus?:string;sets?:number|null;target?:string;block?:string;template_id?:string;template_level?:string;template_index?:number;planned_reps?:number|null;actual_reps?:number|null;actual_distance_m?:number|null;skill_result?:SkillResult|null};
export type TrainingSession={trained_on:string;items:TrainingItem[]};

export const DEFAULT_TRAINING_DAYS=[6,1,3] as const;
export const trainingToday=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const iso=(d:Date)=>d.toISOString().slice(0,10);
const utc=(s:string)=>new Date(s+'T00:00:00Z');
export const weekday=(date:string)=>utc(date).getUTCDay();
export const scheduled=(date:string)=>DEFAULT_TRAINING_DAYS.some(d=>d===weekday(date));
export const doneCount=(items:TrainingItem[])=>items.filter(i=>i.done).length;
export const completed=(items:TrainingItem[])=>items.length>0&&items.every(i=>i.done);
export function trainingStatus(items:TrainingItem[]|undefined){
 return !items?.length?'unlogged':completed(items)?'completed':'partial';
}
export function monthShift(month:string,delta:number){
 const [y,m]=month.split('-').map(Number);
 return iso(new Date(Date.UTC(y,m-1+delta,1))).slice(0,7);
}
export function calendarDays(month:string){
 const [y,m]=month.split('-').map(Number);
 const start=(new Date(Date.UTC(y,m-1,1)).getUTCDay()+1)%7; // Saturday first
 const n=new Date(Date.UTC(y,m,0)).getUTCDate();
 const length=Math.ceil((start+n)/7)*7;
 return Array.from({length},(_,i)=>i>=start&&i<start+n?iso(new Date(Date.UTC(y,m-1,i-start+1))):null);
}
export function reusableSession(rows:TrainingSession[],date:string){
 const others=rows.filter(r=>r.trained_on!==date&&r.items.length).sort((a,b)=>b.trained_on.localeCompare(a.trained_on));
 return others.find(r=>r.trained_on<date&&weekday(r.trained_on)===weekday(date))
 ??others.find(r=>weekday(r.trained_on)===weekday(date))
 ??others.find(r=>r.trained_on<date)??others[0];
}
export const resetItems=(items:TrainingItem[])=>items.map(i=>({...i,done:false,actual_reps:null,actual_distance_m:null,skill_result:null,...(i.template_id?{sets:null,details:''}:{})}));


// Repetition totals are only credited when an athlete confirms a completed entry.
// Do not infer repetitions from times, distances, ranges, AMRAPs or ambiguous notation.
export const repNumber=(n:unknown):number|null=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=100000?n:null;
export function plannedRepCount(target?:string,block?:string):number|null{
 const t=(target??'').trim().toLowerCase(),b=(block??'').toLowerCase();
 if(!t||/not specified|not recorded|unclear|amrap|max[- ]?rep/.test(t)||/amrap/.test(b))return null;
 // Reject mixed rep prescriptions and extra reps; these require actual totals.
 if((t.match(/\breps?\b/g)??[]).length!==1||/extra rep|each\s+(weight|leg|side)|per\s+(leg|side|weight)/.test(t))return null;
 const per=t.match(/^(\d+)\s+reps?\s+per\s+(round|set)\b/);
 if(per){
  const rounds=b.match(/\b(\d+)\s+(rounds?|sets?)\b/);
  return rounds&&rounds[2].startsWith(per[2])?repNumber(Number(per[1])*Number(rounds[1])):null;
 }
 if(/\bper\b/.test(t)||/\breps?\s*(?:[×x]|[+])\s*\d/.test(t))return null;
 const multi=t.match(/^(?:\d+(?:\.\d+)?\s*kg\s*·\s*)?(\d+)\s*(?:rounds?\s*)?[×x]\s*(\d+)\s+reps?\b/);
 if(multi)return repNumber(Number(multi[1])*Number(multi[2]));
 const ladder=t.match(/^(\d+(?:-\d+){2,})\s+reps?\b/);
 if(ladder){const nums=ladder[1].split('-').map(Number);return nums.every((n,i)=>i===0||n<nums[i-1])?repNumber(nums.reduce((a,b)=>a+b,0)):null;}
 const fixed=t.match(/^(\d+)\s+reps?\b/);
 return fixed?repNumber(Number(fixed[1])):null;
}
// Narrow aliases for the explicitly requested aerobic movements, including old records.
export function aerobicName(name:string):string|null{
 const n=name.trim().toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ');
 if(/^(ski erg|skierg|ski)$/.test(n))return 'Ski erg';
 if(/^(row erg|rowerg|rowing erg|rowing machine|rowing)$/.test(n))return 'Row erg';
 if(/^(run|running|treadmill run|treadmill running)$/.test(n))return 'Running';
 return null;
}
export function classifyMovement<T extends {name:string;category?:TrainingCategory;focus?:string}>(item:T):T{
 const aerobic=aerobicName(item.name);
 if(aerobic)return {...item,name:aerobic,category:'Aerobic',focus:'Endurance'};
 const name=canonicalExerciseName(item.name);
 if(exerciseKey(name)==='hammer curl')return {...item,name,category:'Pull',focus:'Biceps'};
 if(exerciseKey(name)==='leg raise')return {...item,name,category:'Core',focus:'Abdominals'};
 if(/^(?:elevated )?bike push-up$/.test(exerciseKey(name)))return {...item,name,category:'Push',focus:'Shoulders'};
 return name===item.name?item:{...item,name};
}
export const distanceNumber=(n:unknown):number|null=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=1000000&&Number.isInteger(n)?n:null;
export function plannedDistance(target?:string,block?:string):number|null{
 const t=(target??'').trim().toLowerCase(),b=(block??'').toLowerCase();
 if(/amrap/.test(b)||/amrap|not specified|not recorded/.test(t))return null;
 const m=t.match(/^(\d+(?:\.\d+)?)\s*(km|m)\b(?:\s+per\s+(round|set))?$/);
 if(!m)return null;
 const metres=Number(m[1])*(m[2]==='km'?1000:1);
 if(!m[3])return distanceNumber(metres);
 const rounds=b.match(/\b(\d+)\s+(rounds?|sets?)\b/);
 return rounds&&rounds[2].startsWith(m[3])?distanceNumber(metres*Number(rounds[1])):null;
}
export const itemPlannedReps=(i:TrainingItem)=>classifyMovement(i).category==='Aerobic'?null:repNumber(i.planned_reps)??plannedRepCount(i.target,i.block);
export function setTrainingDone(i:TrainingItem,done:boolean):TrainingItem{
 const item=classifyMovement(i);
 return item.category==='Aerobic'?{...item,done,actual_distance_m:distanceNumber(item.actual_distance_m)??(done&&!item.done?plannedDistance(item.target,item.block):null)}:{...item,done,actual_reps:repNumber(item.actual_reps)??(done&&!item.done?itemPlannedReps(item):null)};
}
export function normalizedExercise(name:string){
 const aerobic=aerobicName(name);if(aerobic)return aerobic.toLowerCase();
 return exerciseKey(name);
}
export const REP_FAMILIES=['Push-up variants','Pull-up variants','Chin-up variants','Dip variants'] as const;
function repFamily(name:string,category?:TrainingCategory){
 const n=normalizedExercise(name);
 if(n.includes('/')||/\bor\b/.test(n))return null;
 if(category==='Push'&&/\bpush-up\b/.test(n))return REP_FAMILIES[0];
 if(category==='Pull'&&/\bpull-up\b/.test(n))return REP_FAMILIES[1];
 if(category==='Pull'&&/\bchin-up\b/.test(n))return REP_FAMILIES[2];
 if(category==='Push'&&/\bdip\b/.test(n))return REP_FAMILIES[3];
 return null;
}
export function repetitionSummary(rows:TrainingSession[]){
 const families=REP_FAMILIES.map(name=>({name,reps:0}));
 const categories=CATEGORIES.filter(name=>name!=='Aerobic').map(name=>({name,reps:0,focus:FOCUSES[name].map(name=>({name,reps:0}))}));
 const aerobic=new Map<string,{name:string;entries:number;metres:number;known:number}>();
 const exercises=new Map<string,{name:string;category:string;reps:number}>();
 let total=0,unrecorded=0,uncategorizedReps=0;
 for(const row of rows)for(const raw of row.items){
  const item=classifyMovement(raw);
  if(!item.done)continue;
  if(item.category==='Aerobic'){
   const name=aerobicName(item.name)??item.name,key=normalizedExercise(name),a=aerobic.get(key)??{name,entries:0,metres:0,known:0};
   a.entries++;const m=distanceNumber(item.actual_distance_m);if(m!==null){a.metres+=m;a.known++;}
   aerobic.set(key,a);continue;
  }
  const reps=repNumber(item.actual_reps);
  if(reps===null){unrecorded++;continue;}
  total+=reps;
  const category=categories.find(c=>c.name===item.category);if(category){category.reps+=reps;const focus=category.focus.find(f=>f.name===item.focus)??category.focus[0];focus.reps+=reps;}else uncategorizedReps+=reps;
  const family=families.find(f=>f.name===repFamily(item.name,item.category));if(family)family.reps+=reps;
  const key=normalizedExercise(item.name);
  const x=exercises.get(key)??{name:item.name,category:item.category??'Uncategorized',reps:0};
  if(x.category!==(item.category??'Uncategorized'))x.category='Multiple categories';
  x.reps+=reps;exercises.set(key,x);
 }
 return {total,unrecorded,uncategorizedReps,families,categories,aerobic:[...aerobic.values()].sort((a,b)=>a.name.localeCompare(b.name)),exercises:[...exercises.values()].sort((a,b)=>b.reps-a.reps||a.name.localeCompare(b.name))};
}

// Training exposure, not an estimate of muscle strength, tonnage or optimal volume.
export function trainingCoverage(rows:TrainingSession[],end:string,days=28){
 const start=utc(end);start.setUTCDate(start.getUTCDate()-days+1);
 const recent=rows.filter(r=>r.trained_on>=iso(start)&&r.trained_on<=end).map(r=>({...r,items:r.items.map(classifyMovement)}));
 const counts=CATEGORIES.map(category=>{
  const focus=new Map<string,number>();const dates=new Set<string>();
  let exercises=0,sets=0,knownSets=0;
  for(const r of recent)for(const i of r.items)if(i.done&&i.category===category){
   exercises++;dates.add(r.trained_on);
   if(i.sets!=null){sets+=i.sets;knownSets++;}
   if(i.focus&&i.focus!=='General')focus.set(i.focus,(focus.get(i.focus)??0)+1);
  }
  return {category,days:dates.size,exercises,sets,knownSets,focus:[...focus].sort((a,b)=>b[1]-a[1])};
 });
 const trainingDays=recent.filter(r=>r.items.some(i=>i.done)).length;
 const unclassified=recent.reduce((n,r)=>n+r.items.filter(i=>i.done&&!i.category).length,0);
 const primary=counts.filter(c=>c.category!=='Other'&&c.category!=='Aerobic');
 const max=Math.max(...primary.map(c=>c.days));
 const neglected=trainingDays>=3&&max>=2?primary.filter(c=>c.days===0||c.days*2<max).map(c=>c.category):[];
 const exercises=new Map<string,{name:string;category:string;days:Set<string>;entries:number;sets:number;knownSets:number;latest:string;details:string}>();
 for(const r of [...recent].sort((a,b)=>a.trained_on.localeCompare(b.trained_on)))for(const i of r.items)if(i.done){
  const key=normalizedExercise(i.name);
  const x=exercises.get(key)??{name:i.name,category:i.category??'Uncategorized',days:new Set<string>(),entries:0,sets:0,knownSets:0,latest:r.trained_on,details:i.details};
  if(x.category!==(i.category??'Uncategorized'))x.category='Multiple categories';
  x.days.add(r.trained_on);x.entries++;if(i.sets!=null){x.sets+=i.sets;x.knownSets++;}
  x.latest=r.trained_on;x.details=i.details;exercises.set(key,x);
 }
 return {counts,trainingDays,unclassified,neglected,exercises:[...exercises.values()].map(x=>({...x,days:x.days.size})).sort((a,b)=>b.entries-a.entries||a.name.localeCompare(b.name))};
}

export function monthlyTraining(rows:TrainingSession[]){
 const groups=new Map<string,TrainingSession[]>();
 for(const row of rows){const month=row.trained_on.slice(0,7);const group=groups.get(month)??[];group.push(row);groups.set(month,group);}
 return [...groups].sort(([a],[b])=>a.localeCompare(b)).map(([month,group])=>({month,...repetitionSummary(group)}));
}

