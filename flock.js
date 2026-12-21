// Small, event-driven flock. All memory is bounded and scoped to the session.
export const FLOCK=[
 {id:'gustav',name:'Gustav',trait:'Gemütlich',rate:.91,level:.85,weight:.65,flight:.12,rest:90000,pan:-.32,curiosity:.30,social:.66,distance:.64},
 {id:'frieda',name:'Frieda',trait:'Neugierig',rate:1,level:.9,weight:1,flight:.24,rest:60000,pan:.28,curiosity:.83,social:.86,distance:.46},
 {id:'hugo',name:'Hugo',trait:'Lebhaft',rate:1.09,level:1,weight:1.35,flight:.36,rest:30000,pan:.05,curiosity:.63,social:.48,distance:.55}
];
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const drift=(value,home,decay)=>home+(value-home)*decay;
const range=(random,a,b)=>a+(b-a)*random();

// Compute recovery on demand instead of ticking a simulation in the background.
// Missing fields from 0.4.0 simply start at the bird's baseline.
export function birdView(b,state={},now=Date.now()){
 const s=state[b.id]||{};
 const age=Math.max(0,now-(s.last??now));
 const recovery=Math.exp(-age/120000),wander=Math.exp(-age/360000);
 const fatigue=clamp((s.fatigue??0)*recovery);
 const curiosity=clamp(drift(s.curiosity??b.curiosity,b.curiosity,recovery));
 const agitation=clamp((s.agitation??0)*Math.exp(-age/45000));
 const position=clamp(drift(s.position??b.pan,b.pan,wander),-.95,.95);
 const distance=clamp(drift(s.distance??b.distance,b.distance,wander));
 const mood=agitation>.57?'Aufgeregt':fatigue>.44?'Müde':curiosity>.63?'Neugierig':'Gelassen';
 return {...s,age,fatigue,curiosity,agitation,position,distance,mood,
  encounters:s.encounters??0,restUntil:s.restUntil??0};
}
function weighted(items,weight,random){
 let n=random()*items.reduce((sum,b)=>sum+weight(b),0);
 return items.find(b=>(n-=weight(b))<0)||items.at(-1)||null;
}
export function chooseBird(state={},now=Date.now(),random=Math.random,trigger='random'){
 const available=FLOCK.filter(b=>now>=Math.max(state[b.id]?.restUntil||0,state[b.id]?.until||0));
 return weighted(available,b=>{
  const v=birdView(b,state,now);
  return b.weight*(1-v.fatigue*.7)*(trigger==='random'?1:.45+v.curiosity);
 },random);
}
export function planEncounter(state,b,trigger='random',now=Date.now(),random=Math.random){
 const v=birdView(b,state,now);
 const reply=trigger==='reply';
 const curiosity=clamp(v.curiosity+(reply ? .04 :trigger==='random'?range(random,-.15,.15):.18));
 const agitation=clamp(v.agitation+(!reply&&trigger!=='random'?range(random,.04,.30):range(random,-.10,.10)));
 const flight=!reply&&random()<clamp(b.flight+agitation*.32-v.fatigue*.19,.04,.75);
 const dir=Math.abs(v.position)>.35?(v.position<0?1:-1):(random()<.5?-1:1);
 const destination=flight?dir*.92:clamp(v.position+range(random,-.22,.22),-.85,.85);
 const distance=flight?range(random,.72,.92):clamp(v.distance+range(random,-.24,.16)-(curiosity-.5)*.24,.14,.95);
 return {
  kind:flight?'flight':'coo', curiosity, agitation, fatigue:clamp(v.fatigue+(flight ? .55 : .30)),
  position:destination,distance,dir,
  voice:{panFrom:v.position,panTo:destination,distanceFrom:v.distance,distanceTo:distance,
   direction:dir,wings:flight&&random()<.27,rateScale:1+agitation*.055-v.fatigue*.045,levelScale:1-v.fatigue*.12}
 };
}
export function encounter(state,b,plan,now=Date.now(),durationMs=6000,partner=null){
 const v=birdView(b,state,now);
 const duration=clamp(durationMs,0,60000);
 const rest=b.rest*(.75+plan.fatigue*.7);
 const next={...state,[b.id]:{
  kind:plan.kind,until:now+duration,restUntil:now+Math.max(duration,rest),last:now,
  fatigue:plan.fatigue,curiosity:plan.curiosity,agitation:plan.agitation,
  position:plan.position,distance:plan.distance,encounters:Math.min(99999,v.encounters+1),
  bonds:{...v.bonds},lastPartner:partner??v.lastPartner??null
 }};
 // Remember mutual calls, but never store a timeline or browsing activity.
 if(partner&&partner!==b.id&&FLOCK.some(other=>other.id===partner)&&next[partner]){
  const remember=(s,id)=>({...s,lastPartner:id,bonds:{...s.bonds,[id]:Math.min(8,(s.bonds?.[id]||0)+1)}});
  next[b.id]=remember(next[b.id],partner);
  next[partner]=remember(next[partner],b.id);
 }
 return next;
}
export function chooseReply(state,caller,cfg,now=Date.now(),random=Math.random){
 if(!cfg.enabled||!cfg.volume||!cfg.activity||!cfg.events.random||!cfg.independence)return null;
 const v=birdView(caller,state,now);
 const likelihood=(cfg.independence/100)*(.2+.8*cfg.activity/100)*caller.social*(1-v.agitation*.5);
 if(random()>=likelihood)return null;
 const available=FLOCK.filter(b=>b.id!==caller.id&&now>=Math.max(state[b.id]?.restUntil||0,state[b.id]?.until||0));
 return weighted(available,b=>{
  const s=birdView(b,state,now);
  return b.social*(1-s.fatigue*.75)*(1+(s.bonds?.[caller.id]||0)*.09)*(1-Math.abs(s.position-v.position)*.2);
 },random);
}
export function birdStatus(b,state={},now=Date.now()){
 const s=state[b.id];
 return !s?'Lauschen':now<s.until?(s.kind==='flight'?'Fliegen':'Gurren'):now<s.restUntil?'Ruhen':'Lauschen';
}
export function birdLocation(b,state={},now=Date.now()){
 const v=birdView(b,state,now);
 return (v.position<-.2?'links':v.position>.2?'rechts':'mittig')+' · '+(v.distance<.42?'nah':v.distance>.72?'entfernt':'in der Nähe');
}
