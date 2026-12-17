'use strict';
// The campaign and sandbox share the model tables. Historic comparison scenes
// without c.residential keep their recorded service levels and timings.
const Residential=(()=>{
 const {N,X,Y,cell,ground,reserved,road}=Athens;
 const districts=['housing','appeal','elite','palace','taxes'];
 const model=c=>RESIDENTIAL.levels[c.level??1],day=50,month=800;
 const roles={philosopher:15,athlete:20,actor:25,competitor:20};
 const dimensions={elite:[4,4],gym:[3,3],stadium:[5,10],tax:[2,2]};
 const stock=[['food',200],['fleece',100],['oil',100]];
 const needs={food:'food',water:'clean water',fleece:'fleece',oil:'olive oil',wine:'wine',arms:'armor',horse:'horses'};
 function start(c){
   c.residential={rate:3,year:0,paid:0,missed:0,last:0,previous:0,emigrants:[],values:new Int16Array(N*N)};
   if(c.episode)c.prices={...c.prices,park:CIVIC.levels[c.level].park[0]};
   if(c.distribution)for(const [k,v] of Object.entries(model(c).facilities))c.prices[k]=v.cost;
 }
 function appeal(c,cells){
   const v=c.residential.values;
   let high=-100,water=false;
   for(const i of cells){
     high=Math.max(high,v[i]||0);
     if(!water)water=[1,-1,N,-N].some(d=>ATHENS.flags[i+d]&4);
   }
   return high+(water?10:0);
 }
 function spread(values,o,rule){
   // Expand square rings from the complete footprint, counting each source once.
   const [base,step,delta,radius]=rule,r=Math.min(6,radius);
   const coords=o.cells.concat(o.strip||[]),xs=coords.map(X),ys=coords.map(Y);
   const l=Math.min(...xs),t=Math.min(...ys),b=Math.max(...ys),right=Math.max(...xs);
   const box=coords.length===(b-t+1)*(right-l+1);
   for(let y=t-r;y<=b+r;y++)for(let x=l-r;x<=right+r;x++){
     const d=box?Math.max(l-x,x-right,t-y,y-b,0):
       Math.min(...coords.map(p=>Math.max(Math.abs(x-X(p)),Math.abs(y-Y(p)))));
     if(!d||d>r)continue;
     const i=cell(x,y),amount=base+delta*Math.floor((d-1)/Math.max(1,step));
     values[i]=Math.max(-100,Math.min(100,values[i]+amount));
   }
 }
 function sync(c,parents){
   const st=c.residential,homes=c.settlement.houses,table=model(c),all=c.orders.flatMap(g=>g.items);
   st.palace=all.find(o=>o.kind==='palace');st.stadium=all.find(o=>o.kind==='stadium');
   st.office=st.palace&&Services.access(st.palace,parents)!=null;
   st.emigrants=st.emigrants.filter(j=>j.path.slice(1).every(i=>parents.has(parents.verges?.get(i)??i)));
   st.values.fill(0);
   for(const o of all){
     let rule=table.appeal[o.kind];
     if(o.elite&&o.kind==='house'&&o.residents)rule=[[,2,3,4,6][o.level],2,-1,4];
     if(rule)spread(st.values,o,rule);
   }
   const nearby=new Map();
   for(const h of homes){
     h.rules=h.elite?table.elite:table.common;h.requiredAppeal=table.vacant.high;
     h.appeal=appeal(c,h.cells);
     const size=h.elite?4:2;
     for(let dx=-2;dx<size+2;dx++)for(let dy=-2;dy<size+2;dy++){
       const i=h.origin+dx+dy*N;
       if(!parents.has(i))continue;
       if(!nearby.has(i))nearby.set(i,[]);
       nearby.get(i).push(h);
     }
   }
   st.nearby=nearby;
   if(!st.office&&c.settlement.services)
     c.settlement.services.jobs=c.settlement.services.jobs.filter(j=>j.kind!=='tax');
 }
 function materials(c){
   const sources=c.settlement.services?.sites||[],result=[];
   for(const [kind,amount] of stock){
     let left=amount;
     for(const source of sources){
       if(!source.partner&&!Supplies.types[source.kind])continue;
       if(kind==='food'&&source.kind==='store')continue;
       for(const k of kind==='food'?Supplies.types.granary:[kind]){
         const take=Math.min(left,Supplies.units(source,k));
         if(take>0){result.push({source,k,take});left-=take}
         if(!left)break;
       }
       if(!left)break;
     }
     if(left)return {message:'Elite Housing needs '+amount+' '+needs[kind]+' in storage.'};
   }
   return {result};
 }
 function preview(c,tool,origin,rotated=false){
   const st=c.residential,price=c.prices[tool],size=dimensions[tool];
   const attempt=flip=>{
     const [w,h]=flip?[size[1],size[0]]:size;
     const cells=Array.from({length:w*h},(_,i)=>origin+i%w+N*Math.floor(i/w));
     const obj={kind:tool==='elite'?'house':tool,origin,cells,rotated:flip,ok:false};
     if(tool==='elite')Object.assign(obj,{elite:true,level:1,residents:0,appeal:appeal(c,cells)});
     let message='';
     if(tool==='tax'&&!st.palace)message='Build a Palace first.';
     else if(tool==='stadium'&&st.stadium)message='The city already has a Stadium.';
     else if(cells.some(i=>!ground(i)||reserved(c,i)||road(c,i)||Athens.occupiedByFigure(c,i)))message='Site unavailable';
     else if(c.money<price)message='Not enough drachmas';
     else if(tool==='elite'){
       const need=model(c).vacant.high;
       message=obj.appeal<need?'Appeal '+obj.appeal+'. Elite Housing needs '+need+'.':materials(c).message||'';
     }
     obj.ok=!message;
     return {objects:[obj],residential:tool,message,total:obj.ok?price:0};
   };
   return attempt(tool==='stadium'&&rotated);
 }
 function furnish(c,o){
   const {result}=materials(c);
   if(!result)return false;
   for(const {source,k,take} of result)Supplies.add(source,k,-take);
   Object.assign(o,Object.fromEntries(stock));o.furnishings=result;
   return true;
 }
 function refund(c,o){
   if(!o.furnishings)return;
   // Undo only the unused portion. A consumed or moved unit cannot be credited twice.
   for(const {source,k,take} of o.furnishings){
     const key=Supplies.types.granary.includes(k)?'food':k;
     const room=source.partner?Trade.room(source,source.rows.find(r=>r.kind===k))*100:Supplies.room(source,k);
     const qty=Math.floor(Math.min(o[key]||0,take,room)/100)*100;
     if(qty){Supplies.add(source,k,qty);o[key]-=qty}
   }
   delete o.furnishings;
 }
 function culture(h,tick){
   let score=h.stadiumBonus||0;
   for(const [k,n] of Object.entries(roles))if(h[k+'Until']>tick)score+=n;
   return score;
 }
 function missing(h,r,tick){
   if(r.water&&!(h.waterUntil>tick))return 'water';
   if(r.stadium&&!(h.competitorUntil>tick))return 'stadium';
   if(r.culture>culture(h,tick))return 'culture';
   for(const k of ['food','fleece','oil','arms','wine','horse'])if((h[k]||0)<r[k])return k;
   return '';
 }
 function condition(h,tick,upgrade){
   const row=h.rules[h.level],next=h.rules[h.level+1],empty=h.elite&&!h.residents;
   const target=empty?h.rules[1]:upgrade?next:row;
   if(!target)return '';
   if((empty||upgrade)?h.appeal<(empty?h.requiredAppeal:row.high):h.appeal<=row.low)return 'appeal';
   return missing(h,target,tick);
 }
 function eligible(h,tick){return !h.elite||!condition(h,tick,!h.residents)}
 function reason(h,tick){
   if(!h.route)return 'Connect this home to the entrance road.';
   if(!h.residents&&!h.elite)return 'Waiting for settlers.';
   const row=h.rules[h.level],next=h.rules[h.level+1];
   const lost=h.residents&&condition(h,tick,false),k=lost||condition(h,tick,true);
   if(!k)return !h.residents?'Waiting for elite immigrants.':next?'The household can improve.':'This home has everything it needs.';
   const target=!h.residents?h.rules[1]:lost?row:next;
   const what=k==='appeal'?(!h.residents?h.requiredAppeal:lost?row.low+1:row.high)+' appeal':
     k==='culture'?target.culture+' culture':k==='stadium'?'a competitor from the Stadium':needs[k];
   return (lost?'At risk. Restore ':!h.residents?'New families need ':target.name+' needs ')+what+'.';
 }
 function shortage(h,k){
   if(k==='food')return Math.max(0,(h.residents?2*h.residents:80)-h.food);
   if(!h.residents)return h.elite&&['oil','fleece'].includes(k)?Math.max(0,20-(h[k]||0)):0;
   const row=h.rules[h.level],next=h.rules[h.level+1]||row;
   const cap=k==='arms'?row.maxArms:k==='horse'?row.maxHorses:next[k]?(h.elite?16:8):0;
   return Math.max(0,cap-(h[k]||0));
 }
 function need(h,k){return shortage(h,k)>0}
 function sell(h,stall){
   const k=stall.kind,unit=k==='horse'||k==='arms'?100:1;
   const n=Math.min(shortage(h,k),Math.floor(stall.stock/unit));
   if(!n)return;
   h[k]=(h[k]||0)+n;stall.stock-=n*unit;
   if(k==='food')h.ate=true;
 }
 function consume(h,time){
   if(!h.residents)return;
   const row=h.rules[h.level];
   if(time===39||time===389)for(const k of ['fleece','oil','wine'])if(row[k]&&h[k])h[k]--;
   if(!time){
     const count=row.food?Math.floor(h.residents/4):0;
     h.ate=h.food>=count&&!!h.food;h.food=Math.max(0,h.food-count);
     if(h.horse){if(h.food)h.food--;else h.horse--}
   }
 }
 function evolve(c,h,tick){
   const st=c.residential,old=h.level;
   if(!h.residents){
     if(!h.elite)return false;
     const ready=eligible(h,tick)&&!!h.route;
     if(ready===h.ready)return false;
     h.ready=ready;
     return true;
   }
   if(condition(h,tick,false)){
     h.failures=(h.failures||0)+1;
     if(h.failures<(h.elite?10:3)||old===1&&!h.elite)return false;
     h.level--;
   }else{
     h.failures=0;
     if(!h.rules[old+1]||condition(h,tick,true)){
       // A temporary lapse can have canceled an elite arrival without a downgrade.
       return !!(h.elite&&h.route&&h.residents<h.rules[old].capacity&&!c.settlement.parties.some(p=>p.home===h));
     }
     h.level++;
   }
   h.upgraded=tick;h.failures=0;
   const cap=h.level?h.rules[h.level].capacity:0;
   if(h.residents>cap&&h.route)st.emigrants.push({path:h.route.slice().reverse(),launch:tick,people:h.residents-cap});
   h.residents=Math.min(h.residents,cap);
   if(!h.residents)h.ready=false;
   if(h.elite)st.dirty=true;
   return true;
 }
 function travelers(c,add){
   const now=c.settlement.tick;
   for(const j of c.residential.emigrants)add('emigrant',Settlement.along(j.path,now-j.launch),now-j.launch,j);
 }
 // Native 0x488250 credits whole drachmas separately for common and elite
 // households. The individual inspection total includes an appeal bonus.
 function report(c){
   const st=c.residential,now=c.settlement.tick,bracket=RESIDENTIAL.taxes[st.rate];
   let covered=0,people=0,elite=0;
   const taxed=[0,0],untaxed=[0,0];
   for(const h of c.settlement.houses){
     const n=h.residents;if(!n)continue;
     const paying=st.office&&h.taxUntil>now,group=Number(!!h.elite),weight=n*h.rules[h.level].tax;
     people+=n;if(h.elite)elite+=n;
     if(paying)covered+=n;
     (paying?taxed:untaxed)[group]+=weight;
   }
   const rate=bracket.rate,value=b=>b.reduce((s,n)=>s+Math.floor(n*rate/100),0);
   const coverage=people?Math.floor(100*covered/people):0;
   const sentiment=RESIDENTIAL.taxes[coverage<11?0:st.rate].sentiment[c.level??1];
   return {bracket,people,elite,covered,coverage,income:value(taxed),missed:value(untaxed),
     commonTax:Math.floor(taxed[0]*rate/100),eliteTax:Math.floor(taxed[1]*rate/100),
     feeling:people<350?Math.max(0,sentiment):sentiment,connected:!!st.office,
     clerks:c.settlement.services?.jobs.filter(j=>j.kind==='tax').length||0};
 }
 function assess(c){
   const s=c.settlement,st=c.residential,r=report(c),year=Math.floor(((s.tick+s.calendar)/month+1)/12);
   if(year!==st.year){
     st.year=year;st.previous=st.paid;st.paid=0;st.missed=0;
     for(const h of s.houses)h.ytd=0;
   }
   st.last=r.income;st.paid+=st.last;st.missed+=r.missed;c.money+=st.last;
   if(r.connected&&r.bracket.rate)for(const h of s.houses)if(h.residents&&h.taxUntil>s.tick){
     const a=h.appeal,bonus=a>80?3:a>60?2.5:a>40?2:a>20?1.5:a>10?1:0;
     const personal=r.bracket.rate+bonus;
     h.ytd=(h.ytd||0)+personal*h.residents*h.rules[h.level].tax/100;
   }
 }
 function tick(c){
   const s=c.settlement,st=c.residential,time=(s.tick+s.calendar)%month;
   if(st.emigrants.length)st.emigrants=st.emigrants.filter(j=>s.tick-j.launch<(j.path.length-1)*Settlement.steps);
   if(!time)assess(c);
   if(!time||time===39||time===389)for(const h of s.houses)consume(h,time);
   if(time%day!==39)return;
   const stadium=st.stadium;
   let changed=false;
   for(const h of s.houses){
     h.stadiumBonus=stadium?.staff&&stadium.showUntil>s.tick?10:0;
     if(evolve(c,h,s.tick))changed=true;
   }
   if(st.dirty){sync(c,Settlement.network(c));st.dirty=false}
   if(changed)Settlement.sync(c,true);
 }
 return {start,sync,model,districts,preview,appeal,furnish,refund,eligible,reason,need,sell,roles,culture,report,tick,travelers};
})();
