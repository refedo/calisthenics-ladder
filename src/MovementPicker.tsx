import {useState} from 'react';
import {normalizedExercise} from './training';
import type {ProgramExercise} from './programs';
export function MovementPicker({name,library,disabled,onSelect,onCustom}:{name:string;library:ProgramExercise[];disabled?:boolean;onSelect:(e:ProgramExercise)=>void;onCustom:(name:string)=>void}){
 const match=library.find(e=>normalizedExercise(e.name)===normalizedExercise(name));
 const [custom,setCustom]=useState(false);
 const customMode=custom||!!name&&!match;
 return <><label>Exercise<select aria-label="Choose movement" required value={customMode?'__custom':match?normalizedExercise(match.name):''} disabled={disabled} onChange={e=>{
  if(e.target.value==='__custom'){setCustom(true);onCustom('');return;}
  setCustom(false);const m=library.find(x=>normalizedExercise(x.name)===e.target.value);if(m)onSelect(m);else onCustom('');
 }}><option value="">Choose movement</option>{library.map(e=><option key={normalizedExercise(e.name)} value={normalizedExercise(e.name)}>{e.name} · {e.category}</option>)}<option value="__custom">+ Custom movement</option></select></label>{customMode&&<label>Custom exercise name<input required value={name} maxLength={100} disabled={disabled} onChange={e=>onCustom(e.target.value)}/></label>}</>;
}
