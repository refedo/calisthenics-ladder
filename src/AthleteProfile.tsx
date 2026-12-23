import {useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import {ADVANCED_SKILLS,EXTRA_BENCHMARKS,LEVELS,SKILLS,STRENGTH,score} from './scoring';
import type {Assessment,Measurement} from './scoring';
import {parseProfileSettings,profileBodyMetrics,profileForm} from './profile';
import type {Profile,ProfileForm,ProfileSettings} from './profile';
import {ageInYears,EARLIEST_BIRTH_DATE} from './age';

type Props={
 profile:Profile;demo:boolean;email?:string;today:string;assessment?:Assessment;measurements:Measurement[];
 save:(settings:ProfileSettings)=>Promise<void>;onAssessment:(kind:'strength'|'body',date?:string)=>void;
 onProgress:()=>void;onEmail:(email:string)=>Promise<void>;onPasswordReset:()=>Promise<void>;
};
const errorText=(e:unknown)=>(e as {message?:string})?.message??String(e);
const shortDate=(date:string)=>new Date(date+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
export function AthleteProfile({profile,demo,email,today,assessment,measurements,save,onAssessment,onProgress,onEmail,onPasswordReset}:Props){
 const [form,setForm]=useState(()=>profileForm(profile)),[busy,setBusy]=useState(false),[status,setStatus]=useState(''),[error,setError]=useState('');
 const [editingEmail,setEditingEmail]=useState(false),[newEmail,setNewEmail]=useState(email??''),[accountBusy,setAccountBusy]=useState(false),[accountStatus,setAccountStatus]=useState(''),[accountError,setAccountError]=useState('');
 useEffect(()=>{window.scrollTo(0,0)},[]);
 useEffect(()=>{setForm(profileForm(profile))},[profile.display_name,profile.share_leaderboard,profile.date_of_birth,profile.calisthenics_started_on,profile.needs_training_program,profile.expected_level]);
 useEffect(()=>{setNewEmail(email??'')},[email]);
 const field=<K extends keyof ProfileForm>(key:K,value:ProfileForm[K])=>{setForm(old=>({...old,[key]:value}));setStatus('');setError('')};
 const ranking=assessment?score(assessment):null;
 const savedAge=ageInYears(profile.date_of_birth,today),draftAge=ageInYears(form.birthDate,today);
 const metrics=profileBodyMetrics(measurements);
 const latestDate=measurements.map(m=>m.measured_on).sort().at(-1);
 const changed=JSON.stringify(form)!==JSON.stringify(profileForm(profile));
 async function submit(e:FormEvent){
  e.preventDefault();if(busy)return;setBusy(true);setStatus('');setError('');
  try{const patch=parseProfileSettings(form,today,demo);await save(patch);setStatus('Profile saved.');}
  catch(err){setError(errorText(err));}finally{setBusy(false);}
 }
 async function accountAction(action:'email'|'password',e?:FormEvent){
  e?.preventDefault();if(demo||accountBusy)return;setAccountBusy(true);setAccountStatus('');setAccountError('');
  try{
   if(action==='email'){
    const next=newEmail.trim();if(!next||next.toLowerCase()===email?.toLowerCase())throw Error('Enter a different email address.');
    await onEmail(next);setEditingEmail(false);setAccountStatus('Email change requested. Complete any confirmation sent to your email address(es).');
   }else{await onPasswordReset();setAccountStatus('Password reset requested. Check your sign-in email for the reset link.');}
  }catch(err){setAccountError(errorText(err));}finally{setAccountBusy(false);}
 }
 return <div className="athlete-profile">
  <section className="panel profile-hero">
   <div className="profile-avatar" aria-hidden="true">{profile.display_name.slice(0,1).toUpperCase()}</div>
   <div className="profile-identity"><h2>{profile.display_name}</h2>{email&&<p>{email}</p>}<span className="tag green">{ranking?.level??'Not assessed'}</span>{savedAge!==null&&<span className="tag profile-age">{savedAge} years old</span>}</div>
   <div className="profile-score"><small>Calisthenics Index</small><strong>{ranking?.ci??'—'}<span> / 100</span></strong><small>{assessment?'Tested '+shortDate(assessment.tested_on):'No baseline yet'}</small></div>
  </section>
  <section className="panel">
   <div className="section-head"><h3>Personal details</h3>{changed&&<span className="tag">Unsaved changes</span>}</div>
   <form onSubmit={submit}>
    <fieldset className="profile-form" disabled={busy}>
     <div className="fields profile-edit-grid">
      <label>Display name<input required minLength={2} maxLength={40} autoComplete="nickname" value={form.name} onChange={e=>field('name',e.target.value)}/></label>
      <label>Date of birth (optional)<input type="date" autoComplete="bday" min={EARLIEST_BIRTH_DATE} max={today} value={form.birthDate} onChange={e=>field('birthDate',e.target.value)}/><small className="muted">{draftAge!==null?'Age: '+draftAge+' years · ':''}Private; does not affect CI.</small></label>
      <label>Calisthenics start date<input type="date" max={today} value={form.started} onChange={e=>field('started',e.target.value)}/><small className="muted">Leave empty if not started or unknown.</small></label>
      <label>Target level<select value={form.expected} onChange={e=>field('expected',e.target.value as ProfileForm['expected'])}><option value="">Not set</option>{LEVELS.map(level=><option key={level}>{level}</option>)}</select></label>
      <label>Training program preference<select value={form.program} onChange={e=>field('program',e.target.value as ProfileForm['program'])}><option value="">Not set</option><option value="yes">Help me find a program</option><option value="no">I have my own plan</option></select></label>
     </div>
     <div className="profile-privacy">
      <h4>Leaderboard privacy</h4>
      <label className="check-label"><input type="checkbox" checked={!demo&&form.share} disabled={demo} onChange={e=>field('share',e.target.checked)}/> Share my display name, level and CI on the leaderboard</label>
      <p className="small muted">{demo?'Demo data is never published.':'Your date of birth, email, measurements and detailed training results remain private.'}</p>
     </div>
     <div className="profile-save-row"><button className="primary compact" disabled={busy||!changed}>{busy?'Saving…':'Save profile'}</button>{changed&&<button type="button" className="secondary compact" onClick={()=>{setForm(profileForm(profile));setError('');setStatus('')}}>Discard</button>}</div>
    </fieldset>
   </form>
   {status&&<p className="notice" role="status">{status}</p>}{error&&<p className="notice error" role="alert">{error}</p>}
  </section>
  <div className="profile-data-grid">
   <section className="panel">
    <div className="section-head"><h3>Body measurements</h3><span className="tag">Private</span></div>
    {metrics.length?<><div className="profile-values">{metrics.filter(m=>['weight_kg','height_cm','body_fat_pct','waist_cm','muscle_mass_kg','bmi'].includes(m.key)).map(m=><div key={m.key}><small>{m.label}</small><strong>{m.value} <span>{m.unit}</span></strong><button type="button" className="link profile-date-link" onClick={()=>onAssessment('body',m.date)} aria-label={'Edit '+m.label+' on '+shortDate(m.date)}>{shortDate(m.date)}</button></div>)}</div>
     <details className="profile-details"><summary>All recorded measurements</summary><div className="profile-records">{metrics.map(m=><div key={m.key}><span>{m.label}<small>{m.value} {m.unit}</small></span><button className="link" onClick={()=>onAssessment('body',m.date)} aria-label={'Edit '+m.label+' on '+shortDate(m.date)}>{shortDate(m.date)} →</button></div>)}</div></details></>:<p>No body measurements recorded yet.</p>}
    <div className="profile-save-row"><button className="primary compact" onClick={()=>onAssessment('body')}>New check-in</button>{latestDate&&<button className="secondary compact" onClick={()=>onAssessment('body',latestDate)}>Edit latest</button>}</div>
   </section>
   <section className="panel">
    <div className="section-head"><h3>Strength &amp; skills</h3>{assessment&&<span className="tag">{shortDate(assessment.tested_on)}</span>}</div>
    {assessment?<><div className="profile-values">{STRENGTH.filter(([key])=>['push_ups','pull_ups','dips','chin_ups'].includes(key)).map(([key,label])=><div key={key}><small>{label}</small><strong>{assessment[key]} <span>reps</span></strong></div>)}</div>
     <details className="profile-details"><summary>All latest test results</summary><div className="profile-records">{[...STRENGTH.map(([key,label])=>({key,label,unit:'reps'})),...SKILLS.map(([key,label,,unit])=>({key,label,unit})),...ADVANCED_SKILLS.map(([key,label,,unit])=>({key,label,unit})),...EXTRA_BENCHMARKS.map(([key,label,unit])=>({key,label,unit}))].map(({key,label,unit})=><div key={key}><span>{label}</span><strong>{assessment[key]==null?'Not tested':assessment[key]+' '+unit}</strong></div>)}</div></details></>:<p>No strength or skill tests recorded yet.</p>}
    <div className="profile-save-row"><button className="primary compact" onClick={()=>onAssessment('strength')}>New assessment</button>{assessment&&<button className="secondary compact" onClick={()=>onAssessment('strength',assessment.tested_on)}>Edit latest</button>}</div>
    <button className="link profile-history" onClick={onProgress}>View full test &amp; measurement history →</button>
   </section>
  </div>
  <section className="panel">
   <h3>Account &amp; security</h3>
   {demo?<p className="small muted">Demo mode has no sign-in credentials. Your profile changes stay in this browser.</p>:<>
    <div className="profile-account-row"><div><small className="muted">Sign-in email</small><strong>{email??'Unavailable'}</strong></div>{email&&<button className="secondary compact" disabled={accountBusy} onClick={()=>{setEditingEmail(v=>!v);setNewEmail(email);setAccountStatus('');setAccountError('')}}>{editingEmail?'Cancel':'Change email'}</button>}</div>
    {editingEmail&&<form className="profile-email-form" onSubmit={e=>void accountAction('email',e)}><label>New email address<input type="email" autoComplete="email" required value={newEmail} onChange={e=>setNewEmail(e.target.value)} disabled={accountBusy}/></label><button className="primary compact" disabled={accountBusy}>{accountBusy?'Requesting…':'Request email change'}</button></form>}
    <div className="profile-account-row"><div><strong>Password</strong><small className="muted">Reset securely using your sign-in email.</small></div><button className="secondary compact" disabled={accountBusy||!email} onClick={()=>void accountAction('password')}>Send reset link</button></div>
    {accountStatus&&<p className="notice" role="status">{accountStatus}</p>}{accountError&&<p className="notice error" role="alert">{accountError}</p>}
   </>}
  </section>
 </div>;
}
