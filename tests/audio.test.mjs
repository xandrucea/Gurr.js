import {test} from 'node:test';
import assert from 'node:assert/strict';
test('audio engine rejects overlap, uses chosen local file, honors stop and can play again',async()=>{
  let listener, sources=[], fetched=[];
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
  const node=()=>({connect(n){return n},disconnect(){}});
  globalThis.chrome={runtime:{id:'gurr',getURL:path=>path,onMessage:{addListener:fn=>listener=fn}}};
  globalThis.fetch=async path=>{fetched.push(path);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}};
  globalThis.AudioContext=class{
    state='running';currentTime=1;destination=node();
    async resume(){}
    async decodeAudioData(){return {duration:3};}
    createGain(){return {...node(),gain:param()}}
    createBiquadFilter(){return {...node(),frequency:param()}}
    createStereoPanner(){return {...node(),pan:param()}}
    createBufferSource(){const s={...node(),playbackRate:param(),start(){},stop(){}};sources.push(s);return s}
  };
  await import('../audio.js');
  const message=(payload)=>new Promise(resolve=>listener({target:'audio',...payload},{id:'gurr'},resolve));
  const cfg={volume:35,stereo:true,doppler:true,variation:true};
  assert.deepEqual(await message({kind:'flight',sample:'pigeon-09',config:cfg}),{ok:true});
  assert.equal(fetched[0],'sounds/pigeon-09.ogg');
  assert.deepEqual(await message({kind:'coo',sample:'pigeon-10',config:cfg}),{ok:true,busy:true});
  assert.equal(sources.length,1);
  sources[0].onended();
  assert.deepEqual(await message({kind:'coo',sample:'pigeon-10',config:cfg}),{ok:true});
  assert.deepEqual(await message({stop:true}),{ok:true});
  assert.deepEqual(await message({kind:'flap',config:cfg}),{ok:true});
  assert.equal(fetched.at(-1),'sounds/wings.ogg');
});
