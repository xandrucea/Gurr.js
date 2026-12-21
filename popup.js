import {FLOCK,birdStatus} from './flock.js';
import {api} from './browser-api.js';
import {EVENTS,settings,cooldown} from './config.js';
const $=id=>document.getElementById(id);
let cfg=settings((await api.storage.local.get('config')).config);
let saving=Promise.resolve();
const save=()=>{
  const snapshot=structuredClone(cfg);
  saving=saving.catch(()=>{}).then(()=>api.storage.local.set({config:snapshot}));
  saving.catch(error=>{$('status').textContent=String(error);});
  return saving;
};
for(const [key,[label]] of Object.entries(EVENTS)){
  const line=document.createElement('label');line.className='check';
  const input=document.createElement('input');input.type='checkbox';input.checked=cfg.events[key];input.id='event-'+key;
  input.addEventListener('change',()=>{cfg.events[key]=input.checked;save();});
  line.append(input,document.createTextNode(label));$('events').append(line);
}
function updateHint(){
  $('levelHint').textContent=cfg.activity===0?'Tauben ruhen': 'Mindestens '+Math.round(cooldown(cfg)/1000)+' s zwischen automatischen Geräuschen';
}
for(const key of ['volume','activity','independence','maxDelay']){
  const input=$(key),value=$(key+'Value');
  const update=()=>{value.textContent=cfg[key]+(key==='maxDelay'?' s':' %');updateHint();};
  input.value=cfg[key];update();
  input.addEventListener('input',()=>{cfg[key]=Number(input.value);update();save();});
}
for(const key of ['enabled','stereo','doppler','variation']){
  $(key).checked=cfg[key];$(key).addEventListener('change',()=>{cfg[key]=$(key).checked;save();});
}
const buttons=[...document.querySelectorAll('[data-sound]')];
for(const button of buttons)button.addEventListener('click',async()=>{
  buttons.forEach(b=>b.disabled=true);$('status').textContent='Taube wird gerufen …';
  try{
    await saving;
    const result=await api.runtime.sendMessage({target:'worker',type:'preview',kind:button.dataset.sound});
    if(!result?.ok)throw new Error(result?.error||'Keine Antwort vom Audiomodul');
    $('status').textContent=result.busy?'Eine Taube ist gerade zu hören.':'Taube in Aktion!';
  }catch(error){$('status').textContent=error.message;}finally{buttons.forEach(b=>b.disabled=false);}
});

async function showFlock(){const {flock={}}=await api.storage.session.get('flock');const el=$('flock');el.replaceChildren();for(const b of FLOCK){const row=document.createElement('div');row.className='between';const name=document.createElement('span');name.textContent=b.name+' · '+b.trait;const status=document.createElement('span');status.textContent=birdStatus(b,flock);row.append(name,status);el.append(row);}}
showFlock().catch(console.warn);const flockTimer=setInterval(()=>showFlock().catch(console.warn),2000);window.addEventListener('pagehide',()=>clearInterval(flockTimer));
