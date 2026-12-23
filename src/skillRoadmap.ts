import {ROADMAP,ALL_SKILLS,STRENGTH,score,nextSkill} from './scoring.ts';
import type {SkillKey,Values,Assessment} from './scoring.ts';
import type {ProgramExercise,ProgramTemplate} from './programs.ts';
import type {TrainingSession} from './training.ts';
import {normalizedExercise} from './training.ts';
import {checkpointStatus,MILESTONES,nextSkillCheckpoint} from './skillMilestones.ts';

type Drill=ProgramExercise & {goal:string;why:string};
type Path={focus:string;drills:Drill[];checks:string[];extra?:string};
const drill=(name:string,category:ProgramExercise['category'],focus:string,target:string,goal:string,why:string):Drill=>({name,category,focus,target,goal,why,block:'Skill technique'});
// Coaching defaults: goals are example quality benchmarks, not evidence of
// mastery. Targets for drills are not inferred from aggregated training logs.
const pathData:Record<SkillKey,Omit<Path,'checks'>>={
 l_sit:{focus:'Core compression · straight-arm support · hip flexors',drills:[
  drill('Seated leg lifts','Core','Abdominals','2 × 6 reps','10 controlled reps','Build active hip compression.'),
  drill('Supported tuck sit','Core','Abdominals','3 × 5 sec','15-sec hold','Establish locked-arm support.'),
 ]},
 handstand:{focus:'Shoulder strength · wrist tolerance · balance',drills:[
  drill('Wall handstand hold','Push','Shoulders','3 × 10 sec','30-sec wall-facing hold','Build a stacked body line; use a safe exit.'),
  drill('Wall balance drills','Other','Skill practice','3 × 3 reps','5 controlled heel pulls','Practice balance with a wall and clear space.'),
 ]},
 muscle_up:{focus:'Explosive pull · lats & biceps · straight-bar dip · transition',drills:[
  drill('Weighted pull-ups','Pull','Lats','2 × 3 reps at a familiar comfortable load','5 strict reps at +10% body weight (example)','Develop force from a controlled hang; only add weight once strict bodyweight reps are repeatable.'),
  drill('Band-assisted high pull-ups','Pull','Lats','3 × 2 reps','5 controlled chest-to-bar reps','Practice height and a smooth pull path before reducing assistance. Avoid using a band to launch yourself.'),
  drill('High pull-ups','Pull','Lats','3 × 2 reps','5 clean chest-to-bar or higher reps','Develop pull height without leg drive.'),
  drill('Straight bar dips','Push','Lower chest','2 × 5 reps','10 controlled reps','Develop support and pressing over the bar.'),
  drill('Muscle-up transition drill','Other','Skill practice','3 × 3 reps','5 smooth assisted transitions','Rehearse the turnover on a low bar, feet or band assisted.'),
 ],extra:'The clean muscle-up combines strict weighted pull-ups, chest-to-bar high pulls, straight-bar dips and controlled turnover practice. The +10% weighted pull-up benchmark is an illustrative coaching target, not a universal prerequisite. Kipping is optional and never substitutes for strict form.'},
 back_lever:{focus:'Straight-arm pulling · shoulder extension · trunk tension',drills:[
  drill('Supported tuck back lever','Other','Skill practice','3 × 5 sec','10-sec supported tuck','Use a coach and pain-free shoulder range; avoid forced extension.'),
  drill('Hollow hold','Core','Abdominals','3 × 10 sec','30-sec hold','Maintain a stable body line.'),
 ]},
 front_lever:{focus:'Lat strength · straight-arm scapular control · core & posterior chain',drills:[
  drill('Tuck front lever hold','Other','Skill practice','3 × 5 sec','15-sec tuck hold','Develop straight-arm leverage with assistance as needed.'),
  drill('Scapular pull-ups','Pull','Lats','2 × 6 reps','10 strict reps','Maintain straight arms and control the shoulder blades.'),
  drill('Tuck front lever rows','Pull','Upper back','3 × 3 reps','8 controlled reps (assisted if needed)','Build horizontal pulling in a manageable tuck.'),
  drill('Hollow hold','Core','Abdominals','3 × 10 sec','30-sec hold','Practice bracing without lumbar arching.'),
 ],extra:'Once strict pulling is comfortable, an optional strength goal is 3–5 weighted pull-ups at +10% body weight. This is supplementary; straight-arm holds and control matter more than any single weighted rep threshold.'},
 human_flag:{focus:'Shoulder push–pull · lats · obliques · lateral trunk stability',drills:[
  drill('Side plank','Core','Obliques','2 × 15 sec each side','30 sec each side','Strengthen lateral trunk control symmetrically.'),
  drill('Hanging oblique raises','Core','Obliques','2 × 5 reps','8 controlled reps each side','Build controlled lateral compression.'),
  drill('Supported vertical flag','Other','Skill practice','3 × 5 sec each side','10 sec each side','Rehearse opposing straight-arm forces with feet supported.'),
 ]},
 planche:{focus:'Straight-arm shoulder strength · scapular protraction · wrist & core control',drills:[
  drill('Pseudo planche push-ups','Push','Upper chest','2 × 5 reps','10 controlled reps','Build anterior shoulder strength with a manageable lean.'),
  drill('Planche lean','Other','Skill practice','3 × 5 sec','20-sec pain-free lean','Build straight-arm and wrist tolerance gradually.'),
  drill('Hollow hold','Core','Abdominals','3 × 10 sec','30-sec hold','Maintain a rigid body line.'),
 ]},
 handstand_push_up:{focus:'Overhead pressing · shoulders & triceps · handstand stability',drills:[
  drill('Elevated bike push-ups','Push','Shoulders','2 × 5 reps','10 controlled reps','Build overhead pressing through a comfortable range.'),
  drill('Wall handstand push-ups','Push','Shoulders','2 × 2 reps','5 controlled full-range reps','Use a coach, stable wall and safe exit; regress the range if needed.'),
  drill('Wall handstand hold','Push','Shoulders','3 × 10 sec','45-sec controlled hold','Build a stable inverted body line.'),
 ]},
 one_arm_pull_up:{focus:'Unilateral lat & biceps strength · grip · scapular stability',drills:[
  drill('Archer pull-ups','Pull','Lats','2 × 3 reps each side','5 controlled reps each side','Shift load progressively without twisting.'),
  drill('Offset assisted pull-ups','Pull','Lats','2 × 3 reps each side','5 controlled reps each side','Use the other hand to adjust the assistance.'),
  drill('Assisted one-arm pull-ups','Pull','Lats','2 × 2 reps each side','3 low-assistance reps each side','Use a band or foot support; avoid forced negatives.'),
 ],extra:'Optional supplementary goal for experienced weighted athletes: 3–5 weighted pull-ups at +25% body weight, progressed gradually. Not a universal threshold.'},
 one_arm_handstand:{focus:'Unilateral shoulder support · hand balance · core and hip control',drills:[
  drill('Handstand shoulder taps','Push','Shoulders','2 × 3 reps each side','5 controlled taps each side','Use the wall and a safe exit; shift weight gradually.'),
  drill('Handstand weight shifts','Other','Skill practice','3 × 5 sec each side','10-sec controlled shift each side','Learn the weight transfer under supervision.'),
  drill('Fingertip-assisted handstand','Other','Skill practice','3 × 3 sec each side','8-sec assisted balance each side','Keep the second hand supported and gradually reduce support.'),
 ]},
};

