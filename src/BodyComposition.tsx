import {BODY_TYPES,BODY_MATRIX_V1,SCALE,classifyBody,deriveBodyNumbers} from './scoring';
import type {BodyType,Measurement} from './scoring';

const {fat,muscleIndex}=BODY_MATRIX_V1;
export function BodyTypeMatrix({selected}:{selected?:BodyType|null}){
  return <div className="body-matrix" role="group" aria-label="Calculated body composition matrix">
    <div className="matrix-y">Body fat (%) ↑</div>
    <div className="matrix-grid">
      {BODY_TYPES.map((row,i)=><div className="matrix-row" key={i}>
        <div className="matrix-band">{['≥'+fat[1],fat[0]+'–<'+fat[1],'<'+fat[0]][i]}%</div>
        {row.map(type=><div key={type} className={'matrix-cell'+(type===selected?' matrix-selected':'')} aria-current={type===selected?'true':undefined}>
          <span>{type}</span>{type===selected&&<small>● Calculated</small>}
        </div>)}
      </div>)}
      <div className="matrix-row matrix-labels"><span/><span>&lt;{muscleIndex[0]}</span><span>{muscleIndex[0]}–&lt;{muscleIndex[1]}</span><span>≥{muscleIndex[1]}</span></div>
      <div className="matrix-x">Muscle mass index (kg/m²) →</div>
    </div>
  </div>;
}
export function MatrixExplanation(){
  return <p className="small muted matrix-note">Muscle mass index = BMI × total muscle percentage ÷ 100 (muscle kg / height²). The v1 bands are descriptive app-defined ranges, not clinical or age/sex-adjusted thresholds. No category is a health judgment, target or CI score.</p>;
}

export function BodyComposition({measurements,onLog}:{measurements:Measurement[];onLog:()=>void}){
  const sorted=[...measurements].sort((a,b)=>b.measured_on.localeCompare(a.measured_on));
  const latest=sorted.find(m=>SCALE.some(([k])=>m[k]!=null));
  const latestValues=latest?deriveBodyNumbers(latest):null;
  const complete=sorted.map(m=>({m,result:classifyBody(m)})).find(x=>x.result);
  const result=complete?.result;
  const date=(v:string)=>new Date(v+'T12:00:00').toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'});
  return <section className="panel composition">
    <div className="section-head"><h3>Body composition</h3><button className="link" onClick={onLog}>Log body check-in →</button></div>
    <div className="composition-layout">
      <div>
        <div className="composition-heading">
          <div className="eyebrow">LAST CALCULATED BODY TYPE · V1</div>
          <h2>{result?.type??'Not enough data'}</h2>
          {complete&&result?<small className="muted">{date(complete.m.measured_on)} · BMI {result.bmi} · Muscle index {result.muscleIndex} kg/m² · Body fat {result.fatPct}%</small>:<small className="muted">Enter weight, height, body fat and total muscle mass or percentage to calculate your matrix position.</small>}
        </div>
        <BodyTypeMatrix selected={result?.type}/>
        <MatrixExplanation/>
      </div>
      <div>
        <div className="section-head"><h4 className="composition-metrics-title">Latest scale reading</h4>{latest&&<small className="muted">{date(latest.measured_on)}</small>}</div>
        {latestValues?<div className="scale-metrics">{SCALE.map(([k,label,unit])=><div className="scale-metric" key={k}><span>{label}</span><b>{latestValues[k]??'—'}{latestValues[k]!=null&&unit&&<small> {unit}</small>}</b></div>)}</div>:<div className="empty">No scale measurements yet.</div>}
        <small className="muted">Optional, private, self-reported scale estimates.</small>
      </div>
    </div>
  </section>;
}
