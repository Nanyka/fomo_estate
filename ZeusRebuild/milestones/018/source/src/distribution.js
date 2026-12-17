'use strict';
// The exercise map unlocks extra goods and buildings. Existing Athens
// scenarios keep their own build permissions and partner activation dates.
const Distribution=(()=>{
 const {N,X,Y,cell,ground,reserved,road}=Athens;
 const districts=['storage','market','caravans','harbor','ranch'];
 const vendors=['food','fleece','oil','wine','arms','horse'];
 const products={food:'cheese',fleece:'fleece',oil:'oil',wine:'wine',arms:'armor',horse:'horse'};
 const load=Supplies.load;
 function start(c){
   c.distribution=true;
   for(const [k,v] of Object.entries(DISTRIBUTION.levels[c.level]))c.prices[k]=v.cost;
 }
 function ranch(c,i){
   const square=(start,n)=>Array.from({length:n*n},(_,j)=>start+j%n+Math.floor(j/n)*N);
   const options=MARKETART.corrals.map(([dx,dy])=>{
     const corral=i+dx+N*dy,cells=[...square(i,3),...square(corral,4)];
     const ok=cells.every(t=>ground(t)&&!reserved(c,t)&&!road(c,t)&&!Athens.occupiedByFigure(c,t));
     return {kind:'ranch',origin:i,corral,cells,ok,horses:0};
   });
   const o=options.find(t=>t.ok)||options[0];
   const message=!o.ok?'Clear room for a ranch and corral':c.money<c.prices.ranch?'Not enough drachmas':'';
   o.ok=!message;
   return {objects:[o],message,total:o.ok?c.prices.ranch:0};
 }
 // In the supplied edition horses eat on day 15. The staff percentage
 // limits the herd, and a new foal requires a six-month food reserve.
 function tick(c){
   const time=c.settlement.tick+c.settlement.calendar;
   if(time%800!==750)return;
   for(const o of c.settlement.services?.sites||[]){
     if(o.kind==='estate'){
       for(const k of ['oil','wine'])if(o[k])o[k]--;
       continue;
     }
     if(o.kind!=='ranch')continue;
     const cap=Math.floor(Math.floor(o.staff*100/Services.demand(o))*6/100),feed=DISTRIBUTION.feed;
     if(o.horses>cap)o.horses--;
     if(o.stock<feed*o.horses)o.horses=Math.max(0,o.horses-(o.stock?1:2));
     o.stock=Math.max(0,o.stock-feed*o.horses);
     if(Math.floor(time/800)%2===0&&o.horses<cap&&o.stock>=Math.max(50,(o.horses+1)*feed*6)){
       o.stock-=50;o.horses++;
     }
   }
 }
 function travelers(c,add){
   for(const o of c.settlement.services?.sites||[])if(o.kind==='ranch'&&o.horses){
     // Each horse walks its own lane between opposite ends of the corral.
     for(let i=0;i<o.horses;i++){
       const t=(c.settlement.tick+31*i)%240;
       const start=o.corral+(i%3)*N+(i>2?2:0),end=start+1;
       const back=t>=120,age=back?t-120:t;
       const p=Settlement.along(back?[end,start]:[start,end],Math.min(14,age));
       add(age>14?'horseIdle':'horse',p,age>14?Math.floor(age/5):age,o);
     }
   }
 }
 function status(c,vendor){
   const t=DISTRIBUTION.market;
   if(!vendor)return t[10];
   if(vendor.buying===false)return t[11];
   if(!vendor.staff)return t[19];
   if(vendor.stock)return t[17];
   if(c.settlement.services.jobs.some(j=>j.owner===vendor&&j.kind==='buyer'))return t[18];
   const report={};
   if(Supplies.pickup(c,vendor,report))return t[12];
   return t[report.far?15:report.held?16:14];
 }
 function market(c,site){
   const market=site.market??site.origin;
   const sites=c.settlement.services?.sites||[];
   return vendors.map(k=>{
     const stall=sites.find(o=>o.kind===k&&o.market===market);
     return {k,stall,name:Services.names[k],product:products[k],stock:stall?.stock||0,label:status(c,stall)};
   });
 }
 function eligible(home,k){
   if(!home.residents)return false;
   if(k==='oil')return home.elite||home.level>=4;
   return home.elite&&['wine','arms','horse'].includes(k);
 }
 const quota={oil:8,wine:8,arms:4,horse:4};
 const need=(h,k)=>eligible(h,k)&&(h[k]||0)<=quota[k]/2;
 function sell(h,stall){
   const k=stall.kind;
   if(!need(h,k))return;
   const unit=k==='horse'||k==='arms'?load:1;
   const qty=Math.min(Math.floor(stall.stock/unit),quota[k]-(h[k]||0));
   h[k]=(h[k]||0)+qty;stall.stock-=qty*unit;
 }
 function prices(c){
   const partners=Trade.catalog(c).filter(p=>p.month<=Trade.month(c));
   return Object.entries(DISTRIBUTION.prices).map(([k,price])=>{
     const cities=[];
     for(const p of partners){
       const r=p.rows.find(row=>row.kind===k&&row.from<=Trade.month(c));
       if(!r)continue;
       const post=Trade.sites(c).find(o=>o.partner===p.id);
       cities.push({p,post,selling:r.export,active:post?.rows.some(v=>v.kind===k&&v.enabled)});
     }
     cities.sort((a,b)=>Number(!!b.active)-Number(!!a.active)||Number(!!b.post)-Number(!!a.post));
     return {k,name:DISTRIBUTION.items[k],price,cities};
   });
 }
 function info(c,o){
   if(o.kind==='ranch')return ['Horse Ranch',o.staff+' of '+Services.demand(o)+' workers',o.horses+' horses in the corral',
     o.stock+' of 800 units of wheat',o.access==null?'Connect the ranch to a road.':
     o.stock<60?'Bring wheat from a farm, importer or Storehouse.':'An Agora Horse Trainer can collect horses here.',Safety.hazard(o)];
   if(o.kind==='estate')return ['Elite residence','Distribution exercise',o.food+' food, '+(o.fleece||0)+' fleece, '+(o.oil||0)+' oil',
     (o.wine||0)+' wine, '+(o.arms||0)+' suits of armor, '+(o.horse||0)+' horses'];
 }
 return {start,districts,ranch,tick,travelers,vendors,market,status,prices,info,sell,need};
})();
