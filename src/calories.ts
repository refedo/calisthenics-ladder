import {aerobicName,classifyMovement,distanceNumber,normalizedExercise,repNumber} from './training.ts';
import type {TrainingItem,TrainingCategory} from './training.ts';

// Rough working figures for a 70 kg athlete, for motivation only. Not measured values.
const REFERENCE_KG=70;
const PER_REP:Record<TrainingCategory,number>={Push:0.45,Pull:0.8,Legs:0.35,Core:0.25,Aerobic:0,Other:0.3};
const BY_NAME:[RegExp,number][]=[[/muscle-up/,1.5],[/pull-up|chin-up/,1],[/\bdip\b/,0.6],[/push-up/,0.4]];
const PER_KM:Record<string,number>={'Running':70,'Row erg':56,'Ski erg':56};

export function estimateCalories(items:TrainingItem[],weightKg:number=REFERENCE_KG):number{
 let kcal=0;
 for(const raw of items){
  const item=classifyMovement(raw);
  if(!item.done)continue;
  if(item.category==='Aerobic'){
   kcal+=(distanceNumber(item.actual_distance_m)??0)/1000*(PER_KM[aerobicName(item.name)??'']??60);
   continue;
  }
  const name=normalizedExercise(item.name),perRep=BY_NAME.find(([match])=>match.test(name))?.[1]??PER_REP[item.category??'Other'];
  kcal+=(repNumber(item.actual_reps)??0)*perRep;
 }
 return Math.round(kcal*weightKg/REFERENCE_KG);
}
