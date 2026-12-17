'use strict';
// Panhellenic Games and single-use gifts. The opening Athens record disables
// the competitions. Milestone and event awards remain available separately.
const Games=(()=>{
 const types=['population','happiness','athlete','scholar','victory','conquest','colony','diplomacy','hero','godSmall','godLarge'];
 const milestones=[1000,2000,5000,10000,15000,20000,25000];
 const roles={college:'philosopher',gym:'athlete',stadium:'competitor',drama:'actor'};
 const fields=Object.values(roles),schools=Object.keys(roles);
 // The executable's year order differs from the manual. See 0x46e1a0,
 // 0x565a80, 0x641e80 and group 58. The Culture panel lists Olympian last.
 const cycle=['olympian','isthmian','nemean','pythian'];
 const labels=['Terrible','Poor','OK','Not Bad','Good'];
 const messages=()=>typeof GAMEWORDS==='undefined'?{}:GAMEWORDS.messages;
 const month=c=>Math.floor((c.settlement.calendar+c.settlement.tick)/800)+1;
 function start(c,{enabled=false,host=false,seed=0x54657687}={}){
   c.games={enabled,seed,host,statues:{godSmall:[],godLarge:[]},history:[],awards:Object.fromEntries(types.map(k=>[k,0])),
     milestone:0,happyMonths:0,active:null,last:null,walkers:[],standing:0};
 }
 // 0x402b00 caps unplaced awards at ten per type. Refund is for undo only.
 function grant(c,key,patron){
   const a=c.games?.awards;
   if(!a||!Object.hasOwn(a,key)||a[key]>=10)return false;
   if(c.games.statues[key]){
     if(!Number.isInteger(patron)||patron<0||patron>=12)return false;
     c.games.statues[key].push(patron);
   }
   a[key]++;return true;
 }
 function use(c,key){
   const a=c.games?.awards;
   if(!a||!Object.hasOwn(a,key)||!a[key])return false;
   c.games.statues[key]?.pop();a[key]--;return true;
 }
 // Only this simulation's contestants advance this stream. Original 31-step
 // generator and draw order, independent of unrelated events in the city.
 function draw(g){
   let x=g.seed;
   for(let j=0;j<31;j++)x=(x>>>1)|(((x^(x>>>4))&1)<<30);
   g.seed=x;
   return x&32767;
 }
 function staffed(o){return o.staff>0&&o.access!=null&&!o.burning}
 function report(c){
   const {settlement:s,games:g}=c;
   const counts={college:0,podium:0,gym:0,stadium:0,drama:0,theater:0};
   for(const o of s.services?.sites||[])if(Object.hasOwn(counts,o.kind)&&staffed(o))counts[o.kind]++;
   const stats=Services.cultureStats(c);
   const coverage=Object.fromEntries(fields.map(k=>[k,stats[k].percent]));
   // 0x565d40 uses population-weighted visits plus staffed facilities.
   const p=Math.floor(coverage.philosopher/4)+counts.college+counts.podium;
   const a=Math.floor(coverage.athlete/4)+counts.gym+counts.stadium*5;
   const d=Math.floor(coverage.actor/4)+counts.drama+counts.theater;
   const scores=[Math.floor((p+a+d)/3)+counts.stadium*4,p,a,d];
   const qualify=[counts.college+counts.gym+counts.stadium+counts.drama,counts.college,counts.gym+counts.stadium,counts.drama];
   const date=month(c),m=date%12,year=800-Math.floor((date+4)/12),index=(-year)&3;
   const host=!!g?.host&&index===0;
   const contests=[1,2,3,0].map(i=>{
     const id=cycle[i],score=scores[i]+(c.war&&Favor.active(c,'apollo')?10:0);
     const rank=score<5?0:score<10?1:score<20?2:score<30?3:4;
     const eligible=(i===0&&host?counts.stadium:qualify[i])>0;
     return {id,name:id[0].toUpperCase()+id.slice(1)+' Games',discipline:['All','Philosophy','Athletics','Drama'][i],
       score,eligible,chance:eligible?Math.min(score,100):0,rank,label:labels[rank]};
   });
   const current=contests.find(x=>x.id===cycle[index]);
   const line=35+contests.indexOf(current)*5+4-current.rank;
   const advice=typeof GAMEWORDS!=='undefined'?GAMEWORDS.labels[line]:'Build and staff more cultural facilities.';
   return {enabled:!!g?.enabled,year,current,contests,counts,coverage,host,
     months:m===7?0:(18-m)%12,active:g?.active||null,last:g?.last||null,advice};
 }
 function notice(c,kind,title,body,extra={}){
   const text=messages(),get=k=>text[k]?.replaceAll('[player_name]',()=>c.leader||'Leader');
   const event={kind,title:get(title)||extra.name||kind,body:get(body)||kind,
     summary:get('CONDENSED_'+body)||get(title)||kind,month:month(c)-1,tick:c.settlement.tick,...extra};
   const log=c.games.history;
   log.push(event);
   if(log.length>64)log.shift();
   return event;
 }
 function milestone(c,kind,key){
   if(grant(c,kind))notice(c,kind,key+'_title',key+'_initial_announcement',{award:kind});
 }
 function news(c,contest,kind){
   const {id,name,host,year}=contest;
   const stage={begin:'begin',excluded:'cant_participate',cancelled:'cancelled'}[kind]||'conclude';
   const stem=(host?'home':id)+'_games_'+stage;
   const suffix=stage==='conclude'?'_'+kind:kind==='begin'&&!host?'_go':'';
   const event=notice(c,kind,stem+'_title',stem+'_initial_announcement'+suffix,{id,name,host,year});
   if(kind!=='begin')c.games.last=event;
   return event;
 }
 // One entrant from each eligible school. At home the visitors from the
 // two map gates join the local procession to the Stadium (0x566290).
 function procession(c,r,returning){
   const g=c.games,sites=c.settlement.services?.sites||[];
   const stadium=sites.find(o=>o.kind==='stadium'&&staffed(o));
   const exit=Athens.cell(157,46),gate=Settlement.entry;
   function send(kind,from,to,delay){
     const path=Services.pathTo(c,from,to);
     if(!path||path.length<2)return;
     // Keep the entire road route, scaling long journeys to the two-month
     // festival so the parade reaches the Stadium before the closing event.
     const pace=Math.max(1,Math.ceil((path.length-1)*Settlement.steps/(1580-delay)));
     g.walkers.push({kind:roles[kind],path,launch:c.settlement.tick+delay,pace});
   }
   const allowed={olympian:schools,isthmian:['college'],pythian:['drama'],nemean:['gym','stadium']}[r.id];
   for(const o of sites){
     if(!allowed.includes(o.kind)||!staffed(o))continue;
     const to=r.host?stadium?.access:exit;
     const delay=r.host?(returning?schools.indexOf(o.kind)*79:0):(draw(g)&31)*2;
     if(returning)send(o.kind,to,o.access,delay);
     else send(o.kind,o.access,to,delay);
   }
   if(!r.host)return;
   for(const [i,kind] of schools.entries())for(let j=0;j<10;j++){
     if(returning)send(kind,stadium?.access,exit,j*50+i*29);
     else send(kind,draw(g)&1?exit:gate,stadium?.access,j*49+i*11);
   }
 }
 function begin(c){
   const g=c.games,{current,host,year}=report(c);
   const entrant={id:current.id,name:current.name,year,host,tick:c.settlement.tick};
   if(!current.eligible){
     news(c,entrant,host?'cancelled':'excluded');
     if(host)g.host=false;
     return;
   }
   g.active=entrant;
   news(c,entrant,'begin');
   procession(c,entrant,false);
   // 0x565e90 resolves the draw on entry. The result is announced later.
   const roll=draw(g)%100;
   g.outcome=roll<current.score?'won':current.score>=30?'second':'lost';
 }
 function conclude(c){
   const g=c.games,r=g.active,won=g.outcome==='won',olympian=r.id==='olympian';
   const result=news(c,r,g.outcome);
   if(olympian)g.host=won;
   if(won){
     const award=olympian||r.id==='nemean'?'athlete':'scholar';
     if(grant(c,award))result.award=award;
     // Relationship changes for allied cities, recorded pending diplomacy.
     g.standing+=olympian?20:10;
     if(r.host){
       g.standing+=20;
       if(c.safety)c.safety.feeling=Math.min(100,c.safety.feeling+15);
     }
   }
   procession(c,r,true);
   g.active=null;g.outcome=null;
 }
 function tick(c){
   const g=c.games,s=c.settlement,time=s.calendar+s.tick;
   if(g.walkers.length){
     for(let i=g.walkers.length-1;i>=0;i--){
       const w=g.walkers[i],age=(s.tick-w.launch)*w.pace;
       const next=Math.max(0,Math.floor(age/Settlement.steps));
       if(next>=w.path.length-1||!Athens.road(c,w.path[next])||!Athens.road(c,w.path[next+1]))
         g.walkers.splice(i,1);
     }
   }
   if(time%50===23&&g.milestone<milestones.length){
     const pop=s.houses.reduce((n,h)=>n+h.residents,0);
     while(pop>=milestones[g.milestone])milestone(c,'population','population_'+milestones[g.milestone++]);
   }
   if(time%800)return;
   g.happyMonths=c.safety?.feeling>80?g.happyMonths+1:0;
   if(g.happyMonths>=60){milestone(c,'happiness','happiness_monument');g.happyMonths=0}
   if(!g.enabled)return;
   const m=month(c)%12;
   if(m===6)begin(c);
   if(m===8&&g.active)conclude(c);
 }
 function travelers(c,add){
   for(const w of c.games.walkers){
     if(c.overlay&&c.overlay!=='culture'&&c.overlay!==w.kind)continue;
     const age=(c.settlement.tick-w.launch)*w.pace;
     if(age>=0)add(w.kind,Settlement.along(w.path,age),age,w);
   }
 }
 return {start,types,grant,use,refund:grant,report,tick,travelers};
})();
