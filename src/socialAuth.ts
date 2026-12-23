export const SOCIAL_PROVIDERS=[
 {id:'google',label:'Continue with Google',mark:'G'},
 {id:'apple',label:'Continue with Apple',mark:'A'},
 {id:'facebook',label:'Continue with Facebook',mark:'f'},
] as const;
export type SocialProvider=typeof SOCIAL_PROVIDERS[number]['id'];

// Supabase /auth/v1/settings exposes provider availability, not provider secrets.
export function enabledSocialProviders(settings:unknown):SocialProvider[]{
 if(!settings||typeof settings!=='object'||!('external' in settings))return [];
 const external=settings.external;
 if(!external||typeof external!=='object')return [];
 const values=external as Record<string,unknown>;
 return SOCIAL_PROVIDERS.filter(p=>values[p.id]===true).map(p=>p.id);
}

// Use only explicit public-name metadata, never email (including Apple's relay address).
// Metadata is user-editable; it must never grant authorization.
export function newProfileName(metadata:Record<string,unknown>):string{
 for(const key of ['display_name','full_name','name']){
  const value=metadata[key];
  if(typeof value!=='string')continue;
  const clean=Array.from(value.trim()).slice(0,40).join('');
  if(Array.from(clean).length>=2&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean))return clean;
 }
 return 'Athlete';
}
export function hasOAuthCallbackError(url:string):boolean{
 const parsed=new URL(url);
 const hash=new URLSearchParams(parsed.hash.slice(1));
 return [parsed.searchParams,hash].some(p=>p.has('error')||p.has('error_code')||p.has('error_description'));
}
