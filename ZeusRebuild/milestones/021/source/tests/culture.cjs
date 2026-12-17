'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');

async function test(){
 const {Athens:A,Settlement:S,Services:V,scene,DISTRICT:D,draw,PRICES,WALKERS}=await load();
 const {cell,preview,commit,block,clear,undo}=A;
 const site=(c,k)=>c.settlement.services.sites.find(o=>o.kind===k);
 const job=(c,k)=>c.settlement.services.jobs.find(j=>j.kind===k);
 const build=(c,k,x,y,size)=>{
   const at=cell(x,y),plan=preview(c,k,at),money=c.money;
   assert.equal(plan.objects[0].cells.length,size*size);
   assert.equal(plan.total,PRICES[k]);
   assert(commit(c,plan));
   assert.equal(c.money,money-PRICES[k]);
   assert.equal(preview(c,k,at).total,0);
   return site(c,k);
 };
 assert.equal(WALKERS.shows.theatre.length,24);
 const city=scene('culture'),college=site(city,'college'),podium=site(city,'podium');
 assert.equal(college.cells.length,9);assert.equal(podium.cells.length,4);
 assert.equal(city.money,scene('delivery').money-PRICES.college-PRICES.podium);
 assert.equal(college.access,cell(157,134));assert.equal(podium.access,cell(157,151));
 assert(college.staff&&podium.staff);
 // Keep the College on the northern road in repair during the long lapse.
 assert(commit(city,preview(city,'maintenance',cell(158,141))));
 // Training must arrive at the venue before an entertainer can visit homes.
 function checkRoute(c,school,venue,training,performer){
   S.advance(c,1/S.rate);
   const trip=job(c,training);
   assert(trip);assert.equal(trip.owner,school);assert.equal(trip.target,venue);
   assert.equal(trip.route[0],school.access);assert.equal(trip.route.at(-1),venue.access);
   assert(trip.route.every(i=>A.road(c,i)));
   S.advance(c,((trip.route.length-1)*S.steps-1)/S.rate);
   assert(!venue.showUntil);assert(!job(c,performer));assert.equal(V.report(c).culture,0);
   draw(c);
   S.advance(c,1/S.rate);
   assert(!job(c,training));assert(venue.showUntil>c.settlement.tick);
   S.advance(c,.5);
   const patrol=job(c,performer);
   assert(patrol);assert.equal(patrol.owner,venue);assert.equal(patrol.route[0],venue.access);
   assert(V.travelers(c).some(t=>t.job===patrol));draw(c);
   S.advance(c,10);
   assert.equal(V.report(c).culture,c.settlement.houses.length);
   assert(c.settlement.houses.every(h=>h[performer+'Until']>c.settlement.tick));
   assert(patrol.returning);assert.equal(patrol.route.at(-1),venue.access);
   draw(c);
 }
 checkRoute(city,college,podium,'teach','philosopher');
 assert.equal(V.report(city).hovels,7);
 assert.equal(S.status(city).population,160); // Upgrading provides vacancies before arrivals.
 assert.equal(D.hovel.capacity,24);
 S.advance(city,43);
 const h=city.settlement.houses[0];
 assert.equal(h.residents,24);assert.equal(S.capacityFor(h),24);
 assert(city.settlement.houses.every(home=>home.residents<=S.capacityFor(home)));
 draw(city);
 // A removed venue stops new visits. Existing service lasts until it expires.
 assert(clear(city,podium.origin+1));assert(!site(city,'podium'));
 assert(!job(city,'philosopher'));assert(V.report(city).culture>0);
 S.advance(city,62); // Allow two months of coverage and the one-month grace period to lapse.
 assert.equal(V.report(city).culture,0);assert.equal(V.report(city).hovels,0);
 assert(h.food>0);assert.equal(h.level,2);assert.equal(h.residents,D.capacity);
 undo(city);assert.equal(site(city,'podium'),podium);
 S.advance(city,20);assert(V.report(city).hovels>0);

 const dry=scene('culture');
 for(const tap of dry.settlement.services.sites.filter(o=>o.kind==='fountain'))assert(clear(dry,tap.origin));
 for(const home of dry.settlement.houses)home.waterUntil=0;
 S.advance(dry,16);
 assert.equal(V.report(dry).culture,20);assert.equal(V.report(dry).shacks,7);
 assert.equal(V.report(dry).hovels,0); // No water.
 const hungry=scene('culture');
 assert(clear(hungry,site(hungry,'food').origin));
 S.advance(hungry,16);
 assert.equal(V.report(hungry).culture,20);assert.equal(V.report(hungry).water,20);
 assert.equal(V.report(hungry).hovels,0);assert.equal(V.report(hungry).shacks,0);

 const stage=scene('delivery'),theater=build(stage,'theater',158,145,5);
 S.advance(stage,20);
 assert(!theater.showUntil);assert(!job(stage,'actor'));assert.equal(V.report(stage).culture,0);
 const drama=build(stage,'drama',154,137,3);
 checkRoute(stage,drama,theater,'rehearse','actor');
 assert(V.report(stage).hovels>0);assert(!job(stage,'teach'));
 // An unstaffed street cannot produce a performance, even with both buildings.
 const empty=A.create();S.create(empty);
 const school=build(empty,'college',154,134,3),hall=build(empty,'podium',158,150,2);
 S.advance(empty,20);
 assert.equal(school.staff,0);assert.equal(hall.staff,0);assert(!hall.showUntil);
 undo(empty);assert(!site(empty,'podium'));assert.equal(empty.money,15000-PRICES.college);

 // A roadblock stops roaming services. Directed travel still reaches its target.
 const closed=scene('culture'),money=closed.money,gate=cell(157,153);
 assert(block(closed,cell(157,142)));assert(block(closed,gate));
 assert(!block(closed,gate));assert(!block(closed,college.origin));
 assert(V.pathTo(closed,college.access,podium.access).includes(cell(157,142)));
 assert.equal(V.pathTo(closed,podium.access,cell(157,155),true),null);
 S.advance(closed,12);
 assert(site(closed,'podium').showUntil>closed.settlement.tick);
 assert.equal(V.report(closed).culture,0);draw(closed);
 assert(clear(closed,gate));assert(A.road(closed,gate));assert(!closed.blocks.has(gate));
 undo(closed);assert(closed.blocks.has(gate));
 undo(closed);assert(!closed.blocks.has(gate));assert.equal(closed.money,money);
 S.advance(closed,24);assert.equal(V.report(closed).culture,20);

 // Interrupt a crossing in progress. No arrival may survive demolition.
 const interrupted=scene('culture');
 S.advance(interrupted,1);assert(job(interrupted,'teach'));
 assert(clear(interrupted,podium.origin));assert(!job(interrupted,'teach'));
 S.advance(interrupted,10);assert.equal(V.report(interrupted).culture,0);
 undo(interrupted);S.advance(interrupted,8);
 const walker=job(interrupted,'philosopher'),cut=cell(157,155);
 assert(walker.route.includes(cut));assert(block(interrupted,cut));
 S.advance(interrupted,1);
 assert(walker.returning);assert(!walker.route.includes(cut));
 assert.equal(V.report(interrupted).culture,0);
 console.log('PASS philosopher and actor routes, venue activation, occupied hovels, loss of culture, roadblocks, demolition and undo');
}
test().catch(error=>{console.error(error.stack.slice(-1100));process.exitCode=1});
