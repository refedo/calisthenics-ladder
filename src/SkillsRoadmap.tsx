import {tr} from './i18n';
import {useEffect} from 'react';
import {ROADMAP,score} from './scoring';
import type {Assessment,SkillKey} from './scoring';
import {nextLevel} from './onboarding.ts';
import {recommendedPlan,skillPlan,roadmapWorkout} from './skillRoadmap';
import type {ProgramTemplate} from './programs';
import type {TrainingLog} from './useTrainingLog';
import {checkpointStatus,milestoneWorkout,milestoneEvidence,MILESTONES,SUPPORT_GOALS,nextSkillCheckpoint} from './skillMilestones';
import {SkillJourney} from './SkillJourney';
import {FoundationLadder} from './FoundationLadder';
import {normalizedExercise} from './training';

type Props={current:Assessment|undefined;testCurrent?:Assessment;currentCI?:Assessment;chosen:SkillKey|null;focusSelectedOnOpen?:boolean;setChosen:(key:SkillKey|null)=>void;log:TrainingLog;weightKg?:number;onAssess:()=>void;onTrain:(template:ProgramTemplate)=>void;onEssentials:()=>void};
const art:Record<SkillKey,string>={l_sit:'l-sit',handstand:'handstand',muscle_up:'muscle-up',back_lever:'back-lever',front_lever:'front-lever',human_flag:'human-flag',planche:'planche',handstand_push_up:'handstand-push-up',one_arm_pull_up:'one-arm-pull-up',one_arm_handstand:'one-arm-handstand'};
export function SkillsRoadmap({current,testCurrent,currentCI,chosen,focusSelectedOnOpen,setChosen,log,weightKg,onAssess,onTrain,onEssentials}:Props){
 useEffect(()=>{if(focusSelectedOnOpen&&current)document.getElementById('selected-skill-panel')?.scrollIntoView({block:'start'});else window.scrollTo(0,0)},[]);
 if(!current)return <><FoundationLadder assessment={testCurrent} log={log} onTrain={onTrain}/><section className="panel skills-empty"><h2>{tr("Skills Roadmap")}</h2><img src="/images/front-lever.webp" alt={tr("Athlete holding a front lever")}/><h3>{tr("Start with your baseline")}</h3><p>{tr("Log your maximum clean reps and skill holds so your roadmap can identify the strength gaps and suggest your next skill.")}</p><button className="primary compact" onClick={onAssess}>{tr("Log assessment")}</button></section></>;
 const recommendation=recommendedPlan(current);
 const selected=chosen??recommendation?.key??'l_sit';
 const plan=skillPlan(current,selected);
 const all=ROADMAP.map(r=>skillPlan(current,r.key));
 const unlocked=all.filter(s=>s.unlocked).length,level=score(currentCI??current).level,levelUp=nextLevel(currentCI??current);
 const tests=testCurrent??current;
 const checkpoints=checkpointStatus(selected,log.rows,tests);
 const required=checkpoints.filter(m=>!m.optional);
 const achieved=required.filter(m=>m.met).length;
 const next=nextSkillCheckpoint(selected,checkpoints);
 const full=checkpoints.at(-1)!;
 const workout=roadmapWorkout(current,selected,currentCI??current,log.rows,tests);
 const artwork=art[selected];
 const allBenchmarks=[...MILESTONES[selected],...(SUPPORT_GOALS[selected]??[])];
 const unitText=(n:number,unit:'reps'|'sec')=>unit==='reps'&&n===1?'1 rep':n+' '+unit;
 const resultText=(e:ReturnType<typeof milestoneEvidence>,unit:'reps'|'sec',both?:boolean)=>e.best===null?'Not recorded':unitText(e.best,unit)+(both?' on weaker side':'')+' · '+(e.source??'')+(e.loadKg!=null?' · +'+e.loadKg+' kg':'')+(e.date?' · '+e.date:'');

 return <div className="skills-roadmap">
  <section className="panel roadmap-heading">
   <div><h2>{tr("Skills Roadmap")}</h2><p>{tr("Build your next skill from your latest tested ability.")}</p></div>
   <div className="roadmap-summary"><div><small>{tr("Current level")}</small><strong>{tr(level)}</strong></div><div><small>{tr("Skills unlocked")}</small><strong>{tr(unlocked)} / {tr(all.length)}</strong></div><div><small>{tr("Next CI level")}</small><strong>{tr(levelUp?levelUp.level:'Elite')}</strong><small>{tr(levelUp?levelUp.gap+' points to go':'Highest level')}</small></div></div>
  </section>
  <FoundationLadder assessment={tests} log={log} onTrain={onTrain}/>
  <section className="panel roadmap-principles"><div><h3>{tr("Clean form before counting reps")}</h3><p>{tr("Progress when the current variation is repeatable and pain-free. Assistance is training, not a strict skill unlock; no deadline is worth an injury.")}</p></div><button className="link" onClick={onEssentials}>{tr("Training principles →")}</button></section>
  <section className="panel skill-target" id="selected-skill-panel">
   <div className="skill-target-art skill-specific-art">
    <div className="skill-target-info"><div className="eyebrow">{tr(recommendation?.key===selected?'RECOMMENDED NEXT SKILL':plan.unlocked?'SKILL UNLOCKED':'SELECTED SKILL')}</div><h2>{tr(plan.label)}</h2>
     <span className={'tag '+(plan.unlocked||plan.ready?'green':'')}>{tr(plan.advanced?'Advanced · ':'')}{tr(plan.phase)}</span>
     <p className="skill-focus">{tr(plan.path.focus)}</p>
     <div className="skill-current"><div><small>{tr(full.source==='Training'?'Best logged skill':'Recorded skill')}</small><strong>{tr(plan.current??'—')} <small>{tr(plan.unit)}</small></strong></div><span aria-hidden="true">→</span><div><small>{tr("Unlock target")}</small><strong>{tr(plan.milestone)} <small>{tr(plan.unit)}</small></strong></div></div>
    </div>
    <img className="selected-skill-art" key={artwork} src={'/images/'+artwork+'.webp'} alt={tr('Illustration of an athlete performing a '+plan.label.toLowerCase())} width="836" height="470"/>
   </div>
   <div className="skill-target-controls"><label>{tr("Choose your skill")}<select value={selected} onChange={e=>setChosen(e.target.value as SkillKey)}>{all.map(s=><option key={s.key} value={s.key}>{tr(s.label)}{tr(s.advanced?' · Advanced':'')}{tr(s.unlocked?' · Unlocked':s.key===recommendation?.key?' · Recommended':'')}</option>)}</select></label>{recommendation&&selected!==recommendation.key&&<button className="secondary compact" onClick={()=>setChosen(null)}>{tr("Use recommendation")}</button>}</div>
  </section>
  <SkillJourney skill={selected} label={plan.label} checkpoints={checkpoints} nextIndex={next?.index}/>
  <div className="roadmap-detail-grid">
   <section className="panel"><div className="section-head"><h3>{tr("Strength targets")}</h3><span className="tag">{tr(plan.met)}/{tr(plan.goals.length)}{tr(" met")}</span></div>
    <p className="small muted">{tr("Best clean reps or hold time, from your assessment on ")}{tr(current.tested_on)}{tr(" and recorded training sets or holds. Suggested benchmarks — not a guarantee of readiness.")}</p>
    <div className="skill-goal-list">{plan.goals.map(g=><div className="skill-goal" key={g.key}><div className="goal-top"><strong>{tr(g.label)}</strong><span className={g.met?'gain':'goal-gap'}>{tr(g.met?'✓ Met':g.gap===null?'Not tested':g.gap+' '+g.unit+' to go')}</span></div><div className="goal-values"><span>{tr(g.current??'—')} / {tr(g.target)} {tr(g.unit)}</span><span>{tr(g.current===null?'—':Math.min(100,Math.round(g.current/g.target*100))+'%')}</span></div><div className="bar"><i style={{width:(g.current===null?0:Math.min(100,g.current/g.target*100))+'%'}}/></div>{!g.met&&!plan.unlocked&&<small>{tr("Practice: ")}{tr(g.exercise.name)} · {tr(g.exercise.target)}</small>}</div>)}</div>
    {plan.path.extra&&<div className="notice">{tr(plan.path.extra)}{tr(weightKg&&weightKg>0?' For your last recorded weight, the example added load is about '+Math.round(weightKg*(plan.key==='one_arm_pull_up'?.25:.1))+' kg.':'')} {tr(selected==='muscle_up'?'Use the weighted pull-up milestone to log your actual load and reps.':'This is optional and not tracked by the baseline test.')}</div>}
    <button className="link" onClick={onAssess}>{tr("Update strength & skill test →")}</button>
   </section>
   <section className="panel"><div className="section-head"><h3>{tr("Skill-specific milestones")}</h3><span className="tag">{tr(achieved)}/{tr(required.length)}{tr(" recorded")}</span></div>
    {log.loading?<p>{tr("Loading training results…")}</p>:log.loadError?<div className="notice error" role="alert">{tr("Training results unavailable. ")}<button className="link" onClick={log.retry}>{tr("Retry")}</button></div>:<p>{tr("Checks update from your actual best set or continuous hold in completed training exercises. Total reps and planned targets don't prove a milestone. Assisted and kipping results do not unlock strict skills; optional practice is not required. Earlier hold stages can be skipped when a harder hold is demonstrated. Muscle-up strength, pull-height and dip benchmarks are tracked independently.")}</p>}
    {!plan.unlocked&&next&&<div className="milestone-next"><span className="eyebrow">{tr(plan.ready?'NEXT MILESTONE':selected==='planche'&&['Frog hold','Planche lean'].includes(next.name)?'EARLY SKILL MILESTONE':'AFTER FOUNDATION TARGETS')}</span><strong>{tr(next.label)} · {tr(unitText(next.target,next.unit))}{tr(next.bothSides?' each side':'')}{tr(next.minAddedLoadRatio?' at +'+Math.round(next.minAddedLoadRatio*100)+'% BW':'')}</strong></div>}
    <ol className="skill-checkpoints tracked-checkpoints">{checkpoints.map(c=><li key={c.index} id={'skill-milestone-'+c.index}>
      <span className={'checkpoint-num '+(c.met?'reached':'')}>{tr(c.met?'✓':c.index+1)}</span>
      <div className="checkpoint-content"><strong>{tr(c.name)}</strong>{c.label!==c.name&&<small className="muted">{tr(c.label)}</small>}{c.quality==='assisted'&&<small className="muted">{tr("Assisted · record your band")}</small>}{c.optional&&<small className="muted">{tr("Optional · momentum; not a strict rep")}</small>}{c.formCue&&<small className="muted">{tr(c.formCue)}</small>}<small>{tr(c.best===null?'—':unitText(c.best,c.unit))} / {tr(unitText(c.target,c.unit))}{tr(c.bothSides?' each side':'')}{tr(c.minAddedLoadRatio?' at +'+Math.round(c.minAddedLoadRatio*100)+'% BW':'')}</small>
      <div className="bar"><i style={{width:(c.best===null?0:Math.min(100,c.best/c.target*100))+'%'}}/></div>
      <small className={c.met?'gain':'muted'}>{tr(c.minAddedLoadRatio&&c.best===null?'No qualifying set at target load':resultText(c,c.unit,c.bothSides))}</small>{c.practiceSessions>0&&<small className="muted">{tr(c.practiceSessions)} {tr(c.practiceSessions===1?'session':'sessions')}{tr(" practiced · last ")}{tr(c.lastPractice)}</small>}</div>
      <button className="link milestone-log" disabled={log.loading||!!log.loadError} onClick={()=>onTrain(milestoneWorkout(current,selected,c.index,currentCI??current))}>{tr(c.met?'Log again':'Log result')}</button>
    </li>)}</ol>
    <div className="skill-drills">{plan.path.drills.map(d=>{const spec=allBenchmarks.find(b=>normalizedExercise(b.name)===normalizedExercise(d.name)),e=spec?milestoneEvidence(spec,log.rows,tests):null;return <div key={d.name}><div className="drill-head"><strong>{tr(d.name)}</strong>{e?.met&&<span className="gain small">{tr("✓ Goal met")}</span>}</div><small className="gain">{tr("Goal: ")}{tr(d.goal)}</small>{e&&<small>{tr(resultText(e,spec!.unit,spec!.bothSides))}</small>}<small>{tr(d.why)}</small></div>})}</div>
   </section>
  </div>
  {!plan.unlocked&&<section className="panel roadmap-cycle"><div className="section-head"><h3>{tr("Your next 4-week block")}</h3><span className="tag">{tr("2 nonconsecutive days / week")}</span></div><p>{tr(plan.ready?'Your tested foundation targets are met. Practice the next suitable milestone with controlled technique.':'Your priority is the unmet strength targets. Use the easier variations where needed.')}{tr(" Fit this work into existing sessions rather than adding it on top of a full program.")}</p>
   <div className="roadmap-cycle-grid"><div><strong>{tr("Weeks 1–2")}</strong><small>{tr(plan.ready?'Practice the easiest controlled skill progression.':'Build the foundation with controlled submaximal sets.')}</small></div><div><strong>{tr("Week 3")}</strong><small>{tr("If form and recovery are good, add a rep or a few seconds OR use a slightly harder variation.")}</small></div><div><strong>{tr("Week 4")}</strong><small>{tr("Recover, retest your clean maxima and review the roadmap. Repeat the block if gaps remain.")}</small></div></div>
   {!!workout?.exercises.length&&<><h4>{tr("Suggested starting session")}</h4><div className="prescription-list">{workout.exercises.map(e=><div key={e.name}><span>{tr(e.name)}<small>{tr(e.category)} · {tr(e.focus)}</small></span><b>{tr(e.target)}</b></div>)}</div><p>{tr("Adjust or regress any movement you cannot perform comfortably. Rest 2–3 minutes between demanding sets and stop before form breaks down. Advanced skills require a safe setup and appropriate coaching.")}</p><button className="primary compact" onClick={()=>workout&&onTrain(workout)}>{tr("Add session to training log →")}</button></>}
   <p className="small muted">{tr("Four weeks is a review interval, not an unlock deadline. Record the actual full skill in training or assessment to unlock it. CI still uses your assessment results.")}</p>
  </section>}
  {plan.unlocked&&<section className="panel"><h3>{tr("Milestone achieved")}</h3><p>{tr("Maintain the skill with comfortable practice. Choose a new skill above or follow the recommendation.")}</p>{recommendation&&<button className="primary compact" onClick={()=>setChosen(null)}>{tr("Next recommended skill: ")}{tr(recommendation.label)}</button>}</section>}
  <section className="panel"><div className="section-head"><h3>{tr("All skills")}</h3><span className="muted small">{tr(unlocked)}{tr(" unlocked")}</span></div><div className="skill-picker-grid">{all.map(s=><button key={s.key} className={'skill-picker '+(selected===s.key?'selected':'')} aria-pressed={selected===s.key} onClick={()=>{setChosen(s.key);document.getElementById('selected-skill-panel')?.scrollIntoView({behavior:'smooth'})}}><span><strong>{tr(s.label)}</strong><small>{tr(s.unlocked?'✓ Unlocked':s.key===recommendation?.key?'Next recommendation':s.phase)} · {tr(checkpointStatus(s.key,log.rows,tests).filter(m=>m.met&&!m.optional).length)}/{tr(MILESTONES[s.key].filter(m=>!m.optional).length)}{tr(" milestones")}</small></span><b>{tr(s.current??'—')}/{tr(s.milestone)} <small>{tr(s.unit)}</small></b></button>)}</div></section>
  <p className="small muted">{tr("General strength progression follows the ")}<a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noreferrer">{tr("ACSM resistance training guidance")}</a>{tr(". Skill benchmarks are app coaching targets, not validated individual prerequisites. Milestones use self-reported training results; CI is calculated from assessments only. This is general training guidance, not an individualized medical or coaching assessment.")}</p>
 </div>;
}
