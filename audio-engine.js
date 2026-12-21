import {FLOCK} from './flock.js';
import {settings,SAMPLES} from './config.js';
import {api} from './browser-api.js';
let ctx, playing=new Set(), generation=0, loading=false;
const buffers=new Map(), spatial=new Map();
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const bounded=(value,min,max,fallback)=>Number.isFinite(value)?clamp(value,min,max):fallback;
async function buffer(name){
  if(!buffers.has(name)){
    const response=await fetch(api.runtime.getURL('sounds/'+name+'.ogg'));
    if(!response.ok)throw new Error('Sound fehlt: '+name);
    buffers.set(name,await ctx.decodeAudioData(await response.arrayBuffer()));
    if(buffers.size>6)buffers.delete(buffers.keys().next().value);
  }
  return buffers.get(name);
}
export function stop(){
  generation++;
  for(const node of playing){try{node.stop();}catch{}}
  playing.clear();
  for(const nodes of spatial.values()){nodes.gain.disconnect();nodes.filter.disconnect();}
  spatial.clear();
}
// An independent gain/filter pair preserves the original per-clip fades and Doppler.
function applyEnvironment(nodes,value,t){
  const from=bounded(value?.level,0,1,1),to=bounded(value?.target,0,1,from);
  const seconds=bounded(value?.seconds,0,150,0);
  for(const [param,convert] of [[nodes.gain.gain,x=>x],[nodes.filter.frequency,x=>3600+14400*x]]){
    param.cancelScheduledValues(t);
    param.setValueAtTime(convert(seconds?from:to),t);
    if(seconds)param.linearRampToValueAtTime(convert(to),t+seconds);
  }
}
export function environment(values){
  if(!ctx)return;
  for(const nodes of spatial.values()){
    const value=values[nodes.id];
    if(value)applyEnvironment(nodes,value,ctx.currentTime);
  }
}
function voice(sample,cfg,{flight=false,dir=1,rate=1,level=1,start=0,position=null,movement=null,birdId=null,birdEnvironment=null}={}){
  const src=ctx.createBufferSource(), gain=ctx.createGain(), pan=ctx.createStereoPanner(), filter=ctx.createBiquadFilter();
  src.buffer=sample;
  const t=ctx.currentTime+.035+start;
  const duration=sample.duration/rate;
  const peak=cfg.volume/100*level*.65;
  src.playbackRate.setValueAtTime(rate,t);
  gain.gain.setValueAtTime(0,t);
  filter.type='lowpass';filter.frequency.value=18000;
  if(flight){
    const pitch=cfg.doppler?rand(.10,.19):0;
    // Stylized continuous approach/recession, intentionally more audible than a real pigeon.
    src.playbackRate.setValueAtTime(rate*(1+pitch),t);
    src.playbackRate.linearRampToValueAtTime(rate,t+duration*.48);
    src.playbackRate.linearRampToValueAtTime(rate*(1-pitch),t+duration);
    const side=cfg.stereo?dir*.92:0;
    pan.pan.setValueAtTime(cfg.stereo?-side:0,t);
    pan.pan.linearRampToValueAtTime(side,t+duration);
    gain.gain.linearRampToValueAtTime(peak*.08,t+duration*.18);
    gain.gain.linearRampToValueAtTime(peak,t+duration*.48);
    gain.gain.linearRampToValueAtTime(peak*.08,t+duration*.82);
    gain.gain.linearRampToValueAtTime(0,t+duration*.98);
    filter.frequency.setValueAtTime(950,t);
    filter.frequency.exponentialRampToValueAtTime(6000,t+duration*.45);
    filter.frequency.exponentialRampToValueAtTime(850,t+duration);
  }else{
    const startPan=cfg.stereo?(movement?.panFrom??position??(cfg.variation?rand(-.34,.34):0)):0;
    const endPan=cfg.stereo?(movement?.panTo??startPan):0;
    pan.pan.setValueAtTime(startPan,t);
    pan.pan.linearRampToValueAtTime(endPan,t+duration);
    const from=movement?.distanceFrom??0,to=movement?.distanceTo??from;
    const attenuation=d=>1-.52*d;
    const cutoff=d=>18000*Math.pow(.19,d);
    filter.frequency.setValueAtTime(cutoff(from),t);
    filter.frequency.exponentialRampToValueAtTime(cutoff(to),t+duration);
    const fadeIn=Math.min(.8,duration*.35), fadeOut=Math.min(1.2,duration*.45);
    gain.gain.linearRampToValueAtTime(peak*attenuation(from),t+fadeIn);
    gain.gain.linearRampToValueAtTime(peak*attenuation(to),t+duration-fadeOut);
    gain.gain.linearRampToValueAtTime(0,t+duration);
  }
  const path=src.connect(filter).connect(pan).connect(gain);
  if(birdId&&birdEnvironment){
    const envGain=ctx.createGain(),envFilter=ctx.createBiquadFilter();envFilter.type='lowpass';
    const nodes={id:birdId,gain:envGain,filter:envFilter};
    applyEnvironment(nodes,birdEnvironment,t);
    spatial.set(src,nodes);
    path.connect(envFilter).connect(envGain).connect(ctx.destination);
  }else path.connect(ctx.destination);
  playing.add(src);
  src.onended=()=>{
    playing.delete(src);
    const nodes=spatial.get(src);spatial.delete(src);
    nodes?.gain.disconnect();nodes?.filter.disconnect();
    src.disconnect();filter.disconnect();pan.disconnect();gain.disconnect();
  };
  src.start(t);
  const end=t+duration*1.1+.05;
  src.stop(end);
  return Math.ceil((end-ctx.currentTime)*1000);
}
export async function play(kind,raw,sample){
  if(playing.size||loading)return {ok:true,busy:true};
  const cfg=settings(raw);
  if(!cfg.volume)return {ok:true,busy:true};
  loading=true;
  const token=generation;
  try{
    if(!ctx)ctx=new AudioContext();
    await ctx.resume();
    if(ctx.state!=='running')throw new Error('AudioContext nicht aktiv');
    const choice=SAMPLES.includes(sample)?sample:'dove';
    const bird=FLOCK.find(b=>b.id===raw.birdId);
    const v=bird&&raw.birdVoice;
    const movement=v?{
      panFrom:bounded(v.panFrom,-1,1,bird.pan),panTo:bounded(v.panTo,-1,1,bird.pan),
      distanceFrom:bounded(v.distanceFrom,0,1,bird.distance),distanceTo:bounded(v.distanceTo,0,1,bird.distance)
    }:null;
    const base=(bird?.rate??1)*(cfg.variation?rand(.93,1.08)*bounded(v?.rateScale,.90,1.10,1):1);
    const level=(bird?.level??.9)*bounded(v?.levelScale,.75,1,1);
    const dir=v?.direction===-1?-1:v?.direction===1?1:Math.random()<.5?-1:1;
    const clip=await buffer(kind==='flap'||(kind==='flight'&&v?.wings)?'wings':choice);
    if(token!==generation)return {ok:true,busy:true};
    // A single voice per encounter, even during a flyby: never stack calls.
    const durationMs=voice(clip,cfg,{flight:kind==='flight'||kind==='flap',dir,rate:base,level,position:bird?.pan??null,movement,birdId:bird?.id,birdEnvironment:raw.birdEnvironment});
    return {ok:true,durationMs};
  }finally{loading=false;}
}
