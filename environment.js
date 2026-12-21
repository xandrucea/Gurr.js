// The environment is represented by three bounded time-based envelopes.
// No simulation timer: interpolate only when audio, browser events or the popup need a value.
import {FLOCK} from './flock.js';
import {delay} from './config.js';
const clamp=v=>Math.max(0,Math.min(1,v));
export const ENV_LABELS={foreground:'Beim Browser',background:'Im Hintergrund',idle:'In der Ferne',locked:'Ruhe'};
export function environmentMode(idle,focused){
 if(idle==='locked')return 'locked';
 if(idle!=='active')return 'idle';
 return focused?'foreground':'background';
}
export function targets(cfg,mode){
 if(mode==='foreground')return {volume:1,activity:1};
 if(mode==='locked'||!cfg.backgroundEnabled)return {volume:0,activity:0};
 return mode==='idle'?{volume:cfg.idleVolume/100,activity:cfg.idleActivity/100}:
  {volume:cfg.backgroundVolume/100,activity:cfg.backgroundActivity/100};
}
// Exact +/- five minutes around the selected background opportunity interval.
export function environmentDelay(cfg,mode,random=Math.random){
 return mode==='background'?cfg.backgroundInterval+(random()*10-5):delay(effectiveSettings(cfg,mode),random);
}
export function effectiveSettings(cfg,mode){
 const t=targets(cfg,mode);
 return {...cfg,volume:cfg.volume*t.volume,activity:cfg.activity*t.activity};
}
const timings={gustav:1.15,frieda:.85,hugo:1};
export function environmentView(state,id,now=Date.now()){
 const track=state?.tracks?.[id];
 if(!track)return {level:1,target:1,seconds:0};
 const fraction=track.duration<=0?1:clamp((now-track.at)/track.duration);
 return {level:track.from+(track.to-track.from)*fraction,target:track.to,
  seconds:Math.max(0,track.duration-Math.max(0,now-track.at))/1000};
}
export function transitionEnvironment(previous,cfg,mode,now=Date.now()){
 const t=targets(cfg,mode);
 const signature=[mode,t.volume,t.activity,cfg.departureSeconds,cfg.arrivalSeconds,cfg.backgroundInterval].join(':');
 if(previous?.signature===signature)return previous;
 // Timing/intensity changes that do not alter the acoustic target should not restart a fade.
 const acousticKey=[mode,t.volume,cfg.departureSeconds,cfg.arrivalSeconds].join(':');
 if(previous?.acousticKey===acousticKey)return {...previous,signature};
 const tracks={};
 for(const bird of FLOCK){
  const from=previous?environmentView(previous,bird.id,now).level:t.volume;
  const seconds=t.volume>=from?cfg.arrivalSeconds:cfg.departureSeconds;
  const duration=mode==='locked'||(!cfg.backgroundEnabled&&mode!=='foreground')||!previous||from===t.volume?0:seconds*1000*timings[bird.id];
  tracks[bird.id]={from,to:t.volume,at:now,duration};
 }
 return {mode,signature,acousticKey,tracks};
}
export function environmentAudio(state,now=Date.now()){
 return Object.fromEntries(FLOCK.map(b=>[b.id,environmentView(state,b.id,now)]));
}
export function environmentLocation(state,id,now=Date.now()){
 const v=environmentView(state,id,now);
 if(state?.mode==='locked')return 'Ruhe';
 if(v.seconds>0&&Math.abs(v.level-v.target)>.01)return v.level>v.target?'entfernt sich':'nähert sich';
 return ENV_LABELS[state?.mode||'foreground'];
}
