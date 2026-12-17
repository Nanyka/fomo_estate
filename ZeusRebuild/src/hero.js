'use strict';
// Heroes versus their matched opponents. Both are speed-7 figures. Matched
// hero combat has a dedicated countdown, independent of civilian wounds.
const Hero=(()=>{
 const {route,open,pass,facing,distance,offsets,stride,roll}=Minotaur;
 const {N,X,Y,road}=Athens;
 const profile=s=>s.myth?.champion?Champions.profile(s):THESEUS;
 function checklist(s){
   const T=profile(s),m=s.myth,l=T.labels;
   const marble=Supplies.available(s,'marble'),wine=Supplies.available(s,'wine');
   const a=m.appeal;
   const rows=m.champion?Champions.requirements(s):[
     [!!m.near,!m.palace?l.noPalace:m.near?l.near:l.far],
     [a>T.appeal,l.appeal[a<=0?0:a<26?1:a<=60?2:a<90?3:4]],
     [m.protected,m.protected?l.protected:l.unprotected],
     [marble>=T.marble,marble+' '+l.stored],
     [wine>=T.wine,wine+' '+l.stored]
   ].map(([ok,value],i)=>({ok,value,label:T.requirements[i].label}));
   if(m.paid)for(const r of rows){r.ok=true;r.value=''}
   const ready=m.phase==='waiting'&&!!m.hall&&m.access!=null&&rows.every(r=>r.ok);
   const status=m.phase==='quest'?T.away:m.phase==='arriving'&&m.blocked?T.blocked:m.phase==='waiting'?(!m.hall||m.access==null?T.road:ready?T.ready:T.unworthy):
     m.phase==='called'?T.travel:m.phase==='rest'?T.rest:['hunt','duel'].includes(m.phase)?T.fight:T.home;
   return {rows,ready,status};
 }
 function send(s){
   const m=s.myth;
   if(!m||!checklist(s).ready)return false;
   if(!m.paid&&m.champion){
     if(!Champions.pay(s))return false;
   }else if(!m.paid){
     const T=THESEUS;
     Supplies.withdraw(s,'marble',T.marble);
     Supplies.withdraw(s,'wine',T.wine);
     m.paid=true;
   }
   m.phase='called';m.due=Trade.month(s)+1+roll(m,3);
   // An undo must never return stock to the city after it has been paid.
   s.orders.push({items:[],permanent:true,cost:0});
   return true;
 }
 function cue(m,file){if(file)m.audio.push(file)}
 function letter(s,kind,site){
   s.myth.events.push({...profile(s)[kind],kind,site,month:Trade.month(s)});
 }
 function actor(i){
   return {from:i,to:i,elapsed:0,dir:5,age:0,path:[],refresh:0};
 }
 function dismiss(s){
   const m=s.myth,b=s.beast;
   if(b&&['duel','closing'].includes(b.action)){
     b.action='walk';b.elapsed=0;b.to=b.from;b.route=[];b.scan=1;
   }
   if(m.quest&&!m.quest.done)m.quest.due=null;
   m.phase='waiting';m.fighter=null;m.due=null;m.events=m.events.filter(e=>e.kind==='slain');
 }
 function pathOnRoad(s,from,to){
   if(to==null)return [];
   const tree=Settlement.network(s,from),p=[];
   if(!tree.has(to))return p;
   for(let i=to;i!==from;i=tree.get(i))p.push(i);
   return p.reverse();
 }
 // A reserved Agora strip remains a public road.
 function legal(s,h,to){
   if(h===s.myth.fighter&&s.myth.phase==='arriving')return road(s,to);
   return pass(s,h.from,to)||road(s,to)&&distance(h.from,to)===1;
 }
 function move(s,h){
   if(h.from===h.to)return true;
   if(!legal(s,h,h.to)){
     h.to=h.from;h.path=[];h.elapsed=0;return true;
   }
   if(++h.elapsed<stride)return false;
   h.from=h.to;h.elapsed=0;
   return true;
 }
 function step(s,h){
   const next=h.path.shift();
   if(next==null||!legal(s,h,next)){h.path=[];return false}
   h.to=next;h.dir=facing(h.from,next);return true;
 }
 function approach(s,h,at){
   if(!h.path.length||s.settlement.tick>=h.refresh){
     const targets=new Set(offsets.map(d=>at+d).filter(i=>open(s,i)));
     h.path=route(s,h.from,targets,N)||[];
     h.refresh=s.settlement.tick+16;
   }
   return step(s,h);
 }
 function nearRoad(s,h){
   const m=s.myth;
   if(m.access==null)return;
   if(!h.path.length)h.path=route(s,h.from,new Set(Settlement.network(s).keys()),N)||[];
   if(!step(s,h))return;
 }
 function patrol(s,h){
   const m=s.myth;
   if(m.access==null)return;
   if(m.phase==='return'){
     if(h.from===m.access){visit(s,'rest');return}
     if(!h.path.length)h.path=pathOnRoad(s,h.from,m.access);
     if(!h.path.length)nearRoad(s,h);else step(s,h);
     return;
   }
   if(!Settlement.network(s).has(h.from)){nearRoad(s,h);return}
   // The patrol budget advances by the speed code each tick.
   if(h.roamed>=3840){m.phase='return';h.path=[];return}
   const ways=[1,N,-1,-N].map(d=>h.from+d).filter(j=>road(s,j)&&open(s,j));
   const ahead=ways.filter(j=>j!==h.last),choices=ahead.length?ahead:ways;
   if(!choices.length){m.phase='return';return}
   h.path=[choices[roll(m,choices.length)]];h.last=h.from;
   step(s,h);
 }
 function face(h,b){
   h.dir=facing(h.from,b.from);b.dir=(h.dir+4)%8;
   for(const a of [h,b]){a.to=a.from;a.elapsed=0;a.path=[]}
 }
 function lock(s,h,b){
   const m=s.myth;
   face(h,b);
   b.action=m.phase='duel';m.remaining=300;
   b.target=null;b.route=[];b.bolt=null;
 }
 function duel(s,h,b){
   const m=s.myth;
   const T=profile(s);
   h.elapsed++;b.elapsed++;
   if(h.elapsed%HEROART.attack.length===0)cue(m,T.sounds.attack[roll(m,2)]);
   if(b.elapsed%WALKERS.minotaurAttack.length===2)cue(m,(T.sounds.monsterAttack||'M_minotaur_atk')+(1+roll(m,4))+'.wav');
   if(h.elapsed%24===0){cue(m,T.sounds.hit);cue(m,T.sounds.monsterHit)}
   if(--m.remaining>1)return;
   if(s.games)Games.grant(s,'hero');
   m.won=true;m.phase='patrol';h.roamed=0;h.elapsed=0;
   m.body={from:b.from,to:b.from,dir:b.dir,start:s.settlement.tick};
   m.losses={...b.lost};s.beast=null;
   cue(m,T.sounds.monsterDie);
 }
 function hunt(s,h,b){
   const m=s.myth;
   if(!b){m.phase='patrol';h.roamed=0;return false}
   // At close range the monster drops its civilian target and turns to
   // meet the hero. Finish the current stride before changing direction.
   if(b.action!=='closing'&&distance(h.from,b.from)<4){
     b.action='closing';b.target=null;b.bolt=null;b.path=[];b.route=[];
     if(b.from===b.to)b.elapsed=0;
     h.path=[];
   }
   if(b.action==='closing'){
     const heroReady=move(s,h),monsterReady=move(s,b);
     if(heroReady&&monsterReady){
       if(distance(h.from,b.from)<=1)lock(s,h,b);
       else{
         const moved=approach(s,b,h.from);
         if(moved&&distance(b.to,h.from)>1)approach(s,h,b.to);
         if(!moved){b.action='walk';b.scan=1;b.path=[]}
       }
     }
     return true;
   }
   if(move(s,h))approach(s,h,b.from);
   return false;
 }
 // He passes through the Hall out of sight, then comes back out on
 // its access road. The long recovery period is specific to god battles.
 function visit(s,phase){
   const m=s.myth;
   m.fighter=null;m.phase=phase;
   m.emerge=s.settlement.tick+2*15*distance(m.access,m.hall.origin);
 }
 function tick(s){
   const m=s.myth,now=s.settlement.tick,T=profile(s);
   if(m.body&&now-m.body.start>=128){
     cue(m,T.sounds.slain);letter(s,'slain',m.body.from);m.body=null;
   }
   if(!m.hall)return false;
   if(m.phase==='quest')Champions.resolve(s);
   if(m.phase==='called'&&Trade.month(s)>=m.due){
     m.phase='arriving';m.fighter=actor(Settlement.entry);
     cue(m,T.sounds.arrive);letter(s,'arrives',Settlement.entry);
   }
   if((m.phase==='entering'||m.phase==='rest')&&now>=m.emerge&&m.access!=null){
     m.fighter=actor(m.access);m.phase=s.beast?'hunt':'patrol';m.fighter.roamed=0;
   }
   const h=m.fighter;if(!h)return false;
   h.age++;
   if(m.phase==='patrol'&&road(s,h.from))h.roamed+=T.hero.speed;
   if(m.phase==='duel'){duel(s,h,s.beast);return true}
   if(m.phase==='hunt')return hunt(s,h,s.beast);
   if(!move(s,h))return false;
   if(m.phase==='arriving'){
     if(h.from===m.access){
       visit(s,'entering');
     }else{
       if(!h.path.length)h.path=pathOnRoad(s,h.from,m.access);
       m.blocked=!step(s,h);
     }
   }else patrol(s,h);
   return false;
 }
 function tracker(s){
   const m=s.myth,h=m?.fighter;
   if(!h)return null;
   const fighting=m.phase==='duel';
   return {...h,action:fighting?'attack':'walk',t:fighting?0:h.elapsed/stride,
     frame:fighting?h.elapsed:h.age};
 }
 function center(s,i){
   const [x,y]=Athens.project(i,s.cam);
   s.cam=CityView.camera(s.cam[0]+(x-419)/30,s.cam[1]+(y-370)/15);
 }
 function follow(s){
   const h=tracker(s);
   if(!h)return;
   const [x,y]=Athens.project(h.from,s.cam),[ex,ey]=Athens.project(h.to,s.cam);
   const dx=x+(ex-x)*h.t-419,dy=y+(ey-y)*h.t-370;
   s.cam=CityView.camera(s.cam[0]+dx/30,s.cam[1]+dy/15);
 }
 return {checklist,send,dismiss,tick,tracker,center,follow};
})();
