'use strict';
// Each button registers its own bounds so text, hit testing and the drawn
// border remain in the same 1024 x 768 coordinate system at any zoom.
const Advisors=(()=>{
 const L=GOODS.labels;
 // Follow the resource slots for the full list and preserve the opening
 // episode's shorter lists, including their original control positions.
 const resources=['urchin','fish','meat','cheese','carrots','onions','wheat','wood','bronze','marble','grapes','olives','fleece','armor','sculpture','oil','wine'];
 function goods(city,site){
   const keys=site?Supplies.types[site.kind]:Object.keys(GOODS.items);
   const names=city.farms?{...GOODS.items,...HUSBANDRY.items,...INDUSTRY.items}:GOODS.items;
   const order=city.farms?resources:keys;
   return order.filter(k=>names[k]&&(!site||keys.includes(k))&&(k!=='marble'||city.myth)).map(k=>[k,names[k]]);
 }
 function direction(city,k){
   for(const post of Trade.sites(city)){
     const row=post.rows.find(r=>r.kind===k&&r.enabled&&r.from<=Trade.month(city));
     if(row)return row.export?'Export':'Import';
   }
   return '';
 }
 function show(ui,page,site=null){
   ui.advisor={page,site,indices:{}};ui.dialog=null;ui.controls=[];
 }
 function hit(ui,x,y){
   const box=ui.controls?.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h);
   return box?.key||'panel';
 }
 function describe(city,ui){
   const {page,site}=ui.advisor||{};
   if(ui.dialog)return ui.dialog.title+' '+ui.dialog.text;
   if(page==='taxes'){
     const r=Residential.report(city);
     return (site?.kind==='tax'?'Tax Office. ':site?'Palace. ':'')+'Tax rate. '+r.bracket.name+' '+r.bracket.rate+
       '%. '+r.coverage+'% covered. '+r.income+' monthly. '+r.missed+' uncollected. '+city.residential.paid+' this year. '+office(city,site);
   }
   if(page==='homes')return 'Housing report. '+census(city).map(b=>b.name+' '+b.people+' of '+b.space).join('. ');
   if(page==='home')return Housing.name(site)+'. '+homeInfo(city,site).join('. ');
   if(page==='labor'){
     const r=Industry.report(city);
     return ['Workforce',r.employed+' employed',...r.rows.map(b=>b.label+' '+b.staff+' of '+b.need+' '+b.priority),
       ...r.status.map(o=>o.name+' '+(o.closed?'shut down':o.running+' of '+o.count+' working'))].join('. ');
   }
   if(page==='prices')return 'Trade prices. '+Distribution.prices(city).map(r=>r.name+' '+r.price+' '+
     r.cities.map(q=>q.p.name+(q.selling?' export':' import')+(q.active?' active':'')).join(', ')).join('. ');
   if(page==='market')return 'Agora. '+Distribution.market(city,site).map(r=>r.name+' '+r.stock+' '+r.label).join('. ');
   if(page==='safety')return Safety.summary(city).join('. ');
   if(page==='protection')return [Safety.name(site),site.staff+' of '+Services.demand(site)+' workers',...Safety.description(city,site)].join('. ');
   if(page==='hall'){
     const h=Hero.checklist(city);
     return [THESEUS.title,h.status,...h.rows.map(r=>r.label+' '+r.value),h.ready?THESEUS.send:''].join('. ');
   }
   if(page==='victory')return STORY.episode.victory.title+'. '+STORY.episode.victory.body;
   if(page==='goals')return L.goals+'. '+Goals.progress(city).map(g=>g.label+', '+(g.done?L.done:g.count+(g.housing?' qualify':' in stock'))).join('. ');
   if(page==='distribution')return 'Distribution. '+goods(city).map(([k,v])=>v+' '+Supplies.available(city,k)+(Supplies.held(city,k)?' stockpiled':'')+(direction(city,k)?' '+direction(city,k):'')).join('. ');
   if(page==='storage')return L[site.kind]+'. '+site.staff+' workers. '+goods(city,site).map(([k,name])=>name+' '+Supplies.units(site,k)/Supplies.size(k)+' '+GOODS.orders[Supplies.order(site,k)]+' limit '+Supplies.limit(site,k)).join('. ');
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
   if(['homes','taxes'].includes(k)){show(ui,k);return}
   if(ui.advisor?.page==='taxes'&&['lower','raise'].includes(k)){
     const st=city.residential;
     st.rate=Math.max(0,Math.min(RESIDENTIAL.taxes.length-1,st.rate+(k==='raise'?1:-1)));return;
   }
   if(k==='summon'&&ui.advisor?.page==='hall'&&Hero.send(city))return 'summoned';
   if(k==='close')return 'close';
   if(k==='briefing')return 'briefing';
   if(k.startsWith('overlay:'))return 'overlay';
   if(k==='goals'||k==='distribution'||k==='safety'||k==='prices'){show(ui,k);return}
   const [action,kind]=k.split(':'),s=ui.advisor.site;
   if(city.industry&&ui.advisor.page==='labor')Industry.tune(city,action,kind);
   if(action==='hold')Supplies.toggle(city,kind);
   if(ui.advisor.page==='storage')Supplies.command(s,action,kind);
   if(action==='moreCity'){
     const list=ui.advisor.indices;list[kind]=(list[kind]||0)+1;
   }
   if(action==='visit')return 'visit';
   if(action==='stall'){
     const v=Distribution.market(city,s).find(r=>r.k===kind)?.stall;
     if(v)v.buying=v.buying===false;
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
   ui.dialog={title:'Warning',text:message.replaceAll('[conflict_item]',DISTRIBUTION.items[swap.kind]).replaceAll('[city_nameA]',swap.name).replaceAll('[city_nameB]',ui.orders.name),swap:key};
 }
 function census(city){
   const rows=[],table=Residential.model(city);
   for(const elite of [false,true])for(const [i,row] of (elite?table.elite:table.common).entries()){
     if(!row||!i)continue;
     const list=city.settlement.houses.filter(h=>!!h.elite===elite&&h.level===i&&h.residents);
     rows.push({name:row.name,num:list.length,people:list.reduce((n,h)=>n+h.residents,0),space:list.length*row.capacity,
       appeal:i===1?(elite?table.vacant.high:'-'):(elite?table.elite:table.common)[i-1].high,culture:row.culture});
   }
   return rows;
 }
 function office(c,site){
   const st=c.residential;
   if(!st.palace)return 'Build a Palace before placing a Tax Office.';
   if(!st.office)return 'Connect the Palace to the entrance road.';
   if(site?.kind==='tax')return site.access==null?'Connect this Tax Office to a road.':
     site.staff+' of '+Services.demand(site)+' employees. '+(site.staff?'Clerks visit nearby homes.':'Hire workers to collect taxes.');
   const list=c.settlement.services?.sites.filter(o=>o.kind==='tax')||[];
   if(!list.length)return 'Build a Tax Office near a residential road.';
   return list.length+' Tax Office'+(list.length===1?'':'s')+' and '+Residential.report(c).clerks+' clerks on duty.';
 }
 function homeInfo(city,h){
   const now=city.settlement.tick;
   const arts=Object.keys(Residential.roles).filter(k=>h[k+'Until']>now).map(k=>Services.roles[k]);
   const water=h.elite?'Private water':h.waterUntil>now?'Clean water':'No water';
   return [h.residents+' of '+Housing.capacityFor(h)+' residents     '+water,
     'Appeal '+h.appeal+'       Culture '+Services.culture(h,now),
     arts.join(', ')||'No recent cultural visits',
     Residential.reason(h,now),
     h.food+' food      '+(h.fleece||0)+' fleece      '+(h.oil||0)+' oil',
     ...(h.elite?[(h.wine||0)+' wine      '+(h.arms||0)+' suits of armor      '+(h.horse||0)+' horses']:[]),
     ...(city.distribution?[(city.residential.office&&h.taxUntil>now?'Registered for taxes':'No current tax visit')+
       '    '+Math.round(h.ytd||0)+' drachmas this year']:[]),...Safety.diagnosis(city,h)];
 }
 function draw(ctx,sheet,font,city,ui,heroes){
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
   if(page==='taxes'){
     const r=Residential.report(city),st=city.residential;
     panel(108,105,624,560);center(site?.kind==='tax'?'Tax Office':site?'Palace':'Administration',420,126,'display');
     line(124,166,592);center(office(city,site),420,181,'button');
     panel(140,210,560,96,true);
     center('Tax rate',420,222,'largeWhite');
     button('lower','Lower',160,258,128);button('raise','Raise',550,258,128);
     center(r.bracket.name+'  '+r.bracket.rate+'%',420,258,'largeGold');
     center(r.covered+' of '+r.people+' people registered     '+r.coverage+'% coverage',420,320,'bar');
     panel(140,352,560,160,true);
     const lines=[['Monthly tax from common homes',r.commonTax],['Monthly tax from elite homes',r.eliteTax],
       ['Uncollected this month',r.missed],['Received last month',st.last],['Collected this year',st.paid]];
     for(const [j,[label,n]] of lines.entries()){
       const y=366+27*j;
       text(label,164,y,'largeWhite');icon('price',568,y+9);text(n,660,y,'largeGold','right');
     }
     center('Expected next payment     '+r.income+' drachmas',420,529);
     center('Last year     '+st.previous+'       Missed this year     '+st.missed,420,558,'button');
     button('overlay:taxes','See taxes',152,600,208);
     button('homes','Housing report',399,600,208);close(683,610);
   }else if(page==='homes'){
     const s=Settlement.status(city),rows=census(city);
     panel(76,64,688,640);center('Housing report',420,83,'display');line(92,124,656);
     center(s.population+' residents     '+s.vacant+' vacant plots     '+s.spaces+' spaces',420,141);
     text('Housing',129,181,'button');
     for(const [i,k] of ['Homes','People','Capacity','Appeal','Culture'].entries())center(k,309+i*92,181,'button');
     for(const [i,o] of rows.entries()){
       const y=228+i*30+(i>=7?38:0);
       if(i===0||i===7)panel(108,y-14,624,i?144:224,true);
       text(o.name,129,y,o.num?'largeGold':'largeWhite');
       for(const [n,v] of [o.num,o.people,o.space,o.appeal,o.culture].entries())center(v,309+n*92,y,'largeWhite');
     }
     center('Appeal and culture show what is needed to reach each stage.',420,611,'button');
     button('overlay:appeal','See appeal',129,649,176);button('overlay:supplies','See supplies',320,649,176);
     if(city.distribution)button('taxes','Tax rate',511,649,144);
     close(717,660);
   }else if(page==='home'){
     const lines=homeInfo(city,site);
     panel(100,110,640,544);center(Housing.name(site),420,129,'display');line(116,170,608);
     panel(124,198,592,384,true);
     lines.forEach((v,i)=>center(v,420,217+i*35,i===3?'largeGold':Lettering.width(v,'largeWhite')>540?'white':'largeWhite'));
     button('homes','Housing report',152,602,208);button('overlay:appeal','See appeal',400,602,208);close(689,612);
   }else if(page==='labor'){
     const {rows,status,employed,need,workforce}=Industry.report(city);
     panel(84,58,672,640);
     center('Workforce',420,74,'display');line(100,111,640);
     center(workforce+' workers      '+employed+' employed      '+Math.max(0,need-employed)+' vacancies',420,120);
     text('Service',135,150,'button');center('Employed',370,150,'button');
     center('Needed',485,150,'button');center('Priority',630,150,'button');
     panel(108,171,624,176,true);
     rows.forEach((b,i)=>{
       const y=183+26*i;
       text(b.label,133,y+1,'largeWhite');center(b.staff,370,y+1,b.staff<b.need?'largeGold':'largeWhite');
       center(b.need,485,y+1,'largeWhite');button('priority:'+i,b.priority,552,y,160,b.priority==='High');
     });
     center('Industry Status',420,353,'display');
     text('Industry',135,390,'button');center('Sites',370,390,'button');
     center('Working',485,390,'button');center('Operating order',630,390,'button');
     panel(108,410,624,256,true);
     status.forEach((o,i)=>{
       const y=421+26*i;
       text(o.name,133,y+1,'largeWhite');center(o.count,370,y+1,'largeWhite');
       center(o.running,485,y+1,o.running<o.count?'largeGold':'largeWhite');
       button('industry:'+o.k,o.closed?'Resume':'Shut down',552,y,160,o.closed);
     });
     close(714,679);
   }else if(page==='safety'){
     const t=SAFETY.text,s=city.safety,r=Safety.count(city);
     panel(84,123,672,496);
     center('Hygiene and Safety',420,139,'display');line(100,179,640);
     panel(108,192,624,128,true);
     center(t.cityHygiene[Math.floor(s.health/10)],420,206,'largeWhite');
     const left=['Homes visited by healers','Residents fed last month','Quarantined homes'];
     const right=[r.coverage+'%',r.nourished+'%',r.isolated];
     left.forEach((v,i)=>{text(v,150,236+i*23,'white');text(right[i],671,236+i*23,'gold','right')});
     const rows=[['Infirmaries','infirmary'],['Watchposts','watch'],['Maintenance Offices','maintenance']];
     text('Service',132,336,'button');center('Staffed',393,336,'button');center('Workers',526,336,'button');center('On patrol',652,336,'button');
     panel(108,362,624,96,true);
     rows.forEach(([label,k],i)=>{
       const y=375+i*25,sites=s.sites.filter(o=>o.kind===k);
       const jobs=city.settlement.services?.jobs||[];
       text(label,132,y,'white');center(sites.filter(o=>o.staff).length+' / '+sites.length,393,y,'white');
       center(sites.reduce((n,o)=>n+o.staff,0)+' / '+sites.reduce((n,o)=>n+Services.demand(o),0),526,y,'white');
       center(jobs.filter(j=>j.owner.kind===k).length,652,y,'white');
     });
     text('Homes patrolled  '+r.guarded+' / '+r.houses,126,477);
     text('Muggings this month  '+s.crimes,440,477);
     text('Buildings at risk  '+r.risks,126,505);
     text('Active fires  '+s.fires.size,440,505);
     line(100,543,640);
     ['hygiene','maintenance','unrest'].forEach((k,i)=>button('overlay:'+k,t.views[k],112+196*i,567,176));
     close(716,577);
   }else if(page==='protection'){
     const model=SAFETY.text.inspect[site.kind];
     const messages=Safety.description(city,site),last=messages.pop();
     const desc=model.description||'Watchmen patrol the streets and keep order in the city.';
     panel(116,164,608,400);center(model.name,420,181,'display');line(132,219,576);
     Opening.wrap(desc,520).forEach((v,i)=>center(v,420,229+i*18,'bar'));
     panel(140,278,560,144,true);
     messages.flatMap(m=>Opening.wrap(m,490)).forEach((v,i)=>center(v,420,296+i*21,'largeWhite'));
     icon(541,166,453);text(site.staff+' of '+Services.demand(site)+' workers',190,444);
     text(last,190,470);
     button('safety','Hygiene and Safety',288,509,272);close(684,520);
   }else if(page==='hall'){
     const T=THESEUS,{width:w,height:h,rows,send}=T.panel;
     const x=100,y=152,check=Hero.checklist(city);
     panel(x,y,w,h);
     center(T.title,420,y+10,'display');
     center(check.status,420,y+38,'bar');
     text(T.requires,x+16,y+61,'button');text(T.status,x+w-90,y+61,'button');
     panel(x+16,y+76,w-32,128,true);
     check.rows.forEach((r,i)=>{
       const top=y+rows[i];
       if(r.ok)icon(607,x+34,top+9);
       text(r.label,x+54,top,'largeWhite');
       text(r.value,x+w-38,top,r.ok?'largeWhite':'largeGold','right');
     });
     const m=city.myth;
     center(m.won?T.slain.summary:T.reason,420,y+219,'bar');
     line(x+16,y+248,w-32);
     if(heroes){
       const [u,v,a,b]=HEROART.hall;
       ctx.drawImage(heroes,u,v,a,b,x+(w-a)/2,y+252,a,b);
     }
     if(check.ready)button('summon',T.send,x+send[0],y+send[1],send[2]);
     close(x+w-24,y+h-29);
   }else if(page==='goals'){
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
     // Fit all 17 sandbox goods without moving the campaign controls.
     const rows=goods(city),pad=city.industry?112:city.farms?16*(rows.length-5):0;
     const step=city.industry||city.myth&&!city.farms?26:32,extra=city.industry?64:0;
     panel(108,158-pad,624,384+2*pad+extra);center('Distribution',420,178-pad,'display');
     const trading=rows.some(([k])=>direction(city,k));
     line(124,218-pad,592);text('Goods',177,227-pad,'button');
     if(trading)center('Trade',319,227-pad,'button');
     center(L.quantity,trading?399:366,227-pad,'button');center(L.orders,552,227-pad,'button');
     panel(132,250-pad,576,176+2*pad+extra,true);
     rows.forEach(([k,name],i)=>{
       const y=264-pad+i*step,held=Supplies.held(city,k),count=Supplies.available(city,k);
       icon(k,161,y+10);text(name,186,y+1,'largeWhite');
       if(trading)center(direction(city,k),319,y+3,'white');
       center(held?'('+count+')':count,trading?399:366,y+1,held?'largeGold':'largeWhite');
       button('hold:'+k,held?L.stockpiling:L.notStockpiling,441,y,224,held);
     });
     center(city.industry?'Stockpiling reserves goods from workshops, builders and trade.':'Stockpiling stops new vendor purchases and exports.',420,440+pad+extra,'white');
     center('Goods already at the Agora can still go to homes.',420,459+pad+extra,'white');
     button('prices','Trade prices',city.episode?435:318,492+pad+extra,208);
     if(city.episode)button('goals',L.goals,196,492+pad,208);
     close(695,506+pad+extra);
   }else if(page==='prices'){
     const rows=Distribution.prices(city);
     panel(68,44,704,672);center('Trade prices',420,61,'display');line(84,101,672);
     text('Goods',130,115,'button');center('Price',305,115,'button');center('Orders',411,115,'button');
     center('Trading partner',580,115,'button');
     panel(92,138,656,496,true);
     rows.forEach(({k,name,price,cities},i)=>{
       const y=151+i*28,entry=cities[(ui.advisor.indices[k]||0)%cities.length];
       icon(k,115,y+10);text(name,137,y+1,'largeWhite');
       icon('price',274,y+9);center(price,310,y+1,'largeWhite');
       if(!entry){center('-',411,y+1,'white');return}
       const {p,active,post,selling}=entry;
       center(active?selling?'Selling':'Buying':selling?'Export':'Import',411,y+1,active?'largeGold':'white');
       if(post)button('visit:'+p.id,p.name,480,y,176,active);
       else center(p.name,567,y+1,'white');
       if(cities.length>1)button('moreCity:'+k,'More',662,y,64);
     });
     center('Choose a trading facility to change its orders.',420,644,'white');
     button('distribution','Distribution',316,673,208);close(728,681);
   }else if(page==='market'){
     const lot=site.market==null?site:city.orders.flatMap(g=>g.items).find(o=>o.origin===site.market&&Athens.market(o));
     const rows=Distribution.market(city,site);
     panel(84,158,672,432);center(Services.names[lot.kind],420,176,'display');line(100,215,640);
     text('Vendor',163,226,'button');center('Staff',355,226,'button');center('Stock',444,226,'button');
     center('Orders',602,226,'button');panel(108,251,624,224,true);
     rows.forEach(({k,product,name,stock,label,stall},i)=>{
       const y=267+i*34;
       icon(product,134,y+11);text(name,157,y+1,site===stall?'largeGold':'largeWhite');
       center(stall?stall.staff+' / '+Services.demand(stall):'-',355,y+1,'white');
       center(stall?['horse','arms'].includes(k)?stock/100:stock:'-',444,y+1,'largeWhite');
       if(stall)button('stall:'+k,label,491,y,224,stall.buying!==false);
       else center(label,604,y+1,'white');
     });
     const trip=city.settlement.services?.jobs.find(j=>j.kind==='peddler'&&j.owner.market===lot.origin);
     center(DISTRIBUTION.market[trip?trip.returning?22:21:20],420,493,'white');
     button('distribution','Distribution',316,537,208);close(714,549);
   }else if(page==='storage'){
     const rows=goods(city,site),pad=city.farms?16*(rows.length-3):0;
     const step=city.farms?32:city.myth?27:34;
     panel(108,200-pad,624,336+2*pad);
     center(L[site.kind],420,219-pad,'display');line(124,257-pad,592);
     center(L.storing+' '+site.stock/GOODS.load+' '+L.loads+'      '+L.space+' '+(Supplies.capacity(site)-site.stock)/GOODS.load+' '+L.loads,420,266-pad);
     panel(132,295-pad,576,128+2*pad,true);
     rows.forEach(([k,name],i)=>{
       const y=308-pad+step*i,enabled=Supplies.accepts(site,k);
       icon(k,161,y+10);text(name,187,y+1,'largeWhite');
       const count=Supplies.units(site,k)/Supplies.size(k);
       text(count+' '+(k==='sculpture'?(count===1?'piece':'pieces'):L.loads),302,y+1,'largeWhite');
       button('accept:'+k,GOODS.orders[Supplies.order(site,k)],409,y,160,enabled);
       center(enabled?Supplies.limit(site,k):'-',599,y+1,'largeWhite');
       for(const [a,f,x] of [['less',578,628],['more',576,649]]){
         const key=a+':'+k;
         icon(f+Number(enabled&&ui.hover===key),x,y+10);
         if(enabled)ui.controls.push({key,x:x-10,y,w:20,h:20});
       }
     });
     button('refuse','Refuse all',535,433+pad,144);
     const job=city.settlement.services.jobs.find(j=>j.owner===site&&j.kind==='freight');
     center(job?DISTRIBUTION.orders[job.fetch?27:29]:'Use the arrows to set a stock limit.',324,431+pad,'white');
     staff(454+pad);button('distribution','Distribution',325,493+pad,192);close(695,503+pad);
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
