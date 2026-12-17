'use strict';
// Coordinates are in the parent map. Scenes are built with the same commands as the workbench.
const CHECKPOINTS = [
  ...['title','leader','menu','campaign','briefing'].map((id,i)=>({
    id,label:['Main menu','Leader registration','Adventure menu','Adventure list','Episode briefing'][i],
    kind:'Front end',opening:true,hud:true,region:[0,0,1024,768]
  })),
  {id:'athens',label:'Enter Athens',kind:'Athens',camera:ATHENS.camera,source:'entry',hud:true,region:[0,0,1024,768]},
  {id:'entry',label:'Opening terrain',kind:'Athens',camera:ATHENS.camera,region:[0,60,838,678],hint:'The initial camera, terrain, elevation and road, below the pause banner.'},
  {id:'ghost',label:'Housing preview',kind:'Housing',camera:[106,284],region:[560,374,270,182],hint:'Hover beside the road. The green stakes show a valid two-by-two site.'},
  {id:'drag',label:'Drag ten plots',kind:'Housing',camera:[106,284],region:[154,360,684,378],hint:'Ten lots are in the preview. The treasury stays unchanged until release.'},
  {id:'row',label:'Release to build',kind:'Housing',camera:[106,284],region:[154,360,684,378],hint:'The first row costs 150 Dr. The red site is already occupied.'},
  {id:'rows',label:'Two rows',kind:'Housing',camera:[106,284],region:[154,360,684,378],hint:'Twenty vacant lots line the road. The second row costs another 150 Dr.'},
  {id:'arrivals',label:'First arrivals',kind:'Population',camera:[110.5,291],region:[411,293,386,185],referenceRegion:[126,248,386,185],run:true},
  {id:'huts',label:'Occupied huts',kind:'Population',camera:[110.5,291],region:[569,294,258,150],referenceRegion:[284,249,258,150],run:true},
  {id:'fountains',label:'Fountains',kind:'Distribution',camera:[108,284],region:[225,338,400,248]},
  {id:'granary',label:'Granary and maintenance',kind:'Distribution',camera:[108,284],region:[354,215,409,305]},
  ...['store','agoras'].map((id,i)=>({id,label:i?'Agoras menu':'Storehouse preview',
    kind:'Distribution',camera:[108,284],region:[0,0,1024,768],hud:true})),
  {id:'pasture',label:'Western meadow',kind:'Distribution',camera:[42,126],region:[541,427,264,210]},
  {id:'trade',label:'Market district',kind:'Distribution',camera:[130,278],region:[160,220,640,240],hint:'A Food Vendor occupies the middle space. The Trading Post has fifteen empty bays. Nearby foundations are absent from this isolated test.'},
  ...['philosophy','venues'].map((id,i)=>({id,label:['Philosophy menu','College and Podium'][i],
    kind:'Culture',hud:true,camera:[130,278],region:[0,0,1024,768]})),
  ...['knossos','minotaur'].map((id,i)=>({id,label:i?'Minotaur in city':'Knossos demands payment',
    kind:'Campaign',camera:[130,278],hud:true,region:[3,525,832,240]})),
  {id:'patrol',label:'Minotaur patrol',kind:'Mythology',camera:[80,120],hud:true,region:[440,360,170,170]},
  {id:'rubble',label:'Inspect the ruins',kind:'Mythology',camera:[132,270],hud:true,region:[188,504,464,256]},
  {id:'orders',label:'Trade orders',kind:'Distribution',camera:[132,270],region:[0,0,1024,768],hud:true,hint:'The original Trading Post order panel with fleece available.'}
];
function scene(id,live=false){
  if(typeof Military!=='undefined'&&Military.districts.includes(id))return defenseDistrict(id);
  if(typeof Festivals!=='undefined'&&Festivals.districts.includes(id))return festivalDistrict(id);
  if(['safety','fire','plague','unrest'].includes(id))return safetyDistrict(id);
  if(typeof Residential!=='undefined'&&Residential.districts.includes(id))return residentialDistrict(id);
  if(typeof Distribution!=='undefined'&&Distribution.districts.includes(id))return distributionDistrict(id);
  if(typeof Industry!=='undefined'&&Industry.districts.includes(id))return industryDistrict(id);
  if(['farms','orchards','flocks','fishing','hunting'].includes(id))return farmDistrict(id);
  if(id==='sandbox'){
    // A separate blank city. Open all four trade routes and all implemented
    // building groups without adding scripted events to an Athens campaign.
    const s=Athens.create([64,141]);
    s.leader='Sandbox';s.level=1;s.prices=LEVELS[1];s.money=100000;
    Settlement.create(s,9*800+72);Trade.enable(s);Civic.start(s);Husbandry.start(s);Industry.start(s);Distribution.start(s);Residential.start(s);Festivals.start(s);Military.start(s);
    return s;
  }
  if(id==='athens'){
    const city=Athens.create();
    city.money=STORY.episode.treasury;
    city.leader='Kleon';city.level=1;city.prices=LEVELS[1];
    Settlement.create(city);
    Trade.enable(city);Goals.start(city);Chronicle.start(city);Residential.start(city);Festivals.start(city);
    return city;
  }
  if(['hall','theseus','duel'].includes(id))return heroDistrict(id);
  if(id==='encounter'||id==='patrol'){
    const city=scene('minotaur');
    city.cam=[80,120];city.overlay=null;
    if(id==='encounter'){
      // An optional exposed farm. The actual campaign never gets these
      // free sites or residents. All attacks use the ordinary simulation.
      place(city,'road',[54,89],[54,117]);
      place(city,'dairy',[52,93]);
      place(city,'goat',[51,92]);
      for(const y of [91,93,95]){
        place(city,'house',[55,y]);
        city.settlement.houses.at(-1).residents=8;
      }
      Settlement.sync(city);
    }
    Chronicle.next(city);
    if(id==='patrol'){
      // Reconstruct the paused pose in 112-tab342. The next step is
      // northwest, returning to the monster point via the live pathfinder.
      Object.assign(city.beast,{dir:7,from:Athens.cell(58,92),to:Athens.cell(57,92),elapsed:10,born:-5,route:[]});
    }
    return city;
  }
  if(id==='rubble')return scene('orders');
  if(id==='knossos'||id==='minotaur'){
    const city=scene('venues'),invasion=id==='knossos';
    // Match the visible census and treasury. Household distribution is estimated.
    for(const h of city.settlement.houses)h.residents=8;
    Settlement.create(city,(invasion?6:7)*800+72);
    city.money=invasion?14124:13423;city.leader='Kleon';city.level=1;
    Trade.enable(city);Goals.start(city);Chronicle.start(city,invasion?'invasion':'monster');
    return city;
  }
  if(id==='homesteads'){
    // A playable late-episode exercise. Start from the same district commands,
    // with an explicit census and initial inventory. No scripted upgrades.
    const city=scene('culture');
    city.cam=[120,280];city.overlay=null;
    place(city,'store',[154,142]);
    place(city,'fleece',[155,145]);
    place(city,'post',[159,139]);
    city.orders.at(-1).items[0].partner=TRADE.partners[0].id;
    place(city,'road',[158,139]);
    Settlement.create(city,12*800+72);
    Trade.enable(city);Goals.start(city);
    Trade.change(city,Trade.sites(city)[0],'toggle:fleece');
    const find=k=>city.settlement.services.sites.find(o=>o.kind===k);
    for(const h of city.settlement.houses){
      h.residents=24;h.level=3;h.food=48;h.waterUntil=1600;h.philosopherUntil=1600;
    }
    Settlement.sync(city);
    const granary=find('granary');
    granary.stock=2000;
    Supplies.add(granary,'fish',1200);
    Supplies.add(find('store'),'fleece',1500);
    return city;
  }
  if(id==='orders'){
    // Feb 799 BC, native post separated from the highway by one cell.
    const city=district('supply');
    city.cam=[132,270];
    place(city,'podium',[158,150]);
    place(city,'post',[159,139]);
    city.orders.at(-1).items[0].partner=TRADE.partners[0].id;
    const rubble=TRADE.rubble.map(origin=>({kind:'rubble',former:'college',origin,cells:[origin]}));
    for(const o of rubble)city.occupied.add(o.origin);
    city.orders.push({items:rubble,cost:0});
    Settlement.create(city,12*800+72);
    Trade.enable(city);
    city.money=13343;
    city.overlay='distribution';
    const post=Trade.sites(city)[0];
    for(const kind of ['fish','fleece'])Trade.change(city,post,'toggle:'+kind);
    return city;
  }
  if(id==='culture'){
    const city=district('delivery');
    place(city,'college',[154,134]);
    place(city,'podium',[158,150]);
    city.cam=[127,278];
    return city;
  }
  if(id==='philosophy'||id==='venues'){
    const city=Athens.create([130,278]);
    buildStreet(city,'granary');
    for(const kind of ['agora','food','dairy'])for(const xy of DISTRICT.sites[kind])place(city,kind,xy);
    for(const xy of DISTRICT.goats)place(city,'goat',xy);
    // March census and cash are visible in the capture. The split between
    // individual households is estimated, as the save is from a later month.
    city.orders.flatMap(o=>o.items).filter(o=>o.kind==='house').forEach((h,i)=>h.residents=i<14?4:3);
    city.money=14288;
    if(id==='venues'){
      place(city,'college',[154,134]);
      place(city,'podium',[158,150]);
    }
    Settlement.create(city,800);
    city.overlay='philosopher';
    return city;
  }
  // Paused inspection points, using live routes and ordinary dispatch.
  if(id==='street'){
    const city=district('delivery');
    Settlement.advance(city,18.5);
    return city;
  }
  if(id==='roofs'){
    const city=district('roofs');
    city.cam=[49,144];
    Settlement.advance(city,.4);
    return city;
  }
  if(['supply','dairy','delivery'].includes(id))return district(id);
  const step=CHECKPOINTS.find(v=>v.id===id);
  if(!step?.camera)throw Error('No current implementation for '+id);
  const city=Athens.create(step.camera);
  const plan=(tool,x,y,end=y,drag=false)=>Athens.preview(city,tool,Athens.cell(x,y),Athens.cell(x,end),drag);
  if(id==='store'||id==='agoras'){
    buildStreet(city,'granary');
    if(id==='store')city.preview=plan('store',151,169);
    else place(city,'store',[151,169]);
    Settlement.create(city);
    city.leader='Kleon';city.level=1;
    Trade.enable(city);Goals.start(city);Chronicle.start(city);
    return city;
  }
  if(step.run){
    const first=ARRIVAL.plots[0],last=ARRIVAL.plots.at(-1);
    Athens.commit(city,plan('house',first[0],first[1],last[1],true));
    // Run01.sav begins on the 10th day of February, tick 7.
    Settlement.create(city,10*50+7);
    if(!live||id==='huts')Settlement.advance(city,ARRIVAL.times[id]);
  }
  if(id==='ghost')city.preview=plan('house',155,159);
  if(id==='drag')city.preview=plan('house',155,155,174,true);
  if(id==='row'||id==='rows'){
    Athens.commit(city,plan('house',155,155,174,true));
    if(id==='row')city.preview=plan('house',155,173);
    else Athens.commit(city,plan('house',158,156,175,true));
  }
  if(id==='fountains'||id==='granary')buildStreet(city,id);
  if(id==='pasture')place(city,'dairy',DISTRICT.sites.dairy[1]);
  if(id==='trade'){
    Athens.commit(city,plan('agora',155,145));
    Athens.commit(city,plan('food',155,147));
    Athens.commit(city,plan('post',159,139));
  }
  return city;
}

