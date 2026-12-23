import {tr} from './i18n';
import {useState} from 'react';
import {normalizedExercise} from './training';
import {searchExercises} from './exerciseSearch';
import {skillMetricForMovement} from './skillMilestones';
import type {ProgramExercise} from './programs';
export function MovementPicker({name,library,browseLibrary,disabled,onSelect,onCustom}:{name:string;library:ProgramExercise[];browseLibrary?:ProgramExercise[];disabled?:boolean;onSelect:(e:ProgramExercise)=>void;onCustom:(name:string)=>void}){
 const match=library.find(e=>normalizedExercise(e.name)===normalizedExercise(name));
 const [custom,setCustom]=useState(false),[query,setQuery]=useState('');
 const customMode=custom||!!name&&!match;
 const results=query.trim()?searchExercises(library,query,tr):browseLibrary??library;
 // Keep an existing selection stable while the athlete searches for a replacement.
 const options=match&&!results.some(e=>normalizedExercise(e.name)===normalizedExercise(match.name))?[match,...results]:results;
 function pick(m:ProgramExercise){setCustom(false);setQuery('');onSelect(m);}
 return <div className="movement-picker">
  <label>{tr("Search exercise")}<input type="search" value={query} placeholder={tr("Search all exercises by name or skill")} disabled={disabled} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();if(results.length===1)pick(results[0]);}}}/></label>
  {query.trim()&&<small className="muted" role="status">{results.length?results.length+' '+tr('matching exercises'):tr('No matching exercises. Try another name or choose a custom movement.')}</small>}
  {query.trim()?<div className="movement-results" role="group" aria-label={tr("Matching exercises")}>{results.map(e=><button type="button" key={normalizedExercise(e.name)} disabled={disabled} onClick={()=>pick(e)}><span>{tr(e.name)}</span><small>{tr(e.category)} · {tr(e.focus)}{skillMetricForMovement(e.name)?' · '+tr('Skills Roadmap'):null}</small></button>)}<button type="button" disabled={disabled} onClick={()=>{setCustom(true);setQuery('');onCustom('');}}>{tr("+ Custom movement")}</button></div>:<label>{tr("Exercise")}<select aria-label={tr("Choose movement")} required value={customMode?'__custom':match?normalizedExercise(match.name):''} disabled={disabled} onChange={e=>{
   if(e.target.value==='__custom'){setCustom(true);setQuery('');onCustom('');return;}
   const m=library.find(x=>normalizedExercise(x.name)===e.target.value);if(m)pick(m);else{setCustom(false);onCustom('');}
  }}><option value="">{tr("Choose movement")}</option>{options.map(e=><option key={normalizedExercise(e.name)} value={normalizedExercise(e.name)}>{tr(e.name)} · {tr(e.category)}</option>)}<option value="__custom">{tr("+ Custom movement")}</option></select></label>}
  {customMode&&<label>{tr("Custom exercise name")}<input required value={name} maxLength={100} disabled={disabled} onChange={e=>onCustom(e.target.value)}/></label>}
 </div>;
}
