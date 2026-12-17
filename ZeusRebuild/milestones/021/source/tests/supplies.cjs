'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,place,buildStreet,DISTRICT,Athens:A,Settlement:S,Services:V,Trade:T,Goals:G,
   Supplies:P,Chronicle,draw,LEVELS,PRICES,CityView}=await load();
 const find=(c,k)=>c.settlement.services.sites.find(o=>o.kind===k);
 const goal=(c,k)=>G.progress(c).find(o=>o.kind===k);
 for(const price of [PRICES,...LEVELS])for(const k of ['store','fleece','wine'])assert(price[k]>0,k);
 const early=scene('agoras');
 const choices=CityView.items(CityView.state('agoras',early));
 assert(!choices.some(o=>o.key==='pick:fleece'||o.key==='trading'));
 const demo=scene('homesteads'),store=find(demo,'store'),stall=find(demo,'fleece'),gr=find(demo,'granary');
 assert.equal(store.cells.length,9);assert.equal(stall.cells.length,4);
 assert.equal(P.capacity(store),3200);assert.equal(P.bays(store).length,4);
 assert.equal(P.room(store,'wine'),1600);
 assert.equal(P.units(gr,'cheese'),2000);assert.equal(P.units(gr,'fish'),1200);
 assert(!P.accepts(store,'fish'));assert(!P.accepts(gr,'fleece'));
 assert.equal(A.preview(demo,'fleece',A.cell(155,149)).total,0);
 assert.equal(A.preview(demo,'wine',stall.origin).total,0);
 place(demo,'wine',[155,149]);
 assert.equal(find(demo,'wine').stalls.length,3);
 assert(!G.reserve(demo,'homestead'));
 assert(G.reserve(demo,'fish'));assert(!G.reserve(demo,'fish'));
 assert.equal(gr.stock,2000);assert.equal(P.units(gr,'fish'),0);assert.equal(P.units(gr,'cheese'),2000);
 assert(G.reserve(demo,'fleece'));assert.equal(store.stock,300);assert(!G.reserve(demo,'fleece'));
 assert.equal(S.status(demo).population,480);assert.equal(goal(demo,'homestead').count,0);
 S.advance(demo,18);
 assert(demo.settlement.houses.every(h=>h.fleece>0&&h.level===4));
 assert.equal(goal(demo,'homestead').count,480);assert(!demo.episode.won);
 draw(demo);S.advance(demo,1);
 // Assistants now unload separately. At the March check the newcomers
 // are still traveling. Empty beds must not satisfy the goal.
 assert(!demo.episode.won);assert(V.report(demo).qualifying>=500);
 S.advance(demo,19.175);assert(!demo.episode.won);S.advance(demo,.025);
 assert(demo.episode.won&&demo.episode.pending);assert.equal(demo.episode.date,'Apr 799 BC');
 demo.episode.pending=false;S.advance(demo,25);assert(!demo.episode.pending);
 const small=scene('homesteads'),bin=find(small,'store'),food=find(small,'food');
 P.add(bin,'fleece',-400);
 assert(!G.reserve(small,'fleece'));assert.equal(bin.stock,1100);
 P.toggle(small,'fleece');assert(!P.pickup(small,find(small,'fleece')));
 assert.equal(P.available(small,'fleece'),11);assert(!goal(small,'fleece').done);
 P.toggle(small,'fleece');assert.equal(P.pickup(small,find(small,'fleece')).store,bin);
 P.toggle(small,'cheese');P.toggle(small,'fish');P.add(bin,'wheat',100);
 assert(!P.pickup(small,food),'Food Vendors cannot shop at Storehouses');
 // A shipment in an active export bay is unavailable to the colony.
 const trading=scene('orders'),post=T.sites(trading)[0];
 post.rows[2].stock=12;assert.equal(P.available(trading,'wheat'),12);
 T.change(trading,post,'toggle:wheat');assert.equal(P.available(trading,'wheat'),0);
 assert(!P.withdraw(trading,'wheat',1));
 // The store refills on the return walk. Undo must leave one copy of the
 // buyer's load and must respect both the building and the bay capacity.
 const interrupted=scene('homesteads'),source=find(interrupted,'store'),buyer=find(interrupted,'fleece');
 const before=source.stock;
 for(let i=0;i<80&&source.stock===before;i++)S.advance(interrupted,.1);
 assert.equal(source.stock,before-400);
 P.add(source,'fleece',P.capacity(source)-source.stock);
 assert(A.clear(interrupted,buyer.origin));assert.equal(source.stock,3200);
 A.undo(interrupted);
 assert.equal(find(interrupted,'fleece').stock,400);
 assert.equal(P.bays(source).length,8);

 // Full campaign route. Start with no residents, imports, inventory or elapsed time.
 // Use the ordinary build commands and wait for each partner offer.
 const c=scene('athens');
 assert.equal(c.money,15000);assert.equal(S.status(c).population,0);
 assert(G.progress(c).every(g=>!g.count&&!g.done));
 buildStreet(c,'granary');
 for(const k of ['agora','food','dairy'])for(const xy of DISTRICT.sites[k])place(c,k,xy);
 for(const xy of DISTRICT.goats)place(c,'goat',xy);
 // The meadow and the northern road are beyond the first superintendent.
 for(const xy of [[49,118],[158,136],[158,153]])place(c,'maintenance',xy);
 place(c,'college',[154,134]);place(c,'podium',[158,150]);place(c,'store',[154,142]);
 // The opening now checks neighborhood appeal before allowing Homesteads.
 place(c,'park',[151,154],[153,174]);place(c,'park',[160,155],[162,175]);
 S.advance(c,40);
 const p=A.preview(c,'post',A.cell(159,139));
 p.objects[0].partner=T.options(c)[0].id;assert(A.commit(c,p));place(c,'road',[158,139]);
 const tower=T.sites(c)[0];
 T.change(c,tower,'toggle:fish');P.toggle(c,'fish');
 const answer=()=>{
   for(let event;(event=Chronicle.next(c));)
     if(event.options)assert(Chronicle.resolve(c,'bribe'));
 };
 for(let i=0;i<28;i++){S.advance(c,5);answer()}
 assert(T.model(c,tower).rows.some(r=>r.kind==='fleece'));
 place(c,'fleece',[155,145]);T.change(c,tower,'toggle:fleece');
 let sawStore=false,sawMarket=false;
 for(let n=180;n<=1000&&!c.episode.won;n+=5){
   if(find(c,'store').stock>0)sawStore=true;
   if(find(c,'fleece').stock>0)sawMarket=true;
   const jobs=c.settlement.services.jobs;
   assert(jobs.filter(j=>j.kind==='peddler').length<=1);
   if(G.reserve(c,'fish'))P.toggle(c,'fish');
   G.reserve(c,'fleece');
   S.advance(c,5);answer();
 }
 assert.equal(c.chronicle.answers.map(a=>a.cost).join(','),'525,75');
 assert.equal(c.games.awards.victory,2);assert.equal(c.games.enabled,false);
 assert(sawStore&&sawMarket&&c.episode.won);
 assert.equal(c.episode.reserved.fish,12);assert.equal(c.episode.reserved.fleece,12);
 assert(V.report(c).qualifying>=500);assert(G.progress(c).every(g=>g.done));
 console.log('PASS empty Athens to',c.episode.date,'with',V.report(c).qualifying,'in Homesteads and both colony shipments');

 const {nodes:n,window:w,document:d,sounds,location}=page('city.html','#homesteads');
 const can=n.city;await wait(()=>can.onpointerdown||n.reason.textContent,'Homesteads');
 assert(!n.reason.textContent,n.reason.textContent);
 const label=()=>can['aria-label'];
 const key=key=>d.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x*.5,clientY:25+y*.5,pointerId:1,button:0,preventDefault(){}});
 const tap=(x,y)=>{can.onpointerdown(pos(x,y));can.onpointerup(pos(x,y))};
 assert.match(label(),/Episode Goals.*15 in stock.*12 in stock.*0 qualify/);
 tap(680,310);assert.match(label(),/Set goods aside/i);tap(515,412);
 assert.match(label(),/15 in stock/);
 key('d');assert.match(label(),/Distribution.*Fish 12/);
 tap(540,275);assert.match(label(),/Fish 12 stockpiled/);tap(540,275);
 key('g');tap(680,310);key('Enter');assert.match(label(),/Fleece for colony, Done/i);
 tap(680,355);tap(324,412);assert.match(label(),/Fish for colony, Done/i);
 tap(595,488);assert.match(label(),/480 people/);
 can.oncontextmenu(pos(719,285));assert.match(label(),/Storehouse.*Fleece 3 Accept/);
 for(const order of ['Get','Empty',"Don't Accept",'Accept']){
   tap(557,320);assert(label().includes('Fleece 3 '+order),label());
 }
 key('Escape');
 can.oncontextmenu(pos(659,345));assert.match(label(),/Fleece Vendor.*Buying/i);
 tap(557,334);assert.match(label(),/not buying/i);tap(557,334);key('Escape');
 w.advance(0);w.advance(20000);assert.doesNotMatch(label(),/Episode Complete/i);w.advance(20000);
 assert.match(label(),/Episode Complete/i);
 const voice=sounds.find(s=>s.src.endsWith('victory.mp3'));assert(voice.playing);
 key('Enter');assert(!voice.playing);assert(Number(label().match(/([0-9]+) in Homesteads/)[1])>=500);
 w.advance(21000);assert.doesNotMatch(label(),/Episode Complete/i);
 key('g');assert.equal((label().match(/Done/g)||[]).length,3);
 // Visit the two comparison scenes through the same page. Check placement
 // rather than just the sprite: the store costs 40 and can be undone.
 const start=id=>{location.hash='#'+id;w.hashchange()};
 start('store');assert.match(label(),/14494 drachmas.*Storehouse/);
 tap(179,585);assert.match(label(),/14454 drachmas/);
 key('z');assert.match(label(),/14494 drachmas/);
 start('agoras');tap(575,442);assert.match(label(),/Wine Vendor/);
 start('culture');key('4');tap(912,399);tap(570,410);assert.match(label(),/Fleece Vendor/);
 tap(449,375);key('Escape');
 can.oncontextmenu(pos(449,375));assert.match(label(),/Fleece Vendor.*Buying/);
 start('athens');key('g');tap(680,310);assert.match(label(),/Not Enough Goods/);
 key('Escape');assert.match(label(),/0 in stock/);
 console.log('PASS inventory, storage orders, buying, stockpiling, scaled goals controls, month-end victory and narration');
}
run().catch(e=>{console.error(e.message.slice(0,480),e.stack?.slice(-470));process.exitCode=1});
