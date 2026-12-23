import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const readJSON=path=>JSON.parse(readFileSync(path,'utf8'));
const manifest=readJSON('src/releases.json'),pkg=readJSON('package.json'),lock=readJSON('package-lock.json');
const semver=/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
function compareVersion(a,b){
 assert.match(a,semver);assert.match(b,semver);
 const left=a.split('.').map(Number),right=b.split('.').map(Number);
 for(let i=0;i<3;i++)if(left[i]!==right[i])return left[i]-right[i];
 return 0;
}
function validateDate(value){
 assert.match(value,/^\d{4}-\d{2}-\d{2}$/);
 assert.equal(new Date(value+'T12:00:00Z').toISOString().slice(0,10),value);
}
function bilingual(text){
 assert.ok(typeof text?.en==='string'&&text.en.trim(),'English release text required');
 assert.ok(typeof text?.ar==='string'&&/[\u0600-\u06ff]/.test(text.ar),'Arabic release text required');
}
assert.ok(Array.isArray(manifest.releases)&&manifest.releases.length>0,'Release history must not be empty');
assert.equal(manifest.releases[0].version,pkg.version,'Latest release and package version must match');
assert.equal(lock.version,pkg.version,'Lockfile version must match package');
assert.equal(lock.packages[''].version,pkg.version,'Lockfile root package version must match package');
for(const [index,release] of manifest.releases.entries()){
 assert.match(release.version,semver);
 validateDate(release.date);bilingual(release.title);
 if(index){
  const newer=manifest.releases[index-1];
  assert.ok(compareVersion(newer.version,release.version)>0,'Release versions must be descending');
  assert.ok(newer.date>=release.date,'Release dates must be descending');
 }
 assert.ok(Array.isArray(release.milestones)&&release.milestones.length,'A release requires at least one dated milestone');
 for(const [milestoneIndex,milestone] of release.milestones.entries()){
  validateDate(milestone.date);
  if(milestoneIndex)assert.ok(release.milestones[milestoneIndex-1].date>milestone.date,'Milestone dates must be unique and descending');
  // The first historical entry records development while it was still at 0.1.0.
  if(release.version!=='0.1.0')assert.ok(milestone.date<=release.date,'Milestone cannot postdate its release');
  assert.ok(Array.isArray(milestone.changes)&&milestone.changes.length,'Milestone must have release notes');
  for(const change of milestone.changes){
   assert.ok(['new','improved','fixed'].includes(change.kind),'Invalid release note category');
   bilingual(change);
  }
 }
}

const base=process.argv[2];
if(base&&!/^0+$/.test(base)){
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']});
 const changed=git('diff','--name-only',base,'HEAD').split('\n');
 if(changed.some(path=>/^(src\/|public\/|supabase\/|package(?:-lock)?\.json$|index\.html$|vite\.config\.|tsconfig|vercel\.json$)/.test(path))){
  const previousPkg=JSON.parse(git('show',base+':package.json'));
  assert.ok(compareVersion(pkg.version,previousPkg.version)>0,'App changes require a version bump and new release notes');
  let previous=null;
  const priorPaths=git('ls-tree','--name-only',base,'src/releases.json').trim();
  // Bootstrap only: earlier builds did not have versioned release notes.
  if(priorPaths)previous=JSON.parse(git('show',base+':src/releases.json'));
  if(previous){
   const history=previous.releases, current=manifest.releases;
   assert.ok(current.length>history.length,'App changes must add a release entry');
   assert.deepEqual(current.slice(-history.length),history,'Prior published releases must remain unchanged');
  }
 }
}
console.log('Release history verified: v'+pkg.version);
