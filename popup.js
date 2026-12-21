import {EVENTS,LEVELS,settings} from './config.js';
const $=id=>document.getElementById(id);
let cfg=settings((await chrome.storage.local.get('config')).config);
let saving=Promise.resolve();
const save=()=>{
  const snapshot=structuredClone(cfg);
  saving=saving.catch(()=>{}).then(()=>chrome.storage.local.set({config:snapshot}));
  saving.catch(error=>{$('status').textContent=String(error);});
  return saving;
};
for(const [key,[label]] of Object.entries(EVENTS)){
  const line=document.createElement('label');line.className='check';
  const input=document.createElement('input');input.type='checkbox';input.checked=cfg.events[key];input.id='event-'+key;
  input.addEventListener('change',()=>{cfg.events[key]=input.checked;save();});
  line.append(input,document.createTextNode(label));$('events').append(line);
}
for(const [value,{label}] of Object.entries(LEVELS))$('level').add(new Option(label,value));
function updateLevel(){
  const p=LEVELS[cfg.level];$('levelHint').textContent=Math.round(p.chance*100)+' % der Interaktionen · mindestens '+p.cooldown/1000+' s Abstand';
}
$('level').value=cfg.level;updateLevel();
$('level').addEventListener('change',()=>{cfg.level=$('level').value;updateLevel();save();});
$('volume').value=cfg.volume;$('volumeValue').textContent=cfg.volume+' %';
$('volume').addEventListener('input',()=>{cfg.volume=Number($('volume').value);$('volumeValue').textContent=cfg.volume+' %';save();});
for(const key of ['enabled','stereo','doppler','variation']){
  $(key).checked=cfg[key];$(key).addEventListener('change',()=>{cfg[key]=$(key).checked;save();});
}
const buttons=[...document.querySelectorAll('[data-sound]')];
for(const button of buttons)button.addEventListener('click',async()=>{
  buttons.forEach(b=>b.disabled=true);$('status').textContent='Taube wird gerufen …';
  try{
    await saving;
    const result=await chrome.runtime.sendMessage({target:'worker',type:'preview',kind:button.dataset.sound});
    if(!result?.ok)throw new Error(result?.error||'Keine Antwort vom Audiomodul');
    $('status').textContent='Taube in Aktion!';
  }catch(error){$('status').textContent=error.message;}finally{buttons.forEach(b=>b.disabled=false);}
});
