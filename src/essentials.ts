// General educational guidance for athletes, not personalised medical or diet advice.
export const ESSENTIALS = [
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
 }
] as const;
export type EssentialId = typeof ESSENTIALS[number]['id'];

// Pass a calendar date rather than an instant so all athletes see the tip for their local day.
export function dailyEssential(date:string){
 const day=Math.floor(Date.parse(date+'T00:00:00Z')/86_400_000);
 return ESSENTIALS[Number.isFinite(day)?((day%ESSENTIALS.length)+ESSENTIALS.length)%ESSENTIALS.length:0];
}
