'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,Athens:A,Chronicle:C,Hero:H,Minotaur:M,Settlement:S,Trade,Supplies:P,
   THESEUS:T,HEROART:art,CityView:V,draw,drawCity}=await load();
 const tile=A.cell,step=(s,n)=>S.advance(s,n/40);
 const ready=s=>H.checklist(s).ready;
 function until(s,phase,limit=6000){
   for(let i=0;i<limit&&s.myth.phase!==phase;i++)step(s,1);
   assert.equal(s.myth.phase,phase);
 }
 assert(!T.allowed&&T.nextParentAllowed);
 const opening=scene('minotaur');C.next(opening);
 assert(!opening.myth);assert(!A.preview(opening,'hall',tile(80,97)).objects.length);
 for(const [key,n] of Object.entries({walk:23,attack:22,death:28,idle:1,minotaurDeath:20})){
   assert.equal(art[key].length,n);assert(art[key].every(p=>p.length===8));
 }
 assert.equal(art.fire.length,12);
 const s=scene('hall'),m=s.myth,funds=s.money,base=tile(80,97);
 assert(!m.hall&&!H.send(s));
 const build=A.preview(s,'hall',base);
 assert(build.free);assert.equal(build.objects[0].cells.length,16);
 assert(A.commit(s,build));assert(!A.commit(s,build));assert.equal(s.money,funds);
 assert(ready(s));assert.equal(m.appeal,61);
 assert(!A.commit(s,A.preview(s,'hall',tile(91,97))));
 // A breach, a lost gate, reduced appeal, a missing palace, missing stock
 // or a broken connection to the city entrance must each block the call.
 for(const [x,y,condition] of [[74,91,'walls'],[79,104,'walls'],[79,97,'appeal'],[72,92,'palace'],[73,106,'marble'],[76,106,'wine'],[79,110,'road']]){
   const i=tile(x,y);assert(A.clear(s,i),condition);
   if(condition==='road')assert.equal(m.access,null);
   else assert(!H.checklist(s).rows[T.requirements.findIndex(r=>r.kind===condition)].ok,condition);
   assert(!H.send(s),condition);
   A.undo(s);assert(ready(s),condition);
 }
 assert.equal(P.available(s,'marble'),32);assert.equal(P.available(s,'wine'),16);
 assert(H.send(s));assert(!H.send(s));assert(!A.canUndo(s));
 assert.equal(P.available(s,'marble'),0);assert.equal(P.available(s,'wine'),0);
 assert(m.due-Trade.month(s)>=1&&m.due-Trade.month(s)<=3);
 console.log('PASS episode permissions, Hall footprint, five requirements, access, payment and undo');
 const due=(m.due-1)*800-s.settlement.calendar;
 step(s,due-1);assert(!m.fighter);step(s,1);
 assert.equal(m.fighter.from,S.entry);assert.equal(C.next(s).title,T.arrives.title);
 assert(!C.next(s));assert(m.audio.includes(T.sounds.arrive));
 assert(A.clear(s,tile(79,110)));step(s,25);assert(m.blocked);
 A.undo(s);step(s,3);assert(!m.blocked);
 until(s,'entering');assert(!H.tracker(s));
 until(s,'hunt');assert.equal(m.fighter.from,m.access);
 until(s,'duel');const b=s.beast;
 assert.equal(m.remaining,300);assert.equal((m.fighter.dir+4)%8,b.dir);
 assert(M.distance(b.from,m.fighter.from)<=1);
 const losses=JSON.stringify(b.lost);
 step(s,24);assert(m.audio.includes(T.sounds.hit)&&m.audio.includes(T.sounds.monsterHit));
 draw(s);step(s,274);assert.equal(m.remaining,2);assert.equal(JSON.stringify(b.lost),losses);
 step(s,1);assert(!s.beast&&m.won&&m.body);assert.equal(s.games.awards.hero,1);assert(!C.next(s));draw(s);
 step(s,127);assert(m.body);step(s,1);
 assert(!m.body);assert.equal(C.next(s).title,T.slain.title);assert(!C.next(s));
 assert(m.audio.includes(T.sounds.monsterDie)&&m.audio.includes(T.sounds.slain));
 until(s,'return');until(s,'rest');assert(!m.fighter);until(s,'patrol');
 assert(!s.beast);assert.equal(s.chronicle.history.filter(l=>l.kind==='slain').length,1);
 console.log('PASS calendar, arrival, interrupted road, pursuit, facing, timed duel, death, message and return patrol');
 const d=scene('duel'),r=scene('duel');step(d,400);
 for(let i=0;i<400;i++)step(r,1);
 assert.equal(d.myth.phase,'duel');assert.equal(r.myth.remaining,d.myth.remaining);
 assert.equal(d.myth.fighter.from,r.myth.fighter.from);
 assert(A.clear(d,d.myth.hall.origin));
 assert(!d.myth.fighter);assert.equal(d.beast.action,'walk');
 step(d,500);assert(d.beast&&!d.myth.won);A.undo(d);assert(H.send(d));
 assert.equal(P.available(d,'wine'),0);assert(!H.send(d));
 for(const cam of [[89,130],[65,135],[80,124],[70,158]]){
   r.cam=cam;drawCity(r,V.state('duel',r));
 }
 console.log('PASS deterministic replay, Hall removal during combat, paid recall and edge clipping');

 const {nodes:n,window:w,document:doc,location,sounds}=page('city.html','#hall');
 const can=n.city;await wait(()=>can.onpointerdown||n.reason.textContent,'hero exercise');
 assert(!n.reason.textContent,n.reason.textContent);
 const label=()=>can['aria-label'];
 const key=key=>doc.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x*.5,clientY:25+y*.5,pointerId:1,button:0,preventDefault(){}});
 const tap=(x,y)=>{can.onpointerdown(pos(x,y));can.onpointerup(pos(x,y))};
 const start=id=>{location.hash='#'+id;w.hashchange();w.advance(0)};
 assert.match(label(),/Theseus' Hall.*Kleon/);
 key('Escape');key('8');tap(916,344);tap(577,455);assert.match(label(),/Hero's Hall/);
 const [x,y]=A.project(base,[100,155]);tap(x,y+30);
 can.oncontextmenu(pos(x,y+30));assert.match(label(),/You may now call for Theseus.*32 in storage.*16 in storage.*Send For Theseus/);
 key('Escape');key('d');assert.match(label(),/Marble 32/);key('Escape');
 start('theseus');tap(420,589);assert.match(label(),/Theseus called/);
 w.advance(0);w.advance(19000);assert.match(label(),/Theseus arrives/);
 assert(sounds.some(a=>a.playing&&a.src.endsWith(T.sounds.arrive)));
 tap(116,635);w.advance(54000);assert.match(label(),/Theseus hunt/);
 w.advance(6500);assert.match(label(),/Minotaur duel/);
 key('m');w.advance(500);assert(!sounds.some(a=>a.playing));key('m');
 w.advance(10000);assert.match(label(),/Minotaur slain/);
 assert(sounds.some(a=>a.playing&&a.src.endsWith(T.sounds.slain)));
 key('Escape');tap(931,488);assert.match(label(),/Theseus patrol/);
 start('duel');assert.match(label(),/Paused.*Theseus hunt/);
 key('p');w.advance(8500);assert.match(label(),/Theseus duel/);key('p');
 const freeze=label();w.advance(19000);assert.equal(label(),freeze);
 key('p');w.advance(11600);assert.match(label(),/Minotaur slain/);
 assert(sounds.every(a=>fs.existsSync(a.src)));
 start('athens');assert.doesNotMatch(label(),/Theseus|Minotaur/);
 console.log('PASS scaled construction, Hall checklist and summon, audio, tracking, pause, duel shortcut and reset');
}
run().catch(e=>{console.error(e.message.slice(0,320),e.stack?.slice(-460));process.exitCode=1});
