const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=join(__dirname,'..');
async function load(){
 const ctx=vm.createContext({});
 for(const f of ['data/theseus','data/heroart','data/civic','data/prices','data/atlas','data/terrain','data/meadow','data/arrival','data/walkers','data/district','data/distribution','data/industry','data/husbandry','data/goods','data/housing','data/residential','src/housing','src/supplies','src/athens','src/settlement','src/services','data/safety','data/safetyart','src/safety','data/cropart','data/farmwalk','src/husbandry','data/industryart','data/industrywalk','data/guildart','src/industry','data/marketart','data/marketwalk','data/seaart','data/homeart','src/distribution','src/sea','src/residential','data/festart','data/gamewords','src/games','src/festivals','data/warart','data/forces','data/godart','data/shrineart','src/shrines','src/favor','src/military','src/checkpoints','data/interface','data/fonts','src/lettering','src/civic','src/hud','data/story','data/levels','data/frontart','src/frontpanels','src/opening','data/trade','src/trade','src/orders','data/events','data/minotaur','src/minotaur','src/events','data/champions','src/hero','src/champions','src/goals','src/advisors'])
   vm.runInContext(readFileSync(join(root,f+'.js'),'utf8'),ctx,{filename:f+'.js'});
 const api=vm.runInContext('({Athens,Military,Shrines,Favor,WARART,GODART,SHRINEART,FORCES,Festivals,Games,FESTART,GAMEWORDS, Residential,RESIDENTIAL,Distribution, DISTRIBUTION, Sea, SEAART,HOMEART, MARKETART, MARKETWALK, INDUSTRY, Industry, INDUSTRYWALK, INDUSTRYART, GUILDART, HUSBANDRY, Husbandry, FARMWALK, CROPART, SAFETY, SAFETYART, Safety, ATLAS, ATHENS, PRICES, CHECKPOINTS, ARRIVAL, WALKERS, Settlement, DISTRICT, Services, scene, place, buildStreet, CityView, INTERFACE, FONTS, Opening, STORY, LEVELS, TRADE, Trade, OrdersPanel, GOODS, Housing, Supplies, Goals, Advisors, EVENTS, MINOTAUR, Minotaur, Chronicle, Champions, CHAMPIONS, Hero, Civic, THESEUS, HEROART})',ctx);
 const image=await loadImage(api.ATLAS.src);
 const heroes=await loadImage(api.HEROART.src),champions=await loadImage(api.CHAMPIONS.src);
 const render=api.Athens.renderer(image,createCanvas,await loadImage(api.WALKERS.src),heroes,await loadImage(api.SAFETYART.src),await loadImage(api.CROPART.src),await loadImage(api.FARMWALK.src),await loadImage(api.INDUSTRYART.src),await loadImage(api.INDUSTRYWALK.src),await loadImage(api.GUILDART.src),await loadImage(api.MARKETART.src),await loadImage(api.MARKETWALK.src),await loadImage(api.SEAART.src),await loadImage(api.HOMEART.src),await loadImage(api.FESTART.src),await loadImage(api.WARART.src),await loadImage(api.SHRINEART.src),{image:await loadImage(api.GODART.src)},champions);
 const draw=state=>{
   const page=createCanvas(api.Athens.W,api.Athens.H);
   render(page.getContext('2d'),state);
   return page;
 };
 const sheet=await loadImage(api.INTERFACE.src),font=await loadImage(api.FONTS.src);
 const hud=api.CityView.renderer(render,createCanvas,sheet,font,heroes,champions);
 let opening;
 const drawOpening=async id=>{
   opening??=await api.Opening.renderer(createCanvas,loadImage,sheet,font);
   const page=createCanvas(1024,768);
   opening(page.getContext('2d'),api.Opening.state(id));
   return page;
 };
 const drawCity=(state,ui)=>{
   const page=createCanvas(1024,768);
   hud(page.getContext('2d'),state,ui);
   return page;
 };
 return {...api,draw,drawCity,drawOpening,ctx,root};
}
module.exports={load,createCanvas,loadImage,root};
