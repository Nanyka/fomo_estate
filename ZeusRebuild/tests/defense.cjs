'use strict';
const assert=require('node:assert/strict');
const {load}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function run(){
 const {scene,CityView:V,Military:M,Athens:A,SHRINEART:R,Champions}=await load();
 const I=A.cell,sandbox=scene('sandbox');
 const {nodes,window:w,document:doc,location}=page('city.html','#sandbox');
 const canvas=nodes.city,label=()=>canvas['aria-label'];
 await wait(()=>canvas.onpointerdown||nodes.reason.textContent,'military sandbox');
 assert(!nodes.reason.textContent,nodes.reason.textContent);
 const start=hash=>{location.hash='#'+hash;w.hashchange();w.advance(0)};
 const key=(key,extra={})=>doc.onkeydown({key,...extra,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x/2,clientY:25+y/2,pointerId:1,button:0,preventDefault(){}});
 const tap=p=>{canvas.onpointerdown(p);canvas.onpointerup(p)};
 const click=(x,y)=>tap(pos(x,y)),cash=()=>Number(label().match(/(\d+) drachmas/)[1]);
 const point=(i,cam)=>{const [x,y]=A.project(i,cam);assert(x>0&&x<838&&y>0&&y<738,[x,y].join(' '));return pos(x,y+30)};
 const b=V.state('sandbox',sandbox);
 const hit=(k,tab=8,menu=null,u=b)=>{
   const item=V.items({...u,tab,menu}).find(o=>o.key===k);
   assert(item,k);click(item.x+item.w/2,item.y+item.h/2);
 };
 for(const [j,id] of M.districts.entries()){
   hit('file');hit('act:'+id,8,'file');assert.equal(location.hash,'#'+id);
   w.hashchange();w.advance(0);
   if(id!=='quest'){assert.match(label(),/Paused/);key('g')}
   assert.match(label(),[/companies/,/companies/,/companies/,/Hermes/,/Ares/,/Achilles/,/Golden Fleece/][j]);
   key('Escape');
 }
 b.war.selected=[{kind:'horseman'}];start('army');key('g');click(177,268);assert.match(label(),/Horsemen 1 defend/);
 hit('order:call');hit('order:special');assert.match(label(),/Horsemen 1 special/);
 key('1',{ctrlKey:true});key('Escape');key('1',{altKey:true});assert.match(label(),/Horsemen 1 special/);
 click(523,401);hit('order:turn');hit('order:home');key('Escape');
 b.war.selected=[];hit('order:auto');assert.match(label(),/Manual defense/);
 start('siege');key('p');w.advance(23000);assert.match(label(),/City defended/);
 start('fleet');tap(point(I(188,123),[181,285]));assert.match(label(),/Trireme Wharf/);
 key('p');w.advance(64000);assert.match(label(),/Hull/);
 const u=V.state('fleet',scene('fleet'));u.war.ship={manned:true,ship:{}};
 hit('order:patrol',8,null,u);assert.match(label(),/Orders to patrol/);
 hit('order:battle',8,null,u);w.advance(143000);key('Escape');
 assert.match(label(),/Enemy trireme sunk|Fleet defeated/);
 console.log('PASS seven File exercises, company report and orders, saved selection, siege, trireme and sea raid');
 start('temples');key('p');w.advance(72000);key('g');assert.match(label(),/45 of 45 workers/);
 start('blessings');key('g');click(553,558);assert.match(label(),/morale/);
 click(554,176);assert.match(label(),/Apollo/);click(553,558);assert.match(label(),/Health restored/);
 key('Escape');start('champions');hit('duels',7,null,V.state('champions',scene('champions')));hit('duel:perseus:1',7,'duels');
 assert.match(label(),/Medusa.+Perseus/);key('p');w.advance(10000);assert.match(label(),/Medusa.*slain/i);
 start('quest');assert.match(label(),/Go on quest/);click(408,588);
 assert.match(label(),/Jason quest/);w.advance(45000);assert.match(label(),/Fleece/i);
 key('Escape');key('Escape');key('p');key('0');hit('gifts',9);
 assert.match(label(),/Marble Statue 1/);
 console.log('PASS sanctuary progress and prayers, opponent selection, duel and return from a quest');
 for(const [k,p] of Object.entries(R.plans)){
   start('sandbox/'+k);assert(label().includes(R.names[k]),label());
   const cam=[Math.round(178+p.w/2-(117-p.h/2)),Math.round(155+(p.w-p.h)/2)];
   const cash0=cash();key('r');key('t');
   const origin=point(I(60,117-p.h),cam);
   if(k==='zeus'){
     canvas.onpointermove(origin);key('m');
     // A click on the far side of the road must use the pinned platform.
     tap(point(I(74,117),cam));
   }else tap(origin);
   assert.equal(cash(),cash0-sandbox.prices[k],k);key('z');assert.equal(cash(),cash0,k);
 }
 for(const [k,i,cam] of [['tower',I(66,104),[79,151]],['wharf',I(187,122),[181,285]]]){
   start('sandbox/'+k);assert(label().includes(V.names[k]),label());
   const cost=cash();tap(point(i,cam));assert.equal(cash(),cost-sandbox.prices[k],k);key('z');assert.equal(cash(),cost);
 }
 start('sandbox');key('8');hit('sanctuaries',7);hit('pick:athena',7,'sanctuaries');assert.match(label(),/Arbor of Athena/);key('Escape');
 for(const k of Champions.ids){
   hit('halls',7);hit('hero:'+k,7,'halls');assert(label().toLowerCase().includes(k),label());key('Escape');
 }
 hit('halls',7);hit('hero:hercules',7,'halls');
 tap(point(I(59,113),sandbox.cam));key('g');assert.match(label(),/Hall for Hercules/);
 key('Escape');
 start('athens');key('9');click(922,350);assert.doesNotMatch(label(),/Tower|companies|Trireme/);
 console.log('PASS fourteen inventory placements and undo, rotation, eight Hall choices and locked opening');
}
run().catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1});
