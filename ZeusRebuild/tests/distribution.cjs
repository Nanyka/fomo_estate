'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,Athens:A,Distribution:D,DISTRIBUTION:M,Supplies:P,Settlement:S,Trade:T,CityView:CV,
   drawCity,Advisors:X,Services:V,place}=await load();
 const I=A.cell,sites=c=>c.settlement.services?.sites||[],find=(c,k)=>sites(c).find(o=>o.kind===k);
 const jobs=c=>c.settlement.services.jobs,blank=scene('sandbox'),athens=scene('athens');
 assert.equal(M.levels.length,5);assert.equal(D.prices(blank).length,17);
 assert.equal(T.options(blank,'all').length,4);assert.equal(T.options(blank,'pier').length,2);
 assert.equal(T.options(athens,'pier').length,0);
 for(const k of Object.keys(M.names)){
   assert.equal(blank.prices[k],M.levels[1][k].cost);assert.equal(athens.prices[k],undefined);
 }
 const lot=A.preview(blank,'great',I(58,115)),o=lot.objects[0];
 assert.equal(lot.total,80);assert.equal(o.cells.length,24);assert.equal(o.strip.length,6);
 assert(A.commit(blank,lot));assert(o.strip.every(i=>A.road(blank,i)));
 for(const [index,k] of D.vendors.entries()){
   assert(A.commit(blank,A.preview(blank,k,o.slots[index])));
   assert.equal(A.preview(blank,k,o.slots[(index+1)%6]).total,0);
 }
 assert(A.clear(blank,o.strip[1]));assert(!sites(blank).some(s=>A.vendor(s.kind)));
 A.undo(blank);assert.equal(D.market(blank,o).filter(r=>r.stall).length,6);
 const ranchPlan=A.preview(blank,'ranch',I(70,114));
 assert.equal(new Set(ranchPlan.objects[0].cells).size,25);assert(A.commit(blank,ranchPlan));
 const ranch=find(blank,'ranch');
 const feed=t=>{blank.settlement.tick=t-blank.settlement.calendar;D.tick(blank)};
 ranch.stock=800;ranch.staff=V.demand(ranch);
 feed(749);assert.equal(ranch.horses,0);feed(750);assert.equal(ranch.horses,1);assert.equal(ranch.stock,750);
 feed(1550);assert.equal(ranch.stock,740);feed(2350);assert.equal(ranch.horses,2);
 ranch.stock=0;feed(3150);assert.equal(ranch.horses,0);
 ranch.stock=800;ranch.staff=0;feed(3950);assert.equal(ranch.horses,0);
 console.log('PASS five price levels, campaign restrictions, six stalls, market removal, ranch footprint, feeding and labor');

 const storage=scene('storage'),[g,g2,warehouse,store]=sites(storage);
 assert.equal(jobs(storage).filter(j=>j.amount===400).length,4);
 assert.equal(jobs(storage).filter(j=>j.fetch).length,2);
 S.advance(storage,55);
 assert.deepEqual([g.stock,g2.stock,warehouse.stock,store.stock],[600,1800,800,1200]);
 assert.equal(P.units(g2,'carrots'),600);assert.equal(P.units(store,'wood'),800);
 assert.equal(P.units(store,'fleece'),400);assert.equal(P.room(store,'fleece'),0);
 for(const order of [1,2,3,0]){P.command(store,'accept','oil');assert.equal(P.order(store,'oil'),order)}
 for(let i=0;i<36;i++)P.command(store,'less','oil');
 assert.equal(P.limit(store,'oil'),0);P.command(store,'more','oil');assert.equal(P.room(store,'oil'),100);
 P.command(store,'refuse');assert(P.types.store.every(k=>P.order(store,k)===3));
 const interrupted=scene('storage'),[source,target]=sites(interrupted);
 P.command(target,'accept','carrots');P.command(source,'accept','onions');
 S.advance(interrupted,20);assert.equal(source.stock,2400);assert.equal(target.stock,0);
 const route=scene('storage'),[a,b]=sites(route);route.settlement.services.jobs=[];
 b.staff=8;assert(!P.freight(route,b));b.staff=9;assert(P.freight(route,b).fetch);
 a.staff=8;assert(!P.freight(route,a));a.staff=9;assert.equal(P.freight(route,a).amount,400);
 P.command(a,'accept','carrots');assert(!P.freight(route,b));
 // Force a road detour. The Get cart crosses open land, an ordinary walker follows the U.
 const detour=scene('sandbox');
 place(detour,'road',[49,117],[49,106]);place(detour,'road',[59,117],[59,106]);
 place(detour,'store',[50,106]);place(detour,'store',[56,106]);
 const [w1,w2]=sites(detour);w1.staff=w2.staff=12;P.add(w1,'oil',800);P.command(w2,'accept','oil');
 const shortcut=P.freight(detour,w2);
 assert(shortcut.path.some(i=>!A.road(detour,i)));assert(shortcut.path.every(i=>P.open(detour,i)));
 assert(shortcut.path.length<V.pathTo(detour,w1.access,w2.access).length);
 console.log('PASS four storage orders, limits, interrupted deliveries, half staffing, no Get loop and off-road collection');

 const market=scene('market'),food=find(market,'food'),oil=find(market,'oil'),estate=market.settlement.houses.find(h=>h.elite);
 const buyers=jobs(market).filter(j=>j.kind==='buyer');
 assert.equal(buyers.length,6);assert(buyers.every(j=>j.route.every(i=>A.road(market,i))));
 assert.equal(buyers.find(j=>j.owner.kind==='horse').target.kind,'ranch');
 P.toggle(market,'fish');assert.equal(P.pickup(market,food).amount,800);P.toggle(market,'fish');
 const panel=CV.state('market',market);X.show(panel,'market',food);drawCity(market,panel);
 assert.equal(panel.controls.filter(b=>b.key.startsWith('stall:')).length,6);
 X.act(market,panel,'stall:oil');assert.equal(oil.buying,false);
 X.act(market,panel,'stall:oil');assert.equal(oil.buying,true);
 S.advance(market,25);
 for(const k of D.vendors)assert(estate[k]>0,k);
 assert.equal(estate.horse+find(market,'horse').stock/100+find(market,'ranch').horses,4);
 // The oil is dispatched on the next visit once a common home has become a Tenement.
 S.advance(market,45);assert(market.settlement.houses.some(h=>h.level>=5&&h.food&&h.fleece&&h.oil&&!h.wine));
 const held=scene('market');P.toggle(held,'oil');S.advance(held,12);
 assert.equal(find(held,'oil').stock,0);assert.equal(P.units(find(held,'store'),'oil'),500);
 assert.equal(D.status(held,find(held,'oil')),M.market[16]);
 P.toggle(held,'oil');S.advance(held,15);assert(find(held,'oil').stock>0);
 console.log('PASS vendors shop by road, collect eight loads of food, honor stockpiles and deliver all six goods');

 const land=scene('caravans'),[first,other]=T.sites(land),funds=land.money;
 assert.equal(T.options(land).length,0);assert.equal(T.options(land,'all').length,2);
 S.advance(land,8);
 const convoys=land.trade.convoys;
 assert(convoys.length>=2);assert.equal(new Set(convoys.map(c=>c.launch)).size,convoys.length);
 S.advance(land,80);
 let cash=funds;
 for(const post of [first,other])for(const r of T.model(land,post).rows){
   assert(r.traded<=r.yearly);assert(r.stock<=r.limit);if(r.enabled)assert(r.traded>0);
   cash+=(r.export?1:-1)*r.traded*r.price;
 }
 assert.equal(land.money,cash);
 const conflict=scene('caravans'),[p1,p2]=T.sites(conflict);
 S.advance(conflict,8);
 const wheat=p1.rows.find(r=>r.kind==='wheat');assert(wheat.stock>0);
 assert.equal(T.change(conflict,p2,'toggle:wheat'),false);assert(wheat.enabled);
 T.change(conflict,p2,'toggle:wheat',true);assert(!wheat.enabled);
 assert.equal(P.units(p1,'wheat'),0,'already delivered export stock is for traders only');
 const hold=scene('caravans');P.toggle(hold,'oil');S.advance(hold,82);
 assert.equal(T.model(hold,T.sites(hold)[1]).rows.find(r=>r.kind==='oil').traded,0);
 const harbor=scene('harbor');S.advance(harbor,11);
 assert(T.model(harbor,T.sites(harbor)[0]).rows.some(r=>r.traded));
 console.log('PASS staggered land routes, annual limits, treasury reconciliation, trade conflicts, reserved exports and sea trade');
 const {nodes,location,document:doc,window:w}=page('city.html','#sandbox');
 const canvas=nodes.city,label=()=>canvas['aria-label'];
 await wait(()=>canvas.onpointerdown||nodes.reason.textContent,'Distribution');
 assert(!nodes.reason.textContent,nodes.reason.textContent);
 const start=hash=>{location.hash='#'+hash;w.hashchange();w.advance(0)};
 const key=key=>doc.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x/2,clientY:25+y/2,pointerId:1,button:0,preventDefault(){}});
 const tap=p=>{canvas.onpointerdown(p);canvas.onpointerup(p)};
 const point=(i,cam)=>{const [x,y]=A.project(i,cam);return pos(x,y+30)};
 const ui=CV.state('sandbox',blank);
 function click(k,menu=null,tab=3,partners=[]){
   const b=CV.items({...ui,tab,menu,partners}).find(o=>o.key===k);
   assert(b,k);tap(pos(b.x+b.w/2,b.y+b.h/2));
 }
 for(const k of Object.keys(M.names)){
   start('sandbox/'+k);
   if(k==='pier'){
     assert.match(label(),/Odessos.*Delos/);
     click('pier:5','trading',3,T.options(blank,'pier'));tap(point(I(187,122),[181,285]));
   }else{
     assert(label().includes('Paused. '+M.names[k]+'.'),label());
     if(k==='ranch')tap(point(I(58,114),blank.cam));
     else{
       click('markets');click('pick:great','markets');tap(point(I(58,115),blank.cam));
       if(k!=='great'){click('markets');click('pick:'+k,'markets');tap(point(I(58,115),blank.cam))}
     }
   }
   const spend=blank.prices[k]+(A.vendor(k)?80:0);
   assert(label().includes(100000-spend+' drachmas'),label());key('z');
   assert(label().includes(100000-spend+blank.prices[k]+' drachmas'),label());
 }
 for(const id of D.districts){
   click('file');click('act:'+id,'file');assert.equal(location.hash,'#'+id);
   w.hashchange();w.advance(0);assert.match(label(),/Paused. Distribution/);
   key('g');assert.match(label(),/Trade prices.*Thermopylai.*Marathon/);key('Escape');
   click('see0');click('see0');key('p');w.advance(1300);assert(!label().includes('Paused'));
   key('d');assert.match(label(),/Wheat.*Fleece.*Olive oil/);key('Escape');
 }
 start('market');tap(point(I(62,115),market.cam));assert.match(label(),/Agora.*Oil Vendor.*Horse Trainer/);
 tap(pos(579,345));assert.match(label(),/Oil Vendor 0 Not Buying/);key('Escape');
 start('storage');tap(point(I(63,114),storage.cam));assert.match(label(),/Fleece 0 Get limit 4/);
 tap(pos(605,571));assert.match(label(),/Fleece 0 Don't Accept/);key('Escape');
 start('caravans');key('d');assert.match(label(),/Fish 0 Import.*Wheat 8 Export.*Olive oil 4 Export.*Wine 0 Import/);key('Escape');
 key('g');tap(pos(555,189));assert.match(label(),/Thermopylai/);
 tap(pos(478,52));assert.match(label(),/Marathon/);assert(!label().includes('Trade prices'));
 console.log('PASS Distribution menu, inventory links, five practice cities, scaled storage and vendor buttons, prices and post navigation');
}
run().catch(e=>{console.error(e);process.exitCode=1});
