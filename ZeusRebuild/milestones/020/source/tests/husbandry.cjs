'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,Athens:A,ATHENS:map,place,Settlement:S,Services:V,CityView:CV,drawCity,
   Husbandry:F,HUSBANDRY:M,Supplies:P,Advisors,Trade,FARMWALK,CROPART}=await load();
 const I=A.cell,step=(c,n)=>S.advance(c,n/40),orders=c=>c.orders.flatMap(g=>g.items);
 const find=(c,k)=>orders(c).find(o=>o.kind===k);
 const tools={wheat:3,onion:3,carrot:3,vine:1,olive:1,grower:2,sheep:1,carder:2,fishery:2,urchin:2,hunter:2};
 const shore=I(185,117),meadow=I(53,107),bare=I(80,115);
 const districts=['farms','orchards','flocks','fishing','hunting'];
 const times=(c,k)=>c.farms.jobs.filter(j=>j.task===k);
 const active=(c,k)=>c.settlement.services.jobs.filter(j=>j.product===k);
 const next=(c,ok,limit=800)=>{for(let n=0;n<limit&&!ok();n++)step(c,1);assert(ok(),'timed out at '+c.settlement.tick)};
 assert.equal(M.levels.length,5);
 assert.equal(Object.keys(M.names).length,11);
 assert.equal(M.harvest.wheat,7);assert.equal(M.harvest.onion,4);assert.equal(M.harvest.carrot,4);
 assert.equal(M.harvest.olive,1);assert.equal(M.harvest.vine,10);
 for(const [k,size] of Object.entries(tools)){
   const c=scene('sandbox'),water=k==='fishery'||k==='urchin',i=water?shore:meadow;
   if(k==='sheep'){
     assert.match(A.preview(c,k,i).message,/Carding Shed/);place(c,'carder',[49,115]);
   }
   if(water||size!==2)assert.equal(A.preview(c,k,bare).total,0);
   const p=A.preview(c,k,i),before=c.money;
   assert.equal(p.total,M.levels[1][k].cost,k);
   assert.equal(p.objects[0].cells.length,size*size,k);
   c.preview=p;
   const ui=CV.state('sandbox',c);ui.tab=1;
   drawCity(c,ui);
   c.money=p.total-1;assert(!A.commit(c,p));c.money=before;
   assert(A.commit(c,p),k);assert(!A.commit(c,p));
   assert.equal(V.demand(find(c,k)),M.levels[1][k].staff);
   assert.equal(before-c.money,p.total);
   assert.equal(A.preview(c,k,i).total,0);
   drawCity(c,ui);
   assert(A.clear(c,i));assert(!find(c,k));A.undo(c);assert(find(c,k));A.undo(c);
   assert.equal(c.money,before);assert(!c.occupied.has(i));
 }
 for(const [x,y,d] of [[29,110,0],[185,117,1],[30,104,2],[185,73,3]]){
   for(const k of ['fishery','urchin']){
     const c=scene('sandbox'),i=I(x,y),plan=A.preview(c,k,i);
     assert.equal(plan.objects[0].orientation,d);
     assert(A.commit(c,plan));assert(CROPART.rects['G'+((k==='fishery'?544:548)+d)]);
     assert.equal(find(c,k).cells.filter(t=>map.flags[t]&4).length,2);
     c.cam=[x-y+118,x+y-20];drawCity(c,CV.state('sandbox',c));
   }
 }
 const invalid=scene('sandbox');
 assert(!A.preview(invalid,'fishery',I(191,118)).total);
 for(const [x,y] of [[181,87],[182,90]]){
   const c=scene('sandbox');place(c,'urchin',[x,y]);assert(find(c,'urchin').launch);
 }
 const row=scene('sandbox');
 const line=A.preview(row,'wheat',I(53,116),I(42,114),true);
 assert.equal(line.total,144);assert(A.commit(row,line));assert.equal(row.occupied.size,36);
 assert(find(row,'wheat').cells.some(i=>!(map.flags[i]&2048)));
 A.undo(row);assert.equal(row.occupied.size,0);
 place(row,'carder',[49,115]);place(row,'sheep',[44,112],[55,114]);
 assert.equal(row.farms.sheep.length,8);assert.equal(A.preview(row,'sheep',I(54,115)).total,0);
 assert(A.clear(row,I(49,115)));assert.equal(row.farms.sheep.length,0);
 A.undo(row);assert.equal(find(row,'carder').herd.length,8);
 console.log('PASS 11 husbandry tools, meadow edges, reverse drag, sheep limits, four coast orientations, costs and undo');

 const crops=scene('farms'),granary=find(crops,'granary');
 assert.equal(S.status(crops).date,'Mar 800 BC');step(crops,239);
 assert.equal(granary.stock,0);assert.equal(find(crops,'carrot').stock,0);
 step(crops,1);assert.equal(S.status(crops).date,'Apr 800 BC');
 assert.equal(find(crops,'carrot').stock,800);assert.equal(find(crops,'onion').growth,0);
 next(crops,()=>active(crops,'carrots').length===1);
 assert.equal(active(crops,'carrots')[0].cargo,800);
 step(crops,400);
 for(const key of ['carrots','onions'])assert.equal(P.units(granary,key),800);
 assert.equal(P.units(granary,'cheese'),0);assert.equal(P.available(crops,'wheat'),0);
 step(crops,2400);assert.match(S.status(crops).date,/Jul/);assert.equal(P.available(crops,'wheat'),16);
 assert.equal(granary.stock,3200);
 const fresh=scene('sandbox');
 place(fresh,'wheat',[42,114]);step(fresh,50);assert.equal(find(fresh,'wheat').growth,0);
 place(fresh,'house',[60,115]);const h=find(fresh,'house');h.residents=8;S.sync(fresh);
 const field=find(fresh,'wheat');assert.equal(field.staff,3);step(fresh,50);assert.equal(field.growth,3);
 fresh.settlement.calendar=5*800-fresh.settlement.tick-50;field.growth=717;
 step(fresh,50);assert.equal(field.stock,300);assert.equal(field.growth,0);
 const reroute=scene('farms'),store=find(reroute,'granary');
 next(reroute,()=>active(reroute,'carrots').length);
 store.accept={carrots:false};step(reroute,250);
 assert.equal(P.units(store,'carrots'),0);assert.equal(find(reroute,'carrot').stock,800);
 store.accept.carrots=true;next(reroute,()=>active(reroute,'carrots').length);
 assert(A.clear(reroute,store.origin));assert.equal(find(reroute,'carrot').stock,800);
 A.undo(reroute);step(reroute,300);assert.equal(P.units(store,'carrots'),800);
 assert.equal(find(reroute,'carrot').stock,0);
 console.log('PASS seasonal harvests, partial labor and yield, multi-load carts, rejected delivery and cancellation');

 const fruit=scene('orchards'),lodge=find(fruit,'grower');
 step(fruit,240);assert.equal(S.status(fruit).date,'Oct 800 BC');
 assert(find(fruit,'vine').fruit);assert(!find(fruit,'olive').fruit);
 let max=0;
 for(let n=0;n<240;n++){
   step(fruit,10);max=Math.max(max,times(fruit,'pick').length);
   assert(new Set(fruit.farms.jobs.filter(j=>!j.returning).map(j=>j.target)).size===fruit.farms.jobs.filter(j=>!j.returning).length);
 }
 assert.equal(max,4);assert(P.available(fruit,'grapes')>0);
 assert.equal(S.status(fruit).date,'Jan 799 BC');assert(find(fruit,'olive').fruit);
 assert(!fruit.farms.trees.some(o=>o.kind==='vine'&&o.fruit));
 step(fruit,1700);assert(P.available(fruit,'olives')>0);step(fruit,12500);
 assert(Object.values(lodge.bins).every(n=>n>=0&&n<=500));
 const ignored=scene('orchards');A.clear(ignored,find(ignored,'grower').origin);step(ignored,2800);
 assert(!ignored.farms.trees.some(o=>o.kind==='vine'&&o.fruit));
 const pruned=scene('orchards');
 for(const tree of pruned.farms.trees)Object.assign(tree,{growth:0,care:0});
 pruned.settlement.calendar=2*800;
 step(pruned,740);
 assert(pruned.farms.trees.filter(t=>t.growth>0).length===4);
 console.log('PASS pruning rounds, four simultaneous pickers, grapes in October, olives in January, spoilage and storage limits');

 const wool=scene('flocks');
 next(wool,()=>times(wool,'shear').some(j=>j.work));
 const sheep=times(wool,'shear').find(j=>j.work).target;
 assert.equal(sheep.wool,100);step(wool,20);assert.equal(sheep.wool,0);
 step(wool,800);assert.equal(sheep.wool,9);
 step(wool,2000);assert.equal(P.available(wool,'fleece'),8);
 step(wool,8200);assert.equal(P.available(wool,'fleece'),16);
 const fish=scene('fishing'),dock=find(fish,'fishery');
 assert(dock.boat<200);assert(!times(fish,'fish').length);
 next(fish,()=>times(fish,'fish').length);
 assert.equal(dock.boat,200);
 for(const j of fish.farms.jobs)for(const i of j.route)assert(j.task==='dive'?map.flags[i]===4:map.flags[i]&4);
 next(fish,()=>times(fish,'fish').some(j=>j.work));
 step(fish,407);assert(!times(fish,'fish')[0].returning);step(fish,1);
 assert(times(fish,'fish')[0].returning);
 next(fish,()=>dock.unloadUntil>fish.settlement.tick);assert.equal(dock.stock,0);
 step(fish,700);assert(P.available(fish,'urchin')&&P.available(fish,'fish'));
 const hunt=scene('hunting');
 next(hunt,()=>times(hunt,'hunt').some(j=>j.work));
 const target=times(hunt,'hunt').find(j=>j.work).target;
 next(hunt,()=>!!target.respawn);next(hunt,()=>P.available(hunt,'meat'));
 next(hunt,()=>!target.respawn,2000);
 assert(FARMWALK.roles.hunterLoaded!=null&&FARMWALK.roles.sheepEmpty!=null);
 console.log('PASS shearing and wool regrowth, boat construction, shallow diving, fishing, hunting, herd renewal and food delivery');
 const actions=new Set();
 for(const id of districts){
   const c=scene(id),ui=CV.state(id,c);
   assert(ui.paused&&ui.farms&&ui.tab===1);
   for(let i=0;i<1300;i++){
     step(c,1);
     F.travelers(c,(role,point,frame)=>{
       assert(FARMWALK.roles[role]!=null,role);
       assert(point&&Number.isInteger(frame)&&frame>=0,role);
       if(actions.has(role))return;
       actions.add(role);drawCity(c,ui);
     });
   }
   const key=id==='orchards'||id==='flocks'?'store':'granary',s=find(c,key);
   Advisors.show(ui,'storage',s);drawCity(c,ui);
   for(const k of P.types[key]){
     assert(ui.controls.some(b=>b.key==='accept:'+k));
     const before=P.order(s,k);
     for(let step=1;step<=4;step++){
       Advisors.act(c,ui,'accept:'+k);
       assert.equal(P.order(s,k),(before+step)%4);
       assert.equal(P.accepts(s,k),P.order(s,k)<2);
     }
   }
   Advisors.show(ui,'distribution');drawCity(c,ui);
   for(const k of Object.keys(M.items))assert(ui.controls.some(b=>b.key==='hold:'+k));
 }
 for(const r of ['boarAttack','hunterWork','hunterLoaded','shepherdWork','shepherdLoaded','boatFish','urchinWork','growerPick','growerLoaded'])
   assert(actions.has(r),r);
 const food=scene('farms'),bin=find(food,'granary');
 place(food,'agora',[54,115]);place(food,'food',[56,115]);
 for(const h of food.settlement.houses)h.food=0;
 P.toggle(food,'onions');P.toggle(food,'carrots');
 step(food,700);assert.equal(bin.stock,1600);assert(!find(food,'food').stock);
 P.toggle(food,'carrots');step(food,850);
 assert(P.units(bin,'carrots')<800);
 assert.equal(P.units(bin,'onions'),800);
 assert(food.settlement.houses.some(h=>h.lastMeal>0));
 const market=scene('flocks');
 place(market,'agora',[54,118]);place(market,'fleece',[56,118]);
 for(const h of market.settlement.houses)Object.assign(h,{level:3,waterUntil:2000,philosopherUntil:2000});
 S.sync(market);step(market,1100);assert(market.settlement.houses.some(h=>h.fleece>0));
 const exports=scene('farms'),post=A.preview(exports,'post',I(54,118));
 exports.settlement.calendar=5*800;
 post.objects[0].partner=Trade.options(exports)[0].id;
 assert(A.commit(exports,post));const office=Trade.sites(exports)[0];
 Trade.change(exports,office,'toggle:wheat');
 const wheat=find(exports,'wheat');F.deposit(wheat,'wheat',800);
 assert.equal(F.delivery(exports,wheat).target,office);
 P.toggle(exports,'wheat');assert.equal(F.delivery(exports,wheat).target,find(exports,'granary'));
 console.log('PASS directed figures, boar charge, storage orders, trade priority, stockpiling and local food and fleece to homes');

 const {nodes,location,document:doc,window:w}=page('city.html','#sandbox');
 const canvas=nodes.city,label=()=>canvas['aria-label'];
 await wait(()=>canvas.onpointerdown||nodes.reason.textContent,'Husbandry');
 assert(!nodes.reason.textContent,nodes.reason.textContent);
 const start=hash=>{location.hash='#'+hash;w.hashchange();w.advance(0)};
 const key=key=>doc.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x/2,clientY:25+y/2,pointerId:1,button:0,preventDefault(){}});
 const tap=p=>{canvas.onpointerdown(p);canvas.onpointerup(p)};
 const point=(i,cam)=>{const [x,y]=A.project(i,cam);return pos(x,y+30)};
 const blank=scene('sandbox'),ui=CV.state('sandbox',blank);
 function click(k,menu=null){
   const b=CV.items({...ui,tab:1,menu}).find(o=>o.key===k);
   assert(b,k);tap(pos(b.x+b.w/2,b.y+b.h/2));
 }
 for(const k of Object.keys(tools)){
   start('sandbox/'+k);assert(label().includes('Paused. '+M.names[k]+'.'),label());
   const water=k==='fishery'||k==='urchin',cam=water?[185,282]:k==='hunter'?[72,146]:blank.cam;
   let cash=100000;
   if(k==='sheep'){
     click('herds');click('pick:carder','herds');tap(point(I(49,115),cam));cash-=blank.prices.carder;
   }
   const group=['farms','herds','orchards','wild'].find(v=>CV.groups[v].includes(k));
   click(group);click('pick:'+k,group);assert(label().includes('Paused. '+M.names[k]+'.'),k);
   tap(point(water?shore:meadow,cam));assert(label().includes((cash-blank.prices[k])+' drachmas'),label());
   key('z');assert(label().includes(cash+' drachmas'));
 }
 start('sandbox');key('2');click('wild');click('pick:fishery','wild');click('findShore');
 tap(point(shore,[185,282]));assert(label().includes('99950 drachmas'));
 for(const id of districts){
   click('file');click('act:'+id,'file');assert.equal(location.hash,'#'+id);
   w.hashchange();w.advance(0);assert.match(label(),/Paused. Husbandry/);
   key('g');assert.match(label(),/Carding Shed/);key('Escape');
   key('p');w.advance(1200);assert(!label().includes('Paused'));
   key('d');assert.match(label(),/Carrots.*Onions.*Grapes.*Olives/);key('Escape');
 }
 start('farms');tap(point(I(43,115),scene('farms').cam));assert.match(label(),/Wheat Farm.*July/);
 console.log('PASS all inventory links and Husbandry menus through scaled pointer events, navigation, inspection and keyboard controls');
}
run().catch(e=>{console.error(e);process.exitCode=1});
