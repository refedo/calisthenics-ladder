import {useEffect,useState} from 'react';
import {tr} from './i18n';
import {supabase,socialProviders} from './supabase';
import {SOCIAL_PROVIDERS} from './socialAuth';
import type {SocialProvider} from './socialAuth';

export function SocialSignIn({disabled,onError,onBusy}:{disabled:boolean;onError:(message:string)=>void;onBusy:(busy:boolean)=>void}){
 const [enabled,setEnabled]=useState<SocialProvider[]|null>(null);
 const [active,setActive]=useState<SocialProvider|null>(null);
 useEffect(()=>{
  const controller=new AbortController();
  let live=true;
  const timer=window.setTimeout(()=>{controller.abort();if(live)setEnabled([])},8000);
  socialProviders(controller.signal).then(result=>{if(live)setEnabled(result)}).catch(()=>{if(live)setEnabled([])}).finally(()=>clearTimeout(timer));
  return()=>{live=false;clearTimeout(timer);controller.abort()};
 },[]);
 async function connect(provider:SocialProvider){
  if(!supabase||!enabled?.includes(provider)||disabled||active)return;
  setActive(provider);onBusy(true);onError('');
  try{
   const {error}=await supabase.auth.signInWithOAuth({provider,options:{redirectTo:window.location.origin}});
   if(error)throw error;
   // The SDK redirects the browser. Keep form controls disabled during navigation.
  }catch{
   onError('Social sign-in was not completed. Please try again.');
   setActive(null);onBusy(false);
  }
 }
 return <div className="social-auth">
  {SOCIAL_PROVIDERS.map(p=><button type="button" key={p.id} className="social-button" disabled={disabled||!!active||!enabled?.includes(p.id)} onClick={()=>void connect(p.id)}>
   <span className={'provider-mark '+p.id} aria-hidden="true">{p.mark}</span>
   <span>{tr(active===p.id?'Please wait…':p.label)}</span>
  </button>)}
  {enabled===null?<p className="small muted" role="status">{tr('Checking social sign-in availability…')}</p>:enabled.length===0?<p className="small muted" role="status">{tr('Social sign-in is not available yet.')}</p>:enabled.length<SOCIAL_PROVIDERS.length?<p className="small muted">{tr('Unavailable providers are disabled.')}</p>:null}
  <div className="auth-divider"><span>{tr('Or continue with email')}</span></div>
 </div>;
}
