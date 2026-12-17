'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,place,Athens:A,Chronicle:C,Settlement:S,Services:V,Trade,MINOTAUR:m,WALKERS:W,draw}=await load();
 const residents=s=>S.status(s).population;
 const items=s=>s.orders.flatMap(g=>g.items);
 const at=(s,tile)=>items(s).find(o=>o.cells.includes(tile));
 const tile=A.cell;
 const resident=(level=1)=>{
   const s=scene('minotaur');s.level=level;C.next(s);return s;
 };
 for(const name of ['minotaur','minotaurAttack','minotaurCast']){
   assert.equal(W[name].length,20);assert(W[name].every(row=>row.length===8));
 }
 assert.equal(W.bolt.length,8);assert.equal(W.dust.length,9);
 assert.equal(m.rangeByLevel.join(','),'3,5,5,6,8');
 assert.equal(m.aggression,0);
 const quiet=resident(),home=quiet.beast.home;
 assert.equal(home,tile(54,91));
 // Eight-direction steps from two saves. The unused ground in the
 // campaign must never make the beast raid the faraway city by itself.
 for(const path of [m.legs[1],m.legs[1].slice().reverse(),m.legs[0].slice().reverse(),m.legs[0]]){
   for(const pos of path.slice(1)){
     S.advance(quiet,12/40);
     assert.equal(quiet.beast.from,pos);
   }
 }
 // Isolate the beast from structural failures in the distant district.
 for(const xy of [[158,141],[49,118]])assert(A.commit(quiet,A.preview(quiet,'maintenance',tile(...xy))));
 const far=items(quiet).length;
 S.advance(quiet,200);
 assert.equal(items(quiet).length,far);
 assert.equal(quiet.beast.attacks,0);
 assert.equal(quiet.beast.lost.walkers,0);
 // At four tiles an Olympian sees the caravan, a Beginner does not.
 for(const level of [0,4]){
   const s=resident(level);
   s.trade.convoys.push({path:[tile(58,91),tile(59,91)],launch:0,stop:-1});
   S.advance(s,.025);assert.equal(!!s.beast.target,level===4);
 }
 // Another traveler can cross the path of a shot. The herdsman
 // targeted at launch should continue walking if the shot is intercepted.
 const crossing=scene('encounter');S.advance(crossing,29/40);
 const herdsman=crossing.beast.target.ref;
 const convoy={launch:29,path:[tile(53,92),tile(53,93)],stop:-1};
 crossing.trade.convoys.push(convoy);
 S.advance(crossing,4/40);
 assert.equal(crossing.beast.lost.walkers,1);
 assert(!crossing.trade.convoys.includes(convoy));
 assert(crossing.settlement.services.jobs.includes(herdsman));
 // A building at a missed shot's destination withstands two hits.
 const stray=scene('encounter'),victim=at(stray,tile(55,91));
 for(let n=1;n<=3;n++){
   const beast=stray.beast;
   beast.action='cast';beast.elapsed=20;
   beast.bolt={from:beast.from,to:victim.origin,start:stray.settlement.tick,duration:1};
   S.advance(stray,.025);
   assert.equal(victim.damage,n*2);
   assert.equal(at(stray,victim.origin).kind,n<3?'house':'rubble');
 }
 // A new building on the patrol route cannot be walked through.
 const blocked=resident();
 place(blocked,'house',[51,91]);
 for(let tick=0;tick<36;tick++){
   S.advance(blocked,.025);
   for(const pos of [blocked.beast.from,blocked.beast.to])assert(!blocked.occupied.has(pos));
 }
 const demo=scene('encounter'),b=demo.beast,treasury=demo.money;
 assert.equal(residents(demo),184);
 assert(!A.preview(demo,'house',b.from).total);
 assert(!A.preview(demo,'house',b.to).total);
 S.advance(demo,.3);assert.equal(b.action,'cast');
 S.advance(demo,16/40);assert(!b.bolt);
 S.advance(demo,1/40);assert(b.bolt);
 draw(demo);
 const runner=b.target.ref;
 S.advance(demo,12/40);
 assert(!b.bolt);assert.equal(b.lost.walkers,0);
 assert(demo.settlement.services.jobs.includes(runner));
 console.log('PASS missed and intercepted bolts, cumulative damage and blocked paths');
 for(let i=0;i<120&&b.action!=='attack';i++)S.advance(demo,.025);
 assert.equal(b.action,'attack');assert.equal(b.lost.goats,1);
 const house=b.target.ref;assert.equal(house.kind,'house');
 S.advance(demo,39/40);assert.equal(at(demo,house.origin),house);
 S.advance(demo,.025);assert(b.dust);draw(demo);
 assert.equal(residents(demo),176);
 assert(!demo.settlement.houses.includes(house));
 assert(!demo.settlement.parties.some(p=>p.home===house));
 for(const i of house.cells)assert.equal(at(demo,i).kind,'rubble');
 assert(!A.canUndo(demo));A.undo(demo);
 assert.equal(demo.money,treasury);
 assert.equal(at(demo,house.origin).kind,'rubble');
 S.advance(demo,(400-demo.settlement.tick)/40);
 assert(!b.dust);
 assert.equal(residents(demo),160);
 assert.equal(b.lost.displaced,24);assert.equal(b.lost.buildings,4);
 assert.equal(items(demo).filter(o=>o.kind==='rubble').length,16);
 assert(A.road(demo,tile(54,92)));
 assert(!demo.settlement.services.sites.some(o=>o.origin===tile(52,93)));
 assert(!demo.settlement.services.jobs.some(j=>j.owner.origin===tile(52,93)));
 const replay=scene('encounter');S.advance(replay,10);
 assert.deepEqual(replay.beast.lost,b.lost);
 assert.equal(replay.beast.from,b.from);
 assert.equal(replay.beast.to,b.to);
 assert.equal(replay.money,treasury);
 assert(!A.preview(demo,'house',house.origin).total);
 for(const i of house.cells)assert(A.clear(demo,i));
 assert(A.commit(demo,A.preview(demo,'house',house.origin)));
 assert.equal(demo.money,treasury-demo.prices.house);
 assert.equal(at(demo,house.origin).residents,0);
 A.undo(demo);A.undo(demo);
 assert.equal(at(demo,house.cells.at(-1)).kind,'rubble');
 assert.equal(demo.money,treasury);
 // Destroyed owners, vendors, posts and their outstanding routes cannot
 // survive in the job lists. A cleared target is never hit by a stale swing.
 const hub=scene('homesteads');
 const market=items(hub).find(o=>o.kind==='agora');
 const strip=market.strip.slice();
 assert(A.destroy(hub,market));assert(!items(hub).some(o=>o.market===market.origin));
 assert(strip.every(i=>A.road(hub,i)&&!hub.occupied.has(i)));
 const post=Trade.sites(hub)[0];
 hub.trade.convoys.push({post,launch:10,path:[home],stop:-1});
 assert(A.destroy(hub,post));assert(!hub.trade.convoys.length);assert(!Trade.sites(hub).length);
 const interrupted=scene('encounter');S.advance(interrupted,2);
 const target=interrupted.beast.target.ref;
 assert(A.clear(interrupted,target.origin));S.advance(interrupted,1);
 assert(!at(interrupted,target.origin));assert.equal(interrupted.beast.lost.buildings,0);
 console.log('PASS saved patrol legs, difficulty, strike timing, farm damage, clearing, undo, interrupted targets and route cleanup');

 // Exercise real service, immigration and trade movement on short test
 // routes starting immediately beside the Minotaur.
 for(const role of ['cart','family','merchant']){
   const s=resident(),state=s.settlement,v=state.services;
   const path=Array.from({length:7},(_,i)=>tile(54-i,91));
   const granary=v.sites.find(o=>o.kind==='granary'),stock=granary.stock;
   const job={launch:0};
   const family=state.houses[0];
   if(role==='cart'){
     v.jobs.push(Object.assign(job,{kind:'cart',owner:v.sites.find(o=>o.kind==='dairy'),target:granary,route:path,cargo:100}));
   }else if(role==='family'){
     family.residents=4;
     state.parties.push(Object.assign(job,{home:family,path,people:4}));
   }else s.trade.convoys.push(Object.assign(job,{path,stop:-1}));
   S.advance(s,1.5);
   assert.equal(s.beast.lost.walkers,1);
   assert(![...v.jobs,...state.parties,...s.trade.convoys].includes(job));
   assert.equal(granary.stock,stock);
   if(role==='family'){
     assert.equal(family.residents,4);assert(state.parties.some(p=>p.home===family&&p.launch>state.tick));
   }
 }
 console.log('PASS interrupted cargo, immigration reservations and merchants');

 const {nodes:n,window:w,document:d,location,sounds}=page('city.html','#encounter');
 const can=n.city;await wait(()=>can.onpointerdown||n.reason.textContent,'encounter');
 const label=()=>can['aria-label'];
 const key=key=>d.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x*.5,clientY:25+y*.5,pointerId:1,button:0,preventDefault(){}});
 const tap=(x,y)=>{can.onpointerdown(pos(x,y));can.onpointerup(pos(x,y))};
 const start=label();assert.match(start,/184 people.*Paused.*Minotaur/);
 w.advance(0);w.advance(5000);assert.equal(label(),start);
 // Right-click the Minotaur's chest, well above the occupied tile.
 can.oncontextmenu(pos(447,374));assert.match(label(),/0 buildings destroyed/);key('Escape');
 key('p');w.advance(500);assert.match(label(),/Minotaur cast/);
 assert(sounds.some(a=>a.playing&&a.src.includes('minotaur_atk')));
 key('m');w.advance(1500);assert(!sounds.some(a=>a.playing));
 key('m');w.advance(1300);assert.match(label(),/176 people.*Hut destroyed/);
 assert(sounds.some(a=>a.playing&&a.src.endsWith('collapse.wav')));
 assert(sounds.every(a=>fs.existsSync(a.src)));
 key('p');key('z');assert.match(label(),/176 people/);
 const [x,y]=A.project(house.origin,[80,120]);
 can.oncontextmenu(pos(x,y+30));assert.match(label(),/Rubble.*Housing/);
 tap(214,731);assert.match(label(),/Clear Land/);key('Escape');
 tap(970,449);tap(x,y+30);key('Escape');
 can.oncontextmenu(pos(x,y+30));assert.doesNotMatch(label(),/Rubble/);
 key('8');tap(945,80);assert.match(label(),/Minotaur/);
 location.hash='#athens';w.hashchange();assert.doesNotMatch(label(),/Minotaur/);
 console.log('PASS live encounter controls, mute, damage feedback, rubble inspection, clearing and fresh city');
}
run().catch(e=>{console.error(e.message.slice(0,320),e.stack?.slice(-460));process.exitCode=1});
