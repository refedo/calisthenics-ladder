import {useEffect} from 'react';
import {ESSENTIALS,dailyEssential} from './essentials';
import type {EssentialId} from './essentials';

function EssentialIcon({id}:{id:EssentialId}){
 return <span className={'essential-icon '+id} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
  {id==='warmup'?<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>:id==='recovery'?<><path d="M20 10a8 8 0 0 0-14-4L3 9m0 0V3m0 6h6"/><path d="M4 14a8 8 0 0 0 14 4l3-3m0 0v6m0-6h-6"/></>:id==='consistency'?<><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16m-12 5 2 2 5-5"/></>:id==='form'?<><path d="m5 12 4 4L19 6"/><circle cx="12" cy="12" r="10"/></>:id==='technique'?<><circle cx="12" cy="13" r="8"/><path d="M12 9v5l3 2M9 2h6m-3 0v3"/></>:id==='injury'?<><path d="M12 3 4 6v6c0 5 5 8 8 9 3-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></>:id==='sleep'?<path d="M20.9 13.1A9 9 0 0 1 10.9 3a9 9 0 1 0 10 10.1Z"/>:<><path d="M6 3v8m4-8v8M2 3v8a4 4 0 0 0 8 0M6 15v6M19 3c-3 3-4 7-4 11h5m0-11v18"/></>}
 </svg></span>;
}

export function EssentialsTip({date,onOpen}:{date:string;onOpen:()=>void}){
 const item=dailyEssential(date);
 return <section className="panel essentials-tip">
  <EssentialIcon id={item.id}/>
  <div className="essentials-tip-copy"><div className="eyebrow">ATHLETE ESSENTIALS · {item.title.toUpperCase()}</div><h3>{item.tip}</h3></div>
  <button className="link essentials-tip-link" onClick={onOpen}>Athlete Essentials →</button>
 </section>;
}

export function AthleteEssentials({onTrain}:{onTrain:()=>void}){
 useEffect(()=>{window.scrollTo(0,0)},[]);
 return <div className="athlete-essentials">
  <section className="panel essentials-intro"><div><h2>Train with purpose. Climb with patience.</h2><p>A gradual warm-up, consistent training, clean technique, patience, recovery and good nutrition work together. Your goal is sustainable strength, not just more reps.</p></div><button className="secondary compact" onClick={onTrain}>Training log →</button></section>
  <div className="essentials-grid">
   {ESSENTIALS.map(item=><section className="panel essentials-card" key={item.id}>
    <div className="essential-heading"><EssentialIcon id={item.id}/><h2>{item.title}</h2></div>
    <h3>{item.headline}</h3><p>{item.why}</p>
    <h4>Build the habit</h4><ul>{item.habits.map(habit=><li key={habit}>{habit}</li>)}</ul>
    <a className="essential-source" href={item.source.url} target="_blank" rel="noreferrer">{item.source.label} ↗</a>
   </section>)}
  </div>
  <section className="panel tempo-guide"><h3>Understand tempo (seconds per phase)</h3><p>Read the numbers as lowering → pause → lifting. The examples below illustrate control, not a progression schedule.</p><div className="tempo-grid">{[{n:3,level:'Controlled'},{n:5,level:'More demanding'},{n:10,level:'Advanced example · optional'}].map(t=><div key={t.n}><h2>{t.n}-{t.n}-{t.n}</h2><small>{t.level}</small><div className="tempo-phases"><span>Lower<br/><b>{t.n}s</b></span><span>Pause<br/><b>{t.n}s</b></span><span>Lift<br/><b>{t.n}s</b></span></div><small>{t.n*3} seconds per rep</small></div>)}</div><p className="small muted">Choose an easier variation or a shorter tempo as needed. A 10-10-10 rep is not a requirement; avoid prolonged, maximal effort and keep breathing. Progress only while form stays controlled.</p></section>
  <section className="panel essentials-routine"><h3>Make it part of your routine</h3><div>
   <section><h4>Training days</h4><p>Arrive rested and fueled. Warm up gradually, prioritize good form, and eat and drink after your session.</p></section>
   <section><h4>Rest days</h4><p>Keep eating regular meals, stay hydrated, and maintain your sleep routine. Light, comfortable movement is optional.</p></section>
  </div><small className="muted">These are general habits, not a personalized health or nutrition plan. Seek professional advice for persistent pain, fatigue, sleep problems or nutrition concerns.</small></section>
 </div>;
}
