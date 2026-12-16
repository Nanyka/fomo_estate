'use strict';
// The date printed on an incoming letter and the month visible when play
// stops can differ. These offsets are specific to the recorded Athens run.
const Chronicle=(()=>{
 const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
 const date=m=>months[m%12]+'  '+(-STORY.episode.year-Math.floor(m/12))+'  BC';
 const scheduled=[];
 const schedule=(kind,letter,at=letter.month+1)=>scheduled.push({...letter,kind,at});
 const [first,second]=EVENTS.raids;
 const warning=raid=>({title:raid.title,body:raid.warning,month:raid.month-1});
 schedule('activation',STORY.episode.events[0]);
 schedule('warning',warning(first));
 schedule('invasion',{...first,lastChance:true});
 schedule('activation',STORY.episode.events[1]);
 schedule('monster',EVENTS.monster);
 schedule('hostile',EVENTS.hostile,EVENTS.hostile.month);
 schedule('fleece',EVENTS.fleece);
 schedule('warning',warning(second));
 schedule('invasion',second);

 function start(city,from){
   const index=from?scheduled.findIndex(e=>e.kind===from):0;
   city.chronicle={index,population:!!from,answers:[],queue:[],history:[],active:null};
 }
 function incoming(city,event){
   const l={...event,date:date(event.month),body:event.body.replaceAll('[player_name]',city.leader)};
   if(l.kind==='invasion'){
     l.options=EVENTS.choices.map(s=>s.replace('[bribe_amount]',l.price));
   }
   return l;
 }
 function next(city){
   const log=city.chronicle;
   if(!log||city.episode.won)return null;
   if(log.active)return log.active;
   const now=Trade.month(city);
   let event=log.queue.shift();
   if(!event&&scheduled[log.index]?.at<=now){
     event=scheduled[log.index++];
   }
   if(!event&&!log.population&&Settlement.status(city).population>=100){
     log.population=true;
     event={...EVENTS.population,month:now,kind:'population'};
   }
   if(!event)return null;
   if(event.kind==='monster')spawn(city);
   if(event.kind==='hostile')log.hostile=true;
   const letter=incoming(city,event);
   if(letter.options||letter.ending)log.active=letter;
   log.history.push(letter);
   return letter;
 }

 // The recorded run bought off both forces. An unrecorded fight uses an
 // estimated strength check, counting residents at Hovel level or higher.
 function defense(city){
   return Math.floor(city.settlement.houses.reduce((n,h)=>n+(h.level>=3?h.residents:0),0)/8);
 }
 function resolve(city,key){
   const log=city.chronicle,attack=log?.active;
   if(!attack?.options||!['bribe','fight','surrender'].includes(key))return false;
   if(key==='bribe'&&city.money<attack.price)return false;
   const cost=key==='bribe'?attack.price:0;
   const won=key==='bribe'||key==='fight'&&defense(city)>=attack.strength;
   city.money-=cost;
   log.answers.push({month:attack.month,key,cost,won});
   log.active=null;delete attack.options;
   attack.result=key==='bribe'?'Paid '+cost+' drachmas.':key==='surrender'?'Surrendered.':won?'City defended.':'Defense failed.';
   const month=Trade.month(city);
   if(!won&&attack.lastChance){
     log.defeated=true;
     log.queue.push({month,kind:'defeat',ending:true,title:'Athens has fallen',body:'Minos has taken the city. Start the episode again or return to the main menu.'});
   }else{
     if(!won)log.conquered=true;
     const outcome=key==='bribe'?EVENTS.paid:won?EVENTS.saved:EVENTS.lost;
     const result={...outcome,month,kind:'result'};
     // Marathon was delivered between the first decision and its receipt.
     if(scheduled[log.index]?.kind==='activation'&&scheduled[log.index].at<=month)
       log.queue.push(scheduled[log.index++]);
     log.queue.push(result);
   }
   return true;
 }

 // The native actor remains around the same meadow in January and May.
 // This patrol is estimated. Its steps cannot traverse buildings or water.
 function spawn(city){
   const home=EVENTS.monster.site;
   city.beast={home,from:home,to:home,dir:5,step:0,born:city.settlement.tick};
   turn(city);
 }
 function turn(city){
   const b=city.beast,{N,X,Y}=Athens;
   const options=[-N,-N+1,1,N+1,N,N-1,-1,-N-1];
   const open=i=>(Athens.ground(i)||Athens.road(city,i))&&!city.occupied.has(i);
   const sequence=[6,5,4,3,2,1,0,7];
   const first=sequence[Math.floor(b.step/3)%8];
   b.to=b.from;
   for(const shift of [0,1,7,2,6,3,5,4]){
     const dir=(first+shift)%8,i=b.from+options[dir];
     if(Math.abs(X(i)-X(b.home))>6||Math.abs(Y(i)-Y(b.home))>6||!open(i))continue;
     if(dir%2&&(!open(b.from+options[dir-1])||!open(b.from+options[(dir+1)%8])))continue;
     b.to=i;b.dir=dir;break;
   }
 }
 const stride=30;
 function advance(city){
   const b=city.beast;
   if(!b)return;
   const n=Math.floor((city.settlement.tick-b.born)/stride);
   while(b.step<n){
     if(!city.occupied.has(b.to))b.from=b.to;
     b.step++;turn(city);
   }
 }
 function tracker(city){
   const b=city.beast,age=city.settlement.tick-b.born;
   return {from:b.from,to:b.to,t:age%stride/stride,dir:b.dir,frame:Math.floor(age/2)};
 }
 function focus(city){
   const {from,to,t}=tracker(city);
   const [x,y]=Athens.project(from,city.cam),[endX,endY]=Athens.project(to,city.cam);
   city.cam=CityView.camera(city.cam[0]+(x+t*(endX-x)-419)/30,city.cam[1]+(y+t*(endY-y)-385)/15);
 }
 return {start,next,resolve,defense,advance,tracker,focus};
})();
