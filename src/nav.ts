export type Page='Dashboard'|'Essentials'|'Training'|'Programs'|'Exercises'|'Assessment'|'Progress'|'Tests'|'Roadmap'|'Leaderboard'|'Profile'|'Updates';
export type Tab={label:string;icon:string;page:Page;sections:[Page,string][]};
export const TABS:Tab[]=[
 {label:'Home',icon:'⌂',page:'Dashboard',sections:[['Dashboard','Overview'],['Essentials','Athlete Essentials'],['Updates',"What's New"]]},
 {label:'Train',icon:'✓',page:'Training',sections:[['Training','Log'],['Programs','Programs'],['Exercises','Exercises']]},
 {label:'Progress',icon:'↗',page:'Progress',sections:[['Progress','Training'],['Tests','Tests & body'],['Roadmap','Skills Roadmap']]},
 {label:'Ranks',icon:'♜',page:'Leaderboard',sections:[]},
 {label:'Profile',icon:'person',page:'Profile',sections:[]},
];
export function tabOf(page:Page):Tab{
 // The assessment form has no section of its own; it is opened from Progress.
 const owner:Page=page==='Assessment'?'Progress':page==='Essentials'?'Dashboard':page;
 return TABS.find(t=>t.page===owner||t.sections.some(([p])=>p===owner))!;
}
export const titleOf=(page:Page)=>page==='Assessment'?'Assessment':page==='Essentials'?'Athlete Essentials':page==='Updates'?"What's New":tabOf(page).label;

