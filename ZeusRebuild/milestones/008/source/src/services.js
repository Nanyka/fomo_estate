'use strict';
// Food changes hands at delivery points. A building without a road to the
// entrance is excluded from work, even if it is close to another building.
const Services=(()=>{
  const {N,X,Y,cell,road,ground}=Athens;
  const sides=[1,N,-1,-N],load=100,month=800;
  const distance=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j));
  const training={college:['podium','teach'],drama:['theater','rehearse']};
  const performers={podium:'philosopher',theater:'actor'};
  const names={college:'College',podium:'Podium',drama:'Drama School',theater:'Theater',granary:'Granary',food:'Food Vendor',dairy:'Dairy',fountain:'Fountain',
    maintenance:'Maintenance Office',goat:'Goat',agora:'Common Agora',post:'Trading Post'};
  const demand=o=>o.partner?TRADE.needed:DISTRICT.staff[o.kind];
  const roles={freight:'Deliveryman',teach:'Philosopher',rehearse:'Actor',philosopher:'Philosopher',actor:'Actor',buyer:'Food Vendor',peddler:'Peddler',water:'Water bearers',maintenance:'Superintendent',
    cart:'Cheese cart',herd:'Goatherd'};
  function entrances(o){
    const tiles=new Set(o.cells),out=new Set();
    for(const i of tiles)for(const d of sides)if(!tiles.has(i+d))out.add(i+d);
    return [...out];
  }
  function access(o,network){
    const size=Math.sqrt(o.cells.length);
    const preferred=[size,(size-1)+size*N,(size-1)*N-1,-N];
    return [...preferred.map(d=>o.origin+d),...entrances(o)].find(i=>network.has(i))??null;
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
        if(!tree.has(j)&&distance(goat.origin,j)<=16&&(ground(j)||road(city,j))&&!city.occupied.has(j)){
          tree.set(j,i);queue.push(j);
        }
      }
    }
    return null;
  }
  function staff(city){
    const state=city.settlement,s=state.services;
    const workers=Math.floor(state.houses.reduce((n,h)=>n+h.residents,0)*.4);
    if(s.workers===workers)return;
    s.workers=workers;
    const active=s.sites.filter(o=>o.access!=null);
    const need=active.reduce((n,o)=>n+demand(o),0);
    // Approximate employment proportionally while the city has a labor shortage.
    let left=Math.min(need,workers),remaining=need;
    for(const o of s.sites){
      o.staff=0;
      if(o.access==null)continue;
      const jobs=demand(o);
      o.staff=Math.min(jobs,Math.round(left*jobs/remaining));
      left-=o.staff;remaining-=jobs;
    }
  }
  function sync(city,network){
    const state=city.settlement,items=city.orders.flatMap(order=>order.items);
    const sites=items.filter(o=>o.partner||Object.hasOwn(DISTRICT.staff,o.kind));
    const old=state.services;
    if(!sites.length&&!state.houses.some(h=>h.food||h.level===2)){
      state.services=null;return;
    }
    const goats=items.filter(o=>o.kind==='goat');
    const s=state.services={sites,goats,front:new Map(),paths:new Map(),patrols:new Map(),jobs:[],workers:null};
    for(const o of sites){
      o.access=access(o,network);o.stock??=0;o.cooldown??={};
      if(o.kind==='dairy')o.herd=[];
    }
    for(const home of state.houses)for(const i of entrances(home)){
      if(!network.has(i))continue;
      if(!s.front.has(i))s.front.set(i,[]);
      s.front.get(i).push(home);
    }
    for(const goat of goats){
      const dairies=sites.filter(o=>o.kind==='dairy'&&o.herd.length<4);
      const dairy=dairies.sort((a,b)=>distance(goat.origin,a.origin)-distance(goat.origin,b.origin))[0];
      if(!dairy)continue;
      if(goat.graze&&(city.occupied.has(goat.graze.tile)||road(city,goat.graze.tile)))goat.graze=null;
      goat.dairy=dairy;
      goat.route=pasture(city,dairy,goat);
      dairy.herd.push(goat);
    }
    // A canceled shipment goes back to its source. Already delivered food
    // stays in households. Undo never leaves a walker on a deleted path.
    for(const job of old?.jobs||[]){
      const valid=sites.includes(job.owner)&&(!job.target||sites.includes(job.target)||goats.includes(job.target));
      if(valid&&job.route.every(i=>network.has(i)||(job.kind==='herd'&&ground(i)&&(!city.occupied.has(i)||i===job.target.origin))))
        s.jobs.push(job);
      else if(job.cargo){
        const source=job.kind==='buyer'?job.target:job.owner;
        if(sites.includes(source))source.stock+=job.cargo;
      }
    }
    staff(city);
  }
  function start(city,owner,kind,path,target=null,cargo=0){
    const job={kind,owner,target,route:path,launch:city.settlement.tick,cargo,returning:false};
    city.settlement.services.jobs.push(job);
    return job;
  }
  function needed(home,kind,tick){
    if(!home.residents)return false;
    if(kind==='peddler')return home.food<home.residents;
    return (home[kind+'Until']||0)<tick+month/2;
  }
  function patrol(city,o,kind){
    const {services:s,tick}=city.settlement;
    let best=null,score=0;
    for(const [goal,neighbors] of s.front){
      if(!neighbors.some(h=>needed(h,kind,tick)))continue;
      const path=pathTo(city,o.access,goal,true);
      if(!path||path.length>33)continue;
      const homes=new Set();
      for(const tile of path)for(const h of s.front.get(tile)||[])if(needed(h,kind,tick))homes.add(h);
      if(homes.size>score||(homes.size===score&&path.length<best?.length)){
        score=homes.size;best=path;
      }
    }
    return best;
  }
  // A reserved load stays in the source bay until the courier arrives.
  // Removing the road simply releases the reservation.
  function freight(city,o){
    const s=city.settlement.services;
    for(const row of o.rows){
      if(!row.stock||row.export&&row.enabled)continue;
      let choice=null;
      for(const target of s.sites){
        if(!target.staff||target===o)continue;
        const dest=target.rows?.find(r=>r.kind===row.kind&&r.export&&r.enabled);
        let rank;
        if(dest){
          const incoming=s.jobs.filter(j=>j.dest===dest&&!j.returning).length;
          if(Trade.room(target,dest)<=incoming)continue;
          rank=0;
        }else{
          if(!['fish','wheat'].includes(row.kind))continue;
          const queued=s.jobs.filter(j=>j.target===target&&!j.returning&&(j.cargo||j.kind==='freight')).length;
          if(target.kind==='granary'&&target.stock+load*(queued+1)<=DISTRICT.limit)rank=1;
          else if(target.kind==='food'&&target.buying!==false&&target.stock<load&&!queued)rank=2;
          else continue;
        }
        const path=pathTo(city,o.access,target.access);
        if(path&&(!choice||rank<choice.rank||rank===choice.rank&&path.length<choice.path.length))
          choice={target,path,dest,rank};
      }
      if(choice){
        const {target,path,dest}=choice;
        const job=start(city,o,'freight',path,target);
        job.row=row;job.dest=dest;
        return;
      }
    }
  }
  function dispatch(city){
    const {services:s,tick}=city.settlement;
    staff(city);
    for(const o of s.sites){
      if(!o.staff)continue;
      const ready=kind=>(o.cooldown[kind]||0)<=tick&&!s.jobs.some(w=>w.owner===o&&w.kind===kind);
      if(o.partner&&ready('freight'))freight(city,o);
      if(training[o.kind]){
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
      if(performer&&o.showUntil>tick&&ready(performer)){
        const path=patrol(city,o,performer);
        if(path)start(city,o,performer,path);
      }
      if(o.kind==='food'||o.kind==='dairy'){
        const buying=o.kind==='food',kind=buying?'buyer':'cart';
        if(ready(kind)&&(buying?o.buying!==false&&o.stock<load:o.stock>=load)){
          let choice=null;
          for(const store of s.sites){
            if(store.kind!=='granary'||!store.staff)continue;
            const committed=s.jobs.filter(j=>j.target===store&&!j.returning&&(j.kind===kind||!buying&&j.kind==='freight')).length;
            if(buying?store.stock<=committed*load:store.stock+(committed+1)*load>DISTRICT.limit)continue;
            const path=pathTo(city,o.access,store.access);
            if(!path||(buying&&path.length>65))continue;
            if(!choice||path.length<choice.path.length)choice={store,path};
          }
          if(choice){
            if(!buying)o.stock-=load;
            start(city,o,kind,choice.path,choice.store,buying?0:load);
          }
        }
      }
      if(o.kind==='dairy'&&ready('herd')&&o.stock<load*2){
        const goat=o.herd.filter(g=>g.route&&!g.graze&&(g.nextMilk||0)<=tick).sort((a,b)=>(a.nextMilk||0)-(b.nextMilk||0))[0];
        if(goat)start(city,o,'herd',goat.route,goat);
      }
      const kind=({food:'peddler',fountain:'water',maintenance:'maintenance'})[o.kind];
      if(kind&&ready(kind)&&(kind!=='peddler'||o.stock)){
        const path=patrol(city,o,kind);
        if(path)start(city,o,kind,path);
      }
    }
  }
  function visit(city,job,i){
    const {services:s,tick}=city.settlement;
    for(const h of s.front.get(i)||[]){
      if(!h.residents)continue;
      if(job.kind==='peddler'&&job.owner.stock>0&&needed(h,job.kind,tick)){
        const units=Math.min(job.owner.stock,h.residents*2-h.food);
        h.food+=units;job.owner.stock-=units;
        h.lastMeal=tick;h.emptySince=null;
      }else if(['water','maintenance','philosopher','actor'].includes(job.kind))h[job.kind+'Until']=tick+month*2;
    }
  }
  function move(city,job){
    const {tick}=city.settlement;
    const elapsed=tick-job.launch,steps=Settlement.steps;
    if(elapsed%steps!==0)return true;
    const j=Math.min(elapsed/steps,job.route.length-1);
    const {owner:o,kind,target}=job;
    if(!job.returning&&city.blocks.has(job.route[j])&&['peddler','water','maintenance','philosopher','actor'].includes(kind)){
      if(j<2)return false;
      job.route=job.route.slice(0,j).reverse();job.returning=true;job.launch=tick;
      return true;
    }
    visit(city,job,job.route[j]);
    if(j<job.route.length-1)return true;
    if(!job.returning){
      if(kind==='teach'||kind==='rehearse'){
        if(target.staff)target.showUntil=tick+2*month;
        o.cooldown[kind]=tick+Math.ceil(month/3*DISTRICT.staff[o.kind]/Math.max(1,o.staff));
        return false;
      }
      if(kind==='freight'){
        const {row,dest}=job;
        const space=dest?dest.enabled&&Trade.room(target,dest)>0:
          target.kind==='granary'?target.stock+load<=DISTRICT.limit:target.buying!==false&&target.stock<load;
        if(row.stock&&target.staff&&space&&(!row.export||!row.enabled)){
          row.stock--;
          if(dest)dest.stock++;
          else target.stock+=load;
        }
      }else if(kind==='buyer'){
        job.cargo=Math.min(load,target.stock);target.stock-=job.cargo;
      }else if(kind==='cart'){
        target.stock+=job.cargo;job.cargo=0;
      }else if(kind==='herd'){
        target.nextMilk=tick+month;
      }
      job.returning=true;job.launch=tick;job.route=job.route.slice().reverse();
      return true;
    }
    if(kind==='buyer')o.stock+=job.cargo;
    if(kind==='herd')o.stock+=25;
    o.cooldown[kind]=tick+Math.ceil(40*demand(o)/Math.max(1,o.staff));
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
        !city.occupied.has(i)&&!occupied.has(i)&&!road(city,i));
      if(!options.length)continue;
      const tile=options[(Math.floor(tick/340)+g.origin)%options.length];
      g.graze={tile,launch:tick};occupied.add(tile);
    }
  }
  function culture(h,tick){
    // One recent cultural visit satisfies the first Athens culture threshold.
    const visits=Number(h.philosopherUntil>tick)+Number(h.actorUntil>tick);
    return visits*DISTRICT.hovel.culture;
  }
  function tick(city){
    const state=city.settlement,{services:s,tick}=state;
    if(!s)return false;
    if(tick%20===1)dispatch(city);
    if(tick%20===0&&s.goats.length)graze(city);
    if(s.jobs.length)s.jobs=s.jobs.filter(job=>move(city,job));
    if(tick%10)return false;
    let changed=false;
    for(const h of state.houses){
      if(!h.residents)continue;
      // Estimate use from the remaining household stocks in the May save.
      if(h.food&&tick%month===0){
        h.consumption=(h.consumption||0)+h.residents;
        h.food=Math.max(0,h.food-Math.floor(h.consumption/10));
        h.consumption%=10;
        if(!h.food)h.emptySince=tick;
      }
      const qualified=h.food>=DISTRICT.hovel.food&&h.waterUntil>tick&&culture(h,tick)>=DISTRICT.hovel.culture;
      if(qualified)h.lapse=null;
      if(h.food&&h.level===1){
        h.level=2;h.upgraded=tick;changed=true;
      }else if(h.level===2&&qualified&&tick-(h.upgraded||0)>=Settlement.rate*2){
        h.level=3;changed=true;
      }else if(h.level>1&&!h.food&&h.emptySince!=null&&tick-h.emptySince>=month){
        h.level=1;h.residents=Math.min(h.residents,Settlement.capacity);changed=true;
      }else if(h.level===3&&!qualified){
        h.lapse??=tick;
        if(tick-h.lapse>=month){
          h.level=2;h.residents=Math.min(h.residents,DISTRICT.capacity);changed=true;
        }
      }
    }
    return changed;
  }
  function resumeBuyer(city){
    const {services:s,tick}=city.settlement;
    const owner=s.sites.find(o=>o.kind==='food'),store=s.sites.find(o=>o.kind==='granary');
    const path=pathTo(city,owner.access,store.access),buyer=DISTRICT.buyer;
    if(path?.length!==buyer.length+1||path[buyer.step-1]!==cell(...buyer.position))throw Error('Saved market route changed');
    const job=start(city,owner,'buyer',path,store);
    job.launch=tick-(buyer.step-1)*Settlement.steps;
  }
  function travelers(city){
    const {services:s,tick}=city.settlement;
    if(!s)return [];
    return s.jobs.map(job=>{
      const frame=tick-job.launch,path=job.route,index=Math.min(path.length-1,Math.floor(frame/Settlement.steps));
      const from=path[index],to=path[index+1]??from;
      const dx=X(to)-X(from),dy=Y(to)-Y(from);
      const dir=from===to?5:(Math.round(Math.atan2(dx-dy,-dx-dy)*4/Math.PI)+8)%8;
      return {from,to,dir,t:(frame%Settlement.steps)/Settlement.steps,frame,job};
    });
  }
  function report(city){
    const {services:s,houses,tick}=city.settlement;
    const count=kind=>s?.sites.filter(o=>o.kind===kind).reduce((n,o)=>n+o.stock,0)||0;
    return {granary:count('granary'),market:count('food'),dairy:count('dairy'),
      cargo:s?.jobs.reduce((n,j)=>n+j.cargo,0)||0,shacks:houses.filter(h=>h.level===2).length,
      hovels:houses.filter(h=>h.level===3).length,culture:houses.filter(h=>culture(h,tick)>0).length,
      water:houses.filter(h=>h.waterUntil>tick).length,food:houses.reduce((n,h)=>n+h.food,0)};
  }
  return {sync,tick,demand,culture,resumeBuyer,pathTo,travelers,report,names,roles};
})();
