import type {ProgramExercise} from './programs.ts';
import {normalizedExercise} from './training.ts';
import {skillMovementSearchTerms} from './skillMilestones.ts';
const searchKey=(value:string)=>value.normalize('NFKC').toLowerCase()
 .replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا')
 .replace(/[\s_‐‑‒–—−-]+/g,' ').trim();
export function searchExercises(library:ProgramExercise[],query:string,translate:(s:string)=>string=(s)=>s):ProgramExercise[]{
 const q=searchKey(query);
 if(!q)return library;
 const tokens=searchKey(normalizedExercise(q)).split(' ').filter(Boolean);
 return library.map(e=>{
  const terms=[e.name,e.category,e.focus,...skillMovementSearchTerms(e.name)];
  const fields=terms.flatMap(term=>[searchKey(term),searchKey(normalizedExercise(term)),searchKey(translate(term))]);
  // Match every word (including across category, track and exercise name).
  const names=[searchKey(e.name),searchKey(translate(e.name)),searchKey(normalizedExercise(e.name))];
  const exact=names.some(n=>n===q||n===tokens.join(' '));
  const prefix=names.some(n=>n.startsWith(q));
  const direct=names.some(n=>n.includes(q));
  const matched=fields.some(field=>field.includes(q))||tokens.every(token=>fields.some(field=>field.includes(token)));
  return {e,matched,rank:exact?0:prefix?1:direct?2:3};
 }).filter(r=>r.matched).sort((a,b)=>a.rank-b.rank).map(r=>r.e);
}
