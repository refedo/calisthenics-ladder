import {tr,getLanguage} from './i18n';
import {LanguageToggle} from './LanguageToggle';
import {useState} from 'react';
import type {FormEvent} from 'react';
import {STRENGTH,SKILLS,ADVANCED_SKILLS,EXTRA_BENCHMARKS,LEVELS,score,categoryAbility} from './scoring';
import type {Assessment,Measurement} from './scoring';
import {nextTarget,parseBaseline} from './onboarding.ts';
import {ageInYears,parseBirthDate,EARLIEST_BIRTH_DATE} from './age';
import type {AssessmentInputs,Level,OnboardingSubmission} from './onboarding.ts';

export function NextTarget({assessment,skillAssessment,expected}:{assessment:Assessment;skillAssessment?:Assessment;expected?:Level|null}){
 const {level,skill}=nextTarget(assessment,skillAssessment);
 return <div className="next-target">
   <div><span className="eyebrow">{tr("NEXT LEVEL")}</span><h3>{tr(level?level.level:'Maintain Elite')}</h3>
   <p>{tr(level?<><b>{tr(level.points)}{tr(" CI")}</b> · {tr(level.gap)}{tr(" more point")}{getLanguage()==='en'&&level.gap!==1?'s':''}{tr(". Strength and skill qualification gates also apply.")}</>:'Focus on consistency and controlled technique.')}</p></div>
   {expected&&<div><span className="eyebrow">{tr("YOUR LONG-TERM GOAL")}</span><h3>{tr(expected)}</h3></div>}
   {skill&&<div><span className="eyebrow">{tr("NEXT SKILL MILESTONE")}</span><h3>{tr(skill.label)} · {tr(skill.target)} {tr(skill.unit)}</h3>
   <p>{tr(skill.current===null?'Not tested.':skill.current+' '+skill.unit+' recorded.')} {tr(skill.ready?'Work through the appropriate progression.':'Build the foundation first: '+skill.prerequisites+'.')}</p></div>}
 </div>;
}