// The replay uses the ordinary build commands. It imports the occupied homes
// and stored cheese once, then advances the same simulation used in free play.
function place(city,tool,from,to=from){
  const first=Athens.cell(...from),last=Athens.cell(...to);
  if(!Athens.commit(city,Athens.preview(city,tool,first,last,first!==last)))
    throw Error('Could not place '+tool+' at '+from.join(', '));
}
function buildStreet(city,id){
  // Keep the 4 + 4 herd allocation of the legacy street replay. Changing
  // its departing herdsman also changes who intercepts the Minotaur's shot.
  city.dairyLimit=4;
  const sites=DISTRICT.sites;
  for(const first of [0,10])place(city,'house',sites.house[first],sites.house[first+9]);
  place(city,'road',[154,153],[154,175]);
  place(city,'road',[154,175],[157,175]);
  for(const xy of sites.fountain)place(city,'fountain',xy);
  if(id==='fountains')return;
  for(const kind of ['maintenance','granary'])place(city,kind,sites[kind][0]);
}
function district(id){
  const city=Athens.create(id==='dairy'?[50,138]:id==='supply'?[107,284]:[115,286]);
  buildStreet(city,'granary');
  for(const kind of ['agora','food'])for(const xy of DISTRICT.sites[kind])place(city,kind,xy);
  if(id==='roofs'){
    for(const x of [45,47,49])place(city,'dairy',[x,118]);
    for(const x of [57,58,56,55,54,53,51,50,49,48,47,46])place(city,'goat',[x,115]);
  }else{
    for(const xy of DISTRICT.sites.dairy)place(city,'dairy',xy);
    for(const xy of DISTRICT.goats)place(city,'goat',xy);
  }
  const items=city.orders.flatMap(o=>o.items);
  items.filter(o=>o.kind==='house').forEach((home,i)=>home.residents=DISTRICT.residents[i]);
  items.find(o=>o.kind==='granary').stock=DISTRICT.stock;
  Settlement.create(city,11*800);
  Services.resumeBuyer(city);
  if(id==='delivery')Settlement.advance(city,25);
  return city;
}

