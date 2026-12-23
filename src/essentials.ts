// General educational guidance for athletes, not personalised medical or diet advice.
export const ESSENTIALS = [
 {
  id:'warmup', title:'Warm-up', headline:'Prepare before you perform',
  why:'A gradual warm-up raises muscle temperature and prepares your body for the movements ahead. Rehearsing an easier version of the skill can improve readiness and control before loading your joints and muscles harder. Warming up helps manage risk; it cannot guarantee injury prevention.',
  habits:[
   'Start with 5 minutes of easy movement: brisk walking, gentle cycling or easy rowing. Increase your effort gradually without tiring yourself out.',
   'Spend a few minutes on controlled, pain-free dynamic mobility. Prepare wrists, elbows and shoulders for upper-body work, and hips, knees and ankles for leg training. Avoid bouncing or forcing stretches.',
   'Rehearse your planned movements with easy, low-effort sets. Examples: supported wrist rocks and scapular push-ups before planche or handstand work; supported scapular pulls or band-assisted pull-ups before levers and muscle-ups; easy squats before harder leg work.',
   'Allow roughly 10–15 minutes as a starting example, longer if needed. Begin harder skills only when you feel ready and in control. Stop or regress painful movements; do not attempt max holds or reps while cold.'
  ],
  tip:'Warm up before every strength or skill session. Start easy, prepare your joints and rehearse the movement before loading it harder.',
  source:{label:'Sports Medicine · General and specific warm-ups',url:'https://link.springer.com/article/10.1007/s40279-021-01490-1'}
 },
 {
  id:'recovery', title:'Recovery', headline:'Adapt between sessions',
  why:'Strength and skill improve when training is balanced with time to recover. Repeated hard sessions without enough rest can compromise form and performance.',
  habits:[
   'Leave a rest day between hard strength sessions for the same muscle groups.',
   'Use easy walking or gentle, pain-free mobility on lighter days.',
   'Reduce the difficulty or volume if fatigue is affecting your technique. Stop movements that cause pain.'
  ],
  tip:'Give heavily trained muscle groups a rest day before loading them hard again.',
  source:{label:'Mayo Clinic · Strength training',url:'https://www.mayoclinic.org/healthy-lifestyle/fitness/basics/strength-training/hlv-20049447'}
 },
 {
  id:'sleep', title:'Sleep', headline:'Recharge for better performance',
  why:'Restful sleep supports attention, coordination and overall health. These matter when practicing demanding movements such as handstands and levers.',
  habits:[
   'Adults aged 18–60 generally need at least 7 hours a night; teens aged 13–17 need 8–10 hours.',
   'Keep your bedtime and wake-up time consistent, including rest days.',
   'Choose a cool, quiet room and avoid caffeine late in the day.'
  ],
  tip:'Protect your sleep tonight: choose a consistent bedtime and wind down before it.',
  source:{label:'CDC · About sleep',url:'https://www.cdc.gov/sleep/about/index.html'}
 },
 {
  id:'food', title:'Food & hydration', headline:'Fuel your strength',
  why:'Enough food supplies the energy for training and recovery. Carbohydrates help fuel exercise, protein supports muscle repair, and fluids replace water lost through sweat.',
  habits:[
   'Eat regular, balanced meals with carbohydrates, protein, healthy fats, vegetables and fruit.',
   'Refuel after training with a meal or snack that includes carbohydrates and protein.',
   'Drink fluids throughout the day and around training, especially in hot conditions.'
  ],
  tip:'Have food and fluids ready after training so you can refuel and rehydrate.',
  source:{label:'USADA · Fueling for performance',url:'https://www.usada.org/athletes/substances/nutrition-guide/'}
 },
 {
  id:'consistency', title:'Consistency, patience & discipline', headline:'Show up, then build slowly',
  why:'Progress is built by repeatable training over time. Discipline means following a sustainable plan, including recovery, rather than forcing a new skill every session.',
  habits:[
   'Choose a realistic weekly schedule. A shorter, controlled session is better than repeatedly skipping an unsustainable plan.',
   'Track one small improvement: cleaner technique, one more controlled rep, or a steadier hold.',
   'Expect plateaus. Keep the current progression until it is repeatable and comfortable; there is no deadline for an unlock.'
  ],
  tip:'Show up consistently. A steady, repeatable session matters more than a personal record today.',
  source:{label:'ACSM · Resistance training guidance',url:'https://acsm.org/resistance-training-guidelines-update-2026/'}
 },
 {
  id:'form', title:'Clean form', headline:'Quality before quantity',
  why:'A controlled rep with a consistent, pain-free range of motion is more meaningful than a larger count with swinging, bouncing or shortened range. Good technique also helps manage injury risk.',
  habits:[
   'Count only repetitions that meet the movement standard. Stop a set when control or range deteriorates.',
   'Use an easier variation, a stable support or a suitable band when you cannot perform the full movement cleanly.',
   'Ask a coach to review technique or film a set for your own review. One honest first rep is worth celebrating.'
  ],
  tip:'One clean rep beats ten rushed reps. Stop counting when form breaks down.',
  source:{label:'Mayo Clinic · Proper strength-training technique',url:'https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842'}
 },
 {
  id:'technique', title:'Negatives, holds & tempo', headline:'Control every part of the movement',
  why:'Negatives emphasize the lowering phase, isometric holds develop control in a position, and tempo makes each phase deliberate. These are useful tools, not mandatory or superior methods for everyone.',
  habits:[
   'Negatives: use safe assistance to start and lower slowly through a comfortable range. Start with an easier variation; do not drop or force maximal negatives.',
   'Isometric (ISO): hold a stable position without movement while breathing normally, e.g. a supported tuck or top-of-pull-up hold.',
   'Tempo: use a manageable variation for controlled lowering, pause and lifting. Begin with shorter durations; longer tempos are optional and much more demanding.'
  ],
  tip:'Try a controlled negative or a brief stable hold on a movement you already perform comfortably.',
  source:{label:'ACSM · Resistance training guidance',url:'https://acsm.org/resistance-training-guidelines-update-2026/'}
 },
 {
  id:'injury', title:'Progression & injury avoidance', headline:'Climb the ladder without rushing',
  why:'Harder leverage and advanced skills increase demands on joints and tissues. Gradual progression, adequate rest and suitable technique help reduce avoidable risk; no progression guarantees injury prevention.',
  habits:[
   'Warm up gradually and practice the easiest controlled version. Increase only one challenge at a time.',
   'Use intact, correctly rated bands and secure anchors, with appropriate supervision for advanced skills. Reduce assistance only when control is repeatable.',
   'Never force a painful range or practice through sharp pain. Regress when form fails, and seek qualified care for persistent pain or injury.'
  ],
  tip:'Do not rush the next rung. Earn it with repeatable, controlled, pain-free practice.',
  source:{label:'Mayo Clinic · Proper strength-training technique',url:'https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842'}
 }
] as const;
export type EssentialId = typeof ESSENTIALS[number]['id'];

// Pass a calendar date rather than an instant so all athletes see the tip for their local day.
export function dailyEssential(date:string){
 const day=Math.floor(Date.parse(date+'T00:00:00Z')/86_400_000);
 return ESSENTIALS[Number.isFinite(day)?((day%ESSENTIALS.length)+ESSENTIALS.length)%ESSENTIALS.length:0];
}
