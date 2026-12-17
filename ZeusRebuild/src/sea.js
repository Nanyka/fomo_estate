'use strict';
// Sea partners use the same inventory and orders as a land post. The
// ship follows a separate water route and exchanges cargo once at berth.
const Sea=(()=>{
 const {N,X,ground,reserved,road,occupiedByFigure}=Athens;
 const square=(i,n)=>Array.from({length:n*n},(_,j)=>i+j%n+Math.floor(j/n)*N);
 // Native dock orientation and office offsets at 0x496ca0 and 0x4a3db0.
 const offices=[2*N-1,-N-4,-4*N-1,2-N];
 const berths=[1-2*N,3+N,3*N,-2];
 const shifts=[1,N,-1,-N],neighbors=[...shifts,N+1,N-1,-N+1,-N-1];
 const pass=(c,i)=>ATHENS.tiles[i]&&(ATHENS.flags[i]&4)&&!reserved(c,i);
 const brush=i=>ATHENS.flags[i]===129&&ATHENS.size[i]===1;
 // Prefer deep water. Allow shallows at the berth and where islands
 // interrupt an otherwise continuous channel. Never cut across land.
 function channel(c,berth,deep=true){
   const open=i=>pass(c,i)&&(!deep||i===berth||(ATHENS.flags[i]&0x80000));
   if(!open(berth))return;
   const pending=[berth],parents=new Map([[berth,null]]);
   for(let n=0;n<pending.length;n++){
     const here=pending[n];
     if(shifts.some(d=>!ATHENS.tiles[here+d])){
       const path=[];
       for(let j=here;j!=null;j=parents.get(j))path.push(j);
       return path;
     }
     for(const d of neighbors){
       const next=here+d;
       if(parents.has(next)||!open(next)||Math.abs(X(next)-X(here))>1)continue;
       if(Math.abs(d)!==1&&Math.abs(d)!==N&&
         (!pass(c,here+Math.sign(d)*N)||!pass(c,next-Math.sign(d)*N)))continue;
       parents.set(next,here);pending.push(next);
     }
   }
   if(deep)return channel(c,berth,false);
 }
 function preview(c,origin){
   const dock=square(origin,2),orientation=Husbandry.shore(c,dock);
   const face=Math.max(0,orientation),office=origin+offices[face],land=square(office,4);
   const cells=dock.concat(land),berth=origin+berths[face],cost=c.prices.pier;
   let message='';
   if(orientation<0)message='Choose a straight stretch of shore.';
   else if(land.some(i=>!ground(i)&&!brush(i))||cells.some(i=>reserved(c,i)||road(c,i)||occupiedByFigure(c,i)))
     message='Leave room for four rows of storage bays.';
   else if(!channel(c,berth))message='Ships need an open channel to the sea.';
   else if(c.money<cost)message='Not enough drachmas';
   const o={kind:'pier',origin,cells,office,orientation:face,berth,ok:!message};
   return {objects:[o],total:message?0:cost,message};
 }
 function sync(c,posts){
   const traffic=c.trade;
   // Clearing a pier cancels the visiting ship. Undo after a long gap
   // must never resume a trip whose loading window has already passed.
   for(const o of traffic.piers||[])if(!posts.includes(o))o.ship=null;
   traffic.piers=posts.filter(p=>p.kind==='pier');
   traffic.cleared=traffic.piers.flatMap(o=>o.cells.filter(brush));
   for(const o of traffic.piers){
     o.channel=channel(c,o.berth);
     o.nextShip??=c.settlement.tick+40;
     if(o.ship&&!o.ship.path.every(i=>pass(c,i)))o.ship=null;
   }
 }
 function tick(c,exchange){
   const now=c.settlement.tick;
   for(const o of c.trade?.piers||[]){
     if(!o.ship){
       if(!o.channel||now<o.nextShip)continue;
       // Ships serving neighboring piers share a narrow channel. Wait
       // offshore so their hulls never overlap on the same water tiles.
       if(c.trade.piers.some(p=>p.ship&&p.ship.path.some(i=>o.channel.includes(i))))continue;
       o.ship={path:o.channel,launch:now};
       o.nextShip=now+(c.war&&Favor.active(c,'hermes')?1800:2400);
     }
     const v=o.ship,elapsed=now-v.launch,travel=(v.path.length-1)*Settlement.steps;
     if(elapsed<travel)continue;
     if(v.returning){o.ship=null;continue}
     if(elapsed===travel+60&&o.staff&&o.access!=null&&!o.burning)exchange(c,o,12);
     if(elapsed===travel+120){
       v.path=v.path.slice().reverse();v.launch=now;v.returning=true;
     }
   }
 }
 function docked(c,o){
   return !!o.ship&&!o.ship.returning&&c.settlement.tick-o.ship.launch>=(o.ship.path.length-1)*Settlement.steps;
 }
 function travelers(c,add){
   for(const o of c.trade?.piers||[]){
     const v=o.ship;
     if(!v)continue;
     const age=c.settlement.tick-v.launch,p=Settlement.along(v.path,age),idle=docked(c,o);
     if(idle)p.dir=(o.orientation*2+3)%8;
     add(idle?'tradeShipDocked':'tradeShip',p,Math.floor(age/3),o);
   }
 }
 function speaker(c,{ref:o}){
   const v=o.ship;
   return ['Trade ship',Trade.model(c,o).name,v?.returning?'Returning to port.':
     !docked(c,o)?'Sailing to the Pier.':o.staff?'At the Pier.':'No longshoremen at the Pier.'];
 }
 function draw(c,o,color,paint,layer,row,stamp){
   const bays=o.rows?Trade.bays(o):[];
   function part(tile,id,size,activity){
     const paintPart=()=>{
       const pos=paint(id,tile,color);
       if(!activity||!o.staff||o.burning||color||!pos)return;
       const series=SEAART.anim[activity];
       const [key,x,y]=series[Math.floor(c.settlement.tick/3)%series.length];
       stamp(key,pos[0]+x,pos[1]+y);
     };
     if(color)paintPart();else layer(row(tile)+size-1,paintPart);
   }
   part(o.origin,'G'+(463+o.orientation),2,(docked(c,o)?'loader':'watch')+o.orientation);
   // The Pier office and fifteen bays form one inland 4x4 trade facility.
   // Preserve the fill order from the supplied trade building layout.
   const order=[0,1,2,N,N+1,N+2,2*N,2*N+1,2*N+2,3*N,3*N+1,3*N+2,3*N+3,2*N+3,N+3,3];
   for(let j=0;j<order.length;j++)
     part(o.office+order[j],j?bays[j-1]||'G934':'G469',1,j?null:'office');
 }
 return {preview,sync,tick,travelers,speaker,draw,docked,channel};
})();
