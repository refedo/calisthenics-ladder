import {useState} from 'react';
import {ROADMAP,score} from './scoring';
import type {Assessment,SkillKey} from './scoring';
import {nextLevel} from './onboarding';
import {recommendedPlan,skillPlan,roadmapWorkout} from './skillRoadmap';
import type {ProgramTemplate} from './programs';

type Props={current:Assessment|undefined;currentCI?:Assessment;weightKg?:number;onAssess:()=>void;onTrain:(template:ProgramTemplate)=>void};
const art:Partial<Record<SkillKey,string>>={front_lever:'front-lever',planche:'planche',handstand:'handstand-wallpaper',muscle_up:'pull-up-wallpaper',handstand_push_up:'handstand-wallpaper',one_arm_pull_up:'pull-up-wallpaper',one_arm_handstand:'handstand-wallpaper'};
export function SkillsRoadmap({current,currentCI,weightKg,onAssess,onTrain}:Props){
 const [chosen,setChosen]=useState<SkillKey|null>(null);
 if(!current)return <section className="panel skills-empty"><h2>Skills Roadmap</h2><img src="/images/front-lever.webp" alt="Athlete holding a front lever"/><h3>Start with your baseline</h3><p>Log your maximum clean reps and skill holds so your roadmap can identify the strength gaps and suggest your next skill.</p><button className="primary compact" onClick={onAssess}>Log assessment</button></section>;
 const recommendation=recommendedPlan(current);
 const selected=chosen??recommendation?.key??'l_sit';
 const plan=skillPlan(current,selected);
 const all=ROADMAP.map(r=>skillPlan(current,r.key));
 const unlocked=all.filter(s=>s.unlocked).length,level=score(currentCI??current).level,levelUp=nextLevel(currentCI??current);
 const workout=roadmapWorkout(current,selected,currentCI??current);
 const artwork=art[selected]??'community-wallpaper';
 return <div className="skills-roadmap">
  <section className="panel roadmap-heading">
   <div><h2>Skills Roadmap</h2><p>Build your next skill from your latest tested ability.</p></div>
   <div className="roadmap-summary"><div><small>Current level</small><strong>{level}</strong></div><div><small>Skills unlocked</small><strong>{unlocked} / {all.length}</strong></div><div><small>Next CI level</small><strong>{levelUp?levelUp.level:'Elite'}</strong><small>{levelUp?levelUp.gap+' points to go':'Highest level'}</small></div></div>
  </section>
  <section className="panel skill-target">
   <div className="skill-target-art" style={{backgroundImage:'linear-gradient(90deg, rgba(12,18,12,.97) 0%, rgba(12,18,12,.88) 35%, rgba(12,18,12,.18) 100%), url(/images/'+artwork+'.webp)'}}>
    <div className="skill-target-info"><div className="eyebrow">{recommendation?.key===selected?'RECOMMENDED NEXT SKILL':plan.unlocked?'SKILL UNLOCKED':'SELECTED SKILL'}</div><h2>{plan.label}</h2>
     <span className={'tag '+(plan.unlocked||plan.ready?'green':'')}>{plan.advanced?'Advanced · ':''}{plan.phase}</span>
     <p className="skill-focus">{plan.path.focus}</p>
     <div className="skill-current"><div><small>{plan.advanced?'Last recorded advanced test':'Last test'}</small><strong>{plan.current??'—'} <small>{plan.unit}</small></strong></div><span aria-hidden="true">→</span><div><small>Unlock target</small><strong>{plan.milestone} <small>{plan.unit}</small></strong></div></div>
    </div>
   </div>
   <div className="skill-target-controls"><label>Choose your skill<select value={selected} onChange={e=>setChosen(e.target.value as SkillKey)}>{all.map(s=><option key={s.key} value={s.key}>{s.label}{s.advanced?' · Advanced':''}{s.unlocked?' · Unlocked':s.key===recommendation?.key?' · Recommended':''}</option>)}</select></label>{recommendation&&selected!==recommendation.key&&<button className="secondary compact" onClick={()=>setChosen(null)}>Use recommendation</button>}</div>
  </section>
  <div className="roadmap-detail-grid">
   <section className="panel"><div className="section-head"><h3>Strength targets</h3><span className="tag">{plan.met}/{plan.goals.length} met</span></div>
    <p className="small muted">Clean maximum reps or hold time, from your assessment on {current.tested_on}. Suggested benchmarks — not a guarantee of readiness.</p>
    <div className="skill-goal-list">{plan.goals.map(g=><div className="skill-goal" key={g.key}><div className="goal-top"><strong>{g.label}</strong><span className={g.met?'gain':'goal-gap'}>{g.met?'✓ Met':g.gap===null?'Not tested':g.gap+' '+g.unit+' to go'}</span></div><div className="goal-values"><span>{g.current??'—'} / {g.target} {g.unit}</span><span>{g.current===null?'—':Math.min(100,Math.round(g.current/g.target*100))+'%'}</span></div><div className="bar"><i style={{width:(g.current===null?0:Math.min(100,g.current/g.target*100))+'%'}}/></div>{!g.met&&!plan.unlocked&&<small>Practice: {g.exercise.name} · {g.exercise.target}</small>}</div>)}</div>
    {plan.path.extra&&<div className="notice">{plan.path.extra}{weightKg&&weightKg>0?' For your last recorded weight, the optional load is about '+Math.round(weightKg*(plan.key==='one_arm_pull_up'?.25:.1))+' kg.':''} This is optional and not tracked by the baseline test.</div>}
    <button className="link" onClick={onAssess}>Update strength & skill test →</button>
   </section>
   <section className="panel"><div className="section-head"><h3>Skill-specific milestones</h3></div><p>Progress in order, only after you can repeat the current drill with good form. These practice benchmarks are not automatically measured.</p>
    <ol className="skill-checkpoints">{plan.path.checks.map((check,i)=><li key={check}><span className={'checkpoint-num '+(i===plan.path.checks.length-1&&plan.unlocked?'reached':'')}>{i===plan.path.checks.length-1&&plan.unlocked?'✓':i+1}</span><span>{check}</span>{i===plan.path.checks.length-1&&plan.unlocked&&<small className="gain">Recorded</small>}</li>)}</ol>
    <div className="skill-drills">{plan.path.drills.map(d=><div key={d.name}><strong>{d.name}</strong><small className="gain">Goal: {d.goal}</small><small>{d.why}</small></div>)}</div>
   </section>
  </div>
  {!plan.unlocked&&<section className="panel roadmap-cycle"><div className="section-head"><h3>Your next 4-week block</h3><span className="tag">2 nonconsecutive days / week</span></div><p>{plan.ready?'Your tested foundation targets are met. Start with easy, controlled skill drills.':'Your priority is the unmet strength targets. Use the easier variations where needed.'} Fit this work into existing sessions rather than adding it on top of a full program.</p>
   <div className="roadmap-cycle-grid"><div><strong>Weeks 1–2</strong><small>{plan.ready?'Practice the easiest controlled skill progression.':'Build the foundation with controlled submaximal sets.'}</small></div><div><strong>Week 3</strong><small>If form and recovery are good, add a rep or a few seconds OR use a slightly harder variation.</small></div><div><strong>Week 4</strong><small>Recover, retest your clean maxima and review the roadmap. Repeat the block if gaps remain.</small></div></div>
   {plan.exercises.length>0&&<><h4>Suggested starting session</h4><div className="prescription-list">{plan.exercises.map(e=><div key={e.name}><span>{e.name}<small>{e.category} · {e.focus}</small></span><b>{e.target}</b></div>)}</div><p>Adjust or regress any movement you cannot perform comfortably. Rest 2–3 minutes between demanding sets and stop before form breaks down. Advanced skills require a safe setup and appropriate coaching.</p><button className="primary compact" onClick={()=>workout&&onTrain(workout)}>Add session to training log →</button></>}
   <p className="small muted">Four weeks is a review interval, not an unlock deadline. Record the actual skill performance to unlock it.</p>
  </section>}
  {plan.unlocked&&<section className="panel"><h3>Milestone achieved</h3><p>Maintain the skill with comfortable practice. Choose a new skill above or follow the recommendation.</p>{recommendation&&<button className="primary compact" onClick={()=>setChosen(null)}>Next recommended skill: {recommendation.label}</button>}</section>}
  <section className="panel"><div className="section-head"><h3>All skills</h3><span className="muted small">{unlocked} unlocked</span></div><div className="skill-picker-grid">{all.map(s=><button key={s.key} className={'skill-picker '+(selected===s.key?'selected':'')} aria-pressed={selected===s.key} onClick={()=>{setChosen(s.key);window.scrollTo({top:0,behavior:'smooth'})}}><span><strong>{s.label}</strong><small>{s.unlocked?'✓ Unlocked':s.key===recommendation?.key?'Next recommendation':s.phase}</small></span><b>{s.current??'—'}/{s.milestone} <small>{s.unit}</small></b></button>)}</div></section>
  <p className="small muted">General strength progression follows the <a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noreferrer">ACSM resistance training guidance</a>. Skill benchmarks are app coaching targets, not validated individual prerequisites. This is general training guidance, not an individualized medical or coaching assessment.</p>
 </div>;
}
