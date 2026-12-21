import {chooseBird,birdKind,encounter} from './flock.js';
import {EVENTS,settings,active,ambient,eligible,delay,reactionDelay,chooseKind,chooseSample,cooldown} from './config.js';
import {api} from './browser-api.js';
import {createAudioTransport} from './audio-transport.js';
import * as localEngine from './audio-engine.js';
const transport=createAudioTransport(api,localEngine);
const ALARM='pigeon-flight';
let queue=Promise.resolve(),pending=null;
const getSettings=async()=>settings((await api.storage.local.get('config')).config);
async function schedule(cfg){
  await api.alarms.clear(ALARM);
  if(ambient(cfg))await api.alarms.create(ALARM,{delayInMinutes:delay(cfg)});
}
async function play(kind,cfg,automaticEvent=null,bird=null){
  const state=await api.storage.session.get(['recentSounds','lastSound']);
  const recent=state.recentSounds||[];
  const sample=chooseSample(recent);
  await transport.prepare();
  if(automaticEvent){
    cfg=await getSettings();
    if(!active(cfg)||!cfg.events[automaticEvent]||(automaticEvent==='random'?!ambient(cfg):cfg.independence===100)||!await inForeground())return false;
  }
  const response=await transport.play(kind,bird?{...cfg,birdId:bird.id}:cfg,sample);
  if(response?.busy)return false;
  if(!response?.ok)throw new Error(response?.error||'Audio document unavailable');
  await api.storage.session.set({lastSound:Date.now(),recentSounds:kind==='flap'?recent:[...recent,sample].slice(-5)});
  if(bird){const {flock={}}=await api.storage.session.get('flock');await api.storage.session.set({flock:encounter(flock,bird,kind)});}
  return true;
}
function enqueue(task){
  const next=queue.then(task);
  queue=next.catch(error=>console.warn('Gurr.js:',error));
  return next;
}
function cancelPending(){
  if(pending){clearTimeout(pending.timer);pending=null;}
}
async function inForeground(){
  return (await api.idle.queryState(60)==='active')&&(await api.windows.getLastFocused())?.focused===true;
}
async function dispatch(name){
  const cfg=await getSettings();
  if(!active(cfg)||!cfg.events[name]||(name==='random'?!ambient(cfg):cfg.independence===100)||!await inForeground())return;
  const last=(await api.storage.session.get('lastSound')).lastSound||0;
  if(Date.now()-last<cooldown(cfg))return;
  const {flock={}}=await api.storage.session.get('flock');
  const bird=chooseBird(flock);
  if(bird)await play(birdKind(bird),cfg,name,bird);
}
function event(name){
  return enqueue(async()=>{
    const cfg=await getSettings();
    if(pending||!await inForeground())return;
    const last=(await api.storage.session.get('lastSound')).lastSound||0;
    if(!eligible(cfg,name,last))return;
    if(name==='random'){await dispatch(name);return;}
    const task={name,timer:null};
    pending=task;
    task.timer=setTimeout(()=>{
      enqueue(async()=>{
        if(pending!==task)return;
        pending=null;
        await dispatch(name);
      }).catch(()=>{});
    },reactionDelay(cfg));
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
    enqueue(()=>schedule(cfg)).catch(()=>{});
  if(!active(cfg)||cfg.independence===100||(pending&&!cfg.events[pending.name]))cancelPending();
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
api.idle.onStateChanged.addListener(state=>{if(state==='active')safeEvent('return');else cancelPending();});
api.runtime.onMessage.addListener((msg,sender,respond)=>{
  if(sender.id!==api.runtime.id||msg?.target!=='worker')return;
  if(msg.type==='preview'&&['coo','happy','flight','flap'].includes(msg.kind)){
    enqueue(async()=>{
      cancelPending();
      const cfg=await getSettings();
      if(!cfg.volume)throw new Error('Lautstärke ist auf 0 % eingestellt.');
      return play(msg.kind,cfg);
    }).then(played=>respond({ok:true,busy:!played}),error=>respond({ok:false,error:String(error.message||error)}));
    return true;
  }
});
