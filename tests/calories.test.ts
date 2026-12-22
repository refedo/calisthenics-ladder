import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateCalories} from '../src/calories.ts';
const item=(name:string,extra:object)=>({id:name,name,details:'',done:true,...extra});
test('reps and distance are turned into an estimate at 70 kg',()=>{
 assert.equal(estimateCalories([item('Push-ups',{category:'Push',actual_reps:100})]),40);
 assert.equal(estimateCalories([item('Pull-ups',{category:'Pull',actual_reps:20}),item('Chin ups',{category:'Pull',actual_reps:10})]),30);
 assert.equal(estimateCalories([item('Running',{actual_distance_m:5000})]),350);
 assert.equal(estimateCalories([item('Row erg',{actual_distance_m:1000})]),56);
});
test('the estimate scales with body weight',()=>{
 assert.equal(estimateCalories([item('Running',{actual_distance_m:5000})],84),420);
});
test('unconfirmed or unrecorded work adds nothing',()=>{
 assert.equal(estimateCalories([item('Push-ups',{category:'Push',actual_reps:100,done:false}),item('Plank',{category:'Core'})]),0);
});
