'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const map=$('map'),ctx=map.getContext('2d');
 function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const tools={
   pan:['Pan','T897','Drag the landscape to move the camera. Choose housing to build beside the road.'],
   house:['Common housing','G1020','Drag along the road and release to build 2 × 2 lots. Red sites cannot be placed.'],
   agora:['Common Agora','G460','Select the first stall tile alongside six straight road tiles. Leave a strip of grass two tiles deep.'],
   food:['Food Vendor','G445','Select one of the three paved stalls in an empty Agora.'],
   post:['Trading Post','G471','Choose the back corner of a clear 4 × 4 area next to the road.']
 };
 const sheet=new Image();
 let city,drag=null,mode='house',draw,alertTimer,initial;
 const money=n=>n.toLocaleString('en-US')+' Dr';
 function notice(text){
   clearTimeout(alertTimer);
   $('toast').hidden=!text;$('toast').textContent=text;
   if(text)alertTimer=setTimeout(()=>{$('toast').hidden=true},2250);
 }
 function refresh(){
   draw(ctx,city);
   $('coins').textContent=money(city.money);
   const count=city.orders.flatMap(order=>order.items).filter(o=>o.kind==='house').length;
   $('plots').textContent=count+' vacant '+(count===1?'plot':'plots');
   const p=city.preview,n=p?.objects.filter(o=>o.ok).length;
   $('quote').textContent=p?n?n+' × '+money(PRICES[p.objects[0].kind])+' = '+money(p.total):'Site unavailable':'';
   $('undo').disabled=!city.orders.length;
 }
 function choose(tool,keep=false){
   drag=null;mode=tool;
   if(!keep)city.preview=null;
   for(const b of $('palette').children)b.setAttribute('aria-pressed',String(b.id==='choose-'+tool));
   map.classList.toggle('hand',tool==='pan');
   $('hint').textContent=tools[tool][2];refresh();
 }
 function reset(){
   const value=$('scene').value;
   initial=value==='empty'?'ghost':value;
   city=scene(initial);
   $('back').href='index.html#compare/latest/'+initial;
   choose(['trade','entry','rows'].includes(value)?'pan':'house',value!=='empty');
   $('coords').textContent='Camera '+city.cam.join(', ');
   notice('');
 }
 function pointer(event){
   const b=map.getBoundingClientRect();
   const x=(event.clientX-b.left)*map.width/b.width,y=(event.clientY-b.top)*map.height/b.height;
   const hit=x<0||y<0||x>=map.width||y>=map.height?-1:Athens.locate(x,y,city.cam);
   $('coords').textContent=hit<0?'Outside map':'Tile '+Athens.X(hit)+', '+Athens.Y(hit);
   return {x,y,hit};
 }
 function moveCamera(x,y){
   city.cam=[Math.min(216,Math.max(18,x)),Math.min(291,Math.max(116,y))];
   city.preview=null;refresh();
 }
 function undo(){drag=null;Athens.undo(city);refresh()}
 function move(e){
   if(drag&&e.pointerId!==drag.id)return;
   const p=pointer(e);
   if(mode==='pan'){
     if(drag)moveCamera(drag.cam[0]-Math.round((p.x-drag.x)/30),drag.cam[1]-Math.round((p.y-drag.y)/15));
   }else{
     city.preview=Athens.preview(city,mode,mode==='house'&&drag?drag.hit:p.hit,p.hit,!!drag&&drag.hit!==p.hit);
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
     move(e);drag=null;
     if(mode==='pan')return;
     const p=city.preview;
     if(!p){cancel();return}
     if(!Athens.commit(city,p))notice('Site unavailable');
     else if(mode==='agora')notice('Choose Food Vendor to fill a stall.');
     else notice('Built for '+money(p.total));
     refresh();
   };
   map.onpointercancel=cancel;
   map.onlostpointercapture=()=>{if(drag)cancel()};
   map.onpointerleave=()=>{if(!drag)cancel()};
   map.oncontextmenu=e=>{e.preventDefault();if(drag)cancel();else choose('pan')};
   document.onkeydown=e=>{
     if(e.target.tagName==='SELECT'||e.metaKey||e.ctrlKey||e.altKey)return;
     const shift={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
     if(shift){drag=null;moveCamera(city.cam[0]+shift[0],city.cam[1]+shift[1])}
     else if(e.key==='Escape')drag?cancel():choose('pan');
     else if(e.key.toLowerCase()==='h')choose('house');
     else if(e.key.toLowerCase()==='z')undo();
     else return;
     e.preventDefault();
   };
   $('undo').onclick=undo;$('reset').onclick=reset;$('scene').onchange=reset;
 }
 async function start(){
   sheet.src=ATLAS.src;await sheet.decode();
   draw=Athens.renderer(sheet,canvas);
   for(const [key,[name,id]] of Object.entries(tools)){
     const button=document.createElement('button'),pic=canvas(88,80);
     const [u,v,w,h]=ATLAS.rects[id],ratio=Math.min(88/w,80/h);
     pic.getContext('2d').drawImage(sheet,u,v,w,h,(88-w*ratio)/2,(80-h*ratio)/2,w*ratio,h*ratio);
     const text=document.createElement('span');text.textContent=name;
     if(PRICES[key]){const cost=document.createElement('small');cost.textContent=money(PRICES[key]);text.append(cost)}
     button.id='choose-'+key;button.onclick=()=>choose(key);button.append(pic,text);$('palette').append(button);
   }
   const hash=location.hash.slice(1);
   $('scene').value=CHECKPOINTS.some(t=>t.id===hash&&t.camera)?hash:'empty';
   reset();connect();
 }
 start().catch(error=>{$('toast').textContent=error.message;$('toast').hidden=false});
})();
