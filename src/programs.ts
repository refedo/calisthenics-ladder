import {correctedProgramText} from './exerciseNames.ts';
import {LEVELS} from './scoring.ts';
import {CATALOGUE} from './catalogue.ts';
import {skillMetricForMovement} from './skillMilestones.ts';
import {CATEGORIES,FOCUSES,plannedRepCount,classifyMovement,normalizedExercise} from './training.ts';
import type {TrainingCategory,TrainingItem} from './training.ts';
export type ProgramLevel=typeof LEVELS[number];
export type ProgramExercise={name:string;category:TrainingCategory;focus:string;target:string;block:string};
export type ProgramTemplate={id:string;theme:string;title:string;collection:string;level:ProgramLevel;source_on:string|null;weekday:number|null;notes:string;exercises:ProgramExercise[];published:boolean};
export function canonicalProgram(t:ProgramTemplate):ProgramTemplate{
 return {...t,title:correctedProgramText(t.title),collection:correctedProgramText(t.collection),notes:correctedProgramText(t.notes),exercises:t.exercises.map(e=>classifyMovement({...e,target:correctedProgramText(e.target),block:correctedProgramText(e.block)}))};
}
export type ProgramSelection={template:ProgramTemplate;date:string};
export const WEEKDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export const emptyExercise=():ProgramExercise=>({name:'',category:'Push',focus:'General',target:'',block:''});
export const emptyTemplate=():ProgramTemplate=>({id:crypto.randomUUID(),theme:crypto.randomUUID(),title:'',collection:'Training programs',level:'Beginner',source_on:null,weekday:null,notes:'',exercises:[emptyExercise()],published:false});
const field=(v:unknown,max:number,required=false):v is string=>typeof v==='string'&&v.length<=max&&(!required||v.trim().length>0);
const dateOK=(s:unknown)=>s===null||(typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&!Number.isNaN(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s);
export function validateProgram(value:unknown):ProgramTemplate{
 const t=value as ProgramTemplate;
 if(!t||!field(t.id,80,true)||!field(t.theme,80,true)||!field(t.title,100,true)||!field(t.collection,80,true)||!LEVELS.includes(t.level)||!dateOK(t.source_on)||!(t.weekday===null||(Number.isInteger(t.weekday)&&t.weekday>=0&&t.weekday<=6))||!field(t.notes,2000)||!Array.isArray(t.exercises)||t.exercises.length<1||t.exercises.length>50||typeof t.published!=='boolean')throw Error('Invalid session template: check title, level, date and exercise count.');
 for(const e of t.exercises){
  if(!e||!field(e.name,100,true)||!CATEGORIES.includes(e.category)||!field(e.focus,50,true)||!FOCUSES[e.category].includes(e.focus)||!field(e.target,300)||!field(e.block,100))throw Error('Invalid exercise in '+t.title+'. Check category, focus and target.');
 }
 if(t.published&&t.exercises.some(e=>!e.target.trim()||/not recorded|unclear|confirm/i.test(e.target)))throw Error('Resolve missing or uncertain exercise targets before publishing '+t.title+'.');
 return canonicalProgram({id:t.id,theme:t.theme,title:t.title,collection:t.collection,level:t.level,source_on:t.source_on,weekday:t.weekday,notes:t.notes,exercises:t.exercises.map(e=>({name:e.name,category:e.category,focus:e.focus,target:e.target,block:e.block})),published:t.published});
}
export function parseProgramImport(raw:string):ProgramTemplate[]{
 const data=JSON.parse(raw);
 if(data?.format!=='calisthenics-ladder-programs-v1'||!Array.isArray(data.sessions)||data.sessions.length<1||data.sessions.length>100)throw Error('Select a Calisthenics Ladder program import (1–100 templates).');
 const rows=data.sessions.map((t:unknown)=>validateProgram({...t as ProgramTemplate,published:false}));
 if(new Set(rows.map((t:ProgramTemplate)=>t.id)).size!==rows.length||new Set(rows.map((t:ProgramTemplate)=>[t.theme,t.level].join('|'))).size!==rows.length)throw Error('Duplicate template ID or theme/level in import.');
 return rows;
}
export function programItems(t:ProgramTemplate,id:()=>string=()=>crypto.randomUUID()):TrainingItem[]{
 return t.exercises.map((raw,index)=>{const e=classifyMovement(raw);return ({id:id(),name:e.name,category:e.category,focus:e.focus,details:'',sets:null,done:false,planned_reps:e.category==='Aerobic'?null:plannedRepCount(e.target,e.block),actual_reps:null,target:e.target,block:e.block,template_id:t.id,template_level:t.level,template_index:index});});
}
export function addProgramItems(existing:TrainingItem[],t:ProgramTemplate,id?:()=>string){
 const missing=programItems(t,id).filter(e=>!existing.some(i=>i.template_id===t.id&&i.template_index===e.template_index));
 if(existing.length+missing.length>50)throw Error('A session can contain at most 50 exercises. Remove an entry or use a different date.');
 return [...existing,...missing];
}
export function archivedProgramsForDate(rows:ProgramTemplate[],date:string){
 return rows.filter(t=>t.published&&t.source_on===date).sort((a,b)=>a.id.localeCompare(b.id));
}
const AEROBIC_MOVEMENTS:ProgramExercise[]=['Ski erg','Row erg','Running'].map(name=>({name,category:'Aerobic',focus:'Endurance',target:'',block:''}));
// Use one catalogue, taking the most recent matching-level prescription when available.
// A target and its block are inseparable; don't borrow expert volume for a beginner.
export function exerciseLibrary(rows:ProgramTemplate[],level?:ProgramLevel){
 const items=new Map<string,ProgramExercise>();
 for(const t of [...rows].sort((a,b)=>Number(b.level===level)-Number(a.level===level)||(b.source_on??'').localeCompare(a.source_on??'')||a.id.localeCompare(b.id))){
  for(const raw of t.exercises){
   const e=classifyMovement(raw),key=normalizedExercise(e.name);
   const metric=skillMetricForMovement(e.name);
   if(!items.has(key))items.set(key,{...e,...(metric?{category:metric.category,focus:metric.focus}:{}),...(level&&t.level!==level?{target:'',block:''}:{})});
  }
 }
 // Programs win over the built-in catalogue, so their targets and focus are kept.
 for(const e of [...AEROBIC_MOVEMENTS,...CATALOGUE])if(!items.has(normalizedExercise(e.name)))items.set(normalizedExercise(e.name),e);
 return [...items.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
export const exercisesFor=(library:ProgramExercise[],category:TrainingCategory,focus:string)=>library.filter(e=>e.category===category&&(focus==='General'||e.focus===focus));
// Generic sample only; real archive data is imported privately by a program manager.
export const DEMO_PROGRAMS:ProgramTemplate[]=[
 {id:'demo-foundation-a',theme:'demo-a',title:'Foundation A · Pull & control',collection:'Foundation',level:'Beginner',source_on:null,weekday:6,notes:'Sample, not a personal prescription. Use a stable setup and easy, controlled movements; adjust to your ability.',published:true,exercises:[
  {name:'Supported rows',category:'Pull',focus:'Upper back',target:'1–2 easy sets; stop before loss of form',block:'Strength'},
  {name:'Wall push-ups',category:'Push',focus:'Chest',target:'1–2 easy sets',block:'Strength'},
  {name:'Chair sit-to-stand',category:'Legs',focus:'Quads',target:'1–2 easy sets',block:'Strength'},
  {name:'Dead bug',category:'Core',focus:'Abdominals',target:'Short controlled sets',block:'Control'}
 ]}
];

