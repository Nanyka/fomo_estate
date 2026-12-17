'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');

async function run(){
 const {scene,place,Athens:A,Services:V,Settlement:S}=await load();
 const I=A.cell,period=V.culturePeriod;
 const day=(c,n=1)=>S.advance(c,n*50/40);
 for(const [kind,days] of Object.entries({college:9,drama:9,gym:5,podium:9,theater:4,stadium:4})){
   const o={kind,access:I(57,117)};
   assert.equal(period({...o,staff:V.demand(o)}),days);
   assert.equal(period({...o,staff:0}),0);
   assert.equal(period({...o,staff:V.demand(o),access:null}),0);
 }
 assert.deepEqual([4,3,2,1].map(staff=>period({kind:'podium',staff,access:1})),[9,16,31,51]);
 const frontage=I(61,117),network=new Map([[frontage,null]]);
 network.verges=new Map([[frontage+A.N,frontage]]);
 assert.equal(V.access({origin:frontage+2*A.N,cells:[frontage+2*A.N]},network),frontage);
 const c=scene('sandbox'),s=c.settlement;
 place(c,'college',[54,114]);
 place(c,'podium',[54,118]);
 place(c,'podium',[68,118]);
 place(c,'house',[57,118],[66,118]);
 place(c,'house',[70,118],[75,118]);
 for(const h of s.houses)Object.assign(h,{residents:8,level:1});
 s.parties=[];S.sync(c);
 const gate=I(65,117);
 assert(A.block(c,gate));
 const [college,near,far]=s.services.sites.filter(o=>['college','podium'].includes(o.kind));
 const jobs=role=>s.services.jobs.filter(j=>j.kind===role);
 assert.equal(college.staff,V.demand(college));
 // A closer venue already has a show. The idle Podium takes priority.
 near.showUntil=1600;
 day(c,8);assert.equal(jobs('teach').length,0);
 day(c);const student=jobs('teach')[0];
 assert.equal(student.target,far);
 assert(student.route.includes(gate));assert(!far.showUntil);
 const eta=student.launch+(student.route.length-1)*S.steps;
 S.advance(c,(eta-1-s.tick)/40);
 assert(!far.showUntil);
 assert(s.houses[3].philosopherUntil>s.tick);
 S.advance(c,1/40);
 assert.equal(far.showUntil,s.tick+1600);
 assert.equal(V.cultureStats(c).philosopher.active,2);
 day(c,9);
 assert(jobs('philosopher').some(j=>j.owner===far));
 for(const j of jobs('philosopher')){
   assert(!j.route.includes(gate));
   assert(j.route.every(i=>A.road(c,i)));
   assert.equal(j.route.at(-1),j.owner.access);
 }
 const count=V.cultureStats(c).philosopher;
 assert.equal(count.covered,s.houses.filter(h=>h.philosopherUntil>s.tick).reduce((n,h)=>n+h.residents,0));
 assert.equal(count.percent,Math.floor(count.covered*100/S.status(c).population));
 assert(A.clear(c,college.origin));day(c,33);
 assert.equal(V.cultureStats(c).philosopher.active,0);
 day(c,120);assert.equal(V.cultureStats(c).philosopher.percent,0);
 console.log('PASS cultural staffing, venue priority, student and roaming routes, verge access, performance and household expiry');

 const gym=scene('sandbox'),g=gym.settlement;
 place(gym,'gym',[54,114]);place(gym,'house',[57,118],[64,118]);
 for(const h of g.houses)Object.assign(h,{residents:8,level:1});
 g.parties=[];S.sync(gym);
 day(gym,4);assert(!g.services.jobs.some(j=>j.kind==='athlete'));
 day(gym);assert(g.services.jobs.some(j=>j.kind==='athlete'));
 assert(!g.services.jobs.some(j=>j.kind==='train'));
 place(gym,'stadium',[69,118]);place(gym,'house',[76,118],[107,118]);
 for(const h of g.houses)Object.assign(h,{residents:8,level:1});
 g.parties=[];S.sync(gym);
 day(gym,5);assert(g.services.jobs.some(j=>j.kind==='train'));
 day(gym,10);assert(V.cultureStats(gym).competitor.active);
 assert(g.services.jobs.some(j=>j.kind==='competitor'));
 console.log('PASS independent Gymnasium athlete and Stadium competitor cycles');
}
run().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1});
