'use strict';
// The partner keeps its annual tally even when a post is moved. Stock and
// buying orders belong to the building. Amounts here are whole trader loads.
const Trade=(()=>{
 const exit=Athens.cell(157,46);
 const month=city=>1+Math.floor((city.settlement.calendar+city.settlement.tick)/800);
 const sites=city=>city.settlement.services?.sites.filter(o=>o.partner)||[];
 const catalog=city=>city.distribution?DISTRIBUTION.partners:TRADE.partners;
 const partner=(city,id)=>catalog(city).find(p=>p.id===id);
 const yearOf=city=>Math.floor((month(city)-(city.distribution||city.episode?1:0))/12);
 function enable(city){
   city.trade={year:yearOf(city),counts:{},convoys:[]};
   sync(city);
 }
 function options(city,kind='post'){
   return catalog(city).filter(p=>(kind==='all'||!!p.sea===(kind==='pier'))&&p.month<=month(city)&&!sites(city).some(o=>o.partner===p.id));
 }
 function sync(city){
   const posts=sites(city);
   const traffic=city.trade;
   // Roads may change while a caravan is approaching. Replan only the
   // unwalked portion, leaving both pack animals on their original tiles.
   traffic.convoys=traffic.convoys.filter(c=>{
     if(!posts.includes(c.post))return false;
     const age=city.settlement.tick-c.launch;
     const next=Math.max(0,Math.ceil(age/Settlement.steps));
     if(next>=c.path.length)return true;
     if(!Athens.road(city,c.path[next]))return false;
     if(c.stop>=0&&age>=c.stop*Settlement.steps){
       if(c.path.slice(next).every(i=>Athens.road(city,i)))return true;
       const tail=Services.pathTo(city,c.path[next],exit);
       if(!tail)return false;
       c.path=c.path.slice(0,next).concat(tail);
     }else{
       const route=journey(city,c.post,c.path[next]);
       if(!route.path)return false;
       c.path=c.path.slice(0,next).concat(route.path);
       c.stop=route.stop<0?-1:next+route.stop;
     }
     return true;
   });
   for(const post of posts){
     post.nextCaravan??=city.settlement.tick+40;
     post.rows??=partner(city,post.partner).rows.map(r=>({...r,stock:0,limit:TRADE.capacity,enabled:false}));
   }
   if(city.distribution)Sea.sync(city,posts);
 }
 const tally=(city,post)=>city.trade.counts[post.partner]??={};
 function model(city,post){
   const counts=tally(city,post);
   const jobs=city.settlement.services.jobs.filter(j=>j.owner===post&&j.kind==='freight');
   const exporting=city.settlement.services.jobs.some(j=>j.target===post&&j.dest);
   const activity=jobs.length||exporting?DISTRIBUTION.orders[exporting?jobs.length?36:34:35]:null;
   return {name:partner(city,post.partner).name,kind:post.kind,multiple:sites(city).length>1,activity,capacity:TRADE.capacity,needed:TRADE.needed,road:post.access!=null,
     staff:post.staff,rows:post.rows.filter(r=>r.from<=month(city)).map(r=>({...r,traded:counts[r.kind]||0}))};
 }
 function conflict(city,post,key){
   const [action,kind]=key.split(':');
   const row=post.rows.find(r=>r.kind===kind);
   if(action!=='toggle'||!row||row.enabled)return null;
   const other=sites(city).find(o=>o!==post&&o.rows.some(r=>r.kind===kind&&r.export!==row.export&&r.enabled));
   if(!other)return null;
   return {other,kind,name:partner(city,other.partner).name,buying:row.export};
 }
 function change(city,post,key,confirm=false){
   const existing=conflict(city,post,key);
   if(existing){
     if(!confirm)return false;
     const row=post.rows.find(r=>r.kind===existing.kind);
     for(const other of sites(city))for(const r of other.rows)
       if(r.kind===row.kind&&r.export!==row.export)r.enabled=false;
   }
   const [action,kind]=key.split(':');
   const row=post.rows.find(r=>r.kind===kind&&r.from<=month(city));
   if(!row)return;
   if(action==='toggle')row.enabled=!row.enabled;
   if(action==='down')row.limit=Math.max(0,row.limit-1);
   if(action==='up')row.limit=Math.min(TRADE.capacity,row.limit+1);
 }
 function room(post,row){
   // Each of the 15 bays accepts four loads of a single commodity.
   const others=post.rows.reduce((n,r)=>n+(r===row?0:4*Math.ceil(r.stock/4)),0);
   return Math.max(0,Math.min(row.limit,TRADE.capacity-others)-row.stock);
 }
 function exchange(city,post,capacity=city.distribution||city.episode?8:2){
   if(post.access==null||post.staff*2<TRADE.needed||post.burning)return;
   const counts=tally(city,post);
   // Each direction has its own carrying allowance. Rotate through the
   // commodities so one large order cannot starve the next indefinitely.
   post.tradingUntil=city.settlement.tick+60;
   for(const selling of [false,true]){
     let left=capacity;
     const rows=post.rows.filter(r=>r.enabled&&r.export===selling&&r.from<=month(city));
     const start=rows.findIndex(r=>r.kind===post[selling?'lastSale':'lastBuy'])+1;
     for(let round=0;round<capacity&&left;round++)for(let i=0;i<rows.length&&left;i++){
       const r=rows[(start+i)%rows.length],n=Supplies.size(r.kind)/Supplies.load;
       if(n>left||selling&&Supplies.held(city,r.kind)||(counts[r.kind]||0)>=r.yearly)continue;
       if(selling?r.stock<n:room(post,r)<n||r.price>city.money)continue;
       city.money+=selling?r.price:-r.price;
       r.stock+=selling?-n:n;
       counts[r.kind]=(counts[r.kind]||0)+1;
       post[selling?'lastSale':'lastBuy']=r.kind;
       left-=n;
     }
   }
 }
 function journey(city,post,entry){
   if(post.access!=null){
     const first=Services.pathTo(city,entry,post.access),last=Services.pathTo(city,post.access,exit);
     if(first&&last)return {path:first.concat(last.slice(1)),stop:first.length-1};
   }
   return {path:Services.pathTo(city,entry,exit),stop:-1};
 }
 function dispatch(city,post){
   // Original saves show two caravans 17 road tiles apart. Unconnected
   // caravans pass straight through to the far end of the Athens highway.
   const tick=city.settlement.tick;
   if(tick<post.nextCaravan||post.kind==='pier')return;
   const live=city.distribution||city.episode;
   if(live){
     // Each merchant and its two pack animals need room at the same entrance.
     if(city.trade.convoys.some(v=>tick-v.launch<120))return;
     const rows=post.rows.filter(r=>r.from<=month(city)&&r.yearly);
     const max=Math.ceil(rows.reduce((n,r)=>n+Math.min(3,Math.ceil(r.yearly/12)),0)/Math.max(1,rows.length));
     if(city.trade.convoys.filter(v=>v.post===post).length>=max)return;
   }
   const {path,stop}=journey(city,post,Settlement.entry);
   post.nextCaravan=tick+(live?city.war&&Favor.active(city,'hermes')?180:250:2210);
   if(!path)return;
   for(const gap of live?[0]:[0,255])city.trade.convoys.push({post,launch:tick+gap,path,stop});
 }
 function tick(city){
   const trade=city.trade,now=city.settlement.tick,year=yearOf(city);
   if(year!==trade.year){trade.year=year;trade.counts={}}
   if(now%10===0)for(const o of sites(city))dispatch(city,o);
   if(city.distribution)Sea.tick(city,exchange);
   if(!trade.convoys.length)return;
   const steps=Settlement.steps;
   trade.convoys=trade.convoys.filter(c=>{
     if(city.beast?.action==='attack'&&city.beast.target.ref===c)return true;
     const age=now-c.launch;
     if(c.stop>=0&&age===steps*c.stop&&c.path[c.stop]===c.post.access)exchange(city,c.post);
     return age<steps*(c.path.length-1)+46;
   });
 }
 function travelers(city){
   const all=[],steps=Settlement.steps;
   for(const c of city.trade.convoys)for(const delay of [0,23,46]){
     const elapsed=city.settlement.tick-c.launch-delay;
     if(elapsed<0||elapsed>=(c.path.length-1)*steps)continue;
     all.push({...Settlement.along(c.path,elapsed),frame:elapsed,job:{kind:delay?'donkey':'merchant'}});
   }
   return all;
 }
 function bays(post){
   const out=[];
   for(const r of post.rows||[])for(let n=r.stock;n>0;n-=4)out.push(Supplies.bayFrame(r.kind,n));
   return out;
 }
 return {month,sites,catalog,enable,conflict,options,sync,model,change,room,tick,travelers,bays};
})();
