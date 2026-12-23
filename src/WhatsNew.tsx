import {tr,dateLocale,useLanguage,getLanguage} from './i18n';
import manifest from './releases.json';

export const APP_VERSION=manifest.releases[0].version;
const TEAM='فريق كاليسثينكس بالكنافة';
const categoryLabels:Record<string,string>={new:'New',improved:'Improved',fixed:'Fixed'};
const releaseDate=(date:string)=>new Date(date+'T12:00:00Z').toLocaleDateString(dateLocale(),{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Riyadh'});

export function AppCredit({onUpdates}:{onUpdates?:()=>void}){
 const version=<bdi dir="ltr">v{APP_VERSION}</bdi>;
 return <footer className="app-credit">
  <span>{tr('Developed by')} <strong lang="ar" dir="rtl">{TEAM}</strong></span>
  {onUpdates?<button type="button" className="link" onClick={onUpdates} aria-label={tr("What's New")}>{version}</button>:<span>{version}</span>}
 </footer>;
}

export function WhatsNew(){
 useLanguage();
 const locale=getLanguage();
 return <div className="release-page">
  <section className="panel release-hero" aria-labelledby="current-release">
   <div><div className="eyebrow">{tr('Current version')}</div><h2 id="current-release"><bdi dir="ltr">v{APP_VERSION}</bdi></h2><p>{tr('Released')} <time dateTime={manifest.releases[0].date}>{releaseDate(manifest.releases[0].date)}</time></p></div>
   <span className="release-mark" aria-hidden="true">↗</span>
  </section>
  <h2 className="release-heading">{tr('Release history')}</h2>
  <div className="release-list">
   {manifest.releases.map((release,index)=><article className="panel release-card" key={release.version}>
    <div className="release-header"><div><div className="release-title"><h3><bdi dir="ltr">v{release.version}</bdi></h3>{index===0&&<span className="tag green">{tr('Latest')}</span>}</div><h3>{release.title[locale]}</h3></div><time dateTime={release.date}>{releaseDate(release.date)}</time></div>
    {release.milestones.map(milestone=><section className="release-milestone" key={milestone.date}>
     <h4><time dateTime={milestone.date}>{releaseDate(milestone.date)}</time></h4>
     <ul>{milestone.changes.map((change,index)=><li key={index}><span className={'release-category '+change.kind}>{tr(categoryLabels[change.kind])}</span><span>{change[locale]}</span></li>)}</ul>
    </section>)}
   </article>)}
  </div>
 </div>;
}
