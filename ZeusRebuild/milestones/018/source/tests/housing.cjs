'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');

async function run(){
 const {Housing:H,Settlement:S,scene,draw}=await load();
 assert.equal([1,2,3,4].map(level=>H.capacityFor({level})).join(),'8,16,24,32');
 assert.equal([1,2,3,4].map(H.label).join(),'Hut,Shack,Hovel,Homestead');
 const h={residents:8,level:1,waterUntil:9000};
 assert.match(H.reason(h,10,15),/food/);
 assert.equal(H.giveFleece(h,100),0);
 h.food=48;assert(H.tick(h,10,15));assert.equal(h.level,2);
 assert(!H.tick(h,80,15));assert(!H.tick(h,90,14));
 assert(H.tick(h,100,15));assert.equal(h.level,3);
 assert.match(H.reason(h,100,15),/fleece/);
 assert.equal(H.giveFleece(h,100),8);
 assert.equal(H.giveFleece(h,20),0);
 assert(!H.tick(h,170,15));assert(H.tick(h,180,15));
 assert.equal(H.name(h),'Homestead');assert.equal(h.residents,8);
 h.residents=32;
 for(let month=1;month<=8;month++){
   assert(!H.tick(h,800*month,15));assert.equal(h.fleece,8-month);
 }
 assert.match(H.reason(h,6400,15),/devolving.*fleece/);
 assert(!H.tick(h,7190,15));assert.equal(H.giveFleece(h,2),2);
 assert(!H.tick(h,7200,15));assert.equal(h.level,4);
 assert(!H.tick(h,8000,15));assert(H.tick(h,8800,15));
 assert.equal(h.level,3);assert.equal(h.residents,24);
 assert(!H.tick(h,9000,15));assert(H.tick(h,9800,15));
 assert.equal(h.level,2);assert.equal(h.residents,16);
 const c=scene('culture');S.advance(c,12);
 const home=c.settlement.houses.find(o=>o.level===3);
 assert(home);assert.equal(H.giveFleece(home,8),8);
 S.advance(c,3);assert.equal(home.level,4);
 S.advance(c,55);assert.equal(home.residents,32);draw(c);
 console.log('PASS housing thresholds, fleece delivery, grace periods, downgrade limits and immigration to Homesteads');
}
run().catch(e=>{console.error(e.stack.slice(-700));process.exitCode=1});
