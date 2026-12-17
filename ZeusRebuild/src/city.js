'use strict';
(()=>{
 const canvas=document.getElementById('city'),ctx=canvas.getContext('2d');
 const A=Athens,V=CityView,S=Settlement;
 const pad=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 let city,ui,draw,drawMap,drag,last,changed,initialCam,front;
 const keys=new Set();
 const at=([x,y])=>x>=0&&x<A.W&&y>=30&&y<768?A.locate(x,y-30,city.cam):-1;
 function point(event){
   const b=canvas.getBoundingClientRect();
   return [(event.clientX-b.left)*1024/b.width,(event.clientY-b.top)*768/b.height];
 }
 const areas={Mines:[98,180],Quarry:[48,144],Orchard:[51,142]};
 function sandboxTip(){
   const k=ui.tool;
   if(SHRINEART.plans[k])return 'R turns. M '+(ui.anchor==null?'pins':'releases')+'. Needs '+SHRINEART.plans[k].base/100+' loads of marble.';
   if(k==='tower')return 'Place on four wall tiles near a road.';
   if(k==='gate'&&city.war)return 'Align the passage with a road. R turns it.';
   if(k==='wharf')return 'Choose a coast. Supply wood and armor.';
   if(ui.menu==='trading')return 'Choose a trading partner.';
   if(A.vendor(k))return 'Select a free Agora stall.';
   if(['wheat','onion','carrot'].includes(k))return 'Place 3 x 3 fields on meadow.';
   if(['vine','olive'].includes(k))return 'Drag on meadow near a Growers’ Lodge.';
   if(k==='sheep')return 'Up to 8 per Carding Shed on meadow.';
   if(k==='fishery'||k==='urchin')return 'Choose a straight shore. Connect a road.';
   if(k==='hunter')return 'Place on a road near wild boar.';
   if(k==='mint'||k==='foundry')return 'Go to mines. Silver for coins, copper for bronze.';
   if(k==='timber'||k==='masonry')return 'Go to quarry for marble and nearby trees.';
   if(k==='press'||k==='winery')return 'Connect to a Growers’ Lodge or Storehouse.';
   if(k==='armory'||k==='studio')return 'Connect to a Foundry or stores of bronze.';
   if(k==='guild')return 'Choose File and Artisans to build a sanctuary.';
   if(k==='goat')return 'Choose meadow near a Dairy.';
   if(k==='gate'||k==='block')return 'Select an open road tile.';
   if(k==='pier')return 'Place on a straight coast with room for bays.';
   if(k==='great')return 'Allow two empty rows on each side of the road.';
   if(k==='elite')return 'Needs high appeal and stored food, fleece and oil.';
   if(k==='tax')return 'A Palace and a road to homes are required.';
   if(k==='stadium')return 'Press T to rotate. Train competitors at a Gymnasium.';
   if(k==='avenue')return 'Drag along a road. R changes sides.';
   if(k==='boulevard')return 'Drag along a road with both edges clear.';
   if(k==='monument')return 'Free gift. Demolition forfeits it.';
   if(Festivals.columns.includes(k))return 'Drag a row to connect the columns.';
   if(k==='park')return 'Drag to plant parks and raise appeal.';
   if(k==='ranch')return 'Leave space for a corral. Supply wheat by road.';
   if(k==='agora')return 'Place beside six straight road tiles.';
   return (V.names[k]||'Building sandbox')+(ui.paused?'. Press P to run.':'. Press P to pause.');
 }
 function refresh(){
   const m=city.myth;
   if(city.farms){
     const hints={farms:'Vegetables in April. Wheat in July.',orchards:'Grapes in October. Olives in January.',
       fishing:'Watch the boat and urchin gatherer.',flocks:'Shepherds take wool to the shed.',hunting:'Hunters bring meat to the lodge.',
       industry:'Growers supply the Winery and Olive Press.',mining:'Miners bring silver and copper home.',
       materials:'Woodcutters and stonecutters at work.',workshops:'Bronze becomes armor and sculpture.',
       artisans:'Ox carts bring supplies to the artisans.',
       storage:'Inspect a Granary to change orders.',market:'Inspect the Agora to direct vendors.',
       caravans:'Inspect a Trading Post to change orders.',harbor:'Watch the ship unload at the Pier.',
       housing:'Inspect a house for its next requirement.',appeal:'Drag parks behind homes to raise appeal.',
       elite:'Watch an elite family settle near the Palace.',palace:'Inspect the Palace or the tax office.',
       performers:'G shows coverage and performances.',games:'Watch the parade. G opens Culture.',
       gardens:'Drag adjacent columns to create arches.',avenues:'Inspect the center road and homes.',
       awards:'Choose a gift under Monuments.',
       army:'Click a flag, then open ground. G lists companies.',
       siege:city.war?.result||'Defend the Palace. G lists companies.',
       fleet:city.war?.result||'Select the wharf to see progress and orders.',
       temples:'G shows materials and work remaining.',blessings:'G opens the sanctuary and prayer panel.',
       taxes:'G opens tax rates. Inspect a clerk or house.',ranch:'The trainer collects horses at the ranch.'};
     ui.bulletin=ui.tool||ui.id==='sandbox'?sandboxTip():(ui.paused?'P to run. ':'')+hints[ui.id];
   }
   if(['safety','fire','plague','unrest'].includes(ui.id))
     ui.bulletin=ui.paused?'Press P to run. Inspect a patrol or a building.':'Press G for a safety report.';
   if(m&&m.phase==='waiting'){
     const ready=m.hall&&Hero.checklist(city).ready;
     if(ready&&!ui.worthy&&ui.worthy!==undefined){
       ui.bulletin=Champions.profile(city).labels.call;notify(Champions.profile(city).labels.worthy);
     }
     ui.worthy=!!ready;
   }
   const event=city.games?.history.at(-1);
   ui.gamesNews=event&&city.settlement.tick-event.tick<360?event.summary:null;
   draw(ctx,city,ui);
   const report=Services.report(city),status=S.status(city);
   canvas.setAttribute('aria-label',(city.leader?city.leader+', '+STORY.difficulties[city.level]+', ':'')+'Athens, '+status.date+', '+status.population+' people, '+city.money+' drachmas, '+
     (report.homesteads?report.qualifying+' in Homesteads. ':'')+report.hovels+' hovels. Room for '+status.spaces+' more people. '+(ui.paused?'Paused. ':'')+(ui.tool==='hall'?Champions.profile(city).title:V.names[ui.tool]||V.tabs[ui.tab])+'. Open Help for controls.');
   if(city.war&&ui.tab===8){
     const w=city.war;
     const detail=w.ship?Military.info(city,w.ship).join(' '):w.selected.length?w.selected.map(g=>g.name+' '+g.tactic).join(', '):
       Military.report(city).count+' companies. '+(w.automatic?'Automatic defense. ':'Manual defense. ')+(w.result||'');
     canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' '+detail);
   }
   if(ui.tab===4){
     const layer=city.overlay?SAFETY.text.views[city.overlay]||'See water':'';
     canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' '+layer+' '+Safety.news(city));
   }
   if(city.beast){
     const b=city.beast;
     canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' '+Champions.opponent(city.myth)+' '+b.action+'. '+(b.news?.label||''));
   }
   if(city.myth){
     const m=city.myth;
     canvas.setAttribute('aria-label',canvas.getAttribute('aria-label')+' '+Champions.profile(city).name+' '+m.phase+'. '+(m.won?Champions.profile(city).slain.summary:''));
   }
   if(ui.letter)canvas.setAttribute('aria-label',ui.letter.title+'. '+ui.letter.date+'. '+[ui.letter.body,ui.letter.result,ui.letter.site?EVENTS.locate:'',ui.letter.options?.join('. '),ui.letter.ending?'Restart episode or Main menu':''].filter(Boolean).join(' '));
   if(ui.menu==='trading')canvas.setAttribute('aria-label','Trading posts. '+ui.partners.map(o=>o.name).join(', ')+'. '+city.prices.post+' drachmas each.');
   if(ui.post){
     const m=ui.orders;
     const rows=m.rows.map(r=>r.label+' '+(r.enabled?'':'not ')+(r.export?'selling':'buying')+', '+r.stock+' stored, limit '+r.limit+', '+r.traded+' of '+r.yearly+' traded').join('. ');
     canvas.setAttribute('aria-label',V.names[m.kind]+' '+m.name+'. '+(m.road?'Connected. ':'Needs a road. ')+m.staff+' of '+m.needed+' workers. '+rows);
   }
   if(ui.advisor||ui.dialog)canvas.setAttribute('aria-label',Advisors.describe(city,ui));
   if(ui.info)canvas.setAttribute('aria-label',ui.info.join('. '));
   canvas.style.cursor=ui.hover==='map'?ui.tool?'crosshair':drag?'grabbing':'grab':ui.hover?'pointer':'default';
   changed=false;
 }
 function notify(text){ui.message=text;ui.time=2600;changed=true}
 function cancel(){
   if(city.war){city.war.selected=[];city.war.ship=null}
   if(ui.advisor?.page==='victory')front.silence();
   ui.advisor=null;ui.dialog=null;ui.controls=[];
   if(ui.post&&ui.id==='orders'&&city.overlay==='distribution'){city.overlay=null;ui.lastOverlay='food'}
   drag=null;ui.pressed=null;ui.menu=null;ui.tool=null;ui.anchor=null;ui.info=null;ui.letter=null;ui.post=null;ui.partner=null;city.preview=null;
   ui.message='';ui.time=0;changed=true;
 }
 function reset(){
   front.silence();
   const hash=location.hash.slice(1)||'title';
   drag=null;keys.clear();last=null;
   if(front.open(hash))return;
   if(hash==='athens')return enter('Kleon',0);
   if(hash.split('/')[0]==='sandbox'){
     const tool=hash.split('/')[1];
     city=SHRINEART.plans[tool]?defenseDistrict('platform',tool):tool==='tower'?defenseDistrict('wallsite'):
       tool==='wharf'?defenseDistrict('dock'):tool==='monument'?festivalDistrict('gift'):['elite','tax'].includes(tool)?residentialDistrict('lot'):scene('sandbox');
     if(['fishery','urchin'].includes(tool))city.cam=[185,282];
     if(tool==='pier')city.cam=[181,285];
     if(tool==='hunter')city.cam=[72,146];
     if(['mint','foundry'].includes(tool))city.cam=[...areas.Mines];
     if(['timber','masonry'].includes(tool))city.cam=[...areas.Quarry];
     if(['press','winery'].includes(tool))city.cam=[...areas.Orchard];
     if(['armory','studio'].includes(tool))city.cam=[101,184];
     prepare('sandbox');
     if(!tool)return;
     // Inventory links select a real city tool. Placement, costs and
     // simulation use the same code as a manually selected tool.
     const tabs=[['house','elite','road','block'],['dairy','goat',...Object.keys(HUSBANDRY.names)],Object.keys(INDUSTRY.names),
       ['granary','store','agora','great',...Distribution.vendors,'post','pier'],
       ['maintenance','fountain','infirmary','watch'],['palace','tax'],['college','podium','drama','theater','gym','stadium'],
       ['hall',...Object.keys(SHRINEART.names)],['wall','gate','tower','wharf','ranch'],Object.keys(Festivals.names)];
     const tab=tabs.findIndex(items=>items.includes(tool));
     if(tab<0)return;
     ui.tab=tab;ui.lastOverlay=V.views[tab][0]?.[1];
     if(tool==='post'||tool==='pier'){
       ui.partners=Trade.options(city,tool);ui.menu='trading';
     }else select(tool);
     refresh();return;
   }
   const id=['culture','philosophy','venues','entry','arrivals','delivery','rows','supply','dairy','orders','homesteads','store','agoras','roofs','street','knossos','minotaur','patrol','encounter','rubble','hall','theseus','duel','safety','fire','plague','unrest','farms','orchards','flocks','fishing','hunting',...Industry.districts,...Distribution.districts,...Residential.districts,...Festivals.districts,...Military.districts].includes(hash)?hash:'culture';
   city=scene(id,true);if(!city.settlement)S.create(city);
   prepare(id);
 }
 function enter(leader,level){
   city=scene('athens',true);
   city.leader=leader;city.level=level;city.prices=LEVELS[level];Festivals.prices(city);prepare('athens');
 }
 function prepare(id){
   initialCam=[...city.cam];ui=V.state(id,city);ui.bookmarks={};ui.lastOverlay=city.overlay||V.views[ui.tab][0]?.[1];
   ui.undoLimit=city.orders.length-(id==='venues'?2:id==='philosophy'||ui.supply?1:0);
   if(id==='homesteads')Advisors.show(ui,'goals');
   if(id==='theseus'||id==='quest')Advisors.show(ui,'hall');
   if(id==='hall')ui.letter=ui.letters.at(-1);
   keys.clear();drag=null;last=null;refresh();
 }
 function deliverNews(){
   if(drag||ui.letter)return;
   if(city.episode?.pending){
     city.episode.pending=false;
     cancel();keys.clear();Advisors.show(ui,'victory');front.victory();return;
   }
   if(!city.chronicle&&city.myth?.events.length){
     Chronicle.start(city);ui.letters=city.chronicle.history;
   }
   if(!city.chronicle)return;
   const month=Trade.month(city);
   if(!city.myth&&!ui.tradeNews&&month>=TRADE.news.month){ui.tradeNews=true;ui.fleece=true;notify(TRADE.news.text)}
   const event=Chronicle.next(city);
   if(!event)return;
   ui.letter=event;ui.beast=!!city.beast;
   if(event.kind==='arrives'&&city.myth?.fighter){ui.follow=true;Hero.follow(city)}
   if(event.kind==='slain'){ui.follow=false;Hero.center(city,event.site)}
   if(event.kind==='warning')ui.warning=event;
   if(event.kind==='invasion')ui.warning=null;
   ui.bulletin=event.summary;
   city.preview=null;keys.clear();changed=true;
 }
 function respond(key){
   if(!Chronicle.resolve(city,key)){
     ui.dialog={title:'Not enough drachmas',text:'Choose another response. The city cannot afford this payment.'};
     return;
   }
   ui.letter=null;deliverNews();
 }
 function preview(){
   city.preview=null;
   if(ui.advisor||ui.post||!ui.pointer||ui.hover!=='map'||!ui.tool||ui.menu||ui.info||ui.letter||drag?.pan)return;
   const hit=ui.anchor??at(ui.pointer);
   if(hit<0)return;
   const multiple=drag?.key==='map'&&['house','road','wall',...Festivals.columns,...Festivals.avenues,'park','vine','olive','carrot','onion','wheat','sheep'].includes(ui.tool);
   city.preview=A.preview(city,ui.tool,multiple?drag.tile:hit,hit,multiple&&hit!==drag.tile);
   if((ui.tool==='post'||ui.tool==='pier')&&city.preview)city.preview.objects[0].partner=ui.partner;
 }
 function select(tool){
   cancel();
   if(tool in city.prices||tool==='clear'||tool==='block'){ui.follow=false;ui.tool=tool;preview()}
   else notify('Unavailable in this build');
 }
 function undo(){
   cancel();
   if(A.canUndo(city,ui.undoLimit))A.undo(city);
   else notify('Nothing to undo');
 }
 function census(){
   const s=S.status(city),r=Services.report(city);
   ui.info=['Athens',s.population+' people, '+s.spaces+' spaces, '+s.walking+' arriving',
     r.shacks+' shacks, '+r.hovels+' hovels, '+r.homesteads+' Homesteads',r.water+' homes have water, '+r.culture+' have culture',
     r.granary+' food in granaries, '+r.market+' at the Agora',r.food+' food in homes, '+r.cargo+' in transit'];
 }
 function chooseCompany(g,extend=false){
   const w=city.war,selected=extend?w.selected.slice():[];
   cancel();ui.tab=8;ui.follow=false;city.overlay=null;
   w.selected=selected.includes(g)?selected.filter(v=>v!==g):[...selected,g];
   notify(w.selected.length?'Click open ground to deploy.':'Selection cleared.');
 }
 function inspect(p,extend=false){
   const tile=at(p),w=city.war,patrol=drawMap.hitPatrol(p[0],p[1]-30);
   if(w){
     const group=w.groups.find(g=>g===patrol?.ref)||w.groups.find(g=>g.flag===tile);
     if(group){chooseCompany(group,extend);return}
     const dock=w.docks.find(o=>o===patrol?.ref||o.cells.includes(tile));
     if(dock){
       cancel();ui.tab=8;w.ship=dock;ui.follow=false;
       notify(dock.ship?'Click water to sail.':'Deliver two wood and two armor.');return;
     }
     if(w.selected.length||w.ship){
       if(tile<0||!Military.moveTo(city,tile))notify(w.ship?'Select reachable water.':'Select open ground.');
       else notify('Orders given.');
       return;
     }
     const shrine=city.industry.shrines.find(o=>o===patrol?.ref||o.cells.includes(tile));
     if(shrine&&!shrine.burning){keys.clear();Advisors.show(ui,'sanctuary',shrine);return}
     if(patrol&&Object.hasOwn(WARART.roles,patrol.role)){
       const f=patrol.ref;
       ui.info=f?.kind==='tower'?Military.info(city,f):[f?.enemy?'Enemy force':'Missile',f?.stats?'Health '+f.hp+' / '+f.stats.hp:'In flight.'];return;
     }
   }
   if(city.myth&&(drawMap.hitHero(p[0],p[1]-30)||drawMap.hitHall(p[0],p[1]-30)||city.myth.hall?.cells.includes(tile))){
     keys.clear();Advisors.show(ui,'hall');return;
   }
   const b=city.beast;
   if(b&&(tile===b.from||tile===b.to||drawMap.hitMonster(p[0],p[1]-30))){
     const lost=b.lost;
     ui.info=[Champions.opponent(city.myth),b.action==='duel'?'Fighting '+Champions.profile(city).name+'.':b.action==='walk'?(b.target?'Pursuing a target.':'Patrolling the meadow.'):'Attacking.',
       lost.buildings+' buildings destroyed, '+lost.displaced+' displaced.',
       lost.goats+' goats and '+lost.walkers+' groups of travelers lost.'];
     return;
   }
   if(city.games&&patrol&&Festivals.arts.includes(patrol.role)){
     const {role,ref}=patrol;
     const contest=city.games.walkers.includes(ref);
     const job=({teach:'Going to speak at the Podium.',rehearse:'On the way to the Theater.',train:'On the way to the Stadium.'})[ref?.kind];
     ui.info=[Services.roles[role],contest?(city.games.active?'Joining the '+city.games.active.name+'.':'Returning from the Games.'):
       job||'Visiting homes along this road.',Services.cultureStats(city)[role].percent+'% of residents have been visited.'];
     return;
   }
   if(city.residential&&patrol&&Object.hasOwn(HOMEART.roles,patrol.role)){
     const role=patrol.role;
     ui.info=role==='tax'?['Clerk','Registering nearby households for taxation.',
       Residential.report(city).coverage+'% of the population covered.']:
       role==='emigrant'?['Emigrant','There is no longer room in my former home.']:
       role==='eliteImmigrant'?['Elite immigrant','Moving into a new residence.']:
       [Services.roles[role],role==='athlete'?'Visiting homes from the Gymnasium.':'Bringing news of competition at the Stadium.'];
     return;
   }
   if(city.distribution&&patrol){
     if(Object.hasOwn(SEAART.roles,patrol.role)){ui.info=Sea.speaker(city,patrol);return}
     const j=patrol.ref;
     if(j?.kind==='ranch'){ui.info=Distribution.info(city,j);return}
     if(['buyer','peddler','freight','cart','merchant','donkey'].includes(j?.kind)){
       const product=DISTRIBUTION.items[j.product],loaded=j.kind==='buyer'?j.cargo:Supplies.loaded(j);
       ui.info=[j.kind==='buyer'?V.names[j.owner.kind]:j.kind==='cart'?'Deliveryman':Services.roles[j.kind]||'Merchant',
         j.kind==='peddler'?'Supplying the neighborhood from the Agora.':
         product?(loaded?'Carrying ':'Collecting ')+product:'Traveling along the trade route.'];
       return;
     }
   }
   if(city.industry&&patrol&&Object.hasOwn(INDUSTRYWALK.roles,patrol.role)){ui.info=Industry.speaker(city,patrol);return}
   if(city.farms&&patrol&&Object.hasOwn(FARMWALK.roles,patrol.role)){ui.info=Husbandry.info(city,patrol.ref);return}
   if(patrol){ui.info=Safety.speaker(city,patrol);return}
   const o=city.orders.flatMap(order=>order.items).reverse().find(item=>item.cells.includes(tile)||item.strip?.includes(tile));
   if(!o){if(city.industry)ui.info=Industry.inspect(city,tile)||null;return}
   const {tick,services}=city.settlement;
   if(o.burning){
     ui.info=[SAFETY.text.burning[0],Safety.name(o),...Opening.wrap(SAFETY.text.burning[1],464)];return;
   }
   if(w&&o.kind==='tower'){ui.info=Military.info(city,o);return}
   if(city.festival&&Object.hasOwn(Festivals.names,o.kind)){ui.info=Festivals.inspect(city,o);return}
   if(city.residential&&Festivals.venues.includes(o.kind)){keys.clear();Advisors.show(ui,'cultureReport',o);return}
   if(city.residential&&o.kind==='house'){
     keys.clear();Advisors.show(ui,'home',o);return;
   }
   if(city.residential&&['palace','tax'].includes(o.kind)){
     keys.clear();Advisors.show(ui,'taxes',o);return;
   }
   if(city.distribution&&o.kind==='ranch'){ui.info=Distribution.info(city,o);return}
   if(A.market(o)||city.distribution&&A.vendor(o.kind)){
     keys.clear();Advisors.show(ui,'market',o);return;
   }
   if(city.industry&&Industry.workplace(o)){ui.info=Industry.info(city,o);return}
   if(city.farms&&Object.hasOwn(HUSBANDRY.names,o.kind)){ui.info=Husbandry.info(city,o);return}
   if(Safety.roles[o.kind]){keys.clear();Advisors.show(ui,'protection',o);return}
   if(city.myth&&Civic.names[o.kind]){ui.info=[V.names[o.kind],o.kind==='gate'?'Friendly travelers can pass through this gate.':
     o.kind==='wall'?'Protects the Hall from invasion.':o.kind==='palace'?'Build the Hall near the Palace.':'Improves local appeal.'];return}
   if(o.kind==='house'){
     const culture=Services.culture(o,tick),water=o.waterUntil>tick;
     ui.info=[Housing.name(o),o.residents+' of '+S.capacityFor(o)+' residents',
       o.food+' food, '+(o.fleece||0)+' fleece, '+(water?'clean water':'no water'),
       [o.philosopherUntil>tick?'Philosophy':'',o.actorUntil>tick?'Drama':''].filter(Boolean).join(' and ')||'No culture',
       ...(city.distribution&&o.level>=4?[(o.oil||0)+' olive oil']:[]),...Housing.lines(o,tick,culture),...Safety.diagnosis(city,o)];
   }else if(A.vendor(o.kind)||Supplies.types[o.kind]){
     keys.clear();Advisors.show(ui,A.vendor(o.kind)?'vendor':'storage',o);
   }else if(o.kind==='rubble')ui.info=[MINOTAUR.rubble,V.names[o.former]||'Building'];
   else if(o.partner){
     keys.clear();ui.post=o;city.preview=null;
   }else if(o.kind in DISTRICT.staff){
     const jobs=services.jobs.filter(j=>j.owner===o||j.target===o);
     const lines=[V.names[o.kind],o.staff+' of '+DISTRICT.staff[o.kind]+' workers'];
     if(o.access==null)lines.push('Connect to the entrance road.');
     else if(!o.staff)lines.push('Waiting for workers.');
     else if(['podium','theater'].includes(o.kind))lines.push(o.showUntil>tick?'Performance in progress.':
       o.kind==='podium'?'Needs a philosopher from a College.':'Needs an actor from a Drama School.');
     else if(o.kind==='college'||o.kind==='drama')lines.push(o.kind==='college'?'Trains philosophers for a Podium.':'Trains actors for a Theater.');
     else if(o.kind==='dairy')lines.push(o.stock+' cheese in storage.');
     if(o.kind==='dairy')lines.push(o.herd.length+' of '+city.dairyLimit+' goats.');
     lines.push(Safety.hazard(o));
     for(const job of jobs.slice(0,3))lines.push(Services.roles[job.kind]+(job.returning?' returning.':' on the road.'));
     ui.info=lines;
   }else ui.info=[V.names[o.kind],({agora:'Place a Food Vendor on a paved stall.',
     block:'Stops roaming walkers on this road.',goat:o.route?'Within reach of a Dairy.':'Needs a nearby Dairy.',road:'Connects homes and workplaces.'})[o.kind]];
 }
 function action(k){
   cancel();
   if(['goals','briefing'].includes(k)&&(Military.districts.includes(ui.id)||city.war&&[7,8].includes(ui.tab))){
     keys.clear();
     if(!city.war||ui.tab===7&&city.myth.hall)Advisors.show(ui,'hall');
     else if(ui.tab===7||['temples','blessings'].includes(ui.id)&&ui.tab!==8)Advisors.show(ui,'sanctuary',city.industry.shrines[0]);
     else Advisors.show(ui,'defense');
     return;
   }
   if(['entry','culture','delivery','arrivals','philosophy','orders','homesteads','knossos','minotaur','encounter','hall','theseus','duel','sandbox','safety','fire','plague','unrest','farms','orchards','flocks','fishing','hunting',...Industry.districts,...Distribution.districts,...Residential.districts,...Festivals.districts,...Military.districts].includes(k)){
     if(location.hash==='#'+k)reset();else location.hash='#'+k;
   }else if(k==='main'){if(location.hash==='#title')reset();else location.hash='#title'}
   else if(k==='sound')notify(front.toggleSound()?'Sound off':'Sound on');
   else if(k==='inventory')window.open('buildings.html','_blank','noopener');
   else if(k==='lab'){
     const views={farms:'pasture',flocks:'pasture',hunting:'pasture',orchards:'pasture',fishing:'entry',sandbox:'entry',hall:'pasture',theseus:'pasture',duel:'pasture',encounter:'pasture',patrol:'pasture',minotaur:'pasture',knossos:'culture',rubble:'trade',orders:'trade',athens:'entry',homesteads:'culture',store:'granary',agoras:'granary',roofs:'dairy',street:'delivery'};
     location.href='play.html#'+(ui.tab===6?'culture':views[ui.id]||(city.industry?'pasture':ui.id));
   }else if(k==='compare'){
     const views={hall:'patrol',theseus:'patrol',duel:'patrol',encounter:'patrol',patrol:'patrol',rubble:'rubble',knossos:'knossos',minotaur:'minotaur',roofs:'pasture',street:'granary',homesteads:'agoras',store:'store',agoras:'agoras',orders:'orders',athens:'athens'};
     const fallback=ui.tab===6?(ui.id==='philosophy'?'philosophy':'venues'):'entry';
     location.href='index.html#compare/latest/'+(views[ui.id]||fallback);
   }
   else if(k==='pause')ui.paused=!ui.paused;
   else if(k==='center'){ui.follow=false;city.cam=[...initialCam]}
   else if(['1','2','4'].includes(k)){ui.speed=Number(k);notify(k+'x speed')}
   else if(k==='controls')ui.info=['Controls','Drag to pan. Use the radar or arrow keys to move.',
     'H selects housing. R selects roads. Drag to build.',
     'Right click to cancel a tool or inspect a site.','P pauses. Z undoes. Escape closes panels.',
     Residential.districts.includes(ui.id)?'G opens the district report. T turns the Stadium.':
     Distribution.districts.includes(ui.id)?'G opens prices. D opens Distribution.':city.industry&&Industry.districts.includes(ui.id)?'G opens Workforce. D opens Distribution.':'G opens goals. D opens Distribution.', 'File starts a fresh scene. Options changes speed.'];
   else if(k==='guide')ui.info=['Culture and housing','A peddler takes food from the Agora to homes.',
     'A fountain supplies water. Food creates shacks.','Build a College and a Podium along the road.',
     'Or build a Drama School and a Theater.','Performers visit homes so shacks can grow.',
     'Add a Fleece Vendor and raise appeal with parks.',
     'Inspect a house for its next requirement.'];
   else if(k==='messages'&&city.chronicle){
     if(ui.letters.length)ui.menu='messages';else notify('No messages yet');
   }else if(k==='census'||k==='messages')census();
   else if(k==='safetyReport'||(['safety','fire','plague','unrest'].includes(ui.id)&&(k==='goals'||k==='briefing'))){
     keys.clear();Advisors.show(ui,'safety');
   }
   else if(city.games&&(k==='cultureReport'||k==='gifts'||Festivals.districts.includes(ui.id)&&(k==='goals'||k==='briefing'))){
     keys.clear();Advisors.show(ui,k==='gifts'||k!=='cultureReport'&&['awards','gardens','avenues'].includes(ui.id)?'gifts':'cultureReport');
   }
   else if(city.residential&&(k==='homes'||k==='revenue'||Residential.districts.includes(ui.id)&&(k==='goals'||k==='briefing'))){
     const housing=k==='homes'||k!=='revenue'&&['housing','elite','appeal'].includes(ui.id);
     keys.clear();Advisors.show(ui,housing?'homes':'taxes');
   }
   else if(k==='prices'||Distribution.districts.includes(ui.id)&&(k==='goals'||k==='briefing')){
     keys.clear();Advisors.show(ui,'prices');
   }
   else if(city.industry&&(k==='labor'||(Industry.districts.includes(ui.id)||ui.tab===2)&&(k==='goals'||k==='briefing'))){
     keys.clear();Advisors.show(ui,'labor');
   }
   else if(city.farms&&ui.id!=='sandbox'&&(k==='goals'||k==='briefing')){
     ui.info=['Husbandry','Build crops and plant orchards on meadow.',
       'One Carding Shed supports up to eight sheep.',
       'Use roads to connect farms and lodges to storage.',
       'Food goes to a Granary. Fleece, olives and grapes',
       'go to a Storehouse. Press D to check supplies.',
       'File opens other practice districts.'];
   }
   else if(ui.id==='sandbox'&&(k==='goals'||k==='briefing')){
     ui.info=['Building sandbox','All implemented building tools are available.',
       'Four trading partners are open. Press P to run.', 'There are no campaign events or victory conditions.',
       'File opens the building inventory in another tab.'];
   }
   else if(city.myth&&(k==='goals'||k==='briefing')){
     if(city.myth.hall)Advisors.show(ui,'hall');else notify('Build a Hero’s Hall on the Mythology tab.');
   }
   else if(k==='goals'||k==='briefing'||k==='distribution'){
     keys.clear();
     if(!city.episode&&k!=='distribution')front.open('briefing',city);
     else Advisors.show(ui,k==='distribution'?'distribution':'goals');
   }
   else notify('Unavailable in this build');
 }
 function chooseAward(key){
   if(!Festivals.available(city).includes(key))return;
   city.festival.selected=key;ui.tab=9;select('monument');
 }
 const rotatable=()=>Festivals.rotate(ui.tool)||city.war&&(ui.tool==='gate'||SHRINEART.plans[ui.tool]);
 function rotate(){
   if(ui.tool==='gate')city.war.gateAxis=1-city.war.gateAxis;
   else if(SHRINEART.plans[ui.tool])city.shrineRotation=((city.shrineRotation||0)+1)%4;
   else if(ui.tool==='avenue')city.festival.side*=-1;
   else city.rotated=!city.rotated;
   preview();
 }
 function activate(k){
   const menu=ui.menu;
   if(ui.advisor||ui.dialog){
     if(ui.advisor?.page==='victory'&&(k==='goals'||k==='distribution'))front.silence();
     const decision=ui.dialog?.decision;
     const result=Advisors.act(city,ui,k||'panel');
     if(decision&&k==='yes')respond(decision);
     if(result==='visit'){
       const post=Trade.sites(city).find(o=>o.partner===Number(k.split(':')[1]));
       cancel();ui.post=post;if(post)Hero.center(city,post.origin);return;
     }
     if(result==='overlay'){
       const overlay=k.slice(8);
       cancel();ui.tab=overlay==='culture'||Festivals.arts.includes(overlay)?6:overlay==='taxes'?5:overlay==='appeal'?9:overlay==='supplies'?3:4;city.overlay=ui.lastOverlay=overlay;return;
     }
     if(result==='award'){
       chooseAward(k.slice(6));return;
     }
     if(result==='company'){
       const g=city.war.groups[Number(k.slice(8))];
       if(g){chooseCompany(g);Hero.center(city,g.flag)}
       return;
     }
     if(result==='centerTemple'){
       const o=ui.advisor.site;cancel();ui.follow=false;
       Hero.center(city,o.origin+Math.floor(o.w/2)+Math.floor(o.h/2)*A.N);return;
     }
     if(result==='departed'){cancel();ui.paused=false;ui.follow=false;last=null;notify(Champions.profile(city).away);return}
     if(result==='summoned'){
       cancel();ui.paused=false;ui.bulletin=Champions.profile(city).travel;last=null;
     }
     if(result==='close')cancel();
     if(result==='briefing'){cancel();keys.clear();front.open('briefing',city)}
     return;
   }
   if(ui.letter?.ending){
     if(k==='restart'){
       try{window.history?.replaceState(null,'','#athens')}catch{}
       enter(city.leader,city.level);
     }
     else if(k==='main')action('main');
     return;
   }
   if(ui.letter?.options){
     if(k==='bribe')respond(k);
     if(k==='fight'||k==='surrender'){
       const required=ui.letter.strength,defense=Chronicle.defense(city);
       const outcome=ui.letter.lastChance?'Athens will fall and the episode will end.':'Knossos will take control of Athens.';
       ui.dialog={decision:k,title:k==='fight'?'Defend Athens?':'Surrender to Knossos?',
         text:k==='surrender'?outcome:'Estimated defense '+defense+' against '+required+'. '+(defense>=required?'Athens will hold.':outcome)};
     }
     return;
   }
   if(ui.post){
     if(ui.info){ui.info=null;return}
     if(k==='close')cancel();
     else if(k==='prevPost'||k==='nextPost'){
       const list=Trade.sites(city),ix=list.indexOf(ui.post);
       ui.post=list[(ix+(k==='prevPost'?-1:1)+list.length)%list.length];Hero.center(city,ui.post.origin);
     }
     else if(k==='help')ui.info=['Trade orders','Connect the tower to the entrance road.','Click Buying or Selling to change an order.',
       'The arrows change the stock limit.','Each partner has an annual quota.'];
     else if(k){
       const swap=Trade.conflict(city,ui.post,k);
       if(swap)Advisors.conflict(ui,k,swap);else Trade.change(city,ui.post,k);
     }
     return;
   }
   if(k?.startsWith('order:')){
     const order=k.slice(6),w=city.war;
     if(order==='cancel')return cancel();
     if(order==='report'){cancel();keys.clear();Advisors.show(ui,'defense');return}
     if(order==='battle'){
       if(!Military.navalRaid(city,w.ship))notify('A sea battle is under way.');
       return;
     }
     if(order==='raid'){
       if(!city.myth.palace)return notify('Build a Palace first.');
       if(w.raid||w.incoming)return notify('An invasion is under way.');
       const p=city.myth.palace.origin;
       const start=[-18*A.N,-16,16,19*A.N].map(d=>p+d).find(i=>Array.from({length:12},(_,j)=>i+j%6-Math.floor(j/6)*A.N).every(t=>Military.open(city,t)));
       if(!start||!Military.raid(city,start))notify('No open approach to the city.');
       return;
     }
     Military.command(city,order);return;
   }
   if(k==='lens'&&ui.tab===7&&city.myth)k=city.war?'templeList':'hallReport';
   if((k==='lens'||k==='summary')&&city.myth?.quest&&ui.tab!==7)k='hallReport';
   if(k==='templeList'||k==='hallReport'){
     keys.clear();cancel();
     if(k==='templeList')Advisors.show(ui,'sanctuary',city.industry.shrines[0]);
     else Advisors.show(ui,'hall');
     return;
   }
   if(k==='duels'||k==='quests'||k==='residents'){
     cancel();if(menu!==k)ui.menu=k;return;
   }
   if(k?.startsWith('resident:')&&ui.id==='quest'){
     const id=k.slice(9),index=city.myth.quest?.index??0;
     city=scene('theseus');Champions.resident(city,id);Champions.quest(city,index);
     Hero.center(city,city.myth.fighter.from);prepare('quest');return;
   }
   if(k?.startsWith('hero:')){
     if(Champions.select(city,k.slice(5)))select('hall');
     return;
   }
   if(k?.startsWith('duel:')){
     const [,name,foe]=k.split(':');
     city=scene('theseus');Champions.duel(city,name,Number(foe));
     Hero.center(city,city.myth.fighter.from);prepare('champions');return;
   }
   if(k?.startsWith('quest:')){
     cancel();
     const m=city.myth;
     if(m.quest?.due!=null&&!m.quest.done)return notify('A quest is in progress.');
     if(m.completed?.has(Number(k.slice(6))))return notify('This quest is complete.');
     m.quest=null;
     if(Champions.quest(city,Number(k.slice(6))))Advisors.show(ui,'hall');
     return;
   }
   if(k==='trading'){
     cancel();if(menu===k)return;
     if(!city.trade)Trade.enable(city);
     ui.partners=Trade.options(city,'all');
     if(!ui.partners.length)return notify('No other trading partners available');
     ui.menu=k;return;
   }
   if(k?.startsWith('post:')||k?.startsWith('pier:')){
     cancel();ui.partner=Number(k.slice(5));ui.tool=k.slice(0,4);return;
   }
   if(k==='warning'){cancel();ui.letter=ui.warning;return}
   if(k==='site'||k==='beast'||k==='locateBeast'||k==='locateHero'){
     const event=k==='site'?ui.letter:null;
     cancel();city.overlay=null;ui.follow=false;
     if(city.myth&&(k==='locateHero'||event?.kind==='arrives')){
       if(city.myth.fighter){ui.follow=true;Hero.follow(city)}
       else if(city.myth.hall){Hero.center(city,city.myth.hall.origin);Advisors.show(ui,'hall')}
     }else if(event?.kind==='slain')Hero.center(city,event.site);
     else if(city.beast)Chronicle.focus(city);
     else if(city.myth?.won)notify(Champions.profile(city).slain.summary);
     return;
   }
   if(k==='closeLetter'){ui.letter=null;deliverNews();return}
   if(k==='letterHelp'){
     const letter=ui.letter;ui.letter=null;
     ui.info=[letter.title,letter.site?'Go to site centers the view on this event.':'The date is when the message was sent.','Open the message scroll to read the letter again.'];return;
   }
   if(k?.startsWith('read:')){cancel();ui.letter=ui.letters[Number(k.slice(5))];return}
   if(k==='ruinHelp'){
     ui.info=['Clear Land','Select Clear Land, then click each tile of rubble.',
       'Once the ground is clear, you can build again.'];return;
   }
   if(city.industry&&k?.startsWith('find')&&areas[k.slice(4)]){
     ui.follow=false;ui.menu=null;city.preview=null;city.cam=[...areas[k.slice(4)]];return;
   }
   if(city.farms&&['findShore','findMeadow','findBoar'].includes(k)){
     ui.follow=false;ui.menu=null;city.preview=null;
     city.cam=k==='findShore'?[185,282]:k==='findBoar'?[72,146]:[50,142];
     return;
   }
   if(k==='findPalace'&&city.residential?.palace){
     ui.follow=false;Hero.center(city,city.residential.palace.origin+2+4*A.N);city.preview=null;return;
   }
   if(k==='rotate'&&rotatable()){rotate();return}
   if(k?.startsWith('award:'))return chooseAward(k.slice(6));
   if(k==='coast'){ui.menu=null;ui.follow=false;city.cam=[181,285];city.preview=null;return}
   if(k==='dismiss'){cancel();return}
   if(k?.startsWith('pick:'))return select(k.slice(5));
   if(k?.startsWith('act:'))return action(k.slice(4));
   if(k==='undo')return undo();
   cancel();
   if(!k)return;
   if(V.groups[k]||V.menus[k]){ui.menu=menu===k?null:k;return}
   if(k.startsWith('tab')){
     ui.tab=Number(k.slice(3));city.overlay=null;ui.lastOverlay=ui.tab===2&&!city.industry?null:V.views[ui.tab][0]?.[1];
     if(!V.views[ui.tab].length&&!(ui.tab===9&&ui.myth))notify('No buildings available here');
   }else if(k.startsWith('see')){
     const layer=V.views[ui.tab][Number(k.slice(3))][1];
     if(!layer||layer==='industry'&&!city.industry||['appeal','taxes','athlete','competitor'].includes(layer)&&!city.residential)notify('Unavailable in this build');
     else {city.overlay=city.overlay===layer?null:layer;ui.lastOverlay=layer}
   }else if(k==='homes'||k==='lens'&&ui.tab===0&&city.residential)action('homes');
   else if(k==='taxes'||k==='lens'&&ui.tab===5&&city.distribution)action('revenue');
   else if(city.games&&(k==='cultureReport'||k==='lens'&&ui.tab===6))action('cultureReport');
   else if(city.games&&(k==='gifts'||k==='lens'&&ui.tab===9))action('gifts');
   else if(k==='lens'&&ui.tab===3)action('prices');
   else if(k==='lens'&&ui.tab===2&&city.industry)action('labor');
   else if(k==='lens'&&ui.tab===4)action('safetyReport');
   else if(k==='incident'&&ui.incident){ui.follow=false;Hero.center(city,ui.incident.site);notify(ui.incident.label)}
   else if(k==='lens'||k==='summary'||k==='radar')ui.radar=k==='lens'?!ui.radar:k==='radar';
   else if(k in city.prices||k==='block'||k==='clear')select(k);
   else action(k);
 }
 function radar(p){
   ui.follow=false;
   const [a,b]=drag.origin;
   city.cam=V.camera(Math.round(a+p[0]-888-14),Math.round(b+p[1]-165-25));
 }
 function hover(p){
   ui.pointer=p;ui.hover=V.hit(ui,...p);changed=true;
   if(drag?.pan){
     const dx=drag.p[0]-p[0],dy=drag.p[1]-p[1];
     if(Math.hypot(dx,dy)>3){drag.moved=true;ui.follow=false}
     if(drag.moved)city.cam=V.camera(drag.cam[0]+dx/30,drag.cam[1]+dy/15);
   }else if(drag?.key==='mini')radar(p);
   preview();
 }
 function down(e){
   if(e.button===2||drag)return;
   const p=point(e);hover(p);
   canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
   if(ui.menu&&!ui.hover?.includes(':')&&(ui.hover==='map'||!ui.hover)){cancel();refresh();return}
   const key=ui.pressed=ui.hover;
   drag={key,p,id:e.pointerId,tile:at(p),cam:city.cam,pan:key==='map'&&(!ui.tool||e.button===1),origin:V.radarOrigin(city.cam)};
   if(key==='mini')radar(p);
   refresh();
 }
 function up(e){
   if(!drag||drag.id!==e.pointerId)return;
   const p=point(e);hover(p);
   const {key,moved,pan}=drag;
   drag=null;ui.pressed=null;
   if(key==='map'&&ui.hover==='map'){
     const tile=at(p);
     if(pan){if(!moved)inspect(p,e.shiftKey)}
     else if(ui.tool==='clear'){if(!A.clear(city,tile))notify('Cannot clear this site')}
     else if(ui.tool==='block'){if(!A.block(city,tile))notify('Choose an open road')}
     else{
       const plan=city.preview;
       if(!A.commit(city,plan))notify(plan?.message||'Site unavailable');
       else if(plan.shrine||['post','pier','palace','hall','stadium','monument'].includes(ui.tool))cancel();
       else if(ui.tool==='granary'&&!city.orders.some(group=>group.items.some(A.market)))
         notify('Build Agoras to distribute food.');
       else if(['agora','great'].includes(ui.tool))notify('Add vendors to distribute goods');
     }
   }else if(key===ui.hover&&key!=='mini')activate(key);
   if(front.active)return;
   if(!ui.info)hover(p);
   refresh();
 }
 // Manual, appendix 2. Bookmarks persist until a different scene loads.
 function keydown(e){
   const k=e.key.toLowerCase(),bookmark=/^f[1-4]$/.test(k);
   if(city.war&&!ui.advisor&&!ui.letter&&!ui.menu&&!ui.dialog&&!ui.post&&/^[1-5]$/.test(k)&&(e.ctrlKey||e.altKey)){
     e.preventDefault();const w=city.war;
     if(e.ctrlKey){w.keys[k]=w.selected.map(g=>g.id);notify('Company selection saved.')}
     else {cancel();ui.tab=8;w.selected=w.groups.filter(g=>w.keys[k]?.includes(g.id));if(w.selected.length)Hero.center(city,w.selected[0].flag)}
     refresh();return;
   }
   if(e.altKey||e.metaKey||e.ctrlKey&&!bookmark)return;
   if(ui.advisor||ui.dialog){
     if(k==='m')front.toggleSound();
     if(!e.repeat&&['escape','enter',' ','g','d'].includes(k)){
       e.preventDefault();
       if(ui.dialog)activate(k==='enter'?'yes':'no');
       else if(k==='g'&&city.episode&&ui.advisor.page!=='goals')activate('goals');
       else if(k==='d'&&ui.advisor.page!=='distribution')activate('distribution');
       else cancel();
       refresh();
     }
     return;
   }
   if(ui.post){
     if(['escape','enter',' '].includes(k)){
       e.preventDefault();if(ui.info)ui.info=null;else cancel();refresh();
     }
     return;
   }
   if(ui.letter){
     if(['escape','enter',' '].includes(k)){e.preventDefault();activate('closeLetter');refresh()}
     return;
   }
   if(k==='g'||k==='d'){e.preventDefault();if(!e.repeat){action(k==='g'?'goals':'distribution');refresh()}return}
   if(k==='m'&&SHRINEART.plans[ui.tool]){
     e.preventDefault();
     if(!e.repeat){
       ui.anchor=ui.anchor==null?city.preview?.objects[0].origin:null;
       if(ui.anchor==null&&!city.preview)notify('Point to the site first.');
       preview();refresh();
     }
     return;
   }
   if(k==='m'){notify(front.toggleSound()?'Sound off':'Sound on');return}
   if((k==='t'||k==='r')&&rotatable()){e.preventDefault();if(!e.repeat){rotate();refresh()}return}
   if(k.startsWith('arrow')){ui.follow=false;keys.add(k);e.preventDefault();return}
   const tab='1234567890-'.indexOf(k);
   if(tab<0&&!bookmark&&!['escape','h','p',' ','r','z','tab'].includes(k))return;
   e.preventDefault();if(e.repeat)return;
   if(bookmark){
     if(e.ctrlKey){ui.bookmarks[k]=[...city.cam];notify('View saved')}
     else if(ui.bookmarks[k]){ui.follow=false;city.cam=[...ui.bookmarks[k]];preview()}
     else notify('No view saved here');
   }else if(tab>=0)activate('tab'+tab);
   else if(k==='tab')ui.radar=!ui.radar;
   else if(k===' '){
     if(ui.lastOverlay)city.overlay=city.overlay?null:ui.lastOverlay;
     else notify('No special view available');
   }else if(k==='escape'){if(!ui.info&&!ui.menu&&!ui.tool)city.overlay=null;cancel()}
   else if(k==='h'||k==='r')select(k==='h'?'house':'road');
   else if(k==='z')undo();
   else if(k==='p'){ui.paused=!ui.paused;ui.menu=null;ui.info=null}
   refresh();
 }
 function loop(now){
   const dt=last==null?0:Math.min(250,now-last);last=now;
   if(front.active){if(!document.hidden)front.update(now)}
   else if(!document.hidden){
     if(!ui.advisor&&!ui.info&&!ui.menu&&!ui.letter&&!ui.post){
       const edge=ui.hover==='map'&&!drag&&ui.pointer;
       const dx=Number(keys.has('arrowright')||!!edge&&edge[0]>833)-Number(keys.has('arrowleft')||!!edge&&edge[0]<5);
       const dy=Number(keys.has('arrowdown')||!!edge&&edge[1]>763)-Number(keys.has('arrowup')||!!edge&&edge[1]<35);
       if((dx||dy)&&!drag){ui.follow=false;city.cam=V.camera(city.cam[0]+dx*dt*.016,city.cam[1]+dy*dt*.032);preview();changed=true}
       if(!ui.paused&&dt){
         const before=city.settlement.tick;
         S.advance(city,dt*ui.speed/1000);
         const b=city.beast,m=city.myth;
         if(m){
           ui.beast=!!b;
           if(ui.follow&&!drag){
             if(m.body)Hero.center(city,m.body.from);
             else if(m.fighter)Hero.follow(city);
             else if(m.phase!=='entering')ui.follow=false;
           }
           for(const cue of m.audio.splice(0)){
             const [x,y]=A.project(m.fighter?.from??m.hall?.origin??0,city.cam);
             if(cue.endsWith('.mp3')||(x>=-60&&x<898&&y>=-60&&y<820))front.effect(cue);
           }
           if(m.phase!==ui.phase){
             ui.phase=m.phase;
             if(m.phase==='duel'||m.phase==='hunt')ui.bulletin=Champions.profile(city).fight;
             if(m.phase==='rest')ui.bulletin=Champions.profile(city).home;
           }
         }
         if(b?.cue&&b.cue!==ui.cue){
           ui.cue=b.cue;
           const [x,y]=A.project(b.from,city.cam);
           if(x>=-60&&x<898&&y>=-60&&y<820)front.effect(b.cue.file);
         }
         if(b?.news&&ui.damage!==b.news){
           ui.damage=b.news;ui.bulletin=b.news.label;
           if(!drag)preview();
         }
         deliverNews();if(before!==city.settlement.tick)changed=true;
       }
     }
     if(ui.time>0&&(ui.time-=dt)<=0){ui.message='';changed=true}
     if(changed)refresh();
   }
   window.requestAnimationFrame(loop);
 }
 async function start(){
   async function decode(src){const image=new Image();image.src=src;await image.decode();return image}
   const [atlas,walkers,sheet,font,heroes,safety,crops,farmwalk,industryart,industrywalk,guildart,marketart,marketwalk,seaart,homeart,festart,warart,shrineart,champions]=await Promise.all([ATLAS,WALKERS,INTERFACE,FONTS,HEROART,SAFETYART,CROPART,FARMWALK,INDUSTRYART,INDUSTRYWALK,GUILDART,MARKETART,MARKETWALK,SEAART,HOMEART,FESTART,WARART,SHRINEART,CHAMPIONS].map(bank=>decode(bank.src)));
   const gods={load(){
     if(!this.promise)this.promise=decode(GODART.src).then(image=>{this.image=image;changed=true});
   }};
   drawMap=A.renderer(atlas,pad,walkers,heroes,safety,crops,farmwalk,industryart,industrywalk,guildart,marketart,marketwalk,seaart,homeart,festart,warart,shrineart,gods,champions);
   draw=V.renderer(drawMap,pad,sheet,font,heroes,champions);
   const opening=await Opening.renderer(pad,decode,sheet,font);
   front=StartGame.bind(canvas,ctx,opening,enter,()=>{last=null;refresh()});
   reset();
   canvas.onpointerdown=e=>front.active?front.pointer(e,'down'):down(e);
   canvas.onpointerup=e=>front.active?front.pointer(e,'up'):up(e);
   canvas.onpointermove=e=>{
     if(front.active)return front.pointer(e,'move');
     if(!drag||drag.id===e.pointerId)hover(point(e));
   };
   canvas.onpointercancel=()=>{
     if(front.active)return front.leave();
     drag=null;ui.pressed=null;city.preview=null;changed=true;
   };
   canvas.onpointerleave=()=>{
     if(front.active)return front.leave();
     if(!drag){ui.hover=null;ui.pointer=null;city.preview=null;changed=true}
   };
   canvas.oncontextmenu=e=>{
     e.preventDefault();
     if(front.active)return front.back();
     if(ui.dialog)ui.dialog=null;
     else if(ui.letter)activate('closeLetter');
     else if(city.war?.selected.length||city.war?.ship)cancel();
     else if(!ui.advisor&&!ui.post&&!ui.letter&&!ui.menu&&!ui.info&&!ui.tool&&!drag)inspect(point(e));else cancel();
     refresh();
   };
   document.addEventListener('paste',front.paste);
   document.onkeydown=e=>front.active?front.keydown(e):keydown(e);
   document.onkeyup=e=>keys.delete(e.key.toLowerCase());
   document.addEventListener('visibilitychange',()=>{last=null;keys.clear();front.visibility()});
   window.addEventListener('blur',()=>{keys.clear();canvas.onpointercancel();canvas.onpointerleave()});
   window.addEventListener('hashchange',reset);
   window.requestAnimationFrame(loop);
 }
 start().catch(error=>{document.getElementById('reason').textContent=error.message;document.getElementById('error').hidden=false});
})();
