import {api} from './browser-api.js';
import {play,stop,environment} from './audio-engine.js';
api.runtime.onMessage.addListener((msg,sender,respond)=>{
  if(sender.id!==api.runtime.id||msg?.target!=='audio')return;
  if(msg.stop){stop();respond({ok:true});return;}
  if(msg.environment){environment(msg.environment);respond({ok:true});return;}
  if(!['coo','happy','flight','flap'].includes(msg.kind))return;
  play(msg.kind,msg.config,msg.sample).then(result=>respond(result),error=>respond({ok:false,error:String(error.message||error)}));
  return true;
});
