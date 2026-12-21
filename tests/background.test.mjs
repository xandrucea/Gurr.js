import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setImmediate as flush} from 'node:timers/promises';
test('immediate interactions, one optional social reply, gates and cancellation',async t=>{
 let now=1000000,local={config:{activity:100,independence:0,maxDelay:10}},session={},calls=[],timers=new Map(),seq=0,focused=true,idle='active',busy=false;
 const handlers={};
 const event=name=>({addListener:fn=>handlers[name]=fn});
 const storage=state=>({
  get:async keys=>structuredClone(Object.fromEntries((Array.isArray(keys)?keys:[keys]).filter(k=>k in state).map(k=>[k,state[k]]))),
  set:async values=>Object.assign(state,structuredClone(values))
 });
 t.mock.method(Date,'now',()=>now);
 t.mock.method(Math,'random',()=>.3);
 t.mock.method(globalThis,'setTimeout',(fn,ms)=>{const id=++seq;timers.set(id,{fn,due:now+ms});return id;});
 t.mock.method(globalThis,'clearTimeout',id=>timers.delete(id));
 globalThis.chrome={
  runtime:{id:'gurr',getURL:p=>p,getContexts:async()=>[{}],onInstalled:event('install'),onStartup:event('start'),onMessage:event('message'),
   sendMessage:async msg=>{
    if(msg.stop){calls.push('stop');return {ok:true};}
    calls.push(msg);
    return busy?{ok:true,busy:true}:{ok:true,durationMs:3000};
   }},
  offscreen:{createDocument:async()=>{}},
  storage:{local:storage(local),session:storage(session),onChanged:event('changed')},
  tabs:{onCreated:event('open'),onRemoved:event('close'),onActivated:event('switch')},
  downloads:{onChanged:event('download')},bookmarks:{onCreated:event('bookmark')},
  idle:{queryState:async()=>idle,setDetectionInterval(){},onStateChanged:event('idle')},
  windows:{getLastFocused:async()=>({focused}),onFocusChanged:event('focus'),WINDOW_ID_NONE:-1},
  alarms:{clear:async()=>true,create:async()=>{},onAlarm:event('alarm')}
 };
 const config=async update=>{
  const old=local.config;local.config={...old,...update};
  handlers.changed({config:{oldValue:old,newValue:local.config}},'local');await flush();
 };
 const random=async()=>{handlers.alarm({name:'pigeon-flight'});await flush();await flush();};
 const open=async()=>{handlers.open();await flush();};
 const advance=async (late=0)=>{
  assert.equal(timers.size,1);
  const [id,task]=[...timers][0];timers.delete(id);now=task.due+late;task.fn();await flush();
 };
 await import('../background.js');
 handlers.install();await flush();
 assert.equal(local.config.maxDelay,undefined);
 await open();
 assert.equal(calls.length,1);assert.equal(session.lastSound,now);
 assert.equal(timers.size,0,'no artificial delay or social timer at independence zero');
 assert.equal(Object.keys(session.flock).length,1);
 await open();assert.equal(calls.length,1,'global cooldown');
 now+=200000;focused=false;await open();assert.equal(calls.length,1);
 focused=true;idle='idle';await open();assert.equal(calls.length,1);
 idle='active';busy=true;await open();assert.equal(calls.length,2);
 assert.equal(session.lastSound,1000000,'busy engine does not mutate flock memory');
 busy=false;
 await config({independence:100});
 await open();assert.equal(calls.length,2,'no interaction at independence 100');
 await random();
 assert.equal(calls.length,3);assert.equal(calls[2].kind,'coo');
 assert.equal(timers.size,1);
 const first=calls[2].config.birdId;
 const task=[...timers.values()][0];
 assert.ok(task.due-now>=4800&&task.due-now<=8000);
 await advance();
 assert.equal(calls.length,4);assert.notEqual(calls[3].config.birdId,first);
 assert.equal(timers.size,0,'replies never cause a chain');
 assert.equal(session.flock[first].lastPartner,calls[3].config.birdId);
 // A muted, disabled, or idle extension must not play an old reply later.
 now+=500000;await random();assert.equal(timers.size,1);
 await config({volume:0});assert.equal(timers.size,0);assert.equal(calls.at(-1),'stop');
 await config({volume:35});
 now+=500000;await random();assert.equal(timers.size,1);
 handlers.idle('idle');assert.equal(timers.size,0);
 now+=500000;await random();assert.equal(timers.size,1);
 const before=calls.length;await advance(5500);
 assert.equal(calls.length,before,'expired answer is dropped, not replayed after wake');
 now+=500000;await random();assert.equal(timers.size,1);
 await config({events:{random:false}});assert.equal(timers.size,0);
});
