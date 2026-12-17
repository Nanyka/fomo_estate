'use strict';
// Simulation time is independent of browser frame rate and canvas scale.
// At the recorded speed a party advances 15 small steps along each road tile.
const Settlement=(()=>{
  const {N,X,Y,cell,road}=Athens;
  const entry=cell(...ARRIVAL.entry),rate=40,steps=15,capacity=ARRIVAL.capacity;
  const sides=[1,N,-1,-N];
  const capacityFor=Housing.capacityFor;
  // One breadth-first traversal serves every destination in the city.
  function network(city,start=entry,roaming=false){
    const parents=new Map();
    if(city.festival)parents.verges=city.festival.verges;
    if(!road(city,start)||(roaming&&city.blocks.has(start)))return parents;
    parents.set(start,null);
    const queue=[start];
    for(let n=0;n<queue.length;n++){
      const i=queue[n];
      for(const d of sides){
        const j=i+d;
        if(!parents.has(j)&&(!roaming||!city.blocks.has(j))&&road(city,j)&&Math.abs(X(i)-X(j))<=1){
          parents.set(j,i);queue.push(j);
        }
      }
    }
    return parents;
  }
  function route(parents,origin,elite=false){
    // Use the frontage corners observed on both sides of the Athens street.
    const corners=[2,2*N+1,N-1,-N,2+N,2*N,-1,1-N];
    if(elite){
      corners.length=0;
      for(let d=0;d<4;d++)corners.push(4+d*N,4*N+d,d*N-1,d-N);
    }
    const frontage=corners.map(offset=>origin+offset).find(i=>parents.has(parents.verges?.get(i)??i));
    const access=parents.verges?.get(frontage)??frontage;
    if(access==null)return null;
    const path=[];
    for(let i=access;i!=null;i=parents.get(i))path.push(i);
    path.reverse();
    // Turn off the road and step onto the plot before counting residents.
    const door=elite?cell(Math.min(X(origin)+3,Math.max(X(origin),X(access))),
      Math.min(Y(origin)+3,Math.max(Y(origin),Y(access)))):
      cell(X(origin)+Number(X(access)>X(origin)+1),Y(origin)+Number(Y(access)>Y(origin)+1));
    if(access!==frontage)path.push(frontage);
    path.push(door);
    return path;
  }
  function create(city,calendar=72){
    if(typeof Safety!=='undefined')Safety.start(city);
    city.settlement={tick:0,fraction:0,houses:[],parties:[],calendar,disconnected:0};
    sync(city);
  }
  // Existing travelers keep their route unless undo removed part of it.
  function sync(city,capacityOnly=false){
    const state=city.settlement;
    if(!state)return;
    if(!capacityOnly&&city.festival)Festivals.sync(city);
    const parents=capacityOnly?null:network(city);
    const houses=city.orders.flatMap(order=>order.items).filter(item=>item.kind==='house');
    state.houses=houses;
    state.disconnected=0;
    for(const home of houses){
      home.residents??=0;home.level??=1;home.food??=0;
      if(parents)home.route=route(parents,home.origin,home.elite);
      if(!home.route)state.disconnected++;
    }
    if(parents&&city.residential)Residential.sync(city,parents);
    if(parents)Services.sync(city,parents);
    if(parents&&city.industry)Industry.sync(city,parents);
    if(parents&&city.farms)Husbandry.sync(city);
    if(parents&&city.safety)Safety.sync(city,parents);
    if(parents&&city.trade)Trade.sync(city);
    if(parents&&city.myth)Civic.sync(city,parents);
    if(parents&&city.war)Military.sync(city,parents);
    state.nextArrival=state.tick+1;
    const standing=new Set(houses.filter(h=>!(h.quarantine>state.tick)&&(!h.elite||Residential.eligible(h,state.tick))));
    state.parties=state.parties.filter(p=>standing.has(p.home)&&p.home.route&&p.home.residents<capacityFor(p.home)&&(!parents||p.path.slice(0,-1).every(i=>parents.has(parents.verges?.get(i)??i))));
    const reserved=new Set(state.parties.map(p=>p.home));
    const waiting=houses.filter(h=>standing.has(h)&&h.route&&h.residents<capacityFor(h)&&!reserved.has(h));
    if(!waiting.length)return;
    // In the three-plot recording the middle cart leads, followed by the
    // nearest and then the farthest. Timings for other layouts are estimates.
    const sizes=new Map(waiting.map((h,n)=>[h,waiting.length>3&&n%3===2?1:4]));
    waiting.sort((a,b)=>a.route.length-b.route.length);
    if(waiting.length>=2)[waiting[0],waiting[1]]=[waiting[1],waiting[0]];
    const wave=waiting.length;
    for(let n=0;n<wave;n++){
      const home=waiting[n],path=home.route;
      const delay=n===0?0:n===1?23:63+Math.round((n-2)*Math.min(40,235/Math.max(1,wave-3)));
      const launch=state.tick+(city.war&&Favor.active(city,'aphrodite')?Math.round((109+delay)*.7):109+delay);
      const room=capacityFor(home)-home.residents;
      const people=Math.min(room,home.elite||home.level>=2?4:home.residents?capacity:sizes.get(home));
      state.parties.push({home,path,people,launch});
      // Reserve remaining spaces. The second group waits for the hut to exist.
      const vacancies=room-people;
      if(vacancies){
        const next=Math.max(launch+(path.length-1)*steps+1,launch+443+(n>=2?77:0));
        state.parties.push({home,path,people:vacancies,launch:next});
      }
    }
  }
  function advance(city,seconds){
    const state=city.settlement;
    if(!Number.isFinite(seconds)||seconds<=0)return;
    const exact=seconds*rate+state.fraction;
    const whole=Math.floor(exact+1e-8);
    state.fraction=exact-whole;
    if(!whole)return;
    if(!city.residential&&!city.farms&&!state.services&&!city.beast&&!city.myth&&!city.safety?.sites.length){
      state.tick+=whole;
      receive(city);
      return;
    }
    // Interleave worker visits, household consumption and immigration at fixed
    // ticks, including at 4× speed and during deterministic replay.
    for(let i=0;i<whole;i++){
      state.tick++;
      if(city.beast)Minotaur.engage(city);
      if(state.tick>=state.nextArrival)receive(city);
      if(Services.tick(city))sync(city,true);
      if(city.farms)Husbandry.tick(city);
      if(city.industry)Industry.tick(city);
      if(city.distribution)Distribution.tick(city);
      if(city.residential)Residential.tick(city);
      if(city.safety)Safety.tick(city);
      if(city.war){Military.tick(city);Favor.tick(city)}
      if(city.games)Games.tick(city);
      if(city.trade)Trade.tick(city);
      const engaged=city.myth&&Hero.tick(city);
      if(city.beast&&!engaged)Chronicle.advance(city);
      if(city.episode&&(state.tick+state.calendar)%800===0)Goals.check(city);
    }
  }
  function receive(city){
    const state=city.settlement;
    state.nextArrival=Infinity;
    const arrived=[];
    state.parties=state.parties.filter(p=>{
      const end=p.launch+(p.path.length-1)*steps;
      if(state.tick<end){
        state.nextArrival=Math.min(state.nextArrival,end);
        return true;
      }
      if(p.home.elite){
        if(!Residential.eligible(p.home,state.tick)){p.home.ready=false;return false}
        p.home.level=Math.max(1,p.home.level);city.residential.dirty=true;
      }
      arrived.push(p.home);
      p.home.residents=Math.min(capacityFor(p.home),p.home.residents+p.people);
      return false;
    });
    // A plot can evolve with the second group of hut residents already
    // en route. Schedule the extra shack vacancies after that group arrives.
    if(arrived.some(h=>h.residents<capacityFor(h)&&!state.parties.some(p=>p.home===h)))sync(city,true);
  }
  function status(city){
    const s=city.settlement;
    const population=s.houses.reduce((n,h)=>n+h.residents,0);
    const vacant=s.houses.filter(h=>!h.residents&&!(h.quarantine>s.tick)).length;
    const walking=s.parties.filter(p=>s.tick>=p.launch).reduce((n,p)=>n+p.people,0);
    const month=Math.floor((s.calendar+s.tick)/800)+1;
    const date=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][month%12]
      +' '+(800-Math.floor(month/12))+' BC';
    return {population,walking,vacant,date,disconnected:s.disconnected,spaces:s.houses.reduce((n,h)=>n+(h.quarantine>s.tick?0:capacityFor(h)-h.residents),0)};
  }
  // Sample the path itself, so a following figure stays on the previous
  // leg until it reaches the corner. One tile takes exactly 15 steps.
  function along(path,elapsed){
    if(elapsed<0||!path.length)return null;
    const i=Math.min(Math.floor(elapsed/steps),path.length-1);
    const from=path[i],to=path[i+1]??from;
    const dx=X(to)-X(from),dy=Y(to)-Y(from);
    const dir=from===to?5:(Math.round(Math.atan2(dx-dy,-dx-dy)*4/Math.PI)+8)%8;
    return {from,to,t:from===to?0:elapsed%steps/steps,dir};
  }
  function travelers(city){
    const state=city.settlement,out=[];
    for(const p of state.parties){
      const walked=state.tick-p.launch;
      if(walked<0)continue;
      // The first moving step uses pose zero. Use the same pose while waiting for it.
      out.push({...along(p.path,walked),trail:along(p.path,walked-11),frame:Math.max(0,walked-1),people:p.people,elite:!!p.home.elite});
    }
    return out;
  }
  return {create,sync,advance,status,along,travelers,entry,rate,steps,capacity,capacityFor,network};

})();
