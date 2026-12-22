import {useEffect,useRef,useState} from 'react';
import {supabase} from './supabase';
import {classifyMovement} from './training';
import type {TrainingItem,TrainingSession} from './training';
const demoKey='cl-training-demo-v1';
const message=(e:unknown)=>(e as {message?:string}).message??String(e);
export function useTrainingLog(demo:boolean,userId?:string){
 const key=demo?'demo':userId??'';
 const [loadedKey,setLoadedKey]=useState(''),[records,setRecords]=useState<TrainingSession[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[loadError,setLoadError]=useState(''),[retry,setRetry]=useState(0);
 const current=useRef(key);current.current=key;
 useEffect(()=>{
  let active=true;setLoading(true);setLoadError('');setRecords([]);setBusy(false);setLoadedKey('');
  async function load(){
   try{
    if(!key)return;
    let result:TrainingSession[]=[];
    if(demo)result=JSON.parse(localStorage.getItem(demoKey)||'[]');
    else{
     if(!supabase||!userId)throw Error('Sign in first.');
     const {data,error}=await supabase.from('training_sessions').select('trained_on,items').eq('user_id',userId).order('trained_on');
     if(error)throw error;result=(data??[]) as TrainingSession[];
    }
    if(active){setRecords(result.map(r=>({...r,items:r.items.map(classifyMovement)})));setLoadedKey(key);}
   }catch(e){if(active){setLoadError(message(e));setLoadedKey(key);}}
   finally{if(active)setLoading(false);}
  }
  void load();return()=>{active=false;};
 },[key,retry]);
 const rows=loadedKey===key?records:[];
 async function save(date:string,next:TrainingItem[]){
  if(!key||loading||busy||loadError||loadedKey!==key)throw Error('Training log is not ready.');
  setBusy(true);
  const entry={trained_on:date,items:next.map(classifyMovement)};
  const updated=[...rows.filter(r=>r.trained_on!==date),...(next.length?[entry]:[])].sort((a,b)=>a.trained_on.localeCompare(b.trained_on));
  try{
   if(demo)localStorage.setItem(demoKey,JSON.stringify(updated));
   else{
    if(!supabase||!userId)throw Error('Sign in first.');
    const req=next.length?supabase.from('training_sessions').upsert({...entry,user_id:userId},{onConflict:'user_id,trained_on'}):supabase.from('training_sessions').delete().eq('user_id',userId).eq('trained_on',date);
    const {error}=await req;if(error)throw error;
   }
   if(current.current===key)setRecords(updated);
  }finally{if(current.current===key)setBusy(false);}
 }
 return {rows,loading:loading||loadedKey!==key,busy,loadError,save,retry:()=>setRetry(n=>n+1)};
}
export type TrainingLog=ReturnType<typeof useTrainingLog>;
