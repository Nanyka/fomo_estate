'use strict';
// Run the two pages' own scripts with lightweight DOM stand-ins and a real Canvas.
// This exercises event handlers and rendered pixels. Browser layout is a separate check.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const {Image,createCanvas}=require('@napi-rs/canvas');
process.chdir(path.join(__dirname,'..'));
function page(file,hash){
 const nodes={},window={},location={hash};
 function item(tag,id){
   const el=tag==='canvas'?createCanvas(838,738):{};
   return Object.assign(el,{
     tagName:tag.toUpperCase(),id,style:{},dataset:{},children:[],classList:{toggle(){}},hidden:false,
     getBoundingClientRect:()=>({width:419,height:369,left:10,top:25}),setPointerCapture(){},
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
 console.log('PASS reference and build selections, wipe, difference, history, scaled housing and road drags, cancel, undo, shortcuts and five-pixel pan');
}
test().catch(error=>{console.error(error.message,error.stack.slice(-680));process.exitCode=1});
