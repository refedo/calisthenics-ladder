import {BODY_TYPES,SCALE} from './scoring';
import type {BodyType,Measurement} from './scoring';

export function BodyTypeMatrix({selected}:{selected?:BodyType|null}){
  return <div className="body-matrix" role="group" aria-label="Scale-reported body type matrix">
    <div className="matrix-y">Body fat ↑</div>
    <div className="matrix-grid">
      {BODY_TYPES.map((row,i)=><div className="matrix-row" key={i}>
        <div className="matrix-band">{['Higher','Middle','Lower'][i]}</div>
        {row.map(type=><div key={type} className={'matrix-cell'+(type===selected?' matrix-selected':'')} aria-current={type===selected?'true':undefined}>
          <span>{type}</span>{type===selected&&<small>● Recorded</small>}
        </div>)}
      </div>)}
      <div className="matrix-row matrix-labels"><span/><span>Lower</span><span>Middle</span><span>Higher</span></div>
      <div className="matrix-x">BMI →</div>
    </div>
  </div>;
}

export function BodyComposition({measurements,onLog}:{measurements:Measurement[];onLog:()=>void}){
  const latest=[...measurements].reverse().find(m=>m.body_type||SCALE.some(([k])=>m[k]!=null));
  const classified=[...measurements].reverse().find(m=>m.body_type);
  const date=(v:string)=>new Date(v+'T12:00:00').toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'});
  return <section className="panel composition">
    <div className="section-head"><h3>Body composition</h3><button className="link" onClick={onLog}>Log body check-in →</button></div>
    <div className="composition-layout">
      <div>
        <div className="composition-heading">
          <div className="eyebrow">LAST REPORTED BODY TYPE</div>
          <h2>{classified?.body_type??'Not recorded'}</h2>
          {classified&&<small className="muted">{date(classified.measured_on)}</small>}
        </div>
        <BodyTypeMatrix selected={classified?.body_type}/>
        <p className="small muted matrix-note">Categories follow the scale's reported classification. Bands are relative, not numerical cutoffs; the matrix does not diagnose health or affect your CI.</p>
      </div>
      <div>
        <div className="section-head"><h4 className="composition-metrics-title">Latest scale reading</h4>{latest&&<small className="muted">{date(latest.measured_on)}</small>}</div>
        {latest?<div className="scale-metrics">{SCALE.map(([k,label,unit])=><div className="scale-metric" key={k}><span>{label}</span><b>{latest[k]??'—'}{latest[k]!=null&&unit&&<small> {unit}</small>}</b></div>)}</div>:<div className="empty">No scale measurements yet.</div>}
        <small className="muted">Optional, private, self-reported scale estimates.</small>
      </div>
    </div>
  </section>;
}
