import {tr} from './i18n';
import {useEffect,useRef,useState} from 'react';
import type {Page} from './nav';
const groups:{label:string;pages:[Page,string][]}[]=[
 {label:'Overview',pages:[['Dashboard','Home'],['Essentials','Athlete Essentials'],['Roadmap','Skills Roadmap'],['Assessment','Skills & strength assessment'],['Updates',"What's New"]]},
 {label:'Training',pages:[['Training','Training log'],['Programs','Programs'],['Exercises','Exercise library']]},
 {label:'Progress',pages:[['Progress','Training progress'],['Tests','Tests & body'],['Leaderboard','Leaderboard']]},
];
export function QuickMenu({page,onNavigate,onSignOut}:{page:Page;onNavigate:(p:Page)=>void;onSignOut:()=>void}){
 const [open,setOpen]=useState(false),root=useRef<HTMLDivElement>(null),toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  const close=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false)};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);toggle.current?.focus()}};
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',key);
  return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',key)};
 },[open]);
 useEffect(()=>{setOpen(false)},[page]);
 return <div className="quick-menu" ref={root}>
  <button className={'menu-trigger '+(open?'active':'')} ref={toggle} aria-label={tr(open?'Close navigation menu':'Open navigation menu')} aria-expanded={open} aria-controls="quick-navigation" onClick={()=>setOpen(v=>!v)}>
   <span className="hamburger-icon" aria-hidden="true"><i/><i/><i/></span>
  </button>
  {open&&<div className="quick-navigation" id="quick-navigation" role="navigation" aria-label={tr("Quick navigation")}>
   {groups.map(g=><section key={g.label}><small>{tr(g.label)}</small>{g.pages.map(([p,label])=><button key={p} className={p===page?'active':''} aria-current={p===page?'page':undefined} onClick={()=>{setOpen(false);onNavigate(p)}}>{tr(label)}{p===page&&<span aria-hidden="true">✓</span>}</button>)}</section>)}
   <section><small>{tr("Account")}</small><button className={page==='Profile'?'active':''} aria-current={page==='Profile'?'page':undefined} onClick={()=>{setOpen(false);onNavigate('Profile')}}>{tr("Profile")}{page==='Profile'&&<span aria-hidden="true">✓</span>}</button><button className="menu-signout" onClick={()=>{setOpen(false);onSignOut()}}>{tr("Sign out ")}<span aria-hidden="true">↪</span></button></section>
  </div>}
 </div>;
}
