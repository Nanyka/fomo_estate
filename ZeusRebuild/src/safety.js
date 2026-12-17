'use strict';
// Time in the original safety scheduler advances sixteen times per month.
// The city clock uses 800 ticks per month. All randomness is local to a city.
const Safety=(()=>{
 const {N,X,Y,road}=Athens,T=SAFETY.text;
 const roles={infirmary:'healer',watch:'watchman',maintenance:'maintenance'};
 const model=c=>SAFETY.levels[c.level??1];
 const clamp=(n,max=100,min=0)=>Math.max(min,Math.min(max,n));
 const dist=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j));
 const threshold=(table,n)=>table.find(([upper])=>n<upper)?.[1]??0;
 const name=o=>o.kind==='house'?Housing.name(o):Services.names[o.kind]||Civic.names[o.kind]||'Building';
 function roll(s,n){
   s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
   return Math.floor(s.seed*n/4294967296);
 }
 function start(c){
   c.safety={sites:[],near:new Map(),actors:[],seed:0xa714ab,serial:0,health:80,target:80,
     feeling:60,unlocked:false,plagues:[],lost:0,extinguished:0,burned:0,collapsed:0,
     arrests:0,crimes:0,news:null,events:[],fires:new Set()};
 }
 function note(c,label,site){
   const s=c.safety;
   s.news={label,tick:c.settlement.tick,site};
   s.events.push(s.news);
   if(s.events.length>16)s.events.shift();
 }
 function sync(c,network){
   const s=c.safety,table=model(c).buildings;
   s.sites=c.orders.flatMap(g=>g.items).filter(o=>{
     const v=table[o.kind];
     return o.kind==='house'||v&&(v.fire||v.damage||roles[o.kind]);
   });
   s.near=new Map();s.fires=new Set();
   // Count every footprint tile in the five-by-five visit window. A large
   // building can receive several reductions from a single passing walker.
   for(const o of s.sites){
     o.fire??=0;o.damage??=0;o.serial??=++s.serial;
     s.serial=Math.max(o.serial,s.serial);
     if(o.kind==='house'){o.healer??=0;o.crime??=0}
     if(o.burning)s.fires.add(o);
     for(const tile of o.cells)for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
       const i=tile+y*N+x;
       if(!network.has(i))continue;
       if(!s.near.has(i))s.near.set(i,[]);
       s.near.get(i).push(o);
     }
   }
   s.actors=s.actors.filter(a=>a.route.every(i=>road(c,i)));
   for(const j of c.settlement.services?.jobs||[])if(j.emergency&&!s.fires.has(j.emergency))j.emergency=null;
 }
 function ready(o,role){
   const ratio=o.staff/Services.demand(o);
   const bracket=ratio>=1?0:ratio>=.75?1:ratio>=.5?2:ratio>=.25?3:4;
   const delay=role==='healer'?[4,8,16,30,45]:[1,2,4,8,16];
   o.patrolDelay=(o.patrolDelay||0)+1;
   return o.patrolDelay>=delay[bracket];
 }
 const closeEnough=(from,to)=>Math.max(Math.abs(X(from)-X(to)),Math.abs(Y(from)-Y(to)))<=25;
 function patrol(c,o,role){
   const {safety:s,settlement:{tick,services}}=c;
   let best,score=-1;
   if(role==='maintenance'&&s.fires.size){
     for(const fire of s.fires){
       if(!closeEnough(o.access,fire.origin)||services.jobs.some(j=>j.emergency===fire))continue;
       for(const [i,nearby] of s.near){
         if(!nearby.includes(fire))continue;
         const path=Services.pathTo(c,o.access,i);
         if(!path||path.length>65)continue;
         const value=(fire.cells.some(t=>dist(t,i)===1)?100:0)-path.length;
         if(!best||value>score){best={path,fire};score=value}
       }
     }
     if(best)return best;
   }
   // The route choice is an approximation. Prefer a round serving neglected
   // buildings, turn back at roadblocks and alternate between street ends.
   for(const [i,nearby] of s.near){
     if(!nearby.some(v=>role==='maintenance'||v.residents))continue;
     const path=Services.pathTo(c,o.access,i,true);
     if(!path||path.length>33)continue;
     const seen=new Set();
     let value=0,priority=0;
     for(const j of path)for(const v of s.near.get(j)||[]){
       if(seen.has(v)||role!=='maintenance'&&!v.residents)continue;
       seen.add(v);
       const last=v[role+'Visit']??-1600;
       const risk=role==='maintenance'?Math.max(v.fire,v.damage)/100:role==='healer'?(96-v.healer)/24:v.crime/10;
       priority=Math.max(priority,risk+(tick-last)/200);
       value+=.1+risk/25;
     }
     value+=priority+path.length*.001;
     if(value>score){score=value;best={path}}
   }
   return best;
 }
 function visit(c,job,i){
   const {tick}=c.settlement;
   const reduction=model(c).buildings[job.owner.kind].riskReducer;
   for(const v of c.safety.near.get(i)||[]){
     if(v.burning)continue;
     if(job.kind==='maintenance'){
       v.fire=Math.max(0,v.fire-reduction);
       v.damage=Math.max(0,v.damage-reduction);
       v.maintenanceUntil=tick+1600;
     }else if(!v.residents)continue;
     else if(job.kind==='healer')v.healer=96;
     else if(job.kind==='watchman')v.crime=clamp(v.crime-reduction,100,(v.elite?v.rules[v.level]:model(c).houses[v.level]).crimeBase);
     v[job.kind+'Visit']=tick;
   }
 }
 function extinguish(c,j,now){
   const fire=j.emergency;
   j.spraying??=now;
   if(now-j.spraying<45)return false;
   fire.fire=0;fire.burning=null;fire.damage=0;
   c.safety.fires.delete(fire);
   c.safety.extinguished++;c.settlement.services.workers=null;
   note(c,'Fire extinguished at '+name(fire)+'.',fire.origin);
   j.spraying=null;j.emergency=null;
   return true;
 }
 function ignite(c,o){
   if(o.burning)return;
   o.burning={since:c.settlement.tick,phase:1};o.fire=1000;
   c.safety.fires.add(o);
   const services=c.settlement.services;
   if(services){
     services.workers=null;o.staff=0;
     // A superintendent on the road can divert immediately, including
     // across a roadblock. Preserve the path back to the office.
     let best;
     for(const j of services.jobs){
       if(j.kind!=='maintenance'||j.emergency||j.owner===o||c.beast?.target?.ref===j)continue;
       const elapsed=c.settlement.tick-j.launch;
       const pos=Settlement.along(j.route,elapsed);
       if(!pos||!closeEnough(pos.from,o.origin))continue;
       const idx=Math.min(Math.floor(elapsed/Settlement.steps),j.route.length-1);
       for(const [i,list] of c.safety.near){
         if(!list.includes(o))continue;
         const path=Services.pathTo(c,pos.from,i);
         if(!path||path.length>65||best&&path.length>=best.path.length)continue;
         const prefix=j.returning?j.route.slice(idx+1).reverse():j.route.slice(0,idx);
         best={j,path,prefix};
       }
     }
     if(best){
       const {j,prefix,path}=best;
       j.route=prefix.concat(path);j.returning=false;
       j.launch=c.settlement.tick-prefix.length*Settlement.steps;j.emergency=o;
     }
     services.jobs=services.jobs.filter(j=>j.owner!==o);
   }
   note(c,'Fire at '+name(o)+'!',o.origin);
 }
 function ruin(c,o,burned){
   const s=c.safety,label=name(o);
   if(!Athens.destroy(c,o))return;
   if(burned)s.burned++;else s.collapsed++;
   s.dust={cells:o.cells,start:c.settlement.tick};
   note(c,label+(burned?' burned down.':' collapsed.'),o.origin);
 }
 function hazards(c){
   const s=c.safety,levels=model(c),cohort=roll(s,8);
   for(const o of s.sites){
     const home=o.kind==='house',v=o.elite?o.rules[o.level]:home?levels.houses[o.level]:levels.buildings[o.kind];
     if(o.burning){
       if(o.burning.since===c.settlement.tick)continue;
       if(++o.burning.phase>16)ruin(c,o,true);
       else if(o.burning.phase%8===0){
         // Regular climate. Try one neighboring structure on a spread check.
         const adjacent=s.sites.filter(v=>!v.burning&&o!==v&&levels.buildings[v.kind]?.fire&&
           (v.kind!=='house'||v.residents)&&v.cells.some(i=>o.cells.some(j=>dist(i,j)===1)));
         if(adjacent.length&&roll(s,4)===0)ignite(c,adjacent[roll(s,adjacent.length)]);
       }
       continue;
     }
     const wasHigh=Math.max(o.damage,o.fire)>800;
     if((home&&o.level<=2)||(ATHENS.flags[o.origin]&0x10000))o.damage=0;
     else o.damage+=v.damage;
     if(o.damage>=1000){ruin(c,o,false);continue}
     if(home&&!o.residents){o.fire=0;continue}
     if(((ATHENS.variation[o.origin]+o.serial)&7)===cohort&&v.fire)o.fire+=v.fire*(1+roll(s,5));
     if(c.war&&Favor.active(c,'hephaestus'))o.fire=0;
     if(o.fire>=1000)ignite(c,o);
     else if(!wasHigh&&Math.max(o.fire,o.damage)>800&&!s.fires.size)
       note(c,name(o)+(o.fire>o.damage?' at risk of fire.':' is close to collapse.'),o.origin);
   }
 }
 function count(c){
   const s=c.safety;
   let people=0,well=0,fed=0,houses=0,visited=0,guarded=0,isolated=0,unrest=0;
   for(const h of c.settlement.houses){
     if(h.quarantine>c.settlement.tick)isolated++;
     if(!h.residents)continue;
     people+=h.residents;houses++;
     if(h.healer){well+=h.residents;visited++}
     if(h.fed)fed+=h.residents;
     if(h.watchmanVisit>c.settlement.tick-1600)guarded++;
     unrest+=h.crime;
   }
   return {houses,people,visited,guarded,isolated,well,fed,unrest:Math.round(unrest/(houses||1)),
     coverage:Math.floor(visited*100/(houses||1)),nourished:Math.floor(fed*100/(people||1)),
     risks:s.sites.filter(o=>Math.max(o.fire,o.damage)>800).length};
 }
 function monthEnd(c){
   const s=c.safety;
   for(const h of c.settlement.houses){
     h.fed=!!h.residents&&!!(h.ate||h.food>=Math.ceil(h.residents/10));
     h.ate=false;
   }
   const {people,fed,well}=count(c);
   s.target=people?clamp(Math.floor(50*(well+fed)/people)+threshold(SAFETY.bonus,people)):80;
   s.crimes=0;
 }
 function outbreak(c){
   const {settlement:state,safety:s}=c;
   const month=Math.floor((state.calendar+state.tick)/800),year=Math.floor(month/12);
   const rate=threshold(SAFETY.plague,s.health);
   if(!rate||s.plagues.at(-1)===month)return;
   const cap=Math.ceil(rate*384/10000);
   const recent=s.plagues.filter(m=>Math.floor(m/12)>=year-1);
   if(recent.length>=cap||recent.filter(m=>Math.floor(m/12)===year).length>=Math.ceil(cap/2)||roll(s,10000)>=rate)return;
   const occupied=state.houses.filter(h=>h.residents&&!(h.quarantine>state.tick));
   const score=h=>h.healer+(h.fed?20:0);
   const candidates=occupied.sort((a,b)=>score(a)-score(b)).slice(0,Math.floor(occupied.length*2/5));
   let quota=Math.floor(occupied.length/5);
   if(!quota)return;
   s.plagues.push(month);
   for(let i=0;i<candidates.length&&quota;i++){
     if(candidates.length-i>quota&&roll(s,2))continue;
     const h=candidates[i];
     infect(c,h,i<4);quota--;
   }
   Settlement.sync(c,true);
 }
 function infect(c,h,shows){
   const deaths=Math.trunc(h.residents*SAFETY.loss[c.level??1]);
   h.residents-=deaths;c.safety.lost+=deaths;
   h.quarantine=c.settlement.tick+1600;
   if(shows)emerge(c,h,'plagued');
   note(c,'Plague! A house is quarantined.',h.origin);
 }
 function sentiment(c){
   const {safety:s,settlement:state}=c;
   const {people,fed}=count(c);
   if(people>=350)s.unlocked=true;
   // Approximate sentiment using the systems currently simulated in Athens.
   // Wages, levies and absence on campaign are not modeled.
   const work=state.services?.sites.reduce((n,o)=>n+o.staff,0)||0;
   const jobs=Math.min(1,work/Math.max(1,Math.floor(people*.4)));
   // The sandbox approximates the morale benefit of varied entertainment
   // while wages and military service are still outside its simulation.
   const arts=c.games?.enabled&&people?state.houses.reduce((n,h)=>n+h.residents*Services.culture(h,state.tick),0)/people/9:0;
   const target=people?clamp(Math.round(15+35*fed/people+25*jobs+arts+(c.residential&&c.myth?.palace?Residential.report(c).feeling:0)-(c.money<0?20:0))):60;
   s.feeling+=clamp(target-s.feeling,5,-5);
   for(const h of state.houses){
     if(!h.residents||!s.unlocked||c.war&&Favor.active(c,'dionysus')){h.crime=0;continue}
     const v=h.elite?h.rules[h.level]:model(c).houses[h.level];
     h.crime=clamp(h.crime+v.crime+Math.trunc((40-s.feeling)/2),100,v.crimeBase);
   }
 }
 function crime(c){
   const s=c.safety;
   if(!s.unlocked)return;
   for(const h of c.settlement.houses){
     if(!h.residents||h.crime<70||s.actors.some(a=>a.home===h&&a.kind!=='plagued'))continue;
     for(let i=SAFETY.crime.length-1;i>=0;i--){
       const [threshold,id]=SAFETY.crime[i];
       if(h.crime<threshold||roll(s,32768)%200!==127)continue;
       const kind=Object.keys(model(c).figures).find(key=>model(c).figures[key].id===id);
       if(emerge(c,h,kind))break;
     }
   }
 }
 function emerge(c,h,kind){
   const s=c.safety;
   if(!h.route?.length)return false;
   const first=h.route.at(-2),route=[first];
   const directions=[1,N,-1,-N];
   for(let n=0;n<24;n++){
     const from=route.at(-1);
     let choices=directions.map(d=>from+d).filter(i=>road(c,i)&&i!==route.at(-2));
     if(!choices.length&&route.length>1)choices=[route.at(-2)];
     if(!choices.length)break;
     route.push(choices[roll(s,choices.length)]);
   }
   if(route.length<2)return false;
   s.actors.push({kind,route,home:h,born:c.settlement.tick+(kind==='plagued'?0:10+roll(s,16))});
   if(kind!=='plagued')note(c,T.roles[kind]+' in the streets!',first);
   return true;
 }
 function point(c,a){
   const age=(a.caught??c.settlement.tick)-a.born;
   return Settlement.along(a.route,a.kind==='plagued'?age/4:age);
 }
 function streets(c){
   const {safety:s,settlement:{tick,services}}=c;
   const jobs=services?.jobs||[];
   s.actors=s.actors.filter(a=>{
     if(tick<a.born)return true;
     if(a.caught)return tick-a.caught<20;
     if(tick-a.born>=(a.route.length-1)*Settlement.steps*(a.kind==='plagued'?4:1))return false;
     if(a.kind==='plagued')return true;
     const tile=point(c,a).from;
     for(const j of jobs)if(j.kind==='watchman'&&!(j.stopUntil>tick)){
       const w=Settlement.along(j.route,tick-j.launch);
       if(w&&dist(tile,w.from)<=1){
         a.caught=tick;s.arrests++;j.stopUntil=tick+20;
         note(c,'A watchman restored order.',tile);return true;
       }
     }
     if(a.kind==='mugger'&&!a.victim){
       const j=jobs.find(j=>j.kind!=='watchman'&&Settlement.along(j.route,tick-j.launch)?.from===tile);
       if(j){
         a.victim=tick;s.crimes++;
         j.owner.cooldown[j.kind]=tick+120;
         jobs.splice(jobs.indexOf(j),1);
         note(c,'Mugging reported near '+name(j.owner)+'.',tile);
       }
     }
     return true;
   });
 }
 function tick(c){
   const {settlement:state,safety:s}=c;
   if(s.dust&&state.tick-s.dust.start>27)s.dust=null;
   if(!s.sites.length&&!s.actors.length)return;
   if(s.actors.length)streets(c);
   if(state.tick%50)return;
   const time=state.tick+state.calendar;
   let release=false;
   for(const h of state.houses){
     if(h.healer>0)h.healer--;
     if(h.quarantine&&h.quarantine<=state.tick){h.quarantine=0;release=true}
   }
   if(release)Settlement.sync(c,true);
   if(time%800<50)monthEnd(c);
   if(time%400<50)sentiment(c);
   s.health+=Math.sign(s.target-s.health);
   hazards(c);
   outbreak(c);crime(c);
 }
 const hazard=o=>o.burning?T.fire[6]:o.damage>o.fire?T.damage[Math.ceil(o.damage/200)]:T.fire[Math.ceil((o.fire||0)/200)];
 const news=c=>c.safety.news&&c.settlement.tick-c.safety.news.tick<300?c.safety.news.label:'';
 function diagnosis(c,h){
   return [h.quarantine>c.settlement.tick?T.infected+' Quarantined.':T.healer[Math.ceil(h.healer/32)],
     T.food[h.fed?0:1],T.unrest[Math.ceil(h.crime/20)]+'  /  '+hazard(h)];
 }
 function description(c,o){
   const t=T.inspect[o.kind],need=Services.demand(o);
   const ratio=o.staff/need;
   const job=c.settlement.services?.jobs.find(j=>j.owner===o);
   const i=ratio>=1?0:ratio>=.75?1:ratio>=.5?2:o.staff>1?3:o.staff?4:5;
   return [o.burning?t.fire:o.access==null?'Connect this building to the entrance road.':t.staff[i],
     !o.staff?'':job?.emergency?'A superintendent is responding to a fire.':
      t.patrol[job?0:1]||(job?'A healer is making rounds.':'The next healer is preparing to leave.'),
     hazard(o)].filter(Boolean);
 }
 function summary(c){
   const r=count(c),s=c.safety;
   return ['Hygiene and Safety',T.cityHygiene[Math.floor(s.health/10)],r.coverage+'% of homes visited by a healer',
     r.nourished+'% of residents ate well last month',r.isolated+' homes in quarantine',
     r.guarded+' homes visited by watchmen',s.crimes+' muggings this month',
     r.risks+' buildings at risk',s.fires.size+' active fires'];
 }
 function speaker(c,walker){
   const {ref:j}=walker;
   const k=j.kind==='maintenance'?'superintendent':j.kind;
   const r=count(c),lines=T.walkers[k];
   if(!lines)return [T.roles[k],T.infected];
   const i=k==='healer'?(c.safety.health<50?0:r.nourished<45?1:6):
     k==='watchman'?(j.stopUntil>c.settlement.tick?4:r.unrest>=60?3:r.unrest>0?2:1):
     k==='superintendent'?(j.emergency?9:r.risks?11:12):1;
   return [T.roles[k],...Opening.wrap(lines[i]||lines[0],478)];
 }
 return {start,sync,tick,roles,ready,ignite,emerge,infect,patrol,visit,extinguish,name,count,point,
   hazard,diagnosis,description,summary,speaker,news};
})();
