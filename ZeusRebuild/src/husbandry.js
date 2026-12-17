'use strict';
// Separate scenario resources from the ordinary Athens map and its build flags.
// Quantities are individual units here. Trading post orders use whole loads.
const Husbandry=(()=>{
 const {N,X,Y,cell,ground,road}=Athens;
 const {growth:g,harvest,names}=HUSBANDRY;
 const sides=[1,N,-1,-N],load=Supplies.load,month=800;
 const product={wheat:'wheat',carrot:'carrots',onion:'onions',vine:'grapes',olive:'olives',
   sheep:'fleece',fishery:'fish',urchin:'urchin',hunter:'meat'};
 const field=k=>['wheat','carrot','onion'].includes(k);
 const tree=k=>k==='vine'||k==='olive';
 const coast=k=>k==='fishery'||k==='urchin';
 const water=i=>!!(ATHENS.tiles[i]&&(ATHENS.flags[i]&4));
 const meadow=i=>!!(ATHENS.flags[i]&0x10800);
 const dist=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j));
 const date=c=>Math.floor((c.settlement.calendar+c.settlement.tick)/month)+1;
 const percent=o=>Math.floor(100*o.growth/g.max);
 const monthName=['','January','February','March','April','May','June','July','August','September','October','November','December'];
 const ticks=c=>c.settlement.tick;
 const base=(i,kind)=>({origin:i,kind,home:i});
 function start(c){
   c.prices={...c.prices};
   for(const [k,v] of Object.entries(HUSBANDRY.levels[c.level]))c.prices[k]=v.cost;
   // These breeding grounds and shoals are exercise data. There are no
   // corresponding points in the supplied opening episode.
   const spots=(kind,list)=>list.map(([x,y])=>base(cell(x,y),kind));
   c.farms={seed:0x16046,losses:0,sites:[],trees:[],sheep:[],jobs:[],paths:new Map(),
     boars:spots('boar',[[60,107],[62,108],[64,105],[63,110],[66,108],[58,104],[61,103]]),
     fish:spots('fish',[[191,118],[192,123],[188,99],[183,76],[30,107],[39,92]]),
     beds:spots('bed',[[187,119],[189,125],[185,113],[183,95],[33,109],[25,110],[39,94]])};
   sync(c);
 }
 // Test the water half of the 2x2 site and an unobstructed strip extending
 // one tile past either end. Orientations follow the four General frames.
 const faces=['1100','0101','0011','1010'];
 const margins=[[-1,2,-N-1,2-N,-N,1-N],[1-N,2*N+1,2-N,2*N+2,2,N+2],
                [N+2,N-1,2*N-1,2*N+2,2*N,2*N+1],[-N,2*N,-N-1,2*N-1,-1,N-1]];
 function shore(c,cells){
   return faces.findIndex((face,n)=>cells.every((i,j)=>face[j]==='1'?water(i):ground(i))&&
     margins[n].every(d=>water(cells[0]+d)&&!Athens.reserved(c,cells[0]+d)));
 }
 function preview(c,kind,from,to){
   const f=c.farms,objects=[],cost=c.prices[kind],size=field(kind)?3:tree(kind)||kind==='sheep'?1:2;
   let free=8*f.sites.filter(o=>o.kind==='carder').length-f.sheep.length,total=0,message='';
   const dx=X(to)-X(from),dy=Y(to)-Y(from);
   for(let y=0;y<=Math.abs(dy);y+=size)for(let x=0;x<=Math.abs(dx);x+=size){
     if(size===2&&(x||y))continue;
     const origin=cell(X(from)+(dx<0?-x-size+1:x),Y(from)+(dy<0?-y-size+1:y));
     const cells=Array.from({length:size*size},(_,i)=>origin+i%size+N*Math.floor(i/size));
     const orientation=coast(kind)?shore(c,cells):0;
     let error='';
     if(orientation<0)error='Choose a straight stretch of shore.';
     else if(kind==='sheep'&&free<=0)error=f.sheep.length||total?'Build another Carding Shed.':'Build a Carding Shed first.';
     else if(size!==2&&!cells.some(i=>meadow(i)||c.war&&Favor.meadow(c,i)))error='Choose meadow with purple flowers.';
     else if(cells.some(i=>Athens.reserved(c,i)||road(c,i)||!coast(kind)&&!ground(i)||Athens.occupiedByFigure(c,i)))error='Site blocked.';
     else if(total+cost>c.money)error='Not enough drachmas.';
     if(error)message=error;
     else {total+=cost;if(kind==='sheep')free--}
     objects.push({kind,origin,cells,orientation,ok:!error});
   }
   return {farm:true,tool:kind,from,to,objects,total,message:total?'':message,dragging:from!==to};
 }
 const open=(c,i)=>road(c,i)||ground(i)&&(!Athens.reserved(c,i)||c.farms.plants.has(i));
 const pass=(c,i,k)=>coast(k)?water(i)&&!Athens.reserved(c,i)&&(k!=='urchin'||ATHENS.flags[i]===4):open(c,i);
 // Search the connected water or land from this workplace, without cutting
 // through walls or other buildings. Rebuild cached routes after map edits.
 function route(c,o,target,start=o.access){
   const f=c.farms,kind=o.kind,goal=target.origin;
   if(start==null||!pass(c,goal,kind))return null;
   const key=kind+':'+start+':'+goal;
   if(f.paths.has(key))return f.paths.get(key);
   const max=coast(kind)?N:kind==='hunter'?N*2:32;
   if(dist(start,goal)>max)return null;
   const parents=new Map([[start,null]]),queue=[start];
   for(let p=0;p<queue.length&&!parents.has(goal);p++){
     const here=queue[p];
     for(const d of sides){
       const i=here+d;
       if(parents.has(i)||dist(start,i)>max||!pass(c,i,kind))continue;
       parents.set(i,here);queue.push(i);
     }
   }
   let path=null;
   if(parents.has(goal)){
     path=[];
     for(let i=goal;i!=null;i=parents.get(i))path.push(i);
     path.reverse();
   }
   f.paths.set(key,path);
   return path;
 }
 function sync(c){
   const f=c.farms,items=c.orders.flatMap(order=>order.items).filter(o=>Object.hasOwn(names,o.kind));
   f.paths.clear();f.sites=items.filter(o=>Services.demand(o));
   f.trees=items.filter(o=>tree(o.kind)).concat(c.industry?.shrines?Shrines.trees(c):[]);f.sheep=items.filter(o=>o.kind==='sheep');
   f.plants=new Set([...f.trees,...f.sheep].map(o=>o.origin));
   const sheds=f.sites.filter(o=>o.kind==='carder');
   for(const o of f.sites){
     o.bins??={};o.growth??=0;o.next??=ticks(c)+30;
     if(o.kind==='carder')o.herd=[];
     if(coast(o.kind)){
       o.boat??=0;
       const outside=margins[o.orientation].map(d=>o.origin+d);
       const points=o.kind==='urchin'?f.beds:f.fish;
       // A promontory can divide the shallows on either side of a quay.
       // Prefer the seaward edge, then try the two ends of the pier.
       o.launch=outside.slice(4).concat(outside.slice(0,2)).find(i=>
         pass(c,i,o.kind)&&points.some(t=>route(c,o,t,i)))??null;
     }
   }
   for(const o of f.trees){o.growth??=0;o.care??=0;o.fruit??=0}
   for(const o of f.sheep){
     o.wool??=50;
     const shed=sheds.filter(s=>s.herd.length<8).sort((a,b)=>dist(a.origin,o.origin)-dist(b.origin,o.origin))[0];
     if(shed)shed.herd.push(o);
     o.shed=shed;
   }
   for(const o of [...f.sheep,...f.boars]){
     if(o.walk&&!open(c,o.walk.to))o.walk=null;
     if(o.kind==='boar'&&!open(c,o.origin)){
       const tile=sides.map(d=>o.origin+d).find(i=>open(c,i));
       if(tile!=null)o.origin=tile;else o.respawn=ticks(c)+month;
       o.walk=null;
     }
   }
   // A loaded gatherer whose home still exists keeps the collected goods
   // when an edit cuts the return route. Unpicked fruit stays on the tree.
   f.jobs=f.jobs.filter(j=>{
     const o=j.owner;
     if(!f.sites.includes(o)){o.away=false;return false}
     const valid=(!j.charge||open(c,j.charge.to))&&(j.returning||items.includes(j.target)||f.trees.includes(j.target)||j.target.home!=null)&&
       (j.returning||j.task!=='hunt'||dist(j.route.at(-1),j.target.origin)<=(j.charge?2:1))&&
       (coast(o.kind)||j.home===o.access)&&j.route.every(i=>pass(c,i,o.kind));
     if(!valid){
       o.away=false;
       if(j.cargo)deposit(o,j.product,j.cargo);
     }
     return valid;
   });
 }
 function deposit(o,k,amount){
   o.bins[k]=(o.bins[k]||0)+amount;o.stock+=amount;
 }
 function capacity(c,target,k){
   if(!target.staff||target.burning)return 0;
   if(target.kind==='ranch')return Supplies.ranchRoom(c,target,k);
   if(c.industry&&Industry.workshop(target))return Industry.room(c,target,k,true);
   if(!target.partner)return Supplies.room(target,k);
   const row=target.rows.find(r=>r.kind===k&&r.export&&r.enabled&&r.from<=Trade.month(c));
   return row&&!Supplies.held(c,k)?Trade.room(target,row)*load:0;
 }
 function delivery(c,o){
   const s=c.settlement.services;
   let best;
   for(const [product,units] of Object.entries(o.bins)){
     const batch=Supplies.size(product);
     if(units<batch)continue;
     for(const target of s.sites){
       let space=capacity(c,target,product);
       if(space<load)continue;
       space-=Supplies.incoming(s.jobs,target,product);
       const amount=Math.floor(Math.min(units,space,field(o.kind)?g.full*load:batch)/load)*load;
       if(amount<batch)continue;
       const path=Services.pathTo(c,o.access,target.access);
       const score=(target.kind==='ranch'||c.industry&&Industry.workshop(target)?-10000:target.partner?0:10000)+path?.length;
       if(path&&(!best||score<best.score))best={target,path,product,amount,score};
     }
   }
   return best;
 }
 function unload(c,job){
   const {target,product,cargo}=job;
   if(capacity(c,target,product)<cargo)return;
   if(c.industry&&Industry.workshop(target))target.input+=cargo;
   else Supplies.add(target,product,cargo);
   job.cargo=0;
 }
 function grow(c){
   const f=c.farms,now=ticks(c)+c.settlement.calendar,season=date(c)%12+1;
   for(const o of f.sites){
     if(field(o.kind)){
       o.growth=Math.min(g.max,o.growth+o.staff);
       if(now%month===0&&season===harvest[o.kind]){
         const loads=Math.ceil(percent(o)*g.full/100);
         deposit(o,product[o.kind],loads*load);o.growth=0;
       }
     }
     if(o.kind==='fishery'&&o.staff&&o.boat<200){
       o.boat=Math.min(200,o.boat+2*(1+Math.floor(o.staff*4/Services.demand(o))));
       if(o.boat===200)o.next=ticks(c)+10;
     }
   }
   if(now%month===0)for(const o of f.sheep)o.wool=Math.min(100,o.wool+9);
   for(const o of f.trees){
     if(o.care>0){
       if(!o.fruit)o.growth=Math.min(g.max,o.growth+(o.care>g.care/2?g.fast:g.slow));
       o.care--;
     }
     if(now%month===0){
       const age=(season-harvest[o.kind]+12)%12;
       if(age===0){o.fruit=percent(o);o.growth=0}
       if(age===g.window)o.fruit=0;
     }
   }
 }
 function reserved(f,o){return f.jobs.some(j=>j.target===o&&!j.returning)}
 function choose(c,o,task,start){
   const f=c.farms,options=task==='shear'?o.herd:task==='hunt'?f.boars:
     task==='fish'?f.fish:task==='dive'?f.beds:f.trees;
   let best;
   for(const t of options){
     if(t.walk||t.respawn||reserved(f,t))continue;
     if(task==='prune'&&(t.care>g.care/2||t.fruit))continue;
     if(task==='pick'&&!t.fruit||task==='shear'&&t.wool<100)continue;
     const k=product[t.kind]||product[o.kind];
     const pending=f.jobs.filter(j=>j.owner===o&&j.product===k&&j.task!=='prune')
       .reduce((n,j)=>n+(j.returning?j.cargo:j.task==='pick'?j.target.fruit:load),0);
     if(task!=='prune'&&(o.bins[k]||0)+pending+(task==='pick'?t.fruit:load)>g.limit)continue;
     const path=route(c,o,t,start);
     if(!path)continue;
     const score=path.length+(task==='prune'?t.care:0);
     if(!best||score<best.score)best={task,target:t,route:path,score,product:k};
   }
   return best;
 }
 // Boars may retreat or charge before a hunter can make an adjacent
 // strike. The reaction and outcome rolls are local to this scenario.
 function roll(f,n){
   f.seed=(Math.imul(f.seed,1664525)+1013904223)>>>0;
   return Math.floor(f.seed*n/4294967296);
 }
 function encounter(c,j){
   const f=c.farms,boar=j.target,adjacent=j.route.at(-1),now=ticks(c);
   if(j.response==='flee'){
     const escape=sides.map(d=>boar.origin+d).find(i=>ground(i)&&!road(c,i)&&
       !Athens.reserved(c,i)&&dist(i,adjacent)>1&&!f.boars.some(b=>b.origin===i));
     if(escape!=null){
       boar.walk={to:escape,start:now,end:now+30};
       j.route.push(boar.origin);
     }
   }else if(j.response==='charge'){
     j.charge={time:now,from:boar.origin,to:adjacent,lost:roll(f,2)===0};
     j.route.pop();
   }
   j.response=null;
 }
 function dispatch(c,o){
   if(!o.staff||field(o.kind)||o.next>ticks(c)||o.unloadUntil>ticks(c))return;
   const f=c.farms,k=o.kind,ratio=o.staff/Services.demand(o);
   const jobs=f.jobs.filter(j=>j.owner===o);
   const home=coast(k)?o.launch:o.access;
   let plan;
   o.next=ticks(c)+30;
   if(k==='grower'){
     if(jobs.length<Math.floor(g.team*ratio))plan=choose(c,o,'pick',home);
     if(!plan&&ratio>=.25&&!jobs.length&&!(o.prunedUntil>ticks(c)))plan=choose(c,o,'prune',home);
   }else if(k==='carder'&&jobs.length<Math.floor(2*ratio))plan=choose(c,o,'shear',home);
   else if(k==='hunter'&&jobs.length<[0,1,1,2,3][Math.floor(ratio*4)])plan=choose(c,o,'hunt',home);
   else if(coast(k)&&!jobs.length&&ratio>=.25&&(k==='urchin'||o.boat===200))
     plan=choose(c,o,k==='urchin'?'dive':'fish',home);
   if(plan){
     // A hunter faces the boar from the neighboring tile. The two
     // figures share a single work frame only while dressing the kill.
     if(plan.task==='hunt'&&plan.route.length>1)plan.route=plan.route.slice(0,-1);
     if(plan.task==='hunt'&&plan.route.length>=3){
       // Approximate a close encounter by the last two steps of the route.
       const reaction=1+roll(f,51);
       if(reaction<=30)plan.response=roll(f,2)?'charge':'flee';
     }
     f.jobs.push({...plan,home,owner:o,visited:0,launch:ticks(c),cargo:0});
     o.next+=10*jobs.length;
     if(coast(k))o.away=true;
     if(plan.task==='prune')o.prunedUntil=ticks(c)+month;
   }
 }
 const workTime={shear:20,prune:40,pick:40,fish:408,dive:408,hunt:13};
 const workDelay=o=>o.kind==='fishery'?5-Math.floor(o.staff*4/Services.demand(o)):1;
 function advance(c,j){
   const t=ticks(c),{owner:o,target,task}=j;
   if(o.burning){o.away=false;return false}
   if(j.response&&t-j.launch===(j.route.length-2)*Settlement.steps)encounter(c,j);
   if(j.charge){
     const a=j.charge,age=t-a.time;
     if(age===Settlement.steps)target.origin=a.to;
     if(age<Settlement.steps+32)return true;
     if(a.lost){
       if(age<Settlement.steps+48)return true;
       c.farms.losses++;o.next=t+30;return false;
     }
     j.charge=null;j.work=t;j.kill=t;j.end=t+Settlement.steps+workTime.hunt;
   }
   if(t-j.launch<(j.route.length-1)*Settlement.steps)return true;
   if(j.returning){
     if(coast(o.kind)){
       if(!j.unloading){
         j.unloading=true;o.away=false;
         o.unloadUntil=t+(task==='dive'?200:1+204*workDelay(o));
       }
       if(t<o.unloadUntil)return true;
     }
     if(j.cargo)deposit(o,j.product,j.cargo);
     return false;
   }
   if(!j.work){
     j.work=t;
     j.end=t+Math.ceil(workTime[task]*workDelay(o)*(c.war&&coast(o.kind)&&Favor.active(c,'poseidon') ? .65 : 1));
     if(task==='hunt'){
       j.kill=t+12;
       j.end=j.kill+Settlement.steps+workTime.hunt;
     }
   }
   if(t<j.end)return true;
   if(task==='prune'){
     target.care=g.care;
     if(++j.visited<4){
       const next=choose(c,o,'prune',target.origin);
       if(next){Object.assign(j,next,{launch:t,work:0});return true}
     }
   }else if(task==='pick'){
     j.cargo=target.fruit;target.fruit=0;
   }else{
     if(task==='hunt'){
       // Replace one missing animal per breeding interval, up to seven.
       const f=c.farms;
       f.nextBoar=target.respawn=Math.max(t,f.nextBoar||0)+675;
     }
     if(task==='shear')target.wool=0;
     j.cargo=load;
   }
   const back=route(c,o,target,j.home);
   if(!back)return false;
   Object.assign(j,{route:back.slice().reverse(),launch:t,returning:true,work:0});
   return true;
 }
 function graze(c){
   const f=c.farms,t=ticks(c),animals=[...f.sheep,...f.boars];
   const taken=new Set(animals.flatMap(a=>[a.origin,a.walk?.to]));
   for(const a of animals){
     const boar=a.kind==='boar';
     if(a.respawn){
       if(t<a.respawn||!open(c,a.home))continue;
       a.respawn=0;a.origin=a.home;
     }
     if(a.walk&&t>=a.walk.end){
       if(boar)a.origin=a.walk.to;
       a.walk=null;
     }
     if(a.walk||reserved(f,a)||(t+7*a.origin)%180)continue;
     const list=sides.map(d=>a.origin+d).filter(i=>!taken.has(i)&&ground(i)&&!road(c,i)&&
       !Athens.reserved(c,i)&&(boar?dist(i,a.home)<5:meadow(i)||c.war&&Favor.meadow(c,i)));
     if(list.length)a.walk={to:list[Math.floor(t/180)%list.length],start:t,end:t+(boar?30:120)};
     if(a.walk)taken.add(a.walk.to);
   }
 }
 function tick(c){
   const f=c.farms,t=ticks(c);
   if((t+c.settlement.calendar)%(month/g.updates)===0)grow(c);
   graze(c);
   if(f.jobs.length)f.jobs=f.jobs.filter(j=>advance(c,j));
   if(t%10===0)for(const o of f.sites)dispatch(c,o);
 }
 const pose=(i,dir=5)=>({from:i,to:i,t:0,dir});
 const actions={
   shear:['shepherd','shepherdWork','shepherdLoaded'],
   prune:['grower','growerWork','grower'],
   pick:['grower','growerPick','growerLoaded'],
   hunt:['hunter','hunterAttack','hunterLoaded'],
   fish:['boat','boatFish','boat'],
   dive:['urchinCollector','urchinWork','urchinLoaded']
 };
 function travelers(c,add){
   const f=c.farms,t=ticks(c);
   for(const a of [...f.fish,...f.beds]){
     if(!water(a.origin)||Athens.reserved(c,a.origin)||reserved(f,a))continue;
     const fish=a.kind==='fish',age=(t+a.origin)%360;
     if(!fish||age<200)add(fish?'fishJump':'urchinSpot',pose(a.origin),Math.floor(age/5));
   }
   const hidden=new Set();
   for(const j of f.jobs){
     if(j.unloading)continue;
     const age=t-j.launch,still=t-j.work;
     let role=actions[j.task][j.returning?2:j.work?1:0];
     let frame=j.work?Math.floor(still/(j.task==='dive'?3:2)):age;
     let point=Settlement.along(j.route,age);
     if(j.charge){
       const a=j.charge,elapsed=t-a.time,fight=elapsed-Settlement.steps;
       hidden.add(j.target);
       point.dir=Settlement.along([point.from,a.to],0).dir;
       const boar=Settlement.along([a.from,a.to],elapsed);
       if(fight>=0)boar.dir=(point.dir+4)%8;
       add(fight<0?'boar':fight<32?'boarAttack':'boarIdle',boar,elapsed,j.target);
       role=fight<0?'hunter':fight<32?'hunterAttack':'hunterDeath';
       frame=fight<0?0:fight<32?fight:Math.floor((fight-32)/2);
     }else if(j.work){
       if(j.task==='dive')frame=still<36?Math.floor(still/3):j.end-t<=48?40-Math.ceil((j.end-t)/3):12+Math.floor(still/3)%12;
       const prev=Settlement.along(j.route,(j.route.length-1)*Settlement.steps-1);
       point.dir=prev?.dir??5;
       if(j.task==='shear')hidden.add(j.target);
       if(j.task==='pick'&&j.target.kind==='olive')role='growerShake';
       if(j.task==='hunt'){
         point.dir=Settlement.along([point.from,j.target.origin],0).dir;
         frame=still;
         if(t>=j.kill){
           const step=t-j.kill;
           hidden.add(j.target);
           if(step<Settlement.steps)add('boarDeath',pose(j.target.origin),Math.floor(step/2));
           point=Settlement.along([point.from,j.target.origin],step);
           role=step<Settlement.steps?'hunter':'hunterWork';
           frame=step<Settlement.steps?step:step-Settlement.steps;
         }
       }
     }
     add(role,point,frame,j);
   }
   for(const a of [...f.sheep,...f.boars]){
     if(a.respawn||hidden.has(a))continue;
     const animal=a.kind==='boar'?'boar':a.wool>=50?'sheep':'sheepEmpty';
     let point=pose(a.origin,a.origin%8),moving=false;
     if(a.walk){
       const {start,end,to}=a.walk;
       const back=a.kind==='sheep'&&end-t<30,age=back?t-end+30:t-start;
       point=Settlement.along(back?[to,a.origin]:[a.origin,to],Math.floor(age/2));
       moving=age<30;
     }
     add(animal+(moving?'':'Idle'),point,Math.floor((t+a.origin)/(moving?2:6)),a);
   }
 }
 function info(c,o){
   if(o.owner){
     const line={hunt:'Hunting boar',prune:'Pruning',pick:'Picking fruit',shear:'Shearing sheep',dive:'Collecting urchins',fish:'Fishing'}[o.task];
     const role={hunt:'hunter',prune:'grower',pick:'grower',shear:'shepherd',fish:'boat',dive:'urchin'}[o.task];
     const lines=[HUSBANDRY.roles[role],o.returning?'Returning to the '+names[o.owner.kind]+'.':line];
     if(o.cargo)lines.push(o.cargo+' '+HUSBANDRY.units[o.product]);
     return lines;
   }
   if(o.kind==='boar')return ['Boar','Wild game for a Hunting Lodge.'];
   const lines=[names[o.kind]],k=o.kind;
   if(k==='sheep')return [...lines,'Wool '+o.wool+'%',o.shed?'Tended by a Carding Shed.':'Needs a Carding Shed.'];
   if(Services.demand(o)){
     lines.push(o.staff+' of '+Services.demand(o)+' workers');
     if(o.access==null)lines.push('Connect to the entrance road.');
     else if(!o.staff)lines.push('Waiting for workers.');
   }
   if(harvest[k])lines.push('Growth '+percent(o)+'%   /   Harvest in '+monthName[harvest[k]]);
   if(tree(k))lines.push(o.fruit?o.fruit+' '+HUSBANDRY.units[product[k]]+' ready to pick.':o.care?'Recently pruned.':"Needs a Growers' Lodge.");
   if(k==='hunter'&&c.farms.losses)lines.push(c.farms.losses+' lost on the hunt.');
   if(k==='carder')lines.push(o.herd.length+' of 8 sheep.');
   if(k==='fishery'&&o.boat<200)lines.push('Boat construction '+Math.floor(o.boat/2)+'%');
   if(o.bins){
     const jobs=c.farms.jobs.filter(j=>j.owner===o);
     if(o.unloadUntil>ticks(c))lines.push('Preparing the catch for storage.');
     else if(jobs.length)lines.push(jobs.length+' working outside.');
     else if(o.staff&&k==='grower'&&!c.farms.trees.length)lines.push('Plant vines or olive trees on meadow.');
     else if(o.staff&&coast(k)&&o.launch==null)lines.push(k==='urchin'?'No bed connected by shallow water.':'No accessible fishing grounds.');
     else if(o.staff&&coast(k)&&(k==='urchin'||o.boat===200))lines.push(k==='urchin'?'Searching the shallows.':'Searching for fishing grounds.');
     for(const [p,n] of Object.entries(o.bins))if(n)lines.push(n+' '+HUSBANDRY.units[p]+' in storage.');
     if(Object.values(o.bins).some(n=>n>=load)&&!delivery(c,o))lines.push('Needs space in connected storage.');
     lines.push(Safety.hazard(o));
   }
   return lines;
 }
 return {start,preview,sync,tick,travelers,delivery,deposit,unload,info,shore,route};
})();
