'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

// The Build 016 tools need meadow or shoreline fixtures in tests/husbandry.cjs.
const husbandry=['wheat','onion','carrot','vine','olive','grower','sheep','carder','fishery','urchin','hunter'];
const industry=['mint','masonry','foundry','timber','winery','press','studio','guild','armory'];
// Industry links focus on different resources. Check their placements in tests/industry.cjs.
// Shore, partner and market prerequisites are exercised in tests/distribution.cjs.
const distribution=['pier','great','oil','arms','horse','ranch'];
// Housing, athletics and the Palace requirement for taxation are exercised in tests/residential.cjs.
const decorative=['gazebo','maze','pond','avenue','boulevard','bench','ionic','corinthian','monument'];
const residential=['elite','gym','stadium','tax'];
// One valid site for each of the earlier tools, all visible in the starting viewport.
// The existing road runs across y=117. The Agora faces it from the north.
const sizes={house:4,road:1,block:1,dairy:4,goat:1,granary:16,store:9,
 agora:12,food:4,fleece:4,wine:4,post:16,maintenance:4,infirmary:16,watch:4,fountain:4,palace:54,
 college:9,podium:4,drama:9,theater:25,hall:16,wall:1,gate:10,park:1,column:1,flowers:4};

async function run(){
 const {scene,Athens:A,Trade,Settlement:S,CityView:V,place,STORY,SHRINEART}=await load();
 const city=scene('sandbox'),ui=V.state('sandbox',city);
 assert(ui.paused&&ui.fleece&&!city.episode&&!city.chronicle&&!city.beast);
 assert.equal(city.orders.length,0);
 assert.equal(city.money,100000);
 assert.deepEqual([...Object.keys(city.prices),'block'].sort(),[...Object.keys(sizes),...husbandry,...industry,...distribution,...residential,...decorative,...Object.keys(SHRINEART.names),'tower','wharf'].sort());
 const partners=Trade.options(city);
 assert.equal(partners.length,2);
 const meadow=A.cell(53,107),dairy=A.cell(52,105),market=A.cell(61,115),road=A.cell(63,117);
 const keys=(state,tab)=>V.items({...state,tab}).map(o=>o.key);
 for(const k of ['infirmary','watch'])assert(keys(ui,4).includes(k));
 assert(keys(ui,3).includes('trading'));

 const {nodes,window:w,document:doc,location}=page('city.html','#sandbox');
 const canvas=nodes.city,label=()=>canvas['aria-label'];
 await wait(()=>canvas.onpointerdown||nodes.reason.textContent,'building sandbox');
 assert(!nodes.reason.textContent,nodes.reason.textContent);
 const start=id=>{location.hash='#'+id;w.hashchange();w.advance(0)};
 const key=key=>doc.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x/2,clientY:25+y/2,pointerId:1,button:0,preventDefault(){}});
 const tap=p=>{canvas.onpointerdown(p);canvas.onpointerup(p)};
 const point=i=>{const [x,y]=A.project(i,city.cam);return pos(x,y+30)};
 function button(id,tab=0,menu=null){
   const b=V.items({...ui,tab,menu,partners}).find(o=>o.key===id);
   assert(b,'Missing control '+id);tap(pos(b.x+b.w/2,b.y+b.h/2));
 }
 assert.match(label(),/^Sandbox, .*100000 drachmas.*Paused/);
 key('g');assert.match(label(),/Building sandbox.*trading partners/i);key('Escape');
 key('p');w.advance(500);assert.doesNotMatch(label(),/Paused/);key('p');assert.match(label(),/Paused/);
 let opened;
 w.open=(...args)=>{opened=args};
 button('file');button('act:inventory',0,'file');
 assert.deepEqual(opened,['buildings.html','_blank','noopener']);

 // Build on a fresh city per tool. Check both the simulation's order and
 // the scaled page controls, including partner selection and prerequisites.
 for(const [tool,size] of Object.entries(sizes)){
   const s=scene('sandbox'),vendor=A.vendor(tool);
   const tile=vendor||tool==='agora'?market:tool==='gate'||tool==='block'?road:meadow;
   start('sandbox/'+tool);
   if(tool==='post'){
     for(const p of partners)assert(label().includes(p.name));
     button('post:'+partners[0].id,3,'trading');
   }
   assert(label().includes('Paused. '+V.names[tool]+'.'),tool+' link selected '+label());
   if(vendor||tool==='goat'){
     assert(!A.preview(s,tool,tile).objects[0].ok,tool);
     tap(point(tile));assert.match(label(),/100000 drachmas/);
     const [kind,origin,tab,group]=vendor?['agora',market,3,'markets']:['dairy',dairy,1,'herds'];
     place(s,kind,[A.X(origin),A.Y(origin)]);
     button(group,tab);button('pick:'+kind,tab,group);tap(point(origin));
     assert(label().includes(s.money+' drachmas'),kind);
     button(group,tab);button('pick:'+tool,tab,group);
   }
   const before=s.money,count=s.orders.length,plan=A.preview(s,tool,tile);
   assert(plan.objects[0].ok,tool+' preview');
   if(tool==='post')plan.objects[0].partner=partners[0].id;
   assert(tool==='block'?A.block(s,tile):A.commit(s,plan),tool+' placement');
   const obj=s.orders.at(-1).items[0];
   assert.equal(obj.kind,tool);assert.equal(obj.origin,tile);assert.equal(obj.cells.length,size,tool);
   assert.equal(s.money,before-(s.prices[tool]??0),tool);
   assert(A.canUndo(s,count),tool);
   tap(point(tile));
   assert(label().includes(s.money+' drachmas'),tool+' failed to place. '+label());
   // Free tools must also leave inspectable objects.
   if(before===s.money){
     key('Escape');tap(point(tile));
     assert.match(label(),tool==='block'?/Stops roaming walkers/:/Theseus.*Hall|Hall.*Theseus/i);
     key('Escape');
   }
   key('z');A.undo(s);
   assert.equal(s.money,before);assert.equal(s.orders.length,count);
   assert(!A.canUndo(s,count));assert(A.preview(s,tool,tile).objects[0].ok,tool+' undo');
   assert(label().includes(before+' drachmas'),tool+' page undo');
 }
 console.log('PASS 80 sandbox tools registered, 27 general tools checked for inventory links, placement, footprints, costs and undo');

 // A connected street can operate for a year with no campaign timeline.
 const street=scene('sandbox');
 for(let x=53;x<69;x+=2)place(street,'house',[x,115]);
 place(street,'fountain',[69,115]);place(street,'maintenance',[71,115]);
 S.advance(street,240);
 assert.equal(street.settlement.tick,9600);
 assert.equal(S.status(street).population,64);
 assert(street.settlement.houses.some(h=>h.waterUntil>street.settlement.tick));
 assert(!street.beast&&!street.episode&&!street.chronicle);
 assert.equal(Trade.options(street).length,2);
 console.log('PASS a year in the sandbox, arrivals, staffed service and no campaign events');

 // A campaign started after a sandbox visit keeps its own rules and prices.
 const a=scene('athens'),opening=V.state('athens',a);
 assert(a.episode&&a.chronicle&&!a.myth&&!opening.fleece);
 assert.equal(a.money,STORY.episode.treasury);
 assert.equal(Trade.options(a).length,0);
 assert(keys(opening,9).includes('park'));
 assert(!keys(opening,3).includes('trading'));
 for(const k of ['infirmary','watch'])assert(keys(opening,4).includes(k));
 for(const k of ['palace','hall','gate','wall','column','flowers',...husbandry,...industry]){
   assert(!(k in a.prices),k);
   assert.equal(A.preview(a,k,meadow).objects.length,0,k);
 }
 for(const k of [...distribution,...residential]){
   assert(!(k in a.prices),k);
   assert(!A.preview(a,k,meadow)?.total,k);
 }
 start('athens');assert.match(label(),/^Kleon, /);
 assert(label().includes(a.money+' drachmas'));
 assert.doesNotMatch(label(),/Sandbox|Paused|Theseus/);
 key('g');assert.doesNotMatch(label(),/Building sandbox/);key('Escape');
 button('tab4');
 for(const k of ['infirmary','watch']){
   const b=V.items({...opening,tab:4}).find(o=>o.key===k);
   tap(pos(b.x+5,b.y+5));
   assert(label().includes(V.names[k]+'. Open Help'),label());
 }
 button('file');button('act:sandbox',0,'file');assert.equal(location.hash,'#sandbox');
 w.hashchange();assert.match(label(),/^Sandbox, .*100000 drachmas.*Paused/);
 console.log('PASS sandbox controls, restart and Athens campaign isolation');
}
run().catch(e=>{console.error(e);process.exitCode=1});
