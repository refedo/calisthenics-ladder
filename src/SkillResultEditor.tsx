import {tr} from './i18n';
import {useState} from 'react';
import type {SkillResult,TrainingItem} from './training';
import {validSkillResult} from './skillMilestones';
import type {SkillMetric} from './skillMilestones';
export function SkillResultEditor({item,spec,disabled,onSave,weightKg}:{item:TrainingItem;spec:SkillMetric;disabled:boolean;weightKg?:number;onSave:(v:SkillResult|null)=>Promise<boolean>}){
 const [open,setOpen]=useState(false),[value,setValue]=useState(''),[other,setOther]=useState(''),[addedLoad,setAddedLoad]=useState(''),[bodyWeight,setBodyWeight]=useState(''),[error,setError]=useState('');
 const existing=validSkillResult(item.skill_result)&&item.skill_result.unit===spec.unit?item.skill_result:null;
 const label=spec.unit==='sec'?'best hold':spec.quality==='momentum'?'best controlled kipping set':'best clean set';
 const plural=spec.unit==='sec'?'sec':'reps';
 function start(){setValue(existing?String(existing.value):'');setOther(existing?.other_side==null?'':String(existing.other_side));setAddedLoad(existing?.load_kg==null?'':String(existing.load_kg));setBodyWeight(existing?.body_weight_kg==null?(weightKg&&weightKg>0?String(weightKg):''):String(existing.body_weight_kg));setError('');setOpen(true)}
 async function submit(){
  const first=value.trim()===''?null:Number(value),second=other.trim()===''?null:Number(other);
  if(first===null&&second===null){if(await onSave(null))setOpen(false);return;}
  const r={unit:spec.unit,value:first,other_side:spec.bothSides?second:null,...(spec.minAddedLoadRatio?{load_kg:addedLoad.trim()===''?null:Number(addedLoad),body_weight_kg:bodyWeight.trim()===''?null:Number(bodyWeight)}:{})};
  if(spec.minAddedLoadRatio&&(!(r.load_kg!>0)||!(r.body_weight_kg!>0)||!Number.isFinite(r.load_kg)||!Number.isFinite(r.body_weight_kg))){setError('Enter added load and your body weight for this set.');return;}
  if(!validSkillResult(r)||(spec.bothSides&&second===null)){setError('Enter '+(spec.bothSides?'both sides as ':'a ')+'whole number from 0 to 1000.');return}
  if(await onSave(r))setOpen(false);
 }
 const summary=existing?spec.bothSides?'Left '+existing.value+' / right '+(existing.other_side??'—')+' '+plural:existing.value+' '+plural+' · '+label+(spec.minAddedLoadRatio&&existing.load_kg!=null?' · +'+existing.load_kg+' kg':''):null;
 return <div className="skill-result-log">
  {open?<form className="skill-result-form" onSubmit={e=>{e.preventDefault();void submit()}}>
    <div className="skill-result-fields"><label>{tr(spec.bothSides?'Left '+label:label.charAt(0).toUpperCase()+label.slice(1))} ({tr(plural)})<input autoFocus type="number" inputMode="numeric" min="0" max="1000" step="1" value={value} placeholder="—" disabled={disabled} onChange={e=>setValue(e.target.value)}/></label>
    {spec.bothSides&&<label>{tr("Right ")}{tr(label)} ({tr(plural)})<input type="number" inputMode="numeric" min="0" max="1000" step="1" value={other} placeholder="—" disabled={disabled} onChange={e=>setOther(e.target.value)}/></label>}{spec.minAddedLoadRatio&&<><label>{tr("Added weight (kg)")}<input type="number" min="0.1" max="1000" step="0.1" inputMode="decimal" required value={addedLoad} onChange={e=>setAddedLoad(e.target.value)} disabled={disabled}/></label><label>{tr("Body weight at this set (kg)")}<input type="number" min="0.1" max="1000" step="0.01" inputMode="decimal" required value={bodyWeight} onChange={e=>setBodyWeight(e.target.value)} disabled={disabled}/></label></>}</div>
    {spec.formCue&&<small>{tr(spec.formCue)}</small>}
    <small>{tr("Record one controlled set or continuous hold, not the session total.")}{tr(spec.quality==='assisted'?' Record the band used in the exercise details; assisted results never count as strict.':spec.quality==='momentum'?' Kipping is optional, not a strict repetition.':spec.quality==='strict'?' Count only unassisted, strict form.':'')}{tr(spec.bothSides?' Both sides are needed for bilateral milestones.':'')}{tr(spec.minAddedLoadRatio?' Any comfortable added load may be recorded; the illustrative benchmark counts sets at or above +'+Math.round(spec.minAddedLoadRatio*100)+'% body weight.':'')}</small>
    <div className="skill-result-actions"><button className="primary compact" disabled={disabled}>{tr("Save result")}{tr(!item.done&&value.trim()!==''?' & mark done':'')}</button><button className="link" type="button" onClick={()=>setOpen(false)}>{tr("Cancel")}</button>{existing&&<button type="button" className="link" disabled={disabled} onClick={async()=>{if(await onSave(null))setOpen(false)}}>{tr("Clear")}</button>}</div>{error&&<small role="alert" className="goal-gap">{tr(error)}</small>}
   </form>:<button className="skill-result-toggle" type="button" disabled={disabled} onClick={start} aria-label={tr('Record '+label+' for '+item.name)}><span className="skill-result-icon" aria-hidden="true">◎</span><span>{tr(summary??'Log '+label+' ('+plural+')')}<small>{tr(existing?(item.done?'Counts toward Skills Roadmap':'Check exercise done to count'):'Skills Roadmap result')}</small></span><span aria-hidden="true">✎</span></button>}
 </div>
}
