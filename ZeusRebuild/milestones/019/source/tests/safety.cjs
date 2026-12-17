'use strict';
const assert=require('node:assert/strict');
const {load,loadImage}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,place,Athens:A,Settlement:S,Services:V,CityView:CV,draw,drawCity,Safety:F,
   SAFETY:models,SAFETYART:art,LEVELS}=await load();
 const site=(c,k)=>c.safety.sites.find(o=>o.kind===k);
 const job=(c,k)=>c.settlement.services?.jobs.find(o=>o.kind===k);
 const ticks=(c,n)=>S.advance(c,n/40);
 for(const [level,table] of models.levels.entries()){
   const c=scene('athens');c.level=level;c.prices=LEVELS[level];
   for(const [k,size,y] of [['infirmary',4,113],['watch',2,115]]){
     const m=table.buildings[k],initial=c.money,i=A.cell(59,y);
     const plan=A.preview(c,k,i);
     assert.equal(plan.total,m.cost);
     assert.equal(plan.objects[0].cells.length,size*size);
     c.money=m.cost-1;assert(!A.commit(c,plan));assert(!A.preview(c,k,i).total);c.money=initial;
     assert(A.commit(c,plan));assert.equal(c.money,initial-m.cost);
     assert.equal(V.demand(site(c,k)),m.staff);assert.equal(site(c,k).staff,0);
     assert(!A.commit(c,plan));assert(!A.preview(c,k,A.cell(60,y+1)).total);
     assert(!A.preview(c,k,A.cell(56,116)).total);
     A.undo(c);assert.equal(c.money,initial);assert(!site(c,k));
   }
 }
 const sheet=await loadImage(art.src);
 for(const [k,n] of Object.entries(art.roles))for(let dir=0;dir<8;dir++){
   assert(art.contacts[k][dir].every(Number.isFinite));
   for(let p=0;p<art.cycles[n];p++){
     const [u,v,w,h,x,y]=art.rects[[n,dir,p].join(':')];
     assert(u>=0&&v>=0&&u+w<=sheet.width&&v+h<=sheet.height&&Number.isFinite(x+y));
   }
 }
 console.log('PASS five difficulties, native prices, footprints, employment, undo and every safety pose');
 const c=scene('sandbox');
 for(let x=50;x<76;x+=2)place(c,'house',[x,115]);
 for(const h of c.settlement.houses)h.residents=8;
 place(c,'infirmary',[56,118]);place(c,'watch',[61,118]);place(c,'maintenance',[64,118]);
 S.sync(c);
 assert.equal(site(c,'watch').staff,6);assert.equal(site(c,'infirmary').staff,11);
 ticks(c,49);assert(!job(c,'watchman'));ticks(c,1);assert(job(c,'watchman'));
 ticks(c,149);assert(!job(c,'healer'));ticks(c,1);assert(job(c,'healer'));
 assert(job(c,'healer').route.every(i=>A.road(c,i)));
 ticks(c,1200);assert.equal(F.count(c).coverage,100);assert.equal(F.count(c).guarded,13);
 const h=c.settlement.houses[0];
 h.crime=100;h.healer=0;h.fire=h.damage=500;
 const testVisit=(role,kind,x)=>F.visit(c,{kind:role,owner:site(c,kind)},A.cell(x,117));
 testVisit('healer','infirmary',54);assert.equal(h.healer,0);
 testVisit('healer','infirmary',53);assert.equal(h.healer,96);
 testVisit('maintenance','maintenance',53);assert.equal(h.fire,400);assert.equal(h.damage,400);
 testVisit('watchman','watch',53);assert.equal(h.crime,0);
 assert(A.clear(c,site(c,'infirmary').origin));assert(!job(c,'healer'));
 ticks(c,4750);assert.equal(h.healer,1);ticks(c,50);assert.equal(h.healer,0);
 A.undo(c);assert(site(c,'infirmary'));ticks(c,1350);assert(h.healer>0);
 const b=scene('sandbox');
 place(b,'house',[62,115],[74,115]);
 for(const h of b.settlement.houses)h.residents=8;
 place(b,'infirmary',[52,118]);place(b,'watch',[52,115]);
 assert(A.block(b,A.cell(59,117)));
 S.advance(b,28);assert(!F.count(b).visited&&!F.count(b).guarded);
 A.undo(b);S.advance(b,22);assert(F.count(b).visited&&F.count(b).guarded);
 const remote=scene('sandbox');place(remote,'infirmary',[53,107]);
 assert.equal(site(remote,'infirmary').access,null);assert.equal(site(remote,'infirmary').staff,0);
 console.log('PASS patrol delays, road access, roadblocks, five-by-five visits, stacked reductions and six-month healer coverage');
 const collapse=scene('sandbox');place(collapse,'watch',[60,118]);
 const post=site(collapse,'watch');
 ticks(collapse,4950);assert.equal(post.damage,990);assert.equal(F.count(collapse).risks,1);
 ticks(collapse,50);assert(!site(collapse,'watch'));assert.equal(collapse.safety.collapsed,1);
 assert.equal(collapse.orders.at(-1).items.length,4);assert(!A.canUndo(collapse));draw(collapse);
 const fire=scene('fire');assert.equal(fire.safety.fires.size,1);draw(fire);
 assert(job(fire,'maintenance').emergency);
 ticks(fire,85);assert(job(fire,'maintenance').spraying);draw(fire);
 ticks(fire,60);assert.equal(fire.safety.extinguished,1);assert.equal(fire.safety.fires.size,0);
 const lost=scene('fire');assert(A.clear(lost,site(lost,'maintenance').origin));
 ticks(lost,800);assert(lost.safety.burned>0);assert(lost.orders.some(g=>g.items.some(o=>o.kind==='rubble')));
 const risk=scene('sandbox');
 place(risk,'house',[54,115]);risk.settlement.houses[0].residents=8;S.sync(risk);
 S.advance(risk,400);
 assert.equal(risk.safety.burned,1);assert.equal(risk.settlement.houses.length,0);
 console.log('PASS unmaintained structural failure, natural fire, staffed response, lost responder and permanent rubble');
 const sick=scene('plague'),home=sick.settlement.houses[4];
 assert.equal(F.count(sick).isolated,2);assert.equal(sick.safety.lost,10);
 assert.equal(home.residents,11);assert.equal(S.status(sick).spaces,0);
 const remaining=home.quarantine-sick.settlement.tick;
 ticks(sick,remaining-1);assert(!sick.settlement.parties.some(p=>p.home===home));
 assert(home.healer>0);assert.equal(home.residents,11);
 ticks(sick,51);assert.equal(F.count(sick).isolated,0);
 assert(sick.settlement.parties.some(p=>p.home===home));
 S.advance(sick,138);assert.equal(home.residents,16);
 // Advance the health scheduler independently of housing evolution and
 // the food economy to isolate the population and illness rules.
 const town=scene('sandbox');
 place(town,'house',[44,115],[92,115]);place(town,'house',[44,118],[92,118]);
 for(const h of town.settlement.houses)Object.assign(h,{residents:16,level:2,healer:0,food:0});
 assert.equal(F.count(town).people,800);
 town.settlement.tick=750;F.tick(town);
 assert.equal(town.safety.target,10);assert.equal(town.safety.health,79);
 town.safety.health=0;town.safety.target=0;
 for(let i=0;i<180&&!town.safety.plagues.length;i++){town.settlement.tick+=50;F.tick(town)}
 assert.equal(town.safety.plagues.length,1);assert.equal(F.count(town).isolated,10);
 assert.equal(town.safety.lost,50);
 assert(town.safety.unlocked);
 assert(!scene('safety').safety.unlocked);
 const street=scene('unrest');ticks(street,250);
 assert(street.safety.arrests>0);assert(street.settlement.houses.some(h=>h.crime<85));
 assert.equal(street.safety.lost,0);
 console.log('PASS hygiene targets, outbreak severity, quarantine, continued visits, immigration restart and watchman interception');

 const state=c=>[c.settlement.tick,c.safety.health,c.safety.seed,c.safety.events,
    c.safety.sites.map(o=>[o.kind,o.fire,o.damage,o.healer,o.crime]),F.count(c)];
 const a=scene('unrest'),d=scene('unrest');S.advance(a,61);
 for(let i=0;i<244;i++)S.advance(d,.25);
 assert.deepEqual(state(a),state(d));
 const sample=scene('safety'),ui=CV.state('safety',sample);
 const sheets=new Set();
 for(const overlay of [null,'hygiene','maintenance','unrest']){
   sample.overlay=overlay;
   const pixels=drawCity(sample,ui).getContext('2d').getImageData(0,30,838,738).data;
   sheets.add(require('node:crypto').createHash('sha256').update(pixels).digest('hex'));
 }
 assert.equal(sheets.size,4);
 console.log('PASS frame-independent risks and three distinct safety overlays');
 const {nodes,window:w,document:doc,location}=page('city.html','#safety');
 const canvas=nodes.city,label=()=>canvas['aria-label'];
 await wait(()=>canvas.onpointerdown||nodes.reason.textContent,'Hygiene and Safety exercise');
 assert(!nodes.reason.textContent,nodes.reason.textContent);
 const key=key=>doc.onkeydown({key,preventDefault(){}});
 const tap=(x,y)=>{
   const p={clientX:10+x/2,clientY:25+y/2,pointerId:1,button:0,preventDefault(){}};
   canvas.onpointerdown(p);canvas.onpointerup(p);
 };
 const inspect=(x,y)=>{const [cx,cy]=A.project(A.cell(x,y),sample.cam);tap(cx,cy+30)};
 assert.match(label(),/208 people.*Paused.*Hygiene/);
 inspect(59,119);assert.match(label(),/Infirmary.*11 of 11 workers/);
 tap(415,518);assert.match(label(),/Hygiene and Safety.*healer.*ate well/);
 tap(186,575);assert.match(label(),/See hygiene/);
 tap(936,100);assert.match(label(),/See hazards/);
 tap(936,117);assert.match(label(),/See unrest/);
 key('Escape');inspect(54,118);assert.match(label(),/Watchpost.*6 of 6 workers/);
 key('Escape');tap(1005,289);assert.match(label(),/Hygiene and Safety/);
 key('Escape');key('g');assert.match(label(),/quarantine/);key('Escape');
 for(const [id,event] of [['plague','Plague!'],['unrest','Mugger'],['fire','Fire at']]){
   location.hash='#'+id;w.hashchange();assert(label().includes(event),label());
 }
 tap(926,139);tap(419,398);assert.match(label(),/Burning Building/);key('Escape');
 w.advance(0);w.advance(2000);assert.match(label(),/Paused.*Fire at/);
 key('p');w.advance(4000);assert.match(label(),/Fire extinguished/);
 console.log('PASS scaled building inspections, report, overlay controls, practice scenes, pause and live fire response');
}
run().catch(e=>{console.error(e);process.exitCode=1});
