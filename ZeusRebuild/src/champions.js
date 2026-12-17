'use strict';
// Each exercise or scenario names one invited hero, a pair of matched
// opponents and optionally a god's quest. The Athens opening has no Hall.
const Champions=(()=>{
 const {heroes,quests,words,amounts,poses,halls}=CHAMPIONS,ids=Object.keys(heroes);
 const gods='zeus poseidon demeter apollo artemis ares aphrodite hermes athena hephaestus dionysus hades'.split(' ');
 const goods={3:'meat',9:'wood',10:'bronze',11:'marble',14:'fleece',18:'armor',19:'sculpture',20:'oil',21:'wine',25:'food'};
 const cap=k=>k[0].toUpperCase()+k.slice(1);
 const profile=c=>c?.myth?.heroInfo||THESEUS;
 const hall=c=>halls[c?.myth?.champion]||null;
 function opponent(m){
   const id=m?.heroInfo?.opponent;
   return id?({calydonianboar:'Calydonian Boar',nemeanlion:'Nemean Lion',seamonster:'Sea Monster'})[id]||cap(id):MINOTAUR.name;
 }
 function pose(c,key,dir,frame){
   const m=c?.myth;
   if(!m?.champion)return null;
   const beast=key.startsWith('minotaur');
   const group=poses[beast?m.heroInfo.opponent:m.champion];
   if(!group)return null;
   const death=key==='minotaurDeath';
   const q=group[death?'death':key==='walk'||key==='minotaur'?'walk':'attack'];
   const i=death?Math.min(frame,q.count-1):frame%q.count;
   const row=q.frames[death&&i===q.count-1?q.frames.length-1:Math.floor(i/q.step)];
   return row[dir%row.length];
 }
 function select(c,id,foe=0){
   const m=c.myth;
   if(!m||m.phase!=='waiting'||!ids.includes(id)||![0,1].includes(foe)||m.body)return false;
   if(m.champion===id&&m.foe===foe&&m.heroInfo)return true;
   const data=heroes[id],{name,title,arrives,available}=data,opponent=data.foes[foe];
   const text=i=>words[i].replaceAll('[hero_name]',name);
   const sound='M_'+(opponent.id==='calydonianboar'?'calydonian':opponent.id)+'_';
   const sounds={...THESEUS.sounds,arrive:(id==='hercules'?'Hec':name.slice(0,3))+'_ev_1.mp3',
     hit:'H_'+id+'_hit.wav',attack:[1,2].map(n=>'H_'+id+'_atk'+n+'.wav'),
     monsterHit:sound+'hit.wav',monsterDie:sound+'die.wav',monsterAttack:sound+'atk'};
   m.heroInfo={...THESEUS,name,title,arrives,available,sounds,opponent:opponent.id,slain:opponent.slain,
     reason:opponent.reason,send:words[62]+' '+name,blocked:text(123),ready:text(64),unworthy:text(63),
     travel:text(65),away:text(66),fight:text(67),home:text(68),rest:text(69),
     labels:{...THESEUS.labels,worthy:THESEUS.labels.worthy.replace('Theseus',name)}};
   m.champion=id;m.foe=foe;m.won=false;m.quest=null;m.paid=!!m.summoned?.has(id);
   return true;
 }
 function visit(c,role,i){
   const m=c.myth;
   if(m?.champion!=='hercules'||!m.hall)return;
   if(m.hall.cells.some(j=>Minotaur.distance(i,j)<=2))m.hall[role+'Until']=c.settlement.tick+4800;
 }
 function hallScore(c){
   const h=c.myth.hall;if(!h)return 0;
   const tick=c.settlement.tick;
   let score=c.residential?.stadium?.staff&&c.residential.stadium.showUntil>tick?10:0;
   for(const [role,points] of Object.entries(Residential.roles))if(h[role+'Until']>tick)score+=points;
   return score;
 }
 function available(c,k){
   if(k==='food')return Supplies.types.granary.reduce((n,key)=>n+Supplies.available(c,key),0);
   return Supplies.available(c,k);
 }
 // Render five native rows. Stored sculpture is counted in 400-unit
 // pieces. The expansion's orichalc requirement permits bronze in Greece.
 function requirements(c){
   const m=c.myth,t=c.settlement.tick,homes=c.settlement.houses,groups=c.war?.groups||[];
   const plans=c.industry?.shrines||[],status=c.safety;
   const done=new Set(plans.filter(o=>o.complete).map(o=>o.kind));
   return heroes[m.champion].rules.map(([rule,n,a,b,d,e])=>{
     const row=(ok,label,value)=>({ok:!!ok,label,value:String(value)});
     const number=(label,count)=>row(count>=n,n+' '+label,count);
     switch(rule){
       case 0:{
         const key=goods[a]||goods[b],amount=n/Supplies.size(key),count=available(c,key);
         return {...row(count>=amount,amount+' '+amounts[goods[a]?a:b],count+' '+words[16]),key,amount};
       }
       case 1:return a===57?number('operational Triremes',(c.war?.docks||[]).filter(o=>o.ship&&o.manned&&!o.offDuty&&o.staff>=25).length):
         number('horses in ranches',(c.settlement.services?.sites||[]).reduce((sum,o)=>sum+(o.kind==='ranch'?o.horses||0:0),0));
       case 2:{
         const type=m.champion==='jason'?'Horseman':m.champion==='atalanta'?'military':'Hoplite or better';
         const count=groups.filter(g=>g.kind==='horseman'||type!=='Horseman'&&(g.kind==='hoplite'||type==='military'&&g.kind==='rabble')).length;
         return number(type+' companies',count);
       }
       case 3:{
         const choices=[a,b,d,e].filter(k=>k>=0).map(k=>gods[k]);
         const names=choices.slice(0,2).map(cap),label=words[47]+' '+names.join(' or ');
         const built=choices.filter(k=>done.has(k));
         const target=n===2&&built.length?words[47]+' '+cap(built[1]||choices.find(k=>k!==built[0])):label;
         return row(built.length>=n,n===2&&built.length===0?'Second Sanctuary required':target,built[n-1]?cap(built[n-1]):built.length+' of '+n);
       }
       case 4:{
         // 0x519910 classifies houses at 71–80 and above 80 unrest.
         // 0x4fbc20 accepts only the two calmest city ratings.
         const pct=f=>Math.floor(100*homes.filter(f).length/(homes.length||1));
         const high=pct(h=>h.crime>80),risk=pct(h=>h.crime>70&&h.crime<=80);
         return row(high<11&&risk<=50,words[48],risk+high+'% at risk');
       }
       case 5:{
         const value=a===-1?hallScore(c):Services.cultureStats(c).athlete.percent;
         return row(value>n,words[a===-1?49:51],value+(a===-1?' / 90':'%'));
       }
       case 6:{
         const won=c.games?.history.some(event=>event.kind==='won')||c.games?.last?.kind==='won';
         return row(won,words[50],words[won?25:24]);
       }
       case 7:return number(words[52],Settlement.status(c).population);
       case 8:return row(status?.feeling>n,words[54],(status?.feeling??0)+'%');
       case 9:return row(status?.health>=n,words[55],(status?.health??0)+'%');
       case 10:return number(words[35],homes.filter(h=>h.elite&&h.residents>0).length);
       case 11:return row(c.money>=n,n+' drachmas',c.money+' in treasury');
       case 12:return row(m.near,words[56],words[!m.palace?37:m.near?39:38]);
       case 13:return row(m.appeal>n,words[57],words[m.appeal<=0?40:m.appeal<26?41:m.appeal<=60?42:m.appeal<90?43:44]);
       case 14:return row(m.protected,words[58],words[m.protected?46:45]);
       case 17:{
         const pct=c.residential?Residential.report(c).coverage:0;
         return row(pct>=n,words[124],pct+'%');
       }
       case 18:{
         const o=c.residential?.stadium,ok=o?.staff&&o.showUntil>t;
         return row(ok,words[126],words[ok?128:o?132:127]);
       }
     }
   });
 }
 function pay(c){
   const m=c.myth,rows=requirements(c);
   if(rows.some(r=>!r.ok))return false;
   for(const row of rows)if(row.key){
     if(row.key!=='food')Supplies.withdraw(c,row.key,row.amount);
     else{
       let left=row.amount;
       for(const k of Supplies.types.granary){
         const qty=Math.min(left,Supplies.available(c,k));
         if(qty)Supplies.withdraw(c,k,qty);
         left-=qty;
       }
     }
   }
   (m.summoned??=new Set()).add(m.champion);
   m.paid=true;
   return true;
 }
 function fill(data,name){
   return Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.replaceAll('[hero_needed]',name).replaceAll('[hero_name]',name)]));
 }
 // The quest record chooses the commemorative gift (0x4825c0).
 // Exercises use the large statue. Free play awards the smaller bronze.
 function quest(c,index=0,size=c.war?1:2){
   const m=c.myth,q=quests[index];
   if(!m||!q||!m.champion||m.quest&&!m.quest.done||m.completed?.has(index))return false;
   const p=m.heroInfo,request=fill(q.request,p.name);
   m.quest={label:request.title,index,size,done:false,due:null,request,fulfilled:fill(q.fulfilled,p.name)};
   p.reason=q.reason.replaceAll('[hero_name]',p.name);
   return true;
 }
 const canDepart=c=>{
   const m=c?.myth;
   return !!(m?.quest&&!m.quest.done&&m.quest.due==null&&m.hall&&m.access!=null&&!c.beast&&
     ['patrol','rest','return'].includes(m.phase));
 };
 function depart(c){
   if(!canDepart(c))return false;
   const m=c.myth;
   // The assignment is off-map. Hero.tick walks the returning hero from
   // the entry road to the Hall again. Travel duration is an estimate.
   m.quest.due=Trade.month(c)+2;
   m.fighter=null;m.phase='quest';
   c.orders.push({items:[],permanent:true,cost:0});
   return true;
 }
 function resolve(c){
   const m=c.myth,q=m.quest;
   if(m.phase!=='quest'||!q||Trade.month(c)<q.due)return;
   if(q.size===1||q.size===2)Games.grant(c,q.size===1?'godSmall':'godLarge',q.index);
   q.done=true;(m.completed??=new Set()).add(q.index);m.phase='called';m.due=q.due;
   m.events.push({...q.fulfilled,kind:'quest',site:m.hall.origin,month:Trade.month(c)});
 }
 // Prepared exercises bypass the cost only at setup time. The resident,
 // pursuit, combat, quest and return then use the city's normal clock.
 function resident(c,id,foe=0){
   const m=c.myth;
   if(!m?.hall||m.access==null||!ids.includes(id)||![0,1].includes(foe))return false;
   Hero.dismiss(c);m.body=null;c.beast=null;m.events.length=0;m.audio.length=0;m.completed=new Set();m.heroInfo=null;
   if(c.chronicle){c.chronicle.history=[];c.chronicle.active=null;c.chronicle.queue=[]}
   if(!select(c,id,foe))return false;
   m.quest=null;m.won=false;m.phase='patrol';m.paid=true;m.blocked=false;
   (m.summoned??=new Set()).add(id);
   m.fighter={from:m.access,to:m.access,elapsed:0,dir:5,age:0,path:[],refresh:0,roamed:0};
   return true;
 }
 function duel(c,id,foe=0){
   if(!resident(c,id,foe))return false;
   const m=c.myth,start=m.access;
   const spots=Minotaur.offsets.map(d=>start+d).filter(i=>Minotaur.open(c,i)&&Minotaur.pass(c,start,i));
   if(!spots.length)return false;
   const at=spots.find(i=>Athens.road(c,i))||spots[0];
   m.phase='hunt';
   c.beast={home:at,from:at,to:at,dir:Minotaur.facing(at,start),born:c.settlement.tick,elapsed:0,action:'closing',
     step:0,seed:0x5a17c93,leg:0,route:[],scan:1,attacks:0,lost:{buildings:0,goats:0,walkers:0,displaced:0},range:0};
   return true;
 }
 return {ids,opponent,select,profile,hall,pose,visit,requirements,pay,quest,canDepart,depart,resolve,resident,duel};
})();
