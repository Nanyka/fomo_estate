'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');

async function test(){
 const {Athens:A,ATHENS:map,Settlement:S,scene,draw,WALKERS,ARRIVAL}=await load();
 const {cell,X,Y,preview,commit,undo}=A;
 assert.equal(S.entry,cell(157,181));
 assert.equal(S.capacity,8);
 assert.equal(Object.keys(WALKERS.rects).length,1816);
 assert.equal(WALKERS.cycles.length,24);
 for(let v=0;v<WALKERS.cycles.length;v++)for(let d=0;d<8;d++)for(let f=0;f<WALKERS.cycles[v];f++){
   const [u,y,w,h,ax,ay]=WALKERS.rects[[v,d,f].join(':')];
   assert(u>=0&&y>=0&&w>0&&h>0&&Number.isInteger(ax)&&Number.isInteger(ay));
 }
 const city=scene('arrivals',true);
 assert.equal(city.money,14955);
 const houses=city.settlement.houses;
 assert.equal(houses.map(o=>o.origin).join(),ARRIVAL.plots.map(p=>cell(...p)).join());
 assert.equal(houses.map(o=>map.variation[o.origin]&1).join(),'1,0,1');
 assert.equal(houses.map(o=>Y(o.route.at(-2))).join(),'155,157,159');
 for(const home of houses){
   assert.equal(home.route[0],S.entry);
   assert(home.cells.includes(home.route.at(-1)));
   for(const i of home.route.slice(0,-1))assert(A.road(city,i));
 }
 let now=0;
 // Sample times and top-bar population from original Run01 reloaded in run2.
 for(const [seconds,pop] of [[0,0],[7.5,0],[11.2,0],[12.2,8],[14,8],[14.9,12],[22.4,12],[23.3,20],[27.1,20],[28,24]]){
   S.advance(city,seconds-now);now=seconds;
   assert.equal(S.status(city).population,pop,'population at '+seconds+' s');
   assert.equal(S.status(city).spaces,24-pop);
   assert.equal(city.money,14955);
   if(seconds===11.2){
     const carts=S.travelers(city);
     assert.equal(carts.length,3);assert.equal(S.status(city).walking,12);
     assert(carts.every(c=>c.dir===1&&c.people===4));
     assert.equal(carts.map(c=>c.frame%12).join(),'2,3,11');
     // Native screen coordinates after compensating for window scaling.
     const anchors=carts.map(p=>{
       const [x,y]=A.project(p.from,[120,294]);
       const [dx,dy]=WALKERS.contacts.immigrant[p.dir];
       return [Math.round(x+30*p.t)-dx,Math.round(y-15*p.t)-dy];
     });
     assert.equal(anchors.join(),'317,354,271,377,191,417');
   }
   if(seconds===12.2)assert.equal(houses.map(h=>h.residents).join(),'0,4,4');
   if(seconds===14.9)assert.equal(houses.map(h=>h.residents).join(),'4,4,4');
 }
 assert(!city.settlement.parties.length);assert.equal(S.status(city).date,'Apr 800 BC');
 S.advance(city,120);assert.equal(S.status(city).population,24);
 undo(city);assert.equal(city.money,15000);assert.equal(S.status(city).population,0);
 const routeTest=A.create([106,284]);
 S.create(routeTest);
 const build=(kind,from,to)=>assert(commit(routeTest,preview(routeTest,kind,from,to)));
 build('house',cell(151,155));
 S.advance(routeTest,60);assert.equal(S.status(routeTest).disconnected,1);
 assert.equal(S.status(routeTest).population,0);assert.equal(routeTest.settlement.parties.length,0);
 build('road',cell(153,155),cell(153,159));
 assert.equal(routeTest.settlement.parties.length,0,'isolated streets must not spawn settlers');
 build('road',cell(153,159),cell(157,159));assert.equal(S.status(routeTest).disconnected,0);
 const path=routeTest.settlement.houses[0].route;
 for(let i=1;i<path.length-1;i++){
   assert(A.road(routeTest,path[i]));
   assert.equal(Math.abs(X(path[i])-X(path[i-1]))+Math.abs(Y(path[i])-Y(path[i-1])),1);
 }
 S.advance(routeTest,4);assert.equal(S.travelers(routeTest).length,1);
 undo(routeTest);assert.equal(routeTest.settlement.parties.length,0,'removed connection cancels incoming families');
 S.advance(routeTest,35);assert.equal(S.status(routeTest).population,0);
 build('road',cell(153,159),cell(157,159));
 const seen=new Set();
 for(let i=0;i<320;i++){
   S.advance(routeTest,.1);
   for(const party of S.travelers(routeTest)){
     if(!seen.has(party.dir))draw(routeTest);
     seen.add(party.dir);
   }
 }
 assert(seen.has(1)&&seen.has(7),'carts turn onto the new street');
 assert.equal(S.status(routeTest).population,8);
 const lots=scene('rows');S.create(lots);
 assert.equal(S.status(lots).spaces,160);
 S.advance(lots,80);assert.equal(S.status(lots).population,160);
 assert(lots.settlement.houses.every(h=>h.residents===8));
 undo(lots);assert.equal(S.status(lots).population,80);
 const timed=scene('arrivals',true);
 for(let i=0;i<672;i++)S.advance(timed,1/60);
 assert.equal(timed.settlement.tick,448);assert.equal(S.status(timed).population,0);
 assert.equal(S.travelers(timed).map(t=>t.frame).join(),S.travelers(scene('arrivals')).map(t=>t.frame).join());
 undo(timed);S.advance(timed,60);assert.equal(S.status(timed).population,0);
 assert.equal(timed.settlement.parties.length,0);
 console.log('PASS family poses, ten native population samples, hut capacity, connected roads, rerouting after undo and frame-rate independence');
}
test().catch(error=>{console.error(error.stack.slice(-780));process.exitCode=1});
