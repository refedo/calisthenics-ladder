import {tr} from './i18n';
import type {CSSProperties} from 'react';
import type {SkillKey} from './scoring';
import type {checkpointStatus} from './skillMilestones';

import {PLANCHE_HORIZONS} from './journeyHorizons';

type Checkpoint=ReturnType<typeof checkpointStatus>[number];

export function SkillJourney({skill,label,checkpoints,nextIndex}:{skill:SkillKey;label:string;checkpoints:Checkpoint[];nextIndex?:number}){
 const planche=skill==='planche';
 const stages=checkpoints.map(c=>({name:c.label,horizon:planche?PLANCHE_HORIZONS[c.name]:'',goal:c.target+' '+(c.unit==='reps'&&c.target===1?'rep':c.unit)+(c.minAddedLoadRatio?' · +'+Math.round(c.minAddedLoadRatio*100)+'% BW':''),index:c.index,met:c.met,assisted:c.quality==='assisted',optional:!!c.optional,mastery:false}));
 if(planche)stages.push({name:'Two-finger planche',horizon:'No reliable timeline',goal:'Aspirational mastery · expert-only feat',index:stages.length,met:false,assisted:false,optional:true,mastery:true});
 return <section className="panel skill-journey">
  <div className="section-head"><div><h3>{tr(label)}{tr(" journey")}</h3><p className="small muted">{tr(planche?'Illustrative horizons from your first calisthenics session — not time between steps.':'Follow the stages; assisted work is preparation, not a strict achievement.')}</p></div>{planche&&<span className="tag">{tr("Concept timeline")}</span>}</div>
  <ol className="journey-board" aria-label={tr(label+' progression')}>{stages.map((s,i)=>{
   const row3=Math.floor(i/3),col3=row3%2===0?i%3:2-i%3;
   const row2=Math.floor(i/2),col2=row2%2===0?i%2:1-i%2;
   const connection=(n:number)=>i===stages.length-1?'none':(i+1)%n===0?'down':Math.floor(i/n)%2===0?'right':'left';
   const style={'--journey-row3':row3+1,'--journey-col3':col3+1,'--journey-row2':row2+1,'--journey-col2':col2+1} as CSSProperties;
   return <li key={s.index} style={style} className={'journey-node edge-desktop-'+connection(3)+' edge-mobile-'+connection(2)+(s.met?' complete':'')+(s.index===nextIndex&&!s.mastery?' next':'')+(s.assisted?' assisted':'')+(s.mastery?' mastery':'')}>
    {s.horizon&&<span className="journey-time">{tr(s.horizon)}</span>}
    <div className="journey-card-content"><span className="journey-dot" aria-hidden="true">{tr(s.met?'✓':s.mastery?'★':i+1)}</span>
    {s.mastery?<div><strong>{tr(s.name)}</strong><small>{tr(s.goal)}</small></div>:<button className="journey-stage" onClick={()=>document.getElementById('skill-milestone-'+s.index)?.scrollIntoView({behavior:'smooth',block:'center'})}><strong>{tr(s.name)}</strong><small>{tr(s.goal)}</small></button>}
    {s.assisted&&<span className="journey-kind">{tr("Band-assisted")}</span>}{s.optional&&!s.mastery&&<span className="journey-kind">{tr("Optional · momentum")}</span>}{s.index===nextIndex&&!s.mastery&&<span className="journey-kind">{tr("Next milestone")}</span>}</div>
   </li>;
  })}</ol>
  {planche&&<div className="journey-footer"><p><strong>{tr("Progress at your own pace.")}</strong>{tr(" These broad example ranges are not research-backed estimates or personal targets. Some athletes need substantially longer; some never achieve a full planche. Advance by control and comfort, not the calendar.")}</p><p><strong>{tr("Two-finger planche is not a training target or CI unlock.")}</strong>{tr(" It puts exceptional load on the fingers and is shown only as an aspirational mastery destination. Do not attempt it without qualified specialist guidance. ")}<a href="https://www.asht.org/sites/asht/files/docs/2026/Pulley%20Injuries%202026.pdf" target="_blank" rel="noreferrer">{tr("Hand injury risk ↗")}</a></p></div>}
 </section>;
}
