'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,CityView:V,Chronicle:C,Athens:A,Settlement:S,Trade:T,EVENTS,WALKERS,draw}=await load();
 const city=scene('athens');
 city.leader='Thea';
 const sequence=[];
 for(let m=1;m<=17;m++){
   if(m>1)S.advance(city,20);
   assert.equal(T.month(city),m);
   for(let l;(l=C.next(city));){
     sequence.push(m+'-'+l.kind);
     assert(!l.body.includes('[player_name]'));
     if(l.kind==='invasion'){
       assert(l.body.includes('Thea'));
       assert.equal(C.next(city),l);
       const cash=city.money;
       city.money=l.price-1;
       assert(!C.resolve(city,'bribe'));assert.equal(city.money,l.price-1);
       assert.equal(C.next(city),l);
       city.money=cash;
       assert(C.resolve(city,'bribe'));assert(!C.resolve(city,'bribe'));
       assert.equal(city.money,cash-l.price);assert(!l.options);
     }
   }
 }
 assert.equal(sequence.join(' '),'4-activation 6-warning 7-invasion 7-activation 7-result 8-monster 10-hostile 11-fleece 15-warning 16-invasion 16-result');
 assert.equal(city.money,14400);
 assert.equal(city.chronicle.history.at(-1).date,'May  799  BC');
 assert.equal(city.chronicle.history.length,sequence.length);
 assert(city.chronicle.hostile);
 const armed=scene('knossos');
 for(const h of armed.settlement.houses)h.level=3;
 assert.equal(C.next(armed).price,525);
 assert(C.resolve(armed,'fight'));
 assert.equal(C.next(armed).city,'Marathon');
 assert.match(C.next(armed).title,/defeated/);
 assert.equal(armed.money,14124);
 assert(!C.next(armed));
 const populated=scene('knossos');C.start(populated);populated.settlement.calendar=72;
 assert.equal(C.next(populated).kind,'population');assert(!C.next(populated));
 S.advance(armed,180);
 for(let l;(l=C.next(armed));)if(l.options)assert(C.resolve(armed,'surrender'));
 assert(armed.chronicle.conquered&&!armed.chronicle.defeated);

 const s=scene('minotaur');
 assert.equal(V.state('minotaur',s).letter.site,20802);
 assert.equal(s.beast.from,EVENTS.monster.site);
 assert.equal(WALKERS.minotaur.length,20);
 assert(WALKERS.minotaur.every(frames=>frames.length===8));
 C.focus(s);
 assert.equal(A.project(s.beast.from,s.cam).join(','),'419,385');
 const beast=s.beast;
 const pixels=()=>draw(s).getContext('2d').getImageData(310,270,220,150).data;
 const visible=pixels();s.beast=null;assert.notDeepEqual(visible,pixels());s.beast=beast;
 const obstacle=beast.to;s.occupied.add(obstacle);
 const track=new Set();
 for(let i=0;i<100;i++){
   S.advance(s,.75);
   const p=C.tracker(s);
   assert.notEqual(p.from,obstacle);
   assert(p.t>=0&&p.t<1);
   assert(Math.abs(A.X(p.from)-A.X(beast.home))<=8&&Math.abs(A.Y(p.from)-A.Y(beast.home))<=8);
   track.add(p.from);
 }
 assert(track.size>6);
 console.log('PASS dated letters, payment limits, both invasion outcomes, patrol bounds and animated Minotaur rendering');

 const {nodes:n,window:w,document:d,location}=page('city.html','#knossos');
 const can=n.city;await wait(()=>can.onpointerdown||n.reason.textContent,'Knossos decision');
 assert(!n.reason.textContent,n.reason.textContent);
 const label=()=>can['aria-label'];
 const key=key=>d.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x*.5,clientY:25+y*.5,pointerId:1,button:0,preventDefault(){}});
 const tap=(x,y)=>{can.onpointerdown(pos(x,y));can.onpointerup(pos(x,y))};
 const decision=label();
 assert.match(decision,/Knossos.*Jul.*Bribe 525/);
 w.advance(0);w.advance(30000);
 for(const k of ['Escape','Enter',' ','g','p'])key(k);
 tap(450,99);can.oncontextmenu(pos(420,742));assert.equal(label(),decision);
 tap(130,742);assert.match(label(),/Surrender to Knossos/);key('Escape');
 tap(690,742);assert.match(label(),/Estimated defense/);tap(510,410);assert.equal(label(),decision);
 tap(424,740);assert.match(label(),/Marathon/);
 key('Enter');assert.match(label(),/Invaders paid off/);
 key('Escape');assert.match(label(),/Aug 800 BC.*13599/);
 tap(997,488);tap(561,438);assert.match(label(),/Paid 525 drachmas/);
 tap(424,740);assert.match(label(),/13599 drachmas/);
 w.advance(20000);assert.match(label(),/Minotaur.*Go to site/);
 tap(110,620);assert.match(label(),/Sep 800 BC/);
 const sample=()=>can.getContext('2d').getImageData(300,300,230,150).data;
 const meadow=sample();tap(68,12);tap(100,127);assert.notDeepEqual(sample(),meadow);tap(930,492);assert.deepEqual(sample(),meadow);
 w.advance(500);assert.notDeepEqual(sample(),meadow);
 location.hash='#knossos';w.hashchange();tap(130,742);key('Enter');
 assert.match(label(),/Athens has fallen/);key('Escape');assert.match(label(),/Restart episode/);
 tap(130,742);assert.match(label(),/Feb 800 BC, 0 people, 15000/);
 console.log('PASS scaled campaign controls, blocking decisions, confirmations, payment archive, locating the beast and restart');
}
run().catch(e=>{console.error(e.message.slice(0,480),e.stack?.slice(-460));process.exitCode=1});
