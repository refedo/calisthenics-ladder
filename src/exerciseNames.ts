// Exercise identity is independent of historical spelling, case and category.
// Normalize only known inflections and confirmed synonyms, never strip variant
// qualifiers (weighted, assisted, hanging, left/right, tempo, grip, etc.).
const inflections:[RegExp,string][]=[
 [/\b(push|pull|chin|sit|muscle|step|warm|v)[ -]?ups?\b/g,'$1-up'],
 [/\b(dip|raise|curl|row|squat|lunge|press|fly|twist|climber|extension|lift|hold|walk|tap|shift|kick|hop|swing|circle|pulldown|jump|pushdown|deadlift|touch|pump|rock|maker|angel|shrug|wiper|dislocate|crunch|burpee|hydrant|jack|hyperextension|pull-apart|walkout|plank|bridge|hang|bug|flag|lever|handstand|sit|inchworm|swimmer|in-out|knee|negative|drill|balance)s\b/g,'$1'],
 [/\bpresses\b/g,'press'],[/\bcrunches\b/g,'crunch'],[/\b(?:flyes|flies)\b/g,'fly'],
 [/\bpush[ -]?downs?\b/g,'pushdown'],
];
const baseKey=(name:string)=>{
 let n=name.trim().normalize('NFKC').toLowerCase().replace(/[‐‑‒–—−_]/g,'-').replace(/\s*-\s*/g,'-').replace(/\s+/g,' ');
 // Common hyphen/space spelling differences; keep all movement qualifiers.
 n=n.replace(/\b(one|single|close|wide|neutral|underhand|overhand|false|high|low|band|feet|finger|fingertip|wall)[ -](arm|leg|grip|assisted|elevated|facing)\b/g,'$1-$2')
  .replace(/\b(leg|knee|heel|calf|oblique|hamstring|biceps|triceps|wrist|hammer)[ -](raise|curl)s?\b/g,'$1 $2')
  .replace(/\bstraight-bar\b/g,'straight bar')
  .replace(/\bl[ -]sit\b/g,'l-sit')
  .replace(/\b(bicep|tricep)\b/g,'$1s');
 for(const [pattern,replacement] of inflections)n=n.replace(pattern,replacement);
 return n;
};
const synonyms:Record<string,string>={
 'bike push-up (likely bike)':'bike push-up',
 'hammer raise (as posted)':'hammer curl',
 'hammer raise':'hammer curl',
 'wide pull-up':'wide-grip pull-up',
 'clapping push-up':'clap push-up',
 'pseudo push-up':'pseudo planche push-up',
 'body weight squat':'bodyweight squat',
 'toes-to-bar':'toes to bar',
 'freestanding handstand':'handstand',
 'freestanding handstand push-up':'handstand push-up',
 'one-arm handstand':'one-arm handstand hold',
 'assisted one-arm handstand':'assisted one-arm handstand hold',
 'freestanding one-arm handstand':'one-arm handstand hold',
 'freestanding one-arm handstand hold':'one-arm handstand hold',
 'one hand handstand':'one-arm handstand hold',
 'one-hand handstand':'one-arm handstand hold',
 'one hand handstand hold':'one-arm handstand hold',
 'one-hand handstand hold':'one-arm handstand hold',
 'full front lever':'front lever',
 'full back lever':'back lever',
 'full human flag':'human flag',
 'full planche':'planche',
 'full l-sit':'l-sit',
 'tuck front lever':'tuck front lever hold',
 'band-assisted tuck front lever hold':'band-assisted tuck front lever',
 'band-assisted full front lever':'band-assisted front lever',
 'band-assisted full back lever':'band-assisted back lever',
 'band-assisted full planche':'band-assisted planche',
 'band-assisted full l-sit':'band-assisted l-sit',
 'clean muscle-up':'muscle-up',
 'muscle-up with kipping':'kipping muscle-up',
 'muscle-up kipping':'kipping muscle-up',
 'tuck flag':'tuck human flag',
 'straddle flag':'straddle human flag',
};
export function exerciseKey(name:string){
 const key=baseKey(name).replace(/\bpike\b/g,'bike')
  .replace(/^banded (.+)$/,'band-assisted $1')
  .replace(/^(.+) with (?:a )?bands?$/,'band-assisted $1');
 return Object.prototype.hasOwnProperty.call(synonyms,key)?synonyms[key]:key;
}
// Produce one stable label for known rep movements. Preserve skill/hold names,
// and avoid rewriting meaningful suffixes or free-text compound movements.
const exactLabels:Record<string,string>={
 'hammer curl':'Hammer curl','leg raise':'Leg raises','wide-grip pull-up':'Wide-grip pull-ups',
 'muscle-up':'Muscle-up','one-arm pull-up':'One-arm pull-up','handstand push-up':'Handstand push-up',
 'strict one-arm pull-up':'Strict one-arm pull-up','strict muscle-up':'Strict muscle-up',
 'strict bar muscle-up':'Strict bar muscle-up','l-sit':'L-sit',
 'one-arm handstand hold':'One-arm handstand hold',
 'muscle-up transition drill':'Muscle-up transition drill',
 'band-assisted one-arm pull-up':'Band-assisted one-arm pull-up',
};
export function canonicalExerciseName(name:string):string{
 const key=exerciseKey(name);
 if(!key)return '';
 if(Object.prototype.hasOwnProperty.call(exactLabels,key))return exactLabels[key];
 // Use a consistent sentence-case label for otherwise-identical exercise names.
 let label=key.replace(/\b(push-up|pull-up|chin-up|sit-up|step-up|v-up|dip|raise|curl|row|squat|lunge|twist|climber|extension|lift|tap|shift|kick|hop|swing|circle|pulldown|jump|pushdown|deadlift|touch|pump|rock|maker|angel|shrug|wiper|dislocate|burpee|hydrant|jack|hyperextension|pull-apart|walkout|inchworm|swimmer|in-out|drill|bridge)$/,'$1s')
  .replace(/\bpress$/,'presses').replace(/\bcrunch$/,'crunches').replace(/\bfly$/,'flyes');
 // These are inherently single-posture or skill names, not repetition labels.
 label=label.replace(/\bl-sit\b/g,'L-sit').replace(/\bv-ups?\b/g,'V-ups').replace(/\bnordic\b/g,'Nordic').replace(/\bbulgarian\b/g,'Bulgarian').replace(/\bromanian\b/g,'Romanian').replace(/\baustralian\b/g,'Australian').replace(/\brussian\b/g,'Russian').replace(/\bcossack\b/g,'Cossack').replace(/\bkorean\b/g,'Korean').replace(/\bhindu\b/g,'Hindu').replace(/\bcopenhagen\b/g,'Copenhagen').replace(/\b(y|t)(?= raises?$)/g,x=>x.toUpperCase());
 return label[0].toUpperCase()+label.slice(1);
}

// Name corrections in existing program notes are explicit; exercise targets and
// remaining archival caveats are kept as recorded.
export function correctedProgramText(text:string){
 return text.replace(/Names Bike and hammer raise are ambiguous; retain source wording pending review\./gi,'Movement names confirmed: Bike push-ups and Hammer curl.')
  .replace(/Bike\/Pike name needs confirmation\./gi,'Movement name confirmed: Bike push-ups.')
  .replace(/\bpike\b/gi,m=>m[0]===m[0].toUpperCase()?'Bike':'bike')
  .replace(/\bhammer raises?(?: \(as posted\))?/gi,m=>m[0]===m[0].toUpperCase()?'Hammer curl':'hammer curl');
}
