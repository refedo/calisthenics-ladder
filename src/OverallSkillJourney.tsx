import {tr} from './i18n';
import type {CSSProperties} from 'react';
import type {Assessment,SkillKey} from './scoring';
import type {TrainingLog} from './useTrainingLog';
import {overallJourney} from './overallJourney';

type Props={assessment?:Assessment;level?:string;log:TrainingLog;onSkill:(skill:SkillKey)=>void;onAssess:()=>void};
export function OverallSkillJourney({assessment,level,log,onSkill,onAssess}:Props){
 const available=!log.loading&&!log.loadError;
 const journey=overallJourney(assessment,available?log.rows:[]);
 const next=available?journey.next:undefined;
 const status=(s:typeof journey.nodes[number])=>s.status==='mastery'?'Mastery vision':s.met?'✓ Achieved':!available?'Training records pending':s.status==='next'?'Next focus':s.id==='frog'?'Starting step · not recorded':'Upcoming';
 const open=(skill:SkillKey)=>assessment?onSkill(skill):onAssess();
 return <section className="panel skill-journey overall-journey" aria-labelledby="overall-journey-title">
  <div className="section-head"><div><h3 id="overall-journey-title">{tr("Your skills journey")}</h3><p className="muted small">{tr("From frog hold to mastery. Tap a skill to explore its detailed ladder.")}</p></div><span className="tag green">{tr(journey.unlocked)}/{tr(journey.total)}{tr(" skills")}{tr(available?'':' · tests')}</span></div>
  <div className="overall-journey-summary">
   <div><small>{tr("Current CI level")}</small><strong>{tr(level??'Not assessed')}</strong></div>
   <div><small>{tr(available?(next?.id==='frog'?'Starting skill':'Next focus'):'Progress')}</small><strong>{tr(available?(next?.label??(assessment?'Maintain your skills':'Log baseline')):(log.loadError?'Training results unavailable':'Checking training records'))}</strong></div>
   {available&&journey.upcoming.length>0&&<div><small>{tr("Explore next")}</small><strong>{tr(journey.upcoming.map(n=>n.label).join(' · '))}</strong></div>}
  </div>
  <div className="bar overall-progress" role="progressbar" aria-label={tr("Tracked skills achieved")} aria-valuenow={journey.unlocked} aria-valuemin={0} aria-valuemax={journey.total}><i style={{width:100*journey.unlocked/journey.total+'%'}}/></div>
  {log.loading&&<p className="small muted" role="status">{tr("Loading training results. Showing assessment results for now.")}</p>}
  {log.loadError&&<div className="notice error" role="alert">{tr("Training results unavailable; showing assessments only. ")}<button className="link" onClick={log.retry}>{tr("Retry")}</button></div>}
  {!assessment&&<p className="small muted"><button className="link" onClick={onAssess}>{tr("Log your baseline →")}</button>{tr(" to open personalized strength targets.")}</p>}
  <ol className="journey-board" aria-label={tr("All skills in a suggested progression")}>
   {journey.nodes.map((n,i)=>{
    const row3=Math.floor(i/3),col3=row3%2===0?i%3:2-i%3;
    const row2=Math.floor(i/2),col2=row2%2===0?i%2:1-i%2;
    const connection=(cols:number)=>i===journey.nodes.length-1?'none':(i+1)%cols===0?'down':Math.floor(i/cols)%2===0?'right':'left';
    const style={'--journey-row3':row3+1,'--journey-col3':col3+1,'--journey-row2':row2+1,'--journey-col2':col2+1} as CSSProperties;
    const mastery=n.id==='mastery';
    const className='journey-node edge-desktop-'+connection(3)+' edge-mobile-'+connection(2)+(n.met?' complete':'')+(next?.id===n.id?' next':'')+(mastery?' mastery':'');
    const content=<><span className="journey-dot" aria-hidden="true">{tr(n.met?'✓':mastery?'★':i+1)}</span><div className="overall-node-label"><strong>{tr(n.label)}</strong><small>{tr(mastery?n.goal:n.goal+' goal')}</small>{!mastery&&n.best!==null&&<small>{tr("Recorded: ")}{tr(n.best)} {tr(n.goal.endsWith('sec')?'sec':n.best===1?'rep':'reps')}</small>}<span className={'overall-node-status '+(n.met||next?.id===n.id?'gain':'')}>{tr(status(n))}</span></div></>;
    return <li key={n.id} style={style} className={className} aria-current={next?.id===n.id?'step':undefined}>{mastery?<div className="journey-card-content overall-node">{tr(content)}</div>:<button type="button" className="journey-card-content overall-node" onClick={()=>open(n.skill)} aria-label={tr(n.label+', '+status(n)+', goal '+n.goal+(assessment?', open detailed ladder':', log baseline'))}>{tr(content)}</button>}</li>;
   })}
  </ol>
  <div className="journey-footer"><p>{tr("Skills can develop in parallel. Only recorded clean results count; a later achievement does not automatically mark earlier skills complete. Follow your foundation and individual skill ladders.")}</p><p>{tr("Two-finger planche is an aspirational, expert-only feat, not a scored skill, required milestone or training prescription.")}</p></div>
 </section>;
}