// A playable exercise for the returning parent city. Episode one's build
// flags forbid both the Palace and the Hall. This layout is a new scenario.
function heroDistrict(id){
  if(!THESEUS.nextParentAllowed)throw Error('The hero is unavailable here.');
  const s=scene('minotaur');
  Chronicle.next(s);Civic.start(s);Festivals.start(s);
  s.overlay=null;s.cam=[100,155];
  const shift=([x,y])=>[x+8,y];
  const build=(kind,start,end=start)=>place(s,kind,shift(start),shift(end));
  // Complete the ring last so construction doesn't repeatedly flood the map.
  build('road',[71,101],[71,117]);
  // Local workers live along the avenue to the main highway.
  for(const x of [69,72])for(let y=110;y<=114;y+=2){
    build('house',[x,y]);s.settlement.houses.at(-1).residents=8;
  }
  build('house',[72,106]);s.settlement.houses.at(-1).residents=8;
  build('house',[72,108]);s.settlement.houses.at(-1).residents=8;
  build('house',[75,115]);s.settlement.houses.at(-1).residents=8;
  build('road',[65,101],[76,101]);
  build('palace',[64,92]);
  for(const x of [70,71,76,77])for(let y=95;y<=100;y++)build(x===71&&y<=98?'column':'park',[x,y]);
  for(const x of [72,73,74,75])build('column',[x,94]);
  for(const x of [72,74])build('flowers',[x,95]);
  build('road',[65,109],[71,109]);
  for(const x of [65,68]){
    build('store',[x,106]);
    const warehouse=s.orders.at(-1).items[0];
    const kind=x===65?'marble':'wine';
    Supplies.add(warehouse,kind,THESEUS[kind]*Supplies.load);
  }
  build('wall',[63,91],[79,91]);
  for(const x of [63,79])build('wall',[x,92],[x,104]);
  build('wall',[64,104],[70,104]);build('wall',[72,104],[78,104]);
  build('gate',[71,104]);
  if(id!=='hall')build('hall',[72,97]);
  const m=s.myth;
  m.events.push({...THESEUS.available,kind:'available',month:Trade.month(s)});
  Chronicle.next(s);
  if(id==='duel'){
    // Advance the same simulation to the start of the hunt. No teleport or
    // separate scripted fight, the monster can be anywhere on its patrol.
    if(!Hero.send(s))throw Error('Check the hero district requirements.');
    while(m.phase!=='hunt'&&s.settlement.tick<8000)Settlement.advance(s,1/40);
    if(m.phase!=='hunt')throw Error('Theseus could not reach his Hall.');
    Chronicle.next(s);m.audio.length=0;
    Hero.follow(s);
  }
  return s;
}

