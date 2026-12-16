'use strict';
// Athens, episode one. The resident Minotaur is passive. Its local scans
// still run, even though no attack on a distant district is scheduled.
const Minotaur=(()=>{
 const {N,X,Y,ground,road}=Athens;
 const stride=12; // Figure speed 7 is 1.25 times the 15-step immigrant.
 const offsets=[-N-1,-N,-N+1,1,N+1,N,N-1,-1]; // screen N clockwise
 const distance=(i,j)=>Math.max(Math.abs(X(i)-X(j)),Math.abs(Y(i)-Y(j)));
 const taxicab=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j));
 const open=(city,i)=>(ground(i)||road(city,i))&&!city.occupied.has(i);
 function pass(city,i,j){
   const dx=X(j)-X(i),dy=Y(j)-Y(i);
   if(distance(i,j)!==1||!open(city,j))return false;
   if(!dx||!dy)return true;
   // The westbound save cuts past a single terrain corner at (48,92).
   const x=i+dx,y=i+dy*N;
   return !city.occupied.has(x)&&!city.occupied.has(y)&&(open(city,x)||open(city,y));
 }
 function facing(i,j){
   const dx=X(j)-X(i),dy=Y(j)-Y(i);
   return (Math.round(Math.atan2(dx-dy,-dx-dy)*4/Math.PI)+8)%8;
 }
 // Local repeatable stream. The original game's other random draws are
 // not available here. Never couple a roll to rendering or mouse movement.
 function roll(b,n){
   let x=b.seed;
   for(let i=0;i<31;i++)x=(x>>>1)|(((x^(x>>>4))&1)<<30);
   b.seed=x;
   return (x&32767)%n;
 }
 function route(city,start,goals,limit=16){
   const seen=new Map([[start,null]]),q=[start];
   for(let k=0;k<q.length;k++){
     const i=q[k];
     if(goals.has(i)){
       const steps=[];
       for(let at=i;at!==start;at=seen.get(at))steps.push(at);
       return steps.reverse();
     }
     for(const d of offsets){
       const j=i+d;
       if(seen.has(j)||distance(j,start)>limit||!pass(city,i,j))continue;
       seen.set(j,i);q.push(j);
     }
   }
   return null;
 }
 function spawn(city){
   const home=EVENTS.monster.site;
   let from=home;
   if(!open(city,home)){
     // The player can have built on the monster point before its arrival.
     const sites=[];
     for(let dx=-8;dx<=8;dx++)for(let dy=-8;dy<=8;dy++){
       const i=home+dx+dy*N;
       if(open(city,i))sites.push(i);
     }
     from=sites.sort((i,j)=>taxicab(i,home)-taxicab(j,home))[0]??home;
   }
   const b=city.beast={home,from,to:from,dir:5,born:city.settlement.tick,elapsed:0,
     action:'walk',step:0,seed:0x5a17c93,leg:0,route:[],scan:1,attacks:0,
     lost:{buildings:0,goats:0,walkers:0,displaced:0},range:MINOTAUR.rangeByLevel[city.level??1]};
   patrol(city,b);
   if(b.route.length){b.to=b.route.shift();b.dir=facing(b.from,b.to)}
 }
 function patrol(city,b){
   // Follow each recorded leg in its saved direction and retrace it for
   // the unrecorded half of the trip. Replan if the city changed.
   const [inward,outward]=MINOTAUR.legs;
   const reverse=path=>path.slice().reverse();
   const saved=b.from===b.home ? [outward,reverse(inward)][b.leg++] :
     b.from===inward[0] ? inward : b.from===outward.at(-1) ? reverse(outward) : null;
   if(saved&&saved.slice(1).every((j,k)=>pass(city,saved[k],j))){
     b.route=saved.slice(1);
     return;
   }
   if(b.from!==b.home){
     const goals=open(city,b.home)?[b.home]:offsets.map(d=>b.home+d).filter(i=>open(city,i));
     b.route=route(city,b.from,new Set(goals))||[];
     if(b.route.length)return;
   }
   // Subsequent excursions use independent -8..+6 draws.
   for(let n=0;n<8;n++){
     const dest=b.home+roll(b,15)-8+N*(roll(b,15)-8);
     if(!open(city,dest)||dest===b.from)continue;
     const path=route(city,b.from,new Set([dest]));
     if(path?.length){b.route=path;return}
   }
   b.route=[];
 }
 function targets(city){
   const {parties,services,tick}=city.settlement;
   const out=[];
   function moving(ref,kind,path,launch){
     const age=tick-launch;
     if(age<0||age>=(path.length-1)*Settlement.steps)return;
     const at=path[Math.round(age/Settlement.steps)];
     out.push({ref,kind,at});
   }
   for(const p of parties)moving(p,'immigrant',p.path,p.launch);
   for(const j of services?.jobs||[])moving(j,'service',j.route,j.launch);
   for(const c of city.trade?.convoys||[])moving(c,'merchant',c.path,c.launch);
   for(const g of services?.goats||[]){
     const age=g.graze&&tick-g.graze.launch;
     out.push({ref:g,kind:'goat',at:age>=15&&age<=125?g.graze.tile:g.origin});
   }
   return out;
 }
 function find(city,b){
   // Walkers and livestock take priority over buildings. The building
   // check measures from the origin with a new 2..5 radius each time.
   let best=null,near=b.range;
   for(const t of targets(city)){
     const d=distance(b.from,t.at);
     if(d<=near&&(!best||d<near)){best=t;near=d}
   }
   if(best)return best;
   near=2+roll(b,4);
   for(const batch of city.orders)for(const o of batch.items){
     if(['road','block','goat','rubble'].includes(o.kind)||Athens.vendor(o.kind))continue;
     const d=taxicab(b.from,o.origin);
     if(d<=near&&(!best||d<near)){best={ref:o,kind:'building',at:o.origin};near=d}
   }
   return best;
 }
 function current(city,target){
   if(target.kind==='building')return city.orders.some(o=>o.items.includes(target.ref))?target:null;
   return targets(city).find(t=>t.ref===target.ref);
 }
 function sound(b,file){b.cue={file}}
 function strike(city,b,target,at,cast){
   b.action=cast?'cast':'attack';b.dir=facing(b.from,at);
   b.elapsed=0;b.to=b.from;b.aim=at;b.target=target;b.attacks++;
   sound(b,'M_minotaur_atk'+(1+(b.attacks-1)%4)+'.wav');
 }
 function pursue(city,b,t){
   const building=t.kind==='building';
   const cells=building?t.ref.cells:[t.at];
   const aim=cells.reduce((best,i)=>taxicab(i,b.from)<taxicab(best,b.from)?i:best);
   const d=distance(b.from,aim);
   if(d<=1||!building&&d<=3){
     strike(city,b,t,aim,d>1);
     return true;
   }
   if(distance(t.at,b.home)>8+b.range)return false;
   const goals=new Set();
   for(const i of cells)for(const delta of offsets){
     const j=i+delta;
     if(open(city,j))goals.add(j);
   }
   const path=route(city,b.from,goals);
   if(!path?.length)return false;
   b.route=path;b.target=t;
   return true;
 }
 function impact(city,b,t){
   const s=city.settlement,o=t.ref;
   let label;
   if(t.kind==='building'){
     const residents=o.residents||0;
     if(!Athens.destroy(city,o))return;
     b.lost.buildings++;b.lost.displaced+=residents;
     b.dust={cells:o.cells,start:s.tick};
     label=(o.kind==='house'?Housing.name(o):Services.names[o.kind]||Civic.names[o.kind])+' destroyed.';
     if(residents)label+=' '+residents+' displaced.';
     sound(b,'collapse.wav');
   }else{
     const role=t.kind==='service'?(o.kind==='rehearse'?'actor':o.kind):t.kind;
     o.wounds=(o.wounds||0)+MINOTAUR.attack;
     if(o.wounds<(MINOTAUR.health[role]||MINOTAUR.health.civilian))return;
     if(t.kind==='goat'){
       if(!Athens.destroy(city,o))return;
       b.lost.goats++;label='Goat lost.';
     }else{
       // A destroyed shipment cannot return to its source. Immigration
       // reservations are reopened only after the party has been removed.
       if(t.kind==='service'){
         s.services.jobs=s.services.jobs.filter(j=>j!==o);
         o.owner.cooldown[o.kind]=s.tick+80;
         label=Services.roles[o.kind]+' lost.';
       }else if(t.kind==='immigrant'){
         s.parties=s.parties.filter(p=>p!==o);
         Settlement.sync(city,true);
         label='Immigrants lost.';
       }else{
         city.trade.convoys=city.trade.convoys.filter(c=>c!==o);
         label='Merchant lost.';
       }
       b.lost.walkers++;
     }
   }
   b.news={label:'Minotaur: '+label,tick:s.tick,site:t.at};
 }
 // Close contact holds the walker in place. Advance its launch time too
 // so it cannot complete a route or deliver goods during the strike.
 function engage(city){
   const b=city.beast;
   if(b.action!=='attack')return;
   const {ref,kind}=b.target;
   if(kind==='building')return;
   if(kind==='goat'){
     if(ref.graze)ref.graze.launch++;
   }else ref.launch++;
 }
 function finish(b){
   b.action='walk';b.target=null;b.route=[];b.elapsed=0;b.scan=1;
 }
 function advance(city){
   const b=city.beast;
   if(!b)return;
   const now=city.settlement.tick;
   if(b.dust&&now-b.dust.start>=27)b.dust=null;
   if(b.bolt){
     // Fire at a fixed point. Walkers can leave the line of flight.
     const {from,to,start,duration}=b.bolt,t=(now-start)/duration;
     const tile=Athens.cell(Math.round(X(from)+(X(to)-X(from))*t),Math.round(Y(from)+(Y(to)-Y(from))*t));
     const victim=tile!==from&&targets(city).find(v=>v.at===tile);
     if(victim)impact(city,b,victim);
     if(victim||t>=1){
       if(!victim){
         // A missed cast can strike a building occupying the destination.
         // The native damage counter advances by two and breaks above four.
         const site=city.orders.flatMap(order=>order.items).find(o=>
           !['goat','road','block','rubble'].includes(o.kind)&&o.cells.includes(to));
         if(site){
           site.damage=(site.damage||0)+2;
           if(site.damage>4)impact(city,b,{kind:'building',ref:site,at:to});
         }
       }
       b.bolt=null;finish(b);
     }
   }
   if(b.action!=='walk'){
     b.elapsed++;
     if(b.action==='cast'){
       if(b.elapsed===17)b.bolt={from:b.from,to:b.aim,dir:b.dir,start:now,duration:Math.ceil(distance(b.from,b.aim)*15/4)};
     }else if(b.elapsed===40){
       const victim=current(city,b.target);
       if(victim&&(victim.kind==='building'||distance(b.from,victim.at)<=1))impact(city,b,victim);
       finish(b);
     }
     return;
   }
   if(--b.scan<=0&&!b.target){
     b.scan=30+roll(b,30);
     b.target=find(city,b);
   }
   if(b.to!==b.from&&pass(city,b.from,b.to)){
     if(++b.elapsed<stride)return;
     b.from=b.to;b.step++;
   }
   b.elapsed=0;b.to=b.from;
   if(b.target){
     const t=current(city,b.target);
     if(!t||!pursue(city,b,t)){
       b.target=null;b.route=[];b.scan=1;
     }else if(b.action!=='walk')return;
   }
   if(!b.route.length||!pass(city,b.from,b.route[0]))patrol(city,b);
   const next=b.route.shift();
   if(next!=null){b.to=next;b.dir=facing(b.from,next)}
 }
 function tracker(city){
   const b=city.beast;
   const moving=b.action==='walk'||b.action==='closing';
   const frame=moving?city.settlement.tick-b.born:b.action==='duel'?b.elapsed:
     b.action==='cast'?Math.min(19,b.elapsed):Math.floor(b.elapsed/2);
   return {from:b.from,to:b.to,t:moving?b.elapsed/stride:0,dir:b.dir,frame,action:b.action};
 }
 return {spawn,engage,advance,tracker,route,pass,facing,distance,stride,roll,offsets,open};
})();
