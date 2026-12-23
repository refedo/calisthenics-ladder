import test from 'node:test';
import assert from 'node:assert/strict';
import {enabledSocialProviders,newProfileName,hasOAuthCallbackError,SOCIAL_PROVIDERS} from '../src/socialAuth.ts';
test('only actually enabled supported providers are offered',()=>{
 assert.deepEqual(SOCIAL_PROVIDERS.map(p=>p.id),['google']);
 assert.deepEqual(enabledSocialProviders({external:{google:true,apple:false,facebook:true,github:true}}),['google']);
 assert.deepEqual(enabledSocialProviders({external:{google:false,apple:true,facebook:true}}),[]);
 for(const invalid of [null,{},false,{external:null},{external:{google:'true',apple:1}}])assert.deepEqual(enabledSocialProviders(invalid),[]);
});
test('social profile creation uses bounded name metadata, not email or authorization fields',()=>{
 assert.equal(newProfileName({display_name:' Walid ',full_name:'Other'}),'Walid');
 assert.equal(newProfileName({full_name:' وليد '}),'وليد');
 assert.equal(newProfileName({name:'Athlete Name'}),'Athlete Name');
 assert.equal(newProfileName({full_name:123,name:'x',email:'private@example.com'}),'Athlete');
 assert.equal(newProfileName({name:'relay@example.com'}),'Athlete');
 assert.equal(newProfileName({name:'A'.repeat(80)}).length,40);
});
test('OAuth redirect failures are detected without reading tokens as error details',()=>{
 assert.equal(hasOAuthCallbackError('https://example.com/#error=access_denied&error_description=denied'),true);
 assert.equal(hasOAuthCallbackError('https://example.com/?error_code=provider_disabled'),true);
 assert.equal(hasOAuthCallbackError('https://example.com/#access_token=mock&refresh_token=mock'),false);
 assert.equal(hasOAuthCallbackError('https://example.com/'),false);
});
