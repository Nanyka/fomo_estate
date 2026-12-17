'use strict';
// Traders quote whole loads. Vendors and dwellings work in individual units.
// Granaries retain the original cheese-only saves as their untyped balance.
const Supplies=(()=>{
 const load=GOODS.load;
 const types={granary:['cheese','fish','wheat','carrots','onions','meat','urchin'],store:['fleece','wine','wheat','marble','grapes','olives','wood','bronze','oil','armor','sculpture']};
 const stalls={food:types.granary,fleece:['fleece'],wine:['wine']};
 const row=(s,k)=>s.rows?.find(r=>r.kind===k);
 const size=k=>k==='sculpture'?4*load:load;
 const held=(city,k)=>!!city.stockpile?.[k];
 function toggle(city,k){
   city.stockpile??={};
   city.stockpile[k]=!city.stockpile[k];
 }
 function units(s,k){
   if(s.partner){
     const r=row(s,k);
     return !r||r.export&&r.enabled?0:r.stock*load;
   }
   if(!types[s.kind]?.includes(k))return 0;
   if(k==='cheese')return s.stock-Object.values(s.goods||{}).reduce((a,b)=>a+b,0);
   return s.goods?.[k]||0;
 }
 function add(s,k,n){
   if(s.partner){row(s,k).stock+=n/load;return}
   s.stock=(s.stock||0)+n;
   if(k!=='cheese'&&types[s.kind]){
     s.goods??={};s.goods[k]=(s.goods[k]||0)+n;
   }
 }
 function capacity(s){return s.kind==='granary'?DISTRICT.limit:GOODS.capacity*load}
 function accepts(s,k){
   return types[s.kind]?.includes(k)&&(s.accept?.[k]??!(s.kind==='store'&&k==='wheat'));
 }
 function room(s,k){
   if(!accepts(s,k))return 0;
   const bay=load*(GOODS.capacity/GOODS.bays);
   const other=s.kind==='store'?types.store.reduce((n,t)=>n+(t===k?0:Math.ceil(units(s,t)/bay)*bay),0):s.stock-units(s,k);
   return Math.max(0,capacity(s)-other-units(s,k));
 }
 function bays(s){
   const out=[],first={fleece:861,wine:881,wheat:837,marble:849,grapes:853,olives:857,wood:841,bronze:845,armor:869,sculpture:873,oil:877};
   for(const k of types.store)for(let n=units(s,k);n>0;n-=4*load)
     out.push('G'+(first[k]+(k==='sculpture'?0:Math.min(4,Math.ceil(n/load))-1)));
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
 // A departing buyer and a freight cart may not claim the same load.
 function unclaimed(jobs,site,k){
   const trips=jobs.filter(j=>!j.returning&&j.product===k&&
     (j.kind==='buyer'&&j.target===site||j.kind==='freight'&&j.owner===site)).length;
   return units(site,k)-trips*load;
 }
 function pickup(city,owner){
   const {sites,jobs}=city.settlement.services;
   let best;
   for(const k of stalls[owner.kind]){
     if(held(city,k))continue;
     for(const store of sites){
       if(!store.staff||owner.kind==='food'&&store.kind==='store')continue;
       if(!units(store,k)||unclaimed(jobs,store,k)<=0)continue;
       const path=Services.pathTo(city,owner.access,store.access);
       if(!path||path.length>65)continue;
       if(!best||path.length<best.path.length)best={store,path,product:k};
     }
   }
   return best;
 }
 // Only a single freight cart leaves each source at a time. Leave the load
 // in its bay until arrival and revalidate both ends after road or order edits.
 function destination(city,source,target,product,arriving=false){
   if(!target.staff||source===target)return;
   const jobs=city.settlement.services.jobs;
   if(city.industry&&Industry.workshop(target)){
     const room=Industry.room(city,target,product,arriving);
     if(room>=load)return {rank:-1};
     return;
   }
   const dest=row(target,product);
   if(dest?.export&&dest.enabled&&!held(city,product)){
     const queued=arriving?0:jobs.filter(j=>j.dest===dest&&!j.returning).length;
     if(Trade.room(target,dest)>queued)return {dest,rank:0};
   }
   if(!source.partner||!accepts(target,product))return;
   const pending=arriving?0:jobs.filter(j=>j.target===target&&!j.returning&&(j.kind==='cart'||j.kind==='freight')).length;
   if(room(target,product)>=load*(pending+1))return {rank:1};
 }
 function freight(city,source){
   const s=city.settlement.services;
   const items=source.partner?source.rows.map(r=>r.kind):types[source.kind];
   let best;
   // Alternate commodities when several have the same delivery priority.
   const start=items.indexOf(source.lastFreight)+1;
   for(let i=0;i<items.length;i++){
     const product=items[(start+i)%items.length];
     if(units(source,product)<load||unclaimed(s.jobs,source,product)<load)continue;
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
   const {owner,target,dest,product}=job;
   if(units(owner,product)<load)return;
   const next=destination(city,owner,target,product,true);
   if(!next||next.dest!==dest)return;
   add(owner,product,-load);owner.lastFreight=product;
   if(dest)dest.stock++;
   else if(city.industry&&Industry.workshop(target))target.input+=load;
   else add(target,product,load);
 }
 return {types,stalls,load,size,units,held,toggle,available,withdraw,add,room,accepts,capacity,bays,pickup,freight,deliver};
})();
