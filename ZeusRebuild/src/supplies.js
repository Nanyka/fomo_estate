'use strict';
// Traders quote whole loads. Vendors and dwellings work in individual units.
// Granaries retain the original cheese-only saves as their untyped balance.
const Supplies=(()=>{
 const load=GOODS.load;
 const types={granary:['cheese','fish','wheat','carrots','onions','meat','urchin'],store:['fleece','wine','wheat','marble','grapes','olives','wood','bronze','oil','armor','sculpture']};
 const stalls={food:types.granary,fleece:['fleece'],oil:['oil'],wine:['wine'],arms:['armor'],horse:['horse']};
 const row=(s,k)=>s.rows?.find(r=>r.kind===k);
 const size=k=>k==='sculpture'?4*load:load;
 const held=(city,k)=>!!city.stockpile?.[k];
 function toggle(city,k){
   city.stockpile??={};
   city.stockpile[k]=!city.stockpile[k];
 }
 function units(s,k){
   if(s.kind==='ranch'&&k==='horse')return (s.horses||0)*load;
   if(s.partner){
     const r=row(s,k);
     return !r||r.export&&(r.enabled||r.reserved)?0:r.stock*load;
   }
   if(!types[s.kind]?.includes(k))return 0;
   if(k==='cheese')return s.stock-Object.values(s.goods||{}).reduce((a,b)=>a+b,0);
   return s.goods?.[k]||0;
 }
 function add(s,k,n){
   if(s.kind==='ranch'){
     if(k==='horse')s.horses+=n/load;
     else if(k==='wheat')s.stock+=n;
     return;
   }
   if(s.partner){
     const r=row(s,k);r.stock+=n/load;
     if(r.export&&r.enabled&&n>0)r.reserved=true;
     return;
   }
   s.stock=(s.stock||0)+n;
   if(k!=='cheese'&&types[s.kind]){
     s.goods??={};s.goods[k]=(s.goods[k]||0)+n;
   }
 }
 function capacity(s){return s.kind==='granary'?DISTRICT.limit:GOODS.capacity*load}
 // The four order numbers follow the localized GOODS.orders labels.
 function order(s,k){
   return s.orders?.[k]??((s.accept?.[k]??!(s.kind==='store'&&k==='wheat'))?0:3);
 }
 const limit=(s,k)=>s.limits?.[k]??GOODS.capacity;
 const accepts=(s,k)=>!!types[s.kind]?.includes(k)&&order(s,k)<2;
 function command(s,action,k){
   const keys=types[s.kind];
   if(!keys)return;
   if(action==='refuse'){
     s.orders=Object.fromEntries(keys.map(v=>[v,3]));return;
   }
   if(!keys.includes(k))return;
   if(action==='accept'){
     s.orders??={};s.orders[k]=(order(s,k)+1)%4;
   }else if(['less','more'].includes(action)&&accepts(s,k)){
     s.limits??={};
     s.limits[k]=Math.max(0,Math.min(GOODS.capacity,limit(s,k)+(action==='less'?-1:1)));
   }
 }
 function room(s,k){
   if(!accepts(s,k))return 0;
   const bay=load*(GOODS.capacity/GOODS.bays);
   const other=s.kind==='store'?types.store.reduce((n,t)=>n+(t===k?0:Math.ceil(units(s,t)/bay)*bay),0):s.stock-units(s,k);
   return Math.max(0,Math.min(capacity(s)-other,limit(s,k)*load)-units(s,k));
 }
 const first={urchin:813,fish:817,meat:821,cheese:825,carrots:829,onions:833,wheat:837,wood:841,bronze:845,
   marble:849,grapes:853,olives:857,fleece:861,armor:869,sculpture:873,oil:877,wine:881};
 const bayFrame=(k,n)=>'G'+(first[k]+(k==='sculpture'?0:Math.min(4,n)-1));
 function bays(s){
   const out=[];
   for(const k of types.store)for(let n=units(s,k);n>0;n-=4*load)
     out.push(bayFrame(k,Math.ceil(n/load)));
   return out;
 }
 function sources(city,k){
   return (city.settlement.services?.sites||[]).filter(s=>units(s,k)>0).sort((a,b)=>Number(!!a.partner)-Number(!!b.partner));
 }
 function available(city,k){
   return Math.floor(sources(city,k).reduce((n,s)=>n+units(s,k),0)/size(k));
 }
 function withdraw(city,k,loads){
   if(!Number.isInteger(loads)||loads<=0||available(city,k)<loads)return false;
   let left=loads*size(k);
   for(const s of sources(city,k)){
     const take=Math.min(units(s,k),left);
     add(s,k,-take);left-=take;
     if(!left)break;
   }
   return true;
 }
 // A Get cart belongs to the receiver and comes home loaded. All freight
 // stays reserved at its source until delivered, so changes can cancel it.
 const loaded=j=>j.kind==='freight'?(j.fetch?j.returning:!j.returning):!!j.cargo;
 function unclaimed(jobs,site,k){
   let count=units(site,k);
   for(const j of jobs)if(j.product===k){
     if(j.kind==='buyer'&&!j.returning&&j.target===site)count-=j.amount||load;
     if(j.kind==='freight'&&(j.fetch?j.target===site:!j.returning&&j.owner===site))count-=j.amount||size(k);
   }
   return count;
 }
 function incoming(jobs,site,k){
   let n=0;
   for(const j of jobs)if(!k||j.product===k){
     if(j.kind==='cart'&&!j.returning&&j.target===site)n+=j.cargo;
     if(j.kind==='freight'&&(j.fetch?j.owner===site:!j.returning&&j.target===site))n+=j.amount||size(j.product);
   }
   return n;
 }
 function pickup(city,owner,report){
   const {sites,jobs}=city.settlement.services;
   let best;
   for(const k of stalls[owner.kind]){
     if(held(city,k)){if(report)report.held=true;continue}
     for(const store of sites){
       if(!store.staff||owner.kind==='food'&&store.kind==='store')continue;
       if(unclaimed(jobs,store,k)<=0)continue;
       const path=Services.pathTo(city,owner.access,store.access);
       const far=Math.max(Math.abs(Athens.X(owner.origin)-Athens.X(store.origin)),Math.abs(Athens.Y(owner.origin)-Athens.Y(store.origin)))>=40;
       if(!path||(city.distribution||city.episode?far:path.length>65)){if(report)report.far=true;continue}
       const capacity=owner.kind==='food'?1100:400;
       const batch=owner.kind==='food'?800:400;
       const amount=city.distribution||city.episode?Math.min(batch,Math.floor((capacity-owner.stock)/load)*load,
         unclaimed(jobs,store,k)):load;
       if(amount>0&&(!best||path.length<best.path.length))best={store,path,product:k,amount};
     }
   }
   return best;
 }
 const crew=o=>o.staff>=Math.ceil(Services.demand(o)/2);
 const open=(city,i)=>Athens.road(city,i)||Athens.ground(i)&&!Athens.reserved(city,i);
 // Get deliverymen can take an unobstructed shortcut through open land.
 // There is no reason to extend the search beyond the best road route.
 function shortcut(city,start,goal){
   const road=Services.pathTo(city,start,goal);
   if(!road)return null;
   const distance=i=>Math.abs(Athens.X(i)-Athens.X(goal))+Math.abs(Athens.Y(i)-Athens.Y(goal));
   if(road.length<=distance(start)+1)return road;
   const seen=new Map([[start,null]]),q=[start],cost=[0];
   for(let p=0;p<q.length;p++){
     for(const di of [1,-1,Athens.N,-Athens.N]){
       const i=q[p]+di;
       if(seen.has(i)||cost[p]+distance(i)+2>=road.length||!open(city,i))continue;
       seen.set(i,q[p]);q.push(i);cost.push(cost[p]+1);
       if(i===goal){
         const path=[];
         for(let j=i;j!=null;j=seen.get(j))path.push(j);
         return path.reverse();
       }
     }
   }
   return road;
 }
 function canGet(to,from,k){
   return to!==from&&to.staff&&from.staff&&crew(to)&&order(to,k)===1&&order(from,k)!==1&&
     (from.kind===to.kind||from.partner&&(!row(from,k)?.export));
 }
 function retrieve(city,owner){
   if(!types[owner.kind]||!crew(owner))return;
   const {sites,jobs}=city.settlement.services;
   let best;
   for(const product of types[owner.kind]){
     if(order(owner,product)!==1||room(owner,product)-incoming(jobs,owner,product)<size(product))continue;
     for(const target of sites){
       if(!canGet(owner,target,product)||unclaimed(jobs,target,product)<size(product))continue;
       const path=shortcut(city,owner.access,target.access);
       const free=room(owner,product)-incoming(jobs,owner,product);
       const amount=Math.floor(Math.min(400,free,unclaimed(jobs,target,product))/size(product))*size(product);
       if(path&&amount&&(!best||path.length<best.path.length))best={target,path,product,amount,fetch:true};
     }
   }
   return best;
 }
 function ranchRoom(city,o,k){
   return k==='wheat'&&o.staff&&!o.burning&&!held(city,k)?Math.max(0,800-o.stock):0;
 }
 function destination(city,source,target,product,arriving=false){
   if(!target.staff||target.burning||source===target)return;
   const jobs=city.settlement.services.jobs;
   const empty=!source.partner&&order(source,product)===2;
   if(empty&&!crew(source))return;
   const pending=arriving?0:incoming(jobs,target,product);
   if(target.kind==='wharf'){
     if(!target.ship&&['wood','armor'].includes(product)&&!held(city,product)&&target[product]+pending+load<=200)return {rank:-2};
     return;
   }
   if(target.kind==='ranch'){
     if((source.kind!=='granary'||empty)&&ranchRoom(city,target,product)>=load+pending)return {rank:-2};
     return;
   }
   if(city.industry&&Industry.workshop(target)){
     if(Industry.room(city,target,product,true)>=load+pending)return {rank:-1};
     return;
   }
   const dest=row(target,product);
   if(dest?.export&&dest.from<=Trade.month(city)&&dest.enabled&&!held(city,product)){
     if(Trade.room(target,dest)*load>=load+pending)return {dest,rank:0};
   }
   if(!source.partner&&!empty||!accepts(target,product))return;
   const free=room(target,product)-pending;
   if(free>=size(product)){
     const n=empty?Math.floor(Math.min(400,free,unclaimed(jobs,source,product))/size(product))*size(product):size(product);
     return {rank:order(target,product)===1?1:2,amount:n};
   }
 }
 function freight(city,source){
   const s=city.settlement.services;
   const items=source.partner?source.rows.map(r=>r.kind):types[source.kind];
   const get=retrieve(city,source);
   if(get)return get;
   let best;
   const start=items.indexOf(source.lastFreight)+1;
   for(let i=0;i<items.length;i++){
     const product=items[(start+i)%items.length];
     if(unclaimed(s.jobs,source,product)<size(product))continue;
     for(const target of s.sites){
       const choice=destination(city,source,target,product);
       if(!choice)continue;
       const path=Services.pathTo(city,source.access,target.access);
       if(path&&(!best||choice.rank<best.rank||choice.rank===best.rank&&product===best.product&&path.length<best.path.length))
         best={target,path,product,...choice};
     }
   }
   return best;
 }
 function deliver(city,job){
   const {owner,target,dest,product:k}=job,n=job.amount||size(k);
   if(job.fetch){
     if(canGet(owner,target,k)&&room(owner,k)>=n&&units(target,k)>=n){
       add(target,k,-n);add(owner,k,n);
     }
     return;
   }
   if(units(owner,k)<n)return;
   const next=destination(city,owner,target,k,true);
   if(!next||next.dest!==dest||types[target.kind]&&room(target,k)<n)return;
   add(owner,k,-n);owner.lastFreight=k;
   if(target.kind==='wharf')target[k]+=n;
   else if(city.industry&&Industry.workshop(target))target.input+=n;
   else add(target,k,n);
 }
 return {types,stalls,load,size,units,held,toggle,available,withdraw,add,room,accepts,capacity,bays,bayFrame,
   order,limit,command,loaded,incoming,open,ranchRoom,pickup,freight,deliver};
})();
