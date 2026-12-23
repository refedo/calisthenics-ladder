import {useEffect} from 'react';
import {ESSENTIALS,dailyEssential} from './essentials';
import type {EssentialId} from './essentials';

function EssentialIcon({id}:{id:EssentialId}){
 return <span className={'essential-icon '+id} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
  {id==='recovery'?<><path d="M20 10a8 8 0 0 0-14-4L3 9m0 0V3m0 6h6"/><path d="M4 14a8 8 0 0 0 14 4l3-3m0 0v6m0-6h-6"/></>:id==='sleep'?<path d="M20.9 13.1A9 9 0 0 1 10.9 3a9 9 0 1 0 10 10.1Z"/>:<><path d="M6 3v8m4-8v8M2 3v8a4 4 0 0 0 8 0M6 15v6M19 3c-3 3-4 7-4 11h5m0-11v18"/></>}
 </svg></span>;
}

export function EssentialsTip({date,onOpen}:{date:string;onOpen:()=>void}){
 const item=dailyEssential(date);
 return <section className="panel essentials-tip">
  <EssentialIcon id={item.id}/>
  <div className="essentials-tip-copy"><div className="eyebrow">ATHLETE ESSENTIALS · {item.title.toUpperCase()}</div><h3>{item.tip}</h3></div>
  <button className="link essentials-tip-link" onClick={onOpen}>Recovery, sleep & food →</button>
 </section>;
}

export function AthleteEssentials({onTrain}:{onTrain:()=>void}){
 useEffect(()=>{window.scrollTo(0,0)},[]);
 return <div className="athlete-essentials">
  <section className="panel essentials-intro"><div><h2>Train hard. Recover well.</h2><p>What you do between workouts matters just as much as how you train. Build habits that support consistent progress, not just more reps.</p></div><button className="secondary compact" onClick={onTrain}>Training log →</button></section>
  <div className="essentials-grid">
   {ESSENTIALS.map(item=><section className="panel essentials-card" key={item.id}>
    <div className="essential-heading"><EssentialIcon id={item.id}/><h2>{item.title}</h2></div>
    <h3>{item.headline}</h3><p>{item.why}</p>
    <h4>Build the habit</h4><ul>{item.habits.map(habit=><li key={habit}>{habit}</li>)}</ul>
    <a className="essential-source" href={item.source.url} target="_blank" rel="noreferrer">{item.source.label} ↗</a>
   </section>)}
  </div>
  <section className="panel essentials-routine"><h3>Make it part of your routine</h3><div>
   <section><h4>Training days</h4><p>Arrive rested and fueled. Warm up gradually, prioritize good form, and eat and drink after your session.</p></section>
   <section><h4>Rest days</h4><p>Keep eating regular meals, stay hydrated, and maintain your sleep routine. Light, comfortable movement is optional.</p></section>
  </div><small className="muted">These are general habits, not a personalized health or nutrition plan. Seek professional advice for persistent pain, fatigue, sleep problems or nutrition concerns.</small></section>
 </div>;
}