// A small occupied street, separate from the Athens campaign. Its seeded
// stock, fire, quarantine and unrest are starting conditions for exercises.
function safetyDistrict(id){
  const c=Athens.create([61,158]);
  c.leader='Athens';c.level=1;c.prices=LEVELS[1];
  Settlement.create(c,9*800+72);
  for(let x=50;x<76;x+=2)place(c,'house',[x,115]);
  for(const [kind,x] of [['watch',54],['infirmary',58],['maintenance',64],['fountain',68]])
    place(c,kind,[x,118]);
  for(const h of c.settlement.houses)Object.assign(h,{residents:16,food:32,level:2,fed:true});
  Settlement.sync(c);Settlement.advance(c,5.55);
  const houses=c.settlement.houses,s=c.safety;
  if(id==='fire'){
    Safety.ignite(c,houses[5]);Settlement.advance(c,.2);
  }else if(id==='plague'){
    s.health=45;
    for(const i of [4,7])Safety.infect(c,houses[i],true);
    Settlement.sync(c,true);Settlement.advance(c,.55);
  }else if(id==='unrest'){
    s.feeling=24;s.unlocked=true;
    for(const h of houses)h.crime=85;
    Safety.emerge(c,houses[6],'mugger');Settlement.advance(c,.7);
  }
  return c;
}

// Practice scenarios have an employed district and mature crops at the start.
// Their clocks, workers, carts and harvests all use the free-build simulation.
function farmDistrict(id){
  const c=scene('sandbox'),f=c.farms,coast=id==='fishing';
  c.settlement.calendar=id==='farms'?800+520:id==='orchards'?7*800+520:9*800+72;
  const build=(kind,x,y)=>{place(c,kind,[x,y]);return c.orders.at(-1).items[0]};
  if(coast){
    c.cam=[181,280];
    place(c,'road',[157,123],[186,123]);
    place(c,'road',[186,122],[186,120]);
    place(c,'road',[185,120],[185,119]);
    build('fishery',185,117).boat=180;
    build('urchin',187,122);
    build('maintenance',182,124);
    build('granary',179,119);
    build('maintenance',171,121);
    for(let x=162;x<=178;x+=2)build('house',x,124);
  }else{
    c.cam=id==='hunting'?[63,149]:[50,142];
    if(id==='farms'){
      for(const [k,x,n] of [['wheat',42,1320],['carrot',45,1830],['onion',48,1760],['wheat',51,1440]])
        build(k,x,114).growth=n;
    }else if(id==='orchards'){
      build('grower',49,115);
      place(c,'vine',[44,112],[48,115]);
      place(c,'olive',[51,110],[55,114]);
      for(const o of f.trees){o.growth=1460+o.origin%430;o.care=94}
    }else if(id==='flocks'){
      build('carder',49,115);
      for(const [x,y] of [[45,115],[46,112],[49,112],[51,115],[53,112],[54,115],[48,114],[53,111]])
        build('sheep',x,y).wool=(x+y)%2?92:100;
    }else build('hunter',57,115);
    const food=id==='farms'||id==='hunting';
    build(food?'granary':'store',id==='hunting'?56:48,118);
    build('maintenance',id==='hunting'?53:45,118);
    build('maintenance',65,118);
    for(let x=60;x<=80;x+=2)build('house',x,115);
  }
  for(const h of c.settlement.houses)Object.assign(h,{residents:16,food:32,level:2,fed:true});
  Settlement.sync(c);
  Settlement.advance(c,1);
  return c;
}

