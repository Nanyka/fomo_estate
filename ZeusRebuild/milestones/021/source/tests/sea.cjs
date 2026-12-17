'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
async function run(){
 const {scene,place,Athens:A,ATHENS:map,Trade:T,Settlement:S,Services:V,draw,Sea}=await load();
 const I=A.cell,origin=I(187,122);
 const port=()=>{
   const c=scene('sandbox');c.cam=[181,285];
   place(c,'road',[157,123],[182,123]);
   place(c,'maintenance',[180,124]);
   for(let x=162;x<=178;x+=2)place(c,'house',[x,124]);
   for(const h of c.settlement.houses)Object.assign(h,{residents:16,food:32,level:2,fed:true});
   const plan=A.preview(c,'pier',origin),o=plan.objects[0];o.partner=5;
   assert.equal(plan.total,160);assert(A.commit(c,plan));
   assert.equal(V.demand(o),24);assert.equal(o.staff,24);
   assert.equal(o.access,I(182,123));assert(!T.options(c,'pier').some(p=>p.id===5));
   T.change(c,o,'toggle:wheat');return [c,o];
 };
 const blank=scene('sandbox');
 assert.equal(A.preview(blank,'pier',I(80,115)).total,0);
 for(const [x,y,face] of [[187,122,1],[31,104,2],[188,93,3]]){
   const p=A.preview(blank,'pier',I(x,y)),o=p.objects[0];
   assert(o.ok,p.message);assert.equal(o.orientation,face);assert.equal(new Set(o.cells).size,20);
   assert.equal(o.cells.filter(i=>map.flags[i]&4).length,2);
 }
 const [c,o]=port(),funds=c.money,goods=o.rows.find(r=>r.kind==='wheat');
 assert.equal(o.office,I(183,121));
 assert(o.channel.every(i=>map.flags[i]&4&&!A.reserved(c,i)));
 assert.equal(A.preview(c,'pier',origin).total,0);
 assert.equal(A.preview(c,'house',o.office).total,0);
 assert.equal(c.trade.cleared.length,3);
 draw(c);
 S.advance(c,4);assert(o.ship);assert(!Sea.docked(c,o));assert(!c.trade.convoys.length);draw(c);
 S.advance(c,3);assert(Sea.docked(c,o));assert.equal(c.money,funds);draw(c);
 S.advance(c,1);const amount=Math.min(12,goods.yearly,goods.limit);
 assert.equal(c.money,funds-amount*goods.price);
 assert.equal(T.model(c,o).rows.find(r=>r.kind==='wheat').traded,amount);
 S.advance(c,2);assert(o.ship.returning);draw(c);
 S.advance(c,5);assert(!o.ship);assert.equal(c.money,funds-amount*goods.price);
 const [b,p]=port(),cash=b.money;
 S.advance(b,3);assert(A.clear(b,I(182,123)));assert.equal(p.staff,0);
 S.advance(b,9);assert.equal(b.money,cash);assert(p.ship.returning);
 assert(A.clear(b,p.office));assert(!T.sites(b).length);assert(!b.trade.cleared.length);
 assert(T.options(b,'pier').some(p=>p.id===5));
 A.undo(b);assert.equal(T.sites(b)[0],p);A.undo(b);assert.equal(p.staff,24);
 S.advance(b,62);assert(b.money<cash);
 const [city,pier]=port();
 S.advance(city,3);assert(pier.ship);assert(A.clear(city,pier.origin));
 S.advance(city,45);A.undo(city);assert(!pier.ship);
 S.advance(city,26);assert(T.model(city,pier).rows.find(r=>r.kind==='wheat').traded>0);
 const [shared,first]=port();
 place(shared,'road',[180,122],[180,117]);
 const second=A.preview(shared,'pier',I(185,117));
 second.objects[0].partner=7;assert(A.commit(shared,second));
 S.advance(shared,4);assert(first.ship);assert(!second.objects[0].ship);
 S.advance(shared,11);assert(!first.ship);assert(second.objects[0].ship);
 console.log('PASS Pier footprint, sea channel, ship arrival, one cargo exchange, departure, road interruption and undo');
}
run().catch(e=>{console.error(e);process.exitCode=1});
