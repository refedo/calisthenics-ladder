import {AR} from './ar.ts';
import {useSyncExternalStore} from 'react';

export type Language='en'|'ar';
export const LANGUAGE_KEY='cl-language-v1';
export function parseLanguage(value:unknown):Language{return value==='ar'?'ar':'en'}
function savedLanguage():Language {
 try{return parseLanguage(typeof localStorage==='undefined'?null:localStorage.getItem(LANGUAGE_KEY))}catch{return 'en'}
}
let language=savedLanguage();
const listeners=new Set<()=>void>();
export const getLanguage=()=>language;
export function setLanguage(value:Language){
 if(language===value)return;
 language=value;
 try{localStorage.setItem(LANGUAGE_KEY,value)}catch{/* Private browsing/storage restriction. */}
 applyDocumentLanguage();
 listeners.forEach(listener=>listener());
}
export function useLanguage(){return useSyncExternalStore(listener=>{listeners.add(listener);return()=>listeners.delete(listener)},getLanguage,()=> 'en')}
export function applyDocumentLanguage(){
 if(typeof document!=='undefined'){
  document.documentElement.lang=language;
  document.documentElement.dir=language==='ar'?'rtl':'ltr';
  document.title=language==='ar'?'كاليستنكس لادر':'Calisthenics Ladder';
 }
}
export const dateLocale=()=>language==='ar'?'ar-SA-u-ca-gregory-nu-latn':'en-GB';
const direct=(s:string)=>Object.hasOwn(AR,s.toLowerCase())?AR[s.toLowerCase()]:undefined;
function arabicCore(s:string):string{
 const exact=direct(s);if(exact!==undefined)return exact;
 // Translate known fragments in app-generated composite labels without altering
 // unknown names, imported session notes, scores or the underlying stored values.
 if(s.includes(' · '))return s.split(' · ').map(arabicCore).join(' · ');
 if(s.endsWith(' ·'))return arabicCore(s.slice(0,-2))+' ·';
 if(s.startsWith('· '))return '· '+arabicCore(s.slice(2));
 if(s.includes(': ')){
  const index=s.indexOf(': '),key=s.slice(0,index+1);
  const label=direct(key)||direct(s.slice(0,index));
  if(label)return label.replace(/:$/,'')+': '+arabicCore(s.slice(index+2));
 }
 const prefix=s.match(/^(Last tested|Recorded|Remove|Edit|Illustrative athlete performing a|Illustration of an athlete performing a) (.+)$/i);
 if(prefix)return (direct(prefix[1])??prefix[1])+' '+arabicCore(prefix[2]);
 const step=s.match(/^Step (\d+) of (\d+)$/i);if(step)return 'الخطوة '+step[1]+' من '+step[2];
 const age=s.match(/^Age: (\d+) years?(?: ·)?$/i);if(age)return 'العمر: '+age[1]+' سنة'+(s.endsWith('·')?' ·':'');
 const numeric=s.match(/^([+≈\d.,–×% -]+)\s+(.+)$/);
 if(numeric){const label=direct(numeric[2]);if(label)return numeric[1].trim()+' '+label;}
 // App-owned sets/holds and horizon labels; leave unfamiliar text intact.
 if(/^[\d+≈–×.,%\s-]+(?:reps?|sec|seconds?|months?|years?|sets?|kg|km|m)(?:\b|$)/i.test(s)){
  return s.replace(/\b(reps?|sec|seconds?|months?|years?|sets?|kg|km|m|each side|controlled reps|strict reps|hold)\b/gi,part=>direct(part)??part);
 }
 return s;
}
export function translate(value:string,locale:Language){
 if(locale==='en'||!value.trim())return value;
 return value.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,before,body,after)=>before+arabicCore(body)+after);
}
// Only strings localize. React nodes, numbers, and booleans retain their identity.
export function tr<T>(value:T):T{
 return (typeof value==='string'?translate(value,language):value) as T;
}
