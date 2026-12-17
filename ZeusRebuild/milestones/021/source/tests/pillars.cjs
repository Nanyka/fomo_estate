'use strict';
// Trace actual map sprite calls to catch errors hidden by a static empty lot.
const assert=require('node:assert/strict');
const {load,loadImage,createCanvas}=require('./canvas.cjs');
async function run(){
 const {scene,Athens:A,CityView:V,INTERFACE:I,ATLAS,WALKERS,SAFETYART:extra,HEROART,FONTS,Services}=await load();
 const [sheet,map,people,patrols,heroes,fonts]=await Promise.all(
   [I,ATLAS,WALKERS,extra,HEROART,FONTS].map(a=>loadImage(a.src)));
 const paint=A.renderer(map,createCanvas,people,heroes,patrols);
 const page=createCanvas(1024,768),ctx=page.getContext('2d');
 let calls;
 const hud=V.renderer((mc,c,queue)=>{
   calls=[];
   const draw=mc.drawImage;
   mc.drawImage=function(image,...rect){
     if(image===sheet||image===patrols)calls.push({image,rect});
     return draw.call(this,image,...rect);
   };
   try{paint(mc,c,queue)}finally{mc.drawImage=draw}
 },createCanvas,sheet,fonts,heroes);
 const c=scene('unrest'),ui=V.state('unrest',c),houses=c.settlement.houses;
 const match=(a,b)=>a.slice(0,4).every((v,k)=>v===b[k]);
 function at(rect,image,x){
   return calls.findIndex(a=>a.image===image&&match(a.rect,rect)&&(x==null||a.rect[4]===x));
 }
 function check(home,n,cap){
   const [x,y]=A.project(home.origin,c.cam);
   const base=at(I.rects[cap+2],sheet,x-50);
   assert(base>=0,'Column base missing at '+[x,y]);
   assert.equal(calls[base].rect[5],y-8);
   const top=at(I.rects[cap],sheet,x-54);
   if(!n){assert.equal(top,-1);return base}
   assert.equal(top,base+1);
   const topY=y-18-n*10;
   assert.equal(calls[top].rect[5],topY);
   const pieces=calls.filter(a=>a.image===sheet&&match(a.rect,I.rects[cap+1])&&a.rect[4]===x-42);
   assert.equal(pieces.length,n-1);
   for(let j=0;j<pieces.length;j++)assert.equal(pieces[j].rect[5],y-5-10*j);
   if(pieces.length)assert.equal(pieces.at(-1).rect[5],topY+I.rects[cap][3]);
   return base;
 }
 c.overlay='unrest';
 const sample=houses.slice(1,9);
 [0,10,49,50,69,70,89,100].forEach((v,i)=>sample[i].crime=v);
 hud(ctx,c,ui);
 const bases=sample.map((h,i)=>check(h,[0,1,4,5,6,7,8,10][i],[625,625,625,628,628,631,631,634][i]));
 const tower=at(extra.rects.G1139,patrols);
 assert(bases[2]<tower&&tower<bases[3],'The Watchpost must cover the rear pillar only');
 const guard=Services.travelers(c).find(p=>p.job.kind==='watchman');
 const k=extra.roles.watchman;
 const walker=at(extra.rects[[k,guard.dir,guard.frame%extra.cycles[k]].join(':')],patrols);
 assert(walker>bases.at(-1)&&walker<check(houses[10],8,631),'Walkers use street depth');
 const before=page.toBuffer('image/png');
 houses.reverse();hud(ctx,c,ui);houses.reverse();
 assert(before.equals(page.toBuffer('image/png')),'Census order changed the image');
 console.log('PASS aligned pillar caps, shaft joints, color bands, Watchpost and patrol depth, reversed census');
 c.cam=[c.cam[0]+2,c.cam[1]-3];
 const h=houses[5];
 h.healer=96;h.waterUntil=c.settlement.tick+1600;h.fire=900;
 for(const [key,n,frame] of [['water',10,637],['hygiene',9,625],['maintenance',9,634]]){
   c.overlay=key;hud(ctx,c,ui);check(h,n,frame);
 }
 c.overlay=null;hud(ctx,c,ui);
 assert(!calls.some(a=>a.image===sheet),'Pillar remained after closing overlay');
 console.log('PASS camera movement, water, hygiene, hazard columns and overlay dismissal');
}
run().catch(e=>{console.error(e);process.exitCode=1});
