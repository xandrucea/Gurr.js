import {chooseBird,planEncounter,encounter,chooseReply} from './flock.js';
import {settings,active,ambient,eligible,delay,chooseSample} from './config.js';
import {api} from './browser-api.js';
import {createAudioTransport} from './audio-transport.js';
import * as localEngine from './audio-engine.js';
const transport=createAudioTransport(api,localEngine);
const ALARM='pigeon-flight';
let queue=Promise.resolve(),reply=null;
const getSettings=async()=>settings((await api.storage.local.get('config')).config);
async function schedule(cfg){
  await api.alarms.clear(ALARM);
  if(ambient(cfg))await api.alarms.create(ALARM,{delayInMinutes:delay(cfg)});
}
function enqueue(task){
  const next=queue.then(task);
  queue=next.catch(error=>console.warn('Gurr.js:',error));
  return next;
}
function cancelReply(){
  if(reply){clearTimeout(reply.timer);reply=null;}
}
async function inForeground(){
  return (await api.idle.queryState(60)==='active')&&(await api.windows.getLastFocused())?.focused===true;
}
function allowed(cfg,name){
  return active(cfg)&&(name==='random'||name==='reply'?ambient(cfg):cfg.events[name]&&cfg.independence<100);
}
async function play(kind,cfg,automaticEvent=null,bird=null,plan=null,partner=null){
  const state=await api.storage.session.get(['recentSounds','lastSound','flock']);
  const recent=state.recentSounds||[];
  const sample=chooseSample(recent);
  await transport.prepare();
  if(automaticEvent){
    cfg=await getSettings();
    if(!allowed(cfg,automaticEvent)||!await inForeground())return false;
  }
  const response=await transport.play(kind,bird?{...cfg,birdId:bird.id,birdVoice:plan.voice}:cfg,sample);
  if(response?.busy)return false;
  if(!response?.ok)throw new Error(response?.error||'Audio document unavailable');
  cancelReply();
  const now=Date.now();
  const durationMs=Number.isFinite(response.durationMs)?Math.max(0,Math.min(response.durationMs,60000)):6000;
  const update={lastSound:now,recentSounds:kind==='flap'||plan?.voice.wings?recent:[...recent,sample].slice(-5)};
  if(bird)update.flock=encounter(state.flock||{},bird,plan,now,durationMs,partner);
  await api.storage.session.set(update);
  if(bird&&kind==='coo'&&automaticEvent!=='reply'){
    const chosen=chooseReply(update.flock,bird,cfg,now+durationMs);
    if(chosen)scheduleReply(chosen,bird,now,durationMs);
  }
  return true;
}
function scheduleReply(bird,caller,lastSound,durationMs){
  // Optional social answer, not a delayed browser reaction. No chains or catch-up.
  const pause=1800+Math.random()*3200;
  const task={timer:null,due:lastSound+durationMs+pause};
  reply=task;
  task.timer=setTimeout(()=>{
    enqueue(async()=>{
      if(reply!==task)return;
      reply=null;
      if(Date.now()>task.due+5000)return;
      const cfg=await getSettings();
      if(!ambient(cfg)||!await inForeground())return;
      const state=await api.storage.session.get(['lastSound','flock']);
      if(state.lastSound!==lastSound)return;
      const flock=state.flock||{},now=Date.now();
      if(now<Math.max(flock[bird.id]?.restUntil||0,flock[bird.id]?.until||0))return;
      const plan=planEncounter(flock,bird,'reply',now);
      await play('coo',cfg,'reply',bird,plan,caller.id);
    }).catch(()=>{});
  },Math.max(0,task.due-Date.now()));
}
function event(name){
  return enqueue(async()=>{
    const cfg=await getSettings();
    if(!allowed(cfg,name)||!await inForeground())return;
    const state=await api.storage.session.get(['lastSound','flock']);
    const now=Date.now();
    if(!eligible(cfg,name,state.lastSound||0,now))return;
    const flock=state.flock||{};
    const bird=chooseBird(flock,now,Math.random,name);
    if(!bird)return;
    const plan=planEncounter(flock,bird,name,now);
    // Browser impulses play immediately if eligible. No reaction timer.
    await play(plan.kind,cfg,name,bird,plan);
  });
}
function safeEvent(name){event(name).catch(()=>{});}
api.runtime.onInstalled.addListener(()=>{enqueue(async()=>{
  const cfg=await getSettings();
  await api.storage.local.set({config:cfg});
  await schedule(cfg);
}).catch(()=>{});});
api.runtime.onStartup.addListener(()=>{enqueue(async()=>schedule(await getSettings())).catch(()=>{});});
api.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local'||!changes.config)return;
  const old=settings(changes.config.oldValue),cfg=settings(changes.config.newValue);
  if(old.enabled!==cfg.enabled||old.activity!==cfg.activity||old.independence!==cfg.independence||old.events.random!==cfg.events.random||(old.volume===0)!==(cfg.volume===0))
    enqueue(async()=>schedule(await getSettings())).catch(()=>{});
  if(!ambient(cfg))cancelReply();
  if(!cfg.enabled||!cfg.volume)transport.stop().catch(()=>{});
});
api.alarms.onAlarm.addListener(alarm=>{
  if(alarm.name!==ALARM)return;
  event('random').finally(()=>enqueue(async()=>schedule(await getSettings()))).catch(()=>{});
});
api.tabs.onCreated.addListener(()=>safeEvent('open'));
api.tabs.onRemoved.addListener((_id,info)=>{if(!info.isWindowClosing)safeEvent('close');});
api.tabs.onActivated.addListener(()=>safeEvent('switch'));
api.downloads.onChanged.addListener(delta=>{if(delta.state?.current==='complete')safeEvent('download');});
api.bookmarks.onCreated.addListener((_id,node)=>{if(node.url)safeEvent('bookmark');});
api.idle.setDetectionInterval(60);
api.idle.onStateChanged.addListener(state=>{if(state==='active')safeEvent('return');else cancelReply();});
api.windows.onFocusChanged?.addListener(id=>{if(id===api.windows.WINDOW_ID_NONE)cancelReply();});
api.runtime.onMessage.addListener((msg,sender,respond)=>{
  if(sender.id!==api.runtime.id||msg?.target!=='worker')return;
  if(msg.type==='preview'&&['coo','happy','flight','flap'].includes(msg.kind)){
    enqueue(async()=>{
      cancelReply();
      const cfg=await getSettings();
      if(!cfg.volume)throw new Error('Lautstärke ist auf 0 % eingestellt.');
      return play(msg.kind,cfg);
    }).then(played=>respond({ok:true,busy:!played}),error=>respond({ok:false,error:String(error.message||error)}));
    return true;
  }
});
