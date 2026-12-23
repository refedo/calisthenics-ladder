import {tr,dateLocale} from './i18n';
import {useState} from 'react';
import {monthlyTraining,repetitionSummary,normalizedExercise} from './training';
import {estimateCalories} from './calories';
import type {TrainingLog} from './useTrainingLog';
type Aerobic=ReturnType<typeof repetitionSummary>['aerobic'];
const km=(metres:number,known:number)=>known?(metres/1000).toLocaleString(undefined,{maximumFractionDigits:2}):'—';
function AerobicCard({rows}:{rows:Aerobic}){
 const t=rows.reduce((a,r)=>({metres:a.metres+r.metres,known:a.known+r.known}),{metres:0,known:0});
 return <div className="category-card aerobic-card">
  <h3><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.500 3c-1.8 0-3 .5-4.500 2-1.500-1.500-2.700-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4 3 5.500l7 7z"/><path d="M3.200 12h5.300l1-2 2 4.500 2-7 1.500 4.500h5.800"/></svg>{tr("Aerobic")}</h3>
  <div className="category-count">{tr(km(t.metres,t.known))} <small>{tr("km")}</small></div>
  <div className="bar spacer" aria-hidden="true"/>
  <div className="muscle-rows">{['Running','Row erg','Ski erg'].map(name=>{const r=rows.find(x=>x.name===name);return <div key={name}><span>{tr(name)}</span><strong>{tr(r?km(r.metres,r.known):'—')}</strong></div>;})}</div>
 </div>;
}
export function TrainingProgress({log,weightKg}:{log:TrainingLog;weightKg?:number}){
 const [metric,setMetric]=useState('total');
 if(log.loading)return <section className="panel">{tr("Loading your training progress…")}</section>;
 if(log.loadError)return <section className="panel notice error">{tr("Training progress unavailable: ")}{tr(log.loadError)} <button className="link" onClick={log.retry}>{tr("Retry")}</button></section>;
 const calories=log.rows.reduce((n,r)=>n+estimateCalories(r.items,weightKg),0),summary=repetitionSummary(log.rows),monthly=monthlyTraining(log.rows);
 const points=monthly.map(m=>({month:m.month,reps:metric==='total'?m.total:metric.startsWith('exercise:')?m.exercises.find(e=>'exercise:'+normalizedExercise(e.name)===metric)?.reps??0:metric.startsWith('family:')?m.families.find(f=>f.name===metric.slice(7))?.reps??0:m.categories.find(c=>c.name===metric)?.reps??0}));
 const max=Math.max(1,...points.map(p=>p.reps));
 return <>
 <section className="panel rep-tracker">
  <div className="section-head"><h3>{tr("Lifetime training volume")}</h3><span className="tag">{tr("All sessions")}</span></div>
  <div className="rep-total"><strong>{tr(summary.total.toLocaleString())}</strong><span>{tr(" confirmed reps")}</span></div>
  <p className="calorie-total"><strong>≈ {tr(calories.toLocaleString())}{tr(" kcal")}</strong>{tr(" burned, estimated from your reps")}{tr(weightKg?', distance and body weight':' and distance for a 70 kg athlete')}{tr(". Timed holds are not counted.")}</p>
  <div className="category-grid muscle-volume">{summary.categories.map(c=><div className="category-card" key={c.name}><h3>{tr(c.name)}</h3><div className="category-count">{tr(c.reps.toLocaleString())} <small>{tr("reps")}</small></div><div className="bar"><i style={{width:(summary.total?100*c.reps/summary.total:0)+'%'}}/></div><div className="muscle-rows">{c.focus.map(f=><div key={f.name}><span>{tr(f.name)}</span><strong>{tr(f.reps.toLocaleString())}</strong></div>)}</div></div>)}<AerobicCard rows={summary.aerobic}/></div>
  <p className="small muted">{tr(summary.uncategorizedReps>0?summary.uncategorizedReps.toLocaleString()+' reps have no category. ':'')}{tr("Each completed repetition is assigned to its recorded primary focus only, not every muscle involved. Aerobic distance and holds are separate. ")}{tr(summary.unrecorded?summary.unrecorded+' completed non-aerobic entries have no numeric rep total.':'')}</p>
  <h3 className="progress-subhead">{tr("Movement totals")}</h3>
  <div className="category-grid">{summary.families.map(f=><div className="category-card" key={f.name}><h3>{tr(f.name)}</h3><div className="category-count">{tr(f.reps.toLocaleString())}</div></div>)}</div>
  {summary.exercises.length>0?<div className="table-scroll"><table><thead><tr><th>{tr("Exercise")}</th><th>{tr("Category")}</th><th>{tr("Reps")}</th></tr></thead><tbody>{summary.exercises.map(e=><tr key={e.category+'|'+e.name}><td>{tr(e.name)}</td><td>{tr(e.category)}</td><td>{tr(e.reps.toLocaleString())}</td></tr>)}</tbody></table></div>:<p>{tr("No confirmed repetitions yet.")}</p>}
 </section>
 <section className="panel">
  <div className="section-head"><h3>{tr("Monthly training volume")}</h3><select aria-label={tr("Training volume metric")} value={metric} onChange={e=>setMetric(e.target.value)}><option value="total">{tr("All reps")}</option>{summary.categories.map(c=><option key={c.name} value={c.name}>{tr(c.name)}</option>)}{summary.families.map(f=><option key={f.name} value={'family:'+f.name}>{tr(f.name)}</option>)}<optgroup label="Individual movements">{summary.exercises.map(e=><option key={normalizedExercise(e.name)} value={'exercise:'+normalizedExercise(e.name)}>{tr(e.name)} · {tr(e.category)}</option>)}</optgroup></select></div>
  {points.length?<div className="trend-bars">{points.map(p=><div className="trend-col" key={p.month}><small>{tr(p.reps.toLocaleString())}</small><div className="trend-track"><i style={{height:100*p.reps/max+'%'}}/></div><small>{tr(new Date(p.month+'-01T12:00:00Z').toLocaleDateString(dateLocale(),{month:'short',year:'2-digit',timeZone:'UTC'}))}</small></div>)}</div>:<p>{tr("No training logs yet.")}</p>}
  <p className="small muted">{tr("Sum of confirmed repetitions logged in each month. Assessment scores are not added to these totals.")}</p>
 </section>
 </>;
}

