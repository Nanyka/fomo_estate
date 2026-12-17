'use strict';
// Positions in the 1024 x 768 city window. The same hit rectangles drive the
// live page and the full-screen comparisons. No captured screen is drawn here.
const CityView=(()=>{
 const tabs=['Population','Husbandry','Industry','Distribution','Hygiene/Safety','Administration',
   'Culture','Mythology','Military','Aesthetics','Overview'];
 const icons=[1323,1327,1331,1335,1339,1343,1347,1351,1355,1359,1319];
 const names={...Services.names,...Festivals.names,recreation:"Recreational Areas",monuments:"Monuments",...Civic.names,...Military.names,...SHRINEART.names,sanctuaries:'Sanctuaries',halls:THESEUS.hall,defenses:'Fortifications',beauty:'Beautification',rubble:'Rubble',house:'Common Housing',road:'Road',block:'Roadblock',clear:'Clear Land',
   undo:'Undo',philosophy:'Philosophy',plays:'Drama',raw:'Raw Materials',workshops:'Workshops',military:'Military Workshops',herds:'Herding',farms:'Farms',orchards:'Orchards',wild:'Land and Sea',markets:'Agoras',trading:'Trade',
   store:'Storehouse',infirmary:'Infirmary',watch:'Watchpost',wine:'Wine Vendor',messages:'Messages',
   briefing:'Episode Goals',rotate:'Rotate',world:'World map',radar:'Radar',summary:'Overview',lens:'View city'};
 const groups={sanctuaries:Object.keys(SHRINEART.names),military:['armory','ranch','wharf'],raw:['mint','masonry','foundry','timber'],workshops:['winery','press','studio','armory'],
   halls:['hall'],defenses:['wall','gate','tower'],beauty:Festivals.beauty,recreation:Festivals.recreation,monuments:['monument'],philosophy:['college','podium'],plays:['drama','theater'],herds:['dairy','goat','carder','sheep'],
   farms:['wheat','onion','carrot'],orchards:['vine','olive','grower'],wild:['fishery','urchin','hunter'],
   markets:['agora','food','wine'],trading:['post']};
 const builds={0:[[1504,'house']],1:[[1510,'farms'],[1513,'orchards'],[1516,'herds'],[1519,'wild']],
   2:[[1522,'raw'],[1525,'workshops'],[1528,'guild']],3:[[1531,'granary'],[1534,'store'],[1537,'markets'],[1540,'trading']],
   4:[[1546,'fountain'],[1552,'infirmary'],[1543,'maintenance'],[1549,'watch']],
   6:[[1567,'philosophy'],,[1573,'plays']]};
 const views=[
   [['Supplies','food']],[['husbandry','food']],[['industry','industry']],[['Distribution','supplies']],
   [['water','water'],['hygiene','hygiene'],['hazards','maintenance'],['unrest','unrest']],[['taxes','taxes']],
   [['philosophers','philosopher'],['athletes','athlete'],['actors','actor'],['competitors','competitor'],['all culture','culture']],
   [['immortals','immortals']],[['security','security']],[['appeal','appeal']],[]
 ];
 const menus={
   file:[['Opening terrain','entry'],['First arrivals','arrivals'],['Food delivery','delivery'],['Culture district','culture'],
         ['Philosophy menu','philosophy'],['Building lab','lab'],['Compare screens','compare'],['Main menu','main'],['Trade orders','orders'],['Homesteads','homesteads'],
         ['Knossos invasion','knossos'],['Minotaur in city','minotaur'],['Minotaur encounter','encounter'],
         ["Build Theseus' Hall",'hall'],['Send for Theseus','theseus'],['Hunt the Minotaur','duel'],
         ['Building sandbox','sandbox'],['Building inventory','inventory'],
         ['Hygiene and safety','safety'],['Fire on the street','fire'],['Plague and quarantine','plague'],['Unrest on the street','unrest'],
         ['Wheat and vegetables','farms'],['Grapes and olives','orchards'],['Sheep and fleece','flocks'],
         ['Fish and urchins','fishing'],['Boar hunting','hunting'],
         ['Wine and olive oil','industry'],['Silver and copper','mining'],['Wood and marble','materials'],
         ['Armor and sculpture','workshops'],['Artisans','artisans'],
         ['Storage orders','storage'],['Grand Agora','market'],['Land trade','caravans'],
         ['Harbor trade','harbor'],['Horse Trainer','ranch'],
         ['Common housing','housing'],['Neighborhood appeal','appeal'],['Elite housing','elite'],
         ['Palace district','palace'],['Tax collection','taxes'],
         ['Performers and culture','performers'],['Panhellenic Games','games'],['Gardens and columns','gardens'],
         ['Avenues and boulevards','avenues'],['Commemorative gifts','awards'],
         ['Palace companies','army'],['Defend the city','siege'],['Trireme Wharf','fleet'],
         ['Build a sanctuary','temples'],['Prayers and patronage','blessings'],
         ['Heroes and monsters','champions'],['Quests of the gods','quest']],
   options:[['Pause / resume','pause'],['Normal speed','1'],['Double speed','2'],['Four times speed','4'],['Center view','center'],['Toggle sound (M)','sound']],
   help:[['Controls','controls'],['Culture and housing','guide'],['City census','census'],['Hygiene and safety','safetyReport'],['Episode Goals (G)','goals'],['Distribution (D)','distribution']]
 };
 const buttons=[[887,435,1275,'road'],[922,435,1279,'block'],[954,435,1283,'clear'],[986,435,1287,'undo'],
   [984,478,1291,'messages'],[849,565,1267,'briefing'],[883,565,1235,'rotate'],[953,565,1271,'world'],
   [995,280,1295,'lens'],[889,0,1493,'summary'],[951,0,1497,'radar']];
 function state(id,city){
   const replay=id==='philosophy'||id==='venues';
   const supply=id==='store'||id==='agoras';
   const invasion=id==='knossos',beast=id==='minotaur';
   const letters=city?.chronicle?.history||[];
   const letter=invasion||beast?letters[0]||Chronicle.next(city):null;
   const sandbox=!!city?.farms,drill=['safety','fire','plague','unrest'].includes(id);
   const meadow=id==='encounter'||id==='patrol'||!!city?.myth&&!sandbox;
   return {id,supply,war:city?.war,games:city?.games,residential:!!city?.residential,farms:sandbox,industry:!!city?.industry,myth:city?.myth,follow:id==='duel',beast:!!city?.beast,bulletin:id==='champions'?'Choose a duel or press P to fight.':id==='quest'?'G opens the Hero’s Hall.':drill?'Press P to run. Inspect a patrol or a building.':sandbox?'Building sandbox. Press P to run.':id==='hall'?THESEUS.available.summary:id==='duel'?'Theseus is hunting the Minotaur.':id==='theseus'?THESEUS.labels.call:meadow?EVENTS.monster.summary:letter?.summary,fleece:id!=='athens'&&!supply&&!invasion&&!beast&&!meadow,post:id==='orders'?Trade.sites(city)[0]:null,undoLimit:id==='orders'||supply?city.orders.length-Number(supply):0,partner:null,partners:[],
     tradeNews:id==='orders',tab:Military.districts.includes(id)?(['army','fleet','siege'].includes(id)?8:7):Festivals.districts.includes(id)?(['games','performers'].includes(id)?6:9):city?.residential&&Residential.districts.includes(id)?(id==='appeal'?9:['palace','taxes'].includes(id)?5:0):city?.distribution&&Distribution.districts.includes(id)?3:city?.industry&&Industry.districts.includes(id)?2:sandbox&&id!=='sandbox'?1:drill?4:meadow?7:replay||id==='culture'||invasion?6:beast||id==='delivery'||id==='homesteads'||supply?3:0,menu:id==='agoras'?'markets':id==='philosophy'?'philosophy':null,
     paused:drill||sandbox||meadow||replay||supply||id==='roofs'||id==='street',speed:1,tool:id==='store'?'store':id==='venues'?'podium':null,hover:invasion?'bribe':id==='agoras'?'markets':id==='orders'?'toggle:fleece':null,pressed:null,info:id==='rubble'?[MINOTAUR.rubble,'College']:null,radar:id!=='athens',letters,letter,message:id==='store'?'Build Agoras to distribute food.':'',time:id==='store'?2600:0};
 }
 function items(ui){
   const hits=[];
   const box=(key,x,y,w,h,frame,label)=>hits.push({key,x,y,w,h,frame,label});
   box('file',0,0,49,26);box('options',49,0,76,26);box('help',125,0,52,26);
   box('pause',713,0,125,26);
   for(const [x,y,f,k] of buttons)box(k,x,y,...INTERFACE.rects[f].slice(2),f);
   icons.forEach((f,i)=>box('tab'+i,844,22+i*41,44,40,f,tabs[i]));
   views[ui.tab].forEach(([name],i)=>box('see'+i,888,50+20*i,128,18,1367,'See '+name));
   if(ui.tab===1&&ui.farms)for(const [n,k] of ['Meadow','Shore','Boar'].entries())
     box('find'+k,888,70+20*n,128,18,1367,'Go to '+k.toLowerCase());
   if(ui.residential){
     if(ui.tab===0&&ui.radar)box('homes',888,70,128,18,1367,'Housing report');
     if(ui.tab===6)box('cultureReport',888,150,128,18,1367,'Culture report');
     if(ui.tab===9&&!ui.myth){
       box('park',888,324,58,42,1591);
       box('gazebo',958,324,58,42,1594);
     }
     if(ui.industry){
       if(ui.tab===0)box('elite',958,324,58,42,1507);
       if(ui.tab===5){
         box('taxes',888,71,128,18,1367,'Tax rate');
         box('tax',958,324,58,42,1558);
         if(ui.myth.palace)box('findPalace',888,91,128,18,1367,'Go to Palace');
       }
       if(ui.tab===6){
         box('gym',958,324,58,42,1570);
         box('stadium',958,379,58,42,1576);
       }
     }
   }
   if(ui.industry){
     if(ui.tab===2){
       for(const [n,k] of ['Mines','Quarry','Orchard'].entries())
         box('find'+k,888,70+20*n,128,18,1367,'Go to '+k.toLowerCase());
       box('labor',888,130,128,18,1367,'Workforce');
     }
     if(ui.tab===7)box('guild',958,324,58,42,1528);
     if(ui.tab===8)box('military',958,324,58,42,1588);
   }
   if(ui.tab===3&&ui.industry){
     box('distribution',888,70,128,18,1367,'Inventory');
     box('prices',888,90,128,18,1367,'Trade prices');
     box('coast',888,110,128,18,1367,'Go to coast');
   }
   if(ui.tab===4&&ui.incident&&ui.radar)box('incident',888,130,128,18,1367,'Go to site');
   if(ui.warning)box('warning',883,478,32,32,1441);
   if(ui.beast){
     box('beast',916,478,32,32,1444);
     if(ui.tab===7)box('locateBeast',888,72,128,18,1367,Champions.opponent(ui.myth));
   }
   if(ui.myth){
     if(ui.tab===7){
       if(ui.war){
         box('sanctuaries',888,324,58,42,1579);
         box('templeList',888,116,128,18,1367,'Sanctuaries');
       }
       if(ui.myth.hall)box('hallReport',888,138,128,18,1367,'Hero’s Hall');
       if(ui.id==='quest')box('residents',888,116,128,18,1367,'Choose hero');
       if(ui.id==='champions')box('duels',888,116,128,18,1367,'Choose duel');
       if(ui.id==='quest'||ui.war&&ui.myth.champion&&ui.myth.hall)
         box('quests',888,72,128,18,1367,'Choose quest');
       if(!ui.myth.hall)box('halls',888,ui.war?379:324,58,42,1582);
       else box('locateHero',888,94,128,18,1367,ui.myth.heroInfo?.name||THESEUS.name);
     }
     if(ui.tab===5&&!ui.myth.palace)box('palace',888,324,58,42,1555);
     if(ui.tab===8)box('defenses',888,324,58,42,1585);
     if(ui.tab===9)box('beauty',888,324,58,42,1591);
   }
   if(ui.war&&ui.tab===8){
     const w=ui.war,o=w.ship,g=w.selected[0];
     const orders=o?[[o.manned?'home':'call',o.manned?'Release crew':'Call crew'],
       ...(o.ship?[['patrol','Patrol'],['defend','Defend'],['attack','Attack'],['repair','Repair'],['battle','Sea raid']]:[]),['cancel','Done']]:
       g?[['call','Muster'],['home','Go home'],['turn','Turn ranks'],['defend','Defend'],['attack','Attack'],
         ['special',Military.role(g.kind)==='hoplite'?'Wedge':'Special'],['cancel','Done']]:
       [['report','Companies'],['auto',w.automatic?'Auto defense on':'Auto defense off'],['all','Muster all'],['dismiss','Send all home'],
         ['guards',w.towers.length&&w.towers.every(t=>t.manned)?'Stand down':'Man towers'],
         ['crew',w.docks.length&&w.docks.every(t=>t.manned)?'Release crews':'Crew ships'],
         ['raid',w.raid?'Under attack':'Land raid']];
     orders.forEach(([k,label],n)=>box('order:'+k,888,70+20*n,128,18,1367,label));
   }else if(ui.radar)box('mini',888,ui.tab===6&&ui.games?169:165,128,ui.tab===6&&ui.games?106:110);
   if(ui.tab===9&&ui.games){
     if(ui.farms)box('recreation',958,324,58,42,1594);
     box('gifts',888,70,128,18,1367,'Monuments');
     if(Festivals.available(ui).length)box('monuments',888,379,58,42,1597);
   }
   (builds[ui.tab]||[]).forEach(([f,k],i)=>{
     if(ui.tab===2&&!ui.industry)return;
     if(ui.tab===1&&!ui.farms&&k!=='herds')return;
     if(ui.farms||k!=='trading'||ui.beast||ui.letters.some(l=>l.kind==='activation')||['knossos','minotaur','orders','homesteads','delivery','culture','supply','dairy'].includes(ui.id))
       box(k,888+(i%2)*70,i>1?379:324,58,42,f);
   });
   if(ui.menu==='messages')ui.letters.forEach((v,i)=>box('read:'+i,481,Math.min(430,730-ui.letters.length*24)+24*i,352,20,237,v.title));
   if(ui.menu==='trading')ui.partners.forEach((v,i)=>box((v.sea?'pier:':'post:')+v.id,481,480-32*ui.partners.length+24*i,352,20,237,(v.sea?'Pier: ':'Trading Post: ')+v.name));
   if(ui.menu==='monuments'){
     const list=Festivals.available(ui);
     list.forEach((v,i)=>box('award:'+v,481,480-32*list.length+24*i,352,20,237,
       Festivals.label(v)+'  ('+ui.games.awards[v]+')'));
   }
   const list=(key,values)=>values.forEach(([k,label],i)=>box(key+':'+k,481,Math.max(44,472-26*values.length)+24*i,352,20,237,label));
   if(ui.menu==='halls'&&ui.war)list('hero',Champions.ids.map(k=>[k,CHAMPIONS.heroes[k].title]));
   if(ui.menu==='residents')list('resident',Champions.ids.map(k=>[k,CHAMPIONS.heroes[k].title]));
   if(ui.menu==='duels')list('duel',Champions.ids.flatMap(k=>CHAMPIONS.heroes[k].foes.map((f,i)=>
     [k+':'+i,CHAMPIONS.heroes[k].name+' vs. '+Champions.opponent({heroInfo:{opponent:f.id}})])));
   if(ui.menu==='quests')list('quest',CHAMPIONS.quests.map((q,i)=>[i,q.request.title+(ui.myth.completed?.has(i)?'   (done)':'')]));
   const group=ui.menu==='halls'&&ui.war||ui.menu==='monuments'?null:ui.menu==='defenses'&&!ui.war?['wall','gate']:ui.menu==='beauty'&&!ui.farms?['park','flowers','column']:ui.menu==='herds'&&!ui.farms?['dairy','goat']:ui.menu==='trading'?null:ui.menu==='markets'&&ui.industry?['agora','great',...Distribution.vendors]:ui.menu==='markets'&&ui.fleece?['agora','food','fleece','wine']:groups[ui.menu];
   if(group)group.forEach((k,i)=>box('pick:'+k,481,480-32*group.length+24*i,352,20,237,names[k]));
   if(menus[ui.menu])menus[ui.menu].forEach(([label,k],i)=>box('act:'+k,{file:4,options:48,help:123}[ui.menu]+(i>=32?240:0),30+(i%32)*22,240,20,237,label));
   return hits;
 }
 const actions=['surrender','bribe','fight'];
 function choices(letter){
   return letter.options|| (letter.ending?['Restart episode',null,'Main menu']:null);
 }
 function hit(ui,x,y){
   if(ui.dialog||ui.advisor)return Advisors.hit(ui,x,y);
   if(ui.letter){
     const buttons=choices(ui.letter);
     if(buttons){
       for(let i=0;i<3;i++){
         const left=55+i*277;
         if(buttons[i]&&x>=left&&x<left+172&&y>=730&&y<755)
           return ui.letter.ending?(i?'main':'restart'):actions[i];
       }
       return 'panel';
     }
     if(ui.letter.site&&x>=55&&x<320){
       const siteY=605-16*Opening.wrap(ui.letter.body,756).length-48+84;
       if(y>=siteY-6&&y<siteY+32)return 'site';
     }
     if(x>=17&&x<50&&y>=720&&y<761)return 'letterHelp';
     return 'closeLetter';
   }
   if(ui.info?.[0]===MINOTAUR.rubble&&x>=199&&x<230&&y>=717&&y<748)return 'ruinHelp';
   if(ui.info)return 'dismiss';
   if(ui.post)return OrdersPanel.hit(x,y,ui.orders)||'close';
   const rects=items(ui);
   for(let i=rects.length-1;i>=0;i--){
     const r=rects[i];
     if(x>=r.x&&y>=r.y&&x<r.x+r.w&&y<r.y+r.h)return r.key;
   }
   if(x>=0&&y>=30&&x<838&&y<768)return 'map';
   return null;
 }
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const radarOrigin=cam=>[clamp(Math.round(cam[0])-50,18,116),clamp(Math.round(cam[1])-30,116,232)];
 const camera=(x,y)=>[clamp(x,18,216),clamp(y,116,291)];
 // Interface group 103, native column routine 0x55ec00. The three
 // sprites have different transparent margins. Anchor each to the same
 // tile corner and cover the pedestal's top with the first shaft segment.
 function pillar(sprite,x,y,height,mode){
   const n=clamp(Math.floor(height),0,10);
   const cap=mode==='water'?637:mode!=='risk'?625:n>=9?634:n>=7?631:n>=5?628:625;
   sprite(cap+2,x+9,y-8);
   if(!n)return;
   sprite(cap,x+5,y+15-INTERFACE.rects[cap][3]-10*n);
   for(let j=1;j<n;j++)sprite(cap+1,x+17,y+5-10*j);
 }
 function indicators(city,layer,sprite,ctx){
   const view=city.overlay;
   if(!view||view==='industry'||view==='distribution'||view==='immortals')return;
   const {tick,houses}=city.settlement;
   if(view==='supplies'){
     for(const h of houses){
       if(!h.residents)continue;
       const goods=[['cheese',h.food>=h.residents]];
       if(h.elite||h.level>=3)goods.push(['fleece',h.fleece>3]);
       if((h.elite||h.level>=(h.rules?5:4))&&city.distribution)goods.push(['oil',h.oil>3]);
       if(h.elite)goods.push(['wine',h.wine>3],['armor',h.arms>1],['horse',h.horse>1]);
       const [x,y]=Athens.project(h.origin,city.cam);
       layer(Athens.X(h.origin)+Athens.Y(h.origin)+(h.elite?3:1),()=>{
         for(const [i,[k,ok]] of goods.entries()){
           const [,,w,ht]=INTERFACE.rects[k],cx=x+24*i-12*(goods.length-1),cy=y-(h.elite?72:38);
           ctx.fillStyle='#182d36';ctx.fillRect(cx-12,cy-12,24,24);
           ctx.fillStyle=ok?'#358344':tick%40<20?'#af392a':'#741d13';ctx.fillRect(cx-11,cy-11,22,22);
           sprite(k,cx-Math.floor(w/2),cy-Math.floor(ht/2));
         }
       });
     }
     return;
   }
   if(view==='appeal')return;
   if(view==='taxes'){
     for(const h of houses)if(h.residents){
       const i=h.origin+(h.elite?3:1)*Athens.N,[x,y]=Athens.project(i,city.cam);
       const active=city.residential?.office&&h.taxUntil>tick;
       const n=active?Math.ceil((h.taxUntil-tick)/250):0;
       layer(Athens.X(i)+Athens.Y(i)+.1,()=>{
         pillar(sprite,x-29,y-15,n,'taxes');
         if(active)sprite('price',x+3,y-59-10*n);
       });
     }
     return;
   }
   const hazard=view==='maintenance',care=view==='hygiene',unrest=view==='unrest';
   const risk=hazard||unrest;
   for(const o of hazard?city.safety.sites:houses){
     if((care||unrest)&&!o.residents)continue;
     // The leftmost tile, including on long Agora footprints, supplies both
     // the projected anchor and the depth used for occlusion.
     const foot=o.cells.reduce((a,b)=>Athens.Y(b)-Athens.X(b)>Athens.Y(a)-Athens.X(a)?b:a);
     const [cx,cy]=Athens.project(foot,city.cam);
     if(cx< -60||cx>Athens.W+60||cy< -32||cy>Athens.H+160)continue;
     const height=hazard?Math.max(o.fire,o.damage)/100:unrest?o.crime/10:care?o.healer/10:
       view==='food'?(o.food>0?10:0):view==='culture'?(city.festival?Math.ceil(Services.culture(o,tick)/10):Services.culture(o,tick)>0?10:0):
       city.residential&&(view==='water'||Festivals.arts.includes(view))?Math.ceil(Math.max(0,(o[view+'Until']||0)-tick)/480):
       Math.max(0,(o[view+'Until']||0)-tick)/160;
     layer(Athens.X(foot)+Athens.Y(foot),()=>{
       pillar(sprite,cx-29,cy-15,height,risk?'risk':view);
       if(care&&o.fed)sprite('cheese',cx+19,cy-78);
     });
   }
 }
 function renderer(render,newCanvas,sheet,letters,heroes,champions){
   const map=newCanvas(838,738),mc=map.getContext('2d');
   const ground=newCanvas(262,456),g=ground.getContext('2d');
   // The radar uses a two-pixel palette per cell. Select the pair with
   // the variation field used by the Athens map, including the coast flags.
   const colors={
     grass:['ceaa5aceaa52','efc38cceaa7b','d6aa63d6aa73','e7c363c6aa52'],
     scrub:['c6aa52c6a24a','9c8a39b59a4a'],
     grove:['3951216b9231','4a69215a822a','6b9a42394921','426918395921'],
     cliffs:['a5b2c65a718c','7b92a58ca2b5','a5b2c67b92a5','6b829c94a2b5'],
     stone:['a5aaad7b8a8c','8c9a9c94a2a5','a5b2b58c9a9c','8492949ca2a5'],
     deep:['18696b0f5963','1869730f595a','0f596318696b','18696b0f5963'],
     coast:['317984316973','317984316973','317984316973','316973317984']
   };
   g.fillStyle='#135974';g.fillRect(0,0,262,456);
   for(let i=0;i<ATHENS.tiles.length;i++){
     const tile=ATHENS.tiles[i],flags=ATHENS.flags[i];
     if(!tile)continue;
     const v=ATHENS.variation[i]%8;
     const color=flags&64?'decbbdcec3b5':flags&4?(flags&67108864?colors.deep:colors.coast)[v%4]:
       flags&1?colors.grove[v%4]:flags&2?colors.cliffs[v%4]:flags&512?colors.stone[v%4]:
       flags&128?colors.scrub[v%2]:colors.grass[v>>1];
     const x=Athens.X(i)-Athens.Y(i)+131,y=Athens.X(i)+Athens.Y(i)+1;
     g.fillStyle='#'+color.slice(0,6);g.fillRect(x,y,1,1);
     g.fillStyle='#'+color.slice(6);g.fillRect(x+1,y,1,1);
   }
   function minimap(ctx,city){
     const [a,b]=radarOrigin(city.cam);
     ctx.drawImage(ground,a,b,128,110,888,165,128,110);
     for(const order of city.orders)for(const obj of order.items){
       ctx.fillStyle=obj.burning?'#ff3b00':obj.quarantine>city.settlement.tick?'#98ee26':obj.kind==='house'?(city.overlay==='distribution'?'#6b00ce':obj.residents?'#c60000':'#e58654'):obj.kind==='road'?'#decbbd':
         ['college','podium','drama','theater'].includes(obj.kind)?'#6b00ce':'#100800';
       for(const i of obj.cells){
         const x=Athens.X(i)-Athens.Y(i)+131-a,y=Athens.X(i)+Athens.Y(i)+1-b;
         if(x>=0&&x<127&&y>=0&&y<110)ctx.fillRect(888+x,165+y,2,1);
       }
     }
     if(city.beast){
       const i=city.beast.from,x=Athens.X(i)-Athens.Y(i)+131-a,y=Athens.X(i)+Athens.Y(i)+1-b;
       if(x>=0&&x<126&&y>=0&&y<108){ctx.fillStyle='#ffae18';ctx.fillRect(887+x,164+y,3,3)}
     }
     if(city.myth?.fighter){
       const i=city.myth.fighter.from,x=Athens.X(i)-Athens.Y(i)+131-a,y=Athens.X(i)+Athens.Y(i)+1-b;
       if(x>=0&&x<126&&y>=0&&y<108){ctx.fillStyle='#fffbde';ctx.fillRect(887+x,164+y,3,3)}
     }
     ctx.strokeStyle='#e12215';ctx.lineWidth=1;
     ctx.strokeRect(888.5+Math.round(city.cam[0])-a,165.5+Math.round(city.cam[1])-b,27,49);
   }
   return function draw(ctx,city,ui){
     const {tick,houses,services}=city.settlement;
     ui.incident=city.safety?.news;
     const status=Settlement.status(city),report=Services.report(city);
     const shortage=ui.supply&&!tick?0:(services?.sites||[]).reduce((n,o)=>n+Services.demand(o)-(o.staff||0),0);
     function sprite(k,x,y,target=ctx){
       const [u,v,w,h]=INTERFACE.rects[k];
       target.drawImage(sheet,u,v,w,h,x,y,w,h);
     }
     const row=(frames,x,y)=>frames.forEach((id,j)=>sprite(id,x+16*j,y));
     const text=(s,x,y,style,align)=>Lettering.draw(ctx,letters,s,x,y,style,align);
     const center=(s,x,y,style='bar')=>text(s,x,y,style,'center');
     const stripe=(f,n,x,y)=>row([f,...Array(n-2).fill(f+1),f+2],x,y);
     function panel(x,y,w,h){
       for(let r=0;r<h;r++){
         const base=r===0?340:r===h-1?472:352+12*((r-1)%10);
         row([base,...Array.from({length:w-2},(_,j)=>base+1+j%10),base+11],x,y+16*r);
       }
     }
     render(mc,city,layer=>indicators(city,layer,(id,x,y)=>sprite(id,x,y,mc),mc));
     ctx.drawImage(map,0,30);
     ctx.fillStyle='#000';ctx.fillRect(0,765,838,3);
     sprite(1231,0,0);sprite(1232,838,0);sprite('cash',381,0);sprite('population',525,0);
     text('File',10,3);text('Options',55,3);text('Help',130,3);text(city.money,403,2);
     text(status.population,547,2);text(status.date.replaceAll(' ','  '),728,2);
     center(tabs[ui.tab],953,27,'title');
     if(ui.war&&ui.tab===8){
       const w=ui.war,o=w.ship,g=w.selected[0],r=Military.report(city);
       const details=o?[!city.myth.palace?'Needs Palace':!city.residential.office?'Palace isolated':o.access==null?'Needs road':o.manned?o.staff+' of '+Services.demand(o)+' crew':'At home',
         ...(o.ship?['Hull '+o.ship.hp+' / '+o.ship.stats.hp,Military.manned(o)?o.ship.mode:'Short crew']:
           ['Wood '+o.wood/100+' / 2','Armor '+o.armor/100+' / 2',Math.floor(100*o.work/320)+'% built'])]:g?[w.selected.length>1?w.selected.length+' companies':g.name,
         (g.deployed?g.men:g.homes).length+' men',g.morale+'% morale',g.tactic.toUpperCase()]:
         [r.count+' companies',r.mustered+' / '+r.men+' in field',r.staffed+' towers',w.raid?w.invaders.length+' invaders':w.result||r.ships+' triremes'];
       FrontPanels.panel(ctx,sheet,888,211,128,80,true);
       details.forEach((s,j)=>center(s,952,219+j*16,j?'white':'gold'));
     }else if(ui.radar)minimap(ctx,city);
     else if(ui.tab===2&&city.industry){
       const r=Industry.report(city);
       FrontPanels.panel(ctx,sheet,888,159,128,128,true);
       ['Workforce',r.workforce+' workers',r.employed+' employed',r.need+' needed',
         r.need>r.employed?(r.need-r.employed)+' vacancies':(r.workforce-r.employed)+' idle'].forEach(
         (v,i)=>center(v,953,172+20*i,i===0||i===4?'gold':'white'));
     }
     else if(ui.tab===6&&city.games){
       const r=Games.report(city);
       FrontPanels.panel(ctx,sheet,888,174,128,128,true);
       for(const [i,k] of Festivals.arts.entries())
         center(['Philosophy','Athletics','Drama','Contests'][i]+' '+r.coverage[k]+'%',953,184+i*21,'white');
       center(r.enabled?r.current.name:'Culture',953,273,'gold');
     }
     else if(ui.tab===9&&city.games){
       const list=Festivals.available(city);
       FrontPanels.panel(ctx,sheet,888,96,128,192,true);
       center('Monuments',953,104,'gold');
       if(!list.length)center('None earned',953,133,'white');
       list.forEach((k,i)=>center(Festivals.label(k).replace(' Monument','')+'  '+city.games.awards[k],953,127+(list.length===11?14:16)*i,'white'));
     }
     else if(ui.tab===5&&city.distribution){
       const r=Residential.report(city);
       FrontPanels.panel(ctx,sheet,888,144,128,144,true);
       ['Tax rate',r.bracket.name,r.coverage+'% covered',r.income+' per month',city.residential.paid+' this year'].forEach(
         (v,i)=>center(v,953,155+23*i,i===1?'gold':'white'));
     }
     else if(ui.tab===4&&city.safety){
       const r=Safety.count(city);
       FrontPanels.panel(ctx,sheet,888,144,128,160,true);
       ['Hygiene',SAFETY.text.hygiene[Math.floor(city.safety.health/10)],r.coverage+'% visited',
         r.nourished+'% fed',r.isolated+' quarantined',r.risks+' at risk',r.guarded+' patrolled'].forEach(
         (v,i)=>center(v,953,154+20*i,i===1?'gold':'white'));
     }
     else if(ui.tab===0){
       FrontPanels.panel(ctx,sheet,888,76,128,224,true);
       for(const y of [144,212])row([604,605,605,605,605,605,605,606],888,y);
       center('Housing for',953,85,'advisor');
       center(status.spaces,956,95,'largeWhite');
       center('More people',953,117,'advisor');
       const arrival=status.walking?[status.walking+' people','on the way','to the city.']:
         ['People wish to','come to the','city.'];
       arrival.forEach((s,i)=>center(s,i?956:953,149+16*i,'white'));
       const reason=!status.spaces?['lack of housing','vacancies']:
         status.disconnected?['lack of road','access']:null;
       if(reason){
         center('Immigration',953,217,'white');
         center('Limited By',956,233,'white');
         center(reason[0],953,249,'gold');
         center(reason[1],956,265,'gold');
       }else{
         center('Population',953,217,'white');
         center(status.population,956,233,'largeWhite');
       }
     }
     else{
       const lines=['Population '+status.population,'Vacancies '+status.spaces,'Homes '+houses.length,'Shacks '+report.shacks,
         'Hovels '+report.hovels,'Culture '+report.culture,'Water '+report.water,'Food '+report.food];
       lines.forEach((v,i)=>center(v,953,155+16*i,'white'));
     }
     row([484,485,486,487,488,489,485,490],888,302);
     row([526,527,528,529,530,531,527,532],888,304);
     const caption=ui.post?'':names[ui.menu]||names[ui.hover]||(ui.tool||ui.id==='athens'&&!ui.hover?'':tabs[ui.tab]);
     center(caption,953,groups[ui.menu]?305:307,Lettering.width(caption,'white')>124?'small':'white');
     const hint=ui.pointer&&ui.hover==='map'&&city.residential&&(city.overlay==='appeal'||ui.tool==='elite');
     const hovered=hint?Athens.locate(ui.pointer[0],ui.pointer[1]-30,city.cam):-1;
     const notice=hint&&hovered>=0?(city.preview?.message||'Appeal '+(city.preview?.objects[0]?.appeal??Residential.appeal(city,[hovered]))+
        (ui.tool==='elite'?'. Needs '+Residential.model(city).vacant.high+' for elite homes.':'. Green is high. Red is low.')):
        ui.gamesNews||city.safety&&Safety.news(city)||ui.bulletin;
     if(notice){
       const lines=[''];
       for(const word of notice.split(' ')){
         const line=(lines.at(-1)+' '+word).trim();
         if(Lettering.width(line,'small')>158)lines.push(word);else lines[lines.length-1]=line;
       }
       lines.slice(0,3).forEach((line,i)=>text(line,851,514+14*i,'small'));
     }else if(report.homesteads){
       text(report.homesteads+' Homesteads',851,514,'small');
       text(report.qualifying+' of 500 qualify',851,528,'small');
       text('G   Episode Goals',851,542,'small');
     }else if(ui.tradeNews){
       const lines=TRADE.news.text.split(' sell ');
       text(lines[0],851,514,'small');text('sell '+lines[1],855,526,'small');
       sprite(576,1000,514);sprite(578,1000,544);
     }else if(shortage){text('The city needs more',851,514,'small');text('workers.',855,526,'small')}
     else if(houses.length&&!ui.supply){
       text(report.hovels+' hovels, '+report.shacks+' shacks',851,514,'small');
       text(report.culture+' homes have culture.',851,528,'small');
       text(report.water+' homes have water.',851,542,'small');
     }
     if(ui.paused&&!ui.menu&&!ui.post&&!ui.advisor&&!ui.letter){
       panel(196,40,28,3);center("Game paused ('P' key continues)",420,55,'title');
     }
     const warning=ui.message||(shortage?'Your city needs more workers':'');
     if(warning&&!ui.letter&&!ui.menu&&!ui.post&&!ui.advisor&&!(city.preview&&!ui.message)){
       stripe(234,25,223,100);sprite(543,224,102);sprite(543,589,102);
       center(warning,423,101,Lettering.width(warning,'largeWhite')>330?'white':'largeWhite');
     }
     if(city.preview?.total&&ui.pointer&&ui.hover==='map'&&(city.preview.dragging||ui.tool==='road')){
       const [x,y]=ui.pointer;
       text(city.preview.total,clamp(x+50,0,792),clamp(y-34,30,742),'gold');
     }
     for(const {key:k,x,y,w,frame:f,label} of items(ui)){
       if(!f)continue;
       const hot=ui.hover===k,down=ui.pressed===k&&hot;
       if(f===237){
         stripe(hot?234:237,w/16,x,y);
         if(k.startsWith('pick:')||k.startsWith('post:')||k.startsWith('pier:')){
           center(label,k.startsWith('pick:')?577:617,y);
           const price=city.prices[k.startsWith('pick:')?k.slice(5):k.slice(0,4)];
           if(price){sprite('price',756,y-2);text(price,778,y+1)}
           else text('-',779,y+1);
         }else center(label,x+w/2,y+1);
         continue;
       }
       const active=k==='tab'+ui.tab||ui.menu===k||k==='summary'&&!ui.radar||k==='radar'&&ui.radar||
         (k.startsWith('see')&&city.overlay&&views[ui.tab][Number(k.slice(3))][1]===city.overlay);
       const selected=ui.tool===k&&k!=='store'||groups[k]?.includes(ui.tool)||k==='markets'&&(Athens.vendor(ui.tool)||ui.tool==='great')||k==='trading'&&ui.tool==='pier';
       const disabled=k==='undo'&&!Athens.canUndo(city,ui.undoLimit);
       sprite(f+(disabled?3:active||down?2:hot||selected?1:0),x,y);
       if(f===1367)center(label,953,y+5,'button');
       if(f>=1504&&hot&&city.prices[k]){sprite('price',x,y+38);text(city.prices[k],x+24,y+40,'white')}
     }
     if(ui.letter){
       const letter=ui.letter,buttons=choices(letter);
       const lines=Opening.wrap(letter.body,756);
       const extra=buttons||letter.site||letter.kind==='fleece'||letter.result?48:0;
       const top=605-lines.length*16-extra;
       FrontPanels.panel(ctx,sheet,3,top,832,765-top);
       FrontPanels.panel(ctx,sheet,19,top+48,800,669-top,true);
       center(letter.title,letter.site?428:422,top+11,'display');
       const [month,year]=letter.date.split('  ');
       text(month,29,top+51,'largeWhite');
       text(year+'  BC',31+Lettering.width(month+'  ','largeWhite'),top+51,'largeWhite');
       text('To '+city.leader,letter.month>=12?170:174,top+51,'largeWhite');
       if(letter.site){
         sprite(264+Number(ui.hover==='site'),67,top+84);
         text(EVENTS.locate,103,top+89,'largeWhite');
       }else if(letter.result)text(letter.result,28,top+92,'largeWhite');
       lines.forEach((line,i)=>text(line,27,top+86+extra+i*16,'largeWhite'));
       if(buttons)buttons.forEach((label,i)=>{
         if(!label)return;
         const x=55+277*i,key=letter.ending?(i?'main':'restart'):actions[i];
         const base=ui.hover===key&&ui.pressed!==key?556:548;
         for(let j=16;j<156;j+=16){
           sprite(base+1,x+j,730);sprite(base+5,x+j,739);
         }
         sprite(base,x,730);sprite(base+2,x+156,730);
         sprite(base+6,x,739);sprite(base+4,x+156,739);
         center(label,x+92+Number(i===1),733,'button');
       });
       else{
         sprite(533+(ui.hover==='letterHelp'?1:0),19,725);
         sprite(537+(ui.hover==='closeLetter'&&ui.pointer?.[0]>787?1:0),797,729);
       }
     }
     if(ui.post){
       ui.orders=Trade.model(city,ui.post);
       OrdersPanel.draw(ctx,sheet,letters,ui.orders,ui.hover,ui.pressed);
     }
     if(ui.advisor||ui.dialog)Advisors.draw(ctx,sheet,letters,city,ui,heroes,champions);
     if(ui.info?.[0]===MINOTAUR.rubble){
       FrontPanels.panel(ctx,sheet,188,504,464,256);
       center(MINOTAUR.rubble,417,511,'display');
       text(ui.info[1],220,584,'bar');
       const split=MINOTAUR.description.indexOf(' structure');
       text(MINOTAUR.description.slice(0,split),220,614,'bar');
       text(MINOTAUR.description.slice(split+1),226,630,'bar');
       sprite(533+Number(ui.hover==='ruinHelp'),202,720);sprite(537,616,723);
     }else if(ui.info){
       const [title,...lines]=ui.info;
       const h=Math.max(7,Math.ceil((lines.length*25+84)/16)),y=375-8*h;
       panel(148,y,34,h);center(title,420,y+18,'title');
       lines.forEach((v,i)=>center(v,420,y+48+25*i,'white'));
       center('Click to close',420,y+16*h-30,'button');
     }
   };
 }
 return {items,hit,state,renderer,views,menus,tabs,names,groups,radarOrigin,camera};
})();