// Industry exercises share the blank sandbox's rules and resource locations.
// Inventory, partial batches and occupied housing are initial conditions only.
function industryDistrict(id){
  const c=scene('sandbox');
  const build=(kind,x,y)=>{place(c,kind,[x,y]);return c.orders.at(-1).items[0]};
  const stock=(x,y,goods)=>{
    const store=build('store',x,y);
    for(const [k,n] of Object.entries(goods))Supplies.add(store,k,n);
  };
  const housing=(x,y,n)=>{for(let i=0;i<n;i++)build('house',x+2*i,y)};
  if(id==='industry'){
    c.cam=[51,142];c.settlement.calendar=7*800+520;
    build('grower',49,115);
    place(c,'vine',[44,112],[48,115]);place(c,'olive',[51,110],[55,114]);
    for(const o of c.farms.trees){o.growth=1470+o.origin%410;o.care=94}
    const winery=build('winery',44,118),press=build('press',53,118);
    Object.assign(winery,{input:100,work:270});Object.assign(press,{input:100,work:250});
    stock(48,118,{olives:200,grapes:100});
    build('maintenance',46,118);build('maintenance',65,118);housing(59,115,12);
  }else if(id==='materials'){
    c.cam=[48,144];
    build('timber',44,115);build('masonry',52,115);
    stock(47,118,{});build('maintenance',45,118);build('maintenance',64,118);
    housing(56,115,10);
  }else if(id==='artisans'){
    c.cam=[115,199];
    Industry.platform(c,Athens.cell(109,105));
    build('guild',106,115);stock(115,118,{marble:1600,wood:800,sculpture:800});
    build('maintenance',109,118);build('maintenance',99,118);housing(88,115,9);
  }else if(id==='mining'){
    c.cam=[98,180];
    build('mint',85,115);build('foundry',94,115);
    stock(89,118,{});build('maintenance',87,118);build('maintenance',103,118);
    housing(98,115,10);
  }else{
    c.cam=[101,184];
    build('foundry',95,115);
    const armory=build('armory',91,118),studio=build('studio',100,115);
    Object.assign(armory,{work:270,input:100});Object.assign(studio,{work:230,input:400});
    stock(95,118,{bronze:600});build('maintenance',93,118);build('maintenance',113,118);
    housing(103,115,13);
  }
  for(const h of c.settlement.houses)Object.assign(h,{residents:16,food:32,level:2,fed:true});
  Settlement.sync(c);Settlement.advance(c,1);
  return c;
}

