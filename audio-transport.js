// The same audio engine runs in a Chrome offscreen document or directly in
// Firefox's event page. No content scripts, hidden tabs or external services.
export function createAudioTransport(api,localEngine){
  const offscreen=typeof api.offscreen?.createDocument==='function' &&
    typeof api.runtime.getContexts==='function';
  let creating;
  async function prepare(){
    if(!offscreen)return;
    if(creating)return creating;
    creating=(async()=>{
      const contexts=await api.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[api.runtime.getURL('audio.html')]});
      if(!contexts.length)await api.offscreen.createDocument({url:'audio.html',reasons:['AUDIO_PLAYBACK'],justification:'Play local bird sounds without a visible browser tab.'});
    })();
    try{await creating;}finally{creating=null;}
  }
  async function play(kind,config,sample){
    if(!offscreen)return localEngine.play(kind,config,sample);
    return api.runtime.sendMessage({target:'audio',kind,sample,config});
  }
  async function stop(){
    if(!offscreen){localEngine.stop();return;}
    // The document may already have shut down; there is then nothing to stop.
    try{await api.runtime.sendMessage({target:'audio',stop:true});}catch{}
  }
  async function environment(values){
    if(!offscreen){localEngine.environment?.(values);return;}
    // Updating the scene must never open or keep an audio document alive.
    try{
      const contexts=await api.runtime.getContexts({contextTypes:['OFFSCREEN_DOCUMENT'],documentUrls:[api.runtime.getURL('audio.html')]});
      if(contexts.length)await api.runtime.sendMessage({target:'audio',environment:values});
    }catch{}
  }
  return {prepare,play,stop,environment};
}
