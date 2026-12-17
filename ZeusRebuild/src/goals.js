'use strict';
// Colony supplies are removed once, when the player confirms Set aside.
// Housing measures the current population, never the number of open beds.
const Goals=(()=>{
 function start(city){
   city.episode={reserved:{},won:false};
 }
 function progress(city){
   return STORY.episode.goals.map(g=>{
     const housing=g.kind==='homestead';
     const reserved=city.episode?.reserved[g.kind]||0;
     const count=housing?city.settlement.houses.reduce((n,h)=>n+(!h.elite&&h.level>=4?h.residents:0),0):Supplies.available(city,g.kind);
     return {...g,count,housing,reserved,done:(housing?count:reserved)>=g.target};
   });
 }
 function reserve(city,kind){
   const g=STORY.episode.goals.find(g=>g.kind===kind);
   const state=city.episode;
   if(!state||!g||g.kind==='homestead'||state.reserved[kind])return false;
   if(!Supplies.withdraw(city,kind,g.target))return false;
   state.reserved[kind]=g.target;
   return true;
 }
 function check(city){
   const state=city.episode;
   if(!state||state.won||!progress(city).every(g=>g.done))return;
   state.won=true;
   state.date=Settlement.status(city).date;
   state.pending=true;
 }
 return {start,progress,reserve,check};
})();
