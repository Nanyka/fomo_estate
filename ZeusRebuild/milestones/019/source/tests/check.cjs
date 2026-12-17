'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {load,root,loadImage,createCanvas}=require('./canvas.cjs');
async function check(){
 const {draw,drawCity,CityView,Settlement,Athens:A,ATHENS:map,ATLAS:atlas,scene,CHECKPOINTS}=await load();
 assert.equal(map.tiles.length,228*228);
 assert.equal(map.flags.filter(f=>f&64).length,265);
 for(const id of new Set(map.tiles))if(id)assert(atlas.rects['T'+id]);
 const {cell,create,commit,preview,undo}=A;
 const s=create([106,284]),home=cell(155,155);
 for(let y=155;y<175;y++)for(let x=155;x<=159;x++){
   const i=cell(x,y);assert.equal(A.locate(...A.project(i,s.cam),s.cam),i);
 }
 const row=preview(s,'house',home,cell(155,174),true);
 assert.equal(row.objects.length,10);assert.equal(row.total,150);assert.equal(s.money,15000);
 assert(commit(s,row));assert.equal(s.money,14850);assert.equal(s.occupied.size,40);
 assert(!commit(s,row));assert.equal(preview(s,'house',home).total,0);
 undo(s);assert.equal(s.money,15000);assert.equal(s.occupied.size,0);
 assert.equal(preview(s,'house',cell(157,155)).total,0);
 assert.equal(scene('ghost').preview.total,15);
 assert.equal(scene('drag').money,15000);
 assert.equal(scene('rows').money,14700);
 assert.equal(scene('rows').occupied.size,80);
 const market=scene('trade');
 assert.equal(market.money,15000-40-16-160);
 assert.equal(market.occupied.size,16+18);
 assert.equal(preview(market,'food',cell(155,145)).total,0);
 undo(market);undo(market);
 assert.equal(preview(market,'food',cell(156,148)).total,16);
 assert.equal(preview(market,'food',cell(157,148)).total,0);
 // Crossing an existing road connects both edges, and leaves that road intact on undo.
 const street=cell(157,159);
 const cross=preview(s,'road',cell(153,159),cell(160,159));
 assert.equal(cross.total,14);
 assert.equal(A.roadFrame(s,street),'T897');
 assert(commit(s,cross));assert.equal(s.money,14986);assert.equal(s.roads.size,7);
 assert.equal(A.roadFrame(s,street),'T914');draw(s);
 assert(!commit(s,cross));
 assert.equal(preview(s,'road',cell(160,159),cell(153,159)).message,'Road already built');
 undo(s);assert.equal(A.roadFrame(s,street),'T897');assert.equal(s.roads.size,0);
 const route=()=>preview(s,'road',home,cell(155,160));
 assert.equal(route().total,12);
 assert(commit(s,route()));assert.equal(preview(s,'house',home).total,0);
 assert(commit(s,preview(s,'agora',cell(153,155))));
 assert.equal(s.money,14948);draw(s);
 undo(s);assert.equal(s.roads.size,6);undo(s);assert.equal(s.money,15000);
 assert(commit(s,preview(s,'house',home)));
 assert.equal(route().message,'Road blocked');assert(!commit(s,route()));
 assert.equal(s.roads.size,0);assert.equal(s.money,14985);
 // First bend hits the house. The other route around the corner is clear.
 const bend=preview(s,'road',cell(153,155),cell(156,158));
 assert.equal(bend.total,14);assert(commit(s,bend));
 assert.equal(A.roadFrame(s,cell(153,158)),'T901');
 undo(s);undo(s);
 s.money=10;assert.equal(route().message,'Not enough drachmas');
 assert(!commit(s,route()));assert.equal(s.money,10);
 assert.equal(s.roads.size,0);
 const edge=create([3,308]);
 for(const tool of ['road','house','agora','food','post']){
  edge.preview=preview(edge,tool,A.locate(479,480,edge.cam));draw(edge);
 }
 const scenes=CHECKPOINTS.filter(t=>t.camera);
 for(const test of scenes){
  const state=scene(test.id);
  const ui=CityView.state(test.id,state);if(test.id==='athens')ui.paused=true;
  const photo=test.hud?drawCity(state,ui):draw(state);
  assert.equal(photo.width,test.hud?1024:838);assert.equal(photo.height,test.hud?768:738);
  if(test.hud||test.id==='ghost'){
    const raw=await loadImage(path.join(root,'reference',(test.source||test.id)+'.png'));
    const original=createCanvas(1024,768).getContext('2d');original.drawImage(raw,0,0);
    const [x,y,w,h]=test.region;
    const rendered=photo.getContext('2d').getImageData(x,y,w,h).data;
    const native=original.getImageData(x,y+(test.hud?0:30),w,h).data;
    let exact=0,close=0;
    for(let i=0;i<rendered.length;i+=4){
     const delta=Math.abs(rendered[i]-native[i])+Math.abs(rendered[i+1]-native[i+1])+Math.abs(rendered[i+2]-native[i+2]);
     if(delta===0)exact++;
     if(delta<=30)close++;
    }
    if(test.id==='patrol')assert(close>=.998*w*h,'Minotaur pose, transparency or meadow changed');
    if(test.hud){
     assert.equal(Settlement.status(state).population,['Campaign','Mythology'].includes(test.kind)||test.id==='orders'?160:['athens','store','agoras'].includes(test.id)?0:74);
     assert.equal(state.money,test.id==='knossos'?14124:['minotaur','patrol'].includes(test.id)?13423:['orders','rubble'].includes(test.id)?13343:test.id==='store'?14494:test.id==='agoras'?14454:test.id==='athens'?15000:test.id==='philosophy'?14288:14214);
     if(test.kind==='Campaign'||test.id==='rubble')assert.equal(exact,w*h,test.id+' panel changed');
     const threshold=['store','agoras'].includes(test.id) ? .985 : .90;
     assert(exact>threshold*w*h,'The complete '+test.id+' view no longer matches the original');
    }else assert.equal(exact,w*h,'Housing preview color mask changed');
  }
 }
 for(const file of ['city.html','play.html']){
  const app=fs.readFileSync(path.join(root,file),'utf8');
  for(const match of app.matchAll(/(?:src|href)="([^"]+)"/g))assert(fs.existsSync(path.join(root,match[1].split('#')[0])));
  assert(!/reference\/|milestones\/|https?:|fetch\(/.test(app));
  for(const match of app.matchAll(/<script src="(src\/[^"]+)"/g)){
   const script=fs.readFileSync(path.join(root,match[1]),'utf8');
   assert(!/reference\/|milestones\/|https?:|fetch\(|Zeus\.exe|eZeus/i.test(script),match[1]);
  }
 }
 console.log('PASS '+scenes.length+' scenes, full city window, tint, road routing, crossings, placement, occupancy, undo and local dependencies');
}
check().catch(e=>{console.error(e.message,e.stack?.slice(-460));process.exitCode=1});
