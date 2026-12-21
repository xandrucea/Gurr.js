export const EVENTS = {
  open:['Neuer Tab',.30], close:['Tab schließen',.25], switch:['Tab wechseln',.15],
  download:['Download abgeschlossen',.40], bookmark:['Lesezeichen hinzufügen',.40],
  return:['Rückkehr nach Inaktivität',.30], random:['Eigenständige Tauben',1]
};
export const SAMPLES=['dove','dove2','wood',...Array.from({length:36},(_,i)=>'pigeon-'+String(i+1).padStart(2,'0'))];
const LEGACY={low:15,normal:35,high:70,chaos:100};
export const DEFAULTS={
  enabled:true,volume:35,activity:35,independence:70,maxDelay:4,stereo:true,doppler:true,variation:true,
  events:{open:true,close:true,switch:true,download:true,bookmark:true,return:true,random:true}
};
function clamp(v,min,max,fallback){const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;}
export function settings(raw={}){
  const cfg={...DEFAULTS,...raw,events:{...DEFAULTS.events,...raw.events}};
  cfg.volume=clamp(cfg.volume,0,100,35);
  cfg.activity=clamp(raw.activity??LEGACY[raw.level]??35,0,100,35);
  cfg.independence=clamp(cfg.independence,0,100,70);
  cfg.maxDelay=clamp(cfg.maxDelay,0,10,4);
  delete cfg.level;
  return cfg;
}
export const active=cfg=>cfg.enabled&&cfg.volume>0&&cfg.activity>0;
export const ambient=cfg=>active(cfg)&&cfg.events.random&&cfg.independence>0;
export const cooldown=cfg=>Math.round(25000-220*cfg.activity);
export function chance(cfg,name){
  return Math.min(1,(EVENTS[name]?.[1]||0)*(cfg.activity/35)*(1-cfg.independence/100));
}
export function delay(cfg,random=Math.random){
  const a=cfg.activity/100,i=cfg.independence/100;
  const min=Math.max(.5, (.5+7*(1-a)**2)/Math.max(.15,i));
  return min*(1+1.4*random());
}
export function eligible(cfg,name,last,now=Date.now(),random=Math.random){
  return active(cfg)&&cfg.events[name]===true&&now-last>=cooldown(cfg)&&
    (name==='random'?ambient(cfg):random()<chance(cfg,name));
}
export function reactionDelay(cfg,random=Math.random){
  const max=cfg.maxDelay*1000,min=Math.min(500,max);
  return min+(max-min)*random();
}
export function chooseKind(random=Math.random){return random()<.24?'flight':'coo';}
export function chooseSample(recent=[],random=Math.random){
  const allowed=SAMPLES.filter(s=>!recent.slice(-5).includes(s));
  return allowed[Math.min(allowed.length-1,Math.floor(random()*allowed.length))];
}
