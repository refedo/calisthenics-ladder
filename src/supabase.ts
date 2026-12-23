import { createClient } from '@supabase/supabase-js';
import {enabledSocialProviders} from './socialAuth';
const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase=url&&key?createClient(url,key):null;

export async function socialProviders(signal?:AbortSignal){
 if(!url||!key)return [];
 const res=await fetch(url.replace(/\/$/,'')+'/auth/v1/settings',{
  headers:{apikey:key}, signal, cache:'no-store'
 });
 if(!res.ok)throw Error('Social sign-in is not available yet.');
 return enabledSocialProviders(await res.json());
}
