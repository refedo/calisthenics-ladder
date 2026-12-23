// Date-only values avoid timezone drift. The app supplies today's Riyadh date.
// DOB is optional, private and never enters scoring or public rankings.
export const EARLIEST_BIRTH_DATE='1900-01-01';

export function validBirthDate(value:string,today:string):boolean{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<EARLIEST_BIRTH_DATE||value>today)return false;
 const date=new Date(value+'T00:00:00Z');
 return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
export function parseBirthDate(value:string,today:string):string|null{
 if(value==='')return null;
 if(!validBirthDate(value,today))throw Error('Enter a valid date of birth between 1900 and today, or leave it blank.');
 return value;
}
// Use completed calendar years, not days divided by 365. A February 29
// birthday advances on March 1 in non-leap years.
export function ageInYears(value:string|null|undefined,today:string):number|null{
 if(!value||!validBirthDate(value,today))return null;
 return Number(today.slice(0,4))-Number(value.slice(0,4))-(today.slice(5)<value.slice(5)?1:0);
}
