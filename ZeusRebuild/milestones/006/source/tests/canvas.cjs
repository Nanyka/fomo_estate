const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=join(__dirname,'..');
async function load(){
 const ctx=vm.createContext({});
 for(const f of ['data/prices','data/atlas','data/terrain','data/arrival','data/walkers','data/district','src/athens','src/settlement','src/services','src/checkpoints','data/interface','data/fonts','src/lettering','src/hud'])
   vm.runInContext(readFileSync(join(root,f+'.js'),'utf8'),ctx,{filename:f+'.js'});
 const api=vm.runInContext('({Athens, ATLAS, ATHENS, PRICES, CHECKPOINTS, ARRIVAL, WALKERS, Settlement, DISTRICT, Services, scene, CityView, INTERFACE, FONTS})',ctx);
 const image=await loadImage(api.ATLAS.src);
 const render=api.Athens.renderer(image,createCanvas,await loadImage(api.WALKERS.src));
 const draw=state=>{
   const page=createCanvas(api.Athens.W,api.Athens.H);
   render(page.getContext('2d'),state);
   return page;
 };
 const hud=api.CityView.renderer(render,createCanvas,await loadImage(api.INTERFACE.src),await loadImage(api.FONTS.src));
 const drawCity=(state,ui)=>{
   const page=createCanvas(1024,768);
   hud(page.getContext('2d'),state,ui);
   return page;
 };
 return {...api,draw,drawCity,ctx,root};
}
module.exports={load,createCanvas,loadImage,root};