// Prepared supply districts. Only initial stocks, residents, trade orders
// and the elite customer are fixtures. The normal city clock moves every load.
function distributionDistrict(id){
  const c=scene('sandbox'),I=Athens.cell;
  const build=(kind,x,y,goods={})=>{
    place(c,kind,[x,y]);
    const o=c.orders.at(-1).items[0];
    for(const [k,n] of Object.entries(goods))Supplies.add(o,k,n);
    return o;
  };
  const housing=(x,y,n)=>{for(let i=0;i<n;i++)build('house',x+2*i,y)};
  const trade=(kind,x,y,partner,orders)=>{
    const plan=Athens.preview(c,kind,I(x,y)),o=plan.objects[0];o.partner=partner;
    if(!Athens.commit(c,plan))throw Error(kind+' site '+x+' '+y+' '+plan.message);
    for(const [k,limit] of Object.entries(orders)){
      Trade.change(c,o,'toggle:'+k);o.rows.find(r=>r.kind===k).limit=limit;
    }
  };
  if(id==='harbor'){
    c.cam=[181,285];
    place(c,'road',[157,123],[182,123]);
    build('maintenance',180,124);build('store',179,120,{oil:400});
    build('granary',174,119);housing(162,124,9);housing(164,121,5);
    trade('pier',187,122,5,{wheat:6,marble:4,oil:4});
  }else if(id==='market'||id==='ranch'){
    c.cam=id==='market'?[61,151]:[72,163];
    build('granary',49,113,{carrots:800,fish:400,cheese:400});
    build('store',52,118,{oil:500,fleece:400,wine:300,armor:400,wheat:800});
    build('maintenance',54,115);
    const lot=build('great',58,115);
    for(const [n,k] of Distribution.vendors.entries()){
      const i=lot.slots[n];build(k,Athens.X(i),Athens.Y(i));
    }
    const estate=I(66,118);
    const cells=Array.from({length:16},(_,n)=>estate+n%4+Math.floor(n/4)*Athens.N);
    if(!Athens.commit(c,{free:true,total:0,objects:[{kind:'house',origin:estate,cells,ok:true,elite:true,
        residents:16,level:4,food:0}]}))throw Error('Obstructed elite residence');
    place(c,'park',[63,122],[72,124]);place(c,'park',[63,118],[65,121]);
    const ranch=build('ranch',70,114);ranch.horses=id==='ranch'?6:4;ranch.stock=200;
    build('maintenance',70,118);housing(55,118,1);housing(64,115,3);
    housing(76,118,10);
  }else if(id==='caravans'){
    c.cam=[65,155];
    build('store',62,114,{oil:400,fleece:600});
    build('granary',64,118,{wheat:800});
    build('maintenance',69,115);housing(74,115,16);
    build('maintenance',90,118);
    trade('post',56,113,3,{fish:5,wheat:6});
    trade('post',68,118,4,{wine:4,oil:4});
  }else{
    c.cam=[58,151];
    const granary=build('granary',48,113,{onions:1200,carrots:800,wheat:400});
    const near=build('granary',60,118);
    granary.orders={onions:2};near.orders={carrots:1};near.limits={carrots:6};
    const stock=build('store',53,118,{wood:800,fleece:800,oil:400});
    stock.orders={wood:2};
    const depot=build('store',63,114);
    depot.orders={fleece:1};depot.limits={fleece:4};
    build('maintenance',56,115);build('maintenance',73,118);housing(66,115,11);
  }
  for(const h of c.settlement.houses)if(h.elite){
    Object.assign(h,{level:3,philosopherUntil:9600,actorUntil:9600,athleteUntil:9600,competitorUntil:9600});
  }else Object.assign(h,{residents:24,level:4,food:id==='market'||id==='ranch'?0:40,
    fed:true,waterUntil:9600,philosopherUntil:9600,actorUntil:id==='market'||id==='ranch'?9600:0});
  Settlement.sync(c);Settlement.advance(c,0.5);
  return c;
}

// The five districts are snapshots of one neighborhood. Use actual build
// orders for the Palace, supplies and housing so clearing them works normally.
function residentialDistrict(id){
  const c=scene('sandbox'),I=Athens.cell,rich=['elite','palace','taxes','lot'].includes(id);
  const build=(kind,x,y,goods={})=>{
    const plan=Athens.preview(c,kind,I(x,y));
    if(!Athens.commit(c,plan))throw Error(kind+' at '+x+','+y+': '+plan.message);
    const o=c.orders.at(-1).items[0];
    for(const [k,n] of Object.entries(goods))Supplies.add(o,k,n);
    return o;
  };
  const gardens=(x,y,x2,y2)=>place(c,'park',[x,y],[x2,y2]);
  const houses=(x,y,n)=>{for(let i=0;i<n;i++)build('house',x+2*i,y)};
  c.cam=rich?[69,155]:[66,159];
  if(id==='palace')c.cam=[73,153];
  if(id==='taxes')c.cam=[66,157];
  build('granary',48,113,{cheese:1800,fish:1200});
  build('store',52,114,{oil:600,fleece:600,wine:300,armor:600,wheat:400});
  build('ranch',47,118).horses=6;
  build('maintenance',54,118);
  const agora=build('great',56,115);
  for(const [n,k] of Distribution.vendors.entries()){
    const i=agora.slots[n],stall=build(k,Athens.X(i),Athens.Y(i));
    stall.stock=[800,300,300,300,400,400][n];
  }
  build('fountain',52,118);build('maintenance',74,118);
  if(rich)build('palace',69,108);
  if(rich&&id!=='lot')build('tax',62,118);
  if(!rich){
    houses(62,115,6);
    if(id==='housing'){
      gardens(62,112,73,114);
      for(let x=62;x<74;x+=2)build('flowers',x,110);
    }
  }
  if(rich){
    place(c,'road',[73,117],[73,123]);place(c,'road',[61,123],[73,123]);
    houses(61,124,6);
    if(id==='taxes'){
      build('tax',60,121);
      build('tax',73,124);
    }
    for(let x=64;x<=70;x+=2)build('flowers',x,118);
    gardens(62,120,72,120);
    build('maintenance',71,121);
    for(let x=62;x<=68;x+=3)build('column',x,122);
  }else if(id==='appeal')houses(62,118,6);
  else{
    houses(62,118,1);houses(72,118,1);
    for(let x=64;x<72;x+=2)build('flowers',x,118);
    gardens(62,120,73,120);
  }
  if(rich){
    for(let x=62;x<68;x+=2)build('flowers',x,111);
    gardens(62,108,68,110);gardens(62,113,63,114);build('flowers',62,115);
    for(const y of [111,113,115])build('column',68,y);
    for(const y of [112,114,116])build('park',68,y);
    if(id!=='lot')build('elite',64,113);
  }
  build('theater',75,112).showUntil=1600;
  build('gym',80,114);build('drama',83,114);
  build('stadium',76,118).showUntil=1600;
  build('fountain',81,118);build('podium',83,118).showUntil=1600;
  build('college',85,118);build('maintenance',86,115);
  houses(88,115,10);houses(88,118,10);
  build('maintenance',108,118);
  for(const [j,h] of c.settlement.houses.entries()){
    if(h.elite){
      if(id!=='elite')Object.assign(h,{residents:20,level:4,arms:4,wine:12,horse:4});
    }else{
      const local=Athens.X(h.origin)<75;
      const level=local&&id==='housing'?1+j%6:local&&id==='appeal'?3:4;
      Object.assign(h,{level,residents:Math.min(32,h.rules[level].capacity),
        food:64,fleece:8,oil:8,waterUntil:4000});
    }
    Object.assign(h,{philosopherUntil:4800,actorUntil:4800,athleteUntil:4800,competitorUntil:4800,fed:true});
  }
  c.settlement.parties=[];Settlement.sync(c);
  if(id==='taxes'){c.cam=[65,160];c.overlay='taxes'}
  if(id==='appeal')c.overlay='appeal';
  if(id==='elite'){
    // Start the arriving party near the district. The last road segment,
    // occupation, service visits and subsequent waves all use the live rules.
    for(const p of c.settlement.parties)if(p.home.elite)p.launch-=Math.max(0,p.path.length-13)*Settlement.steps;
    c.settlement.nextArrival=1;
  }
  if(id!=='housing')Settlement.advance(c,.5);
  return c;
}

