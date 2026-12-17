'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');

async function run(){
 const {scene,Champions:C,Hero:H,Settlement:S,Minotaur:M,Supplies:P,Athens:A,Trade,Games,SHRINEART:R,Festivals:F}=await load();
 const foes={achilles:['hector','maenads'],hercules:['cerberus','hydra'],jason:['dragon','talos'],
   odysseus:['cyclops','scylla'],perseus:['kraken','medusa'],theseus:['calydonianboar','minotaur'],
   atalanta:['sphinx','harpies'],bellerophon:['chimera','echidna']};
 const c=scene('theseus');
 assert.deepEqual(Array.from(C.ids),Object.keys(foes));
 assert(!C.select(c,'unknown'));assert(!C.select(c,'jason',2));
 for(const id of C.ids){
   assert(C.select(c,id));
   const hero=C.profile(c),rows=H.checklist(c).rows;
   assert.equal(hero.name.toLowerCase(),id);
   assert.equal(rows.length,5);assert(rows.every(r=>r.label&&typeof r.ok==='boolean'));
   if(id!=='theseus')assert.equal(C.hall(c)[2],238);
 }
 // Jason's 64 crates can come from several foods. A missing resource
 // must leave all the others untouched until the player can summon him.
 const j=scene('theseus');j.beast=null;assert(C.select(j,'jason'));
 j.war={groups:[{kind:'horseman'},{kind:'horseman'}],
   docks:Array.from({length:3},()=>({ship:{},manned:true,staff:25}))};
 const first={kind:'granary',stock:0},second={kind:'granary',stock:0};
 j.settlement.services.sites.push(first,second,{kind:'ranch',horses:8});
 P.add(first,'fish',3200);P.add(second,'wheat',3100);
 assert(!H.send(j));assert.equal(P.available(j,'wine'),16);assert.equal(first.stock,3200);
 P.add(second,'wheat',100);assert(H.checklist(j).ready);assert(H.send(j));
 assert.equal(first.stock+second.stock,0);assert.equal(P.available(j,'wine'),0);
 assert(!H.send(j));assert(!C.select(j,'odysseus'));assert(!A.canUndo(j));
 const p=scene('theseus');assert(C.select(p,'perseus'));
 p.industry={shrines:[{kind:'athena',complete:true},{kind:'hermes',complete:false}]};
 assert(H.checklist(p).rows[0].ok);assert(!H.checklist(p).rows[1].ok);
 p.industry.shrines[1].complete=true;assert(H.checklist(p).rows[1].ok);
 assert.match(H.checklist(p).rows[4].label,/^6 /);
 console.log('PASS eight Hall profiles, aggregate food, atomic payment, distinct Sanctuaries and sculpture loads');

 const duel=scene('champions');
 for(const [id,pair] of Object.entries(foes))for(const [n,enemy] of pair.entries()){
   assert(C.duel(duel,id,n));const m=duel.myth,hero=C.profile(duel);
   assert.equal(hero.opponent,enemy);assert(!C.canDepart(duel));
   S.advance(duel,1/40);
   assert.equal(m.phase,'duel');assert(M.distance(m.fighter.from,duel.beast.from)<=1);
   assert.equal(m.fighter.dir,(duel.beast.dir+4)%8);assert.equal(m.remaining,300);
   for(const role of ['walk','attack','minotaur','minotaurAttack','minotaurDeath']){
     const reuse=role.startsWith('minotaur')?enemy==='minotaur':id==='theseus';
     for(let facing=0;facing<8;facing++){
       const rect=C.pose(duel,role,facing,41);
       if(reuse)assert.equal(rect,null);
       else assert(rect.length===6&&rect[2]>0&&rect[3]>0);
     }
   }
   S.advance(duel,12);
   assert(m.won);assert(!duel.beast);assert.equal(m.events.at(-1).title,hero.slain.title);
   assert(m.audio.includes(hero.sounds.monsterDie));
 }
 console.log('PASS all sixteen matching hero and monster pairings, eight facings, timed combat and victory letters');

 const t=scene('quest'),m=t.myth,q=m.quest;
 assert.equal(C.profile(t).name,'Jason');assert.match(q.label,/Golden Fleece/);
 assert(!C.quest(t,1));assert(C.canDepart(t));assert(C.depart(t));
 assert(!C.depart(t));assert(!C.canDepart(t));assert(!m.fighter);
 assert.equal(m.phase,'quest');assert(!q.done);assert(q.due>Trade.month(t));
 const delta=(q.due-1)*800-t.settlement.calendar-t.settlement.tick;
 S.advance(t,(delta-1)/40);assert(!q.done);assert.equal(m.phase,'quest');
 S.advance(t,1/40);
 assert(q.done);assert.equal(m.phase,'arriving');assert.equal(m.fighter.from,S.entry);
 assert(m.events.some(e=>e.kind==='quest'&&e.title.includes('Jason')));
 assert.equal(t.games.awards.godLarge,1);
 const location=A.cell(89,101);
 t.festival.selected='godLarge';
 const gift=A.preview(t,'monument',location);
 assert.equal(gift.objects[0].patron,0);
 assert.equal(gift.objects[0].cells.length,4);assert(A.commit(t,gift),gift.message);
 assert.equal(t.games.awards.godLarge,0);A.undo(t);assert.equal(t.games.awards.godLarge,1);
 assert(!C.quest(t,0));S.advance(t,100);assert(['rest','patrol','return'].includes(m.phase));
 assert(!C.canDepart(t));assert(C.quest(t,1));assert(C.canDepart(t));
 const test=scene('sandbox');
 for(let i=0;i<12;i++){
   for(const [k,n] of [['godSmall',1],['godLarge',2]]){
     assert(Games.grant(test,k,i));
     test.festival.selected=k;
     const p=A.preview(test,'monument',A.cell(63,114));
     assert.equal(p.objects[0].cells.length,n*n);
     assert(A.commit(test,p));
     const obj=test.orders.at(-1).items[0];
     assert.equal(obj.patron,i);
     F.paint(test,obj,null,id=>assert.equal(R.rects[id]?.[2],60*n-2,id));
     assert(A.clear(test,obj.origin));assert.equal(test.games.awards[k],0);
   }
 }
 const lost=scene('quest');assert(C.depart(lost));assert(A.clear(lost,lost.myth.hall.origin));
 S.advance(lost,60);assert(!lost.myth.quest.done);assert.equal(lost.myth.phase,'waiting');
 assert(!lost.myth.fighter);assert(!C.canDepart(lost));
 console.log('PASS Golden Fleece dispatch, absence, fulfillment, return trip, 24 statue variants, duplicate prevention and Hall removal');
}
run().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1});
