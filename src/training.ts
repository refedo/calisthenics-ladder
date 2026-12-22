export const CATEGORIES=['Push','Pull','Legs','Core','Other'] as const;
export type TrainingCategory=typeof CATEGORIES[number];
export const FOCUSES:Record<TrainingCategory,readonly string[]>={
 Push:['General','Chest','Upper chest','Shoulders','Triceps'],
 Pull:['General','Lats','Upper back','Rear shoulders','Biceps','Forearms'],
 Legs:['General','Quads','Hamstrings','Glutes','Calves'],
 Core:['General','Abdominals','Obliques','Lower back'],
 Other:['General','Skill practice','Mobility','Warm-up','Conditioning']
};
export type TrainingItem={id:string;name:string;details:string;done:boolean;category?:TrainingCategory;focus?:string;sets?:number|null;target?:string;block?:string;template_id?:string;template_level?:string;template_index?:number};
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
export const resetItems=(items:TrainingItem[])=>items.map(i=>({...i,done:false,...(i.template_id?{sets:null,details:''}:{})}));


// Training exposure, not an estimate of muscle strength, tonnage or optimal volume.
export function trainingCoverage(rows:TrainingSession[],end:string,days=28){
 const start=utc(end);start.setUTCDate(start.getUTCDate()-days+1);
 const recent=rows.filter(r=>r.trained_on>=iso(start)&&r.trained_on<=end);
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
 const primary=counts.filter(c=>c.category!=='Other');
 const max=Math.max(...primary.map(c=>c.days));
 const neglected=trainingDays>=3&&max>=2?primary.filter(c=>c.days===0||c.days*2<max).map(c=>c.category):[];
 const exercises=new Map<string,{name:string;category:string;days:Set<string>;entries:number;sets:number;knownSets:number;latest:string;details:string}>();
 for(const r of [...recent].sort((a,b)=>a.trained_on.localeCompare(b.trained_on)))for(const i of r.items)if(i.done){
  const key=(i.category??'Uncategorized')+'|'+i.name.trim().toLowerCase();
  const x=exercises.get(key)??{name:i.name,category:i.category??'Uncategorized',days:new Set<string>(),entries:0,sets:0,knownSets:0,latest:r.trained_on,details:i.details};
  x.days.add(r.trained_on);x.entries++;if(i.sets!=null){x.sets+=i.sets;x.knownSets++;}
  x.latest=r.trained_on;x.details=i.details;exercises.set(key,x);
 }
 return {counts,trainingDays,unclassified,neglected,exercises:[...exercises.values()].map(x=>({...x,days:x.days.size})).sort((a,b)=>b.entries-a.entries||a.name.localeCompare(b.name))};
}
