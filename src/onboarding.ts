import {LEVELS,MIN,STRENGTH,SKILLS,ADVANCED_SKILLS,ALL_SKILLS,EXTRA_BENCHMARKS,score,nextSkill} from './scoring.ts';
import type {Assessment,Values,BenchmarkKey} from './scoring.ts';

export type Level=typeof LEVELS[number];
export type OnboardingProfile={date_of_birth:string|null;calisthenics_started_on:string|null;needs_training_program:boolean;expected_level:Level};
export type OnboardingSubmission=OnboardingProfile&{weight_kg:number;share_leaderboard:boolean;assessment:Assessment};
export type AssessmentInputs=Partial<Record<keyof Values|BenchmarkKey,string>>;
export function nextLevel(a:Values){
 const current=score(a),index=LEVELS.indexOf(current.level);
 return index<LEVELS.length-1?{level:LEVELS[index+1],points:MIN[index+1],gap:MIN[index+1]-current.ci}:null;
}
export function nextTarget(a:Values,skillValues:Values=a){
 const level=nextLevel(a),skill=nextSkill(skillValues),meta=skill&&ALL_SKILLS.find(([key])=>key===skill.key);
 return {level,skill:skill&&meta?{label:meta[1],target:skill.milestone,unit:meta[3],current:skillValues[skill.key]??null,ready:skill.ready(skillValues),prerequisites:skill.prerequisites}:null};
}
export function parseBaseline(values:AssessmentInputs,date:string):Assessment{
 const required=[...STRENGTH,...SKILLS].map(([key])=>key);
 function valid(raw:string|undefined){return raw!==undefined&&raw.trim()!==''&&/^\d+$/.test(raw)&&Number(raw)<=1000}
 if(required.some(key=>!valid(values[key])))throw Error('Enter a whole number from 0 to 1000 for every strength and skill test.');
 const extras=Object.fromEntries(EXTRA_BENCHMARKS.map(([key])=>{
  const raw=values[key];if(raw!=null&&raw!==''&&!valid(raw))throw Error('Optional benchmarks must be whole numbers from 0 to 1000.');
  return [key,raw==null||raw===''?null:Number(raw)];
 }));
 const tests=Object.fromEntries(required.map(key=>[key,Number(values[key])])) as Values;
 const advanced=Object.fromEntries(ADVANCED_SKILLS.map(([key])=>{
  const raw=values[key];if(raw!=null&&raw!==''&&!valid(raw))throw Error('Optional advanced skills must be whole numbers from 0 to 1000.');
  return [key,raw==null||raw===''?null:Number(raw)];
 }));
 return {...tests,...extras,...advanced,tested_on:date};
}

