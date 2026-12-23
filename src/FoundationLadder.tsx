import {tr} from './i18n';
import {FOUNDATIONS,foundationStatus,foundationWorkout,nextCheckpoint} from './skillMilestones';
import type {FoundationKey} from './skillMilestones';
import {blankValues} from './scoring';
import type {Assessment} from './scoring';
import type {TrainingLog} from './useTrainingLog';
import type {ProgramTemplate} from './programs';

export function FoundationLadder({assessment,log,onTrain}:{assessment?:Assessment;log:TrainingLog;onTrain:(template:ProgramTemplate)=>void}){
 const tracks=(Object.keys(FOUNDATIONS) as FoundationKey[]).map(key=>{
  const stages=foundationStatus(key,log.rows,assessment);
  return {key,track:FOUNDATIONS[key],stages,achieved:stages.at(-1)!.met,next:nextCheckpoint(stages)};
 });
 const complete=tracks.filter(t=>t.achieved).length;
 return <section className="panel foundation-ladder">
  <div className="section-head"><div><h3>{tr("Foundation ladder")}</h3><p className="small muted">{tr("Your first clean rep is a milestone. Start with the variation you can control.")}</p></div><span className="tag">{tr(complete)}/{tr(tracks.length)}{tr(" first reps")}</span></div>
  {log.loading?<p>{tr("Loading training results…")}</p>:log.loadError?<p className="notice error">{tr("Training results unavailable. ")}<button className="link" onClick={log.retry}>{tr("Retry")}</button></p>:null}
  <div className="foundation-grid">{tracks.map(({key,track,stages,achieved,next})=><details key={key} className="foundation-track">
   <summary><div><strong>{tr(track.label)}</strong><small>{tr(achieved?'✓ First strict rep achieved':next?'Next: '+next.label:'First clean rep')}</small></div><span className={achieved?'gain':'muted'}>{tr(achieved?'1/1':'0/1')}</span></summary>
   <p className="small">{tr(track.form)}</p>
   <ol className="skill-checkpoints tracked-checkpoints">{stages.map(stage=><li key={stage.index}><span className={'checkpoint-num '+(stage.met?'reached':'')}>{tr(stage.met?'✓':stage.index+1)}</span><div className="checkpoint-content"><strong>{tr(stage.name)}</strong>{stage.label!==stage.name&&<small className="muted">{tr(stage.label)}</small>}<small>{tr(stage.best??'—')} / {tr(stage.target)} {tr(stage.unit==='reps'&&stage.target===1?'rep':stage.unit)}</small>{stage.source&&<small className="muted">{tr(stage.source)}{tr(stage.date?' · '+stage.date:'')}</small>}</div><button type="button" className="link milestone-log" disabled={log.loading||!!log.loadError} onClick={()=>onTrain(foundationWorkout(key,stage.index,assessment??blankValues()))}>{tr(stage.met?'Log again':'Log result')}</button></li>)}</ol>
  </details>)}</div>
  <small className="muted">{tr("A banded rep, negative or hold is useful progress, but only one clean, unassisted full rep earns the first-rep milestone. If you already have it, you need not repeat easier steps.")}</small>
 </section>;
}
