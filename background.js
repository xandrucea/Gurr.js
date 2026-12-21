import {DEFAULTS, EVENTS, settings, eligible, delay} from './config.js';
const ALARM='pigeon-flight';
let creating, queue=Promise.resolve();
const getSettings=async()=>settings((await chrome.storage.local.get('config')).config);
async function schedule(cfg){
  await chrome.alarms.clear(ALARM);
  if(cfg.enabled && cfg.volume>0 && cfg.events.random)
    await chrome.alarms.create(ALARM,{delayInMinutes:delay(cfg)});
}
async function ensureAudio(){
  if(creating) return creating;
  creating=(async()=>{
    const contexts=await chrome.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[chrome.runtime.getURL('audio.html')]});
    if(!contexts.length) await chrome.offscreen.createDocument({url:'audio.html',reasons:['AUDIO_PLAYBACK'],justification:'Play local bird sounds without a visible browser tab.'});
  })();
  try{await creating;}finally{creating=null;}
}
async function play(kind,cfg){
  await ensureAudio();
  const response=await chrome.runtime.sendMessage({target:'audio',kind,config:cfg});
  if(!response?.ok) throw new Error(response?.error||'Audio document unavailable');
}
function enqueue(task){
  const next=queue.then(task);
  queue=next.catch(error=>console.warn('Gurr.js:',error));
  return next;
}
function event(name){
  return enqueue(async()=>{
    const cfg=await getSettings();
    if(name!=='return' && await chrome.idle.queryState(60)!=='active') return;
    if(name==='random'){
      const win=await chrome.windows.getLastFocused();
      if(!win?.focused) return;
    }
    const last=(await chrome.storage.session.get('lastSound')).lastSound||0;
    if(!eligible(cfg,name,last)) return;
    await play(EVENTS[name][1],cfg);
    await chrome.storage.session.set({lastSound:Date.now()});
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
  if(area==='local'&&changes.config){
    const old=settings(changes.config.oldValue),cfg=settings(changes.config.newValue);
    if(old.enabled!==cfg.enabled||old.level!==cfg.level||old.events.random!==cfg.events.random||(old.volume===0)!==(cfg.volume===0))
      enqueue(()=>schedule(cfg)).catch(()=>{});
    if(!cfg.enabled||cfg.volume===0) chrome.runtime.sendMessage({target:'audio',stop:true}).catch(()=>{});
  }
});
chrome.alarms.onAlarm.addListener(alarm=>{
  if(alarm.name!==ALARM) return;
  event('random').finally(()=>enqueue(async()=>schedule(await getSettings()))).catch(()=>{});
});
chrome.tabs.onCreated.addListener(()=>safeEvent('open'));
chrome.tabs.onRemoved.addListener((_id,info)=>{if(!info.isWindowClosing)safeEvent('close');});
chrome.tabs.onActivated.addListener(()=>safeEvent('switch'));
chrome.downloads.onChanged.addListener(delta=>{if(delta.state?.current==='complete')safeEvent('download');});
chrome.bookmarks.onCreated.addListener((_id,node)=>{if(node.url)safeEvent('bookmark');});
chrome.idle.setDetectionInterval(60);
chrome.idle.onStateChanged.addListener(state=>{if(state==='active')safeEvent('return');});
chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
  if(sender.id!==chrome.runtime.id||msg?.target!=='worker')return;
  if(msg.type==='preview'&&['coo','happy','flight','flap'].includes(msg.kind)){
    enqueue(async()=>{
      const cfg=await getSettings();
      if(!cfg.volume)throw new Error('Lautstärke ist auf 0 % eingestellt.');
      await play(msg.kind,cfg);
      await chrome.storage.session.set({lastSound:Date.now()});
    }).then(()=>respond({ok:true}),error=>respond({ok:false,error:String(error.message||error)}));
    return true;
  }
});
