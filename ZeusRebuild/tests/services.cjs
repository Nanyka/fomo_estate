'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');

async function test(){
 const {Athens:A,Settlement:S,Services:V,scene,DISTRICT:D,draw,PRICES}=await load();
 const {cell,preview,commit,undo}=A;
 const jan=scene('supply'),state=jan.settlement;
 const sites=state.services.sites,find=kind=>sites.find(o=>o.kind===kind);
 const route=state.services.jobs[0].route;
 assert.equal(route.length,54);assert.equal(route[0],cell(157,147));
 assert.equal(route[28],cell(157,175));assert.equal(route[31],cell(154,175));
 assert.equal(route.at(-1),cell(154,153));
 assert.equal(V.travelers(jan)[0].from,cell(154,171));
 assert.equal(S.status(jan).population,160);
 assert.equal(S.status(jan).date,'Jan 799 BC');
 assert.equal(V.report(jan).granary,100);
 assert(sites.every(o=>o.staff===D.staff[o.kind]));
 const dairy=sites.find(o=>o.kind==='dairy'&&A.X(o.origin)===47);
 const haul=V.pathTo(jan,dairy.access,find('granary').access);
 assert.equal(haul.length,193);assert.equal(haul[109],cell(157,117));
 assert.equal(haul[167],cell(157,175));assert.equal(haul[170],cell(154,175));
 assert.equal(scene('fountains').money,14590);assert.equal(scene('granary').money,14494);
 // Cheese is debited only at collection, then stays on the road until delivered.
 S.advance(jan,6);assert.equal(V.report(jan).granary,100);
 S.advance(jan,2);assert.equal(V.report(jan).cargo,100);
 assert.equal(V.report(jan).granary,0);assert.equal(V.report(jan).market,0);
 assert(V.report(jan).water>0);assert.equal(V.report(jan).shacks,0);
 draw(jan);
 S.advance(jan,21);assert.equal(V.report(jan).market,100);
 assert.equal(V.report(jan).food,0);assert.equal(V.report(jan).shacks,0);draw(jan);
 S.advance(jan,3);assert.equal(V.report(jan).shacks,6);assert.equal(V.report(jan).market,4);
 S.advance(jan,2);assert.equal(V.report(jan).shacks,7);assert.equal(V.report(jan).market,0);
 assert.equal(V.report(jan).food,100);
 assert.equal(state.houses.filter(h=>h.level===2).map(h=>h.origin).join(),D.upgraded.map(p=>cell(...p)).join());
 assert.equal(state.houses[3].food,4);draw(jan);
 const cart=state.services.jobs.find(j=>j.kind==='cart');
 assert.equal(cart.route.join(),haul.join());assert.equal(cart.cargo,100);
 S.advance(jan,10);
 assert.equal(S.status(jan).population,188);
 assert(state.houses.every(h=>h.residents===(h.level===2?12:8)));
 const stepped=scene('supply');
 for(let i=0;i<44*60;i++)S.advance(stepped,1/60);
 assert.equal(JSON.stringify(V.report(stepped)),JSON.stringify(V.report(jan)));
 assert.equal(S.status(stepped).population,188);
 // Build another city from unoccupied plots. No stocks or employees are seeded.
 const free=A.create([63,143]);S.create(free);
 function build(s,kind,x,y,xx=x,yy=y){
   const plan=preview(s,kind,cell(x,y),cell(xx,yy),xx!==x||yy!==y);
   assert(commit(s,plan),kind+' failed at '+[x,y]);
 }
 assert.equal(preview(free,'goat',cell(45,114)).total,0);
 build(free,'house',61,118,71,118);
 build(free,'dairy',47,115);
 assert.equal(preview(free,'goat',cell(155,155)).total,0);
 for(const xy of D.goats)build(free,'goat',...xy);
 assert.equal(preview(free,'goat',cell(53,107)).message,'Build another Dairy');
 for(let i=0;i<4;i++)undo(free);
 assert.equal(preview(free,'goat',cell(...D.goats[4])).total,PRICES.goat);
 build(free,'granary',52,118);build(free,'agora',55,115);build(free,'food',57,115);
 build(free,'fountain',63,115);build(free,'maintenance',59,118);
 assert.equal(free.money,15000-6*PRICES.house-30-4*7-80-40-16-30-PRICES.maintenance);
 assert.equal(V.report(free).granary,0);
 const food=free.settlement.services.sites.find(o=>o.kind==='food');
 food.buying=false;
 S.advance(free,40);assert.equal(S.status(free).population,0);
 assert.equal(V.report(free).dairy,0);
 const workers=new Set();
 for(let i=0;i<110;i++){
   S.advance(free,1);
   for(const t of V.travelers(free))if(!workers.has(t.job.kind)){workers.add(t.job.kind);draw(free)}
 }
 assert(workers.has('cart')&&workers.has('herd')&&workers.has('water'));
 assert(V.report(free).granary>=100);assert.equal(V.report(free).shacks,0);
 food.buying=true;
 S.advance(free,20);assert.equal(V.report(free).shacks,6);
 S.advance(free,160);assert.equal(S.status(free).population,96);
 // Remove the connector after pickup. Goods go back to the same Granary.
 const isolated=A.create();S.create(isolated);
 build(isolated,'house',155,155,155,161);S.advance(isolated,45);
 build(isolated,'agora',155,145);build(isolated,'food',155,147);
 build(isolated,'granary',150,150);
 const store=isolated.settlement.services.sites.find(o=>o.kind==='granary');
 store.stock=100;
 S.advance(isolated,12);assert.equal(store.stock,100);assert.equal(store.access,null);
 build(isolated,'road',154,152,157,152);
 for(let i=0;i<100&&!V.report(isolated).cargo;i++)S.advance(isolated,.1);
 assert.equal(store.stock,0);assert.equal(V.report(isolated).cargo,100);
 undo(isolated);assert.equal(store.stock,100);assert.equal(V.report(isolated).cargo,0);
 S.advance(isolated,30);assert.equal(V.report(isolated).shacks,0);
 build(isolated,'road',154,152,157,152);
 S.advance(isolated,20);assert.equal(V.report(isolated).shacks,4);
 build(isolated,'maintenance',158,155);
 S.advance(isolated,600);
 assert.equal(V.report(isolated).shacks,0);assert.equal(S.status(isolated).population,32);
 console.log('PASS native routes, seven observed shacks, conserved shipments, water, buying orders, dairy production, disconnection and food exhaustion');
}
test().catch(error=>{console.error(error.stack.slice(-880));process.exitCode=1});
