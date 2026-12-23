import {useEffect,useMemo,useState} from 'react';
import {supabase} from './supabase';
import {LEVELS} from './scoring';
import {CATEGORIES,FOCUSES,trainingToday,normalizedExercise} from './training';
import type {TrainingCategory} from './training';
import {DEMO_PROGRAMS,WEEKDAYS,emptyTemplate,emptyExercise,exerciseLibrary,parseProgramImport,validateProgram,canonicalProgram} from './programs';
import type {ProgramExercise,ProgramLevel,ProgramSelection,ProgramTemplate} from './programs';
import {MovementPicker} from './MovementPicker';
const err=(e:unknown)=>(e as {message?:string}).message??String(e);
const fields='id,theme,title,collection,level,source_on,weekday,notes,exercises,published';
const labelDate=(s:string)=>new Date(s+'T12:00:00').toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'});
export function Programs({section,demo,userId,recommended,onUse,onAssess}:{section:'sessions'|'library';demo:boolean;userId?:string;recommended?:ProgramLevel;onUse:(s:ProgramSelection)=>void;onAssess:()=>void}){
 const [rows,setRows]=useState<ProgramTemplate[]>([]),[manager,setManager]=useState(false),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState(''),[retry,setRetry]=useState(0);
 const [managing,setManaging]=useState(false),[level,setLevel]=useState<ProgramLevel| 'All'>(recommended??'Beginner'),[query,setQuery]=useState(''),[collection,setCollection]=useState('All'),[expanded,setExpanded]=useState<string|null>(null);
 const [editor,setEditor]=useState<ProgramTemplate|null>(null),[importRows,setImportRows]=useState<ProgramTemplate[]>([]);
 const view=section==='library'?'library':managing&&manager?'manage':'sessions';
 useEffect(()=>{setQuery('');setManaging(false);},[section]);
 useEffect(()=>{
  let active=true;setLoading(true);setError('');
  async function load(){
   try{
    if(demo){if(active){setRows(DEMO_PROGRAMS);setManager(false);}return;}
    if(!supabase||!userId)throw Error('Sign in first.');
    const [p,m]=await Promise.all([supabase.from('program_templates').select(fields).order('source_on',{ascending:false,nullsFirst:false}),supabase.from('program_managers').select('user_id').eq('user_id',userId).maybeSingle()]);
    if(p.error)throw p.error;if(m.error)throw m.error;
    if(active){setRows(((p.data??[]) as ProgramTemplate[]).map(canonicalProgram));setManager(!!m.data);}
   }catch(e){if(active)setError(err(e));}
   finally{if(active)setLoading(false);}
  }
  void load();return()=>{active=false;};
 },[demo,userId,retry]);
 const published=rows.filter(t=>t.published);
 const library=useMemo(()=>exerciseLibrary(manager&&view==='manage'?rows:published,editor?.level),[rows,manager,view,editor?.level]);
 const visible=published.filter(t=>(level==='All'||t.level===level)&&(collection==='All'||t.collection===collection)&&[t.title,t.collection,...t.exercises.map(e=>e.name)].some(v=>v.toLowerCase().includes(query.toLowerCase())||normalizedExercise(v).includes(normalizedExercise(query))));
 const collections=[...new Set(published.map(t=>t.collection))];
 async function save(t:ProgramTemplate){
  if(!manager||!supabase||busy)return;
  setBusy(true);setError('');setNotice('');
  try{
   const clean=validateProgram(t);
   const {data,error}=await supabase.from('program_templates').upsert(clean,{onConflict:'id'}).select(fields).single();
   if(error)throw error;
   setRows(prev=>[...prev.filter(x=>x.id!==clean.id),canonicalProgram(data as ProgramTemplate)]);
   setEditor(null);setNotice(clean.published?'Session published for signed-in athletes.':'Draft saved.');
  }catch(e){setError(err(e));}finally{setBusy(false);}
 }
 async function importDrafts(){
  if(!manager||!supabase||!importRows.length||busy)return;
  setBusy(true);setNotice('');setError('');
  try{
   // Duplicate IDs are skipped; imports cannot overwrite a manager's updates or published records.
   const {data,error}=await supabase.from('program_templates').upsert(importRows,{onConflict:'id',ignoreDuplicates:true}).select(fields);
   if(error)throw error;
   const inserted=((data??[]) as ProgramTemplate[]).map(canonicalProgram);
   setRows(old=>[...old,...inserted.filter(t=>!old.some(x=>x.id===t.id))]);
   setNotice(inserted.length+' new drafts imported; '+(importRows.length-inserted.length)+' existing IDs skipped.');setImportRows([]);
  }catch(e){setError(err(e));}finally{setBusy(false);}
 }
 function copyVariant(t:ProgramTemplate){
  const next=LEVELS.find(l=>!rows.some(r=>r.theme===t.theme&&r.level===l))??t.level;
  setEditor({...t,id:crypto.randomUUID(),level:next,published:false,exercises:t.exercises.map(e=>({...e,target:''})),notes:'Level variant: review movement choices and enter appropriate targets before publishing.'});
 }
 function editExercise(index:number,patch:Partial<ProgramExercise>){setEditor(t=>t?{...t,exercises:t.exercises.map((e,i)=>i===index?{...e,...patch}:e)}:t);}
 return <>
 {section==='sessions'&&<div className="training-summary"><div><h2>Training programs</h2><p>Choose a published session for your ability, then log your own completed work.</p></div>{recommended?<span className="tag green">CI suggestion: {recommended}</span>:<button className="secondary compact" onClick={onAssess}>Assess your level</button>}</div>}
 {section==='sessions'&&manager&&<div className="section-actions"><button className="secondary compact" onClick={()=>{setManaging(!managing);setQuery('')}}>{managing?'← Back to sessions':'Manage programs'}</button></div>}
 {error&&<div className="notice error" role="alert">{error} <button className="link" onClick={()=>setRetry(n=>n+1)}>Retry</button></div>}
 {notice&&<div className="notice" role="status">{notice}</div>}
 {loading?<p>Loading training programs…</p>:view==='sessions'?<>
  <section className="panel"><div className="program-filters"><label>Level<select value={level} onChange={e=>setLevel(e.target.value as ProgramLevel|'All')}><option>All</option>{LEVELS.map(l=><option key={l}>{l}</option>)}</select></label><label>Collection<select value={collection} onChange={e=>setCollection(e.target.value)}><option>All</option>{collections.map(c=><option key={c}>{c}</option>)}</select></label><label>Search<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Session or exercise"/></label></div><p className="small muted">Your assessment is a starting suggestion, not clearance for every exercise. Choose controlled movements, adjust for experience and recovery, and skip painful movements. Expert archive targets describe prior workouts, not beginner prescriptions.</p></section>
  <div className="program-cards">{visible.map(t=><section className="panel program-card" key={t.id}>
   <div className="program-card-top"><span className="tag">{t.collection}</span><span className="tag green">{t.level}</span></div>
   <h3>{t.title}</h3><small className="muted">{t.source_on?'Archived '+labelDate(t.source_on):t.weekday!=null?WEEKDAYS[t.weekday]:'Any training day'} · {t.exercises.length} exercises</small>
   {t.notes&&<p>{t.notes}</p>}
   <div className="program-card-actions"><button className="primary compact" onClick={()=>onUse({template:t,date:trainingToday()})}>Use today</button>{t.source_on&&t.source_on<=trainingToday()&&<button className="secondary compact" onClick={()=>onUse({template:t,date:t.source_on!})}>Log original date</button>}<button className="link" aria-expanded={expanded===t.id} onClick={()=>setExpanded(expanded===t.id?null:t.id)}>{expanded===t.id?'Hide exercises':'View exercises'}</button></div>
   {expanded===t.id&&<div className="template-list">{t.exercises.map((e,i)=><div key={i}><span><b>{e.name}</b><small>{e.block||e.category} · {e.focus}</small></span><span>{e.target||'Not specified'}</span></div>)}</div>}
  </section>)}</div>
  {!visible.length&&<section className="panel empty">No published sessions for this selection. Try another level or collection; a program manager can add a suitable variant.</section>}
 </>:view==='library'?<section className="panel"><div className="section-head"><h3>Exercise library</h3><span className="tag">{library.length} exercises</span></div><label>Search exercise<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, category or focus"/></label><div className="table-scroll"><table><thead><tr><th>Exercise</th><th>Category</th><th>Focus</th></tr></thead><tbody>{library.filter(e=>[e.name,e.category,e.focus].some(s=>s.toLowerCase().includes(query.toLowerCase())||normalizedExercise(s).includes(normalizedExercise(query)))).map(e=><tr key={e.category+'|'+e.name.toLowerCase()}><td>{e.name}</td><td>{e.category}</td><td>{e.focus}</td></tr>)}</tbody></table></div></section>:manager?<>
  <section className="panel"><div className="section-head"><h3>Program manager</h3><button className="primary compact" disabled={busy} onClick={()=>setEditor(emptyTemplate())}>+ New session</button></div><p>Create sessions, review imported workouts and publish level-specific variants. Drafts are visible only to program managers.</p>
   <label>Import session templates (.json)<input type="file" accept=".json,application/json" disabled={busy} onChange={async e=>{const f=e.target.files?.[0];setImportRows([]);setError('');if(f){try{if(f.size>1000000)throw Error('Import is too large.');setImportRows(parseProgramImport(await f.text()));}catch(e){setError(err(e));}}e.target.value='';}}/></label>
   {importRows.length>0&&<div className="notice"><b>{importRows.length} templates ready for draft import.</b> Nothing is published or logged as completed. <button className="primary compact" disabled={busy} onClick={importDrafts}>Import drafts</button> <button className="link" onClick={()=>setImportRows([])}>Cancel</button></div>}
  </section>
  {editor&&<form className="panel program-editor" onSubmit={e=>{e.preventDefault();void save(editor);}}>
   <div className="section-head"><h3>{editor.title||'New session'}</h3><button type="button" className="link" disabled={busy} onClick={()=>setEditor(null)}>Close editor</button></div>
   <div className="fields"><label>Title<input required maxLength={100} value={editor.title} onChange={e=>setEditor({...editor,title:e.target.value})}/></label><label>Collection<input required maxLength={80} value={editor.collection} onChange={e=>setEditor({...editor,collection:e.target.value})}/></label><label>Level<select value={editor.level} onChange={e=>{const level=e.target.value as ProgramLevel;setEditor({...editor,level,exercises:editor.exercises.map(x=>({...x,target:'',block:''}))});}}>{LEVELS.map(l=><option key={l}>{l}</option>)}</select></label><label>Original date (optional)<input type="date" value={editor.source_on??''} onChange={e=>setEditor({...editor,source_on:e.target.value||null})}/></label><label>Suggested weekday<select value={editor.weekday??''} onChange={e=>setEditor({...editor,weekday:e.target.value===''?null:Number(e.target.value)})}><option value="">Any day</option>{WEEKDAYS.map((d,i)=><option key={d} value={i}>{d}</option>)}</select></label></div>
   <label>Session notes / source uncertainty<textarea maxLength={2000} value={editor.notes} onChange={e=>setEditor({...editor,notes:e.target.value})}/></label>
   <h4>Exercises and planned targets</h4><p className="small muted">Choose a movement to fill its category, focus and matching-level target. Review the target for this session; a movement without a matching-level target remains blank.</p>
   {editor.exercises.map((e,i)=><div key={i} className="program-edit-exercise"><div className="section-head"><h3>Exercise {i+1}</h3><button type="button" className="link" disabled={editor.exercises.length<=1||busy} onClick={()=>setEditor({...editor,exercises:editor.exercises.filter((_,j)=>j!==i)})}>Remove</button></div>
    <div className="fields"><MovementPicker name={e.name} library={library} disabled={busy} onSelect={movement=>editExercise(i,movement)} onCustom={name=>editExercise(i,name?{name}:{name,category:'Push',focus:'General',target:'',block:''})}/><label>Category<select value={e.category} onChange={ev=>editExercise(i,{category:ev.target.value as TrainingCategory,focus:FOCUSES[ev.target.value as TrainingCategory][0]})}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label><label>Primary focus<select value={e.focus} onChange={ev=>editExercise(i,{focus:ev.target.value})}>{FOCUSES[e.category].map(f=><option key={f}>{f}</option>)}</select></label><label>Block / circuit<input maxLength={100} value={e.block} onChange={ev=>editExercise(i,{block:ev.target.value})} placeholder="e.g. AMRAP 12 min"/></label><label>Planned target<input maxLength={300} value={e.target} onChange={ev=>editExercise(i,{target:ev.target.value})} placeholder="Sets, reps, hold, weight, distance"/></label></div>
   </div>)}
   <div className="program-card-actions"><button type="button" className="secondary compact" disabled={editor.exercises.length>=50||busy} onClick={()=>setEditor({...editor,exercises:[...editor.exercises,emptyExercise()]})}>+ Add exercise</button></div>
   <label className="check-label program-publish"><input type="checkbox" checked={editor.published} onChange={e=>setEditor({...editor,published:e.target.checked})}/> Publish to signed-in athletes after reviewing movement choices and targets</label>
   <button className="primary compact" disabled={busy}>{busy?'Saving…':editor.published?'Save & publish':'Save draft'}</button>
  </form>}
  <section className="panel"><div className="section-head"><h3>Session templates</h3><span className="tag">{rows.length}</span></div><div className="table-scroll"><table><thead><tr><th>Session</th><th>Level</th><th>Status</th><th>Manage</th></tr></thead><tbody>{[...rows].sort((a,b)=>(b.source_on??'').localeCompare(a.source_on??'')||a.title.localeCompare(b.title)).map(t=><tr key={t.id}><td>{t.title}<br/><small className="muted">{t.source_on?labelDate(t.source_on):t.collection}</small></td><td>{t.level}</td><td><span className={'tag '+(t.published?'green':'')}>{t.published?'Published':'Draft'}</span></td><td><button className="link" disabled={busy} onClick={()=>setEditor(structuredClone(t))}>Edit</button> · <button className="link" disabled={busy||LEVELS.every(l=>rows.some(r=>r.theme===t.theme&&r.level===l))} onClick={()=>copyVariant(t)}>Create level variant</button></td></tr>)}</tbody></table></div></section>
 </>:null}
 </>;
}

