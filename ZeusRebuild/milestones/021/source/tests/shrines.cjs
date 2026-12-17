'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
async function run(){
 const {scene,place,Athens:A,Settlement:S,Military:M,Shrines:T,Favor:F,Supplies:P,SHRINEART:R,GODART:G,CROPART:C,INDUSTRYART:I}=await load();
 const tile=A.cell;
 const s=scene('sandbox');
 assert.match(A.preview(s,'hermes',tile(60,105)).message,/marble/);
 for(let n=0;n<3;n++){
   place(s,'store',[49+3*n,118]);
   P.add(s.orders.at(-1).items[0],'marble',3200);
 }
 const loads=P.available(s,'marble'),cash=s.money;
 assert.equal(Object.keys(R.plans).length,12);
 for(const [k,p] of Object.entries(R.plans)){
   assert(Object.hasOwn(G.roles,k)&&F.titles[k],k);
   for(let r=0;r<4;r++){
     s.shrineRotation=r;
     const site=tile(57,117-(r%2?p.w:p.h));
     const preview=A.preview(s,k,site);
     assert(A.commit(s,preview),k+' '+r+' '+preview.message);
     const o=s.industry.shrines[0];
     assert.equal(o.cells.length,p.w*p.h);
     assert.equal(P.available(s,'marble'),loads-p.base/100);
     assert(!A.preview(s,k,site).total);
     assert.equal(o.rotation,r);assert(o.access!=null,k);
     for(o.index=0;o.index<=o.tasks.length;o.index++){
       o.complete=o.index===o.tasks.length;
       T.paint(s,o,(id,i,d)=>{
         assert(R.rects[id]||I.rects[id]||C.rects[id],k+' '+id);
         assert(o.cells.includes(i)&&Number.isFinite(d));
       });
     }
     A.undo(s);
     assert.equal(P.available(s,'marble'),loads);
     assert.equal(s.money,cash);assert.equal(s.industry.shrines.length,0);
   }
 }
 console.log('PASS twelve sanctuaries, four orientations, every construction stage, marble cost, duplicates and undo');
 const c=scene('temples'),site=c.industry.shrines[0];
 const stock=k=>P.available(c,k);
 const before=['marble','wood','sculpture'].map(stock);
 assert(!F.active(c,site.kind));assert(!site.complete);
 P.toggle(c,'marble');S.advance(c,8);assert.equal(site.index,0);P.toggle(c,'marble');
 let cart=false,artisan=false;
 for(let n=0;n<90&&!site.complete;n++){
   S.advance(c,1);cart||=!!site.shipment;artisan||=c.industry.jobs.some(j=>j.site===site&&j.onSite);
 }
 assert(cart&&artisan&&site.complete&&F.active(c,'hermes'));
 assert.deepEqual(['marble','wood','sculpture'].map((k,i)=>before[i]-stock(k)),[36,12,2]);
 assert.equal(site.staff,45);
 const b=scene('blessings'),[ares,apollo]=b.industry.shrines;
 assert.equal(b.war.groups.filter(g=>g.kind==='sparti').length,2);
 S.advance(b,1);assert(ares.walk&&apollo.walk);
 const g=b.war.groups[0];g.morale=70;F.pray(b,ares);assert.equal(g.morale,100);
 g.morale=75;F.pray(b,ares);assert.equal(g.morale,75);
 b.safety.health=60;F.pray(b,apollo);assert.equal(b.safety.health,100);
 const count=M.report(b).men;
 assert(A.clear(b,ares.origin));assert(!F.active(b,'ares'));assert.equal(M.report(b).men,count-16);
 A.undo(b);assert.equal(M.report(b).men,count);
 const city=scene('blessings'),[a,d]=city.industry.shrines;
 M.muster(city,city.war.groups[0]);assert.equal(city.war.groups[0].men[0].stats.hp,220);
 place(city,'dairy',[88,113]);place(city,'goat',[49,96]);a.due=d.due=1;
 S.advance(city,1);assert.equal(a.priest.target.kind,'goat');assert.equal(d.priest.food,'cheese');
 S.advance(city,43);assert.equal(a.lastOffering,'goat');assert.equal(d.lastOffering,'cheese');
 assert.equal(city.settlement.services.goats.length,0);assert.equal(P.available(city,'cheese'),7);
 a.due=city.settlement.tick-9600;P.toggle(city,'cheese');
 S.advance(city,2);assert(!F.active(city,'ares'));assert(!city.war.groups.some(g=>g.kind==='sparti'));
 P.toggle(city,'cheese');S.advance(city,39);assert(F.active(city,'ares'));assert.equal(a.lastOffering,'cheese');
 console.log('PASS Sparti, priests, livestock priority, food fallback, loss and restoration of divine favor');
 console.log('PASS artisan and ox-cart deliveries, stockpile, active sanctuaries, patrons, prayers, cooldown and loss of Sparti');
}
run().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1});
