'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,place,Athens:A,Games:G,Festivals:F,Settlement:S,Services:V,Advisors:X,CityView:CV,drawCity,
   RESIDENTIAL:M,FESTART:art}=await load();
 const I=A.cell,site=(c,k)=>c.orders.flatMap(g=>g.items).find(o=>o.kind===k);
 const b=scene('sandbox'),a=scene('athens'),start=b.money;
 assert(!a.games.enabled&&b.games.enabled);
 assert.equal(art.fish.length,31);assert.equal(art.awards.length,9);assert.equal(art.parks.length,8);
 for(const [level,m] of M.levels.entries()){
   const c=scene('athens');c.level=level;F.prices(c);
   assert.equal(c.prices.gazebo,m.decoration.gazebo);
   assert.equal(c.prices.park,m.decoration.park);
   assert.equal(c.prices.monument,0);
   assert.equal(c.prices.pond,undefined);
 }
 for(const [kind,size] of Object.entries({bench:1,flowers:2,gazebo:2,maze:3,pond:4})){
   const plan=A.preview(b,kind,I(61,109));assert.equal(plan.objects[0].cells.length,size*size);
   assert(A.commit(b,plan));assert.equal(start-b.money,M.levels[1].decoration[kind]);
   assert.equal(b.residential.values[I(60,109)],M.levels[1].appeal[kind][0]);
   assert(!A.commit(b,plan));A.undo(b);assert.equal(b.money,start);
 }
 place(b,'park',[61,108],[65,110]);
 const parks=b.festival.parks;
 assert.equal(parks.get(I(61,108)).n,3);assert.equal(parks.get(I(64,108)).n,2);
 assert.equal(parks.size,4);assert(A.clear(b,I(62,109)));
 assert(!b.festival.parks.has(I(62,109)));A.undo(b);assert.equal(b.festival.parks.get(I(61,108)).n,3);
 place(b,'column',[59,111],[61,111]);place(b,'ionic',[62,111]);place(b,'corinthian',[62,112]);
 const arches=[];
 for(const o of b.orders.flatMap(o=>o.items))if(F.columns.includes(o.kind))F.paint(b,o,null,()=>{},id=>arches.push(id));
 assert.deepEqual(arches,['G238','G238','G238','G237']);
 assert(A.clear(b,I(61,111)));assert(!b.festival.columns.has(I(61,111)));A.undo(b);
 drawCity(b,CV.state('sandbox',b));
 console.log('PASS five price tables, recreation footprints, grouped park clearing, appeal and linked columns');

 const c=scene('sandbox'),road=I(61,117);
 assert(!A.preview(c,'avenue',road-A.N).total);
 place(c,'bench',[61,116]);
 assert(!A.preview(c,'boulevard',road).total);assert(!A.preview(c,'avenue',road).total);
 c.festival.side=-1;assert(A.preview(c,'avenue',road).total);A.undo(c);
 const p=A.preview(c,'boulevard',I(64,117),I(58,117));
 assert.equal(p.total,7*24);assert(A.commit(c,p));assert(!A.commit(c,p));
 assert.equal(c.festival.verges.size,14);assert.equal(c.festival.frames.size,21);
 for(const [i,id] of c.festival.frames){assert(art.rects[id],i);assert(A.reserved(c,i))}
 place(c,'house',[60,114]);place(c,'fountain',[60,119]);
 const h=site(c,'house'),f=site(c,'fountain');
 assert(h.route);assert.equal(A.Y(h.route.at(-3)),117);assert.equal(A.Y(h.route.at(-2)),116);
 assert.equal(A.Y(f.access),117);assert(!A.road(c,road+A.N));assert(A.road(c,road));
 assert(!A.block(c,road));S.advance(c,90);assert(h.residents>0&&h.waterUntil>c.settlement.tick+1600);
 assert(A.clear(c,road+A.N));assert(A.road(c,road)&&!c.festival.verges.has(road-A.N));
 A.undo(c);assert.equal(c.festival.verges.size,14);
 place(c,'road',[69,109],[69,117]);place(c,'avenue',[69,110],[69,115]);
 assert.equal(c.festival.verges.get(I(70,111)),I(69,111));
 const cross=scene('gardens');assert(S.network(cross).has(I(65,128)));
 console.log('PASS road-edge clearance, both axes, sides, cross street, arrivals, staffed fountain and demolition');

 const upcoming=scene('performers');
 const before=G.report(upcoming).coverage;
 assert.equal(before.actor+before.competitor+before.athlete,0);
 S.advance(upcoming,35);
 const after=G.report(upcoming).coverage;
 assert(Object.values(after).every(n=>n>50));
 assert(upcoming.settlement.services.sites.every(o=>o.staff>=V.demand(o)));
 const g=scene('games'),ui=CV.state('games',g);
 assert.equal(G.report(g).current.id,'olympian');assert(G.report(g).host);
 S.advance(g,3);assert.equal(g.games.active.year,800);assert(g.games.walkers.length>=40);
 let visible=0;
 for(let t=0;t<39;t++){
   S.advance(g,1);
   G.travelers(g,(kind,point)=>{
     assert(F.arts.includes(kind));assert(point&&A.road(g,point.from)&&A.road(g,point.to));
     if(A.X(point.from)<90)visible++;
   });
   if(t%7===0)drawCity(g,ui);
 }
 assert(visible>100);assert.equal(g.games.awards.athlete,0);S.advance(g,1);
 assert.equal(g.games.last.kind,'won');assert.equal(g.games.awards.athlete,1);
 assert(!g.games.last.body.includes('['));assert.equal(G.report(g).year,799);
 X.show(ui,'festivalNews');drawCity(g,ui);
 for(const [n,id] of ['isthmian','nemean','pythian','olympian'].entries()){
   g.settlement.calendar=9600*(n+1)+4000-g.settlement.tick;G.tick(g);
   assert.equal(g.games.active.id,id);assert.equal(g.games.active.host,id==='olympian');
   g.settlement.calendar+=1600;G.tick(g);assert(!g.games.active);
 }
 const empty=scene('sandbox');
 G.start(empty,{enabled:true,host:true,seed:1});empty.settlement.calendar=4000;G.tick(empty);
 assert.equal(empty.games.last.kind,'cancelled');assert(!empty.games.host);
 empty.settlement.calendar+=9600;G.tick(empty);assert.equal(empty.games.last.kind,'excluded');
 console.log('PASS four Games, host parade routes, competition calendar, award timing, hosting again, missing participants');

 const pop=scene('athens');
 pop.settlement.houses.push({residents:999});pop.settlement.calendar=23;G.tick(pop);
 assert.equal(pop.games.awards.population,0);pop.settlement.houses[0].residents=1000;G.tick(pop);G.tick(pop);
 assert.equal(pop.games.awards.population,1);pop.settlement.houses[0].residents=25000;G.tick(pop);
 assert.equal(pop.games.awards.population,7);
 for(let i=1;i<=60;i++){pop.safety.feeling=81;pop.settlement.calendar=i*800;G.tick(pop)}
 assert.equal(pop.games.awards.happiness,1);
 const gifts=scene('sandbox'),tile=I(61,110);
 assert(!A.commit(gifts,A.preview(gifts,'monument',tile)));
 for(const k of F.awards){
   assert(G.grant(gifts,k));gifts.festival.selected=k;
   const gift=A.preview(gifts,'monument',tile);
   assert.equal(gift.total,0);assert(gift.free);assert(A.commit(gifts,gift));assert.equal(gifts.money,start);
   assert.equal(gifts.games.awards[k],0);assert.equal(gifts.residential.values[tile-1],30);
   assert(!A.commit(gifts,A.preview(gifts,'monument',I(67,110))));
   drawCity(gifts,CV.state('sandbox',gifts));
   A.undo(gifts);assert.equal(gifts.games.awards[k],1);assert(A.commit(gifts,gift));
   assert(A.clear(gifts,tile));assert(!A.canUndo(gifts));assert(!A.commit(gifts,gift));
 }
 console.log('PASS milestones, 60 months of happiness, all nine monument types, one-use gift validation and undo');
 const {nodes,location,document:doc,window:w}=page('city.html','#sandbox');
 const canvas=nodes.city,label=()=>canvas['aria-label'];
 await wait(()=>canvas.onpointerdown||nodes.reason.textContent,'Culture');
 assert(!nodes.reason.textContent,nodes.reason.textContent);
 const startPage=hash=>{location.hash='#'+hash;w.hashchange();w.advance(0)};
 const key=key=>doc.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x/2,clientY:25+y/2,pointerId:1,button:0,preventDefault(){}});
 const tap=p=>{canvas.onpointerdown(p);canvas.onpointerup(p)};
 const point=(i,cam)=>{const [x,y]=A.project(i,cam);return pos(x,y+30)};
 const cash=()=>Number(label().match(/(\d+) drachmas/)[1]);
 const state=CV.state('sandbox',b);
 function click(k,tab=0,menu=null){
   const item=CV.items({...state,tab,menu}).find(o=>o.key===k);
   assert(item,k);tap(pos(item.x+item.w/2,item.y+item.h/2));
 }
 for(const id of F.districts){
   click('file');click('act:'+id,0,'file');assert.equal(location.hash,'#'+id);
   w.hashchange();w.advance(0);assert.match(label(),/Paused/);
   key('g');assert.match(label(),['games','performers'].includes(id)?/Culture report/:/Commemorative Monuments/);
   key('Escape');
 }
 startPage('games');key('p');w.advance(44000);key('p');key('g');
 assert.match(label(),/won/);tap(pos(525,682));assert.match(label(),/City Games End/i);
 tap(pos(492,598));assert.match(label(),/Athlete Monument 1/);
 tap(pos(222,359));assert.match(label(),/Paused. Commemorative Monument/);
 const money=cash();tap(point(I(71,121),[77,173]));
 assert.equal(cash(),money);assert(!label().includes('Commemorative Monument'),label());
 key('0');click('gifts',9);assert.match(label(),/Athlete Monument 0/);
 key('Escape');key('z');click('gifts',9);assert.match(label(),/Athlete Monument 1/);
 for(const k of ['gazebo','maze','pond','avenue','boulevard','bench','ionic','corinthian','monument']){
   startPage('sandbox/'+k);assert(label().includes(CV.names[k]+'.'),label());
   const route=F.avenues.includes(k),origin=route?I(61,117):I(61,110);
   if(k==='avenue')key('r');
   const cost=cash(),p=point(origin,b.cam);
   canvas.onpointerdown(p);
   const end=route?point(origin+4,b.cam):p;
   canvas.onpointermove(end);canvas.onpointerup(end);
   assert.equal(cash(),cost-(route?5:1)*b.prices[k],k);key('z');assert.equal(cash(),cost);
 }
 startPage('sandbox');key('0');click('recreation',9);click('pick:maze',9,'recreation');assert.match(label(),/Hedge Maze/);
 key('7');click('cultureReport',6);assert.match(label(),/Culture report/);
 tap(pos(177,208));assert(!label().includes('Culture report'));
 startPage('athens');key('0');tap(pos(976,337));assert.match(label(),/Gazebo/);
 console.log('PASS five practice cities, scaled controls, Culture messages, gifts, rotation, dragging and inventory links');
}
run().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1});
