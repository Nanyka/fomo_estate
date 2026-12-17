'use strict';
// The trading post uses the city-window coordinate system. Rows are grouped
// by direction so an added import also moves the export controls below it.
const OrdersPanel=(()=>{
 const defaults=[{kind:'fish'},{kind:'fleece'},{kind:'wheat',export:true}];
 function layout(model){
   const rows=model?.rows||defaults;
   const imports=rows.filter(r=>!r.export),exports=rows.filter(r=>r.export);
   const divider=170+20*imports.length;
   return {
     divider,bottom:divider+34+20*exports.length,
     rows:[...imports.map((r,i)=>[r,160+i*20]),...exports.map((r,i)=>[r,divider+30+i*20])]
   };
 }
 function hit(x,y,model){
   const within=(a,b,w,h)=>x>=a&&x<a+w&&y>=b&&y<b+h;
   if(!within(0,32,512,400))return null;
   if(model?.multiple&&within(449,44,40,18))return x<469?'prevPost':'nextPost';
   if(within(14,392,24,24))return 'help';
   if(within(476,395,24,24))return 'close';
   for(const [{kind},top] of layout(model).rows){
     if(within(242,top,103,20))return 'toggle:'+kind;
     if(within(373,top-1,17,17))return 'down:'+kind;
     if(within(390,top-1,17,17))return 'up:'+kind;
   }
   return 'panel';
 }
 function draw(ctx,sheet,font,model,hover,pressed){
   const sprite=(id,x,y)=>{
     const [a,b,w,h]=INTERFACE.rects[id];
     ctx.drawImage(sheet,a,b,w,h,x,y,w,h);
   };
   const text=(s,x,y,style='bar',align='left')=>Lettering.draw(ctx,font,s,x,y,style,align);
   const bright='orderWhite';
   const {divider,bottom,rows}=layout(model);
   const stock=rows.reduce((n,[r])=>n+r.stock,0);
   const focus=key=>hover===key;
   ctx.save();
   FrontPanels.panel(ctx,sheet,0,32,512,400);
   if(model.multiple){
     sprite(578+Number(focus('prevPost')),450,44);
     sprite(576+Number(focus('nextPost')),470,44);
   }
   const label=model.kind==='pier'?'Pier:':'Trading Post:';
   const width=Lettering.width(label)+6+Lettering.width(model.name);
   const left=Math.floor((512-width)/2);
   text(model.name,left+6+text(label,left,44),44);
   if(!model.road)text('WARNING: This building needs access to a road',32,65);
   ctx.fillStyle='#000';
   for(const y of [85,105,133,divider,bottom])ctx.fillRect(16,y,481,1);
   text('Storing  '+stock+(stock===1?' load.':' loads.'),34,87);
   const remaining=model.capacity-stock;
   text('Space for  '+remaining+(remaining===1?' load.':' loads.'),312,87);
   text('Stock',23,118,'button');text('Price',192,118,'button');text('Limit',358,118,'button');
   text('Traded so far',407,107,'button');text('this year',413,123,'button');
   text('Imports',32,135,bright);text('Exports',32,divider+5,bright);
   for(const [r,y] of rows){
     const key='toggle:'+r.kind;
     const action=r.export?'Selling':'Buying';
     const base=focus(key)&&pressed!==key?556:548;
     // Eight border tiles form a resizable, hollow button.
     for(let i=258;i<329;i+=16){
       sprite(base+1,i,y);sprite(base+5,i,y+4);
     }
     sprite(base,242,y);sprite(base+2,329,y);
     sprite(base+4,329,y+4);sprite(base+6,242,y+4);
     text(r.stock,45,y+1,'bar','center');
     text(r.label,65,y+1);
     sprite('price',182,y-2);text(r.price,202,y+1);
     text((r.enabled?'':'Not ')+action,293,y+3,r.enabled?bright:'bar','center');
     text(r.limit,349,y+1,r.enabled?bright:'bar');
     sprite(578+Number(focus('down:'+r.kind)),373,y-1);
     sprite(576+Number(focus('up:'+r.kind)),390,y-1);
     text(r.traded+' of '+r.yearly,427,y+1);
   }
   FrontPanels.panel(ctx,sheet,45,336,432,80,true);
   sprite(541,50,342);
   const staff=model.staff+(model.staff===1?' Employee':' Employees')+' ('+model.needed;
   const advance=text(staff,76,338,'list');
   text('needed)',76+advance+12,338,'list');
   text(model.staff>=model.needed?'This building has all the workers it needs.':'You could shift some labor',70,353,'list');
   text(model.activity||'Deliverymen are awaiting instructions.',50,373,'list');
   sprite(533+Number(focus('help')),14,392);
   sprite(537+Number(focus('close')),476,395);
   ctx.restore();
 }
 return {draw,hit};
})();