export const PATHS=Object.fromEntries(Object.entries(pathData).map(([key,path])=>[key,{...path,checks:MILESTONES[key as SkillKey].map(m=>m.label+': '+m.target+' '+m.unit)}])) as Record<SkillKey,Path>;

const regression:Partial<Record<keyof Values,ProgramExercise>>={
 push_ups:{name:'Incline push-ups',category:'Push',focus:'Lower chest',target:'2 × 5 reps',block:'Foundation'},
 pull_ups:{name:'Band-assisted pull-ups',category:'Pull',focus:'Lats',target:'2 × 5 reps',block:'Foundation'},
 chin_ups:{name:'Band-assisted chin-ups',category:'Pull',focus:'Biceps',target:'2 × 5 reps',block:'Foundation'},
 dips:{name:'Assisted chest dips',category:'Push',focus:'Lower chest',target:'2 × 5 reps',block:'Foundation'},
 pike_push_ups:{name:'Incline push-ups',category:'Push',focus:'Lower chest',target:'2 × 5 reps',block:'Foundation'},
 handstand:{name:'Wall handstand hold',category:'Push',focus:'Shoulders',target:'3 × 5 sec',block:'Foundation'},
 l_sit:{name:'Supported tuck sit',category:'Core',focus:'Abdominals',target:'3 × 5 sec',block:'Foundation'},
};
const movement:Partial<Record<keyof Values,{category:ProgramExercise['category'];focus:string}>>={
 push_ups:{category:'Push',focus:'Chest'},pull_ups:{category:'Pull',focus:'Lats'},chin_ups:{category:'Pull',focus:'Biceps'},
 dips:{category:'Push',focus:'Triceps'},pike_push_ups:{category:'Push',focus:'Shoulders'},handstand:{category:'Other',focus:'Skill practice'},l_sit:{category:'Core',focus:'Abdominals'},
};
export function goalRows(v:Values,key:SkillKey){
 const r=ROADMAP.find(x=>x.key===key)!;
 return r.goals.map(g=>{
  const meta=[...STRENGTH,...ALL_SKILLS].find(x=>x[0]===g.key)!;
  const raw=v[g.key];const current=typeof raw==='number'&&Number.isFinite(raw)&&raw>=0?raw:null;
  const unit=meta.length===4?meta[3]:'reps';
  const met=current!==null&&current>=g.target;
  const gap=current===null?null:Math.max(0,g.target-current);
  // A working set starts below the tested maximum. A low score gets an
  // assisted regression rather than being instructed to hit the full goal.
  const easier=current===null||current<(unit==='sec'?5:3);
  const exercise:ProgramExercise=easier?regression[g.key]!:{
   name:meta[1],...movement[g.key]!,
   target:unit==='sec'?'3 × '+Math.max(3,Math.min(15,Math.floor(current*.5)))+' sec':'2 × '+Math.max(1,Math.min(8,Math.floor(current*.5)))+' reps',
   block:'Foundation'
  };
  return {...g,label:meta[1],current,unit,met,gap,exercise};
 });
}
export function skillPlan(v:Values,key:SkillKey){
 const def=ROADMAP.find(r=>r.key===key)!;
 const meta=ALL_SKILLS.find(s=>s[0]===key)!;
 const goals=goalRows(v,key);
 const unlocked=(v[key]??0)>=def.milestone,ready=goals.every(g=>g.met);
 const missing=goals.filter(g=>!g.met);
 // Start by working the largest relative gaps, not by copying elite volume.
 const ranked=[...missing].sort((a,b)=>(b.gap??b.target)/b.target-(a.gap??a.target)/a.target);
 const path=PATHS[key];
 const phase=unlocked?'Unlocked':ready?'Skill practice':'Build strength';
 // Skill-specific benchmarks have no max-test field yet. Keep them visible
 // and explicitly unverified instead of treating completed training volume as a personal best.
 const exercises:ProgramExercise[]=ready&&!unlocked?(key==='muscle_up'?[path.drills[0],path.drills[1],path.drills[3]]:path.drills).slice(0,3).map(({name,category,focus,target,block})=>({name,category,focus,target,block})):ranked.slice(0,3).map(g=>g.exercise);
 const unique=exercises.filter((e,i)=>exercises.findIndex(x=>normalizedExercise(x.name)===normalizedExercise(e.name))===i);
 return {key,label:meta[1],unit:meta[3],current:v[key]??null,advanced:!!def.advanced,milestone:def.milestone,unlocked,ready,phase,goals,missing,met:goals.length-missing.length,path,exercises:unlocked?[]:unique};
}
export function recommendedPlan(v:Values){const next=nextSkill(v);return next?skillPlan(v,next.key):null}
export function roadmapWorkout(v:Assessment,key:SkillKey,ciValues:Values=v,rows?:TrainingSession[],tests:Values=v):ProgramTemplate|null{
 const plan=skillPlan(v,key);
 if(!plan.exercises.length)return null;
 const next=rows&&plan.ready?nextSkillCheckpoint(key,checkpointStatus(key,rows,tests)):undefined;
 // Move on to the next verified gap after earlier practice benchmarks are met.
 // The last stage is a recording opportunity, not an instruction to force a full attempt.
 let exercises=plan.exercises;
 if(next&&next.index!==MILESTONES[key].length-1){
  const target=
   (next.unit==='sec'?'3 × '+Math.min(5,next.target)+' sec':'2 × '+Math.min(3,next.target)+' reps')+(next.bothSides?' each side':'')+(next.quality==='assisted'?' · use comfortable assistance':next.minAddedLoadRatio?' · use a familiar comfortable load':'');
  const stage={name:next.name,category:next.category,focus:next.focus,target,block:'Skill technique'};
  exercises=[stage,...plan.exercises.filter(e=>normalizedExercise(e.name)!==normalizedExercise(stage.name)).slice(0,2)];
 }
 const id='roadmap-'+key+'-'+v.tested_on+'-'+(plan.ready?'skill'+(next?'-'+next.index:''):'foundation');
 return {id,theme:'roadmap-'+key,title:plan.label+' · '+plan.phase,collection:'Skills Roadmap',level:score(ciValues).level,source_on:null,weekday:null,published:true,notes:'Suggested starting volume, not a max test. Choose a pain-free regression, leave repetitions in reserve, and rest between sets.',exercises};
}
