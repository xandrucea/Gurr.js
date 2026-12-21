import {test} from 'node:test';
import assert from 'node:assert/strict';
test('audio engine rejects overlap, uses chosen local file, honors stop and can play again',async()=>{
  let listener, sources=[], fetched=[], pans=[], gains=[], filters=[];
  const param=()=>({value:0,events:[],cancelScheduledValues(t){this.events.push(['cancel',null,t]);},setValueAtTime(v,t){this.events.push(['set',v,t]);},linearRampToValueAtTime(v,t){this.events.push(['linear',v,t]);},exponentialRampToValueAtTime(v,t){this.events.push(['exp',v,t]);}});
  const node=()=>({connect(n){return n},disconnect(){}});
  globalThis.chrome={runtime:{id:'gurr',getURL:path=>path,onMessage:{addListener:fn=>listener=fn}}};
  globalThis.fetch=async path=>{fetched.push(path);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}};
  globalThis.AudioContext=class{
    state='running';currentTime=1;destination=node();
    async resume(){}
    async decodeAudioData(){return {duration:3};}
    createGain(){const n={...node(),gain:param()};gains.push(n);return n}
    createBiquadFilter(){const n={...node(),frequency:param()};filters.push(n);return n}
    createStereoPanner(){const n={...node(),pan:param()};pans.push(n);return n}
    createBufferSource(){const s={...node(),playbackRate:param(),start(){},stop(){}};sources.push(s);return s}
  };
  await import('../audio.js');
  const message=(payload)=>new Promise(resolve=>listener({target:'audio',...payload},{id:'gurr'},resolve));
  const cfg={volume:35,stereo:true,doppler:true,variation:true};
  assert.ok((await message({kind:'flight',sample:'pigeon-09',config:cfg})).durationMs>0);
  assert.equal(fetched[0],'sounds/pigeon-09.ogg');
  assert.deepEqual(await message({kind:'coo',sample:'pigeon-10',config:cfg}),{ok:true,busy:true});
  assert.equal(sources.length,1);
  sources[0].onended();
  assert.ok((await message({kind:'coo',sample:'pigeon-10',config:cfg})).durationMs>0);
  assert.deepEqual(await message({stop:true}),{ok:true});
  assert.ok((await message({kind:'flap',config:cfg})).durationMs>0);
  assert.equal(fetched.at(-1),'sounds/wings.ogg');
  sources.at(-1).onended();
  const voice={panFrom:-.6,panTo:.3,distanceFrom:.8,distanceTo:.2,direction:1,rateScale:1.04};
  await message({kind:'coo',sample:'pigeon-11',config:{...cfg,birdId:'gustav',birdVoice:voice,variation:false}});
  assert.deepEqual(pans.at(-1).pan.events.map(e=>e[1]),[-.6,.3]);
  assert.ok(filters.at(-1).frequency.events[1][1]>filters.at(-1).frequency.events[0][1]);
  assert.equal(sources.at(-1).playbackRate.events[0][1],.91);
  const ge=gains.at(-1).gain.events;
  assert.equal(ge[0][1],0);assert.equal(ge.at(-1)[1],0);
  assert.ok(Math.abs(ge[1][2]-ge[0][2]-.8)<1e-8);
  assert.ok(Math.abs(ge.at(-1)[2]-ge.at(-2)[2]-1.2)<1e-8);
  sources.at(-1).onended();
  await message({kind:'flight',config:{...cfg,birdId:'hugo',birdVoice:{...voice,wings:true},stereo:false,doppler:false,variation:false}});
  assert.equal(pans.at(-1).pan.events[0][1],0);
  assert.equal(pans.at(-1).pan.events[1][1],0);
  assert.ok(sources.at(-1).playbackRate.events.every(e=>e[1]===1.09));
  assert.equal(sources.at(-1).buffer.duration,3);
  assert.equal(sources.length,5);
  sources.at(-1).onended();
  await message({kind:'coo',sample:'pigeon-09',config:{...cfg,birdId:'hugo',birdVoice:voice,birdEnvironment:{level:.8,target:.59,seconds:10}}});
  assert.deepEqual(gains.at(-1).gain.events.map(e=>e[1]),[null,.8,.59]);
  assert.ok(filters.at(-1).frequency.events.at(-1)[1]<filters.at(-1).frequency.events[1][1]);
  await message({environment:{hugo:{level:.75,target:1,seconds:20}}});
  assert.deepEqual(gains.at(-1).gain.events.slice(-3).map(e=>e[1]),[null,.75,1]);
  assert.deepEqual(await message({kind:'coo',config:cfg}),{ok:true,busy:true});
  await message({stop:true});
});
