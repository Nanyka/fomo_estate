'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,Athens:A,place,Settlement:S,Services:V,CityView:CV,drawCity,Advisors:X,
   Industry:F,INDUSTRY:M,INDUSTRYWALK:W,INDUSTRYART:art,Supplies:P,Husbandry:H,GUILDART:plan}=await load();
 const I=A.cell,step=(c,n)=>S.advance(c,n/40),find=(c,k)=>c.settlement.services?.sites.find(o=>o.kind===k);
 const jobs=c=>c.settlement.services.jobs;
 const until=(c,ok,n=800)=>{while(n-->0&&!ok())step(c,1);assert(ok(),'timed out at '+c.settlement.tick)};
 const tools=Object.keys(M.names),blank=scene('sandbox'),athens=scene('athens');
 assert.equal(tools.length,9);assert.equal(M.levels.length,5);
 assert.equal(athens.industry,undefined);
 assert(!CV.items({...CV.state('athens',athens),tab:2}).some(o=>['guild','raw','workshops','labor'].includes(o.key)));
 for(const k of tools){
   const c=scene('sandbox'),tile=I(51,115),price=M.levels[1][k].cost,p=A.preview(c,k,tile);
   assert.equal(athens.prices[k],undefined);assert.equal(p.total,price);
   assert.equal(p.objects[0].cells.length,4);assert(art.rects[art.frames[k]]);
   c.preview=p;const ui=CV.state('sandbox',c);ui.tab=2;drawCity(c,ui);
   c.money=price-1;assert(!A.commit(c,p));c.money=100000;
   assert(A.commit(c,p));assert(!A.commit(c,p));assert.equal(c.money,100000-price);
   const o=find(c,k);assert.equal(V.demand(o),M.levels[1][k].staff);
   assert.equal(o.staff,0);assert(F.warnings(c,o).includes(965));assert.equal(F.info(c,o)[0],M.names[k]);
   c.overlay='industry';drawCity(c,ui);
   assert(A.clear(c,tile));assert.equal(c.industry.sites.length,0);A.undo(c);assert.equal(find(c,k),o);
   A.undo(c);assert.equal(c.money,100000);assert(!c.occupied.has(tile));
 }
 for(const i of [I(83,108),I(94,107),I(50,122)]){
   assert(F.inspect(blank,i));
   for(const k of ['mint','house','road','park','grower'])assert.equal(A.preview(blank,k,i).total,0,k);
 }
 console.log('PASS nine Industry tools, prices, staffing, 2 by 2 sites, resource protection, removals and campaign gates');

 const fresh=scene('sandbox');
 for(const [k,x,y] of [['press',48,115],['winery',52,115],['store',48,118],['maintenance',54,115]])
   place(fresh,k,[x,y]);
 for(let x=58;x<88;x+=2)place(fresh,'house',[x,115]);
 S.advance(fresh,140);
 for(const k of ['press','winery']){
   const o=find(fresh,k);assert.equal(o.staff,V.demand(o));assert.equal(o.work,0);
   o.input=100;
 }
 // Start immediately after a production update. A 32-day batch takes 2 months.
 fresh.settlement.calendar=8000-fresh.settlement.tick;
 step(fresh,1599);
 for(const k of ['press','winery'])assert.equal(find(fresh,k).work,310);
 step(fresh,1);
 for(const k of ['press','winery']){
   const o=find(fresh,k);assert.equal(o.made,100);assert.equal(o.input,0);
 }
 const chain=scene('industry'),destinations=new Set();
 for(let n=0;n<340;n++){
   step(chain,10);
   for(const j of jobs(chain))if(j.product)destinations.add(j.owner.kind+'-'+j.product+'-'+j.target.kind);
 }
 for(const r of ['store-grapes-winery','store-olives-press','grower-grapes-winery','grower-olives-press','winery-wine-store','press-oil-store'])
   assert(destinations.has(r),r);
 for(const k of ['wine','oil'])assert(P.available(chain,k)>=2,k);
 const interrupted=scene('industry'),press=find(interrupted,'press'),store=find(interrupted,'store');
 until(interrupted,()=>jobs(interrupted).some(j=>j.product==='oil'&&j.cargo));
 assert.equal(press.stock,0);assert(A.clear(interrupted,store.origin));assert.equal(press.stock,100);
 A.undo(interrupted);store.accept={oil:false};step(interrupted,240);
 assert.equal(press.stock,100);assert.equal(P.units(store,'oil'),0);
 store.accept.oil=true;step(interrupted,240);assert.equal(P.units(store,'oil'),100);assert.equal(press.stock,0);
 const reserved=scene('industry'),grower=find(reserved,'grower');
 H.deposit(grower,'olives',100);
 P.toggle(reserved,'olives');assert.equal(H.delivery(reserved,grower).target.kind,'store');
 P.toggle(reserved,'olives');assert.equal(H.delivery(reserved,grower).target.kind,'press');
 console.log('PASS player-built workshops, two-month batches, local fruit deliveries, stockpiles, interrupted and rejected orders');

 const figures=new Set();
 function track(c,n){
   for(let i=0;i<n;++i){
     step(c,1);
     if(i%4)continue;
     F.travelers(c,(role,p,frame,ref)=>{
       assert(Object.hasOwn(W.roles,role),role);assert(p.t>=0&&p.t<=1);assert(frame>=0);
       if(!figures.has(role))assert(F.speaker(c,{ref,role})[0]);
       figures.add(role);
     });
   }
 }
 const mines=scene('mining'),cash=mines.money;
 assert.equal(mines.industry.jobs.length,6);
 assert.equal(new Set(mines.industry.jobs.map(j=>j.target)).size,6);
 track(mines,40*120);
 assert.equal(mines.industry.minted,mines.money-cash);assert(mines.industry.minted>=100);
 assert.equal(mines.industry.minted%100,0);assert(P.available(mines,'bronze')>0);
 const closed=scene('mining');
 F.tune(closed,'industry','mint');step(closed,2);
 assert(closed.industry.jobs.some(j=>j.owner.kind==='mint'&&j.recalled));
 step(closed,500);assert(!closed.industry.jobs.some(j=>j.owner.kind==='mint'));
 assert.equal(find(closed,'mint').input,0);F.tune(closed,'industry','mint');
 step(closed,220);assert(closed.industry.jobs.some(j=>j.owner.kind==='mint'));
 const refused=scene('mining'),warehouse=find(refused,'store'),foundry=find(refused,'foundry');
 warehouse.accept={bronze:false};S.advance(refused,145);
 assert.equal(foundry.stock,500);warehouse.accept.bronze=true;
 until(refused,()=>jobs(refused).some(j=>j.product==='bronze'&&j.cargo));warehouse.accept.bronze=false;
 S.advance(refused,22);assert.equal(foundry.stock,500);assert.equal(warehouse.stock,0);
 const raw=scene('materials');track(raw,40*15);
 const stump=[...raw.industry.felled][0];assert.match(F.inspect(raw,stump)[1],/Regrowth/);
 track(raw,40*55);
 for(const k of ['wood','marble'])assert(P.available(raw,k)>0);
 F.tune(raw,'industry','timber');step(raw,3200);assert(!raw.industry.felled.has(stump));
 const forge=scene('workshops'),studio=find(forge,'studio');
 track(forge,40*20);
 assert.equal(studio.made,400);assert.equal(P.available(forge,'sculpture'),1);assert.equal(P.available(forge,'armor'),1);
 assert(P.bays(find(forge,'store')).includes('G873'));
 assert(P.withdraw(forge,'sculpture',1));assert.equal(P.available(forge,'sculpture'),0);
 assert(!P.withdraw(forge,'sculpture',1));
 until(forge,()=>jobs(forge).some(j=>j.owner.kind==='foundry'&&j.target.kind==='studio'),800);
 const held=scene('workshops'),sculptor=find(held,'studio');
 sculptor.input=300;P.toggle(held,'bronze');step(held,1700);assert.equal(sculptor.made,0);
 P.toggle(held,'bronze');step(held,950);assert.equal(sculptor.made,400);
 console.log('PASS miners, treasury, rejected bronze capacity, regrowth, marble, armor and full-bay sculpture shipments');

 const temple=scene('artisans'),d=temple.industry,site=d.site;
 assert.equal(plan.width*plan.height,72);assert.equal(site.cells.length,72);
 assert.equal(A.preview(temple,'road',site.origin).total,0);assert(d.shipment);
 const first=find(temple,'store');
 P.toggle(temple,'marble');track(temple,400);assert.equal(site.index,0);assert.equal(first.stock,3200);
 P.toggle(temple,'marble');track(temple,40*65);
 assert(!d.jobs.length);assert(site.complete);assert.equal(site.index,8);assert.equal(first.stock,0);
 assert.match(F.inspect(temple,site.origin).join(' '),/Construction complete/);
 const lights=[];F.scenery(temple,(id,i)=>{if(plan.fire.includes(id))lights.push(i)});
 assert.equal(lights.length,4);drawCity(temple,CV.state('artisans',temple));
 const short=scene('artisans');
 P.add(find(short,'store'),'wood',-500);step(short,1600);
 assert.equal(short.industry.site.index,1);assert.equal(P.available(short,'wood'),3);
 for(const r of ['artisan','artisanWork','artisanHammer','oxLeader','ox','marbleCart','rawMarbleCart','woodCart',
   'emptyOxCart','sculptureCart','stonecutterWork','woodcutterWork','woodcutterLoaded','silverMinerUnload','copperMinerLoaded'])
   assert(figures.has(r),r);
 const labor=scene('workshops'),panel=CV.state('workshops',labor);
 for(const h of labor.settlement.houses)h.residents=4;
 V.staff(labor);X.show(panel,'labor');drawCity(labor,panel);
 assert.equal(panel.controls.length,16);
 X.act(labor,panel,'priority:0');assert.equal(find(labor,'foundry').staff,15);
 assert.equal(F.report(labor).rows[0].priority,'High');assert.equal(F.report(labor).employed,20);
 X.act(labor,panel,'industry:foundry');assert.equal(find(labor,'foundry').staff,0);
 assert.match(X.describe(labor,panel),/Foundry shut down/);X.act(labor,panel,'industry:foundry');
 assert.equal(find(labor,'foundry').staff,15);
 for(const [page,count] of [['distribution',17],['storage',11]]){
   X.show(panel,page,find(labor,'store'));drawCity(labor,panel);
   assert.equal(panel.controls.filter(b=>/^(hold|accept):/.test(b.key)).length,count);
   for(const b of panel.controls)assert(b.y>=30&&b.y+b.h<=768,b.key);
 }
 console.log('PASS Hermes plan, staged material deliveries, artisan work, ox teams, operating orders, labor priorities and supply panels');

 const {nodes,location,document:doc,window:w}=page('city.html','#sandbox');
 const canvas=nodes.city,label=()=>canvas['aria-label'];
 await wait(()=>canvas.onpointerdown||nodes.reason.textContent,'Industry');
 assert(!nodes.reason.textContent,nodes.reason.textContent);
 const start=hash=>{location.hash='#'+hash;w.hashchange();w.advance(0)};
 const key=key=>doc.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x/2,clientY:25+y/2,pointerId:1,button:0,preventDefault(){}});
 const tap=p=>{canvas.onpointerdown(p);canvas.onpointerup(p)};
 const point=(i,cam)=>{const [x,y]=A.project(i,cam);return pos(x,y+30)};
 const ui=CV.state('sandbox',blank);
 function click(k,menu=null,tab=2){
   const b=CV.items({...ui,tab,menu}).find(o=>o.key===k);
   assert(b,k);tap(pos(b.x+b.w/2,b.y+b.h/2));
 }
 for(const k of tools){
   start('sandbox/'+k);assert(label().includes('Paused. '+M.names[k]+'.'),label());
   const group=['raw','workshops'].find(v=>CV.groups[v].includes(k));
   if(group){click(group);click('pick:'+k,group)}else click(k);
   const target=M.raw[k]?(['mint','foundry'].includes(k)?'mining':'materials'):
     ['press','winery'].includes(k)?'industry':k==='guild'?'sandbox':'workshops';
   const cam=scene(target).cam,x={mining:90,materials:52,industry:49,workshops:95,sandbox:61}[target];
   tap(point(I(x,115),cam));assert(label().includes(100000-blank.prices[k]+' drachmas'),label());
   key('z');assert(label().includes('100000 drachmas'));
 }
 start('sandbox');key('3');click('raw');click('pick:mint','raw');click('findMines');
 tap(point(I(85,115),scene('mining').cam));assert.match(label(),/99840 drachmas/);
 key('Escape');tap(point(I(83,108),scene('mining').cam));assert.match(label(),/Silver ore/);key('Escape');
 for(const id of F.districts){
   click('file');click('act:'+id,'file');assert.equal(location.hash,'#'+id);
   w.hashchange();w.advance(0);assert.match(label(),/Paused. Industry/);
   key('g');assert.match(label(),/Workforce/);key('Escape');
   click('see0');click('see0');key('p');w.advance(1300);assert(!label().includes('Paused'));
   key('d');assert.match(label(),/Wood.*Bronze.*Armor.*Sculpture.*Olive oil/);key('Escape');
 }
 start('industry');tap(point(I(53,118),chain.cam));assert.match(label(),/Olive Press.*Olives/);key('Escape');
 click('labor');tap(pos(630,560));assert.match(label(),/Olive Press shut down/);
 tap(pos(630,215));assert.match(label(),/Workshops [0-9]+ of [0-9]+ High/);
 console.log('PASS Industry menu, nine inventory links, five practice districts, inspection and scaled Workforce controls');
}
run().catch(e=>{console.error(e);process.exitCode=1});
