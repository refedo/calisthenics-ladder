import {useEffect,useState} from 'react';
import {supabase} from './supabase';
import {calendarDays,monthShift,trainingToday,trainingStatus,doneCount,reusableSession,resetItems,scheduled,CATEGORIES,FOCUSES,trainingCoverage} from './training';
import type {TrainingItem,TrainingSession,TrainingCategory} from './training';

import {categoryAbility} from './scoring';
import type {Assessment} from './scoring';
import {addProgramItems} from './programs';
import type {ProgramSelection} from './programs';

const dateLabel=(date:string)=>new Intl.DateTimeFormat('en',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const monthLabel=(month:string)=>new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
const demoKey='cl-training-demo-v1';
const message=(e:unknown)=>(e as {message?:string}).message??String(e);
export function Training({demo,userId,assessments,onAssess,onPrograms,selection,onClearSelection}:{demo:boolean;userId?:string;assessments:Assessment[];onAssess:()=>void;onPrograms:()=>void;selection:ProgramSelection|null;onClearSelection:()=>void}){
 const today=trainingToday();
 const [date,setDate]=useState(selection?.date??today),[month,setMonth]=useState((selection?.date??today).slice(0,7));
 const [rows,setRows]=useState<TrainingSession[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[loadError,setLoadError]=useState(''),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 const [name,setName]=useState(''),[details,setDetails]=useState(''),[category,setCategory]=useState<TrainingCategory>('Push'),[focus,setFocus]=useState('General'),[sets,setSets]=useState(''),[editing,setEditing]=useState<string|null>(null);
 useEffect(()=>{
  let active=true;setLoading(true);setLoadError('');setRows([]);
  async function load(){
   try{
    let result:TrainingSession[]=[];
    if(demo){result=JSON.parse(localStorage.getItem(demoKey)||'[]');}
    else {
     if(!supabase||!userId)throw Error('Sign in first.');
     const {data,error}=await supabase.from('training_sessions').select('trained_on,items').eq('user_id',userId).order('trained_on');
     if(error)throw error;
     result=(data??[]) as TrainingSession[];
    }
    if(active)setRows(result);
   }catch(e){if(active)setLoadError(message(e));}
   finally{if(active)setLoading(false);}
  }
  void load();return()=>{active=false;};
 },[demo,userId,retry]);
 const byDate=new Map(rows.map(r=>[r.trained_on,r.items]));
 const items=byDate.get(date)??[];
 const done=doneCount(items),status=trainingStatus(items),source=reusableSession(rows,date);
 const monthRows=rows.filter(r=>r.trained_on.startsWith(month));
 const completedDays=monthRows.filter(r=>trainingStatus(r.items)==='completed').length;
 const total=monthRows.length;
 const canEdit=!loading&&!busy&&!loadError;
 function clearEditor(){setName('');setDetails('');setSets('');setEditing(null);}
 function choose(next:string){setDate(next);setMonth(next.slice(0,7));clearEditor();setError('');}
 function edit(item:TrainingItem){setEditing(item.id);setName(item.name);setDetails(item.details);setCategory(item.category??'Push');setFocus(item.focus??'General');setSets(item.sets==null?'':String(item.sets));}
 const coverage=trainingCoverage(rows,today);
 const ability=categoryAbility(assessments);
 async function persist(next:TrainingItem[]){
  if(!canEdit)return false;setBusy(true);setError('');
  const entry={trained_on:date,items:next};
  const updated=[...rows.filter(r=>r.trained_on!==date),...(next.length?[entry]:[])].sort((a,b)=>a.trained_on.localeCompare(b.trained_on));
  try{
   if(demo)localStorage.setItem(demoKey,JSON.stringify(updated));
   else{
    if(!supabase||!userId)throw Error('Sign in first.');
    const request=next.length?supabase.from('training_sessions').upsert({...entry,user_id:userId},{onConflict:'user_id,trained_on'}):supabase.from('training_sessions').delete().eq('user_id',userId).eq('trained_on',date);
    const {error}=await request;if(error)throw error;
   }
   setRows(updated);return true;
  }catch(e){setError('Could not save: '+message(e));return false;}
  finally{setBusy(false);}
 }
 return <>
  <div className="training-summary">
   <div><h2>Training check-in</h2><p>Log your workout, tick off each exercise and watch your calendar light up.</p></div>
   <div className="program-card-actions"><button className="secondary compact" disabled={busy} onClick={onPrograms}>Choose program</button><button className="secondary compact" disabled={busy} onClick={()=>choose(today)}>Today</button></div>
  </div>
  {loadError&&<div role="alert" className="notice error">Training log unavailable: {loadError} <button className="link" onClick={()=>setRetry(n=>n+1)}>Retry</button></div>}
  <div className="training-grid">
   <section className="panel training-calendar">
    <div className="section-head"><h3>{monthLabel(month)}</h3><div className="calendar-nav"><button className="secondary compact" aria-label="Previous month" disabled={busy} onClick={()=>setMonth(m=>monthShift(m,-1))}>‹</button><button className="secondary compact" aria-label="Next month" disabled={busy||month>=today.slice(0,7)} onClick={()=>setMonth(m=>monthShift(m,1))}>›</button></div></div>
    <div className="training-stats"><div><strong>{loading?'—':completedDays}</strong><small>Completed</small></div><div><strong>{loading?'—':total-completedDays}</strong><small>In progress</small></div></div>
    <div className="calendar-grid">
     {['Sat','Sun','Mon','Tue','Wed','Thu','Fri'].map(day=><span className="calendar-weekday" key={day}>{day}</span>)}
     {calendarDays(month).map((day,i)=>{
      if(!day)return <span key={'blank'+i}/>;
      const state=trainingStatus(byDate.get(day)),isPlanned=scheduled(day);
      return <button key={day} type="button" className={'calendar-day '+state+(date===day?' selected':'')+(day===today?' current':'')+(isPlanned?' planned':'')} disabled={busy||day>today} aria-pressed={day===date} aria-label={dateLabel(day)+', '+(state==='unlogged'?(isPlanned?'usual training day, not logged':'not logged'):state==='completed'?'completed':'in progress')} onClick={()=>choose(day)}>{Number(day.slice(-2))}<span aria-hidden="true">{state==='completed'?'✓':state==='partial'?'•':isPlanned?'·':''}</span></button>;
     })}
    </div>
    <div className="calendar-legend"><span><i className="legend-done"/> Completed</span><span><i className="legend-progress"/> In progress</span><span><i className="legend-planned"/> Sat / Mon / Wed</span></div>
    <p className="small muted">Choose any past date to log a session. Dots mark the usual training days, not attendance.</p>
   </section>
   <section className="panel training-session">
    <div className="section-head"><div><div className="eyebrow">{date===today?'TODAY':'SELECTED SESSION'}</div><h3>{dateLabel(date)}</h3></div><span className={'tag '+(status==='completed'?'green':'')}>{status==='completed'?'✓ Completed':status==='partial'?'In progress':'Not logged'}</span></div>
    {loading?<p>Loading sessions…</p>:<>
     {selection&&<div className="notice"><strong>{selection.template.title} · {selection.template.level}</strong><p>Add the planned checklist to {dateLabel(date)}. Existing items will be kept and planned targets will not be counted as actual results.</p><div className="program-card-actions"><button className="primary compact" disabled={!canEdit} onClick={async()=>{try{const next=addProgramItems(items,selection.template);if(next.length===items.length){setError('This template is already in the session.');onClearSelection();return;}if(await persist(next))onClearSelection();}catch(e){setError(message(e));}}}>Add workout</button><button className="link" disabled={busy} onClick={onClearSelection}>Cancel</button></div></div>}
     <div className="training-progress"><div><strong>{done} / {items.length}</strong> exercises done <span>{items.length?Math.round(done/items.length*100):0}%</span></div><div className="bar"><i style={{width:(items.length?done/items.length*100:0)+'%'}}/></div></div>
     {status==='completed'&&<div className="session-success" role="status">✓ Session accomplished!</div>}
     {items.length>0?<div className="exercise-list">{items.map(item=><div className={'exercise-row '+(item.done?'checked':'')} key={item.id}>
      <label><input type="checkbox" checked={item.done} disabled={!canEdit} onChange={e=>void persist(items.map(x=>x.id===item.id?{...x,done:e.target.checked}:x))}/><span><strong>{item.name}</strong><small>{[item.category??'Uncategorized',item.focus&&item.focus!=='General'?item.focus:'',item.sets!=null?item.sets+' sets':'',item.details].filter(Boolean).join(' · ')}</small>{item.target&&<small className="planned-target">{item.block?item.block+' · ':''}Plan: {item.target}</small>}</span></label>
      <button className="link exercise-edit" disabled={!canEdit} onClick={()=>edit(item)}>Edit</button><button className="link exercise-remove" disabled={!canEdit} aria-label={'Remove '+item.name} title={'Remove '+item.name} onClick={()=>{if(editing===item.id)clearEditor();void persist(items.filter(x=>x.id!==item.id));}}>×</button>
     </div>)}</div>:<p className="training-empty">No workout recorded for this date. Add exercises below or reuse a previous session.</p>}
     {items.length===0&&source&&<button className="secondary compact reuse-workout" disabled={!canEdit} onClick={()=>void persist(resetItems(source.items))}>Reuse workout · {dateLabel(source.trained_on)}</button>}
     {items.length>0&&done<items.length&&<button className="secondary compact" disabled={!canEdit} onClick={()=>void persist(items.map(i=>({...i,done:true})))}>Mark all done</button>}
     <form className="training-add" onSubmit={async e=>{e.preventDefault();if(!name.trim()||(!editing&&items.length>=50))return;const existing=items.find(i=>i.id===editing);const newItem:TrainingItem={...existing,id:existing?.id??crypto.randomUUID(),name:name.trim(),details:details.trim(),done:existing?.done??false,category,focus,sets:sets===''?null:Number(sets)};if(await persist(existing?items.map(i=>i.id===existing.id?newItem:i):[...items,newItem]))clearEditor();}}>
      <h3>{editing?'Edit exercise':'Add exercise'}</h3><label>Exercise<input value={name} required maxLength={100} placeholder="e.g. Pull-ups" disabled={!canEdit||(!editing&&items.length>=50)} onChange={e=>setName(e.target.value)}/></label>
      <div className="training-form-pair"><label>Category<select value={category} disabled={!canEdit} onChange={e=>{setCategory(e.target.value as TrainingCategory);setFocus('General');}}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label><label>Primary focus<select value={focus} disabled={!canEdit} onChange={e=>setFocus(e.target.value)}>{FOCUSES[category].map(f=><option key={f}>{f}</option>)}</select></label></div>
     <label>Actual sets (optional)<input type="number" min="1" max="100" step="1" value={sets} placeholder="e.g. 3" disabled={!canEdit} onChange={e=>setSets(e.target.value)}/></label>
     <label>Actual reps / time / load (optional)<input value={details} maxLength={100} placeholder="e.g. 8 reps, 10 seconds, +5 kg" disabled={!canEdit||(!editing&&items.length>=50)} onChange={e=>setDetails(e.target.value)}/></label>
      <div className="training-editor-actions"><button className="primary compact" disabled={!canEdit||!name.trim()||(!editing&&items.length>=50)}>{editing?'Save changes':'+ Add exercise'}</button>{editing&&<button type="button" className="secondary compact" disabled={!canEdit} onClick={clearEditor}>Cancel</button>}</div>
     </form>
     {items.length===50&&<p className="small">Maximum 50 exercises per session.</p>}
     <div className="training-save small muted" role="status">{busy?'Saving…':items.length?'Changes saved automatically. Only your actual completed exercises should be checked.':'Your training log is private.'}</div>
     {error&&<div className="notice error" role="alert">{error}</div>}
    </>}
   </section>
  </div>
  {!loading&&!loadError&&<>
   <section className="panel">
    <div className="section-head"><h3>Training balance</h3><span className="tag">Last 28 days</span></div>
    <p>{coverage.trainingDays} logged training days. Counts are based only on checked exercises; each has one primary category and focus.</p>
    <div className="category-grid">{coverage.counts.filter(c=>c.category!=='Other').map(c=><div className="category-card" key={c.category}>
     <h3>{c.category}</h3><div className="category-count">{c.days}<small> training {c.days===1?'day':'days'}</small></div>
     <div className="bar"><i style={{width:(coverage.trainingDays?100*c.days/coverage.trainingDays:0)+'%'}}/></div>
     <p>{c.exercises} completed exercises{c.knownSets>0?' · '+c.sets+' recorded sets':''}</p>
     {c.focus.length>0&&<div className="focus-list">{c.focus.map(([f,n])=><span key={f}>{f} <b>{n}</b></span>)}</div>}
    </div>)}</div>
    {coverage.neglected.length>0?<div className="notice"><strong>Review your coverage: {coverage.neglected.join(', ')}.</strong> These categories have substantially fewer logged training days. Consider including them in your routine if your goals and recovery allow.</div>:<p className="small muted">{coverage.trainingDays<3?'Log at least three training days to identify potential coverage gaps.':'No substantial gap flagged by the current rule; this does not mean workload or recovery is optimal.'}</p>}
    <small className="muted">Frequency is not muscle load or strength. Other/warm-up/skill work is excluded from the four-category comparison. {coverage.unclassified>0?coverage.unclassified+' completed entries are uncategorized.':''}</small>
   </section>
   <section className="panel">
    <div className="section-head"><h3>Category performance</h3><button className="link" onClick={onAssess}>Log assessment →</button></div>
    <div className="category-grid">{ability.map(a=><div className="category-card" key={a.category}><h3>{a.category}</h3><div className="category-count">{a.value??'—'}{a.value!=null&&<small> / 100</small>}</div>{a.value!=null?<div className="bar"><i style={{width:a.value+'%'}}/></div>:<small className="muted">Not assessed</small>}<p>{a.detail}</p>{a.date&&<small className="muted">{dateLabel(a.date)}</small>}</div>)}</div>
    <p className="small muted">Push and pull use the current CI components. Legs and core are independent, provisional endurance benchmarks (50 controlled squat reps and 120 seconds plank = 100). These are not validated strength ratings or mandatory targets and do not affect CI or rankings.</p>
   </section>
   <section className="panel">
    <div className="section-head"><h3>Exercise history</h3><span className="tag">Last 28 days</span></div>
    {coverage.exercises.length?<div className="table-scroll"><table><thead><tr><th>Exercise</th><th>Category</th><th>Days trained</th><th>Done entries</th><th>Recorded sets</th><th>Latest details</th></tr></thead><tbody>{coverage.exercises.map(e=><tr key={e.category+'|'+e.name.toLowerCase()}><td>{e.name}</td><td>{e.category}</td><td>{e.days}</td><td>{e.entries}</td><td>{e.knownSets?e.sets:'—'}</td><td>{e.details||'—'}</td></tr>)}</tbody></table></div>:<p>No completed exercises recorded yet.</p>}
   </section>
  </>}
 </>;
}
