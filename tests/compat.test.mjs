import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createAudioTransport} from '../audio-transport.js';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const root=new URL('../',import.meta.url);
const manifest=path=>JSON.parse(readFileSync(new URL(path,root),'utf8'));

test('Chrome offscreen transport creates only once for concurrent prepare and routes play/stop',async()=>{
  let count=0,exists=false;const messages=[];
  const api={
    runtime:{getURL:p=>'extension://id/'+p,getContexts:async()=>exists?[{}]:[],sendMessage:async msg=>{messages.push(msg);return {ok:true};}},
    offscreen:{createDocument:async options=>{assert.equal(options.url,'audio.html');assert.deepEqual(options.reasons,['AUDIO_PLAYBACK']);count++;exists=true;}}
  };
  const t=createAudioTransport(api,{play(){throw Error('wrong audio path')},stop(){throw Error('wrong audio path')}});
  await t.environment({hugo:{level:.59,target:.59,seconds:0}});assert.equal(count,0);assert.equal(messages.length,0);
  await Promise.all([t.prepare(),t.prepare()]);await t.prepare();assert.equal(count,1);
  assert.deepEqual(await t.play('coo',{volume:35},'pigeon-09'),{ok:true});
  await t.environment({hugo:{level:.59}});assert.deepEqual(messages.pop(),{target:'audio',environment:{hugo:{level:.59}}});
  await t.stop();assert.deepEqual(messages,[{target:'audio',kind:'coo',sample:'pigeon-09',config:{volume:35}},{target:'audio',stop:true}]);
});

test('Firefox transport uses local engine without offscreen or self-messaging',async()=>{
  const calls=[];const t=createAudioTransport({runtime:{}},{play(...args){calls.push(args);return {ok:true,busy:true}},stop(){calls.push('stop')}});
  await t.prepare();assert.deepEqual(await t.play('flight',{volume:35},'pigeon-10'),{ok:true,busy:true});await t.stop();
  assert.deepEqual(calls,[['flight',{volume:35},'pigeon-10'],'stop']);
});

test('Firefox background listens and plays via browser-only API and stops on mute',async()=>{
  let local={},session={},sources=[],listener,changed,installed;
  const event=()=>({addListener(){}});
  const store=state=>({get:async keys=>Object.fromEntries((Array.isArray(keys)?keys:[keys]).filter(k=>k in state).map(k=>[k,state[k]])),set:async values=>Object.assign(state,values)});
  globalThis.browser={
    runtime:{id:'gurr',getURL:p=>p,onInstalled:{addListener:fn=>installed=fn},onStartup:event(),onMessage:{addListener:fn=>listener=fn}},
    storage:{local:store(local),session:store(session),onChanged:{addListener:fn=>changed=fn}},
    tabs:{onCreated:event(),onRemoved:event(),onActivated:event()}, downloads:{onChanged:event()},bookmarks:{onCreated:event()},
    idle:{setDetectionInterval(){},queryState:async()=>'active',onStateChanged:event()},
    windows:{getLastFocused:async()=>({focused:true})},alarms:{clear:async()=>true,create:async()=>{},onAlarm:event()}
  };
  const node=()=>({connect(n){return n},disconnect(){}});
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
  globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)});
  globalThis.AudioContext=class{
    state='running';currentTime=1;destination=node();async resume(){}
    async decodeAudioData(){return {duration:3};}
    createGain(){return {...node(),gain:param()}}
    createBiquadFilter(){return {...node(),frequency:param()}}
    createStereoPanner(){return {...node(),pan:param()}}
    createBufferSource(){let s={...node(),playbackRate:param(),start(){},stop(){s.stopped=true;}};sources.push(s);return s}
  };
  await import('../background.js');
  assert.equal(typeof installed,'function');
  const message=kind=>new Promise(resolve=>listener({target:'worker',type:'preview',kind},{id:'gurr'},resolve));
  assert.deepEqual(await message('coo'),{ok:true,busy:false});
  assert.equal(session.recentSounds.length,1);assert.equal(sources.length,1);
  assert.deepEqual(await message('flight'),{ok:true,busy:true});
  local.config={volume:0};changed({config:{newValue:local.config}},'local');
  assert.equal(sources[0].stopped,true);
  assert.equal((await message('coo')).ok,false);
});

test('build emits complete separate MV3 packages with byte-identical shared sounds and code',()=>{
  const c=manifest('manifest.json'),f=manifest('manifests/firefox.json');
  assert.equal(c.version,f.version);assert.equal(f.manifest_version,3);
  assert.equal(c.background.service_worker,'background.js');
  assert.equal(f.background.page,'firefox-background.html');
  assert.equal(f.background.persistent,false);
  assert.deepEqual(c.permissions.filter(x=>x!=='offscreen'),f.permissions);
  assert.ok(!f.host_permissions&&!c.host_permissions);
  const out=mkdtempSync(join(tmpdir(),'gurr-build-'));
  try{
    execFileSync('python3',[new URL('../tools/build.py',import.meta.url).pathname,'--out',out]);
    execFileSync('python3',['-c',`import sys, zipfile, json, pathlib
root=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]);files=sorted(out.glob('*.zip'))
assert len(files)==2
with zipfile.ZipFile(files[0]) as c,zipfile.ZipFile(files[1]) as f:
 assert c.testzip() is None and f.testzip() is None
 cn,fn=set(c.namelist()),set(f.namelist())
 assert cn-fn=={'audio.html','audio.js'} and fn-cn=={'firefox-background.html'}
 for z in (c,f):
  m=json.loads(z.read('manifest.json'));assert m['version']=='0.6.0'
  assert all(p in z.namelist() for p in m['icons'].values())
  assert m['action']['default_popup'] in z.namelist()
  assert len([n for n in z.namelist() if n.endswith('.ogg')])==40
 for n in (cn&fn)-{'manifest.json'}: assert c.read(n)==f.read(n)==(root/n).read_bytes()
`,root.pathname,out]);
  }finally{rmSync(out,{recursive:true,force:true});}
});
