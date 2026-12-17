'use strict';
// Palace companies, fortifications and coastal defense. Each simulation owns
// its roster and orders. No combat state is shared between practice cities.
const Military=(()=>{
 const {X,Y,N,cell,road,ground,reserved}=Athens;
 const districts=['army','siege','fleet','temples','blessings','champions','quest'];
 const names={tower:'Tower',wharf:'Trireme Wharf'};
 const roles={rabble:'Rabble',hoplite:'Hoplites',horseman:'Horsemen',sparti:'Sparti',amazon:'Amazons'};
 const dirs=[-N,1,N,-1],diagonal=[-N-1,1-N,1+N,N-1];
 const square=(i,n)=>Array.from({length:n*n},(_,j)=>i+j%n+Math.floor(j/n)*N);
 const dist=(i,j)=>Math.max(Math.abs(X(i)-X(j)),Math.abs(Y(i)-Y(j)));
 const now=c=>c.settlement.tick;
 const figures=c=>FORCES[c.level??1];
 const role=k=>k==='sparti'||k==='amazon'?'hoplite':k;
 const water=i=>!!(ATHENS.tiles[i]&&ATHENS.flags[i]&4);
 const open=(c,i)=>road(c,i)||ground(i)&&!reserved(c,i);
 const reference=o=>o.kind==='wharf'||o.kind==='tower';
 function start(c){
   c.war={groups:[],keys:{},invaders:[],missiles:[],towers:[],docks:[],automatic:true,
     contacts:new Map(),walls:new Map(),forts:new Map(),gateAxis:0,losses:0,defeated:0,selected:[],banners:[],raid:null};
   for(const k of Object.keys(names))c.prices[k]=SAFETY.levels[c.level].buildings[k].cost;
 }
 function coast(c,origin){
   const cells=square(origin,3);
   for(const [orientation,d] of dirs.entries()){
     const edge=origin+N+1+2*d;
     const across=d===1||d===-1?N:1;
     const clear=i=>water(i)&&!reserved(c,i);
     if(![-1,0,1].every(j=>clear(edge+j*across)&&clear(edge-d+j*across)))continue;
     if(![-1,0,1].every(j=>ground(edge-3*d+j*across)))continue;
     if(cells.some(i=>!(ground(i)||water(i))||reserved(c,i)||road(c,i)||Athens.occupiedByFigure(c,i)))continue;
     const channel=Sea.channel(c,edge);
     if(channel)return {orientation,berth:edge,channel};
   }
 }
 function preview(c,kind,origin,axis=c.war.gateAxis){
   const w=c.war,cost=c.prices[kind],o={kind,origin};
   let message='';
   if(kind==='gate'){
     const a=axis?N:1,b=axis?1:N;
     o.axis=axis;o.base=origin-b*2;o.cells=Array.from({length:10},(_,i)=>o.base+i%2*a+Math.floor(i/2)*b);
     o.passage=[origin,origin+a];
     if(o.cells.some(i=>reserved(c,i)||c.blocks.has(i)||Athens.occupiedByFigure(c,i)||
       !(ground(i)||road(c,i)&&o.passage.includes(i))))message='Clear both sides of the road. R turns the gate.';
   }else if(kind==='tower'){
     o.cells=square(origin,2);
     if(!o.cells.every(i=>w.walls.has(i)&&!w.forts.has(i)))message='Place a Tower over a 2 x 2 block of Wall.';
     o.manned=true;
   }else{
     o.cells=square(origin,3);
     const site=coast(c,origin);
     if(!site)message='Choose a straight coast with a sea route.';
     Object.assign(o,{orientation:0,wood:0,armor:0,work:0,manned:true},site);
   }
   if(!message&&c.money<cost)message='Not enough drachmas';
   o.ok=!message;
   return {objects:[o],military:kind,total:message?0:cost,message};
 }
 function ready(c,o){
   return !!c.myth.palace&&c.residential.office&&o.manned&&!o.burning;
 }
 function sync(c,parents){
   const w=c.war,all=c.orders.flatMap(g=>g.items);
   w.towers=all.filter(o=>o.kind==='tower');w.docks=all.filter(o=>o.kind==='wharf');
   w.walls=new Map();w.forts=new Map();
   for(const o of all){
     if(o.kind==='wall')w.walls.set(o.origin,o);
     if(o.kind==='gate'||o.kind==='tower')for(const i of o.cells)w.forts.set(i,o);
   }
   const roster=c.settlement.services;
   for(const o of [...w.towers,...w.docks]){
     o.offDuty=!ready(c,o);o.access=Services.access(o,parents);
     if(o.kind==='tower'){
       // Only adjacent, paired wall sections can carry a sentry.
       o.guard??=unit(c,'tower',o.origin);
       const start=o.origin,tiles=[start];let here=start;
       for(let n=0;n<16;n++){
         const next=dirs.map(d=>here+d).find(i=>!tiles.includes(i)&&w.walls.has(i)&&
           (Math.abs(i-here)===1?w.walls.has(i+N):w.walls.has(i+1)));
         if(!next)break;
         tiles.push(next);here=next;
       }
       o.patrol=tiles.concat(tiles.slice(0,-1).reverse());
     }
   }
   if(roster){roster.workers=null;Services.staff(c)}
   if(!c.myth.palace){
     w.groups=[];w.selected=[];w.keys={};w.invaders=[];w.raid=null;w.missiles=[];
   }else recruit(c);
   if(w.ship&&!w.docks.includes(w.ship))w.ship=null;
 }
 function recruit(c){
   const w=c.war,p=c.myth.palace;
   if(!p||w.raid)return;
   const sources={sparti:[],amazon:[],horseman:[],hoplite:[],rabble:[]};
   for(const h of c.settlement.houses){
     if(!h.residents||!h.route||h.quarantine>now(c))continue;
     const slots=Math.floor(h.rules[h.level].soldiers*h.residents/100);
     if(h.elite){
       const arms=Math.min(h.arms||0,slots),mounted=h.level===4?Math.min(h.horse||0,arms):0;
       for(let n=0;n<arms;n++)sources[n<mounted?'horseman':'hoplite'].push(h);
     }else for(let n=0;n<slots;n++)sources.rabble.push(h);
   }
   for(const [k,god] of [['sparti','ares'],['amazon','artemis']]){
     const shrine=Favor.active(c,god);
     if(shrine)sources[k]=Array(16).fill(shrine);
   }
   const previous=new Map(w.groups.map(g=>[g.id,g])),groups=[];
   const bases=CIVIC.palace.filter(v=>v[2]===5);
   for(const [k,v] of Object.entries(sources)){
     for(let i=0;i<v.length&&groups.length<20;i+=8){
       const id=k+':'+i/8,homes=v.slice(i,i+8),[x,y]=bases[groups.length];
       const base=p.origin+x+y*N;
       const g=previous.get(id)||{id,kind:k,name:roles[k]+' '+(1+i/8),tactic:'defend',axis:0,morale:100,men:[],flag:base};
       if(!g.deployed)g.flag=base;
       g.base=base;g.index=groups.length;g.homes=homes;
       if(g.deployed){
         const remaining=homes.slice();
         // Several soldiers may be drawn from one household. Each slot
         // needs its own resident and equipment after a housing change.
         for(const m of g.men){
           const slot=remaining.indexOf(m.home);
           if(slot<0){disband(c,g);break}
           remaining.splice(slot,1);
         }
       }
       groups.push(g);
     }
   }
   w.groups=groups;
   w.selected=w.selected.filter(g=>groups.includes(g));
 }
 function nearest(list,score){
   let best=Infinity,chosen=null;
   for(const v of list){const n=score(v);if(n<best){best=n;chosen=v}}
   return chosen;
 }
 function unit(c,kind,at,home){
   const stats=figures(c)[kind];
   return {kind,at,to:at,progress:0,dir:5,hp:stats.hp,stats,home,ready:0,anim:0,path:[]};
 }
 function slots(c,g){
   const along=g.axis?N:1,depth=g.axis?1:N;
   const used=new Set();
   for(const [j,m] of g.men.entries()){
     const wedge=g.tactic==='special'&&role(g.kind)==='hoplite';
     const at=g.flag+(wedge?((j+1)>>1)*(j%2?-1:1):j%4-1)*along+
       (wedge?((j+1)>>1):Math.floor(j/4))*depth;
     let goal=at;
     for(let r=1;r<=5&&(!open(c,goal)||used.has(goal));r++){
       const options=square(at-r*(N+1),2*r+1).filter(t=>open(c,t)&&!used.has(t));
       if(options.length)goal=options[0];
     }
     m.goal=open(c,goal)?goal:g.flag;m.path=[];used.add(m.goal);
   }
 }
 function muster(c,g,target){
   if(g.broken&&c.war.raid)return false;
   if(target!=null&&!open(c,target))return false;
   if(!g.deployed){
     g.deployed=true;g.broken=false;g.returning=false;
     g.men=g.homes.map((h,j)=>{
       const start=h.route?.at(-2)??h.access??c.myth.palace.origin;
       const m=unit(c,g.kind,start,h);
       m.release=now(c)+j*5;return m;
     });
   }
   if(target!=null)g.flag=target;
   else if(g.flag===g.base){
     const p=c.myth.palace.origin;
     g.flag=nearest(square(p-4*(N+1),16).filter(t=>open(c,t)),t=>dist(t,g.base))??g.base;
   }
   slots(c,g);return true;
 }
 function disband(c,g){
   g.deployed=false;g.flag=g.base;g.returning=!!g.men.length;
   for(const m of g.men){m.goal=m.home?.route?.at(-2)??m.home?.access??m.at;m.path=[]}
 }
 function toggle(c,o,on){
   o.manned=on;o.offDuty=!ready(c,o);
   if(o.ship&&!on){o.ship.mode='return';o.ship.path=[]}
   const s=c.settlement.services;if(s){s.workers=null;Services.staff(c)}
 }
 function command(c,key){
   const w=c.war,selected=w.selected;
   if(key==='auto'){w.automatic=!w.automatic;return}
   if(key==='guards'||key==='crew'){
     const list=key==='guards'?w.towers:w.docks,on=!list.every(o=>o.manned);
     for(const o of list)shipOrTower(c,o,on);
     return;
   }
   if(w.ship){
     const o=w.ship;
     if(key==='call'||key==='home')shipOrTower(c,o,key==='call');
     else if(o.ship){o.ship.mode=key;o.ship.path=[];o.ship.goal=null}
     return;
   }
   const group=key==='all'||key==='dismiss'?w.groups:selected;
   for(const g of group){
     if(key==='home'||key==='dismiss')disband(c,g);
     else if(key==='call'||key==='all')muster(c,g);
     else if(key==='turn'){g.axis=1-g.axis;slots(c,g)}
     else if(['defend','attack','special'].includes(key)){g.tactic=key;slots(c,g)}
   }
 }
 function shipOrTower(c,o,on){
   if(!on&&o.ship&&o.ship.at!==o.berth){o.ship.mode='release';o.ship.path=[];o.ship.goal=null}
   else toggle(c,o,on);
 }
 function moveTo(c,tile){
   const w=c.war;
   if(w.ship?.ship){
     const m=w.ship.ship;
     if(!water(tile)||reserved(c,tile)||!manned(w.ship))return false;
     const path=route(c,m.to,tile,true);
     if(!path)return false;
     m.mode='defend';m.goal=tile;m.path=path;return true;
   }
   if(!open(c,tile)||!w.selected.length)return false;
   let called=false;
   for(const [j,g] of w.selected.entries())called=muster(c,g,open(c,tile+3*j*N)?tile+3*j*N:tile)||called;
   return called;
 }
 // Search on the tile grid. A formation cannot cut the corner of a wall,
 // and a naval route cannot use land or another building as a shortcut.
 function route(c,from,to,sea=false,enemy=false){
   const w=c.war,pass=i=>sea?water(i)&&!reserved(c,i):open(c,i)&&!(enemy&&w.forts.has(i));
   const seen=new Map([[from,null]]),q=[from];
   for(let j=0;j<q.length&&j<37000;j++){
     const here=q[j];
     if(here===to){
       const path=[];
       for(let t=here;t!==from;t=seen.get(t))path.push(t);
       return path.reverse();
     }
     for(const d of [...dirs,...diagonal]){
       const t=here+d;
       if(seen.has(t)||!pass(t)||dist(here,t)>1)continue;
       if(Math.abs(d)!==1&&Math.abs(d)!==N&&(!pass(here+(d>0?N:-N))||!pass(here+X(t)-X(here))))continue;
       seen.set(t,here);q.push(t);
     }
   }
   return null;
 }
 function advance(c,m,to,sea=false,speed=1){
   if(m.at===m.to){
     if(to==null||m.at===to||m.retry>now(c))return;
     if(!m.path.length||m.path.at(-1)!==to||!(sea?water(m.path[0]):open(c,m.path[0])))
       m.path=route(c,m.at,to,sea,m.enemy)||[];
     if(!m.path.length){m.retry=now(c)+60;return}
     m.to=m.path.shift();m.dir=Minotaur.facing(m.at,m.to);
   }
   m.progress+=speed/m.stats.stride;
   if(m.progress>=1){m.at=m.to;m.progress=0}
 }
 function attack(c,m,v){
   if(m.ready>now(c)||m.at!==m.to)return;
   const k=m.stats,ranged=k.range&&dist(m.at,v.at)>1,def=v.stats;
   const armor=ranged?def.shield:def.armor;
   const blessing=!m.enemy&&Favor.active(c,'athena')?1.25:1;
   m.dir=Minotaur.facing(m.at,v.at);
   m.ready=now(c)+(ranged?k.interval:24);m.anim=now(c)+18;
   const damage=Math.max(1,Math.floor((ranged?k.missile:k.attack)*blessing)-armor);
   if(ranged)c.war.missiles.push({at:m.at,to:v.at,start:now(c),end:now(c)+dist(m.at,v.at)*2,
     dir:m.dir,role:role(m.kind)==='rabble'?'rock':'javelin',target:v,damage,tower:m.kind==='tower'});
   else v.hp-=damage;
 }
 function fight(c,m,foes,g){
   const v=nearest(foes,x=>x.hp>0?dist(m.at,x.at):Infinity),d=v?dist(m.at,v.at):Infinity;
   const special=g?.tactic==='special',type=role(m.kind);
   if(special&&v&&((type==='rabble'&&d<=3)||(type==='horseman'&&d<=1&&m.ready>now(c)))){
     const choices=dirs.map(x=>m.at+x).filter(t=>open(c,t)&&dist(t,g.flag)<9&&dist(t,v.at)>d);
     if(choices.length)return advance(c,m,choices[0]);
   }
   if(v&&d<=Math.max(1,m.stats.range)&&m.at===m.to){attack(c,m,v);return}
   const chase=v&&(m.enemy?d<7:g.tactic!=='defend'||c.war.automatic&&c.war.raid&&d<13);
   if(chase)return advance(c,m,v.at);
   if(!m.enemy)return advance(c,m,m.goal);
   const p=c.myth.palace;
   if(!p)return;
   const point=nearest(p.cells,t=>dist(t,m.at));
   if(dist(point,m.at)<=1){c.war.raid.lost=true;return}
   if(m.at!==m.to)return advance(c,m,m.to);
   const opts=[...dirs,...diagonal].map(x=>m.at+x).sort((a,b)=>dist(a,point)-dist(b,point));
   const clear=opts.find(t=>dist(t,point)<dist(m.at,point)&&open(c,t)&&!c.war.forts.has(t));
   if(clear!=null)return advance(c,m,clear);
   const wall=opts.find(t=>c.war.walls.has(t)||c.war.forts.has(t));
   if(wall!=null){
     const target=c.war.forts.get(wall)||c.war.walls.get(wall);
     if(m.ready>now(c))return;
     m.dir=Minotaur.facing(m.at,wall);m.ready=now(c)+24;m.anim=now(c)+16;
     target.integrity=(target.integrity??(target.kind==='wall'?100:260))-m.stats.attack;
     if(target.integrity<=0)breach(c,target);
     return;
   }
   const goal=nearest(p.cells.flatMap(i=>dirs.map(t=>t+i)).filter(i=>open(c,i)),i=>dist(i,m.at));
   advance(c,m,goal);
 }
 function breach(c,o){
   // A tower stands on a double wall. A breach removes both layers.
   for(const batch of c.orders)batch.items=batch.items.filter(t=>t!==o&&!(t.kind==='wall'&&o.cells.includes(t.origin)));
   c.orders.push({items:[],permanent:true,cost:0});
   Athens.rebuild(c);
 }
 function raid(c,tile,count=12){
   const w=c.war;if(!c.myth.palace||w.raid)return false;
   w.raid={start:now(c),count};w.result='';
   for(let i=0;i<count;i++){
     const at=tile+i%6-Math.floor(i/6)*N;
     const m=unit(c,i%4===0?'enemyRabble':'enemyHoplite',at);
     m.enemy=true;m.release=now(c)+5*i;w.invaders.push(m);
   }
   if(w.automatic){
     const p=c.myth.palace;
     for(const [j,g] of w.groups.entries()){
       if(j>=4)break;
       const spot=p.origin+(j%2?7:-3)+(j<2?0:4)*N;
       muster(c,g,open(c,spot)?spot:undefined);
     }
   }
   return true;
 }
 function casualties(c,g){
   const w=c.war;
   g.men=g.men.filter(m=>{
     if(m.hp>0)return true;
     if(m.home&&m.home.kind==='house'){
       const h=m.home;
       if(h.residents)h.residents--;
       if(g.kind!=='rabble'&&h.arms)h.arms--;
       if(g.kind==='horseman'&&h.horse)h.horse--;
       g.morale=Math.max(0,g.morale-18);
     }
     w.losses++;g.homes.splice(g.homes.indexOf(m.home),1);return false;
   });
   if(g.morale<30&&!g.broken){g.broken=true;disband(c,g)}
 }
 function manned(o){return o.manned&&o.staff>=25&&!o.offDuty&&!o.burning}
 function shipyard(c,o){
   if(!o.ship){
     // The launch routine consumes two loads of each resource at 320 work.
     if(o.staff&&o.wood>=200&&o.armor>=200&&!o.burning&&now(c)%50===0){
       o.work+=Math.ceil(o.staff/10);
       if(o.work>=320){
         o.wood-=200;o.armor-=200;o.work=0;
         o.ship=Object.assign(unit(c,'trireme',o.berth),{mode:'defend',goal:o.berth,dock:o});
         o.ship.dir=(o.orientation*2+3)%8;
       }
     }
     return;
   }
   const ship=o.ship;
   if(ship.hp<=0){o.ship=null;o.work=0;return}
   if(!manned(o))return;
   const enemy=c.war.enemyShip;
   if(ship.hp<75)ship.mode='repair';
   const coming=['return','release','repair'].includes(ship.mode);
   if(coming){
     ship.goal=o.berth;
     if(ship.at===o.berth&&ship.to===ship.at){
       if(ship.mode==='repair'&&ship.hp<ship.stats.hp){
         if(now(c)%10===0)ship.hp=Math.min(ship.stats.hp,ship.hp+3);
         return;
       }
       if(ship.mode==='release')toggle(c,o,false);
       ship.mode='defend';return;
     }
   }else if(enemy&&dist(ship.at,enemy.at)<=ship.stats.range&&ship.at===ship.to){
     attack(c,ship,enemy);return;
   }else if(enemy&&(ship.mode==='attack'||c.war.automatic)){
     ship.goal=enemy.at;
   }else if(ship.mode==='patrol'){
     const end=o.channel[Math.max(0,o.channel.length-21)];
     if(ship.goal==null||ship.goal===ship.at)ship.goal=ship.at===end?o.berth:end;
   }else if(ship.mode==='attack')ship.goal=o.berth;
   advance(c,ship,ship.goal,true,o.staff/100);
 }
 function navalRaid(c,o){
   if(!o.ship||c.war.enemyShip)return false;
   const entrance=o.channel[0];
   c.war.enemyShip=Object.assign(unit(c,'enemyTrireme',entrance),{enemy:true});
   return true;
 }
 function tick(c){
   const w=c.war,t=now(c);
   if(t%50===0&&c.myth.palace&&!w.raid){
     recruit(c);
     for(const g of w.groups)if(g.morale<100)g.morale++;
   }
   if(w.incoming&&t>=w.incoming.tick){raid(c,w.incoming.tile,w.incoming.count);w.incoming=null}
   for(const o of w.docks)shipyard(c,o);
   const foe=w.enemyShip;
   if(foe){
     const target=nearest(w.docks.filter(o=>o.ship),o=>dist(foe.at,o.ship.at))?.ship;
     if(!target||foe.hp<=0){
       w.result=foe.hp<=0?'Enemy trireme sunk':'Fleet defeated';
       if(foe.hp<=0)Games.grant(c,'victory');
       w.enemyShip=null;
     }else if(dist(foe.at,target.at)<=foe.stats.range&&foe.at===foe.to)attack(c,foe,target);
     else advance(c,foe,target.at,true);
   }
   for(const p of w.missiles)if(p.end<=t)p.target.hp-=p.damage;
   if(w.missiles.length)w.missiles=w.missiles.filter(p=>p.end>t);
   const active=[];
   for(const g of w.groups){
     if(!g.deployed&&!g.returning)continue;
     if(g.men.some(m=>m.hp<=0))casualties(c,g);
     if(g.returning){
       for(const m of g.men)advance(c,m,m.goal);
       g.men=g.men.filter(m=>m.at!==m.goal||m.to!==m.at);g.returning=!!g.men.length;
       continue;
     }
     for(const m of g.men)if(m.release<=t){
       active.push(m);fight(c,m,w.invaders,g);
     }
   }
   if(!w.raid)return;
   for(const o of w.towers)if(o.staff>0&&!o.offDuty&&o.guard){
     const nearestEnemy=nearest(w.invaders,v=>v.hp>0?dist(o.guard.at,v.at):Infinity);
     if(nearestEnemy&&dist(o.guard.at,nearestEnemy.at)<=o.guard.stats.range)attack(c,o.guard,nearestEnemy);
   }
   for(const m of w.invaders)if(m.release<=t&&m.hp>0)fight(c,m,active);
   w.invaders=w.invaders.filter(m=>m.hp>0);
   w.defeated=w.raid.count-w.invaders.length;
   if(!w.invaders.length||w.raid.lost){
     w.result=w.raid.lost?'Palace captured':'City defended';
     if(!w.raid.lost)Games.grant(c,'victory');
     w.raid=null;w.invaders=[];w.missiles=[];
     for(const g of w.groups)if(g.deployed)disband(c,g);
     Settlement.sync(c,true);
   }
 }
 function guard(c,o){
   const patrol=o.patrol;
   const path=Settlement.along(patrol,Math.floor(now(c)/2)%Math.max(1,(patrol.length-1)*15));
   return path;
 }
 function travelers(c,add){
   const w=c.war,t=now(c);
   function draw(m,ref=m){
     if(m.release>t)return;
     const fight=m.anim>t,k=m.kind;
     const suffix=fight&&Object.hasOwn(WARART.roles,k+'Attack')?'Attack':'';
     const idle=m.kind==='trireme'&&!manned(m.dock);
     const pos={from:m.at,to:m.to,t:m.progress,dir:m.dir};
     add(idle?'triremeDocked':k+suffix,pos,Math.floor(t/3),ref);
   }
   for(const p of w.missiles){
     const f=(t-p.start)/(p.end-p.start);
     add(p.role,{from:p.at,to:p.to,t:f,dir:p.dir,lift:Math.round((p.tower?100:25)*(1-f)+100*f*(1-f))},t,p);
   }
   for(const o of w.towers)if(o.staff&&!o.offDuty){
     const firing=o.guard.anim>t;
     add(firing?'sentryAttack':'sentryIdle',{from:o.origin,to:o.origin,dir:o.guard.dir,t:0,lift:102,raise:1.2},Math.floor(t/4),o);
     if(o.patrol.length>5){
       const p=guard(c,o);p.lift=46;p.raise=1.1;
       add('sentry',p,Math.floor(t/4),o);
     }
   }
   for(const g of w.groups){
     for(const m of g.men)draw(m,g);
     add('banner'+g.index,{from:g.flag,to:g.flag,t:0,dir:0,raise:g.deployed?0:8},Math.floor(t/5),g);
   }
   for(const m of w.invaders)draw(m);
   for(const o of w.docks)if(o.ship)draw(o.ship,o);
   if(w.enemyShip)draw(w.enemyShip);
 }
 function paint(c,o,color,put){
   const w=c.war;
   if(o.kind==='wall'){
     if(!color&&w.forts.has(o.origin))return;
     const i=o.origin,neighbors=[-N,1-N,1,1+N,N,N-1,-1,-1-N];
     const mask=neighbors.reduce((v,d,b)=>w.walls.has(i+d)||w.forts.has(i+d)?v|(1<<b):v,0);
     const join=w.forts.get(i-1)?.kind==='gate'?1:w.forts.get(i-N)?.kind==='gate'?2:0;
     put(join?WARART.joins[join][mask]:WARART.walls[mask],i,1);
   }else if(o.kind==='gate'){
     for(const [x,y,key] of WARART.gate[o.axis])put(key,o.base+x+y*N,x===2||y===2?1:2);
   }else if(o.kind==='tower')put(WARART.tower,o.origin,2);
   else put(WARART.wharf[o.orientation],o.origin,3);
 }
 function report(c){
   const w=c.war;
   return {count:w.groups.length,men:w.groups.reduce((n,g)=>n+g.homes.length,0),
     mustered:w.groups.reduce((n,g)=>n+(g.deployed?g.men.length:0),0),
     staffed:w.towers.filter(o=>o.staff>0).length,ships:w.docks.filter(o=>o.ship).length};
 }
 function info(c,o){
   const v=o.staff+' / '+Services.demand(o)+' workers.';
   const status=!c.myth.palace?'Build a Palace.':!c.residential.office?'Connect the Palace to the road.':
     o.access==null?'Connect a road to the Palace.':!o.manned?'Workers are at home.':v;
   if(o.kind==='tower')return ['Tower',status,o.staff?'Sentries defend the wall.':'The wall is unguarded.'];
   const ship=o.ship;
   return ['Trireme Wharf',status,...(ship?['Hull '+ship.hp+' / '+ship.stats.hp+'.',
     manned(o)?'Orders to '+ship.mode+'.':'Too few crew to sail.']:
     ['Wood '+o.wood/100+' / 2. Armor '+o.armor/100+' / 2.',Math.floor(100*o.work/320)+'% built.'])];
 }
 return {names,roles,districts,start,sync,tick,preview,paint,reference,travelers,report,info,open,water,raid,navalRaid,
   recruit,muster,moveTo,command,toggle,dist,role,route,manned};
})();
