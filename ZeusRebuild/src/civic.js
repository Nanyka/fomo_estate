'use strict';
// Construction specific to the hero exercise. The opening Athens episode
// keeps its own build permissions and inventory.
const Civic=(()=>{
 const {N,X,Y,cell,ground,road}=Athens;
 const sides=[1,N,-1,-N];
 const names={hall:THESEUS.title,palace:'Palace',wall:'Wall',gate:'Gatehouse',column:'Doric Column',
   flowers:'Flower Garden',park:'Park'};
 const sizes={hall:[4,4],palace:[6,9],flowers:[2,2]};
 const bounds=(i,w=1,h=1)=>Array.from({length:w*h},(_,k)=>i+k%w+N*Math.floor(k/w));
 const all=s=>s.orders.flatMap(g=>g.items);
 function start(s){
   s.myth={phase:'waiting',events:[],audio:[],seed:0x4930bec,barriers:new Set()};
   s.prices={...s.prices};
   for(const k of Object.keys(names))s.prices[k]=CIVIC.levels[s.level][k][0];
 }
 function preview(s,kind,from,to){
   const list=all(s),cost=s.prices[kind],unique=['hall','palace'].includes(kind);
   const origins=[from];
   if(kind==='wall'){
     const dx=X(to)-X(from),dy=Y(to)-Y(from);
     const alongX=Math.abs(dx)>=Math.abs(dy),length=alongX?dx:dy;
     for(let i=1;i<=Math.abs(length);i++)origins.push(from+i*Math.sign(length)*(alongX?1:N));
   }
   const objects=origins.map(origin=>({kind,origin,cells:bounds(origin,...(sizes[kind]||[]))}));
   const message=!s.myth?'Unavailable':
     unique&&list.some(o=>o.kind===kind)?'Already built':
     kind==='gate'&&(!road(s,from)||s.myth.barriers.has(from)||s.blocks.has(from)||Athens.reserved(s,from))?'Select an open road':
     kind!=='gate'&&objects.some(o=>o.cells.some(i=>!ground(i)||road(s,i)||Athens.reserved(s,i)||Athens.occupiedByFigure(s,i)))?'Site unavailable':
     cost*objects.length>s.money?'Not enough drachmas':'';
   for(const o of objects)o.ok=!message;
   return {objects,total:message?0:cost*objects.length,message,free:!message&&!cost,civic:true};
 }
 function sync(s,network){
   const m=s.myth,items=all(s);
   m.barriers=new Set(items.filter(o=>['gate','wall','tower'].includes(o.kind)).flatMap(o=>o.cells));
   m.palace=items.find(o=>o.kind==='palace');
   const hall=items.find(o=>o.kind==='hall');
   if(m.hall!==hall){
     if(m.hall)Hero.dismiss(s);
     m.hall=hall;
   }
   m.access=hall?Services.access(hall,network):null;
   if(m.fighter)m.fighter.path=[];
   m.protected=false;m.near=false;m.appeal=0;
   if(!hall)return;
   const ox=X(hall.origin),oy=Y(hall.origin),span=THESEUS.range;
   const inside=d=>d>=-span&&d<THESEUS.size+span-1;
   m.near=!!m.palace?.cells.some(i=>inside(X(i)-ox)&&inside(Y(i)-oy));
   m.protected=m.access!=null&&enclosed(s,m.access,m.barriers);
   // Sum the model's appeal and falloff at the most attractive Hall tile.
   if(s.residential){m.appeal=Residential.appeal(s,hall.cells);return}
   const models=CIVIC.levels[s.level];
   const sources=items.filter(o=>o!==hall&&models[o.kind]?.[1]);
   const coast=hall.cells.some(i=>sides.some(d=>ATHENS.flags[i+d]&4))?10:0;
   m.appeal=coast+Math.max(...hall.cells.map(i=>sources.reduce((sum,o)=>{
     const [,base,step,drop,range]=models[o.kind];
     const d=Math.min(...o.cells.map(j=>Math.max(Math.abs(X(j)-X(i)),Math.abs(Y(j)-Y(i)))));
     if(!d||d>Math.min(range,6))return sum;
     return Math.max(-100,Math.min(100,sum+base+drop*Math.floor((d-1)/step)));
   },0)));
 }
 function enclosed(s,start,barriers){
   // A gate admits friendly walkers but closes a gap in the defensive ring.
   if(!barriers.size)return false;
   const q=[start],seen=new Set(q);
   const exits=new Set([Settlement.entry,cell(157,46),...CIVIC.incursions.map(p=>cell(...p))]);
   for(let n=0;n<q.length;n++){
     const i=q[n];
     if(exits.has(i))return false;
     for(const d of sides){
       const j=i+d;
       const trees=ATHENS.tiles[j]&&(ATHENS.flags[j]&1)&&!(ATHENS.flags[j]&6);
       if(seen.has(j)||barriers.has(j)||!(road(s,j)||ground(j)||trees))continue;
       seen.add(j);q.push(j);
     }
   }
   return true;
 }
 function paint(s,o,stamp){
   const i=o.origin;
   if(o.kind==='palace'){
     for(const [x,y,t] of CIVIC.palace)if(t>=5)stamp(t===6?1188:1187,i+x+y*N);
     stamp(1174,i+1+N);stamp(1163,i+1+5*N);
   }else if(o.kind==='gate')stamp(road(s,i+N)||road(s,i-N)?770:771,i);
   else if(o.kind==='wall'){
     const has=d=>s.myth.barriers.has(i+d);
     const x=has(1)||has(-1),y=has(N)||has(-N);
     stamp(x&&y?789:y?779:778,i);
   }else stamp({hall:1460,flowers:221,column:234,park:212+ATHENS.variation[i]%4}[o.kind],i);
 }
 return {names,start,sync,preview,paint};
})();
