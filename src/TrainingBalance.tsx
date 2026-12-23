import {tr,dateLocale} from './i18n';
import {trainingCoverage,trainingToday} from './training';
import type {TrainingSession} from './training';
import {categoryAbility} from './scoring';
import type {Assessment} from './scoring';
const dateLabel=(date:string)=>new Intl.DateTimeFormat(dateLocale(),{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
export function TrainingBalance({rows,assessments,onAssess}:{rows:TrainingSession[];assessments:Assessment[];onAssess:()=>void}){
 const coverage=trainingCoverage(rows,trainingToday()),ability=categoryAbility(assessments);
 return <>
   <section className="panel">
    <div className="section-head"><h3>{tr("Training balance")}</h3><span className="tag">{tr("Last 28 days")}</span></div>
    <p>{tr(coverage.trainingDays)}{tr(" logged training days. Counts are based only on checked exercises; each has one primary category and focus.")}</p>
    <div className="category-grid">{coverage.counts.filter(c=>c.category!=='Other').map(c=><div className="category-card" key={c.category}>
     <h3>{tr(c.category)}</h3><div className="category-count">{tr(c.days)}<small>{tr(" training ")}{tr(c.days===1?'day':'days')}</small></div>
     <div className="bar"><i style={{width:(coverage.trainingDays?100*c.days/coverage.trainingDays:0)+'%'}}/></div>
     <p>{tr(c.exercises)}{tr(" completed exercises")}{tr(c.knownSets>0?' · '+c.sets+' recorded sets':'')}</p>
     {c.focus.length>0&&<div className="focus-list">{c.focus.map(([f,n])=><span key={f}>{tr(f)} <b>{tr(n)}</b></span>)}</div>}
    </div>)}</div>
    {coverage.neglected.length>0?<div className="notice"><strong>{tr("Review your coverage: ")}{tr(coverage.neglected.join(', '))}.</strong>{tr(" These categories have substantially fewer logged training days. Consider including them in your routine if your goals and recovery allow.")}</div>:<p className="small muted">{tr(coverage.trainingDays<3?'Log at least three training days to identify potential coverage gaps.':'No substantial gap flagged by the current rule; this does not mean workload or recovery is optimal.')}</p>}
    <small className="muted">{tr("Frequency is not muscle load or strength. Aerobic and other/warm-up/skill work are excluded from the four-category comparison. ")}{tr(coverage.unclassified>0?coverage.unclassified+' completed entries are uncategorized.':'')}</small>
   </section>
   <section className="panel">
    <div className="section-head"><h3>{tr("Category performance")}</h3><button className="link" onClick={onAssess}>{tr("Log assessment →")}</button></div>
    <div className="category-grid">{ability.map(a=><div className="category-card" key={a.category}><h3>{tr(a.category)}</h3><div className="category-count">{tr(a.value??'—')}{a.value!=null&&<small> / 100</small>}</div>{a.value!=null?<div className="bar"><i style={{width:a.value+'%'}}/></div>:<small className="muted">{tr("Not assessed")}</small>}<p>{tr(a.detail)}</p>{a.date&&<small className="muted">{tr(dateLabel(a.date))}</small>}</div>)}</div>
    <p className="small muted">{tr("Push and pull use the current CI components. Legs and core are independent, provisional endurance benchmarks (50 controlled squat reps and 120 seconds plank = 100). These are not validated strength ratings or mandatory targets and do not affect CI or rankings.")}</p>
   </section>
 </>;
}
