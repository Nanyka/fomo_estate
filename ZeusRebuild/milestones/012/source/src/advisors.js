'use strict';
// Each button registers its own bounds so text, hit testing and the drawn
// border remain in the same 1024 x 768 coordinate system at any zoom.
const Advisors=(()=>{
 const L=GOODS.labels;
 function show(ui,page,site=null){
   ui.advisor={page,site};ui.dialog=null;ui.controls=[];
 }
 function hit(ui,x,y){
   const box=ui.controls?.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
   return box?.key||'panel';
 }
 function describe(city,ui){
   const {page,site}=ui.advisor||{};
   if(ui.dialog)return ui.dialog.title+' '+ui.dialog.text;
   if(page==='victory')return STORY.episode.victory.title+'. '+STORY.episode.victory.body;
   if(page==='goals')return L.goals+'. '+Goals.progress(city).map(g=>g.label+', '+(g.done?L.done:g.count+(g.housing?' qualify':' in stock'))).join('. ');
   if(page==='distribution')return 'Distribution. '+Object.entries(GOODS.items).map(([k,v])=>v+' '+Supplies.available(city,k)+(Supplies.held(city,k)?' stockpiled':'')).join('. ');
   if(page==='storage')return L[site.kind]+'. '+site.staff+' workers. '+Supplies.types[site.kind].map(k=>GOODS.items[k]+' '+Supplies.units(site,k)/GOODS.load+' '+(Supplies.accepts(site,k)?GOODS.orders[0]:GOODS.orders[3])).join('. ');
   if(page==='vendor')return L[site.kind]+'. '+site.stock+' units. '+(site.buying===false?L.notBuying:L.buying);
 }
 function act(city,ui,k){
   if(ui.dialog){
     const d=ui.dialog;
     if(!['yes','no','dismiss'].includes(k))return;
     if(k==='yes'&&d.reserve)Goals.reserve(city,d.reserve);
     if(k==='yes'&&d.swap)Trade.change(city,ui.post,d.swap,true);
     ui.dialog=null;return;
   }
   if(k==='close')return 'close';
   if(k==='briefing')return 'briefing';
   if(k==='goals'||k==='distribution'){show(ui,k);return}
   const [action,kind]=k.split(':'),s=ui.advisor.site;
   if(action==='hold')Supplies.toggle(city,kind);
   if(action==='accept'){
     s.accept??={};s.accept[kind]=!Supplies.accepts(s,kind);
   }
   if(k==='buying')s.buying=s.buying===false;
   if(action==='set'){
     const g=Goals.progress(city).find(g=>g.kind===kind);
     if(g&&!g.done)ui.dialog=g.count<g.target?{title:L.short,text:L.missing}:
       {title:L.confirm,text:g.label,reserve:kind};
   }
 }
 function conflict(ui,key,swap){
   const message=swap.buying?L.swapBuy:L.swapSell;
   ui.dialog={title:'Warning',text:message.replaceAll('[conflict_item]',GOODS.items[swap.kind]).replaceAll('[city_nameA]',swap.name).replaceAll('[city_nameB]',ui.orders.name),swap:key};
 }
 function draw(ctx,sheet,font,city,ui){
   const {page,site}=ui.advisor||{};
   ui.controls=[];
   const panel=(...args)=>FrontPanels.panel(ctx,sheet,...args);
   const text=(s,x,y,style='bar',align='left')=>Lettering.draw(ctx,font,s,x,y,style,align);
   const center=(s,x,y,style)=>text(s,x,y,style,'center');
   function icon(id,x,y){
     const [a,b,w,h]=INTERFACE.rects[id];
     ctx.drawImage(sheet,a,b,w,h,Math.round(x-w/2),Math.round(y-h/2),w,h);
   }
   function line(x,y,width){
     for(let i=0;i<width;i+=16)icon(i===0?604:i===width-16?606:605,x+i+8,y);
   }
   function button(key,label,x,y,w,active=false){
     ui.controls.push({key,x,y:y-3,w,h:26});
     const hot=ui.hover===key,base=hot&&ui.pressed!==key?234:237;
     for(let i=0;i<w;i+=16)icon(base+(i===0?0:i===w-16?2:1),x+i+8,y+10);
     const face=active?'orderWhite':'bar';
     center(label,x+w/2,y+(face==='bar'?1:3)+(ui.pressed===key?1:0),Lettering.width(label,face)>w-8?'white':face);
   }
   function close(x,y){
     icon(537+Number(ui.hover==='close'),x,y);
     ui.controls.push({key:'close',x:x-15,y:y-15,w:30,h:30});
   }
   function staff(y){
     const demand=Services.demand(site);
     const status=site.access==null?L.noRoad:site.staff<demand?L.labor:L.fullStaff;
     icon(541,174,y+13);text(site.staff+' '+L.employees+' ('+demand+' '+L.needed,192,y);
     text(status,193,y+20,site.access==null?'gold':'white');
   }
   if(page==='goals'){
     panel(60,188,720,336);
     center(L.goals,420,206,'display');center(STORY.episode.title,420,236);
     line(76,258,688);
     text(L.goal,120,269,'button');center(L.status,548,269,'button');
     panel(84,286,672,144,true);
     Goals.progress(city).forEach((g,i)=>{
       const y=301+44*i;
       icon(g.housing?'home':g.kind,107,y+10);
       text(g.label,129,y+2,'largeWhite');
       const caption=(g.housing?L.qualify:L.stock).replace('[amount]',g.count);
       center(g.reserved?g.reserved+' set aside':caption,548,y+2,'largeWhite');
       if(g.done){icon(537,654,y+10);text(L.done,673,y+2,'largeGold')}
       else if(!g.housing)button('set:'+g.kind,L.setAside,624,y,112);
       else center(g.count+' / '+g.target,680,y+2,'largeGold');
     });
     center(city.episode?.won?L.completed:ui.id==='homesteads'?'Set aside both shipments, then let the city grow.':'Set aside each shipment when the full amount is in stock.',420,440,'white');
     button('briefing','Briefing',100,478,176);
     button('distribution','Distribution',292,478,192);
     button('close',STORY.ui.city,500,478,208);
     close(741,488);
   }else if(page==='distribution'){
     panel(108,158,624,384);center('Distribution',420,178,'display');
     line(124,218,592);text('Goods',177,227,'button');center(L.quantity,366,227,'button');center(L.orders,552,227,'button');
     panel(132,250,576,176,true);
     Object.entries(GOODS.items).forEach(([k,name],i)=>{
       const y=264+i*32,held=Supplies.held(city,k),count=Supplies.available(city,k);
       icon(k,161,y+10);text(name,186,y+1,'largeWhite');
       center(held?'('+count+')':count,366,y+1,held?'largeGold':'largeWhite');
       button('hold:'+k,held?L.stockpiling:L.notStockpiling,441,y,224,held);
     });
     center('Stockpiling stops new vendor purchases and exports.',420,440,'white');
     center('Goods already at the Agora can still go to homes.',420,459,'white');
     if(city.episode)button('goals',L.goals,318,492,208);
     close(695,506);
   }else if(page==='storage'){
     panel(108,200,624,336);
     center(L[site.kind],420,219,'display');line(124,257,592);
     center(L.storing+' '+site.stock/GOODS.load+' '+L.loads+'      '+L.space+' '+(Supplies.capacity(site)-site.stock)/GOODS.load+' '+L.loads,420,266);
     panel(132,295,576,128,true);
     Supplies.types[site.kind].forEach((k,i)=>{
       const y=312+34*i,enabled=Supplies.accepts(site,k);
       icon(k,161,y+10);text(GOODS.items[k],187,y+1,'largeWhite');
       text(Supplies.units(site,k)/GOODS.load+' '+L.loads,335,y+1,'largeWhite');
       button('accept:'+k,GOODS.orders[enabled?0:3],470,y,208,enabled);
     });
     staff(441);button('distribution','Distribution',325,493,192);close(695,503);
   }else if(page==='vendor'){
     const key=site.kind;
     panel(108,232,624,272);center(L[key],420,251,'display');line(124,289,592);
     panel(132,306,576,64,true);
     icon(key==='food'?'cheese':key,163,338);
     text(site.stock+' units in the Agora',190,328,'largeWhite');
     button('buying',site.buying===false?L.notBuying:L.buying,470,327,208,site.buying!==false);
     staff(390);button('distribution','Distribution',325,457,192);close(695,467);
   }else if(page==='victory'){
     const v=STORY.episode.victory;
     panel(92,184,656,368);
     center(v.title,420,208,'display');center(STORY.episode.title,420,243,'bar');line(108,271,624);
     panel(116,286,608,176,true);
     Opening.wrap(v.body,552).forEach((s,i)=>text(s,144,309+18*i,'largeWhite'));
     button('close',STORY.ui.city,316,494,208);
   }
   if(ui.dialog){
     const d=ui.dialog;
     ui.controls=[];
     panel(140,278,560,176);center(d.title,420,299);
     Opening.wrap(d.text,512).forEach((s,i)=>center(s,420,332+i*18,'largeWhite'));
     if(d.reserve||d.swap||d.decision){button('yes',L.yes,244,402,160);button('no',L.no,436,402,160)}
     else button('dismiss',L.ok,340,402,160);
   }
 }
 return {show,act,hit,draw,conflict,describe};
})();
