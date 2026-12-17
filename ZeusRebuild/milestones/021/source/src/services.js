'use strict';
// Food changes hands at delivery points. A building without a road to the
// entrance is excluded from work, even if it is close to another building.
const Services=(()=>{
  const {N,X,Y,cell,road,ground}=Athens;
  const sides=[1,N,-1,-N],load=100,month=800;
  const distance=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j));
  const training={college:['podium','teach'],drama:['theater','rehearse'],gym:['stadium','train']};
  const performers={podium:'philosopher',theater:'actor',stadium:'competitor'};
  const farms=typeof HUSBANDRY==='undefined'?{}:HUSBANDRY.levels[1];
  const industry=typeof INDUSTRY==='undefined'?{}:INDUSTRY.levels[1];
  const distribution=typeof DISTRIBUTION==='undefined'?{}:DISTRIBUTION.levels[1];
  const residential=typeof RESIDENTIAL==='undefined'?{}:RESIDENTIAL.levels[1].facilities;
  const names={...(typeof RESIDENTIAL==='undefined'?{}:RESIDENTIAL.names),...(typeof DISTRIBUTION==='undefined'?{}:DISTRIBUTION.names),...(typeof INDUSTRY==='undefined'?{}:INDUSTRY.names),...(typeof HUSBANDRY==='undefined'?{}:HUSBANDRY.names),store:GOODS.labels.store,fleece:GOODS.labels.fleece,wine:GOODS.labels.wine,college:'College',podium:'Podium',drama:'Drama School',theater:'Theater',granary:'Granary',food:'Food Vendor',dairy:'Dairy',fountain:'Fountain',
    infirmary:'Infirmary',watch:'Watchpost',maintenance:'Maintenance Office',goat:'Goat',agora:'Common Agora',post:'Trading Post'};
  const safetySite=o=>o.kind==='infirmary'||o.kind==='watch';
  const demand=o=>o.partner?TRADE.needed:safetySite(o)?o.jobsNeeded??SAFETY.levels[1].buildings[o.kind].staff:
    GOODS.staff[o.kind]??DISTRICT.staff[o.kind]??o.jobsNeeded??farms[o.kind]?.staff??industry[o.kind]?.staff??distribution[o.kind]?.staff??residential[o.kind]?.staff??(typeof SHRINEART!=='undefined'&&SHRINEART.levels[1][o.kind]?.staff||undefined)??(typeof SAFETY!=='undefined'?SAFETY.levels[1].buildings[o.kind]?.staff:undefined);
  const roles={tax:'Clerk',athlete:'Athlete',competitor:'Competitor',train:'Competitor',freight:'Deliveryman',teach:'Philosopher',rehearse:'Actor',philosopher:'Philosopher',actor:'Actor',buyer:'Food Vendor',peddler:'Peddler',water:'Water bearers',maintenance:'Superintendent',
    healer:'Healer',watchman:'Watchman',fireman:'Superintendent',cart:'Cheese cart',herd:'Goatherd'};
  function entrances(o){
    const tiles=new Set(o.cells),out=new Set();
    for(const i of tiles)for(const d of sides)if(!tiles.has(i+d))out.add(i+d);
    return [...out];
  }
  function access(o,network){
    const size=Math.sqrt(o.cells.length);
    const preferred=Number.isInteger(size)?[size,(size-1)+size*N,(size-1)*N-1,-N]:[];
    return [...preferred.map(d=>o.origin+d),...entrances(o)].map(i=>network.verges?.get(i)??i).find(i=>network.has(i))??null;
  }
  function pathTo(city,start,goal,roaming=false){
    if(start==null||goal==null)return null;
    const cache=roaming?city.settlement.services.patrols:city.settlement.services.paths;
    if(!cache.has(start))cache.set(start,Settlement.network(city,start,roaming));
    const tree=cache.get(start);
    if(!tree.has(goal))return null;
    const path=[];
    for(let i=goal;i!=null;i=tree.get(i))path.push(i);
    return path.reverse();
  }
  // Herdsmen can leave the road to reach a grazing tile. Search from the goat
  // to the nearest road in the same network, then trace the road to its Dairy.
  function pasture(city,dairy,goat){
    if(dairy.access==null)return null;
    const tree=new Map([[goat.origin,null]]),queue=[goat.origin];
    for(let k=0;k<queue.length;k++){
      const i=queue[k];
      if(road(city,i)){
        const path=pathTo(city,dairy.access,i);
        if(!path)continue;
        for(let j=tree.get(i);j!=null;j=tree.get(j))path.push(j);
        return path;
      }
      for(const d of sides){
        const j=i+d;
        if(!tree.has(j)&&distance(goat.origin,j)<=16&&(ground(j)||road(city,j))&&!Athens.reserved(city,j)){
          tree.set(j,i);queue.push(j);
        }
      }
    }
    return null;
  }
  function staff(city){
    const state=city.settlement,s=state.services;
    const workers=Math.floor(state.houses.reduce((n,h)=>n+(h.elite?0:h.residents),0)*.4);
    if(s.workers===workers)return;
    s.workers=workers;
    if(city.industry)return Industry.assign(city,s.sites,workers);
    const active=s.sites.filter(o=>o.access!=null&&!o.burning);
    const need=active.reduce((n,o)=>n+demand(o),0);
    // Approximate employment proportionally while the city has a labor shortage.
    let left=Math.min(need,workers),remaining=need;
    for(const o of s.sites){
      o.staff=0;
      if(o.access==null||o.burning)continue;
      const jobs=demand(o);
      o.staff=Math.min(jobs,Math.round(left*jobs/remaining));
      left-=o.staff;remaining-=jobs;
    }
  }
  function sync(city,network){
    const state=city.settlement,items=city.orders.flatMap(order=>order.items);
    const sites=items.filter(o=>o.partner||city.war&&(Military.reference(o)||o.sanctuary&&o.complete)||city.residential&&residential[o.kind]?.staff||city.distribution&&distribution[o.kind]?.staff||city.industry&&industry[o.kind]||city.farms&&farms[o.kind]?.staff||safetySite(o)||Object.hasOwn(GOODS.staff,o.kind)||Object.hasOwn(DISTRICT.staff,o.kind));
    const old=state.services;
    if(!sites.length&&!state.houses.some(h=>h.food||h.fleece||h.level>=2)){
      state.services=null;return;
    }
    const goats=items.filter(o=>o.kind==='goat');
    const s=state.services={sites,goats,front:new Map(),paths:new Map(),patrols:new Map(),jobs:[],workers:null};
    for(const o of sites){
      if(city.residential&&residential[o.kind])o.jobsNeeded=Residential.model(city).facilities[o.kind].staff;
      if(city.distribution&&distribution[o.kind])o.jobsNeeded=DISTRIBUTION.levels[city.level][o.kind].staff;
      if(city.industry&&industry[o.kind])o.jobsNeeded=INDUSTRY.levels[city.level][o.kind].staff;
      if(city.farms&&farms[o.kind])o.jobsNeeded=HUSBANDRY.levels[city.level][o.kind].staff;
      if(safetySite(o)||city.war&&Military.reference(o))o.jobsNeeded=SAFETY.levels[city.level??1].buildings[o.kind].staff;
      o.access=access(o,network);o.stock??=0;o.cooldown??={};
      if(o.kind==='dairy')o.herd=[];
      if(Athens.vendor(o.kind))o.stalls=sites.filter(v=>v.market===o.market);
    }
    for(const home of state.houses)for(const i of new Set(entrances(home).map(j=>network.verges?.get(j)??j))){
      if(!network.has(i))continue;
      if(!s.front.has(i))s.front.set(i,[]);
      s.front.get(i).push(home);
    }
    for(const goat of goats){
      const dairies=sites.filter(o=>o.kind==='dairy'&&o.herd.length<city.dairyLimit);
      const dairy=dairies.sort((a,b)=>distance(goat.origin,a.origin)-distance(goat.origin,b.origin))[0];
      if(!dairy)continue;
      if(goat.graze&&(Athens.reserved(city,goat.graze.tile)||road(city,goat.graze.tile)))goat.graze=null;
      goat.dairy=dairy;
      goat.route=pasture(city,dairy,goat);
      dairy.herd.push(goat);
    }
    // A canceled shipment goes back to its source. Already delivered food
    // stays in households. Undo never leaves a walker on a deleted path.
    for(const job of old?.jobs||[]){
      const valid=sites.includes(job.owner)&&!job.owner.burning&&(!job.target||sites.includes(job.target)||goats.includes(job.target));
      if(valid&&job.route.every(i=>network.has(i)||job.fetch&&Supplies.open(city,i)||(job.kind==='herd'&&ground(i)&&(!Athens.reserved(city,i)||i===job.target.origin))))
        s.jobs.push(job);
      else if(job.cargo){
        const source=job.kind==='buyer'?job.target:job.owner;
        if(job.kind==='buyer'){
          // A refill may have occupied the bay during the return walk.
          // In that case leave the collected load at the buyer's stall.
          const space=source.kind==='ranch'?Math.max(0,6-source.horses)*load:source.partner?Trade.room(source,source.rows.find(r=>r.kind===job.product))*load:
            Supplies.room(source,job.product);
          if(space>=job.cargo)Supplies.add(source,job.product,job.cargo);
          else job.owner.stock+=job.cargo;
        }else if(job.produce)Husbandry.deposit(source,job.product,job.cargo);
        else source.stock+=job.cargo;
      }
    }
    staff(city);
  }
  function start(city,owner,kind,path,target=null,cargo=0){
    const job={kind,owner,target,route:path,launch:city.settlement.tick,cargo,returning:false};
    city.settlement.services.jobs.push(job);
    return job;
  }
  function needed(city,home,kind,tick,o){
    if(!home.residents&&!home.elite)return false;
    if(home.elite&&kind==='water')return false;
    if(!home.residents&&kind==='tax')return false;
    if(kind==='peddler')return o.stalls.some(v=>v.staff&&v.stock>0&&
      (home.rules?Residential.need(home,v.kind):
        v.kind==='food'&&home.food<home.residents||v.kind==='fleece'&&Housing.needsFleece(home)));
    if(home.rules&&kind==='tax')return (home.taxUntil||0)<tick+month*1.5;
    return (home[kind+'Until']||0)<tick+month/2;
  }
  function front(city,kind){
    return city.residential&&['peddler','tax','water',...Object.keys(Residential.roles)].includes(kind)?
      city.residential.nearby:city.settlement.services.front;
  }
  function patrol(city,o,kind){
    const {services:s,tick}=city.settlement;
    let best=null,score=0;
    const targets=front(city,kind);
    for(const [goal,neighbors] of targets){
      if(!neighbors.some(h=>needed(city,h,kind,tick,o)))continue;
      const path=pathTo(city,o.access,goal,true);
      if(!path||path.length>33)continue;
      const homes=new Set();
      for(const tile of path)for(const h of targets.get(tile)||[])if(needed(city,h,kind,tick,o))homes.add(h);
      if(homes.size>score||(homes.size===score&&path.length<best?.length)){
        score=homes.size;best=path;
      }
    }
    return best;
  }
  // Staffing bands in the supplied building dispatcher (0x48cfb0, slots
  // 77–82). Each counter must exceed the original daily threshold. A gym
  // trains competitors and sends athletes on the same cycle.
  const venueRoles={...performers,gym:'athlete'};
  const studyRoles={teach:'philosopher',rehearse:'actor',train:'competitor'};
  function culturePeriod(o){
    if(!o.staff||o.burning||o.access==null)return 0;
    const ratio=o.staff/demand(o),index=ratio>=1?0:ratio>=.75?1:ratio>=.5?2:ratio>=.25?3:4;
    if(o.kind==='gym')return [5,6,11,18,31][index];
    if(o.kind==='theater'||o.kind==='stadium')return [4,8,16,30,45][index];
    if(o.kind==='college'||o.kind==='drama'||o.kind==='podium')return [9,16,31,51,101][index];
    return 0;
  }
  // 0x566a90 counts people, including elite families, rather than plots.
  function cultureStats(city){
    const {services:s,houses,tick}=city.settlement,stats={};
    const population=houses.reduce((sum,h)=>sum+h.residents,0);
    for(const [kind,role] of Object.entries(venueRoles)){
      const venues=(s?.sites||[]).filter(o=>o.kind===kind);
      const staffed=venues.filter(o=>culturePeriod(o));
      const covered=houses.reduce((sum,h)=>sum+(h[role+'Until']>tick?h.residents:0),0);
      stats[role]={total:venues.length,staffed:staffed.length,
        active:staffed.filter(o=>kind==='gym'||o.showUntil>tick).length,
        covered,percent:population?Math.floor(100*covered/population):0};
    }
    return stats;
  }
  function sendStudent(city,o){
    const [venue,role]=training[o.kind],{services:s,tick}=city.settlement;
    let choice=null;
    for(const target of s.sites){
      if(target.kind!==venue||!culturePeriod(target)||s.jobs.some(j=>j.target===target&&j.kind===role))continue;
      // 0x491630 / 0x58aad0 weigh distance against remaining performance
      // time. Prefer an idle venue to one that has just been supplied.
      const days=Math.max(0,Math.ceil(((target.showUntil||0)-tick)/50));
      if(days>24)continue;
      const path=pathTo(city,o.access,target.access);
      if(!path)continue;
      const cost=path.length-1+days*2;
      if(!choice||cost<choice.cost)choice={target,path,cost};
    }
    if(choice)start(city,o,role,choice.path,choice.target);
  }
  // Roam for about 34 tiles (0xc00 / 6 / 15). Follow a street around
  // corners, turn back at dead ends, then take the shortest open way home.
  // Junction choices use tile variation and step number. Initial direction
  // alternates on successive trips to serve both sides of a long street.
  function cultureRoute(city,o){
    const start=o.access;
    if(city.blocks.has(start))return null;
    const path=[start],turn=o.cultureTrips||0;
    for(let n=0;n<34;n++){
      const here=path[n];
      if(n>=18&&here===start)break;
      const dirs=sides.filter(d=>road(city,here+d)&&!city.blocks.has(here+d));
      if(!dirs.length)break;
      let next;
      if(!n)next=dirs[turn%dirs.length];
      else if(dirs.length===1)next=dirs[0];
      else if(dirs.length===2)next=dirs.find(d=>here+d!==path[n-1]);
      else{
        const first=((ATHENS.variation[here]+n+1)&6)>>1;
        const exits=[];
        for(let i=0;i<4;i++){
          const dir=sides[(first+i+3)&3];
          if(dirs.includes(dir)&&here+dir!==path[n-1])exits.push(dir);
        }
        // Rotate the available exits on repeat visits to the same junction.
        const branches=o.branches??=new Map(),key=here*4+sides.indexOf(path[n-1]-here);
        const count=branches.get(key)||0;
        next=exits[count%exits.length];branches.set(key,count+1);
      }
      path.push(here+next);
    }
    if(path.length<2)return null;
    const back=pathTo(city,start,path.at(-1),true);
    if(!back)return null;
    o.cultureTrips=turn+1;
    return path.concat(back.reverse().slice(1));
  }
  function cultureDispatch(city){
    const {services:s,tick}=city.settlement;
    staff(city);
    for(const o of s.sites){
      if(!training[o.kind]&&!performers[o.kind])continue;
      const period=culturePeriod(o),role=venueRoles[o.kind];
      if(!period||performers[o.kind]&&!(o.showUntil>tick))continue;
      const busy=role&&s.jobs.some(j=>j.owner===o&&j.kind===role);
      if(busy&&o.kind!=='gym')continue;
      o.cultureDays=(o.cultureDays||0)+1;
      if(o.cultureDays<period)continue;
      o.cultureDays=0;
      if(training[o.kind])sendStudent(city,o);
      if(role&&!busy){
        const path=cultureRoute(city,o);
        if(path)start(city,o,role,path).round=true;
      }
    }
  }
  function dispatch(city){
    const {services:s,tick}=city.settlement;
    staff(city);
    for(const o of s.sites){
      if(!o.staff||o.burning)continue;
      const ready=kind=>(o.cooldown[kind]||0)<=tick&&!s.jobs.some(w=>w.owner===o&&w.kind===kind);
      if(city.safety&&Safety.roles[o.kind]){
        const role=Safety.roles[o.kind];
        if(tick%50||!ready(role))continue;
        if(Safety.ready(o,role)||role==='maintenance'&&city.safety.fires.size){
          const plan=Safety.patrol(city,o,role);
          if(plan){
            const job=start(city,o,role,plan.path);
            job.emergency=plan.fire;o.patrolDelay=0;
          }
        }
        continue;
      }
      if(tick%20!==1)continue;
      if((o.partner||Supplies.types[o.kind])&&ready('freight')){
        const route=Supplies.freight(city,o);
        if(route){
          const job=start(city,o,'freight',route.path,route.target);
          job.product=route.product;job.dest=route.dest;job.fetch=route.fetch;job.amount=route.amount;
        }
      }
      if(!city.residential&&training[o.kind]){
        const [venue,role]=training[o.kind];
        if(ready(role)){
          let choice=null;
          for(const target of s.sites){
            if(target.kind!==venue||!target.staff||target.showUntil>tick+month/2||
              s.jobs.some(j=>j.target===target&&j.kind===role))continue;
            const path=pathTo(city,o.access,target.access);
            if(path&&(!choice||path.length<choice.path.length))choice={path,target};
          }
          if(choice)start(city,o,role,choice.path,choice.target);
        }
      }
      const performer=performers[o.kind];
      if(!city.residential&&performer&&o.showUntil>tick&&ready(performer)){
        const path=patrol(city,o,performer);
        if(path)start(city,o,performer,path);
      }
      if(Athens.vendor(o.kind)&&ready('buyer')&&o.buying!==false){
        const expanded=city.distribution||city.episode;
        const minimum=expanded?(o.kind==='food'?1000:['arms','horse'].includes(o.kind)?300:200):load;
        if(o.stock<minimum&&(o.nextPurchase||0)<=tick){
          const route=Supplies.pickup(city,o);
          if(expanded)o.nextPurchase=tick+200;
          if(route){
            const job=start(city,o,'buyer',route.path,route.store);
            job.product=route.product;job.amount=route.amount;
          }
        }
      }
      if(o.bins&&ready('cart')){
        const trip=Husbandry.delivery(city,o);
        if(trip){
          const {path,target,product,amount}=trip;
          Husbandry.deposit(o,product,-amount);
          const job=start(city,o,'cart',path,target,amount);
          job.product=product;job.produce=true;
        }
      }
      if(o.kind==='dairy'&&ready('cart')&&o.stock>=load){
        let choice=null;
        for(const store of s.sites){
          if(store.kind!=='granary'||!store.staff)continue;
          const committed=s.jobs.filter(j=>j.target===store&&!j.returning&&(j.kind==='cart'||j.kind==='freight')).length;
          if(Supplies.room(store,'cheese')<(committed+1)*load)continue;
          const path=pathTo(city,o.access,store.access);
          if(path&&(!choice||path.length<choice.path.length))choice={store,path};
        }
        if(choice){
          o.stock-=load;start(city,o,'cart',choice.path,choice.store,load);
        }
      }
      if(o.kind==='dairy'&&ready('herd')&&o.stock<load*2){
        const goat=o.herd.filter(g=>g.route&&!g.graze&&(g.nextMilk||0)<=tick).sort((a,b)=>(a.nextMilk||0)-(b.nextMilk||0))[0];
        if(goat)start(city,o,'herd',goat.route,goat);
      }
      // One peddler takes all stocked stalls on the same neighborhood walk.
      const market=Athens.vendor(o.kind);
      const kind=market?'peddler':o.kind==='tax'&&city.residential?.office?'tax':
        ({fountain:'water',maintenance:'maintenance'})[o.kind];
      if(market&&(o.stalls.find(v=>v.staff)!==o||!o.stalls.some(v=>v.staff&&v.stock)))continue;
      if(kind&&ready(kind)){
        const path=patrol(city,o,kind);
        if(path)start(city,o,kind,path);
      }
    }
  }
  function visit(city,job,i){
    const {services:s,tick}=city.settlement;
    if(city.safety&&Safety.roles[job.owner.kind]===job.kind){
      Safety.visit(city,job,i);return;
    }
    // Destination walkers provide the same service as their roaming
    // counterparts en route (0x4d7bd0 and 0x4dfb70). They ignore roadblocks.
    const role=city.residential?studyRoles[job.kind]||job.kind:job.kind;
    if(city.myth?.champion==='hercules'&&Object.hasOwn(Residential.roles,role))Champions.visit(city,role,i);
    for(const h of front(city,role).get(i)||[]){
      if(!h.residents&&!h.elite)continue;
      if(h.rules&&role==='tax'){
        if(h.residents&&city.residential.office){h.taxUntil=tick+2500;h.lastClerk=tick}
        continue;
      }
      // The water carrier (0x4a65a0) and culture walkers both renew
      // six months of coverage within two cells of the road.
      if(h.rules&&(role==='water'||Object.hasOwn(Residential.roles,role))){
        if(role!=='water'||h.residents&&!h.elite)h[role+'Until']=tick+4800;
        continue;
      }
      if(job.kind==='peddler'){
        for(const vendor of job.owner.stalls){
          if(!vendor.staff||vendor.stock<=0)continue;
          if(h.rules){if(vendor.kind==='food'&&Residential.need(h,'food'))h.lastMeal=tick;Residential.sell(h,vendor);continue}
          if(vendor.kind==='food'&&h.food<h.residents){
            const units=Math.min(vendor.stock,h.residents*2-h.food);
            h.food+=units;vendor.stock-=units;
            h.lastMeal=tick;h.emptySince=null;
          }
          if(vendor.kind==='fleece')vendor.stock-=Housing.giveFleece(h,vendor.stock);
        }
      }else if(['water','maintenance','philosopher','actor'].includes(job.kind))h[job.kind+'Until']=tick+month*2;
    }
  }
  function move(city,job){
    if(city.beast?.action==='attack'&&city.beast.target.ref===job)return true;
    const {tick}=city.settlement;
    if(job.stopUntil>tick){job.launch++;return true}
    const steps=Settlement.steps;
    // Assistants reach the stall one by one. Credit each load only on
    // arrival so the peddler can leave while the others are still walking.
    if(job.kind==='buyer'&&job.returning&&job.cargo&&(city.distribution||city.episode)){
      const gap=job.product==='horse'?19:11;
      const home=tick-job.launch-(job.route.length-1)*steps;
      if(home>0&&home%gap===0){
        const qty=Math.min(load,job.cargo);
        job.owner.stock+=qty;job.cargo-=qty;
      }
      if(job.cargo)return true;
      job.owner.cooldown.buyer=tick+40;return false;
    }
    const tail=city.industry&&Industry.heavy(job)?Industry.tail:0;
    const elapsed=tick-job.launch-tail;
    if(elapsed<0||elapsed%steps!==0)return true;
    const j=Math.min(elapsed/steps,job.route.length-1);
    const {owner:o,kind,target}=job;
    if(!job.returning&&!job.emergency&&city.blocks.has(job.route[j])&&['peddler','water','maintenance','watchman','healer','philosopher','actor','athlete','competitor','tax'].includes(kind)){
      if(j<2)return false;
      job.route=job.route.slice(0,j).reverse();job.returning=true;job.launch=tick;
      return true;
    }
    visit(city,job,job.route[j]);
    if(j<job.route.length-1)return true;
    if(job.round)return false;
    if(!job.returning){
      if(job.emergency?.burning){
        if(!Safety.extinguish(city,job,tick))return true;
      }
      if(kind==='teach'||kind==='rehearse'||kind==='train'){
        if(target.staff)target.showUntil=tick+2*month;
        o.cooldown[kind]=tick+Math.ceil(month/3*demand(o)/Math.max(1,o.staff));
        return false;
      }
      if(kind==='freight'){
        if(!job.fetch)Supplies.deliver(city,job);
      }else if(kind==='buyer'){
        const product=job.product;
        if(o.buying!==false&&!Supplies.held(city,product)&&target.staff){
          job.cargo=Math.min(job.amount||load,Supplies.units(target,product));
          if(job.cargo){job.picked=job.cargo;Supplies.add(target,product,-job.cargo)}
        }
      }else if(kind==='cart'){
        if(job.produce){
          Husbandry.unload(city,job);
        }else if(Supplies.room(target,'cheese')>=job.cargo){
          Supplies.add(target,'cheese',job.cargo);job.cargo=0;
        }
      }else if(kind==='herd'){
        target.nextMilk=tick+month;
      }
      job.returning=true;job.launch=tick;job.route=job.route.slice().reverse();
      return true;
    }
    if(job.fetch)Supplies.deliver(city,job);
    if(job.produce)Husbandry.deposit(o,job.product,job.cargo);
    else if(kind==='buyer'||kind==='cart')o.stock+=job.cargo;
    if(kind==='herd')o.stock+=25;
    if(!city.safety||!Safety.roles[o.kind])o.cooldown[kind]=tick+Math.ceil(40*demand(o)/Math.max(1,o.staff));
    return false;
  }
  // Local grazing excursions leave the milking spot clear. A goat that a
  // herdsman is walking toward stays in place until the visit is over.
  function graze(city){
    const {services:s,tick}=city.settlement;
    const occupied=new Set(s.goats.map(g=>g.graze?.tile));
    for(const g of s.goats){
      if(g.graze&&tick-g.graze.launch>=140)g.graze=null;
      if(g.graze||s.jobs.some(j=>j.target===g&&!j.returning))continue;
      if((Math.floor(tick/20)+g.origin)%17!==0)continue;
      const options=sides.map(d=>g.origin+d).filter(i=>(ATHENS.flags[i]&2048)&&ground(i)&&
        !Athens.reserved(city,i)&&!occupied.has(i)&&!road(city,i));
      if(!options.length)continue;
      const tile=options[(Math.floor(tick/340)+g.origin)%options.length];
      g.graze={tile,launch:tick};occupied.add(tile);
    }
  }
  function culture(h,tick){
    if(h.rules)return Residential.culture(h,tick);
    // One recent cultural visit satisfies the first Athens culture threshold.
    const visits=Number(h.philosopherUntil>tick)+Number(h.actorUntil>tick);
    return visits*DISTRICT.hovel.culture;
  }
  function tick(city){
    const state=city.settlement,{services:s,tick}=state;
    if(!s)return false;
    if(city.residential&&(tick+state.calendar)%50===31)cultureDispatch(city);
    if(tick%20===1||city.safety&&tick%50===0)dispatch(city);
    if(tick%20===0&&s.goats.length)graze(city);
    if(s.jobs.length)s.jobs=s.jobs.filter(job=>move(city,job));
    if(city.residential||tick%10)return false;
    let changed=false;
    for(const h of state.houses)if(Housing.tick(h,tick,culture(h,tick)))changed=true;
    return changed;
  }
  function resumeBuyer(city){
    const {services:s,tick}=city.settlement;
    const owner=s.sites.find(o=>o.kind==='food'),store=s.sites.find(o=>o.kind==='granary');
    const path=pathTo(city,owner.access,store.access),buyer=DISTRICT.buyer;
    if(path?.length!==buyer.length+1||path[buyer.step-1]!==cell(...buyer.position))throw Error('Saved market route changed');
    const job=start(city,owner,'buyer',path,store);
    job.product='cheese';job.launch=tick-(buyer.step-1)*Settlement.steps;
  }
  function travelers(city){
    const {services:s,tick}=city.settlement;
    if(!s)return [];
    return s.jobs.map(job=>{
      const frame=tick-job.launch;
      const gap=job.kind==='buyer'&&job.cargo?11:job.kind==='cart'||job.kind==='freight'?10:0;
      const trail=gap?Settlement.along(job.route,frame-gap):null;
      return {...Settlement.along(job.route,frame),trail,frame,job};
    });
  }
  function report(city){
    const {services:s,houses,tick}=city.settlement;
    const count=kind=>s?.sites.filter(o=>o.kind===kind).reduce((n,o)=>n+o.stock,0)||0;
    return {granary:count('granary'),market:count('food'),dairy:count('dairy'),
      cargo:s?.jobs.reduce((n,j)=>n+j.cargo,0)||0,shacks:houses.filter(h=>!h.elite&&h.level===2).length,
      homesteads:houses.filter(h=>!h.elite&&h.level===4).length,qualifying:houses.reduce((n,h)=>n+(!h.elite&&h.level>=4?h.residents:0),0),
      hovels:houses.filter(h=>!h.elite&&h.level===3).length,culture:houses.filter(h=>culture(h,tick)>0).length,
      water:houses.filter(h=>h.waterUntil>tick).length,food:houses.reduce((n,h)=>n+h.food,0)};
  }
  return {access,sync,tick,demand,staff,culture,cultureStats,culturePeriod,resumeBuyer,pathTo,travelers,report,names,roles};
})();
