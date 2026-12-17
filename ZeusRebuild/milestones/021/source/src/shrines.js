'use strict';
// Local component plans use a 4x4 module. Rotate the component origins
// and their facing together, then derive each exposed edge of the steps.
const Shrines=(()=>{
 const {N,X,Y,ground,reserved,road}=Athens;
 const {plans,names,levels}=SHRINEART,load=400;
 const sources=c=>(c.settlement.services?.sites||[]).filter(o=>o.kind==='store'||o.partner);
 function start(c){
   c.industry.shrines=[];
   for(const [k,v] of Object.entries(levels[c.level??1]))c.prices[k]=v.cost;
 }
 function prepare(o){
   const {origin,kind,rotation:r}=o,{w,h,parts}=plans[kind];
   const height=new Map();
   o.parts=parts.map(([x,y,code,z,n])=>{
     const dx=[x,y,w-x-n,h-y-n][r],dy=[y,w-x-n,h-y-n,x][r];
     const i=origin+dx+N*dy;
     for(let v=0;v<n;v++)for(let u=0;u<n;u++)height.set(i+u+N*v,z);
     return {i,code,z,n};
   });
   const days=[],marble=[],sculpture=[],figures=[],floors=[];
   o.trees=[];o.ore=[];
   for(const p of o.parts){
     const {i,code,z}=p;
     if(code===1000){
       const inside=d=>height.get(i+d)>z;
       let dx=+inside(1)-inside(-1),dy=+inside(N)-inside(-N);
       // Two adjacent high faces meet at an inside corner. A lone
       // diagonal high tile calls for the matching outside corner.
       const inward=dx&&dy;
       if(!dx&&!dy)for(const d of [1+N,N-1,-1-N,1-N])if(inside(d)){
         dx=X(i+d)-X(i);dy=Y(i+d)-Y(i);break;
       }
       const edge=inward?[1491,1492,1494,1493][(dx>0?1:0)+(dy>0?2:0)]:
         [1487,1488,1489,1486,1484,1490,1485,1484,1483][4+dx+dy*3];
       p.icon='Rs'+edge+'_'+z;
     }else if(code>1000){
       if(code===1001||code===1003){
         const silver=code===1001;
         p.icon='T'+((silver?563:548)+ATHENS.variation[i]%8);
         o.ore.push({origin:i,kind:silver?'silver':'copper',id:p.icon,sanctuary:true});
       }else{
         p.tree={origin:i,cells:[i],kind:code===1002?'olive':'vine',growth:HUSBANDRY.growth.max,fruit:0,care:0};
         o.trees.push(p.tree);
       }
     }else if(code===0||code===1||code===110){
       const rear=code!==110&&((code===1)!==(r>=2));
       const variant=(r&1)+(rear?2:0);
       p.temple=true;
       if(code===1)continue;
       for(let stage=1;stage<=3;stage++){
         const count=code===0?2:1;
         for(let j=0;j<count*(stage===3?2:1);j++)days.push({k:'marble',name:'Temple',stage:0});
         if(stage<3)for(let j=0;j<count;j++)days.push({k:'wood',name:'Temple',stage:0});
         days.at(-1).stage=stage;p.variant=variant;
       }
     }else if(code===2){
       marble.push({k:'marble',name:'Altar',p,id:'R1459_'+z});
     }else if(code>=7&&code<=54){
       const idx=code-7;
       sculpture.push({k:'sculpture',name:'Bronze sculpture',p,id:'R'+(1399+(idx&~3)+((idx-r)&3))+'_'+z});
     }else if(code>=61&&code<=108){
       const idx=code-61;
       figures.push({k:'wood',name:'Scaffolding'},{k:'marble',name:'Statue',p,id:'Rblock_'+z},
         {k:'marble',name:'Statue',p,id:'Rg'+(1+(idx>>2))+'_'+((idx-r)&3)+'_'+z});
     }else{
       p.fire=code>=111;
       p.floor='R'+(code===109?1187:1447+code-(p.fire?111:55))+'_'+z;
       floors.push(p);
     }
   }
   for(const p of o.parts)if(p.code===1)p.variant=(r&1)+(r<2?2:0);
   // One four-load cart covers eight half-load pavement sections.
   const paving=[];
   for(let j=0;j<floors.length;j+=8)paving.push({k:'marble',name:'Paving',tiles:floors.slice(j,j+8)});
   o.tasks=[...paving,...days,...marble,...figures,...sculpture];
   o.index=o.progress=o.materials=0;o.complete=false;
 }
 function preview(c,kind,origin,rotation=0){
   const p=plans[kind],r=rotation&3,cost=c.prices[kind],sites=c.industry.shrines;
   const w=r%2?p.h:p.w,h=r%2?p.w:p.h;
   const cells=Array.from({length:w*h},(_,j)=>origin+j%w+N*Math.floor(j/w));
   const o={kind,origin,rotation:r,cells,w,h,sanctuary:true,jobsNeeded:levels[c.level??1][kind].staff};
   const message=sites.some(v=>v.kind===kind)||kind==='hermes'&&c.industry.site?'Already built':
     sites.length+Number(!!c.industry.site)>=(c.shrineLimit??4)?'Sanctuary limit reached':
     cells.some(i=>!ground(i)||road(c,i)||reserved(c,i)||Athens.occupiedByFigure(c,i))?'Site unavailable':
     c.money<cost?'Not enough drachmas':Supplies.available(c,'marble')*100<p.base?'Need '+p.base/100+' loads of marble':'';
   o.ok=!message;
   return {shrine:kind,objects:[o],total:message?0:cost,message};
 }
 function pay(c,o){
   if(!o.ok)return false;
   let left=plans[o.kind].base;
   const orders=[];
   for(const store of sources(c)){
     const n=Math.min(left,Supplies.units(store,'marble'));
     if(n)orders.push({store,n});
     left-=n;if(!left)break;
   }
   if(left)return false;
   prepare(o);
   for(const {store,n} of orders)Supplies.add(store,'marble',-n);
   o.receipts=orders;return true;
 }
 function refund(c,o){
   const list=sources(c);
   for(const {store,n} of o.receipts||[]){
     if(!list.includes(store))continue;
     // Redeliver as much as the original bays can still hold.
     const units=store.partner?Math.min(n,100*Trade.room(store,store.rows.find(r=>r.kind==='marble'))):
       Math.min(n,Supplies.room(store,'marble'));
     if(units>0)Supplies.add(store,'marble',units);
   }
   o.receipts=[];
 }
 function sync(c,network){
   const d=c.industry;
   for(const [i,v] of d.resources)if(v.sanctuary)d.resources.delete(i);
   d.shrines=c.orders.flatMap(g=>g.items).filter(o=>o.sanctuary);
   for(const o of d.shrines){
     o.access=Services.access(o,network);
     if(o.complete)for(const ore of o.ore)d.resources.set(ore.origin,ore);
     const t=o.shipment;
     if(t&&(!sources(c).includes(t.store)||!t.path.every(i=>network.has(i))||
       (t.back?t.path[0]:t.path.at(-1))!==o.access))o.shipment=null;
   }
 }
 function trees(c){return c.industry.shrines.filter(o=>o.complete).flatMap(o=>o.trees)}
 function finish(c,o){
   o.index=o.tasks.length;o.progress=o.materials=0;o.complete=true;o.shipment=null;
   Settlement.sync(c);return o;
 }
 function assemble(c,j){
   const o=j.site;j.onSite=true;
   if(o.materials===load){
     o.progress+=j.owner.staff;
     if(o.progress>=4000){
       o.materials=o.progress=0;o.index++;
       if(o.index===o.tasks.length)finish(c,o);
     }
   }
   return true;
 }
 function tick(c,busy){
   const d=c.industry,t=c.settlement.tick;
   for(const o of d.shrines){
     if(o.complete||o.access==null)continue;
     const trip=o.shipment;
     if(trip&&t-trip.launch>=(trip.path.length-1)*Settlement.steps+Industry.tail){
       if(trip.back)o.shipment=null;
       else{
         const {store,k}=trip;
         if(store.staff&&!Supplies.held(c,k)&&Supplies.units(store,k)>=load){
           Supplies.add(store,k,-load);o.materials=load;
         }
         trip.back=true;trip.launch=t;trip.path.reverse();
       }
     }
   }
   if(t%10)return;
   const open=d.shrines.filter(o=>!o.complete&&o.access!=null);
   if(!open.length)return;
   const count=o=>d.jobs.filter(j=>j.site===o).length;
   for(const guild of d.sites){
     if(guild.kind!=='guild'||!guild.staff||busy(d,guild).length)continue;
     const target=open.map(o=>({site:o,path:Services.pathTo(c,guild.access,o.access)}))
       .filter(v=>v.path).sort((a,b)=>count(a.site)-count(b.site)||a.path.length-b.path.length)[0];
     if(!target)continue;
     const {site,path}=target;
     d.jobs.push({owner:guild,site,home:guild.access,target:site.access,path,launch:t,travel:(path.length-1)*Settlement.steps});
   }
   for(const o of open){
     if(o.shipment||o.materials||!d.jobs.some(j=>j.site===o&&j.onSite&&j.owner.staff))continue;
     const k=o.tasks[o.index].k;
     if(Supplies.held(c,k))continue;
     let trip;
     for(const store of sources(c)){
       if(!store.staff||Supplies.units(store,k)<load||open.some(v=>v.shipment?.store===store&&!v.shipment.back))continue;
       const path=Services.pathTo(c,store.access,o.access);
       if(path&&(!trip||path.length<trip.path.length))trip={store,k,path,launch:t};
     }
     if(trip)o.shipment=trip;
   }
 }
 function paint(c,o,draw){
   const depth=i=>X(i)+Y(i);
   if(!o.parts){
     for(const i of o.cells)draw('R1453_0',i,depth(i));return;
   }
   const built=new Map();let phase=0;
   for(let j=0;j<o.index;j++){
     const task=o.tasks[j];
     if(task.p)built.set(task.p,task.id);
     if(task.tiles)for(const floor of task.tiles)built.set(floor,floor.floor);
     if(task.stage)phase=task.stage;
   }
   for(const p of o.parts){
     const {i,n,z,code}=p;
     if(code===1000){draw(p.icon,i,depth(i));continue}
     if(code>1000){
       if(o.complete){
         const v=p.tree;
         const id=v?'G'+((v.kind==='olive'?497:503)+(v.fruit?5:Math.min(4,Math.floor(v.growth*5/HUSBANDRY.growth.max)))):p.icon;
         draw(id,i,depth(i));
       }
       continue;
     }
     let id=built.get(p);
     if(p.fire&&o.complete)id='Rf'+(Math.floor(c.settlement.tick/4)%12)+'_'+z;
     if(p.temple&&phase)id='Rt'+phase+'_'+p.variant+'_'+z;
     if(!id||n>1){
       for(let y=0;y<n;y++)for(let x=0;x<n;x++){
         const tile=i+x+y*N;
         draw('R'+(n>1?1447:1453+ATHENS.variation[tile]%6)+'_'+z,tile,depth(i)-.1);
       }
     }
     if(id)draw(id,i,depth(i)+n-1);
   }
 }
 function info(c,o){
   const lines=[names[o.kind],o.index+' of '+o.tasks.length+' stages complete.'];
   if(o.complete){
     lines.push(o.access==null?'Connect to a road.':(o.staff||0)+' of '+o.jobsNeeded+' workers.');
     if(o.priest)lines.push(o.priest.back?'Priest returning with an offering.':'Priest seeking an offering.');
     else if(o.neglected)lines.push('Provide a goat, sheep or a load of food.');
     else if(o.lastOffering)lines.push('Last offering was '+o.lastOffering+'.');
     return lines;
   }
   const left={marble:0,wood:0,sculpture:0};
   for(const t of o.tasks.slice(o.index+Number(!!o.materials)))left[t.k]+=t.k==='sculpture'?1:4;
   lines.push(left.marble+' marble, '+left.wood+' wood, '+left.sculpture+' sculptures needed.');
   const k=o.tasks[o.index].k;
   lines.push(o.tasks[o.index].name+'   '+Math.floor(o.progress/40)+'%');
   if(o.access==null)lines.push('Connect a road to the platform.');
   else if(!c.industry.jobs.some(j=>j.site===o&&j.onSite))lines.push('Waiting for an artisan.');
   else if(!o.materials)lines.push(Supplies.held(c,k)?'Release the stockpile of '+k+'.':o.shipment&&!o.shipment.back?'Ox cart en route.':
     'Need '+(k==='sculpture'?'a sculpture':'four loads of '+k)+' at one staffed store.');
   return lines;
 }
 return {start,preview,pay,refund,sync,finish,assemble,tick,paint,trees,info};
})();
