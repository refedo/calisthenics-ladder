import {useEffect,useState,useMemo,useRef} from 'react';
import {supabase} from './supabase';
import {calendarDays,monthShift,trainingToday,trainingStatus,doneCount,reusableSession,resetItems,scheduled,CATEGORIES,FOCUSES,trainingCoverage,itemPlannedReps,repNumber,setTrainingDone,repetitionSummary,distanceNumber,plannedDistance,plannedRepCount,classifyMovement} from './training';
import type {TrainingItem,TrainingCategory} from './training';

import {categoryAbility,score} from './scoring';
import type {Assessment} from './scoring';
import {addProgramItems,archivedProgramsForDate,programItems,exerciseLibrary,DEMO_PROGRAMS} from './programs';
import type {ProgramSelection,ProgramTemplate,ProgramExercise} from './programs';

const dateLabel=(date:string)=>new Intl.DateTimeFormat('en',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const monthLabel=(month:string)=>new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
import {MovementPicker} from './MovementPicker';
import type {TrainingLog} from './useTrainingLog';
const message=(e:unknown)=>(e as {message?:string}).message??String(e);
export function Training({demo,userId,assessments,onAssess,onPrograms,selection,onClearSelection,log,onProgress}:{demo:boolean;userId?:string;assessments:Assessment[];onAssess:()=>void;onPrograms:()=>void;selection:ProgramSelection|null;onClearSelection:()=>void;log:TrainingLog;onProgress:()=>void}){
 const today=trainingToday();
 const [date,setDate]=useState(selection?.date??today),[month,setMonth]=useState((selection?.date??today).slice(0,7));
 const {rows,loading,busy,loadError}=log;
 const [error,setError]=useState(''),[retry,setRetry]=useState(0);
 const [archives,setArchives]=useState<ProgramTemplate[]>([]),[archiveError,setArchiveError]=useState(''),[archiveChoice,setArchiveChoice]=useState('');
 const [target,setTarget]=useState(''),[block,setBlock]=useState(''),[actualDistance,setActualDistance]=useState('');
 const [pickerKey,setPickerKey]=useState(0);
 const [quick,setQuick]=useState<{id:string;value:string}|null>(null);
 const sessionRef=useRef<HTMLElement>(null),editorRef=useRef<HTMLFormElement>(null);
 const [actualReps,setActualReps]=useState('');
 const [name,setName]=useState(''),[details,setDetails]=useState(''),[category,setCategory]=useState<TrainingCategory>('Push'),[focus,setFocus]=useState('General'),[sets,setSets]=useState(''),[editing,setEditing]=useState<string|null>(null);
 useEffect(()=>{
  let active=true;setArchives([]);setArchiveError('');
  async function loadArchives(){
   try{
    if(demo){if(active)setArchives(DEMO_PROGRAMS);return;}
    if(!supabase||!userId)return;
    const {data,error}=await supabase.from('program_templates').select('id,theme,title,collection,level,source_on,weekday,notes,exercises,published').eq('published',true);
    if(error)throw error;
    if(active)setArchives((data??[]) as ProgramTemplate[]);
   }catch(e){if(active)setArchiveError(message(e));}
  }
  void loadArchives();return()=>{active=false;};
 },[demo,userId,retry]);
 const byDate=new Map(rows.map(r=>[r.trained_on,r.items]));
 const stored=byDate.get(date)??[];
 const matches=useMemo(()=>archivedProgramsForDate(archives,date),[archives,date]);
 const activeArchive=matches.find(t=>t.id===archiveChoice)??matches[0];
 const preview=useMemo(()=>activeArchive?programItems(activeArchive):[],[activeArchive]);
 const isPreview=!stored.length&&!selection&&preview.length>0;
 const items=isPreview?preview:stored;
 const done=doneCount(items),status=trainingStatus(stored),source=reusableSession(rows,date);
 const dayReps=repetitionSummary(stored.length?[{trained_on:date,items:stored}]:[]);
 const monthRows=rows.filter(r=>r.trained_on.startsWith(month));
 const completedDays=monthRows.filter(r=>trainingStatus(r.items)==='completed').length;
 const total=monthRows.length;
 const library=useMemo(()=>exerciseLibrary(archives,assessments.length?score(assessments.at(-1)!).level:'Beginner'),[archives,assessments]);
 const archiveDates=new Set(archives.map(t=>t.source_on));
 const attachedArchives=matches.filter(t=>stored.some(i=>i.template_id===t.id));
 const attachableArchives=matches.filter(t=>!attachedArchives.some(a=>a.id===t.id));
 const canEdit=!loading&&!busy&&!loadError;
 function clearEditor(){setName('');setDetails('');setSets('');setActualReps('');setActualDistance('');setTarget('');setBlock('');setEditing(null);setQuick(null);setPickerKey(n=>n+1);}
 function choose(next:string,scroll=false){setDate(next);setMonth(next.slice(0,7));setArchiveChoice('');if(selection&&next!==date)onClearSelection();clearEditor();setError('');if(scroll&&window.matchMedia('(max-width: 760px)').matches)requestAnimationFrame(()=>sessionRef.current?.scrollIntoView({behavior:'smooth',block:'start'}));}
 function edit(item:TrainingItem){setEditing(item.id);setName(item.name);setDetails(item.details);setCategory(item.category??'Push');setFocus(item.focus??'General');setSets(item.sets==null?'':String(item.sets));setActualReps(repNumber(item.actual_reps)==null?'':String(item.actual_reps));setTarget(item.target??'');setBlock(item.block??'');setActualDistance(distanceNumber(item.actual_distance_m)==null?'':String(item.actual_distance_m));setQuick(null);if(window.matchMedia('(max-width: 760px)').matches)requestAnimationFrame(()=>editorRef.current?.scrollIntoView({behavior:'smooth',block:'center'}));}
 const coverage=trainingCoverage(rows,today);
 const ability=categoryAbility(assessments);
 function pick(e:ProgramExercise){setName(e.name);setCategory(e.category);setFocus(e.focus);setTarget(e.target);setBlock(e.block);setActualReps('');setActualDistance('');}
 async function persist(next:TrainingItem[]){
  if(!canEdit)return false;setError('');
  try{await log.save(date,next);return true;}catch(e){setError('Could not save: '+message(e));return false;}
 }
 async function saveQuick(item:TrainingItem){
  if(!quick||quick.id!==item.id)return;
  const aerobic=item.category==='Aerobic',n=quick.value.trim()===''?null:(aerobic?distanceNumber(Number(quick.value)):repNumber(Number(quick.value)));
  if(quick.value.trim()!==''&&n===null){setError('Enter a valid non-negative whole number.');return;}
  if(await persist(items.map(i=>i.id===item.id?{...i,...(aerobic?{actual_distance_m:n}:{actual_reps:n})}:i)))setQuick(null);
 }
 return <>
  <div className="training-summary">
   <div><h2>Training check-in</h2><p>Log your workout, tick off each exercise and watch your calendar light up.</p></div>
   <div className="program-card-actions"><button className="secondary compact" disabled={busy} onClick={onPrograms}>Choose program</button><button className="secondary compact" disabled={busy} onClick={()=>choose(today)}>Today</button></div>
  </div>
  {loadError&&<div role="alert" className="notice error">Training log unavailable: {loadError} <button className="link" onClick={log.retry}>Retry</button></div>}
  {archiveError&&<div role="alert" className="notice error">Archived workouts unavailable: {archiveError} <button className="link" disabled={busy} onClick={()=>setRetry(n=>n+1)}>Retry</button></div>}
  <div className="training-grid">
   <section className="panel training-calendar">
    <div className="section-head"><h3>{monthLabel(month)}</h3><div className="calendar-nav"><button className="secondary compact" aria-label="Previous month" disabled={busy} onClick={()=>setMonth(m=>monthShift(m,-1))}>‹</button><button className="secondary compact" aria-label="Next month" disabled={busy||month>=today.slice(0,7)} onClick={()=>setMonth(m=>monthShift(m,1))}>›</button></div></div>
    <div className="training-stats"><div><strong>{loading?'—':completedDays}</strong><small>Completed</small></div><div><strong>{loading?'—':total-completedDays}</strong><small>In progress</small></div></div>
    <div className="calendar-grid">
     {['Sat','Sun','Mon','Tue','Wed','Thu','Fri'].map(day=><span className="calendar-weekday" key={day}>{day}</span>)}
     {calendarDays(month).map((day,i)=>{
      if(!day)return <span key={'blank'+i}/>;
      const state=trainingStatus(byDate.get(day)),isPlanned=scheduled(day),linked=archiveDates.has(day);
      return <button key={day} type="button" className={'calendar-day '+state+(date===day?' selected':'')+(day===today?' current':'')+(isPlanned?' planned':'')+(linked?' linked':'')} disabled={busy||day>today} aria-pressed={day===date} aria-label={dateLabel(day)+', '+(state==='unlogged'?(isPlanned?'usual training day, not logged':'not logged'):state==='completed'?'completed':'in progress')+(linked?', archived workout available':'')} onClick={()=>choose(day,true)}>{Number(day.slice(-2))}<span aria-hidden="true">{state==='completed'?'✓':state==='partial'?'•':linked?'▤':isPlanned?'·':''}</span></button>;
     })}
    </div>
    <div className="calendar-legend"><span><i className="legend-done"/> Completed</span><span><i className="legend-progress"/> In progress</span><span><i className="legend-planned"/> Sat / Mon / Wed</span><span><i className="legend-linked"/> Workout available</span></div>
    <p className="small muted">Tap a date with a workout symbol to open its archived checklist. Completion is based on your own check-in.</p>
   </section>
   <section className="panel training-session" ref={sessionRef}>
    <div className="section-head"><div><div className="eyebrow">{date===today?'TODAY':'SELECTED SESSION'}</div><h3>{dateLabel(date)}</h3></div><span className={'tag '+(status==='completed'?'green':'')}>{status==='completed'?'✓ Completed':status==='partial'?'In progress':'Not logged'}</span></div>
    {loading?<p>Loading sessions…</p>:<>
     {selection&&<div className="notice"><strong>{selection.template.title} · {selection.template.level}</strong><p>Add the planned checklist to {dateLabel(date)}. Existing items will be kept and planned targets will not be counted as actual results.</p><div className="program-card-actions"><button className="primary compact" disabled={!canEdit} onClick={async()=>{try{const next=addProgramItems(items,selection.template);if(next.length===items.length){setError('This template is already in the session.');onClearSelection();return;}if(await persist(next))onClearSelection();}catch(e){setError(message(e));}}}>Add workout</button><button className="link" disabled={busy} onClick={onClearSelection}>Cancel</button></div></div>}
     {!selection&&matches.length>0&&<div className="archive-session">
      {isPreview?<><div className="eyebrow">ARCHIVED WORKOUT</div>
       {matches.length>1?<label>Choose workout<select value={activeArchive?.id} disabled={!canEdit} onChange={e=>{setArchiveChoice(e.target.value);clearEditor();}}>{matches.map(t=><option key={t.id} value={t.id}>{t.title} · {t.level}</option>)}</select></label>:<h3>{activeArchive?.title} · {activeArchive?.level}</h3>}
       {activeArchive?.notes&&<p className="small muted">{activeArchive.notes}</p>}
       <p className="small">Your team's historical workout. Check only what you actually performed; nothing is logged just by opening this date.</p>
      </>:<>
       {attachedArchives.map(t=><div key={t.id}><strong>{t.title} · {t.level}</strong>{t.notes&&<p className="small muted">{t.notes}</p>}</div>)}
       {attachableArchives.map(t=><div className="archive-add" key={t.id}><span>{t.title} · {t.level}</span><button className="secondary compact" disabled={!canEdit} onClick={async()=>{try{await persist(addProgramItems(stored,t));}catch(e){setError(message(e));}}}>Add workout</button></div>)}
      </>}
     </div>}
     {items.length>0&&<p className="small muted">Checking done records your entered reps, or the exact planned total if you performed it as written. Tap the actual reps or distance to change the result. Only confirmed results count.</p>}
     <div className="training-progress"><div><strong>{done} / {items.length}</strong> exercises done <span>{items.length?Math.round(done/items.length*100):0}%</span></div><div className="bar"><i style={{width:(items.length?done/items.length*100:0)+'%'}}/></div></div>
     {stored.length>0&&<p className="small"><strong>{dayReps.total.toLocaleString()} recorded reps</strong> in this session</p>}
     {status==='completed'&&<div className="session-success" role="status">✓ Session accomplished!</div>}
     {items.length>0?<div className="exercise-list">{items.map(item=><div className={'exercise-row '+(item.done?'checked':'')} key={item.id}>
      <label><input type="checkbox" checked={item.done} disabled={!canEdit} onChange={e=>void persist(items.map(x=>x.id===item.id?setTrainingDone(x,e.target.checked):x))}/><span><strong>{item.name}</strong><small>{[item.category??'Uncategorized',item.focus&&item.focus!=='General'?item.focus:'',item.sets!=null?item.sets+' sets':'',item.details].filter(Boolean).join(' · ')}</small>{item.target&&<small className="planned-target">{item.block?item.block+' · ':''}Plan: {item.target}</small>}</span></label>
      <button className="link exercise-edit" disabled={!canEdit} onClick={()=>edit(item)}>Edit</button><button className="link exercise-remove" disabled={!canEdit} aria-label={'Remove '+item.name} title={'Remove '+item.name} onClick={()=>{if(editing===item.id)clearEditor();void persist(items.filter(x=>x.id!==item.id));}}>×</button>
      <div className="quick-log">
       {quick?.id===item.id?<form className="quick-reps" onSubmit={e=>{e.preventDefault();void saveQuick(item);}}>
        <label>{item.category==='Aerobic'?'Actual distance (m)':'Actual total reps'}<input autoFocus type="number" inputMode="numeric" min="0" max={item.category==='Aerobic'?1000000:100000} step="1" value={quick.value} disabled={!canEdit} onChange={e=>setQuick({...quick,value:e.target.value})}/></label>
        <button className="primary compact" disabled={!canEdit}>Save</button><button type="button" className="link" disabled={busy} onClick={()=>setQuick(null)}>Cancel</button>
       </form>:<button type="button" className="quick-value" disabled={!canEdit} onClick={()=>{const value=item.category==='Aerobic'?distanceNumber(item.actual_distance_m):repNumber(item.actual_reps);setQuick({id:item.id,value:value===null?'':String(value)});}} aria-label={'Change actual '+(item.category==='Aerobic'?'distance':'reps')+' for '+item.name}>
        {item.category==='Aerobic'?(distanceNumber(item.actual_distance_m)!==null?item.actual_distance_m!.toLocaleString()+' m actual':!item.done&&plannedDistance(item.target,item.block)!==null?plannedDistance(item.target,item.block)!.toLocaleString()+' m planned · enter actual':'Enter actual distance'):(repNumber(item.actual_reps)!==null?item.actual_reps+' actual reps':!item.done&&itemPlannedReps(item)!=null?itemPlannedReps(item)+' reps planned · enter actual':'Enter actual reps')} <span aria-hidden="true">✎</span>
       </button>}
      </div>
     </div>)}</div>:<p className="training-empty">No workout recorded for this date. Add exercises below or reuse a previous session.</p>}
     {items.length===0&&source&&<button className="secondary compact reuse-workout" disabled={!canEdit} onClick={()=>void persist(resetItems(source.items))}>Reuse workout · {dateLabel(source.trained_on)}</button>}
     {items.length>0&&done<items.length&&<button className="secondary compact" disabled={!canEdit} onClick={()=>void persist(items.map(i=>setTrainingDone(i,true)))}>Mark all done as performed</button>}
     <form ref={editorRef} className="training-add" onSubmit={async e=>{e.preventDefault();if(!name.trim()||(!editing&&items.length>=50))return;const existing=items.find(i=>i.id===editing);const newItem:TrainingItem=classifyMovement({...existing,id:existing?.id??crypto.randomUUID(),name:name.trim(),details:details.trim(),done:existing?.name===name.trim()?existing.done:false,category,focus,sets:sets===''?null:Number(sets),target:target.trim(),block:block.trim(),planned_reps:category==='Aerobic'?null:plannedRepCount(target,block),actual_reps:category==='Aerobic'?null:actualReps===''?null:repNumber(Number(actualReps)),actual_distance_m:category==='Aerobic'&&actualDistance!==''?distanceNumber(Number(actualDistance)):null});if(await persist(existing?items.map(i=>i.id===existing.id?newItem:i):[...items,newItem]))clearEditor();}}>
      <h3>{editing?'Edit exercise':'Add exercise'}</h3><MovementPicker key={(editing??"add")+pickerKey} name={name} library={library} disabled={!canEdit||(!editing&&items.length>=50)} onSelect={pick} onCustom={v=>{setName(v);if(!v){setCategory('Push');setFocus('General');setTarget('');setBlock('');}}}/>
      <div className="training-form-pair"><label>Category<select value={category} disabled={!canEdit} onChange={e=>{setCategory(e.target.value as TrainingCategory);setFocus(FOCUSES[e.target.value as TrainingCategory][0]);}}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label><label>Primary focus<select value={focus} disabled={!canEdit} onChange={e=>setFocus(e.target.value)}>{FOCUSES[category].map(f=><option key={f}>{f}</option>)}</select></label></div>
     <label>Actual sets (optional)<input type="number" min="1" max="100" step="1" value={sets} placeholder="e.g. 3" disabled={!canEdit} onChange={e=>setSets(e.target.value)}/></label>
     <label>Planned target<input maxLength={300} value={target} disabled={!canEdit} onChange={e=>setTarget(e.target.value)} placeholder="Sets, reps, hold, distance"/></label><label>Block / circuit<input maxLength={100} value={block} disabled={!canEdit} onChange={e=>setBlock(e.target.value)}/></label>
     {category==='Aerobic'?<label>Actual distance (m)<input type="number" min="0" max="1000000" step="1" value={actualDistance} disabled={!canEdit} onChange={e=>setActualDistance(e.target.value)}/></label>:<label>Actual total reps (optional)<input type="number" min="0" max="100000" step="1" value={actualReps} placeholder="Total reps across all sets" disabled={!canEdit} onChange={e=>setActualReps(e.target.value)}/></label>}
     <label>Other actual details (optional)<input value={details} maxLength={100} placeholder="e.g. 10 seconds, +5 kg" disabled={!canEdit||(!editing&&items.length>=50)} onChange={e=>setDetails(e.target.value)}/></label>
      <div className="training-editor-actions"><button className="primary compact" disabled={!canEdit||!name.trim()||(!editing&&items.length>=50)}>{editing?'Save changes':'+ Add exercise'}</button>{editing&&<button type="button" className="secondary compact" disabled={!canEdit} onClick={clearEditor}>Cancel</button>}</div>
     </form>
     {items.length===50&&<p className="small">Maximum 50 exercises per session.</p>}
     <div className="training-save small muted" role="status">{busy?'Saving…':stored.length?'Changes saved automatically. Only your actual completed exercises should be checked.':'Your training log is private.'}</div>
     {error&&<div className="notice error" role="alert">{error}</div>}
    </>}
   </section>
  </div>
  {!loading&&!loadError&&<>
   <section className="panel training-cta"><div><h3>Training progress</h3><p>All cumulative exercise and muscle-group totals are in Progress.</p></div><button className="primary compact" onClick={onProgress}>View progress →</button></section>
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
    <small className="muted">Frequency is not muscle load or strength. Aerobic and other/warm-up/skill work are excluded from the four-category comparison. {coverage.unclassified>0?coverage.unclassified+' completed entries are uncategorized.':''}</small>
   </section>
   <section className="panel">
    <div className="section-head"><h3>Category performance</h3><button className="link" onClick={onAssess}>Log assessment →</button></div>
    <div className="category-grid">{ability.map(a=><div className="category-card" key={a.category}><h3>{a.category}</h3><div className="category-count">{a.value??'—'}{a.value!=null&&<small> / 100</small>}</div>{a.value!=null?<div className="bar"><i style={{width:a.value+'%'}}/></div>:<small className="muted">Not assessed</small>}<p>{a.detail}</p>{a.date&&<small className="muted">{dateLabel(a.date)}</small>}</div>)}</div>
    <p className="small muted">Push and pull use the current CI components. Legs and core are independent, provisional endurance benchmarks (50 controlled squat reps and 120 seconds plank = 100). These are not validated strength ratings or mandatory targets and do not affect CI or rankings.</p>
   </section>
  </>}
 </>;
}
