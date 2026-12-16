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
   post:['Trading Post','G471','Choose the back corner of a clear 4 × 4 area next to the road.']
 };
 const sheet=new Image(),walkers=new Image();
 let city,drag=null,mode='house',draw,alertTimer,initial;
 let paused=false,tracking=false,speed=1,lastFrame=null,frameId=null,hoverHit=null;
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
 function census(){
   const {population,walking,vacant,date,disconnected,spaces}=Settlement.status(city);
   put('population',population.toLocaleString('en-US'));
   put('clock',date);
   put('plots',vacant+' vacant '+(vacant===1?'plot':'plots'));
   if(hoverHit!==null)describe(hoverHit);
   const queued=city.settlement.parties.length>0;
   if(!queued&&tracking)track(false);
   $('follow').disabled=!queued;
   const movement=walking?walking+' on the way':queued?'Families gathering':
     disconnected?'Road connection needed':population?'All huts full':'Place homes beside a road';
   put('motion',movement+(spaces?' · '+spaces+' spaces':''));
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
 function centerFamily(){
   const party=Settlement.travelers(city)[0];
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
   if(changed&&parties.length){
     if(tracking&&city.settlement.parties.length)centerFamily();
     draw(ctx,city);
   }
   if(changed&&(parties.length||Math.floor(tick/10)!==Math.floor(city.settlement.tick/10)))census();
   schedule();
 }
 function run(active){
   paused=!active;lastFrame=null;
   put('pause',paused?'Resume':'Pause');
   if(paused&&frameId!=null){window.cancelAnimationFrame(frameId);frameId=null}
   schedule();
 }
 function choose(tool,keep=false){
   drag=null;mode=tool;notice('');
   $('choose-pan').setAttribute('aria-pressed',String(tool==='pan'));
   if(!keep)city.preview=null;
   if(tool!=='pan')track(false);
   for(const b of $('palette').children)b.setAttribute('aria-pressed',String(b.id==='choose-'+tool));
   map.classList.toggle('hand',tool==='pan');
   $('hint').textContent=tool==='pan'?'Drag the map to move the camera. Select Road or press R to build.':tools[tool][2];
   refresh();
 }
 function reset(){
   const value=$('scene').value;
   initial=value==='empty'?'ghost':value;
   city=scene(initial,true);
   if(!city.settlement)Settlement.create(city);
   hoverHit=null;track(false);speed=1;put('speed','1×');
   run(!['ghost','drag','row','rows','trade'].includes(value));
   $('back').href='index.html#compare/latest/'+initial;
   choose(['trade','entry','rows','arrivals','huts'].includes(value)?'pan':'house',value!=='empty');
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
 function describe(hit){
   let label=hit<0?'Outside map':'Tile '+Athens.X(hit)+', '+Athens.Y(hit);
   if(hit>=0){
     const home=city.settlement.houses.find(o=>o.cells.includes(hit));
     if(home)label=(home.residents?'Hut':'Vacant plot')+' · '+home.residents+'/'+Settlement.capacity+' residents'+(!home.route?' · No road to entrance':'');
   }
   put('coords',label);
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
   Athens.undo(city);refresh();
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
       if(!moved)notice('Drag to pan. Press R to build a road.');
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
   map.oncontextmenu=e=>{e.preventDefault();if(drag)cancel();else choose('pan')};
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
     else if(city.settlement.parties.length){
       choose('pan');track(true);centerFamily();refresh();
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
     const [u,v,w,h]=ATLAS.rects[id],ratio=Math.min(88/w,80/h);
     pic.getContext('2d').drawImage(sheet,u,v,w,h,(88-w*ratio)/2,(80-h*ratio)/2,w*ratio,h*ratio);
     const text=document.createElement('span');text.textContent=name;
     if(PRICES[key]){const cost=document.createElement('small');cost.textContent=money(PRICES[key])+(key==='road'?' per tile':'');text.append(cost)}
     button.id='choose-'+key;button.onclick=()=>{choose(key);map.focus({preventScroll:true})};button.append(pic,text);$('palette').append(button);
   }
   function openView(){
     const hash=location.hash.slice(1);
     $('scene').value=CHECKPOINTS.some(t=>t.id===hash&&t.camera)?hash:'empty';
     reset();
     if(hash==='road')choose('road');
   }
   openView();connect();window.addEventListener('hashchange',openView);
 }
 start().catch(error=>{$('toast').textContent=error.message;$('toast').hidden=false});
})();
