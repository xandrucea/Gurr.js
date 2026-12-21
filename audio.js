import {settings,SAMPLES} from './config.js';
let ctx, playing=new Set(), generation=0, loading=false;
const buffers=new Map();
const rand=(a,b)=>a+Math.random()*(b-a);
async function buffer(name){
  if(!buffers.has(name)){
    const response=await fetch(chrome.runtime.getURL('sounds/'+name+'.ogg'));
    if(!response.ok)throw new Error('Sound fehlt: '+name);
    buffers.set(name,await ctx.decodeAudioData(await response.arrayBuffer()));
    if(buffers.size>6)buffers.delete(buffers.keys().next().value);
  }
  return buffers.get(name);
}
function stop(){
  generation++;
  for(const node of playing){try{node.stop();}catch{}}
  playing.clear();
}
function voice(sample,cfg,{flight=false,dir=1,rate=1,level=1,start=0}={}){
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
    pan.pan.setValueAtTime(-side,t);
    pan.pan.linearRampToValueAtTime(side,t+duration);
    gain.gain.linearRampToValueAtTime(peak*.08,t+duration*.18);
    gain.gain.linearRampToValueAtTime(peak,t+duration*.48);
    gain.gain.linearRampToValueAtTime(peak*.08,t+duration*.82);
    gain.gain.linearRampToValueAtTime(0,t+duration*.98);
    filter.frequency.setValueAtTime(950,t);
    filter.frequency.exponentialRampToValueAtTime(6000,t+duration*.45);
    filter.frequency.exponentialRampToValueAtTime(850,t+duration);
  }else{
    pan.pan.value=cfg.stereo&&cfg.variation?rand(-.34,.34):0;
    const fadeIn=Math.min(.8,duration*.35), fadeOut=Math.min(1.2,duration*.45);
    gain.gain.linearRampToValueAtTime(peak,t+fadeIn);
    gain.gain.setValueAtTime(peak,t+duration-fadeOut);
    gain.gain.linearRampToValueAtTime(0,t+duration);
  }
  src.connect(filter).connect(pan).connect(gain).connect(ctx.destination);
  playing.add(src);
  src.onended=()=>{playing.delete(src);src.disconnect();filter.disconnect();pan.disconnect();gain.disconnect();};
  src.start(t);
  src.stop(t+duration*1.1+.05);
}
async function play(kind,raw,sample){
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
    const base=cfg.variation?rand(.93,1.08):1;
    const dir=Math.random()<.5?-1:1;
    const clip=await buffer(kind==='flap'?'wings':choice);
    if(token!==generation)return {ok:true,busy:true};
    // A single voice per encounter, even during a flyby: never stack calls.
    voice(clip,cfg,{flight:kind==='flight'||kind==='flap',dir,rate:base,level:.9});
    return {ok:true};
  }finally{loading=false;}
}
chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
  if(sender.id!==chrome.runtime.id||msg?.target!=='audio')return;
  if(msg.stop){stop();respond({ok:true});return;}
  if(!['coo','happy','flight','flap'].includes(msg.kind))return;
  play(msg.kind,msg.config,msg.sample).then(result=>respond(result),error=>respond({ok:false,error:String(error.message||error)}));
  return true;
});
