'use strict';
// Benefits depend on the completed, connected sanctuary and its workforce.
const Favor=(()=>{
 const staffed=o=>o.complete&&o.staff>0&&o.access!=null&&!o.burning;
 const active=(c,k)=>c.industry?.shrines?.find(o=>o.kind===k&&staffed(o)&&!o.neglected);
 const titles={zeus:'An oracle warns of a coming invasion or Games.',poseidon:'Fisheries and Urchin Quays work faster.',
   demeter:'Meadow for crops, herds and orchards.',apollo:'Better chances in the Games.',
   artemis:'Two companies of Amazons.',ares:'Two companies of Sparti.',aphrodite:'More families come to your city.',
   hermes:'Trade caravans and ships arrive more often.',athena:'Sacred olives and stronger soldiers.',
   hephaestus:'Copper deposits and protection from fires.',dionysus:'Sacred vines and protection from unrest.',
   hades:'Silver deposits for the Mint.'};
 const produce={demeter:['wheat',1600],athena:['oil',800],dionysus:['wine',800],artemis:['meat',1200]};
 function meadow(c,i){
   const o=active(c,'demeter');if(!o)return false;
   const x=Athens.X(i)-Athens.X(o.origin),y=Athens.Y(i)-Athens.Y(o.origin);
   return x>=-5&&x<o.w+5&&y>=-5&&y<o.h+5;
 }
 function pray(c,o){
   if(!active(c,o.kind)||o.nextPrayer>c.settlement.tick)return;
   const k=o.kind,sites=c.settlement.services.sites,t=c.settlement.tick;
   let result;
   if(produce[k]){
     const [kind,amount]=produce[k];let left=amount;
     for(const site of sites)if(Supplies.types[site.kind]?.includes(kind)&&site.staff&&Supplies.accepts(site,kind)){
       const n=Math.min(left,Supplies.room(site,kind));
       if(n>0){Supplies.add(site,kind,n);left-=n}
     }
     if(left===amount){o.answer='Make room for '+kind+' in staffed storage.';return}
     result=(amount-left)+' '+kind+' delivered to storage.';
   }else if(k==='hades'){c.money+=2000;result='The treasury received 2,000 drachmas.'}
   else if(k==='apollo'){
     c.safety.health=100;c.safety.plagues=[];
     for(const h of c.settlement.houses){h.quarantine=0;h.healer=100}
     c.safety.actors=c.safety.actors.filter(a=>a.kind!=='plagued');
     result='The plague has lifted. Health restored.';
   }else if(k==='poseidon'){
     const ranch=sites.find(b=>b.kind==='ranch'&&b.staff&&b.horses<8);
     if(!ranch){o.answer='A working ranch needs room for horses.';return}
     ranch.horses=Math.min(8,ranch.horses+4);result='New horses arrived at the ranch.';
   }else if(k==='aphrodite'){
     for(const h of c.settlement.houses)if(h.route&&h.residents)h.residents=Math.min(h.residents+4,Settlement.capacityFor(h));
     Settlement.sync(c,true);result='New residents joined your households.';
   }else if(k==='hermes'){
     for(const post of sites.filter(b=>b.partner)){post.nextCaravan=t;post.nextShip=t}
     result='A call has gone out to trading partners.';
   }else if(k==='zeus'){
     result=c.war.incoming?'The Oracle warns of an approaching army.':'The Oracle foresees the '+Games.report(c).current.name+'.';
   }else if(k==='ares'){
     for(const g of c.war.groups)g.morale=100;
     result='Your companies have recovered their morale.';
   }else if(k==='hephaestus'){
     for(const b of c.safety.sites)b.fire=0;
     result='The fire risk of every building has fallen.';
   }
   o.answer=result;o.nextPrayer=t+9600;
 }
 // The manual specifies livestock before granary food and a grace
 // period for missed offerings. The calendar here is an estimate.
 const month=800;
 function dispatch(c,o,t){
   const services=c.settlement.services,sites=c.industry.shrines;
   const taken=v=>sites.some(s=>s.priest?.target===v);
   const stock=[...services.goats,...c.farms.sheep].filter(v=>!taken(v));
   const distance=v=>Military.dist(o.access,v.origin);
   for(const v of stock.sort((a,b)=>distance(a)-distance(b))){
     const stop=[1,-1,Athens.N,-Athens.N].map(d=>v.origin+d).filter(i=>Military.open(c,i))
       .sort((a,b)=>Military.dist(a,o.access)-Military.dist(b,o.access));
     for(const i of stop){
       const path=Military.route(c,o.access,i);
       if(path)return {target:v,launch:t,path:[o.access,...path]};
     }
   }
   for(const v of services.sites){
     if(v.kind!=='granary'||taken(v))continue;
     const food=Supplies.types.granary.find(k=>Supplies.units(v,k)>=Supplies.load&&!Supplies.held(c,k));
     if(!food)continue;
     const path=Services.pathTo(c,o.access,v.access);
     if(path)return {target:v,food,launch:t,path};
   }
 }
 function offerings(c,o,t){
   o.due??=t+3*month;
   const trip=o.priest;
   if(trip){
     if(t-trip.launch<(trip.path.length-1)*Settlement.steps)return;
     if(trip.back){
       o.priest=null;o.lastOffering=trip.food||trip.target.kind;
       o.due=t+12*month;o.neglected=false;
       return;
     }
     const v=trip.target;
     let ok=false;
     if(trip.food){
       if(c.settlement.services.sites.includes(v)&&!Supplies.held(c,trip.food)&&Supplies.units(v,trip.food)>=Supplies.load){
         Supplies.add(v,trip.food,-Supplies.load);ok=true;
       }
     }else ok=Athens.destroy(c,v);
     if(ok){trip.path.reverse();trip.back=true;trip.launch=t}
     else o.priest=null;
     return;
   }
   if(t<o.due||t<o.retry)return;
   o.priest=dispatch(c,o,t);
   o.retry=t+month;
   if(!o.priest&&t>=o.due+12*month)o.neglected=true;
 }
 function tick(c){
   const t=c.settlement.tick;
   for(const o of c.industry.shrines){
     if(staffed(o))offerings(c,o,t);
     if(!active(c,o.kind)){o.walk=null;continue}
     if(o.walk&&t-o.walk.launch>=(o.walk.path.length-1)*Settlement.steps)o.walk=null;
     if(!o.walk&&!(t<o.nextWalk)){
       const tree=Settlement.network(c,o.access,true);
       let far=o.access;
       for(const tile of tree.keys()){
         far=tile;if(Military.dist(far,o.access)>=14)break;
       }
       const path=[];
       for(let i=far;i!=null;i=tree.get(i))path.unshift(i);
       if(path.length>1)o.walk={path:path.concat(path.slice(0,-1).reverse()),launch:t};
       o.nextWalk=t+1200;
     }
   }
 }
 function travelers(c,add){
   for(const o of c.industry.shrines){
     const p=o.priest;
     if(p&&staffed(o)){
       const age=c.settlement.tick-p.launch;
       add(!p.back?'priest':p.food?'priestFood':'priestFlock',Settlement.along(p.path,age),Math.floor(age/3),o);
     }
     if(!o.walk)continue;
     const age=c.settlement.tick-o.walk.launch;
     add(o.kind,Settlement.along(o.walk.path,age),Math.floor(age/3),o);
   }
 }
 return {active,titles,meadow,pray,tick,travelers};
})();
