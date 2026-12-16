'use strict';
// Simulation time is independent of browser frame rate and canvas scale.
// At the recorded speed a party advances 15 small steps along each road tile.
const Settlement=(()=>{
  const {N,X,Y,cell,road}=Athens;
  const entry=cell(...ARRIVAL.entry),rate=40,steps=15,capacity=ARRIVAL.capacity;
  const sides=[1,N,-1,-N];
  // One breadth-first traversal serves every destination in the city.
  function network(city){
    const parents=new Map();
    if(!road(city,entry))return parents;
    parents.set(entry,null);
    const queue=[entry];
    for(let n=0;n<queue.length;n++){
      const i=queue[n];
      for(const d of sides){
        const j=i+d;
        if(!parents.has(j)&&road(city,j)&&Math.abs(X(i)-X(j))<=1){
          parents.set(j,i);queue.push(j);
        }
      }
    }
    return parents;
  }
  function route(parents,origin){
    // Use the frontage corners observed on both sides of the Athens street.
    const corners=[2,2*N+1,N-1,-N,2+N,2*N,-1,1-N];
    const access=corners.map(offset=>origin+offset).find(i=>parents.has(i));
    if(access==null)return null;
    const path=[];
    for(let i=access;i!=null;i=parents.get(i))path.push(i);
    path.reverse();
    // Turn off the road and step onto the plot before counting residents.
    const door=cell(X(origin)+Number(X(access)>X(origin)+1),Y(origin)+Number(Y(access)>Y(origin)+1));
    path.push(door);
    return path;
  }
  function create(city,calendar=72){
    city.settlement={tick:0,fraction:0,houses:[],parties:[],calendar,disconnected:0};
    sync(city);
  }
  // Existing travelers keep their route unless undo removed part of it.
  function sync(city){
    const state=city.settlement;
    if(!state)return;
    const parents=network(city);
    const houses=city.orders.flatMap(order=>order.items).filter(item=>item.kind==='house');
    state.houses=houses;
    state.disconnected=0;
    for(const home of houses){
      home.residents??=0;
      home.route=route(parents,home.origin);
      if(!home.route)state.disconnected++;
    }
    const standing=new Set(houses);
    state.parties=state.parties.filter(p=>standing.has(p.home)&&p.home.route&&p.path.slice(0,-1).every(i=>parents.has(i)));
    const reserved=new Set(state.parties.map(p=>p.home));
    const waiting=houses.filter(h=>h.route&&h.residents<capacity&&!reserved.has(h));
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
      const launch=state.tick+109+delay;
      const people=Math.min(capacity-home.residents,home.residents?capacity:sizes.get(home));
      state.parties.push({home,path,people,launch});
      // Reserve remaining spaces. The second group waits for the hut to exist.
      const vacancies=capacity-home.residents-people;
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
    state.tick+=whole;
    state.parties=state.parties.filter(p=>{
      if(state.tick<p.launch+(p.path.length-1)*steps)return true;
      p.home.residents+=p.people;
      return false;
    });
  }
  function status(city){
    const s=city.settlement;
    const population=s.houses.reduce((n,h)=>n+h.residents,0);
    const vacant=s.houses.filter(h=>!h.residents).length;
    const walking=s.parties.filter(p=>s.tick>=p.launch).reduce((n,p)=>n+p.people,0);
    const month=Math.floor((s.calendar+s.tick)/800)+1;
    const date=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][month%12]
      +' '+(800-Math.floor(month/12))+' BC';
    return {population,walking,vacant,date,disconnected:s.disconnected,spaces:s.houses.length*capacity-population};
  }
  function travelers(city){
    const state=city.settlement,out=[];
    for(const p of state.parties){
      const walked=state.tick-p.launch;
      if(walked<0)continue;
      const i=Math.floor(walked/steps),from=p.path[i],to=p.path[i+1];
      const dx=X(to)-X(from),dy=Y(to)-Y(from);
      const dir=(Math.round(Math.atan2(dx-dy,-dx-dy)*4/Math.PI)+8)%8;
      // The first moving step uses pose zero. Use the same pose while waiting for it.
      out.push({from,to,t:(walked%steps)/steps,dir,frame:Math.max(0,walked-1),people:p.people});
    }
    return out;
  }
  return {create,sync,advance,status,travelers,entry,rate,capacity};
})();
