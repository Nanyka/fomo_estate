'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {load,root}=require('./canvas.cjs');
async function check(){
 const {draw,Athens:A,ATHENS:map,ATLAS:atlas,scene,CHECKPOINTS}=await load();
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
 const edge=create([3,308]);
 for(const tool of ['house','agora','food','post']){
  edge.preview=preview(edge,tool,A.locate(479,480,edge.cam));draw(edge);
 }
 for(const test of CHECKPOINTS)if(test.camera){
  const photo=draw(scene(test.id));
  assert.equal(photo.width,838);assert.equal(photo.height,738);
 }
 const app=fs.readFileSync(path.join(root,'play.html'),'utf8');
 for(const match of app.matchAll(/(?:src|href)="([^"]+)"/g))assert(fs.existsSync(path.join(root,match[1].split('#')[0])));
 assert(!/reference\/|milestones\/|https?:|fetch\(/.test(app));
 console.log('PASS map, prices, six scenes, placement, occupancy, undo, boundaries and local dependencies');
}
check().catch(e=>{console.error(e);process.exitCode=1});