// Practice cities use the same construction checks, inventory, clocks and
// road network as an empty sandbox. Only the starting conditions differ.
function festivalDistrict(id){
  const hosted=id==='games',arts=id==='performers';
  const c=hosted||arts?residentialDistrict('housing'):scene('sandbox');
  const I=Athens.cell,put=(kind,x,y,x2=x,y2=y)=>place(c,kind,[x,y],[x2,y2]);
  const award=(k,x,y)=>{
    Games.grant(c,k);c.festival.selected=k;put('monument',x,y);c.festival.selected=null;
  };
  if(id==='gift'){
    Games.grant(c,'population');return c;
  }
  if(hosted||arts){
    c.cam=hosted?[77,173]:[84,178];
    put('park',75,109,83,111);
    put('ionic',75,108,80,108);
    put('pond',86,109);put('maze',81,120);
    put('gazebo',84,121);put('flowers',86,121);
    put('park',81,123,86,125);
    put('column',74,120,74,124);
    if(hosted){
      // A city with a previous Olympian win. Results still depend on
      // staffing, coverage and the contest draw at the start of the Games.
      c.leader='Kleon';c.settlement.calendar=3880;
      Games.start(c,{enabled:true,host:true,seed:1});
      // The clear 3 × 3 lot west of the Stadium can hold the prize.
    }else{
      // A recent debate keeps the homes near the Agora staffed while
      // the schools and venues prepare their first public performances.
      for(const [j,h] of c.settlement.houses.entries()){
        for(const k of Festivals.arts)h[k+'Until']=0;
        if(j<10)h.philosopherUntil=3200;
      }
      for(const o of c.settlement.services.sites)if(['stadium','podium','theater'].includes(o.kind))o.showUntil=0;
    }
    return c;
  }
  c.cam=[66,159];
  if(id==='avenues'){
    put('avenue',51,117,60,117);put('boulevard',61,117,80,117);
    put('fountain',58,114);put('maintenance',59,118);put('fountain',71,119);
    put('college',74,113);put('podium',66,119);
    put('gym',77,119);put('maintenance',72,114);
    for(const x of [60,62,64,66,68,70])put('house',x,114);
    for(const x of [62,64,68,73,75])put('house',x,119);
    put('park',60,111,71,113);put('park',62,121,73,123);
    put('flowers',58,112);put('gazebo',75,121);
    for(const h of c.settlement.houses)
      Object.assign(h,{residents:24,level:3,waterUntil:2400,food:64,fleece:12,philosopherUntil:2400,fed:true});
    c.settlement.parties=[];Settlement.sync(c);
    return c;
  }
  put('road',65,106,65,128);
  put('boulevard',53,117,78,117);
  put('park',62,113,64,115);put('park',66,113,68,115);
  put('bench',61,115);put('bench',69,115);
  put('ionic',60,112,60,115);put('corinthian',70,112,70,115);
  put('pond',56,112);put('pond',71,112);
  put('flowers',58,110);put('flowers',71,110);
  put('park',57,119,59,121);put('park',71,119,73,121);
  if(id==='awards'){
    for(const [i,k] of ['hero','victory','happiness','colony'].entries())
      award(k,[61,66,61,66][i],[109,109,119,119][i]);
    for(const k of ['population','scholar','athlete','conquest','diplomacy'])Games.grant(c,k);
    put('park',61,125,64,126);put('park',66,125,69,126);
  }else{
    put('maze',61,109);put('maze',66,109);
    put('gazebo',61,119);put('gazebo',68,119);
    put('flowers',63,119);put('flowers',66,119);
    put('column',61,122,64,122);put('column',66,122,69,122);
    put('park',61,123,64,125);put('park',66,123,69,125);
    put('bench',64,111);put('bench',69,111);
  }
  return c;
}