export function Onboarding({name,date,dateOfBirth,measurement,shareLeaderboard,save,onFinish,onExit}:{name:string;date:string;dateOfBirth?:string|null;measurement?:Measurement;shareLeaderboard:boolean;save:(input:OnboardingSubmission)=>Promise<void>;onFinish:(program:boolean)=>void;onExit:()=>void}){
 const [step,setStep]=useState(0),[share,setShare]=useState(shareLeaderboard),[weight,setWeight]=useState(measurement?.weight_kg?.toString()??''),[birthDate,setBirthDate]=useState(dateOfBirth??''),[started,setStarted]=useState(''),[notStarted,setNotStarted]=useState(false),[program,setProgram]=useState<''|'yes'|'no'>(''),[expected,setExpected]=useState<Level|''>(''),[values,setValues]=useState<AssessmentInputs>({}),[result,setResult]=useState<Assessment|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const steps=['About you','Strength','Skills & benchmarks','Your level'];
 const setValue=(key:keyof AssessmentInputs,value:string)=>setValues(old=>({...old,[key]:value}));
 async function advance(e:FormEvent){
  e.preventDefault();setError('');
  if(step===0){
   if(!weight||!Number.isFinite(Number(weight))||Number(weight)<=0||Number(weight)>=999||(!notStarted&&(!started||started>date))||!program||!expected){setError('Complete your profile before continuing.');return;}
   try{parseBirthDate(birthDate,date);}catch(e){setError((e as Error).message);return;}
   setStep(1);return;
  }
  if(step===1){setStep(2);return;}
  if(step!==2||busy)return;
  setBusy(true);
  try{
   const assessment=parseBaseline(values,date);
   if(!expected||!program)throw Error('Complete your profile first.');
   await save({date_of_birth:parseBirthDate(birthDate,date),weight_kg:Number(weight),share_leaderboard:share,calisthenics_started_on:notStarted?null:started,needs_training_program:program==='yes',expected_level:expected,assessment});
   setResult(assessment);setStep(3);
  }catch(e){setError((e as {message?:string}).message??String(e));}finally{setBusy(false);}
 }
 const scored=result&&score(result);
 const age=ageInYears(birthDate,date);
 return <main className="onboarding"><header className="onboarding-header"><div><div className="eyebrow">{tr("CALISTHENICS LADDER")}</div><h1>{tr("Find your starting point.")}</h1></div><div className="header-actions"><LanguageToggle/><button className="link" disabled={busy} onClick={onExit}>{tr("Sign out")}</button></div></header>
 <div className="onboarding-steps" aria-label={tr('Step '+(step+1)+' of 4')}>{steps.map((label,i)=><div key={label} className={i===step?'current':i<step?'done':''} aria-current={i===step?'step':undefined}><span>{tr(i<step?'✓':i+1)}</span><small>{tr(label)}</small></div>)}</div>
 {step===3&&result&&scored?<section className="panel onboarding-result">
  <div className="hero-top"><div><div className="eyebrow">{tr("YOUR BASELINE · SELF-REPORTED")}</div><div className="level">{tr(scored.level)}</div><p>{tr("Welcome to the ladder, ")}{name}.</p></div><div className="ring" style={{'--pct':scored.ci+'%'} as React.CSSProperties}><div><b>{tr(scored.ci)}</b><small>{tr("/ 100 CI")}</small></div></div></div>
  <div className="onboarding-breakdown">{categoryAbility([result]).map(item=><div key={item.category}><small>{tr(item.category)}</small><strong>{tr(item.value??'—')}{tr(item.value!=null?'%':'')}</strong></div>)}<div><small>{tr("Skills")}</small><strong>{tr(scored.skills)}%</strong></div></div>
  <p className="small muted">{tr("CI uses push, pull and skills; optional legs and core benchmarks are tracked separately. Your baseline and weight have been saved.")}</p>
  <NextTarget assessment={result} expected={expected||null}/>
  <div className="onboarding-actions">{program==='yes'?<><button className="secondary" onClick={()=>onFinish(false)}>{tr("Dashboard")}</button><button className="primary" onClick={()=>onFinish(true)}>{tr("Find training programs")}</button></>:<button className="primary" onClick={()=>onFinish(false)}>{tr("Go to dashboard")}</button>}</div>
 </section>:<form className="panel onboarding-form" onSubmit={advance} key={step}><fieldset disabled={busy} className="onboarding-fields">
  {step===0&&<><h2>{tr("Tell us about yourself, ")}{name}.</h2><p>{tr("Set your baseline and choose where you want to go.")}</p>
   <div className="fields"><label>{tr("Current weight (kg)")}<input required type="number" min="0.01" max="998.99" step="0.01" inputMode="decimal" value={weight} onChange={e=>setWeight(e.target.value)}/></label>
   <label>{tr("Date of birth (optional)")}<input type="date" autoComplete="bday" min={EARLIEST_BIRTH_DATE} max={date} value={birthDate} onChange={e=>setBirthDate(e.target.value)}/><small className="muted">{tr(age!==null?'Age: '+age+' years · ':'')}{tr("Private; not used in your CI.")}</small></label>
   <label>{tr("When did you start calisthenics?")}<input required={!notStarted} disabled={notStarted} type="date" max={date} value={started} onChange={e=>setStarted(e.target.value)}/></label></div>
   <label className="check-label onboarding-check"><input type="checkbox" checked={notStarted} onChange={e=>setNotStarted(e.target.checked)}/>{tr(" I haven't started yet")}</label>
   <label>{tr("Would you like a training program?")}<select required value={program} onChange={e=>setProgram(e.target.value as ''|'yes'|'no')}><option value="">{tr("Choose an answer")}</option><option value="yes">{tr("Yes, help me find a program")}</option><option value="no">{tr("No, I have my own plan")}</option></select></label>
   <label>{tr("Which level do you want to reach?")}<select required value={expected} onChange={e=>setExpected(e.target.value as Level|'')}><option value="">{tr("Select your goal")}</option>{LEVELS.map(level=><option key={level} value={level}>{tr(level)}</option>)}</select></label>
   <label className="check-label onboarding-check"><input type="checkbox" checked={share} onChange={e=>setShare(e.target.checked)}/>{tr(" Include my display name, level and CI on the leaderboard")}</label><p className="small muted">{tr("Date of birth, weight, personal preferences and individual test results remain private. You can change leaderboard visibility at any time.")}</p>
  </>}
  {step===1&&<><h2>{tr("Your current strength")}</h2><p>{tr("Enter your known maximum strict, clean repetitions in one set. One clean unassisted rep is a milestone. Enter 0 if you cannot yet perform it strictly; assisted, kipping and negative reps have separate milestones. Don't test through pain or guess.")}</p><div className="fields">{STRENGTH.map(([key,label])=><label key={key}>{tr(label)}<input required type="number" min="0" max="1000" step="1" inputMode="numeric" value={values[key]??''} onChange={e=>setValue(key,e.target.value)} placeholder={tr("Reps")}/></label>)}</div></>}
  {step===2&&<><h2>{tr("Your skills & benchmarks")}</h2><p>{tr("Enter known unassisted full-position holds or strict repetitions. Set unmastered or untested skills to 0; this gives a conservative initial level. Advanced attempts are not required.")}</p><div className="fields">{SKILLS.map(([key,label,,unit])=><label key={key}>{tr(label)} ({tr(unit)})<input required type="number" min="0" max="1000" step="1" inputMode="numeric" value={values[key]??''} onChange={e=>setValue(key,e.target.value)} placeholder="0"/></label>)}</div>
   <button type="button" className="link" onClick={()=>setValues(old=>({...old,...Object.fromEntries(SKILLS.filter(([key])=>!old[key]).map(([key])=>[key,'0']))}))}>{tr("Set remaining skills to 0")}</button>
   <h4>{tr("Advanced skills (optional)")}</h4><p>{tr("Enter only known strict freestanding results. For one-arm skills record your best side. Leave untested skills blank.")}</p><div className="fields">{ADVANCED_SKILLS.map(([key,label,,unit])=><label key={key}>{tr(label)} ({tr(unit)})<input type="number" min="0" max="1000" step="1" inputMode="numeric" value={values[key]??''} onChange={e=>setValue(key,e.target.value)} placeholder={tr("Not tested")}/></label>)}</div>
   <h4>{tr("Optional legs & core benchmarks")}</h4><p>{tr("Leave untested movements blank. These track separate abilities, not CI points.")}</p><div className="fields">{EXTRA_BENCHMARKS.map(([key,label,unit])=><label key={key}>{tr(label)} ({tr(unit)})<input type="number" min="0" max="1000" step="1" inputMode="numeric" value={values[key]??''} onChange={e=>setValue(key,e.target.value)} placeholder={tr("Not tested")}/></label>)}</div>
  </>}
  </fieldset>
  {error&&<p className="notice error" role="alert">{tr(error)}</p>}
  <div className="onboarding-actions">{step>0&&<button type="button" className="secondary" disabled={busy} onClick={()=>{setStep(step-1);setError('')}}>{tr("Back")}</button>}<button type="submit" className="primary" disabled={busy}>{tr(busy?'Saving baseline…':step===2?'Submit & see my level':'Continue')}</button></div>
 </form>}
 </main>;
}

