export const EVENTS = {
  open: ['Neuer Tab', 'coo'],
  close: ['Tab schließen', 'flight'],
  switch: ['Tab wechseln', 'flight'],
  download: ['Download abgeschlossen', 'happy'],
  bookmark: ['Lesezeichen hinzufügen', 'happy'],
  return: ['Rückkehr nach Inaktivität', 'coo'],
  random: ['Zufällige Vorbeiflüge', 'flight']
};
export const LEVELS = {
  low: {label:'Einzelne Taube', chance:.18, cooldown:35000, interval:[12,25]},
  normal: {label:'Stadtpark', chance:.40, cooldown:14000, interval:[4,10]},
  high: {label:'Bahnhofsvorplatz', chance:.72, cooldown:6000, interval:[1.5,4]},
  chaos: {label:'Taubenapokalypse', chance:1, cooldown:2500, interval:[.5,1.5]}
};
export const DEFAULTS = {
  enabled:true, volume:35, level:'normal', stereo:true, doppler:true, variation:true,
  events:{open:true,close:true,switch:true,download:true,bookmark:true,return:true,random:true}
};
export function settings(raw={}){
  const cfg={...DEFAULTS,...raw,events:{...DEFAULTS.events,...raw.events}};
  const volume=Number(cfg.volume);
  cfg.volume=Number.isFinite(volume)?Math.max(0,Math.min(100,volume)):35;
  if(!Object.hasOwn(LEVELS,cfg.level)) cfg.level='normal';
  return cfg;
}
export function delay(cfg,random=Math.random){
  const [min,max]=LEVELS[cfg.level].interval;
  return min+(max-min)*random();
}
export function eligible(cfg,event,last,now=Date.now(),random=Math.random){
  return cfg.enabled && cfg.volume>0 && cfg.events[event]===true &&
    now-last>=LEVELS[cfg.level].cooldown &&
    (event==='random'||random()<LEVELS[cfg.level].chance);
}
