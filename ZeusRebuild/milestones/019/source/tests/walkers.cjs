'use strict';
const assert=require('node:assert/strict');
const {load,createCanvas,loadImage}=require('./canvas.cjs');
const {page,wait}=require('./page.cjs');

async function test(){
 const {Athens:A,Settlement:S,Services:V,scene,place,ATLAS,WALKERS:W,draw}=await load();
 const [sheet,people]=await Promise.all([loadImage(ATLAS.src),loadImage(W.src)]);
 const render=A.renderer(sheet,createCanvas,people);
 const {cell,project}=A;
 // Inspect the real renderer's output coordinates, independently of the
 // contact table. Read the shadow mask directly out of each rendered pose.
 function trace(city){
   const calls=[];
   render({drawImage:(img,...rect)=>calls.push({img,rect})},city);
   return calls;
 }
 const sprites=createCanvas(people.width,people.height).getContext('2d');
 sprites.drawImage(people,0,0);
 const c=scene('supply');c.cam=[110,291];c.settlement.parties=[];
 for(const [kind,role] of [['water','water'],['peddler','peddler'],['herd','goatherd'],['maintenance','maintenance']]){
   for(const [dir,from,to] of [[1,cell(157,165),cell(157,164)],[5,cell(157,164),cell(157,165)],
     [3,cell(155,175),cell(156,175)],[7,cell(156,175),cell(155,175)]]){
     assert(A.road(c,from)&&A.road(c,to));
     c.settlement.services.jobs=[{kind,route:[from,to],launch:0}];
     const [sx,sy]=project(from,c.cam),[ex,ey]=project(to,c.cam);
     let dx=0,dy=0,n=0;
     for(let step=0;step<12;step++){
       c.settlement.tick=step;
       const [u,v,w,h]=W.rects[[W.roles[role],dir,step].join(':')];
       const call=trace(c).find(o=>o.img===people&&o.rect[0]===u&&o.rect[1]===v);
       assert(call,role+' missing in direction '+dir);
       const [, , , ,x,y]=call.rect;
       const pixels=sprites.getImageData(u,v,w,h).data;
       for(let i=0;i<w*h;i++)if(pixels[i*4+3]===128){
         dx+=x+i%w-(sx+(ex-sx)*step/S.steps);
         dy+=y+Math.floor(i/w)-(sy+(ey-sy)*step/S.steps);
         n++;
       }
     }
     assert(n>0&&Math.abs(dx/n)<=.51&&Math.abs(dy/n)<=.51,role+' left the road center in direction '+dir);
   }
 }
 // Recreate the two sides of the meadow road. Where the pixels overlap,
 // a roof must hide a rear walker and a front walker must hide the building.
 function overlap(origin,behind){
   const city=A.create([54,144]);
   place(city,'dairy',origin);S.create(city);
   const ctx=()=>createCanvas(A.W,A.H).getContext('2d');
   const blank=draw(city).getContext('2d');
   const route=[cell(46,117),cell(47,117)];
   assert(route.every(i=>A.road(city,i)));
   city.settlement.services.jobs=[{kind:'herd',route,launch:0}];
   const rendered=draw(city).getContext('2d');
   const layers=trace(city);
   const actor=layers.find(o=>o.img===people);
   const roof=layers.find(o=>o.img===sheet&&o.rect[0]===ATLAS.rects.G565[0]&&o.rect[1]===ATLAS.rects.G565[1]);
   const worker=ctx(),building=ctx();
   worker.drawImage(actor.img,...actor.rect);building.drawImage(roof.img,...roof.rect);
   const bounds=actor.rect.slice(4);
   const [fg,bg,before,after]=[worker,building,blank,rendered].map(g=>new Uint32Array(g.getImageData(...bounds).data.buffer));
   let covered=0,visible=0;
   for(let i=0;i<fg.length;i++){
     if((fg[i]>>>24)!==255||fg[i]===before[i])continue;
     if((bg[i]>>>24)===255){
       assert.equal(after[i],behind?before[i]:fg[i],'Incorrect roof occlusion');
       covered++;
     }else if(!bg[i]&&after[i]===fg[i])visible++;
   }
   assert(covered>0&&visible>0,'Expected both visible and overlapping pixels');
 }
 overlap([47,118],true);overlap([45,115],false);
 // A follower reaches the turn later, and never cuts across the adjoining lot.
 const corner=[cell(155,175),cell(154,175),cell(154,174),cell(154,173)];
 assert(corner.every(i=>A.road(c,i)));
 for(const kind of ['buyer','cart','freight']){
   c.settlement.services.jobs=[{kind,route:corner,launch:0,cargo:100}];
   c.settlement.tick=S.steps+3;
   const leader=V.travelers(c)[0],tail=leader.trail;
   assert.equal(leader.dir,1);assert.equal(tail.dir,7);
   assert.equal(tail.to,corner[1]);assert.equal(leader.from,corner[1]);
 }
 const roofs=scene('roofs'),street=scene('street');
 assert.equal(V.travelers(roofs).filter(o=>o.job.kind==='herd').length,3);
 for(const role of ['peddler','water'])assert(V.travelers(street).some(o=>o.job.kind===role));
 const game=page('city.html','#roofs'),can=game.nodes.city;
 await wait(()=>can.onpointerdown||game.nodes.reason.textContent,'Walker checks');
 assert(!game.nodes.reason.textContent,game.nodes.reason.textContent);
 for(const id of ['roofs','street']){
   if(id==='street'){game.location.hash='#street';game.window.hashchange()}
   assert.match(can['aria-label'],/Paused/);
   const still=can.toBuffer('image/png');
   game.window.advance(0);game.window.advance(500);
   assert(still.equals(can.toBuffer('image/png')));
   game.document.onkeydown({key:'p',preventDefault(){}});
   assert.doesNotMatch(can['aria-label'],/Paused/);
   game.window.advance(500);assert(!still.equals(can.toBuffer('image/png')));
 }
 const arrival=scene('arrivals');
 assert(S.travelers(arrival).every(p=>p.trail&&p.trail.dir===1));
 console.log('PASS centered road traffic in four directions, roof occlusion on both sides, follower turns and arrival spacing');
}
test().catch(error=>{console.error(error.stack.slice(-700));process.exitCode=1});
