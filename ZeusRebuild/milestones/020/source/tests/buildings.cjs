'use strict';
const fs=require('node:fs'),vm=require('node:vm');
const assert=require('node:assert/strict');
const {page}=require('./page.cjs'),{load}=require('./canvas.cjs');
async function run(){
 const {nodes:n,ctx,location,window:w}=page('buildings.html','');
 const {rows,levels,atlas}=vm.runInContext('BUILDINGS',ctx);
 const image=fs.readFileSync('data/building-plates.png');
 assert.equal(image.readUInt32BE(16),atlas.width);assert.equal(image.readUInt32BE(20),atlas.height);
 const choices=Array.from(rows).filter(r=>r.kind==='Construction');
 const zeus=choices.filter(r=>r.edition==='Zeus');
 assert.equal(rows.length,221);assert.equal(choices.length,127);assert.equal(zeus.length,81);
 assert.equal(levels.length,5);
 for(const [i,r] of rows.entries()){
   assert.equal(r.id,i);assert.equal(r.printed,i===50?10:i);
   assert.equal(r.stats.length,5);
   assert(r.stats.every(v=>v.length===10&&v.every(Number.isInteger)));
   assert(r.model&&r.name);
   if(r.housing)assert(r.housing.every(v=>v.length===21));
   if(r.kind==='Construction'){
     assert(r.source&&r.needs&&r.effect&&r.links.length,r.name);
     assert.equal(!!r.tool,['Partial','Playable'].includes(r.status));
     if(r.edition==='Zeus')assert(r.phase>=15&&r.phase<=21&&r.gate.source);
   }else assert(!r.tool&&r.status==='Reference');
   for(const id of r.links||[])assert(rows[id]&&id!==i,r.name);
   for(const test of r.tests||[])assert(fs.existsSync('tests/'+test+'.cjs'));
   const [x,y,width,height]=atlas.rects[r.image];
   assert(x>0&&y>0&&width>0&&height>0&&x+width<=atlas.width&&y+height<=atlas.height);
 }
 const {scene,CityView:V,Services,INDUSTRY}=await load(),s=scene('sandbox');
 const city=scene('athens'),state=V.state('athens',city);
 const buttons=new Set();
 for(let tab=0;tab<10;tab++){
   for(const {key} of V.items({...state,tab})){
     buttons.add(key);
     if(V.groups[key])for(const control of V.items({...state,tab,menu:key})){
       if(control.key.startsWith('pick:'))buttons.add(control.key.slice(5));
     }
   }
 }
 assert(buttons.has('infirmary')&&buttons.has('watch'));
 for(const r of zeus.filter(r=>r.tool)){
   const k=r.tool;
   assert.equal(buttons.has(k==='post'?'trading':k),r.opening==='On menu',r.name);
   assert.equal(Services.demand({kind:k,partner:k==='post'||k==='pier'})??0,r.stats[1][5],r.name+' staffing');
   if(k==='block')assert.equal(r.stats[1][0],3);
   else assert.equal(s.prices[k],r.stats[1][0],r.name+' cost');
 }
 assert.equal(zeus.filter(r=>r.opening==='On menu').length,20);
 assert.equal(rows[128].opening,'On menu');assert.equal(rows[128].gate.first,true);
 assert.deepEqual(zeus.filter(r=>r.tool).map(r=>r.tool).sort(),[...Object.keys(s.prices),'block'].sort());
 assert.equal(rows[10].name,'Abandoned Residence');assert.equal(rows[50].name,'Foundry');
 for(const [i,base,staff,cost,frame] of [[76,4,11,56,'G1062'],[124,2,6,32,'G1139'],[31,3,10,36,'G509']]){
   const r=rows[i];assert.equal(r.base,base);assert.equal(r.stats[1][5],staff);
   assert.equal(r.stats[1][0],cost);assert.equal(r.image,frame);
 }
 const tools={31:'wheat',32:'onion',33:'carrot',35:'vine',36:'olive',37:'grower',
              40:'sheep',41:'carder',44:'fishery',45:'urchin',46:'hunter'};
 for(const [i,tool] of Object.entries(tools)){
   assert.equal(rows[i].tool,tool);assert.equal(rows[i].opening,'Sandbox only');
   assert.equal(rows[i].status,'Partial');assert.equal(rows[i].gate.kind,'resource');
   assert(!rows[i].gate.first&&!rows[i].gate.second);
 }
 const industry={48:'mint',49:'masonry',50:'foundry',51:'timber',53:'winery',54:'press',55:'studio',56:'guild',135:'armory'};
 for(const [i,tool] of Object.entries(industry)){
   const r=rows[i];
   assert.equal(r.tool,tool);assert.equal(r.opening,'Sandbox only');
   assert.equal(r.phase,17);assert.equal(r.status,'Partial');assert(r.tests.includes('industry'));
   assert.equal(r.gate.first,false);assert.equal(r.gate.second,tool==='guild');
   assert.equal(r.name,INDUSTRY.names[tool]);assert.equal(r.base,2);
   for(const [level,stats] of r.stats.entries()){
     const {cost,staff}=INDUSTRY.levels[level][tool];
     assert.equal(cost,stats[0],r.name+' price');assert.equal(staff,stats[5],r.name+' staffing');
   }
 }
 const distribution={60:'pier',64:'great',70:'oil',72:'arms',73:'horse',133:'ranch'};
 for(const [i,tool] of Object.entries(distribution)){
   const r=rows[i];
   assert.equal(r.tool,tool);assert.equal(r.opening,'Sandbox only');
   assert.equal(r.phase,18);assert.equal(r.status,'Partial');assert(r.tests.includes('distribution'));
   assert(!buttons.has(tool));assert.equal(V.names[tool],r.name);
   assert.equal(r.gate.first,tool==='pier'?true:['oil','arms'].includes(tool)?null:false);
 }
 const residential={9:['elite',4,0,150],79:['gym',3,7,60],80:['stadium',5,45,320],122:['tax',2,8,40]};
 for(const [i,[tool,base,staff,cost]] of Object.entries(residential)){
   const r=rows[i];
   assert.equal(r.tool,tool);assert.equal(r.opening,'Sandbox only');
   assert.equal(r.phase,19);assert.equal(r.status,'Partial');assert(r.tests.includes('residential'));
   assert.equal(r.gate.first,false);assert.equal(r.gate.second,tool!=='stadium');
   assert.equal(r.base,base);assert.equal(r.stats[1][5],staff);assert.equal(r.stats[1][0],cost);
 }
 for(const i of [2,15,64,70,71,72,73,117,128,129])assert(rows[i].tests.includes('residential'));
 for(const r of rows.filter(r=>r.kind==='Housing stage'))assert(!r.note.includes('missing'));
 assert.equal(rows[64].gate.second,true);
 for(const i of [57,58,62,63,68,69,71])assert(rows[i].tests.includes('distribution'));
 for(const i of [76,124])assert(rows[i].gate.first&&rows[i].gate.second&&rows[i].tool&&rows[i].opening==='On menu');
 for(const i of [117,125,91])assert(!rows[i].gate.first&&rows[i].gate.second);
 assert.equal(rows[69].gate.first,null);assert.equal(rows[69].tool,'fleece');
 const csv=fs.readFileSync('buildings.csv','utf8').trimEnd().split(/\r?\n/);
 assert.equal(csv.length,222);
 for(const r of rows)assert(csv[r.id+1].startsWith(r.id+','+r.printed+','+r.name+','));
 console.log('PASS original staffing, 65 matched Mortal prices, known roadblock discrepancy and Athens opening menu');
 console.log('PASS 221 slots, five model tables, 81 Zeus and 46 Poseidon choices, dependencies and data export');
 const number=k=>Number(n.numbers.children[k].children[1].textContent);
 const ids=()=>n.results.children.map(el=>Number(el.dataset.slot));
 const search=q=>{n.search.value=q;n.search.oninput()};
 const change=(el,value)=>{el.value=value;el.onchange()};
 const jump=id=>{location.hash='#'+id;w.hashchange()};
 assert.equal(n.name.textContent,'Infirmary');assert.equal(n.try.href,'city.html#sandbox/infirmary');assert(!n.try.hidden);
 assert.equal(n.results.children.length,81);
 assert.deepEqual(n.statuses.children.map(el=>Number(el.children[0].textContent)),[81,21,45,0,15]);
 assert.equal(n.opening.textContent,'Enabled');assert.equal(n.next.textContent,'Enabled');
 assert.equal(number(1),56);change(n.difficulty,'4');assert.equal(number(1),105);
 change(n.difficulty,'1');
 search('watch post');assert.deepEqual(ids(),[124]);assert.equal(n.name.textContent,'Watchpost');
 search('wheat');assert.deepEqual(ids(),[31]);assert.equal(n.opening.textContent,'Locked');
 assert(!n.try.hidden);assert.equal(n.try.href,'city.html#sandbox/wheat');
 assert(n.links.children.some(el=>el.href==='#57'));
 search('fleece');assert([40,41,69].every(i=>ids().includes(i)));
 search('vineyard');assert.deepEqual(ids(),[35]);
 search('boar');assert.deepEqual(ids(),[46]);
 search('olive');assert([36,37,54,70].every(i=>ids().includes(i)));
 search('silver');assert.deepEqual(ids(),[48]);
 search('copper');assert.deepEqual(ids(),[50]);
 search('bronze');assert.deepEqual(ids().sort((a,b)=>a-b),[50,55,135]);
 search('olive press');assert.equal(n.try.href,'city.html#sandbox/press');
 search('artisan');assert.equal(n.try.href,'city.html#sandbox/guild');
 search('storage orders');assert.deepEqual(ids().sort((a,b)=>a-b),[57,58]);
 search('market');assert.deepEqual(ids().sort((a,b)=>a-b),[63,64]);
 search('dock');assert.equal(n.try.href,'city.html#sandbox/pier');
 search('horse');assert.deepEqual(ids().sort((a,b)=>a-b),[73,133]);
 for(const [query,id] of [['elite housing',9],['athlete',79],['competitor',80],['tax collector',122]]){
   search(query);assert.deepEqual(ids(),[id]);assert.equal(n.try.href,'city.html#sandbox/'+rows[id].tool);
 }
 search('wheat');jump(57);assert.equal(n.name.textContent,'Granary');
 assert.equal(n.try.href,'city.html#sandbox/granary');assert(!n.try.hidden);
 change(n.category,'Husbandry');assert(ids().every(id=>rows[id].category==='Husbandry'));
 change(n.episode,'first-no');assert.deepEqual(ids().sort((a,b)=>a-b),Object.keys(tools).map(Number));
 change(n.episode,'first-yes');assert.deepEqual(ids(),[39,42]);
 n.statuses.children[4].onclick();assert(!n.empty.hidden&&n.entry.hidden);
 n.reset.onclick();assert.equal(n.name.textContent,'Infirmary');
 change(n.episode,'first-live');assert.deepEqual(ids().sort((a,b)=>a-b),[69,70,71,72,119]);
 change(n.episode,'second-yes');assert([117,125,91].every(id=>ids().includes(id)));
 change(n.scope,'Poseidon');assert(n.episode.disabled&&n.permissions.hidden);assert.equal(ids().length,46);
 change(n.scope,'all');assert.equal(ids().length,221);
 n.statuses.children[5].onclick();assert.equal(ids().length,94);
 n.reset.onclick();change(n.scope,'all');
 for(const button of n.results.children){
   button.onclick();
   const r=rows[Number(button.dataset.slot)];
   assert.equal(n.name.textContent,r.name);assert.equal(location.hash,'#'+r.id);
   assert.equal(n.try.hidden,!r.tool);if(r.tool)assert.equal(n.try.href,'city.html#sandbox/'+r.tool);
   assert.equal(n.links.children.length,r.links?.length||0);
   assert.equal(n.permissions.hidden,!r.gate);assert.equal(number(1),r.stats[1][0]);
 }
 assert.equal(page('buildings.html','#31').nodes.name.textContent,'Wheat Farm');
 assert.equal(page('buildings.html','#84').nodes.name.textContent,rows[84].name);
 assert.equal(page('buildings.html','#999').nodes.name.textContent,'Infirmary');
 console.log('PASS building inventory filters, difficulty values, related records and every sandbox link');
}
run().catch(e=>{console.error(e);process.exitCode=1});
