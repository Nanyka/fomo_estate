'use strict';
// The center road stays in the ordinary navigation graph. Its planted edges
// extend frontage to the neighboring lots without creating parallel routes.
const Festivals=(()=>{
 const {N,X,Y,cell,ground,reserved,road}=Athens;
 const districts=['performers','games','gardens','avenues','awards'];
 const columns=['column','ionic','corinthian'];
 const avenues=['avenue','boulevard'];
 const beauty=['park',...columns,...avenues],recreation=['bench','flowers','gazebo','maze','pond'];
 const names=RESIDENTIAL.decorNames;
 const venues=['college','podium','drama','theater','gym','stadium'];
 const arts=['philosopher','athlete','actor','competitor'];
 const titles=['Philosophers','Athletes','Actors','Competitors'];
 const awards=['population','victory','colony','athlete','conquest','happiness','hero','diplomacy','scholar'];
 const label=k=>({godSmall:'Bronze Statue',godLarge:'Marble Statue'})[k]||FESTART.awardNames[awards.indexOf(k)]||k;
 const gifts=[...awards,'godSmall','godLarge'];
 const available=c=>gifts.filter(k=>c.games?.awards[k]>0);
 const rotate=k=>k==='stadium'||k==='avenue';
 function prices(c){
   const full=c.distribution;
   c.prices={...c.prices};
   for(const [k,cost] of Object.entries(Residential.model(c).decoration))
     if(full||k==='monument'||c.episode&&['park','gazebo'].includes(k))c.prices[k]=cost;
 }
 function start(c){
   prices(c);
   c.festival={verges:new Map(),frames:new Map(),columns:new Set(),parks:new Map(),side:1};
   Games.start(c,{enabled:!!c.distribution});
 }
 function preview(c,kind,from,to=from,award=c.festival.selected,side=c.festival.side){
   const objects=[],cost=c.prices[kind],strip=avenues.includes(kind);
   const clear=i=>ground(i)&&!reserved(c,i)&&!road(c,i)&&!Athens.occupiedByFigure(c,i);
   let message='',total=0;
   if(cost==null)return {objects,total,message:'Unavailable in this episode'};
   if(kind==='monument')award??=available(c)[0];
   const propose=(origin,cells,extra={})=>{
     let issue='';
     if(strip&&(!road(c,origin)||reserved(c,origin)||c.blocks.has(origin)||c.myth?.barriers.has(origin)))
       issue='Choose an open section of road';
     else if(!cells.every(clear))issue=strip?'Clear the road edges first':'Site unavailable';
     else if(kind==='monument'&&!available(c).includes(award))issue='No monument available';
     else if(cost>c.money-total&&cost)issue='Not enough drachmas';
     if(issue)message||=issue;else total+=cost;
     objects.push({kind,origin,cells,ok:!issue,...extra});
   };
   const dx=X(to)-X(from),dy=Y(to)-Y(from);
   if(strip||columns.includes(kind)){
     const alongX=from===to?
       !(road(c,from+N)||road(c,from-N))||road(c,from+1)||road(c,from-1):
       Math.abs(dx)>=Math.abs(dy);
     const span=alongX?dx:dy,step=(alongX?1:N)*Math.sign(span),across=(alongX?N:1)*side;
     for(let j=0;j<=Math.abs(span);j++){
       const i=from+j*step;
       if(!strip){propose(i,[i]);continue}
       const edge=kind==='boulevard'?[i-across,i+across]:[i-across];
       propose(i,edge,{strip:[i]});
     }
   }else if(kind==='park'){
     for(let y=Math.min(Y(from),Y(to));y<=Math.max(Y(from),Y(to));y++)
       for(let x=Math.min(X(from),X(to));x<=Math.max(X(from),X(to));x++)propose(cell(x,y),[cell(x,y)]);
   }else{
     const patron=kind==='monument'?c.games.statues[award]?.at(-1):undefined;
     const n=({flowers:2,gazebo:2,maze:3,pond:4,monument:award==='godSmall'?1:award==='godLarge'?2:3})[kind]||1;
     propose(from,Array.from({length:n*n},(_,j)=>from+j%n+N*Math.floor(j/n)),kind==='monument'?{award,patron}:{});
   }
   const free=!cost&&objects.some(o=>o.ok);
   const plan={objects,total,free,dragging:from!==to,message:total?'':message,decor:[kind,from,to,award,side]};
   if(strip)plan.frames=frames(c,objects);
   return plan;
 }
 // Native adjacency rules 0x4193a0 and 0x418cf0. Mark the verges as well as
 // the road center in the neighbor mask. Only the center carries traffic.
 function avenueFrames(roadTiles,vergeTiles,road){
   const {N}=Athens,offsets=[-N,1-N,1,1+N,N,N-1,-1,-1-N];
   const {route,border}=FESTART,frames=new Map(),edges=new Map();
   for(const i of [...roadTiles,...vergeTiles]){
     const mask=offsets.reduce((m,d,n)=>road(i+d)||roadTiles.has(i+d)||vergeTiles.has(i+d)?m|1<<n:m,0);
     const tile=route[mask];
     const cross=road(i-1)&&road(i+1)||road(i-N)&&road(i+N);
     if(vergeTiles.has(i)&&!cross&&border[tile]>=0)edges.set(i,border[tile]);
     else frames.set(i,'G'+(239+tile+(tile===15?ATHENS.variation[i]&3:0)));
   }
   for(const i of [...edges.keys()].sort((a,b)=>a-b)){
     const base=edges.get(i);
     let k=0;
     if(base<36){
       const step=base<18?N:1,v=ATHENS.variation[i];
       const prev=edges.get(i-step)===base,next=edges.get(i+step)===base;
       const prior=prev?Number(frames.get(i-step).slice(1))-288-base:0;
       // Continue the planters and trees where neighboring edges agree.
       if(prior>=4&&prior<=7)k=next?([4,6,7,3,3,3,3,6][v&7]):3;
       else if(next&&(!prev||v%9>=3&&v%9<=7))k=5;
       else k=[0,1,2,8][v&3];
     }
     frames.set(i,'G'+(288+base+k));
   }
   return frames;
 }

 function frames(c,objects){
   const paved=new Set(),edges=new Set();
   for(const o of objects){paved.add(o.origin);for(const i of o.cells)edges.add(i)}
   return avenueFrames(paved,edges,i=>road(c,i));
 }
 // Match square parks in map order, with the largest motif getting priority.
 // Preserve a separate tile per command for clearing, appeal and undo.
 function sync(c){
   const st=c.festival,parks=new Set(),streets=[];
   st.columns=new Set();st.parks=new Map();st.verges=new Map();
   for(const batch of c.orders)for(const o of batch.items){
     if(o.kind==='park')parks.add(o.origin);
     else if(columns.includes(o.kind))st.columns.add(o.origin);
     else if(avenues.includes(o.kind)){
       streets.push(o);
       for(const tile of o.cells)st.verges.set(tile,o.origin);
     }
   }
   st.frames=frames(c,streets);
   for(const i of [...parks].sort((a,b)=>a-b)){
     if(!parks.has(i))continue;
     for(const n of [3,2,1]){
       const tiles=Array.from({length:n*n},(_,j)=>i+j%n+N*Math.floor(j/n));
       if(!tiles.every(t=>parks.has(t)))continue;
       for(const t of tiles)parks.delete(t);
       const index=n===3?7:n===2?[6,6,5,4][ATHENS.variation[i]&3]:(X(i)&1)+2*(Y(i)&1);
       st.parks.set(i,{index,n});break;
     }
   }
 }
 function paint(c,o,color,put,arch){
   const i=o.origin,st=c.festival;
   if(avenues.includes(o.kind)){
     const map=color&&c.preview?.frames||st.frames;
     for(const tile of [i,...o.cells]){
       const frame=map.get(tile);if(frame)put(frame,tile);
     }
   }else if(o.patron!=null){
     put(o.award==='godSmall'?'R'+(1401+4*o.patron)+'_0':'Rg'+(o.patron+1)+'_2_0',i);
   }else if(o.kind==='monument')put(FESTART.awards[Math.max(0,awards.indexOf(o.award))],i);
   else if(o.kind==='park'){
     const group=color?{index:(X(i)&1)+2*(Y(i)&1)}:st.parks.get(i);
     if(group)put(FESTART.parks[group.index],i);
   }else{
     put(FESTART.base[o.kind],i);
     if(!columns.includes(o.kind))return;
     const joined=j=>st.columns.has(j)||color&&c.preview?.objects.some(p=>p.origin===j&&p.ok&&columns.includes(p.kind));
     if(joined(i-1))arch('G238',-31,-58);
     if(joined(i-N))arch('G237',0,-58);
   }
 }
 function inspect(c,o){
   const [amount,,,distance]=Residential.model(c).appeal[o.kind];
   const info=[o.award?label(o.award):names[o.kind],
     '+'+amount+' appeal next door. Range of '+distance+' tiles.'];
   if(o.patron!=null)info.push(CHAMPIONS.quests[o.patron].request.title);
   if(o.award)info.push('This gift is lost if the monument is demolished.');
   if(avenues.includes(o.kind))info.push('Buildings beside the verge have road access.');
   if(columns.includes(o.kind))info.push('Adjacent columns form an archway.');
   if(c.residential)info.push('Local appeal '+Residential.appeal(c,o.cells)+'.');
   return info;
 }
 return {start,prices,names,districts,preview,sync,paint,inspect,available,label,awards,gifts,columns,avenues,beauty,recreation,
   rotate,venues,arts,titles};
})();