// The drills use only initial residents, goods and prebuilt structures.
// After loading, all orders run on the regular sandbox clock.
function defenseDistrict(id,tool){
  if(id==='champions'||id==='quest'){
    const c=scene('theseus');
    if(id==='champions')Champions.duel(c,'achilles',0);
    else{Champions.resident(c,'jason');Champions.quest(c,0)}
    Hero.center(c,c.myth.fighter.from);return c;
  }
  const c=scene('sandbox'),I=Athens.cell;
  const build=(kind,x,y,goods)=>{
    place(c,kind,[x,y]);
    const o=c.orders.at(-1).items[0];
    for(const [k,n] of Object.entries(goods||{}))Supplies.add(o,k,n);
    return o;
  };
  const housing=(x,y,n)=>{
    place(c,'house',[x,y],[x+2*n-1,y]);
    for(const h of c.orders.at(-1).items)Object.assign(h,{residents:24,level:3,waterUntil:4800,food:90,fleece:10,philosopherUntil:4800});
  };
  c.leader='Kleon';
  if(id==='fleet'||id==='dock'){
    c.cam=[181,285];
    place(c,'road',[157,123],[186,123]);
    build('palace',162,114);build('maintenance',180,124);
    build('store',179,120,{wood:400,armor:400});build('fountain',174,121);
    housing(162,124,9);housing(168,121,3);housing(176,121,1);housing(182,124,2);
    if(id==='fleet')build('wharf',187,122);
  }else if(['temples','blessings','platform'].includes(id)){
    c.cam=id==='blessings'?[80,151]:[66,151];
    for(let i=0;i<4;i++)build('store',49+3*i,118,{marble:3200});
    build('store',61,118,{wood:2400,sculpture:800});
    if(id!=='blessings'){build('guild',56,115);build('guild',58,115)}
    build('maintenance',54,115);
    build('fountain',64,118);build('maintenance',66,118);
    housing(68,118,16);housing(86,115,8);build('maintenance',84,115);
    if(id==='temples')build('hermes',60,105);
    if(id==='blessings'){
      Shrines.finish(c,build('ares',64,104));
      Shrines.finish(c,build('apollo',73,101));
      build('palace',57,108);
      build('granary',50,113,{cheese:800});
    }
    if(id==='platform'){
      const plan=SHRINEART.plans[tool];
      c.cam=[Math.round(118+60+plan.w/2-(117-plan.h/2)),Math.round(155+(plan.w-plan.h)/2)];
    }
  }else{
    c.cam=id==='siege'?[85,149]:[79,151];
    build('palace',67,108);
    build('maintenance',73,115);build('maintenance',57,115);
    build('fountain',62,115);build('fountain',75,115);
    housing(57,118,4);housing(73,118,4);
    for(const [x,level] of [[65,4],[69,3]]){
      const o={kind:'house',origin:I(x,118),elite:true,level,food:120,oil:10,fleece:12,
        arms:4,wine:10,horse:level===4?4:0,ok:true,cells:Array.from({length:16},(_,n)=>I(x+n%4,118+Math.floor(n/4))),
        residents:level===4?20:16,philosopherUntil:4800,actorUntil:4800,athleteUntil:4800,competitorUntil:4800};
      if(!Athens.commit(c,{free:true,total:0,objects:[o]}))throw Error('Missing elite garrison');
    }
    place(c,'park',[64,122],[73,124]);
    for(const x of [65,69]){Games.grant(c,'victory');build('monument',x,125)}
    build('stadium',82,118).showUntil=4000;
    housing(84,115,5);
    place(c,'road',[64,106],[81,106]);place(c,'road',[77,106],[77,117]);
    for(const y of [104,105]){
      place(c,'wall',[59,y],[74,y]);place(c,'wall',[80,y],[86,y]);
    }
    c.war.gateAxis=1;build('gate',77,104);
    if(id!=='wallsite'){
      build('tower',66,104);build('tower',72,104);
    }
    if(id==='siege')c.war.incoming={tick:160,tile:I(66,90),count:12};
  }
  c.settlement.parties=[];Settlement.sync(c);
  return c;
}
