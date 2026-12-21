export const FLOCK=[
 {id:'gustav',name:'Gustav',trait:'Gemütlich',rate:.91,level:.85,weight:.65,flight:.12,rest:90000,pan:-.32},
 {id:'frieda',name:'Frieda',trait:'Neugierig',rate:1,level:.9,weight:1,flight:.24,rest:60000,pan:.28},
 {id:'hugo',name:'Hugo',trait:'Lebhaft',rate:1.09,level:1,weight:1.35,flight:.36,rest:30000,pan:.05}
];
export function chooseBird(state={},now=Date.now(),random=Math.random){
 const available=FLOCK.filter(b=>now>=(state[b.id]?.restUntil||0));
 let n=random()*available.reduce((s,b)=>s+b.weight,0);
 return available.find(b=>(n-=b.weight)<0)||available.at(-1)||null;
}
export function birdKind(b,random=Math.random){return random()<b.flight?'flight':'coo';}
export function encounter(state,b,kind,now=Date.now()){
 return {...state,[b.id]:{kind,until:now+6000,restUntil:now+b.rest,last:now}};
}
export function birdStatus(b,state={},now=Date.now()){
 const s=state[b.id];return !s?'Lauschen':now<s.until?(s.kind==='flight'?'Fliegen':'Gurren'):now<s.restUntil?'Ruhen':'Lauschen';
}
