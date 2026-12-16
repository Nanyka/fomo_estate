'use strict';
// Run the pages' own scripts with lightweight DOM stand-ins and a real Canvas.
// This exercises event handlers and rendered pixels. Browser layout is a separate check.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const {Image,createCanvas}=require('@napi-rs/canvas');
process.chdir(path.join(__dirname,'..'));
function page(file,hash){
 const nodes={},window={},location={hash};
 function item(tag,id){
   const el=tag==='canvas'?createCanvas(...(id==='city'?[1024,768]:[838,738])):{};
   return Object.assign(el,{
     tagName:tag.toUpperCase(),id,style:{},dataset:{},children:[],classList:{toggle(){}},hidden:false,
     getBoundingClientRect:()=>({width:id==='city'?512:419,height:id==='city'?384:369,left:10,top:25}),setPointerCapture(){},focus(){},
     setAttribute(k,v){this[k]=v},append(...a){for(const x of a){this.children.push(x);if(x.id)nodes[x.id]=x}}
   });
 }
 const html=fs.readFileSync(file,'utf8');
 for(const m of html.matchAll(/<([a-z0-9]+)\b[^>]*? id="([^"]+)"/g))nodes[m[2]]=item(m[1],m[2]);
 if(nodes.modes){
   for(const mode of ['pair','split','diff']){
     const b=item('button');b.dataset.mode=mode;nodes.modes.append(b);
   }
   nodes.wipe.value='50';
 }
 const document={getElementById:id=>nodes[id],createElement:tag=>item(tag),addEventListener(k,f){this[k]=f}};
 window.addEventListener=(k,f)=>{window[k]=f};
 const frames=new Map();let frameId=0,now=0;
 window.requestAnimationFrame=f=>{frames.set(++frameId,f);return frameId};
 window.cancelAnimationFrame=id=>frames.delete(id);
 window.advance=ms=>{
   for(;ms>=0;ms-=250){
     now+=Math.min(ms,250);
     const queue=[...frames.values()];frames.clear();
     assert(queue.length<=1,'Only one animation loop should run');
     for(const frame of queue)frame(now);
     if(ms<=250)break;
   }
 };
 const ctx=vm.createContext({document,window,location,Image,console,setTimeout:()=>0,clearTimeout(){}});
 for(const m of html.matchAll(/<script src="([^"]+)"/g))vm.runInContext(fs.readFileSync(m[1],'utf8'),ctx,{filename:m[1]});
 return {nodes,document,window,location,ctx};
}
async function wait(condition,reason){
 for(let i=0;i<500;i++){
   if(condition())return;
   await new Promise(resolve=>setTimeout(resolve,10));
 }
 throw Error('Timed out waiting for '+reason);
}
async function test(){
 const {nodes:n,window,location,ctx}=page('index.html','');
 const history=vm.runInContext('HISTORY',ctx);
 assert.equal(n.sceneName.textContent,'Opening terrain');
 for(const build of history.builds)for(const step of history.scenes){
   location.hash='#compare/'+build.id+'/'+step.id;window.hashchange();
   await wait(()=>n.frames.style.visibility==='visible'||n.error.textContent,'picture '+step.id);
   assert.equal(n.error.textContent,'');
   const score=build.results[step.id];
   assert.equal(n.stats.hidden,!score);
   if(score){
     assert.equal(n.original.width,score.region[2]);
     n.modes.children[1].onclick();assert(!n.single.hidden);
     n.wipe.value='25';n.wipe.oninput();assert.equal(n.grip.style.left,'25%');
     n.modes.children[2].onclick();assert(n.wipe.hidden);
     assert.equal(n.mix.width,n.original.width);
     n.modes.children[0].onclick();assert(!n.b.hidden);
   }else assert(n.b.hidden);
 }
 location.hash='#progress';window.hashchange();assert(!n.progress.hidden);
 assert(n.tableRows.innerHTML.includes('Opening terrain'));
 const game=page('play.html','#empty'),g=game.nodes;
 await wait(()=>g.map.onpointerup,'interactive map');
 const point=(x,y)=>({clientX:10+x*.5,clientY:25+y*.5,pointerId:1,button:0});
 // Original housing street at half CSS size.
 const down=point(779,405),up=point(209,690);
 g.map.onpointerdown(down);g.map.onpointermove(up);
 assert(g.quote.textContent.includes('150 Dr'));
 g.map.onpointercancel();assert.equal(g.coins.textContent,'15,000 Dr');
 g.map.onpointerdown(down);g.map.onpointerup(up);
 assert.equal(g.coins.textContent,'14,850 Dr');
 assert.equal(g.plots.textContent,'10 vacant plots');
 g.undo.onclick();assert.equal(g.coins.textContent,'15,000 Dr');
 for(const stage of ['entry','rows','ghost','trade','drag','row','empty']){
   g.scene.value=stage;g.scene.onchange();g.reset.onclick();
   assert(g.back.href.includes('index.html#compare/'));
 }
 const click=p=>{g.map.onpointerdown(p);g.map.onpointerup(p)};
 const key=key=>game.document.onkeydown({key,target:g.map,preventDefault(){}});
 const end=point(629,480);
 g['choose-road'].onclick();
 assert.equal(g['choose-pan']['aria-pressed'],'false');
 g.map.onpointerdown(down);g.map.onpointermove(end);
 assert.equal(g.quote.textContent,'6 × 2 Dr = 12 Dr');
 assert.equal(g.coins.textContent,'15,000 Dr');
 g.map.onpointercancel();assert.equal(g.coins.textContent,'15,000 Dr');
 g.map.onpointerdown(down);g.map.onpointerup(point(-8,480));
 assert.equal(g.coins.textContent,'15,000 Dr');
 click(down);assert.equal(g.coins.textContent,'14,998 Dr');
 click(down);assert.equal(g.toast.textContent,'Road already built');
 assert.equal(g.coins.textContent,'14,998 Dr');
 g.map.onpointerdown(down);g.map.onpointerup(end);
 assert.equal(g.coins.textContent,'14,988 Dr');
 key('z');assert.equal(g.coins.textContent,'14,998 Dr');
 key('z');assert.equal(g.coins.textContent,'15,000 Dr');
 g['choose-pan'].onclick();click(down);
 assert.match(g.toast.textContent,/Drag to pan/);
 const pixels=x=>g.map.getContext('2d').getImageData(x,300,90,90).data;
 const original=pixels(390);
 g.map.onpointerdown(down);g.map.onpointerup(point(784,405));
 assert.deepEqual(pixels(395),original);
 assert.equal(g.coins.textContent,'15,000 Dr');
 // Opening terrain starts in navigation mode. R switches to construction.
 g.scene.value='entry';g.scene.onchange();
 assert.equal(g['choose-pan']['aria-pressed'],'true');
 key('R');assert.equal(g['choose-road']['aria-pressed'],'true');
 click(point(419,405));assert.equal(g.toast.textContent,'Road blocked');
 click(point(419,375));assert.equal(g.coins.textContent,'14,998 Dr');
 key('p');assert.equal(g['choose-pan']['aria-pressed'],'true');
 const road=page('play.html','#road').nodes;
 await wait(()=>road.map.onpointerup,'road shortcut');
 assert.equal(road['choose-road']['aria-pressed'],'true');
 // The replay, keyboard pause, follow, camera and speed use the same event handlers as play.html.
 const live=page('play.html','#arrivals'),m=live.nodes,advance=live.window.advance;
 await wait(()=>m.map.onpointerup,'population view');
 assert.equal(m.scene.value,'arrivals');
 assert.equal(m.coins.textContent,'14,955 Dr');assert.equal(m.population.textContent,'0');
 advance(0);advance(4000);assert.equal(m.clock.textContent,'Feb 800 BC');
 m.follow.onclick();assert.equal(m.follow['aria-pressed'],'true');
 advance(1000);assert.match(m.motion.textContent,/12 on the way/);
 m.map.onpointerdown(down);m.map.onpointerup(point(784,405));
 assert.equal(m.follow['aria-pressed'],'false');
 m.pause.onclick();assert.equal(m.pause.textContent,'Resume');
 advance(30000);assert.equal(m.population.textContent,'0');
 live.document.onkeydown({key:' ',target:m.map,preventDefault(){}});
 m.speed.onclick();assert.equal(m.speed.textContent,'2×');
 advance(0);advance(5000);assert.equal(m.population.textContent,'12');
 assert.equal(m.plots.textContent,'0 vacant plots');
 m.speed.onclick();advance(3500);
 assert.equal(m.population.textContent,'24');assert.equal(m.clock.textContent,'Apr 800 BC');
 assert(m.follow.disabled);assert.equal(m.motion.textContent,'All huts full');
 m.reset.onclick();assert.equal(m.population.textContent,'0');assert.equal(m.speed.textContent,'1×');
 advance(0);advance(5100);m.undo.onclick();advance(30000);
 assert.equal(m.population.textContent,'0');assert.equal(m.coins.textContent,'15,000 Dr');
 m.scene.value='empty';m.scene.onchange();
 m.map.onpointerdown(down);m.map.onpointerup(up);
 advance(0);advance(50000);
 assert.equal(m.population.textContent,'80');assert.equal(m.coins.textContent,'14,850 Dr');
 m.map.onpointermove(down);assert.match(m.coords.textContent,/8.8 residents/);
 live.location.hash='#huts';live.window.hashchange();assert.equal(m.population.textContent,'12');
 const district=page('play.html','#delivery'),q=district.nodes,step=district.window.advance;
 await wait(()=>q.map.onpointerup,'food distribution');
 assert.equal(q.scene.value,'delivery');
 assert.equal(q.population.textContent,'160');
 assert.equal(q.shacks.textContent,'0');assert.equal(q.supplies.hidden,false);
 q.toMarket.onclick();assert.equal(q.building.textContent,'Food Vendor');
 assert.equal(q.buyFood.hidden,false);
 q.buyFood.onclick();assert.equal(q.buyFood.textContent,'Resume buying food');
 q.buyFood.onclick();assert.equal(q.buyFood.textContent,'Stop buying food');
 q.closeInfo.onclick();assert(q.inspect.hidden);
 q.reset.onclick();step(0);step(4000);
 assert.equal(q.marketUnits.textContent,'100');
 step(5000);assert.equal(q.shacks.textContent,'7');
 assert.equal(q.marketUnits.textContent,'0');
 const first=point(509,375);
 q.map.oncontextmenu({...first,preventDefault(){}});
 assert.equal(q.building.textContent,'Shack');
 assert.match(q.details.textContent,/8.16 residents/);
 assert.equal(q.inspect.hidden,false);
 step(10000);assert.equal(q.population.textContent,'188');assert.match(q.details.textContent,/12.16 residents/);
 q.toDairy.onclick();assert.equal(q.building.textContent,'Dairy');
 assert.match(q.details.textContent,/4.4 goats/);
 q.toGranary.onclick();assert.equal(q.building.textContent,'Granary');
 q.toHomes.onclick();assert.equal(q.building.textContent,'Shack');
 q['choose-goat'].onclick();assert(!q.findMeadow.hidden);assert(q.inspect.hidden);
 q.findMeadow.onclick();q.map.onpointermove(point(419,345));assert.equal(q.quote.textContent,'Build another Dairy');
 q.scene.value='supply';q.scene.onchange();step(0);
 assert.equal(q.granaryUnits.textContent,'100');
 q.follow.onclick();step(1000);assert.equal(q.follow['aria-pressed'],'true');
 q.scene.value='dairy';q.scene.onchange();step(0);step(1000);assert.match(q.motion.textContent,/Goatherd/);
 q.scene.value='fountains';q.scene.onchange();assert.equal(q.pause.textContent,'Resume');
 assert.equal(q.coins.textContent,'14,590 Dr');
 q.scene.value='granary';q.scene.onchange();assert.equal(q.coins.textContent,'14,494 Dr');
 // City controls must use the same scaled pointer coordinates as the map.
 const win=page('city.html','#philosophy'),city=win.nodes.city;
 await wait(()=>city.onpointerup||win.nodes.reason.textContent,'city interface');
 assert(!win.nodes.reason.textContent,win.nodes.reason.textContent);
 const tap=(x,y)=>{const p=point(x,y);city.onpointerdown(p);city.onpointerup(p)};
 const press=(key,ctrlKey=false)=>win.document.onkeydown({key,ctrlKey,preventDefault(){}});
 const start=id=>{win.location.hash='#'+id;win.window.hashchange()};
 const status=()=>city['aria-label'];
 const image=()=>city.toBuffer('image/png');
 assert.match(status(),/Mar 800 BC, 74 people, 14288 drachmas/);
 tap(577,425);assert.match(status(),/College/);
 // Tile centers use the native city viewport offset of 30 px.
 tap(689,210);assert.match(status(),/14288 drachmas/); // One edge falls on the road.
 tap(659,195);assert.match(status(),/14238 drachmas/);
 tap(917,344);tap(577,451);assert.match(status(),/Podium/);
 tap(299,495);assert.match(status(),/14214 drachmas/);
 tap(1003,454);assert.match(status(),/14238 drachmas/);
 press('z');assert.match(status(),/14288 drachmas/);
 tap(912,399);tap(578,425);assert.match(status(),/Drama School/);
 tap(912,399);tap(578,450);assert.match(status(),/Theater/);
 press('Escape');
 for(let i=0;i<11;i++){press('1234567890-'[i]);assert(status().includes(vm.runInContext('CityView.tabs['+i+']',win.ctx)))}
 press('7');tap(945,58);const overlay=image();press(' ');assert(!image().equals(overlay));press(' ');assert(image().equals(overlay));
 const radar=image();press('Tab');assert(!image().equals(radar));press('Tab');assert(image().equals(radar));
 tap(14,12);tap(99,38);assert.equal(win.location.hash,'#entry');win.window.hashchange();
 press('p');assert.match(status(),/Paused/);
 const sweep=(x,y,a,b)=>{city.onpointerdown(point(x,y));city.onpointermove(point(a,b));city.onpointerup(point(a,b))};
 sweep(600,150,360,120); // Camera [106,284]
 tap(916,349);assert.match(status(),/Common Housing/);
 sweep(779,435,209,720);assert.match(status(),/14850 drachmas/);
 press('z');assert.match(status(),/15000 drachmas/);
 tap(900,454);assert.match(status(),/Road/);
 sweep(779,435,629,510);assert.match(status(),/14988 drachmas/);
 tap(937,451);assert.match(status(),/Roadblock/);tap(779,435);
 tap(971,451);assert.match(status(),/Clear Land/);tap(779,435);
 press('Escape');press('F2',true);win.window.advance(0);win.window.advance(3000);
 const saved=image();tap(902,205);assert(!image().equals(saved));press('F2');city.onpointerleave();win.window.advance(25);assert(image().equals(saved));
 start('culture');win.window.advance(0);win.window.advance(12000);
 assert.match(status(),/7 hovels/);press('p');const paused=image();win.window.advance(2000);assert(paused.equals(image()));
 tap(143,10);tap(192,40);assert(!paused.equals(image()));tap(180,230);
 press('1');tap(913,341);assert.match(status(),/Common Housing/);
 city.oncontextmenu({...point(700,300),preventDefault(){}});assert.doesNotMatch(status(),/Common Housing/);
 q.scene.value='culture';q.scene.onchange();step(0);step(12000);q.toHomes.onclick();
 assert.equal(q.building.textContent,'Hovel');assert.match(q.details.textContent,/Philosophy/);
 console.log('PASS city menu, College, Podium, Drama, scaled multi-lot drag, radar, bookmarks, coverage, housing and pause');
 console.log('PASS delivery, purchases, building inspection, job tracking, district and pasture controls');
 console.log('PASS follow, pause, speed, clock, resident counts, canceling active parties and filling a player-built row');
 console.log('PASS reference and build selections, wipe, difference, history, scaled housing and road drags, cancel, undo, shortcuts and five-pixel pan');
}
test().catch(error=>{console.error(error.message,error.stack.slice(-680));process.exitCode=1});
