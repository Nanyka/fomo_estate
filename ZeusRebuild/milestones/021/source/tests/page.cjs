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
     replaceChildren(...items){this.children=[];this.append(...items)},
     tagName:tag.toUpperCase(),id,style:{},dataset:{},children:[],classList:{toggle(){}},hidden:false,
     getBoundingClientRect:()=>({width:id==='city'?512:419,height:id==='city'?384:369,left:10,top:25}),setPointerCapture(){},focus(){},
     getAttribute(k){return this[k]},setAttribute(k,v){this[k]=v},append(...a){for(const x of a){this.children.push(x);if(x.id)nodes[x.id]=x}}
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
 const sounds=[];
 class Audio{
   constructor(src){this.src=src;this.playing=false;this.currentTime=0;sounds.push(this)}
   play(){this.playing=true;return Promise.resolve()}
   pause(){this.playing=false}
 }
 window.history={replaceState(_data,_name,hash){location.hash=hash}};
 const ctx=vm.createContext({document,window,location,Audio,Image,console,setTimeout:()=>0,clearTimeout(){}});
 for(const m of html.matchAll(/<script src="([^"]+)"/g))vm.runInContext(fs.readFileSync(m[1],'utf8'),ctx,{filename:m[1]});
 return {nodes,document,window,location,ctx,sounds};
}
async function wait(condition,reason){
 for(let i=0;i<500;i++){
   if(condition())return;
   await new Promise(resolve=>setTimeout(resolve,10));
 }
 throw Error('Timed out waiting for '+reason);
}
module.exports={page,wait};
