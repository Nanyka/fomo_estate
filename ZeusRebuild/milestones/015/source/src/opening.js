'use strict';
// The front end runs on an 800 x 600 surface. The city has a separate 1024 x 768 renderer.
const Opening=(()=>{
 const screens=['title','leader','menu','campaign','briefing'];
 const u=STORY.ui,ep=STORY.episode;
 const state=(screen='title')=>({
   screen,leader:screen==='title'?'':'Kleon',level:0,selected:STORY.athens,hover:null,pressed:null,
   inCity:false,dialog:null,frame:screen==='title'||screen==='campaign'?3:0,caret:false,muted:false,focus:null
 });
 const labels={
   title:{zeus:[179,93],poseidon:[527,93],editor:[135,281],website:[571,377],quit:[133,519]},
   menu:{adventures:[542,251],custom:[508,280],tutorials:[603,515],roster:[53,545]}
 };
 const extras={leader:{choose:[259,307,115,24],continue:[457,307,88,26]},
   campaign:{begin:[156,429,150,29]},briefing:{city:[539,478,107,30]}};
 function hit(s,x,y){
   if(s.dialog)return 'dismiss';
   const screen=s.screen;
   if(screen==='campaign'&&x>=32&&x<304&&y>=154&&y<154+16*STORY.adventures.length)
     return 'row'+Math.floor((y-154)/16);
   for(const [key,[a,b,w,h]] of [...Object.entries(FrontPanels.buttons[screen]),...Object.entries(extras[screen]||{})])
     if(x>=a&&x<a+w&&y>=b&&y<b+h)return key;
   return null;
 }
 function wrap(str,width,firstWidth=width){
   // The supplied episode uses double spaces between sentences.
   const lines=[];
   let line='';
   for(const token of str.match(/\s*\S+/g)||[]){
     if(line&&Lettering.width(line+token,'largeWhite')>(lines.length?width:firstWidth)){
       lines.push(line);line=token.trimStart();
     }else line+=token;
   }
   if(line)lines.push(line);
   return lines;
 }
 function banner(s){
   if(s.dialog)return s.dialog.join('. ');
   if(s.screen==='title')return 'Play Zeus. Press Enter to begin.';
   if(s.screen==='leader')return u.leader+'. '+s.leader;
   if(s.screen==='menu')return s.leader+'. Adventures. Press Enter to choose an adventure.';
   if(s.screen==='campaign')return u.chooseAdventure+'. '+STORY.adventures[s.selected].title+'. Use arrows and Enter.';
   return ep.title+'. '+ep.goals.map(g=>g.label).join('. ')+'. '+u.level+' '+STORY.difficulties[s.level]+'. '+u.city;
 }
 async function renderer(create,decode,sheet,font){
   const menu=create(800,600),p=menu.getContext('2d');
   const [art,...sources]=await Promise.all([FRONTART.src,...screens.map(k=>FRONTART.images[k])].map(decode));
   const backgrounds={};
   function backdrop(name){
     if(backgrounds[name])return backgrounds[name];
     const surface=create(800,600),g=surface.getContext('2d');
     g.drawImage(sources[screens.indexOf(name)],-112,-84);
     // These backdrop JPEGs were presented in the original 16-bit display mode.
     const pixels=g.getImageData(0,0,800,600),rgba=pixels.data;
     for(let i=0;i<rgba.length;i+=4){
       rgba[i]=FRONTART.rb[rgba[i]>>3];rgba[i+1]=FRONTART.green[rgba[i+1]>>2];
       rgba[i+2]=FRONTART.rb[rgba[i+2]>>3];
     }
     g.putImageData(pixels,0,0);backgrounds[name]=surface;return surface;
   }
   function sprite(key,x,y){
     const [a,b,w,h]=FRONTART.rects[key];
     p.drawImage(art,a,b,w,h,x,y,w,h);
   }
   const text=(str,x,y,style='bar',align='left')=>Lettering.draw(p,font,str,x,y,style,align);
   const center=(str,x,y,style)=>text(str,x,y,style,'center');
   function render(ctx,s){
     const name=s.screen;
     p.drawImage(backdrop(name),0,0);
     if(name==='title'){
       sprite('zeus'+(s.frame%4),150,0);sprite('poseidon'+(s.frame%3),520,12);
     }else if(name==='menu'||name==='campaign')sprite('zeus'+(s.frame%4),15,15);
     const hot=s.hover||s.focus;
     FrontPanels.draw(p,sheet,name,hot,s.pressed);
     if(labels[name])for(const [key,[x,y]] of Object.entries(labels[name])){
       const move=s.pressed===key&&hot===key?1:0;
       text(u[key==='roster'?'return':key],x+move,y+move);
     }
     if(name==='leader'){
       text(u.leader,240,229,'display');
       const w=text(s.leader,256,273,'largeWhite');
       if(s.caret){p.fillStyle='#cee7ed';p.fillRect(257+w,274,1,16)}
       text(u.chooseName,264,313);text(u.continue,462,312);
     }else if(name==='menu'){
       const face=Lettering.width(s.leader,'display')<=356?'display':'bar';
       center(s.leader,398,face==='display'?29:36,face);
     }else if(name==='campaign'){
       const item=STORY.adventures[s.selected];
       sprite(FRONTART.illustrations[s.selected],374,25);
       text(u.adventures,86,105,'display');text(u.chooseAdventure,32,139,'button');
       STORY.adventures.forEach((v,i)=>text(v.title,46,155+16*i,s.selected===i?'largeWhite':hot==='row'+i?'largeGold':'list'));
       text(u.begin,164,435);center(item.heading,574,382,'largeGold');
       wrap(item.description,368).forEach((line,i)=>text(line,384,405+16*i,'largeWhite'));
     }else if(name==='briefing'){
       text(STORY.adventures[STORY.athens].title,198,67,'display');
       text(ep.title,96,99);text(u.goal,131,121);
       ep.goals.forEach((goal,i)=>text(goal.label,131,147+i*20,'largeWhite'));
       let y=266;
       for(const paragraph of ep.paragraphs){
         wrap(paragraph,560,530).forEach((line,i)=>{text(line,i===0?154:104,y,'largeWhite');y+=16});
       }
       text(u.level,230,484);text(STORY.difficulties[s.level],374,484);text(u.city,546,484);
     }
     if(s.dialog){
       FrontPanels.panel(p,sheet,160,236,480,128);
       center(s.dialog[0],400,252,'bar');
       center(s.dialog[1],400,280,'largeWhite');
       center(s.dialog[2]||'Click to continue',400,324,'button');
     }
     ctx.imageSmoothingEnabled=false;
     ctx.drawImage(menu,0,0,1024,768);
   }
   return render;
 }
 return {state,hit,renderer,banner,screens,wrap};
})();
