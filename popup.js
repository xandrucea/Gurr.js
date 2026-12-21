import {FLOCK,birdStatus,birdView,birdLocation} from './flock.js';
import {environmentLocation,ENV_LABELS} from './environment.js';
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
  $('levelHint').textContent=cfg.activity===0?'Tauben ruhen': 'Mindestens '+Math.round(cooldown(cfg)/1000)+' s zwischen unabhängigen Rufen (Taubenantworten ausgenommen)';
}
for(const key of ['volume','activity','independence']){
  const input=$(key),value=$(key+'Value');
  const update=()=>{value.textContent=cfg[key]+' %';updateHint();};
  input.value=cfg[key];update();
  input.addEventListener('input',()=>{cfg[key]=Number(input.value);update();save();});
}
for(const key of ['enabled','stereo','doppler','variation']){
  $(key).checked=cfg[key];$(key).addEventListener('change',()=>{cfg[key]=$(key).checked;save();});
}
const environmentFields=[
 ['backgroundVolume','Hintergrundlautstärke',0,100,1,' %'],
 ['backgroundActivity','Hintergrundaktivität',0,100,1,' %'],
 ['backgroundInterval','Hintergrundintervall',6,60,1,' min'],
 ['departureSeconds','Entfernen',0,120,1,' s'],
 ['arrivalSeconds','Annähern',0,120,1,' s'],
 ['idleVolume','Lautstärke bei Inaktivität',0,100,1,' %'],
 ['idleActivity','Aktivität bei Inaktivität',0,100,1,' %']
];
for(const [key,label,min,max,step,unit] of environmentFields){
  const line=document.createElement('div');line.className='between';
  const l=document.createElement('label');l.htmlFor=key;l.textContent=label;
  const output=document.createElement('output');output.htmlFor=key;
  const input=document.createElement('input');Object.assign(input,{id:key,type:'range',min,max,step,value:cfg[key]});
  const update=()=>{output.textContent=cfg[key]+unit;input.disabled=!cfg.backgroundEnabled;};
  line.append(l,output);$('environmentControls').append(line,input);
  input.addEventListener('input',()=>{cfg[key]=Number(input.value);update();save();});update();
}
$('backgroundEnabled').checked=cfg.backgroundEnabled;
$('backgroundEnabled').addEventListener('change',()=>{
  cfg.backgroundEnabled=$('backgroundEnabled').checked;
  for(const [key] of environmentFields)$(key).disabled=!cfg.backgroundEnabled;
  save();
});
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

async function showFlock(){
  const {flock={},environment}=await api.storage.session.get(['flock','environment']);
  $('environmentHint').textContent=ENV_LABELS[environment?.mode||'foreground'];
  const el=$('flock'),now=Date.now();
  el.replaceChildren();
  for(const b of FLOCK){
    const row=document.createElement('div');row.className='bird';
    const title=document.createElement('div');title.className='between';
    const name=document.createElement('strong');name.textContent=b.name+' · '+b.trait;
    const status=document.createElement('span');status.textContent=birdStatus(b,flock,now);
    title.append(name,status);
    const details=document.createElement('p');details.className='hint';
    const v=birdView(b,flock,now);
    details.textContent=v.mood+' · '+birdLocation(b,flock,now)+' · '+environmentLocation(environment,b.id,now);
    const partner=FLOCK.find(other=>other.id===v.lastPartner);
    if(partner)details.textContent+=' · zuletzt mit '+partner.name;
    row.append(title,details);el.append(row);
  }
}
showFlock().catch(console.warn);
const flockTimer=setInterval(()=>showFlock().catch(console.warn),2000);
window.addEventListener('pagehide',()=>clearInterval(flockTimer));
