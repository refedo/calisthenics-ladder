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
  <div className="section-head"><div><h3>Foundation ladder</h3><p className="small muted">Your first clean rep is a milestone. Start with the variation you can control.</p></div><span className="tag">{complete}/{tracks.length} first reps</span></div>
  {log.loading?<p>Loading training results…</p>:log.loadError?<p className="notice error">Training results unavailable. <button className="link" onClick={log.retry}>Retry</button></p>:null}
  <div className="foundation-grid">{tracks.map(({key,track,stages,achieved,next})=><details key={key} className="foundation-track">
   <summary><div><strong>{track.label}</strong><small>{achieved?'✓ First strict rep achieved':next?'Next: '+next.label:'First clean rep'}</small></div><span className={achieved?'gain':'muted'}>{achieved?'1/1':'0/1'}</span></summary>
   <p className="small">{track.form}</p>
   <ol className="skill-checkpoints tracked-checkpoints">{stages.map(stage=><li key={stage.index}><span className={'checkpoint-num '+(stage.met?'reached':'')}>{stage.met?'✓':stage.index+1}</span><div className="checkpoint-content"><strong>{stage.label}</strong><small>{stage.best??'—'} / {stage.target} {stage.unit==='reps'&&stage.target===1?'rep':stage.unit}</small>{stage.source&&<small className="muted">{stage.source}{stage.date?' · '+stage.date:''}</small>}</div><button type="button" className="link milestone-log" disabled={log.loading||!!log.loadError} onClick={()=>onTrain(foundationWorkout(key,stage.index,assessment??blankValues()))}>{stage.met?'Log again':'Log result'}</button></li>)}</ol>
  </details>)}</div>
  <small className="muted">A banded rep, negative or hold is useful progress, but only one clean, unassisted full rep earns the first-rep milestone. If you already have it, you need not repeat easier steps.</small>
 </section>;
}
