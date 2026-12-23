import {ALL_SKILLS,blankValues,nextSkill} from './scoring.ts';
import type {Assessment,SkillKey} from './scoring.ts';
import {MILESTONES,milestoneEvidence,checkpointStatus,withTrainingSkills} from './skillMilestones.ts';
import type {TrainingSession} from './training.ts';

// An illustrative cross-skill journey, not hard prerequisites between tracks.
// The order does not alter skill-specific ladders, unlock criteria or CI.
export const OVERALL_SKILL_ORDER:readonly SkillKey[]=[
 'l_sit','handstand','muscle_up','back_lever','front_lever','human_flag',
 'handstand_push_up','one_arm_pull_up','one_arm_handstand','planche'
];
export type JourneyId=SkillKey|'frog'|'mastery';
export type JourneyNode={
 id:JourneyId;skill:SkillKey;label:string;goal:string;best:number|null;met:boolean;
 status:'achieved'|'next'|'upcoming'|'unrecorded'|'mastery';
};
const goalText=(target:number,unit:'sec'|'reps')=>target+' '+(unit==='reps'&&target===1?'rep':unit);

export function overallJourney(assessment:Assessment|undefined,rows:TrainingSession[]){
 const frog=milestoneEvidence(MILESTONES.planche[0],rows,assessment);
 const values=withTrainingSkills(assessment,rows)??blankValues();
 const nodes:JourneyNode[]=[{id:'frog',skill:'planche',label:'Frog hold',goal:goalText(MILESTONES.planche[0].target,'sec'),best:frog.best,met:frog.met,status:frog.met?'achieved':'unrecorded'}];
 for(const key of OVERALL_SKILL_ORDER){
  const spec=MILESTONES[key].at(-1)!;
  const evidence=milestoneEvidence(spec,rows,assessment);
  if(evidence.best!==null)values[key]=evidence.best;
  nodes.push({id:key,skill:key,label:key==='planche'?'Full planche':ALL_SKILLS.find(([k])=>k===key)![1],
   goal:goalText(spec.target,spec.unit),best:evidence.best,met:evidence.met,status:evidence.met?'achieved':'upcoming'});
 }
 const unlocked=nodes.filter(n=>n.id!=='frog'&&n.met).length;
 // A later verified planche stage means a missing frog record is not a barrier.
 const plancheBeyondFrog=checkpointStatus('planche',rows,assessment).slice(1).some(n=>n.met);
 const newToSkills=unlocked===0&&!plancheBeyondFrog;
 const recommendation=assessment?nextSkill(values):undefined;
 const nextId:JourneyId|undefined=newToSkills&&!frog.met?'frog':recommendation?.key;
 const next=nodes.find(n=>n.id===nextId);
 if(next)next.status='next';
 // Keep recorded results independent; never fill earlier nodes from a later skill.
 // Preview later interests in conceptual order, putting the current personalized
 // recommendation first when the frog hold is the starting step.
 const outstanding=nodes.filter(n=>n.id!=='frog'&&!n.met&&n.id!==nextId);
 const upcoming=next?[...outstanding].sort((a,b)=>Number(b.id===recommendation?.key)-Number(a.id===recommendation?.key)).slice(0,2):[];
 nodes.push({id:'mastery',skill:'planche',label:'Two-finger planche',goal:'Aspirational mastery',best:null,met:false,status:'mastery'});
 return {nodes,unlocked,total:OVERALL_SKILL_ORDER.length,next,upcoming,assessed:!!assessment};
}
