import {useState} from 'react';
import {monthlyTraining,repetitionSummary,normalizedExercise} from './training';
import type {TrainingLog} from './useTrainingLog';
// Totals show a dash, not zero, when nothing was recorded.
type Aerobic=ReturnType<typeof repetitionSummary>['aerobic'];
const km=(metres:number,known:number)=>known?(metres/1000).toLocaleString(undefined,{maximumFractionDigits:2}):'—';
const whole=(total:number,known:number)=>known?total.toLocaleString():'—';
function AerobicCard({rows}:{rows:Aerobic}){
 const t=rows.reduce((a,r)=>({metres:a.metres+r.metres,known:a.known+r.known,minutes:a.minutes+r.minutes,timed:a.timed+r.timed,calories:a.calories+r.calories,burned:a.burned+r.burned}),{metres:0,known:0,minutes:0,timed:0,calories:0,burned:0});
 return <div className="category-card aerobic-card">
  <h3><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.500 3c-1.8 0-3 .5-4.500 2-1.500-1.500-2.700-2-4.500-2A5.500 5.500 0 0 0 2 8.500c0 2.300 1.500 4 3 5.500l7 7z"/><path d="M3.200 12h5.300l1-2 2 4.500 2-7 1.500 4.500h5.800"/></svg>Aerobic</h3>
  <div className="aerobic-totals">{[[km(t.metres,t.known),'km'],[whole(t.minutes,t.timed),'minutes'],[whole(t.calories,t.burned),'kcal']].map(([value,unit])=><div key={unit}><strong>{value}</strong><small>{unit}</small></div>)}</div>
  {rows.length?<table><thead><tr><th>Movement</th><th>km</th><th>min</th><th>kcal</th></tr></thead><tbody>{rows.map(r=><tr key={r.name}><td>{r.name}</td><td>{km(r.metres,r.known)}</td><td>{whole(r.minutes,r.timed)}</td><td>{whole(r.calories,r.burned)}</td></tr>)}</tbody></table>:<p>No aerobic work confirmed yet. Log running, row erg or ski erg under Train.</p>}
 </div>;
}
export function TrainingProgress({log}:{log:TrainingLog}){
 const [metric,setMetric]=useState('total');
 if(log.loading)return <section className="panel">Loading your training progress…</section>;
 if(log.loadError)return <section className="panel notice error">Training progress unavailable: {log.loadError} <button className="link" onClick={log.retry}>Retry</button></section>;
 const summary=repetitionSummary(log.rows),monthly=monthlyTraining(log.rows);
 const points=monthly.map(m=>({month:m.month,reps:metric==='total'?m.total:metric.startsWith('exercise:')?m.exercises.find(e=>'exercise:'+e.category+'|'+normalizedExercise(e.name)===metric)?.reps??0:metric.startsWith('family:')?m.families.find(f=>f.name===metric.slice(7))?.reps??0:m.categories.find(c=>c.name===metric)?.reps??0}));
 const max=Math.max(1,...points.map(p=>p.reps));
 return <>
 <section className="panel rep-tracker">
  <div className="section-head"><h3>Lifetime training volume</h3><span className="tag">All sessions</span></div>
  <div className="rep-total"><strong>{summary.total.toLocaleString()}</strong><span> confirmed reps</span></div>
  <div className="category-grid muscle-volume">{summary.categories.map(c=><div className="category-card" key={c.name}><h3>{c.name}</h3><div className="category-count">{c.reps.toLocaleString()} <small>reps</small></div><div className="bar"><i style={{width:(summary.total?100*c.reps/summary.total:0)+'%'}}/></div><div className="muscle-rows">{c.focus.map(f=><div key={f.name}><span>{f.name}</span><strong>{f.reps.toLocaleString()}</strong></div>)}</div></div>)}</div>
  <AerobicCard rows={summary.aerobic}/>
  <p className="small muted">{summary.uncategorizedReps>0?summary.uncategorizedReps.toLocaleString()+' reps have no category. ':''}Each completed repetition is assigned to its recorded primary focus only, not every muscle involved. Aerobic distance and holds are separate. {summary.unrecorded?summary.unrecorded+' completed non-aerobic entries have no numeric rep total.':''}</p>
  <h3 className="progress-subhead">Movement totals</h3>
  <div className="category-grid">{summary.families.map(f=><div className="category-card" key={f.name}><h3>{f.name}</h3><div className="category-count">{f.reps.toLocaleString()}</div></div>)}</div>
  {summary.exercises.length>0?<div className="table-scroll"><table><thead><tr><th>Exercise</th><th>Category</th><th>Reps</th></tr></thead><tbody>{summary.exercises.map(e=><tr key={e.category+'|'+e.name}><td>{e.name}</td><td>{e.category}</td><td>{e.reps.toLocaleString()}</td></tr>)}</tbody></table></div>:<p>No confirmed repetitions yet.</p>}
 </section>
 <section className="panel">
  <div className="section-head"><h3>Monthly training volume</h3><select aria-label="Training volume metric" value={metric} onChange={e=>setMetric(e.target.value)}><option value="total">All reps</option>{summary.categories.map(c=><option key={c.name}>{c.name}</option>)}{summary.families.map(f=><option key={f.name} value={'family:'+f.name}>{f.name}</option>)}<optgroup label="Individual movements">{summary.exercises.map(e=><option key={e.category+'|'+normalizedExercise(e.name)} value={'exercise:'+e.category+'|'+normalizedExercise(e.name)}>{e.name} · {e.category}</option>)}</optgroup></select></div>
  {points.length?<div className="trend-bars">{points.map(p=><div className="trend-col" key={p.month}><small>{p.reps.toLocaleString()}</small><div className="trend-track"><i style={{height:100*p.reps/max+'%'}}/></div><small>{new Date(p.month+'-01T12:00:00Z').toLocaleDateString('en',{month:'short',year:'2-digit',timeZone:'UTC'})}</small></div>)}</div>:<p>No training logs yet.</p>}
  <p className="small muted">Sum of confirmed repetitions logged in each month. Assessment scores are not added to these totals.</p>
 </section>
 </>;
}
