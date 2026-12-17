'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');

async function run(){
 const {scene,Military:M,Athens:A,Settlement:S,Services:V,WARART}=await load();
 const I=A.cell,step=(c,ticks)=>S.advance(c,ticks/S.rate);
 function until(c,ticks,done,message){
   for(let i=0;i<ticks&&!done();i++)step(c,1);
   assert(done(),message+' at tick '+c.settlement.tick);
 }
 const members=(c,k)=>c.war.groups.filter(g=>g.kind===k).reduce((n,g)=>n+g.homes.length,0);

 // Housing supplies recruits. A mount needs both a horse and armor.
 {
   const c=scene('army'),w=c.war;
   assert.deepEqual({...M.report(c)},{count:9,men:60,mustered:0,staffed:2,ships:0});
   assert(w.groups.every(g=>g.homes.length<=8&&g.flag===g.base));
   assert.equal(new Set(w.groups.map(g=>g.flag)).size,w.groups.length);
   const riders=w.groups.find(g=>g.kind==='horseman'),home=riders.homes[0];
   assert.equal(members(c,'horseman'),4);assert.equal(members(c,'hoplite'),4);
   assert.equal(members(c,'rabble'),52);
   w.selected=[riders];M.command(c,'call');assert.equal(M.report(c).mustered,4);
   home.horse=1;M.recruit(c);assert.equal(members(c,'horseman'),1);
   assert(M.report(c).mustered<=1,'A single horse supported multiple riders');
   home.horse=0;M.recruit(c);
   assert.equal(members(c,'horseman'),0);assert.equal(members(c,'hoplite'),8);
   home.arms=0;M.recruit(c);assert.equal(members(c,'hoplite'),4);
   home.arms=4;home.horse=4;home.quarantine=500;M.recruit(c);
   assert.equal(members(c,'horseman'),0);
   home.quarantine=0;M.recruit(c);assert.equal(members(c,'horseman'),4);
   M.command(c,'all');assert.equal(M.report(c).mustered,60);
   M.command(c,'dismiss');step(c,1);assert(w.groups.every(g=>!g.deployed&&!g.men.length));
   assert(A.clear(c,c.myth.palace.origin));assert.equal(w.groups.length,0);
   assert(w.towers.every(o=>o.offDuty&&o.staff===0));
   A.undo(c);assert.equal(M.report(c).men,60);assert.equal(M.report(c).staffed,2);
 }

 // March in formation and return home. Orders to a blocked cell must be inert.
 {
   const c=scene('army'),w=c.war,g=w.groups.find(g=>g.kind==='hoplite');
   w.selected=[g];M.command(c,'call');
   assert.equal(M.report(c).mustered,4);assert(g.deployed);
   const flag=g.flag;
   assert(!M.moveTo(c,w.towers[0].origin));assert.equal(g.flag,flag);
   M.command(c,'turn');assert.equal(g.axis,1);
   M.command(c,'special');assert.equal(g.tactic,'special');
   assert(M.moveTo(c,I(73,107)));assert.equal(g.flag,I(73,107));
   assert.equal(new Set(g.men.map(m=>m.goal)).size,4);
   assert(g.men.every(m=>M.open(c,m.goal)));
   until(c,500,()=>g.men.every(m=>m.at===m.goal&&m.at===m.to),'Company never formed up');
   M.command(c,'attack');assert.equal(g.tactic,'attack');
   M.command(c,'defend');assert.equal(g.tactic,'defend');
   M.command(c,'home');assert(!g.deployed&&g.returning);assert.equal(g.flag,g.base);
   until(c,500,()=>!g.returning&&!g.men.length,'Soldiers did not get home');
 }

 // A gate permits friendly passage. Attackers have to go around the wall.
 {
   const c=scene('army'),w=c.war,t=w.towers[0],gate=w.forts.get(I(77,104));
   assert.equal(gate.kind,'gate');assert.equal(gate.cells.length,10);
   assert.equal(gate.passage.length,2);
   assert(gate.passage.every(i=>A.road(c,i)&&M.open(c,i)));
   assert(gate.cells.filter(i=>!gate.passage.includes(i)).every(i=>!M.open(c,i)));
   const friendly=M.route(c,I(77,103),I(77,106)),enemy=M.route(c,I(77,103),I(77,106),false,true);
   assert.equal(friendly.length,3);assert(gate.passage.every(i=>friendly.includes(i)));
   assert(enemy.length>friendly.length&&enemy.every(i=>!w.forts.has(i)&&!w.walls.has(i)));
   assert.equal(t.staff,V.demand(t));assert(t.patrol.length>5&&t.patrol.every(i=>w.walls.has(i)));
   M.command(c,'guards');assert(w.towers.every(o=>!o.manned&&!o.staff));
   M.command(c,'guards');assert(w.towers.every(o=>o.manned&&o.staff===V.demand(o)));
   assert(!A.preview(c,'tower',I(77,106)).total);
   assert(!A.preview(c,'tower',t.origin).total);
   assert(A.clear(c,t.origin));assert(t.cells.every(i=>w.walls.has(i)&&!w.forts.has(i)));
   const plan=A.preview(c,'tower',t.origin);assert.equal(plan.total,c.prices.tower);
   assert(A.commit(c,plan));assert(!A.commit(c,plan));assert.equal(w.towers.length,2);
   A.undo(c);assert.equal(w.towers.length,1);A.undo(c);assert(w.towers.includes(t));
 }

 // Two runs of the scheduled siege. No injecting attacks, damage or victory.
 {
   const c=scene('siege'),w=c.war,{tick,count,tile}=w.incoming,prizes=c.games.awards.victory;
   step(c,tick-1);assert(!w.raid);step(c,1);
   assert(w.raid);assert.equal(w.invaders.length,count);assert(!M.raid(c,tile));
   assert(M.report(c).mustered>0);
   const seen=new Set();
   until(c,1800,()=>{
     M.travelers(c,(key,pos)=>{
       assert(Object.hasOwn(WARART.roles,key),'Missing military pose '+key);
       seen.add(key);
       if(key==='sentry')assert(w.walls.has(pos.from)&&w.walls.has(pos.to));
     });
     return !w.raid;
   },'Siege did not end');
   for(const role of ['sentry','sentryAttack','javelin','rock','hopliteAttack','enemyHopliteAttack'])
     assert(seen.has(role),'No '+role+' during siege');
   assert.equal(w.result,'City defended');assert.equal(w.defeated,count);
   assert.equal(c.games.awards.victory,prizes+1);assert.equal(w.invaders.length,0);
   assert.equal(w.missiles.length,0);assert.equal(M.report(c).mustered,0);
   until(c,900,()=>w.groups.every(g=>!g.men.length),'Defenders did not disband');
   const b=scene('siege'),bw=b.war,walls=bw.walls.size,forts=bw.forts.size;
   M.command(b,'auto');M.command(b,'guards');
   assert(!bw.automatic);assert.equal(M.report(b).staffed,0);
   until(b,2500,()=>!!bw.result,'Unguarded siege did not end');
   assert.equal(bw.result,'Palace captured');assert.equal(b.games.awards.victory,prizes);
   assert(bw.walls.size<walls&&bw.forts.size<forts);
   assert.equal(M.report(b).mustered,0);assert.equal(bw.invaders.length,0);
 }

 // Test the production chain with real deliveries. A berth is distinct
 // from the seaward end of the trade channel, even on a short coastline.
 {
   const c=scene('fleet'),w=c.war,o=w.docks[0],store=c.orders.flatMap(g=>g.items).find(o=>o.kind==='store');
   assert(!A.preview(c,'wharf',I(77,106)).total);assert(!A.preview(c,'wharf',o.origin).total);
   assert.equal(o.staff,V.demand(o));assert(M.manned(o));
   assert(o.channel.every(i=>M.water(i)&&!A.reserved(c,i)));assert(o.channel.includes(o.berth));
   assert.equal(o.work,0);assert(!o.ship&&!M.navalRaid(c,o));
   until(c,1400,()=>o.work>0,'Ship construction never started');
   assert.equal(o.wood,200);assert.equal(o.armor,200);assert(o.work<320&&!o.ship);
   until(c,1800,()=>!!o.ship,'No trireme launched');
   assert.equal(store.goods.wood,200);assert.equal(store.goods.armor,200);
   assert.equal(o.wood+o.armor+o.work,0);assert.equal(M.report(c).ships,1);
   const ship=o.ship;assert.equal(ship.at,o.berth);assert.equal(ship.hp,ship.stats.hp);
   w.ship=o;
   assert(!M.moveTo(c,store.origin));M.command(c,'patrol');
   until(c,80,()=>ship.at!==o.berth,'Patrol stayed at its berth');
   assert.equal(ship.mode,'patrol');assert(M.water(ship.at));
   M.command(c,'return');
   until(c,180,()=>ship.at===o.berth&&ship.mode==='defend','Ship ignored return');
   const target=o.channel[Math.floor(o.channel.length/2)];
   assert(M.moveTo(c,target));assert.equal(ship.goal,target);
   until(c,340,()=>ship.at===target,'Trireme missed the ordered station');
   M.command(c,'home');assert.equal(ship.mode,'release');assert(o.manned);
   until(c,340,()=>!o.manned,'Crew did not go home');
   assert.equal(ship.at,o.berth);assert.equal(o.staff,0);assert(!M.moveTo(c,target));
   M.command(c,'call');assert(M.manned(o));
   assert(M.navalRaid(c,o));assert(!M.navalRaid(c,o));
   assert(M.water(w.enemyShip.at)&&w.enemyShip.at!==ship.at,'Raid began inside friendly ship');
   M.command(c,'attack');assert.equal(ship.mode,'attack');
   const foe=w.enemyShip,prizes=c.games.awards.victory;
   until(c,500,()=>ship.hp<ship.stats.hp&&foe.hp<foe.stats.hp,'No exchange of fire');
   until(c,5000,()=>!w.enemyShip,'Naval battle did not resolve');
   assert.equal(w.result,'Enemy trireme sunk');assert(foe.hp<=0&&o.ship===ship&&ship.hp>0);
   assert.equal(c.games.awards.victory,prizes+1);
 }
 console.log('PASS recruitment, formations, gates, towers, siege victory and breach, wharf supply, patrol, recall and naval combat');
}
run().catch(e=>{console.error(e);process.exitCode=1});
