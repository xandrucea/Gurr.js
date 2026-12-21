import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FLOCK,chooseBird,planEncounter,encounter,birdStatus,birdView,chooseReply,birdLocation} from '../flock.js';
import {settings} from '../config.js';
const at=100000;
test('individual birds rest for a variable time and recover lazily',()=>{
 const b=chooseBird({},at,()=>0);assert.equal(b.id,'gustav');
 const plan=planEncounter({},b,'random',at,()=>.9);
 const s=encounter({},b,plan,at,3500);
 assert.equal(birdStatus(b,s,at+1),'Gurren');
 assert.equal(birdStatus(b,s,at+3501),'Ruhen');
 assert.notEqual(chooseBird(s,at+7000,()=>0).id,b.id);
 assert.equal(birdStatus(b,s,at+200000),'Lauschen');
 assert.ok(birdView(b,s,at+120000).fatigue<birdView(b,s,at).fatigue);
 assert.ok(birdView(b,s,at+600000).fatigue<.01);
 assert.equal(s[b.id].encounters,1);
});
test('personal flight propensity, movement and fatigue',()=>{
 const a=planEncounter({},FLOCK[0],'random',at,()=>.2);
 const b=planEncounter({},FLOCK[2],'random',at,()=>.2);
 assert.equal(a.kind,'coo');assert.equal(b.kind,'flight');
 assert.ok(b.fatigue>a.fatigue);assert.ok(Math.abs(b.position)>.8);
 assert.equal(b.voice.panTo,b.position);
 assert.ok(b.distance>.7);assert.equal(b.voice.wings,true);
 assert.match(birdLocation(FLOCK[2],encounter({},FLOCK[2],b,at),at),/entfernt/);
 assert.equal(planEncounter({},FLOCK[2],'reply',at,()=>0).kind,'coo');
});
test('migrates old session state and no selection when all birds rest',()=>{
 let s={};for(const b of FLOCK)s[b.id]={kind:'flight',last:at,until:at+6000,restUntil:at+b.rest};
 assert.equal(chooseBird(s,at+1,()=>0),null);
 assert.equal(birdView(FLOCK[0],s,at).distance,FLOCK[0].distance);
 assert.equal(birdView(FLOCK[1],s,at).curiosity,FLOCK[1].curiosity);
});
test('social replies select another available bird and remember matches, with capped memory',()=>{
 const caller=FLOCK[0],cfg=settings({activity:100,independence:100});
 let s=encounter({},caller,planEncounter({},caller,'random',at,()=>.9),at,3000);
 const b=chooseReply(s,caller,cfg,at+3000,()=>0);
 assert.equal(b.id,'frieda');
 const p=planEncounter(s,b,'reply',at+5000,()=>.5);
 for(let i=0;i<20;i++)s=encounter(s,b,p,at+5000+i,3000,caller.id);
 assert.equal(s[b.id].bonds[caller.id],8);
 assert.equal(s[caller.id].bonds[b.id],8);
 assert.equal(s[caller.id].lastPartner,b.id);
 assert.equal(s[b.id].lastPartner,caller.id);
 for(const options of [{independence:0},{activity:0},{volume:0},{enabled:false},{events:{random:false}}]){
  assert.equal(chooseReply(s,caller,settings(options),at+100000,()=>0),null);
 }
 s.hugo={restUntil:at+80000};
 assert.equal(chooseReply(s,caller,cfg,at+5001,()=>0),null);
});
test('long synthetic session keeps state bounded and in range',()=>{
 let seed=943,s={};
 const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 for(let i=0;i<2000;i++){
  const now=at+i*15000,b=chooseBird(s,now,random,i%2?'open':'random');
  if(!b)continue;
  const p=planEncounter(s,b,i%2?'open':'random',now,random);
  s=encounter(s,b,p,now,3500);
  const v=birdView(b,s,now);
  assert.ok([v.fatigue,v.distance,v.curiosity,v.agitation].every(n=>n>=0&&n<=1));
  assert.ok(Math.abs(v.position)<=1);
 }
 assert.equal(Object.keys(s).length,3);assert.ok(JSON.stringify(s).length<2500);
});
