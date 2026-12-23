import {SKILL_MOVEMENTS} from './skillMilestones.ts';
import {normalizedExercise,classifyMovement} from './training.ts';
import type {TrainingCategory} from './training.ts';
import type {ProgramExercise} from './programs.ts';

// Built-in choices per primary focus. Names only: targets come from published programs.
const BY_FOCUS:[TrainingCategory,string,string[]][]=[
 ['Push','Chest',['Push-ups','Wide push-ups','Ring push-ups','Archer push-ups','Tempo push-ups','Pause push-ups','Deficit push-ups','Explosive push-ups','Clap push-ups','Ring flyes']],
 ['Push','Upper chest',['Decline push-ups','Decline archer push-ups','Decline ring push-ups','Decline wide push-ups','Pseudo planche push-ups','Decline deficit push-ups','Band incline press','Low-to-high band fly']],
 ['Push','Lower chest',['Incline push-ups','Straight bar dips','Chest dips','Ring dips','Incline wide push-ups','Assisted chest dips','High-to-low band fly','Korean dips']],
 ['Push','Shoulders',['Bike push-ups','Elevated bike push-ups','Wall handstand push-ups','Freestanding handstand push-ups','Handstand push-up','Hindu push-ups','Dive bomber push-ups','Wall handstand hold','Wall walks','Handstand shoulder taps','Band overhead press']],
 ['Push','Triceps',['Diamond push-ups','Close-grip push-ups','Dips','Tempo dips','Bench dips','Bodyweight skull crushers','Sphinx push-ups','Tiger bend push-ups','Band triceps pushdown','Ring triceps extensions']],
 ['Pull','Lats',['Pull-ups','Wide-grip pull-ups','Neutral-grip pull-ups','Archer pull-ups','One-arm pull-up','Offset assisted pull-ups','Assisted one-arm pull-ups','Negative pull-ups','Tempo pull-ups','Band-assisted pull-ups','Typewriter pull-ups','L-sit pull-ups','Scapular pull-ups','High pull-ups','Weighted pull-ups','Band lat pulldown']],
 ['Pull','Upper back',['Australian rows','Wide-grip rows','Ring rows','Archer rows','Feet-elevated rows','Table rows','Band seated row','Scapular rows','Tuck front lever rows']],
 ['Pull','Rear shoulders',['Band pull-aparts','Band face pulls','Ring face pulls','Ring rear delt fly','Prone Y raises','Prone T raises','Band reverse fly','High rows','Wall angels']],
 ['Pull','Biceps',['Chin-ups','Weighted chin-ups','Close-grip chin-ups','Negative chin-ups','Tempo chin-ups','Band-assisted chin-ups','Chin-up hold','Underhand rows','Ring biceps curls','Pelican curls','Band biceps curls','Hammer curl']],
 ['Pull','Forearms',['Dead hang','Active hang','Towel hang','One-arm hang','False grip hang','Fingertip push-up hold','Towel pull-ups','Wrist curls','Reverse wrist curls']],
 ['Legs','Quads',['Bodyweight squats','Tempo squats','Jump squats','Bulgarian split squats','Forward lunges','Step-ups','Pistol squats','Shrimp squats','Sissy squats','Wall sit','Cossack squats']],
 ['Legs','Hamstrings',['Nordic curls','Assisted Nordic curls','Sliding leg curls','Single-leg sliding leg curls','Single-leg Romanian deadlift','Good mornings','Back extensions','Glute-ham walkouts','Band leg curls']],
 ['Legs','Glutes',['Glute bridges','Single-leg glute bridges','Hip thrusts','Reverse lunges','Curtsy lunges','Donkey kicks','Fire hydrants','Frog pumps','Lateral band walks']],
 ['Legs','Calves',['Standing calf raises','Single-leg calf raises','Deficit calf raises','Seated calf raises','Jump rope','Pogo hops','Tiptoe walk','Bent-knee calf raises','Donkey calf raises']],
 ['Core','Abdominals',['Sit-ups','Crunches','Reverse crunches','Hanging knee raises','Hanging leg raises','Leg raises','Toes to bar','V-ups','Hollow hold','Dead bug','L-sit','Seated leg lifts','Supported tuck sit']],
 ['Core','Obliques',['Side plank','Side plank hip dips','Russian twists','Bicycle crunches','Windshield wipers','Hanging oblique raises','Heel touches','Side crunches','Copenhagen plank']],
 ['Core','Lower back',['Superman hold','Superman raises','Bird dog','Arch hold','Arch rocks','Reverse hyperextensions','Prone swimmers','Back bridge','Cobra raises']],
 ['Other','Warm-up',['Jumping jacks','Arm circles','Leg swings','Inchworms','Wrist circles']],
 ['Other','Mobility',["World's greatest stretch",'Cat-cow','Shoulder dislocates','Deep squat hold','Pancake stretch']],
 ['Other','Skill practice',['Handstand practice','Front lever practice','Back lever practice','Planche lean','Muscle-up','Muscle-up transition drill','Tuck front lever hold','Supported tuck back lever','Supported vertical flag','Wall balance drills','Handstand weight shifts','Fingertip-assisted handstand','One-arm handstand hold','Handstand']],
 ['Other','Conditioning',['Burpees','Mountain climbers','High knees','Bear crawl','Skater jumps']]
];
const base:ProgramExercise[]=BY_FOCUS.flatMap(([category,focus,names])=>names.map(name=>({name,category,focus,target:'',block:''})));
export const CATALOGUE:ProgramExercise[]=[...base,...SKILL_MOVEMENTS.filter(m=>!base.some(e=>normalizedExercise(e.name)===normalizedExercise(m.name)))].map(classifyMovement).filter((e,i,a)=>a.findIndex(x=>normalizedExercise(x.name)===normalizedExercise(e.name))===i);

