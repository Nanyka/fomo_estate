'use strict';
// Front end controls and tiled panels use the game's 800 x 600 coordinate system.
// The two title frames, leader banner and right campaign frame are part of the art.
const FrontPanels=(()=>{
 const buttons={
   title:{zeus:[93,90,256,25],poseidon:[453,90,256,25],editor:[117,278,256,25],
          website:[521,374,256,25],quit:[28,516,256,25]},
   leader:{name:[240,268,320,32],choose:[375,306,25,25],continue:[544,309,27,27]},
   menu:{adventures:[480,248,224,25],custom:[480,277,224,25],tutorials:[533,512,224,25],roster:[12,542,224,25]},
   campaign:{up:[306,152,39,26],down:[306,334,39,26],cancel:[26,432,39,26],begin:[304,432,27,27]},
   briefing:{harder:[190,482,17,17],easier:[207,482,17,17],city:[644,480,27,27]}
 };
 const icons={continue:268,up:332,down:336,cancel:328,begin:268,harder:576,easier:578,city:268};
 function stamp(ctx,sheet,id,x,y){
   const [u,v,w,h]=INTERFACE.rects[id];
   ctx.drawImage(sheet,u,v,w,h,x,y,w,h);
 }
 function stripe(ctx,sheet,start,x,y,w){
   for(let i=0;i<w;i+=16)stamp(ctx,sheet,start+(i===0?0:i===w-16?2:1),x+i,y);
 }
 // Outer panels repeat ten center tiles, inset fields repeat five. Border
 // corners come from the first and last column and row of the same sheet.
 function panel(ctx,sheet,x,y,w,h,inset=false){
   const size=inset?7:12,start=inset?484:340;
   const index=(i,span)=>i===0?0:i===span-16?size-1:1+(i/16-1)%(size-2);
   for(let j=0;j<h;j+=16){
     const base=start+size*index(j,h);
     for(let i=0;i<w;i+=16)stamp(ctx,sheet,base+index(i,w),x+i,y+j);
   }
 }
 function draw(ctx,sheet,screen,hover,pressed){
   if(screen==='leader'){
     panel(ctx,sheet,208,220,384,128);
     panel(ctx,sheet,240,268,320,32,true);
   }else if(screen==='campaign'){
     panel(ctx,sheet,8,92,352,384);
     panel(ctx,sheet,32,152,272,208,true);
     panel(ctx,sheet,308,184,32,144,true);
   }else if(screen==='briefing'){
     panel(ctx,sheet,80,60,640,464);
     stripe(ctx,sheet,604,88,114,624);
     panel(ctx,sheet,96,136,608,80,true);
     panel(ctx,sheet,96,244,608,224,true);
     for(let i=0;i<3;i++)stamp(ctx,sheet,608,107,147+20*i);
   }
   for(const [key,[x,y,w]] of Object.entries(buttons[screen])){
     const hot=key===hover,down=hot&&key===pressed;
     if(screen==='title'||screen==='menu'){
       stripe(ctx,sheet,hot?208:205,x,y,w);
     }else if(key==='choose'){
       // Four overlapping corners enclose the 25-pixel random name control.
       const base=down?556:548;
       stamp(ctx,sheet,base,x,y);stamp(ctx,sheet,base+2,x+9,y);
       stamp(ctx,sheet,base+4,x+9,y+9);stamp(ctx,sheet,base+6,x,y+9);
     }else if(icons[key]){
       const twoFrames=key==='harder'||key==='easier';
       const offset=twoFrames?Number(hot):down?1:hot?2:0;
       stamp(ctx,sheet,icons[key]+offset,x,y);
     }
   }
 }
 return {buttons,panel,draw};
})();
