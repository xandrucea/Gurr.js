import {EVENTS,settings,active,ambient,eligible,delay,reactionDelay,chooseKind,chooseSample,cooldown} from './config.js';
const ALARM='pigeon-flight';
let creating, queue=Promise.resolve(),pending=null;
const getSettings=async()=>settings((await chrome.storage.local.get('config')).config);
async function schedule(cfg){
  await chrome.alarms.clear(ALARM);
  if(ambient(cfg))await chrome.alarms.create(ALARM,{delayInMinutes:delay(cfg)});
}
async function ensureAudio(){
  if(creating)return creating;
  creating=(async()=>{
    const contexts=await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[chrome.runtime.getURL('audio.html')]});
    if(!contexts.length)await chrome.offscreen.createDocument({url:'audio.html',reasons:['AUDIO_PLAYBACK'],justification:'Play local bird sounds without a visible browser tab.'});
  })();
  try{await creating;}finally{creating=null;}
}
async function play(kind,cfg,automaticEvent=null){
  const state=await chrome.storage.session.get(['recentSounds','lastSound']);
  const recent=state.recentSounds||[];
  const sample=chooseSample(recent);
  await ensureAudio();
  if(automaticEvent){
    cfg=await getSettings();
    if(!active(cfg)||!cfg.events[automaticEvent]||(automaticEvent==='random'?!ambient(cfg):cfg.independence===100)||!await inForeground())return false;
  }
  const response=await chrome.runtime.sendMessage({target:'audio',kind,sample,config:cfg});
  if(response?.busy)return false;
  if(!response?.ok)throw new Error(response?.error||'Audio document unavailable');
  await chrome.storage.session.set({lastSound:Date.now(),recentSounds:kind==='flap'?recent:[...recent,sample].slice(-5)});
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
  return (await chrome.idle.queryState(60)==='active')&&(await chrome.windows.getLastFocused())?.focused===true;
}
async function dispatch(name){
  const cfg=await getSettings();
  if(!active(cfg)||!cfg.events[name]||(name==='random'?!ambient(cfg):cfg.independence===100)||!await inForeground())return;
  const last=(await chrome.storage.session.get('lastSound')).lastSound||0;
  if(Date.now()-last<cooldown(cfg))return;
  await play(chooseKind(),cfg,name);
}
function event(name){
  return enqueue(async()=>{
    const cfg=await getSettings();
    if(pending||!await inForeground())return;
    const last=(await chrome.storage.session.get('lastSound')).lastSound||0;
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
chrome.runtime.onInstalled.addListener(()=>{enqueue(async()=>{
  const cfg=await getSettings();
  await chrome.storage.local.set({config:cfg});
  await schedule(cfg);
}).catch(()=>{});});
chrome.runtime.onStartup.addListener(()=>{enqueue(async()=>schedule(await getSettings())).catch(()=>{});});
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local'||!changes.config)return;
  const old=settings(changes.config.oldValue),cfg=settings(changes.config.newValue);
  if(old.enabled!==cfg.enabled||old.activity!==cfg.activity||old.independence!==cfg.independence||old.events.random!==cfg.events.random||(old.volume===0)!==(cfg.volume===0))
    enqueue(()=>schedule(cfg)).catch(()=>{});
  if(!active(cfg)||cfg.independence===100||(pending&&!cfg.events[pending.name]))cancelPending();
  if(!cfg.enabled||!cfg.volume)chrome.runtime.sendMessage({target:'audio',stop:true}).catch(()=>{});
});
chrome.alarms.onAlarm.addListener(alarm=>{
  if(alarm.name!==ALARM)return;
  event('random').finally(()=>enqueue(async()=>schedule(await getSettings()))).catch(()=>{});
});
chrome.tabs.onCreated.addListener(()=>safeEvent('open'));
chrome.tabs.onRemoved.addListener((_id,info)=>{if(!info.isWindowClosing)safeEvent('close');});
chrome.tabs.onActivated.addListener(()=>safeEvent('switch'));
chrome.downloads.onChanged.addListener(delta=>{if(delta.state?.current==='complete')safeEvent('download');});
chrome.bookmarks.onCreated.addListener((_id,node)=>{if(node.url)safeEvent('bookmark');});
chrome.idle.setDetectionInterval(60);
chrome.idle.onStateChanged.addListener(state=>{if(state==='active')safeEvent('return');else cancelPending();});
chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
  if(sender.id!==chrome.runtime.id||msg?.target!=='worker')return;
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
