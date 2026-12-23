import {tr,dateLocale} from './i18n';
import {useEffect,useState,useMemo,useRef} from 'react';
import {supabase} from './supabase';
import {calendarDays,monthShift,trainingToday,trainingStatus,doneCount,reusableSession,resetItems,scheduled,CATEGORIES,FOCUSES,itemPlannedReps,repNumber,setTrainingDone,repetitionSummary,distanceNumber,plannedDistance,plannedRepCount,classifyMovement,normalizedExercise} from './training';
import type {TrainingItem,TrainingCategory} from './training';

import {score} from './scoring';
import {estimateCalories} from './calories';
import type {Assessment} from './scoring';
import {addProgramItems,archivedProgramsForDate,programItems,exerciseLibrary,exercisesFor,DEMO_PROGRAMS,canonicalProgram} from './programs';
import type {ProgramSelection,ProgramTemplate,ProgramExercise} from './programs';

const dateLabel=(date:string)=>new Intl.DateTimeFormat(dateLocale(),{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
const monthLabel=(month:string)=>new Intl.DateTimeFormat(dateLocale(),{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
import {MovementPicker} from './MovementPicker';
import {SkillResultEditor} from './SkillResultEditor';
import {skillMetricForMovement} from './skillMilestones';
import type {TrainingLog} from './useTrainingLog';
const message=(e:unknown)=>(e as {message?:string}).message??String(e);
export function Training({demo,userId,assessments,onAssess,onPrograms,selection,onClearSelection,log,onProgress,weightKg}:{weightKg?:number;demo:boolean;userId?:string;assessments:Assessment[];onAssess:()=>void;onPrograms:()=>void;selection:ProgramSelection|null;onClearSelection:()=>void;log:TrainingLog;onProgress:()=>void}){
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
    if(active)setArchives(((data??[]) as ProgramTemplate[]).map(canonicalProgram));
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
 const dayCalories=estimateCalories(stored,weightKg);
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
 function pick(e:ProgramExercise){setName(e.name);setCategory(e.category);setFocus(e.focus);setTarget(e.target);setBlock(e.block);setActualReps('');setActualDistance('');}
 // A movement picked from the list no longer applies once the list changes; a typed name is kept.
 function changeFilter(nextCategory:TrainingCategory,nextFocus:string){
  if(!editing&&library.some(e=>normalizedExercise(e.name)===normalizedExercise(name))){setName('');setTarget('');setBlock('');}
  setPickerKey(n=>n+1);setCategory(nextCategory);setFocus(nextFocus);
 }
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
   <div><h2>{tr("Training check-in")}</h2><p>{tr("Log your workout honestly. Prioritize clean reps, steady holds and consistency over higher numbers.")}</p></div>
   <div className="program-card-actions"><button className="secondary compact" disabled={busy} onClick={onPrograms}>{tr("Choose program")}</button><button className="secondary compact" disabled={busy} onClick={()=>choose(today)}>{tr("Today")}</button></div>
  </div>
  {loadError&&<div role="alert" className="notice error">{tr("Training log unavailable: ")}{tr(loadError)} <button className="link" onClick={log.retry}>{tr("Retry")}</button></div>}
  {archiveError&&<div role="alert" className="notice error">{tr("Archived workouts unavailable: ")}{tr(archiveError)} <button className="link" disabled={busy} onClick={()=>setRetry(n=>n+1)}>{tr("Retry")}</button></div>}
  <div className="training-grid">
   <section className="panel training-calendar">
    <div className="section-head"><h3>{tr(monthLabel(month))}</h3><div className="calendar-nav"><button className="secondary compact" aria-label={tr("Previous month")} disabled={busy} onClick={()=>setMonth(m=>monthShift(m,-1))}>‹</button><button className="secondary compact" aria-label={tr("Next month")} disabled={busy||month>=today.slice(0,7)} onClick={()=>setMonth(m=>monthShift(m,1))}>›</button></div></div>
    <div className="training-stats"><div><strong>{tr(loading?'—':completedDays)}</strong><small>{tr("Completed")}</small></div><div><strong>{tr(loading?'—':total-completedDays)}</strong><small>{tr("In progress")}</small></div></div>
    <div className="calendar-grid">
     {['Sat','Sun','Mon','Tue','Wed','Thu','Fri'].map(day=><span className="calendar-weekday" key={day}>{tr(day)}</span>)}
     {calendarDays(month).map((day,i)=>{
      if(!day)return <span key={'blank'+i}/>;
      const state=trainingStatus(byDate.get(day)),isPlanned=scheduled(day),linked=archiveDates.has(day);
      return <button key={day} type="button" className={'calendar-day '+state+(date===day?' selected':'')+(day===today?' current':'')+(isPlanned?' planned':'')+(linked?' linked':'')} disabled={busy||day>today} aria-pressed={day===date} aria-label={tr(dateLabel(day)+', '+(state==='unlogged'?(isPlanned?'usual training day, not logged':'not logged'):state==='completed'?'completed':'in progress')+(linked?', archived workout available':''))} onClick={()=>choose(day,true)}>{tr(Number(day.slice(-2)))}<span aria-hidden="true">{tr(state==='completed'?'✓':state==='partial'?'•':linked?'▤':isPlanned?'·':'')}</span></button>;
     })}
    </div>
    <div className="calendar-legend"><span><i className="legend-done"/>{tr(" Completed")}</span><span><i className="legend-progress"/>{tr(" In progress")}</span><span><i className="legend-planned"/>{tr(" Sat / Mon / Wed")}</span><span><i className="legend-linked"/>{tr(" Workout available")}</span></div>
    <p className="small muted">{tr("Tap a date with a workout symbol to open its archived checklist. Completion is based on your own check-in.")}</p>
   </section>
   <section className="panel training-session" ref={sessionRef}>
    <div className="section-head"><div><div className="eyebrow">{tr(date===today?'TODAY':'SELECTED SESSION')}</div><h3>{tr(dateLabel(date))}</h3></div><span className={'tag '+(status==='completed'?'green':'')}>{tr(status==='completed'?'✓ Completed':status==='partial'?'In progress':'Not logged')}</span></div>
    {loading?<p>{tr("Loading sessions…")}</p>:<>
     {selection&&<div className="notice"><strong>{tr(selection.template.title)} · {tr(selection.template.level)}</strong><p>{tr("Add the planned checklist to ")}{tr(dateLabel(date))}{tr(". Existing items will be kept and planned targets will not be counted as actual results.")}</p>{selection.template.notes&&<p className="small">{selection.template.notes}</p>}<div className="program-card-actions"><button className="primary compact" disabled={!canEdit} onClick={async()=>{try{const next=addProgramItems(items,selection.template);if(next.length===items.length){setError('This template is already in the session.');onClearSelection();return;}if(await persist(next))onClearSelection();}catch(e){setError(message(e));}}}>{tr("Add workout")}</button><button className="link" disabled={busy} onClick={onClearSelection}>{tr("Cancel")}</button></div></div>}
     {!selection&&matches.length>0&&<div className="archive-session">
      {isPreview?<><div className="eyebrow">{tr("ARCHIVED WORKOUT")}</div>
       {matches.length>1?<label>{tr("Choose workout")}<select value={activeArchive?.id} disabled={!canEdit} onChange={e=>{setArchiveChoice(e.target.value);clearEditor();}}>{matches.map(t=><option key={t.id} value={t.id}>{tr(t.title)} · {tr(t.level)}</option>)}</select></label>:<h3>{tr(activeArchive?.title)} · {tr(activeArchive?.level)}</h3>}
       {activeArchive?.notes&&<p className="small muted">{activeArchive.notes}</p>}
       <p className="small">{tr("Your team's historical workout. Check only what you actually performed; nothing is logged just by opening this date.")}</p>
      </>:<>
       {attachedArchives.map(t=><div key={t.id}><strong>{tr(t.title)} · {tr(t.level)}</strong>{t.notes&&<p className="small muted">{t.notes}</p>}</div>)}
       {attachableArchives.map(t=><div className="archive-add" key={t.id}><span>{tr(t.title)} · {tr(t.level)}</span><button className="secondary compact" disabled={!canEdit} onClick={async()=>{try{await persist(addProgramItems(stored,t));}catch(e){setError(message(e));}}}>{tr("Add workout")}</button></div>)}
      </>}
     </div>}
     {items.length>0&&<p className="small muted">{tr("Checking done records your entered reps, or the exact planned total if you performed it as written. If form breaks down, enter only the clean reps you completed. Tap the actual reps or distance to change the result. For skill exercises, log your best clean set or hold separately to update Skills Roadmap.")}</p>}
     <div className="training-progress"><div><strong>{tr(done)} / {tr(items.length)}</strong>{tr(" exercises done ")}<span>{tr(items.length?Math.round(done/items.length*100):0)}%</span></div><div className="bar"><i style={{width:(items.length?done/items.length*100:0)+'%'}}/></div></div>
     {stored.length>0&&<p className="small"><strong>{tr(dayReps.total.toLocaleString())}{tr(" recorded reps")}</strong>{tr(" in this session")}{dayCalories>0&&<> · <strong>≈ {tr(dayCalories.toLocaleString())}{tr(" kcal")}</strong>{tr(" burned (estimate)")}</>}</p>}
     {status==='completed'&&<div className="session-success" role="status">{tr("✓ Session accomplished!")}</div>}
     {items.length>0?<div className="exercise-list">{items.map(item=>{const skillMetric=skillMetricForMovement(item.name);return <div className={'exercise-row '+(item.done?'checked':'')} key={item.id}>
      <label><input type="checkbox" checked={item.done} disabled={!canEdit} onChange={e=>void persist(items.map(x=>x.id===item.id?setTrainingDone(x,e.target.checked):x))}/><span><strong>{tr(item.name)}</strong><small>{tr([item.category??'Uncategorized',item.focus&&item.focus!=='General'?item.focus:'',item.sets!=null?item.sets+' sets':'',item.details].filter(Boolean).join(' · '))}</small>{item.target&&<small className="planned-target">{tr(item.block?item.block+' · ':'')}{tr("Plan: ")}{tr(item.target)}</small>}</span></label>
      <button className="link exercise-edit" disabled={!canEdit} onClick={()=>edit(item)}>{tr("Edit")}</button><button className="link exercise-remove" disabled={!canEdit} aria-label={tr('Remove '+item.name)} title={tr('Remove '+item.name)} onClick={()=>{if(editing===item.id)clearEditor();void persist(items.filter(x=>x.id!==item.id));}}>×</button>
      {(!skillMetric||skillMetric.unit!=='sec')&&<div className="quick-log">
       {quick?.id===item.id?<form className="quick-reps" onSubmit={e=>{e.preventDefault();void saveQuick(item);}}>
        <label>{tr(item.category==='Aerobic'?'Actual distance (m)':'Actual total reps')}<input autoFocus type="number" inputMode="numeric" min="0" max={item.category==='Aerobic'?1000000:100000} step="1" value={quick.value} disabled={!canEdit} onChange={e=>setQuick({...quick,value:e.target.value})}/></label>
        <button className="primary compact" disabled={!canEdit}>{tr("Save")}</button><button type="button" className="link" disabled={busy} onClick={()=>setQuick(null)}>{tr("Cancel")}</button>
       </form>:<button type="button" className="quick-value" disabled={!canEdit} onClick={()=>{const value=item.category==='Aerobic'?distanceNumber(item.actual_distance_m):repNumber(item.actual_reps);setQuick({id:item.id,value:value===null?'':String(value)});}} aria-label={tr('Change actual '+(item.category==='Aerobic'?'distance':'reps')+' for '+item.name)}>
        {tr(item.category==='Aerobic'?(distanceNumber(item.actual_distance_m)!==null?item.actual_distance_m!.toLocaleString()+' m actual':!item.done&&plannedDistance(item.target,item.block)!==null?plannedDistance(item.target,item.block)!.toLocaleString()+' m planned · enter actual':'Enter actual distance'):(repNumber(item.actual_reps)!==null?item.actual_reps+' actual reps':!item.done&&itemPlannedReps(item)!=null?itemPlannedReps(item)+' reps planned · enter actual':'Enter actual reps'))} <span aria-hidden="true">✎</span>
       </button>}
      </div>}
      {skillMetric&&<SkillResultEditor key={item.id+'-'+item.name} item={item} spec={skillMetric} weightKg={weightKg} disabled={!canEdit} onSave={result=>persist(items.map(x=>x.id===item.id?{...x,skill_result:result,done:result!==null?true:x.done}:x))}/>}
     </div>})}</div>:<p className="training-empty">{tr("No workout recorded for this date. Add exercises below or reuse a previous session.")}</p>}
     {items.length===0&&source&&<button className="secondary compact reuse-workout" disabled={!canEdit} onClick={()=>void persist(resetItems(source.items))}>{tr("Reuse workout · ")}{tr(dateLabel(source.trained_on))}</button>}
     {items.length>0&&done<items.length&&<button className="secondary compact" disabled={!canEdit} onClick={()=>void persist(items.map(i=>setTrainingDone(i,true)))}>{tr("Mark all done as performed")}</button>}
     <form ref={editorRef} className="training-add" onSubmit={async e=>{e.preventDefault();if(!name.trim()||(!editing&&items.length>=50))return;const existing=items.find(i=>i.id===editing);const newItem:TrainingItem=classifyMovement({...existing,id:existing?.id??crypto.randomUUID(),name:name.trim(),details:details.trim(),done:existing&&normalizedExercise(existing.name)===normalizedExercise(name.trim())?existing.done:false,category,focus,sets:sets===''?null:Number(sets),target:target.trim(),block:block.trim(),planned_reps:category==='Aerobic'?null:plannedRepCount(target,block),actual_reps:category==='Aerobic'?null:actualReps===''?null:repNumber(Number(actualReps)),actual_distance_m:category==='Aerobic'&&actualDistance!==''?distanceNumber(Number(actualDistance)):null,skill_result:existing&&normalizedExercise(existing.name)===normalizedExercise(name.trim())?existing.skill_result??null:null});if(await persist(existing?items.map(i=>i.id===existing.id?newItem:i):[...items,newItem]))clearEditor();}}>
      <h3>{tr(editing?'Edit exercise':'Add exercise')}</h3>
      <MovementPicker key={(editing??"add")+pickerKey} name={name} library={library} browseLibrary={exercisesFor(library,category,focus)} disabled={!canEdit||(!editing&&items.length>=50)} onSelect={pick} onCustom={v=>{setName(v);if(!v){setTarget('');setBlock('');}}}/>
      <div className="training-form-pair"><label>{tr("Category")}<select value={category} disabled={!canEdit} onChange={e=>{changeFilter(e.target.value as TrainingCategory,FOCUSES[e.target.value as TrainingCategory][0]);}}>{CATEGORIES.map(c=><option key={c} value={c}>{tr(c)}</option>)}</select></label><label>{tr("Primary focus")}<select value={focus} disabled={!canEdit} onChange={e=>changeFilter(category,e.target.value)}>{FOCUSES[category].map(f=><option key={f} value={f}>{tr(f)}</option>)}</select></label></div>
     {skillMetricForMovement(name)&&<small className="gain">{tr('Skills Roadmap exercise · record your best set or hold after adding it.')}</small>}
     <label>{tr("Actual sets (optional)")}<input type="number" min="1" max="100" step="1" value={sets} placeholder={tr("e.g. 3")} disabled={!canEdit} onChange={e=>setSets(e.target.value)}/></label>
     <label>{tr("Planned target")}<input maxLength={300} value={target} disabled={!canEdit} onChange={e=>setTarget(e.target.value)} placeholder={tr("Sets, reps, hold, distance")}/></label><label>{tr("Block / circuit")}<input maxLength={100} value={block} disabled={!canEdit} onChange={e=>setBlock(e.target.value)}/></label>
     {category==='Aerobic'?<><label>{tr("Actual distance (m)")}<input type="number" min="0" max="1000000" step="1" value={actualDistance} disabled={!canEdit} onChange={e=>setActualDistance(e.target.value)}/></label></>:<label>{tr("Actual total reps (optional)")}<input type="number" min="0" max="100000" step="1" value={actualReps} placeholder={tr("Total reps across all sets")} disabled={!canEdit} onChange={e=>setActualReps(e.target.value)}/></label>}
     <label>{tr("Other actual details (optional)")}<input value={details} maxLength={100} placeholder={tr("e.g. 10-sec hold, light band, 3-3-3 tempo")} disabled={!canEdit||(!editing&&items.length>=50)} onChange={e=>setDetails(e.target.value)}/></label>
      <div className="training-editor-actions"><button className="primary compact" disabled={!canEdit||!name.trim()||(!editing&&items.length>=50)}>{tr(editing?'Save changes':'+ Add exercise')}</button>{editing&&<button type="button" className="secondary compact" disabled={!canEdit} onClick={clearEditor}>{tr("Cancel")}</button>}</div>
     </form>
     {items.length===50&&<p className="small">{tr("Maximum 50 exercises per session.")}</p>}
     <div className="training-save small muted" role="status">{tr(busy?'Saving…':stored.length?'Changes saved automatically. Only your actual completed exercises should be checked.':'Your training log is private.')}</div>
     {error&&<div className="notice error" role="alert">{tr(error)}</div>}
    </>}
   </section>
  </div>
  {!loading&&!loadError&&<>
   <section className="panel training-cta"><div><h3>{tr("Training progress")}</h3><p>{tr("All cumulative exercise and muscle-group totals are in Progress.")}</p></div><button className="primary compact" onClick={onProgress}>{tr("View progress →")}</button></section>
  </>}
 </>;
}

