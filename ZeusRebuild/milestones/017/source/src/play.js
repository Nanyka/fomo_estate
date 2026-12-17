'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const map=$('map'),ctx=map.getContext('2d');
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const tools={
   road:['Road','T897','Click to build one tile or drag to lay a road. You pay only for new tiles.'],
   house:['Common housing','G1020','Drag along a road for 2 × 2 plots. Families need a road to the southwest entrance.'],
   agora:['Common Agora','G460','Select the first stall tile alongside six straight road tiles. Leave a strip of grass two tiles deep.'],
   food:['Food Vendor','G445','Select one of the three paved stalls in an empty Agora.'],
   store:['Storehouse','G467','Place a 3 × 3 Storehouse by a road. Use the city screen for imports.'],
   fleece:['Fleece Vendor','G447','Select a free Agora stall. Import fleece in Athens to supply nearby hovels.'],
   wine:['Wine Vendor','G451','Select a free Agora stall. Wine is stored for future use.'],
   granary:['Granary','G473','Place a 4 × 4 Granary beside a road. Cheese carts deliver here and Food Vendors collect it.'],
   fountain:['Fountain','G1055','Build next to a road. Water bearers visit occupied homes.'],
   dairy:['Dairy','G565','Place beside a road near a meadow. Choose meadow for the herd.'],
   goat:['Goat','goat','Choose a flowering meadow near your Dairy. Each goat costs 7 Dr.'],
   maintenance:['Maintenance','G1075','Build a Maintenance Office beside the road for a superintendent to patrol.'],
   college:['College','G332','Build beside a road connected to a Podium. Philosophers walk there from the College.'],
   podium:['Podium','G415','Place near homes. A philosopher from a College starts the performance.'],
   drama:['Drama School','G390','Train actors here. Build a Theater on the same road network.'],
   theater:['Theater','G440','Place a 5 × 5 Theater on the road near homes. Actors travel here from a Drama School.'],
   post:['Trading Post','G471','Choose the back corner of a clear 4 × 4 area next to the road.']
 };
 const sheet=new Image(),walkers=new Image();
 let city,drag=null,mode='house',draw,alertTimer,initial;
 let paused=false,tracking=false,speed=1,lastFrame=null,frameId=null,hoverHit=null;
 const districtViews=['delivery','dairy','supply','culture'];
 let inspected=null;
 const money=n=>n.toLocaleString('en-US')+' Dr';
 function notice(text){
   clearTimeout(alertTimer);
   $('toast').hidden=!text;$('toast').textContent=text;
   if(text)alertTimer=setTimeout(()=>{$('toast').hidden=true},2250);
 }
 function put(id,text){
   const el=$(id);
   if(el.textContent!==text)el.textContent=text;
 }
 function mainJob(){
   const jobs=city.settlement.services?.jobs;
   if(!jobs)return null;
   const priority=initial==='culture'?['teach','rehearse','philosopher','actor','buyer','peddler','cart','herd','water','maintenance']:initial==='dairy'?['herd','cart','buyer','peddler','water','maintenance']:['buyer','peddler','cart','water','maintenance','herd'];
   for(const role of priority){
     const job=jobs.find(j=>j.kind===role&&!(role==='cart'&&j.returning));
     if(job)return job;
   }
   return null;
 }
 function census(){
   const {population,walking,vacant,date,disconnected,spaces}=Settlement.status(city);
   put('population',population.toLocaleString('en-US'));
   put('clock',date);
   put('plots',vacant+' vacant '+(vacant===1?'plot':'plots'));
   if(hoverHit!==null)describe(hoverHit);
   if(inspected)showInfo(inspected);
   const report=Services.report(city),job=mainJob();
   $('supplies').hidden=!city.settlement.services;
   for(const key of ['dairy','granary','market'])put(key+'Units',String(report[key]));
   put('shacks',String(report.shacks));
   put('hovelCount',report.hovels?' · '+report.hovels+' hovels':'');
   $('toGranary').disabled=!city.settlement.services?.sites.some(o=>o.kind==='granary');
   $('toMarket').disabled=!city.settlement.services?.sites.some(o=>o.kind==='food');
   $('toHomes').disabled=!city.settlement.houses.length;
   const queued=city.settlement.parties.length>0;
   if(!queued&&!job&&tracking)track(false);
   $('follow').disabled=!queued&&!job;
   let movement=walking?walking+' on the way':queued?'Families gathering':
     disconnected?'Road connection needed':population?(report.shacks||report.hovels?'All homes full':'All huts full'):'Place homes beside a road';
   if(job&&(!queued||tracking||job.kind==='buyer'||job.kind==='peddler')){
     movement=Services.roles[job.kind]+(job.cargo?' · '+job.cargo+' cheese':job.returning?' returning':' on the road');
   }else if(spaces)movement+=' · '+spaces+' spaces';
   put('motion',movement);
 }
 function refresh(){
   draw(ctx,city);
   put('coins',money(city.money));
   census();
   const p=city.preview,n=p?.objects.filter(o=>o.ok).length;
   put('quote',p?.message||(n?n+' × '+money(PRICES[p.objects[0].kind])+' = '+money(p.total):p?'Site unavailable':''));
   $('undo').disabled=!city.orders.length;
 }
 function track(enabled){
   tracking=enabled;
   $('follow').setAttribute('aria-pressed',String(enabled));
   put('follow',enabled?'Following':'Follow');
 }
 function centerTraveler(){
   const job=mainJob();
   const party=job?Services.travelers(city).find(t=>t.job===job):Settlement.travelers(city)[0];
   const start=party?.from??Settlement.entry,end=party?.to??start,t=party?.t??0;
   const [x,y]=Athens.project(start,city.cam),[ex,ey]=Athens.project(end,city.cam);
   const cx=Math.round(x+(ex-x)*t),cy=Math.round(y+(ey-y)*t);
   city.cam=clampCamera(city.cam[0]+(cx-Athens.W/2)/30,city.cam[1]+(cy-Athens.H/2)/15);
 }
 function schedule(){
   if(frameId==null&&!paused&&!document.hidden)frameId=window.requestAnimationFrame(frame);
 }
 function frame(now){
   frameId=null;
   if(paused||document.hidden){lastFrame=null;return}
   const seconds=lastFrame==null?0:Math.min(.25,(now-lastFrame)/1000);
   lastFrame=now;
   const {tick,parties}=city.settlement;
   Settlement.advance(city,seconds*speed);
   const changed=tick!==city.settlement.tick;
   if(changed&&(parties.length||city.settlement.services)){
     if(tracking&&(city.settlement.parties.length||mainJob()))centerTraveler();
     draw(ctx,city);
   }
   if(changed&&(parties.length||city.settlement.services||Math.floor(tick/10)!==Math.floor(city.settlement.tick/10)))census();
   schedule();
 }
 function run(active){
   paused=!active;lastFrame=null;
   put('pause',paused?'Resume':'Pause');
   if(paused&&frameId!=null){window.cancelAnimationFrame(frameId);frameId=null}
   schedule();
 }
 function choose(tool,keep=false){
   drag=null;mode=tool;notice('');showInfo(null);
   $('findMeadow').hidden=!['dairy','goat'].includes(tool);
   $('choose-pan').setAttribute('aria-pressed',String(tool==='pan'));
   if(!keep)city.preview=null;
   if(tool!=='pan')track(false);
   for(const b of $('palette').children)b.setAttribute('aria-pressed',String(b.id==='choose-'+tool));
   map.classList.toggle('hand',tool==='pan');
   $('hint').textContent=tool==='pan'?(districtViews.includes(initial)?'Click a building for details. The top row tracks cheese and shacks. Select a location to visit it.':'Drag to pan or click a building to inspect it. Press R to build a road.'):tools[tool][2];
   refresh();
 }
 function reset(){
   const value=$('scene').value;
   initial=value==='empty'?'ghost':value;
   city=scene(initial,true);
   if(!city.settlement)Settlement.create(city);
   hoverHit=null;track(false);speed=1;put('speed','1×');
   run(!['ghost','drag','row','rows','trade','fountains','granary','pasture'].includes(value));
   $('back').href='index.html#compare/latest/'+(value==='culture'?'venues':value==='dairy'?'pasture':districtViews.includes(value)?'granary':initial);
   choose(value==='pasture'?'goat':['trade','entry','rows','arrivals','huts','fountains','granary',...districtViews].includes(value)?'pan':'house',value!=='empty');
   $('coords').textContent=city.settlement.houses.length?'Move over a plot to inspect it':'Camera '+city.cam.join(', ');
   notice('');
 }
 function pointer(event){
   const b=map.getBoundingClientRect();
   const x=(event.clientX-b.left)*map.width/b.width,y=(event.clientY-b.top)*map.height/b.height;
   const hit=x<0||y<0||x>=map.width||y>=map.height?-1:Athens.locate(x,y,city.cam);
   hoverHit=hit;describe(hit);
   return {x,y,hit};
 }
 function at(hit){
   if(hit<0)return null;
   for(let i=city.orders.length-1;i>=0;i--){
     const o=city.orders[i].items.find(o=>o.kind!=='road'&&o.cells.includes(hit));
     if(o)return o;
   }
   return null;
 }
 function title(o){
   if(o.kind==='house')return Housing.name(o);
   return Services.names[o.kind];
 }
 function describe(hit){
   const o=at(hit);
   let label=hit<0?'Outside map':'Tile '+Athens.X(hit)+', '+Athens.Y(hit);
   if(o){
     label=title(o);
     if(o.kind==='house')label+=' · '+o.residents+'/'+Settlement.capacityFor(o)+' residents'+(!o.route?' · No road to entrance':'');
     else if(Services.demand(o))label+=' · '+o.staff+'/'+Services.demand(o)+' workers';
   }
   put('coords',label);
 }
 function showInfo(o){
   inspected=o;$('inspect').hidden=!o;
   if(!o)return;
   const state=city.settlement;
   let details='',need='';
   if(o.kind==='house'){
     const water=o.waterUntil>state.tick;
     details=o.residents+'/'+Settlement.capacityFor(o)+' residents · '+o.food+' food · '+(water?'Clean water':'No water');
     if(o.philosopherUntil>state.tick)details+=' · Philosophy';
     if(o.actorUntil>state.tick)details+=' · Drama';
     if(o.maintenanceUntil>state.tick)details+=' · Recently inspected';
     if(o.fleece)details+=' · '+o.fleece+' fleece';
     need=!o.route?'Connect this plot to the entrance road.':!o.residents?'Waiting for a family.':!o.food?'Needs food from an Agora peddler.':
       o.level===1?'Food delivered.':Services.culture(o,state.tick)?water?(o.level===4?'Homestead.':o.level===3?'Supply fleece to reach a Homestead.':'Ready to become a hovel.'):'Needs water.':water?'Culture is needed for a hovel.':'Needs water and culture for a hovel.';
   }else if(Services.demand(o)){
     const jobs=state.services.jobs.filter(j=>j.owner===o);
     details=o.staff+'/'+Services.demand(o)+' workers';
     if(o.kind==='dairy')details+=' · '+o.herd.length+'/'+city.dairyLimit+' goats';
     if(o.kind==='store')details+=' · '+o.stock/GOODS.load+' of '+GOODS.capacity+' loads';
     if(o.kind==='fleece'||o.kind==='wine')details+=' · '+o.stock+' '+o.kind;
     if(['dairy','food','granary'].includes(o.kind))details+=' · '+o.stock+' cheese';
     if(o.kind==='granary')details+=' of '+DISTRICT.limit;
     need=o.access==null?'Connect this site to a road from the entrance.':!o.staff?'Waiting for workers.':
       jobs.length?jobs.map(j=>Services.roles[j.kind]+(j.returning?' returning':' out')).join(' · '):'';
     if(!need&&['podium','theater'].includes(o.kind))need=o.showUntil>state.tick?'Performance in progress.':o.kind==='podium'?'Waiting for a philosopher.':'Waiting for an actor.';
     if(!need&&o.kind==='college')need='Trains philosophers for a Podium.';
     if(!need&&o.kind==='drama')need='Trains actors for a Theater.';
     if(!need&&o.kind==='granary')need=o.stock?'Food ready for collection.':'Waiting for a cart from a Dairy.';
     if(!need&&o.kind==='food')need=o.stock?'Ready to distribute food.':'Needs a stocked Granary within reach.';
     if(!need&&o.kind==='dairy')need=o.herd.length?'Waiting for milk or cart access.':'Place goats in a meadow.';
     if(!need&&o.kind==='fountain')need=Services.report(city).water+' homes have water.';
   }else if(o.kind==='agora'){
     const stalls=state.services?.sites.filter(site=>site.market===o.origin);
     details=stalls?.map(stall=>title(stall)+' · '+stall.stock).join(', ')||'An empty Agora needs vendors.';
   }else if(o.kind==='goat')details=o.route?'Grazing within reach of a Dairy.':'No accessible route to a Dairy.';
   else if(o.kind==='post')details='Open the city screen for trading orders.';
   $('buyFood').hidden=o.kind!=='food';
   if(o.kind==='food'){
     put('buyFood',o.buying===false?'Resume buying food':'Stop buying food');
     if(o.buying===false)need='No new purchases. The peddler can still distribute existing stock.';
   }
   put('building',title(o));put('details',details);put('need',need);
 }
 function visit(kind){
   const sites=city.settlement.services?.sites||[];
   let target=kind==='house'?city.settlement.houses[0]:sites.find(o=>o.kind===kind);
   if(kind==='dairy')target=sites.filter(o=>o.kind==='dairy').sort((a,b)=>Athens.X(a.origin)-Athens.X(b.origin))[0];
   choose('pan');track(false);
   if(!target){moveCamera(50,138);return}
   const [x,y]=Athens.project(target.origin,city.cam);
   moveCamera(city.cam[0]+(x-419)/30,city.cam[1]+(y-369)/15);
   showInfo(target);
 }
 function clampCamera(x,y){
   return [Math.min(216,Math.max(18,x)),Math.min(291,Math.max(116,y))];
 }
 function moveCamera(x,y){
   track(false);
   city.cam=clampCamera(x,y);
   city.preview=null;refresh();
 }
 function undo(){
   drag=null;
   const last=city.orders.at(-1);
   showInfo(null);Athens.undo(city);refresh();
   notice(last?'Undone · '+money(last.cost)+' refunded':'');
 }
 function move(e){
   if(drag&&e.pointerId!==drag.id)return;
   const p=pointer(e);
   if(mode==='pan'){
     if(drag){
       const dx=Math.round(p.x-drag.x),dy=Math.round(p.y-drag.y);
       if(dx||dy)drag.moved=true;
       moveCamera(drag.cam[0]-dx/30,drag.cam[1]-dy/15);
     }
   }else{
     city.preview=Athens.preview(city,mode,(mode==='house'||mode==='road')&&drag?drag.hit:p.hit,p.hit,!!drag&&drag.hit!==p.hit);
     refresh();
   }
 }
 function cancel(){drag=null;city.preview=null;refresh()}
 function connect(){
   map.onpointerdown=e=>{
     if(e.button!==0||drag)return;
     const p=pointer(e);
     if(p.hit<0&&mode!=='pan')return;
     map.setPointerCapture(e.pointerId);
     drag={...p,id:e.pointerId,cam:city.cam};
     move(e);
   };
   map.onpointermove=move;
   map.onpointerup=e=>{
     if(!drag||drag.id!==e.pointerId)return;
     move(e);
     const moved=drag.moved;
     drag=null;
     if(mode==='pan'){
       if(!moved){
         const obj=at(hoverHit);showInfo(obj);
         if(!obj)notice('Drag to pan. Press R to build a road.');
       }
       return;
     }
     const p=city.preview;
     if(!p){cancel();return}
     if(!Athens.commit(city,p))notice(p.message||'Site unavailable');
     else if(mode==='house'&&city.settlement.disconnected)notice('Connect plots to the entrance road to attract families.');
     else if(mode==='house'&&paused)notice('Press Space to start arrivals.');
     else if(mode==='agora')notice('Choose Food Vendor to fill a stall.');
     else notice('Built for '+money(p.total));
     refresh();
   };
   map.onpointercancel=cancel;
   map.onlostpointercapture=()=>{if(drag)cancel()};
   map.onpointerleave=()=>{
     hoverHit=null;put('coords','Move over a plot to inspect it');
     if(!drag)cancel();
   };
   map.oncontextmenu=e=>{
     e.preventDefault();
     if(drag){cancel();return}
     const obj=mode==='pan'?at(pointer(e).hit):null;
     choose('pan');showInfo(obj);
   };
   $('closeInfo').onclick=()=>showInfo(null);
   $('buyFood').onclick=()=>{
     if(inspected?.kind==='food'){
       inspected.buying=inspected.buying===false;
       showInfo(inspected);
     }
   };
   for(const [button,kind] of Object.entries({toDairy:'dairy',toGranary:'granary',toMarket:'food',toHomes:'house'}))
     $(button).onclick=()=>visit(kind);
   $('findMeadow').onclick=()=>moveCamera(50,138);
   document.onkeydown=e=>{
     if(e.target.tagName==='SELECT'||e.metaKey||e.ctrlKey||e.altKey)return;
     const shift={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
     if(e.key===' '){
       if(e.target.tagName==='BUTTON'||e.repeat)return;
       run(paused);
     }else if(shift){drag=null;moveCamera(city.cam[0]+shift[0],city.cam[1]+shift[1])}
     else if(e.key==='Escape')drag?cancel():choose('pan');
     else if(e.key.toLowerCase()==='p')choose('pan');
     else if(e.key.toLowerCase()==='r')choose('road');
     else if(e.key.toLowerCase()==='h')choose('house');
     else if(e.key.toLowerCase()==='z')undo();
     else return;
     e.preventDefault();
   };
   $('pause').onclick=()=>{run(paused);map.focus({preventScroll:true})};
   $('speed').onclick=()=>{
     speed=speed===4?1:speed*2;put('speed',speed+'×');
     map.focus({preventScroll:true});
   };
   $('follow').onclick=()=>{
     if(tracking)track(false);
     else if(city.settlement.parties.length||mainJob()){
       choose('pan');track(true);centerTraveler();refresh();
     }
     map.focus({preventScroll:true});
   };
   document.addEventListener('visibilitychange',()=>{lastFrame=null;schedule()});
   $('choose-pan').onclick=()=>{choose('pan');map.focus({preventScroll:true})};
   $('undo').onclick=undo;$('reset').onclick=reset;$('scene').onchange=()=>{reset();map.focus({preventScroll:true})};
 }
 async function start(){
   sheet.src=ATLAS.src;walkers.src=WALKERS.src;
   await Promise.all([sheet.decode(),walkers.decode()]);
   draw=Athens.renderer(sheet,canvas,walkers);
   for(const [key,[name,id]] of Object.entries(tools)){
     const button=document.createElement('button'),pic=canvas(88,80);
     const goat=key==='goat';
     const [u,v,w,h]=goat?WALKERS.rects[WALKERS.roles.goatIdle+':3:0']:ATLAS.rects[id];
     const ratio=Math.min(88/w,80/h);
     pic.getContext('2d').drawImage(goat?walkers:sheet,u,v,w,h,(88-w*ratio)/2,(80-h*ratio)/2,w*ratio,h*ratio);
     const text=document.createElement('span');text.textContent=name;
     if(PRICES[key]){const cost=document.createElement('small');cost.textContent=money(PRICES[key])+(key==='road'?' per tile':'');text.append(cost)}
     button.id='choose-'+key;button.onclick=()=>{choose(key);map.focus({preventScroll:true})};button.append(pic,text);$('palette').append(button);
   }
   function openView(){
     const hash=location.hash.slice(1);
     $('scene').value=(districtViews.includes(hash)||CHECKPOINTS.some(t=>t.id===hash&&t.camera&&!t.hud))?hash:'empty';
     reset();
     if(hash==='road')choose('road');
   }
   openView();connect();window.addEventListener('hashchange',openView);
 }
 start().catch(error=>{$('toast').textContent=error.message;$('toast').hidden=false});
})();
