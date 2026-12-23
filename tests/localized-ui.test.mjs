import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createServer} from 'vite';

test('Arabic components render localized content while retaining canonical select values',async()=>{
 const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
 try{
  const {setLanguage}=await server.ssrLoadModule('/src/i18n.ts');
  const {Onboarding}=await server.ssrLoadModule('/src/Onboarding.tsx');
  const {MovementPicker}=await server.ssrLoadModule('/src/MovementPicker.tsx');
  const {AthleteEssentials}=await server.ssrLoadModule('/src/AthleteEssentials.tsx');
  const {SocialSignIn}=await server.ssrLoadModule('/src/SocialSignIn.tsx');
  const {WhatsNew,AppCredit,APP_VERSION}=await server.ssrLoadModule('/src/WhatsNew.tsx');
  const render=(component,props)=>renderToStaticMarkup(React.createElement(component,props));
  const onboarding={name:'Walid',date:'2026-12-23',shareLeaderboard:true,save:async()=>{},onFinish:()=>{},onExit:()=>{}};
  const movement={name:'Pull-ups',library:[{name:'Pull-ups',category:'Pull',focus:'Lats',target:'10 reps',block:''}],onSelect:()=>{},onCustom:()=>{}};
  setLanguage('ar');
  assert.match(render(WhatsNew,{}),/سجل الإصدارات/);
  assert.match(render(WhatsNew,{}),/سجل متجدد للتحديثات/);
  assert.match(render(AppCredit,{}),/فريق كاليسثينكس بالكنافة/);
  assert.ok(render(WhatsNew,{}).includes('v'+APP_VERSION));
  assert.match(render(Onboarding,onboarding),/value="Beginner">مبتدئ/);
  assert.match(render(MovementPicker,movement),/value="pull-up" selected="">العقلة/);
  assert.match(render(MovementPicker,movement),/ابحث في كل التمارين بالاسم أو المهارة/);
  assert.match(render(AthleteEssentials,{onTrain:()=>{}}),/الإحماء/);
  const social=render(SocialSignIn,{disabled:false,onError:()=>{},onBusy:()=>{}});
  assert.match(social,/المتابعة باستخدام Google/);
  assert.doesNotMatch(social,/Apple/);
  assert.doesNotMatch(social,/Facebook/);
  assert.match(social,/disabled=""/);
  setLanguage('en');
  assert.match(render(WhatsNew,{}),/Release history/);
  assert.match(render(AppCredit,{}),/Developed by/);
  const socialEn=render(SocialSignIn,{disabled:false,onError:()=>{},onBusy:()=>{}});
  assert.match(socialEn,/Continue with Google/);
  assert.doesNotMatch(socialEn,/Continue with Apple|Continue with Facebook/);
  assert.match(render(Onboarding,onboarding),/Find your starting point/);
  assert.match(render(MovementPicker,movement),/value="pull-up" selected="">Pull-ups/);
  assert.match(render(MovementPicker,movement),/Search all exercises by name or skill/);
 }finally{await server.close()}
});
