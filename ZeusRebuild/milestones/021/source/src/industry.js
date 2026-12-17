'use strict';
// Local labor, raw-material trips and production. Roads connect workplaces to
// stores. Extractors walk off road, reserving their own deposit or tree.
const Industry=(()=>{
 const {X,Y,N,cell,ground,road,reserved}=Athens;
 const {names,recipes,raw,mint,items}=INDUSTRY;
 const load=Supplies.load,day=50,steps=Settlement.steps,tail=35;
 const districts=['industry','mining','materials','workshops','artisans'];
 const directions=[-N,1,N,-1];
 const distance=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j));
 const ticks=c=>c.settlement.tick;
 const workplace=o=>Object.hasOwn(names,o.kind);
 const workshop=o=>Object.hasOwn(recipes,o.kind);
 const heavy=j=>['cart','freight'].includes(j.kind)&&['wood','marble','sculpture'].includes(j.product);
 const batch=k=>k==='masonry'?800:25;
 const workers={mint:'silverMiner',foundry:'copperMiner',timber:'woodcutter',masonry:'stonecutter',guild:'artisan'};
 const captions={silver:'Silver ore',copper:'Copper ore',wood:'Timber',marble:'Marble quarry'};
 const groups=['Raw materials','Workshops','Construction','Husbandry','Distribution','City services'];
 const sector=o=>raw[o.kind]?0:workshop(o)?1:o.kind==='guild'?2:
   Object.hasOwn(HUSBANDRY.names,o.kind)||o.kind==='dairy'||o.kind==='ranch'?3:
   o.partner||Supplies.types[o.kind]||Athens.vendor(o.kind)?4:5;
 const energy=o=>Math.floor(4*o.staff/Services.demand(o));
 const busy=(d,o)=>d.jobs.filter(j=>j.owner===o);
 const active=(d,o)=>!o.offDuty&&o.access!=null&&!o.burning&&!d.closed.has(o.kind);
 function start(c){
   for(const [k,v] of Object.entries(INDUSTRY.levels[c.level]))c.prices[k]=v.cost;
   const d=c.industry={sites:[],jobs:[],reserved:new Set(),resources:new Map(),felled:new Set(),
     growth:new Map(),priority:groups.map(()=>1),closed:new Set(),minted:0};
   Shrines.start(c);
   // These mineral deposits are scenario additions. Trees are from the
   // supplied Athens terrain and keep their original locations.
   const put=(kind,i,id)=>{
     if(!ground(i)||reserved(c,i))throw Error('Invalid exercise deposit '+i);
     d.reserved.add(i);d.resources.set(i,{kind,id,origin:i});
   };
   for(const [kind,base,points] of [
     ['silver',563,[[83,108],[84,108],[85,109],[85,107],[86,107],[87,108]]],
     ['copper',548,[[94,107],[95,106],[96,107],[96,108],[97,109],[98,109],[99,108],[99,107]]]
   ])for(const [x,y] of points){
     const i=cell(x,y);put(kind,i,'T'+(base+ATHENS.variation[i]%8));
   }
   for(const [n,id] of INDUSTRYART.quarry.entries())
     put('marble',cell(50+n%6,122+Math.floor(n/6)),id);
   sync(c,Settlement.network(c));
 }
 // Equal-priority sites share a shortage proportionally. Whole priority
 // bands are filled in order, and a suspended industry releases its staff.
 function assign(c,sites,available){
   const d=c.industry;
   for(const o of sites)o.staff=0;
   for(const priority of [2,1,0]){
     const band=sites.filter(o=>active(d,o)&&d.priority[sector(o)]===priority);
     let need=band.reduce((sum,o)=>sum+Services.demand(o),0);
     for(const o of band){
       const n=Services.demand(o);
       o.staff=need?Math.min(n,Math.round(available*n/need)):0;
       available-=o.staff;need-=n;
     }
   }
 }
 function tune(c,action,key){
   const d=c.industry;
   if(action==='industry'&&Object.hasOwn(names,key)){
     if(d.closed.has(key))d.closed.delete(key);else d.closed.add(key);
   }else if(action==='priority'&&groups[key])d.priority[key]=(d.priority[key]+1)%3;
   else return;
   if(c.settlement.services){
     c.settlement.services.workers=null;Services.staff(c);
     for(const o of d.sites)if(!o.staff)o.working=false;
   }
 }
 function report(c){
   const d=c.industry,s=c.settlement.services,sites=s?.sites||[];
   const levels=['Low','Normal','High'];
   const rows=groups.map((label,i)=>{
     const band=sites.filter(o=>sector(o)===i),need=band.filter(o=>active(d,o)).reduce((n,o)=>n+Services.demand(o),0);
     return {label,need,staff:band.reduce((n,o)=>n+o.staff,0),priority:levels[d.priority[i]]};
   });
   const status=Object.keys(names).map(k=>{
     const list=d.sites.filter(o=>o.kind===k);
     return {k,name:names[k],count:list.length,running:list.filter(o=>o.working).length,closed:d.closed.has(k)};
   });
   const employed=rows.reduce((n,r)=>n+r.staff,0),need=rows.reduce((n,r)=>n+r.need,0);
   const workforce=s?.workers??Math.floor(c.settlement.houses.reduce((n,h)=>n+(h.elite?0:h.residents),0)*.4);
   return {rows,status,employed,need,workforce};
 }
 // Production and storehouse dispatch share this reservation check. A
 // load in transit takes space in the receiving workshop only once.
 function room(c,o,k,arriving=false){
   const recipe=recipes[o.kind];
   if(!o.staff||o.burning||recipe?.input!==k||Supplies.held(c,k))return 0;
   const pending=arriving?0:c.settlement.services.jobs.filter(j=>j.target===o&&!j.returning&&j.product===k)
     .reduce((n,j)=>n+(j.kind==='freight'?load:j.cargo),0);
   return Math.max(0,recipe.capacity-o.input-pending);
 }
 function pass(c,i){
   return road(c,i)||ground(i)&&!reserved(c,i)||c.industry.felled.has(i)&&!reserved(c,i);
 }
 function sync(c,network){
   const d=c.industry,s=c.settlement.services;
   Shrines.sync(c,network);
   d.sites=s?.sites.filter(workplace)||[];
   for(const o of d.sites){
     o.input??=0;o.bins??={};o.work??=0;o.made??=0;o.next??=ticks(c)+10;
     o.working=!!o.staff&&!!o.working;o.stranded=false;
   }
   if(d.site){
     d.site.access=Services.access(d.site,network);
     if(d.shipment&&(!s?.sites.includes(d.shipment.store)||!d.shipment.path.every(i=>network.has(i))||
        (d.shipment.back?d.shipment.path[0]:d.shipment.path.at(-1))!==d.site.access))d.shipment=null;
   }
   d.jobs=d.jobs.filter(j=>{
     if(!d.sites.includes(j.owner))return false;
     const valid=j.owner.access===j.home&&j.path.every(i=>j.owner.kind==='guild'?network.has(i):pass(c,i))&&
       (j.owner.kind!=='guild'||(j.site?d.shrines.includes(j.site)&&j.target===j.site.access:j.target===d.site?.access));
     if(!valid&&j.cargo)receive(j.owner,j.cargo);
     return valid;
   });
 }
 function receive(o,n){
   if(o.kind==='mint'||o.kind==='masonry')o.input+=n;
   else{
     const k=o.kind==='timber'?'wood':'bronze';
     Husbandry.deposit(o,k,n);o.made+=n;
   }
 }
 function pathToWork(c,o){
   const d=c.industry,type=raw[o.kind].resource;
   const taken=new Set(d.jobs.filter(j=>!j.returning).map(j=>j.target));
   const queue=[o.access],parents=new Map([[o.access,null]]);
   for(let p=0;p<queue.length;p++){
     const here=queue[p];
     for(const dir of directions){
       const i=here+dir;
       if(parents.has(i)||distance(o.access,i)>72)continue;
       const resource=type==='wood'?ATHENS.flags[i]===129&&!reserved(c,i)&&!d.felled.has(i):
         d.resources.get(i)?.kind===type;
       if(resource&&!taken.has(i)){
         const path=[];
         for(let j=here;j!=null;j=parents.get(j))path.push(j);
         return {target:i,path:path.reverse()};
       }
       if(pass(c,i)){parents.set(i,here);queue.push(i)}
     }
   }
 }
 function dispatch(c,o){
   const d=c.industry,k=o.kind,model=raw[k],t=ticks(c);
   if(!model||!o.staff||t<o.next)return;
   o.next=t+10;
   const crew=busy(d,o);
   if(crew.length>=model.crew[energy(o)])return;
   // A refused load goes back into the same bins. Keep space until
   // the recipient actually takes it, even when a new crew is ready.
   const cargo=c.settlement.services.jobs.find(j=>j.owner===o&&j.produce)?.cargo||0;
   const pending=cargo+batch(k)*(1+crew.length);
   if(o.stock+o.input+pending>model.capacity)return;
   const trip=pathToWork(c,o);
   o.stranded=!trip&&!crew.length;
   if(!trip){o.next=t+day*4;return}
   d.jobs.push({owner:o,home:o.access,...trip,launch:t,travel:(trip.path.length-1)*steps});
 }
 function move(c,j){
   const o=j.owner,k=o.kind,t=ticks(c);
   if(o.burning)return false;
   // Return along the part already walked. Keep the fractional edge
   // position when turning around. Loaded crews finish their delivery.
   if(!j.returning&&(!o.staff||k==='guild'&&(j.site||c.industry.site).complete)){
     const elapsed=t-j.launch,edge=Math.min(j.path.length-1,Math.ceil(elapsed/steps));
     j.path=j.path.slice(0,edge+1).reverse();j.travel=edge*steps;
     j.launch=t-Math.max(0,j.travel-elapsed);j.recalled=j.returning=true;j.onSite=false;
   }
   const age=t-j.launch;
   if(age<j.travel)return true;
   if(j.recalled)return false;
   if(k==='guild')return j.site?Shrines.assemble(c,j):assemble(c,j);
   if(j.returning){
     if(k==='masonry'&&age<j.travel+tail)return true;
     if(['mint','foundry'].includes(k)&&age<j.travel+12)return true;
     receive(o,j.cargo);return false;
   }
   const work=k==='masonry'?1632:408;
   if(age<j.travel+work)return true;
   if(k==='timber'){
     c.industry.felled.add(j.target);
     c.industry.growth.set(j.target,0);
   }
   j.returning=true;j.cargo=batch(k);j.launch=t;j.path.reverse();
   return true;
 }
 function process(c,o){
   const k=o.kind,r=recipes[k];
   if(!o.staff||o.burning)return;
   if(r){
     if(o.input<r.batch||o.stock)return;
     o.work+=Math.floor(10*o.staff/Services.demand(o));
     if(o.work<r.work)return;
     o.work=0;o.input-=r.batch;o.made+=r.batch;
     Husbandry.deposit(o,r.output,r.batch);
   }else if(k==='mint'&&o.input>=mint.input){
     if(o.work<mint.work){o.work+=mint.rate[energy(o)];return}
     o.work=0;o.input-=mint.input;o.made+=mint.drachmas;
     c.money+=mint.drachmas;c.industry.minted+=mint.drachmas;
   }else if(k==='masonry'&&o.input>=load&&!o.stock){
     o.work+=Math.floor(100*o.staff/Services.demand(o));
     if(o.work<1600)return;
     o.work=0;o.input-=load;o.made+=load;Husbandry.deposit(o,'marble',load);
   }
 }
 function tick(c){
   const d=c.industry,t=ticks(c),calendar=t+c.settlement.calendar;
   if(calendar%day===20)for(const [i,n] of d.growth){
     const next=n+4+((i+Math.floor(calendar/day))&1);
     if(next<255)d.growth.set(i,next);
     else{d.growth.delete(i);d.felled.delete(i)}
   }
   if(d.jobs.length)d.jobs=d.jobs.filter(j=>move(c,j));
   if(d.site)construction(c);
   if(d.shrines.length)Shrines.tick(c,busy);
   for(const o of d.sites){
     if(calendar%day===0)process(c,o);
     if(t%10===0)dispatch(c,o);
     o.working=!!o.staff&&!o.burning&&(
       workshop(o)?o.input>=recipes[o.kind].batch&&!o.stock:
       o.kind==='guild'?!!busy(d,o).length:
       o.kind==='mint'?o.input>=mint.input:o.kind==='masonry'?!!o.input:!!busy(d,o).length);
   }
 }
 // A prepared platform uses the supplied Hermes plan. Each job below
 // models one consignment and advances one component by one stage.
 function platform(c,origin){
   const d=c.industry,cells=[];
   for(let y=0;y<GUILDART.height;y++)for(let x=0;x<GUILDART.width;x++){
     const i=origin+x+y*N;
     if(!ground(i)||reserved(c,i)||road(c,i))throw Error('Obstructed platform');
     cells.push(i);d.reserved.add(i);
   }
   const stages=['marble','wood','wood','marble','marble','marble','sculpture','sculpture'];
   const tasks=GUILDART.parts.filter(p=>!['stairs','floor'].includes(p.kind))
     .flatMap(p=>p.frames.map((id,n)=>({p,id,n}))).map((part,i)=>({...part,k:stages[i]}));
   d.site={origin,cells,tasks,index:0,materials:0,progress:0,complete:false};
 }
 function assemble(c,j){
   const site=c.industry.site;
   j.onSite=true;
   if(site.materials===400){
     site.progress+=j.owner.staff;
     if(site.progress>=4000){
       site.materials=0;site.progress=0;
       if(++site.index===site.tasks.length)site.complete=true;
     }
   }
   return true;
 }
 function construction(c){
   const d=c.industry,s=d.site,t=ticks(c);
   if(d.shipment){
     const trip=d.shipment,{store,path,k}=trip;
     if(t-trip.launch<(path.length-1)*steps+tail)return;
     // Keep the supplies at the source until the ox cart has arrived.
     // A broken road, a closed store or a new order cancels the shipment.
     if(!trip.back){
       if(store.staff&&!Supplies.held(c,k)&&Supplies.units(store,k)>=400){
         Supplies.add(store,k,-400);s.materials=400;
       }
       trip.back=true;trip.launch=t;path.reverse();
     }else d.shipment=null;
   }
   if(s.complete||s.access==null||t%10!==0)return;
   for(const o of d.sites){
     if(o.kind!=='guild'||!o.staff||busy(d,o).length)continue;
     const path=Services.pathTo(c,o.access,s.access);
     if(path)d.jobs.push({owner:o,target:s.access,home:o.access,launch:t,path,travel:(path.length-1)*steps});
   }
   if(d.shipment||s.materials||!d.jobs.some(j=>j.onSite&&j.owner.staff))return;
   const k=s.tasks[s.index].k;
   if(Supplies.held(c,k))return;
   let best;
   for(const store of c.settlement.services?.sites||[]){
     if(!store.staff||Supplies.units(store,k)<400)continue;
     const path=Services.pathTo(c,store.access,s.access);
     if(path&&(!best||path.length<best.path.length))best={store,path,k,launch:t};
   }
   if(best)d.shipment=best;
 }
 function scenery(c,draw){
   const d=c.industry,s=d.site;
   for(const r of d.resources.values())if(!r.sanctuary)draw(r.id,r.origin);
   if(!s||c.overlay==='industry')return;
   const loc=p=>s.origin+p.x+N*p.y;
   for(const p of GUILDART.parts){
     const i=loc(p);
     if(p.kind==='stairs'||p.kind==='floor'){
       draw(s.complete&&p.fire?GUILDART.fire[Math.floor(ticks(c)/4)%12]:p.frames[0],i);
     }else{
       for(let x=0;x<p.size;x++)for(let y=0;y<p.size;y++)draw(GUILDART.floor,i+x+N*y);
     }
   }
   const built=new Map();
   for(const task of s.tasks.slice(0,s.index))built.set(task.p,task.id);
   for(const [p,id] of built)draw(id,loc(p));
 }
 // Each member of an ox team follows the path separately, including turns.
 // Let the leader disappear at the door before the cart clears the road.
 function team(add,path,age,product,ref){
   const end=(path.length-1)*steps;
   for(const [role,gap] of [['oxLeader',0],['ox',16],[product?product+'Cart':'emptyOxCart',tail]]){
     const elapsed=age-gap;
     if(elapsed<0||elapsed>end)continue;
     const p=Settlement.along(path,elapsed);
     if(p.from===p.to&&elapsed)p.dir=Settlement.along(path,elapsed-1).dir;
     const large=product&&product!=='sculpture'&&(ref.k||ref.cargo>200||ref.amount>200);
     add(role,p,gap===tail?Number(!!large):elapsed,ref);
   }
 }
 function travelers(c,add){
   const t=ticks(c),d=c.industry;
   for(const j of c.settlement.services?.jobs||[])if(heavy(j)){
     const loaded=Supplies.loaded(j);
     team(add,j.route,t-j.launch,loaded?j.product:null,j);
   }
   for(const site of d.shrines){
     const cart=site.shipment;
     if(cart)team(add,cart.path,t-cart.launch,cart.back?null:cart.k,cart);
   }
   const convoy=d.shipment;
   if(convoy)team(add,convoy.path,t-convoy.launch,convoy.back?null:convoy.k,convoy);
   if(c.overlay==='supplies')return;
   for(const j of d.jobs){
     const o=j.owner,k=o.kind,age=t-j.launch;
     if(j.returning&&!j.recalled&&k==='masonry'){team(add,j.path,age,'rawMarble',j);continue}
     let role=workers[k],frame=age;
     const p=Settlement.along(j.path,age);
     if(j.recalled){add(role,p,frame,j);continue}
     if(j.returning){
       if(age>=j.travel&&['foundry','mint'].includes(k)){
         role+='Unload';frame=age-j.travel;
       }else role+='Loaded';
     }else if(age>=j.travel){
       frame=Math.floor((age-j.travel)/2);
       if(k==='guild'){
         if((j.site||d.site).materials)role=frame%36<18?'artisanWork':'artisanHammer';
         else frame=0;
         p.dir=1;
       }else{
         role+='Work';p.dir=Settlement.along([p.from,j.target],0).dir;
       }
     }
     add(role,p,frame,j);
   }
 }
 function warnings(c,o){
   if(o.burning)return [];
   const list=[];
   if(o.fire>=800)list.push(963);
   if(o.damage>=800)list.push(964);
   if(c.industry.closed.has(o.kind))list.push(967);
   else if(!o.staff)list.push(965);
   else{
     if(o.staff<Services.demand(o))list.push(966);
     if(o.stranded||workshop(o)&&o.input<recipes[o.kind].batch)list.push(968);
     if(o.stock>=load&&!Husbandry.delivery(c,o))list.push(970);
   }
   return list;
 }
 function siteInfo(c){
   const s=c.industry.site;
   if(!s){
     const o=c.industry.shrines.find(v=>!v.complete)||c.industry.shrines[0];
     return o?Shrines.info(c,o):['Artisans’ Guild','Select a sanctuary under Mythology.'];
   }
   const lines=['Sanctuary of Hermes',s.index+' of '+s.tasks.length+' construction stages complete.'];
   if(s.complete)lines.push('Construction complete.');
   else{
     const {k,p}=s.tasks[s.index];
     lines.push('Next section  /  '+p.kind);
     if(s.access==null)lines.push('Connect a road to the platform.');
     else if(!c.industry.jobs.some(j=>j.onSite&&j.owner.staff))lines.push('Waiting for an artisan.');
     if(s.materials)lines.push('Building  /  '+Math.floor(s.progress/40)+'%');
     else lines.push('Requires '+(k==='sculpture'?'one sculpture':'four loads of '+k)+' from one store.');
   }
   return lines;
 }
 function inspect(c,i){
   const d=c.industry,r=d.resources.get(i);
   if(r)return [captions[r.kind],{silver:'Build a Mint with road access.',copper:'Build a Foundry with road access.',
     marble:'Build a Masonry Shop with road access.'}[r.kind]];
   if(d.site?.cells.includes(i))return siteInfo(c);
   if(d.felled.has(i))return ['Forest','Regrowth '+Math.floor(d.growth.get(i)*100/255)+'%'];
   if(ATHENS.flags[i]===129)return ['Forest','Lumberjacks from a Timber Mill can cut here.'];
 }
 function info(c,o){
   const k=o.kind,d=c.industry,r=recipes[k],lines=[names[k],o.staff+' of '+Services.demand(o)+' workers'];
   if(d.closed.has(k))lines.push('Shut down in Industry Status.');
   else if(o.access==null)lines.push('Connect to the entrance road.');
   else if(!o.staff)lines.push('Waiting for workers.');
   if(r){
     lines.push(items[r.input]+'  '+o.input/load+' loads in stock.  '+r.batch/load+' needed.');
     lines.push(items[r.output]+'  /  '+Math.floor(100*o.work/r.work)+'%');
     if(o.input<r.batch&&Supplies.held(c,r.input))lines.push('Release the stockpile in Distribution.');
     else if(k==='studio'&&o.input<r.batch)lines.push('Suspend Armories to save bronze for sculpture.');
   }else if(k==='guild')lines.push(...siteInfo(c).slice(1));
   else{
     const resource=raw[k].resource;
     lines.push(o.stranded?'No accessible '+captions[resource].toLowerCase()+'.':busy(d,o).length+' teams gathering '+captions[resource].toLowerCase()+'.');
     if(k==='mint')lines.push(o.input+' silver ore. '+o.made+' drachmas minted.',
       'Coin production  /  '+Math.min(100,o.work)+'%');
     if(k==='masonry')lines.push(o.input/load+' loads of uncut marble.');
   }
   if(k!=='guild'&&k!=='mint'){
     const key=r?.output||{foundry:'bronze',timber:'wood',masonry:'marble'}[k];
     lines.push(items[key]+'  /  '+o.made/Supplies.size(key)+' made, '+o.stock/Supplies.size(key)+' waiting.');
     if(o.stock>=load&&!Husbandry.delivery(c,o))lines.push('Check the roads and storage orders.');
   }
   lines.push(Safety.hazard(o));
   return lines;
 }
 function speaker(c,{ref:j,role}){
   if(j.owner&&workplace(j.owner)&&!j.kind){
     const title=j.owner.kind==='guild'?'Artisan':j.owner.kind==='timber'?'Lumberjack':j.owner.kind==='masonry'?'Stonecutter':'Miner';
     return [title,names[j.owner.kind],j.recalled?'Going home.':j.returning?'Returning with materials.':j.onSite?'At the construction site.':
       ticks(c)-j.launch<j.travel?'On the way.':'Gathering raw materials.'];
   }
   return ['Ox cart',j.back||j.returning&&!j.cargo?'Returning empty.':items[j.product||j.k]||role];
 }
 return {start,districts,workplace,workshop,heavy,tail,room,sync,tick,platform,scenery,travelers,
   inspect,info,speaker,warnings,report,assign,tune};
})();
