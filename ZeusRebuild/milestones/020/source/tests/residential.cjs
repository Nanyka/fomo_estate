'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,place,Athens:A,Residential:R,RESIDENTIAL:M,HOMEART:art,Services:V,Settlement:S,
   Housing:H,Supplies:P,CityView:CV,drawCity,Advisors:X}=await load();
 const I=A.cell,elite=c=>c.settlement.houses.find(o=>o.elite),jobs=c=>c.settlement.services?.jobs||[];
 const find=(c,k)=>c.orders.flatMap(g=>g.items).find(o=>o.kind===k);
 const step=(c,n)=>S.advance(c,n/40),blank=scene('sandbox');
 assert.equal(M.levels.length,5);assert.equal(M.roadFrames.length,256);
 assert.deepEqual(Array.from(M.taxes,r=>r.rate),[0,3,7,9,11,15,20]);
 assert.deepEqual(Array.from(M.levels,r=>r.elite[1].tax),[22,18,16,14,12]);
 assert.deepEqual(Array.from(M.levels[1].common.slice(1),r=>r.capacity),[8,16,24,32,40,48,60]);
 assert.deepEqual(Array.from(M.levels[1].elite.slice(1),r=>r.capacity),[6,10,16,20]);
 for(const pair of [...art.elite,art.abandoned])for(const id of pair)assert.equal(art.rects[id][2],238);
 assert.equal(A.preview(blank,'elite',I(64,113)).total,0);
 assert.match(A.preview(blank,'tax',I(62,118)).message,/Palace/);
 assert.equal(A.preview(blank,'stadium',I(60,107)).total,320);
 const stadium=R.preview(blank,'stadium',I(60,112),true);
 assert.equal(stadium.objects[0].cells.length,50);assert(stadium.objects[0].cells.includes(I(69,116)));
 assert(A.commit(blank,stadium));assert(!A.preview(blank,'stadium',I(70,107)).total);A.undo(blank);
 place(blank,'palace',[69,108]);assert(blank.residential.office);
 assert(!A.preview(blank,'palace',I(57,108)).total);
 assert.equal(R.appeal(blank,[I(68,111)]),18);assert.equal(R.appeal(blank,[I(65,111)]),15);
 assert.equal(R.appeal(blank,[I(62,111)]),0);
 const frontage=I(72,117);
 assert.match(A.roadFrame(blank,frontage),/^T9/);A.undo(blank);
 place(blank,'store',[70,114]);assert.match(A.roadFrame(blank,frontage),/^T10/);A.undo(blank);
 place(blank,'park',[61,110],[70,116]);assert.match(A.preview(blank,'elite',I(64,118)).message,/Appeal|food/);
 A.undo(blank);assert.equal(blank.money,100000);
 console.log('PASS five models, housing capacities, native paving, appeal falloff, unique Palace and two Stadium orientations');

 const block=scene('housing'),first=block.settlement.houses[0],stages=new Set();
 for(let t=0;t<330;t++){step(block,1);stages.add(first.level)}
 assert.equal(first.level,7);assert.equal(H.name(first),'Townhouse');assert(stages.size>=6);
 assert.equal(S.capacityFor(first),60);
 const decoration=scene('appeal'),h=decoration.settlement.houses[3];
 const prior=h.appeal;S.advance(decoration,10);assert.equal(h.level,3);
 place(decoration,'park',[62,112],[73,114]);assert(h.appeal>=30);
 S.advance(decoration,8);assert.equal(h.level,7);
 h.residents=60;A.undo(decoration);assert.equal(h.appeal,prior);
 S.advance(decoration,2);assert.equal(h.level,7);
 S.advance(decoration,2);assert.equal(h.level,6);assert.equal(h.residents,48);
 assert(decoration.residential.emigrants.some(v=>v.people===12));drawCity(decoration,CV.state('appeal',decoration));
 const noOil=scene('housing'),one=noOil.settlement.houses[1];
 find(noOil,'oil').buying=false;find(noOil,'oil').stock=0;one.oil=0;S.advance(noOil,9);
 assert.equal(one.level,5);assert.match(H.reason(one,noOil.settlement.tick),/olive oil/);
 console.log('PASS household progression, missing oil, park removal, three-day downgrade and outgoing families');

 const supplies=scene('sandbox');
 place(supplies,'park',[60,109],[70,112]);place(supplies,'park',[60,113],[63,116]);place(supplies,'park',[68,113],[70,116]);
 const lot=I(64,113);
 assert.match(A.preview(supplies,'elite',lot).message,/food/);
 place(supplies,'store',[56,114]);place(supplies,'granary',[51,113]);
 const wh=find(supplies,'store'),gr=find(supplies,'granary');
 P.add(gr,'fish',200);assert.match(A.preview(supplies,'elite',lot).message,/fleece/);
 P.add(wh,'fleece',100);assert.match(A.preview(supplies,'elite',lot).message,/olive oil/);
 P.add(wh,'oil',100);const funds=supplies.money;
 const p=A.preview(supplies,'elite',lot);assert.equal(p.total,150);
 P.add(wh,'oil',-100);assert(!A.commit(supplies,p));assert.equal(supplies.money,funds);
 P.add(wh,'oil',100);assert(A.commit(supplies,p));
 const e=elite(supplies);assert.equal(e.cells.length,16);assert.equal(gr.stock+wh.stock,0);
 assert.equal(e.food,200);assert.equal(e.fleece,100);assert.equal(e.oil,100);
 assert(!supplies.settlement.parties.length);assert.match(H.reason(e,0),/culture/);
 Object.assign(e,{philosopherUntil:4800,actorUntil:4800,athleteUntil:4800});
 S.advance(supplies,2);assert(supplies.settlement.parties.some(p=>p.home===e));
 A.undo(supplies);assert(!elite(supplies));assert.equal(gr.stock+wh.stock,400);
 assert.equal(supplies.money,funds);assert(!supplies.settlement.parties.length);
 const residence=scene('elite'),home=elite(residence);
 assert(!home.residents);const levels=new Set();
 for(let t=0;t<32;t++){
   S.advance(residence,1);if(home.residents)levels.add(home.level);
   if(t%5===0)drawCity(residence,CV.state('elite',residence));
 }
 assert.deepEqual([...levels],[1,2,3,4]);assert(home.arms&&home.horse&&home.wine);
 assert.equal(V.culture(home,residence.settlement.tick),90);
 S.advance(residence,170);assert.equal(home.residents,20);
 assert.equal(residence.settlement.services.workers,Math.floor((S.status(residence).population-20)*.4));
 assert(home.athleteUntil>4800&&home.competitorUntil>4800);
 assert(A.clear(residence,find(residence,'stadium').origin));home.competitorUntil=0;
 S.advance(residence,13);assert(home.level<4);
 const abandoned=scene('palace'),ab=elite(abandoned);
 for(const k of Object.keys(R.roles))ab[k+'Until']=0;
 S.advance(abandoned,3);assert.equal(ab.level,4);
 // With the training buildings removed, a new performance cannot restore coverage.
 for(const k of ['stadium','gym','theater','podium'])A.clear(abandoned,find(abandoned,k).origin);
 S.advance(abandoned,55);assert.equal(ab.level,0);assert.equal(ab.residents,0);assert.equal(H.name(ab),'Abandoned Residence');
 console.log('PASS elite provisions, fresh validation, immigration, undo, private water, real culture visits, workforce exclusion and abandonment');

 const tax=scene('taxes'),s=tax.settlement,st=tax.residential,x=CV.state('taxes',tax);
 const before=tax.money;
 S.advance(tax,12);assert(R.report(tax).coverage>30);assert(jobs(tax).some(j=>j.kind==='tax'));
 assert(jobs(tax).filter(j=>j.kind==='tax').every(j=>j.route.every(i=>A.road(tax,i))));
 step(tax,800-(s.calendar+s.tick)%800-1);
 const registered=s.houses.filter(h=>h.taxUntil>s.tick+1);
 const expected=[false,true].reduce((sum,k)=>sum+Math.floor(registered.filter(h=>!!h.elite===k)
   .reduce((n,h)=>n+h.residents*h.rules[h.level].tax,0)*9/100),0);
 assert.equal(tax.money,before);step(tax,1);assert.equal(tax.money-before,expected);
 assert.equal(st.paid,expected);assert(expected>0&&st.missed>0);
 assert(registered.some(h=>h.elite&&h.ytd>0));
 X.show(x,'taxes');drawCity(tax,x);
 for(let i=0;i<9;i++)X.act(tax,x,'lower');
 assert.equal(st.rate,0);assert(!R.report(tax).income);S.advance(tax,20);assert.equal(tax.money,before+expected);
 for(let i=0;i<9;i++)X.act(tax,x,'raise');
 assert.equal(st.rate,6);assert(R.report(tax).income>0);
 const palace=st.palace;assert(A.clear(tax,palace.origin));assert(!st.office);
 assert(!R.report(tax).income);assert(!jobs(tax).some(j=>j.kind==='tax'));
 A.undo(tax);assert(st.office);
 for(const o of s.services.sites.filter(o=>o.kind==='tax'))assert(A.clear(tax,o.origin));
 S.advance(tax,63);assert.equal(R.report(tax).coverage,0);assert.equal(R.report(tax).income,0);
 console.log('PASS tax registration routes, separate class rounding, monthly payment, nil and maximum rates, Palace dependency and expiry');
 const {nodes,location,document:doc,window:w}=page('city.html','#sandbox');
 const canvas=nodes.city,label=()=>canvas['aria-label'];
 await wait(()=>canvas.onpointerdown||nodes.reason.textContent,'Residential');
 assert(!nodes.reason.textContent,nodes.reason.textContent);
 const start=hash=>{location.hash='#'+hash;w.hashchange();w.advance(0)};
 const key=key=>doc.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x/2,clientY:25+y/2,pointerId:1,button:0,preventDefault(){}});
 const tap=p=>{canvas.onpointerdown(p);canvas.onpointerup(p)};
 const point=(i,cam)=>{const [x,y]=A.project(i,cam);return pos(x,y+30)};
 const ui=CV.state('sandbox',blank);
 function click(k,tab=0,menu=null){
   const b=CV.items({...ui,tab,menu}).find(o=>o.key===k);
   assert(b,k);tap(pos(b.x+b.w/2,b.y+b.h/2));
 }
 const cash=()=>Number(label().match(/(\d+) drachmas/)[1]);
 for(const [k,site] of [['elite',lot],['tax',I(62,118)],['gym',I(58,114)],['stadium',I(60,112)]]){
   start('sandbox/'+k);assert(label().includes('Paused. '+M.names[k]+'.'),label());
   const before=cash();
   if(k==='stadium')key('t');
   tap(point(site,['elite','tax'].includes(k)?[69,155]:blank.cam));
   assert.equal(cash(),before-M.levels[1].facilities[k].cost,k);key('z');assert.equal(cash(),before);
 }
 for(const id of R.districts){
   click('file');click('act:'+id,0,'file');assert.equal(location.hash,'#'+id);
   w.hashchange();w.advance(0);assert.match(label(),/Paused/);
   key('g');assert.match(label(),['taxes','palace'].includes(id)?/Tax rate/:/Housing report/);
   key('Escape');key('p');w.advance(1400);assert(!label().includes('Paused'));
 }
 start('elite');key('p');w.advance(24100);key('p');
 tap(point(lot,residence.cam));assert.match(label(),/Estate.*Appeal.*Culture.*Private water|Estate.*Private water.*Appeal.*Culture/);
 tap(pos(229,612));assert.match(label(),/Housing report.*Townhouse.*Estate/);
 tap(pos(560,658));assert.match(label(),/Tax rate. Normal 9%/);key('Escape');
 start('palace');click('taxes',5);assert.equal(location.hash,'#palace');assert.match(label(),/Normal 9%/);
 tap(pos(603,268));assert.match(label(),/High 11%/);
 tap(pos(235,268));assert.match(label(),/Normal 9%/);
 tap(pos(230,609));assert.match(label(),/Administration/);
 start('appeal');const original=cash();
 click('beauty',9);click('pick:park',9,'beauty');
 const a=point(I(62,112),decoration.cam),b=point(I(73,114),decoration.cam);
 canvas.onpointerdown(a);canvas.onpointermove(b);canvas.onpointerup(b);
 assert.equal(cash(),original-36*blank.prices.park);key('z');assert.equal(cash(),original);
 console.log('PASS five districts, all four new inventory links, rotation, garden drag, housing inspection, tax buttons and overlays');
}
run().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1});
