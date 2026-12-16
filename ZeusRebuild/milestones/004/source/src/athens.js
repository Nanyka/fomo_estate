'use strict';
// World coordinates are cells in the original 228-square parent map.
// Screen coordinates are local to the 838 x 738 viewport below the menu.
const Athens = (() => {
  const N=228, W=838, H=738, a=ATHENS;
  const cell=(x,y)=>x+N*y, X=i=>i%N, Y=i=>Math.floor(i/N);
  const road=(s,i)=>Boolean(a.flags[i]&64)||s.roads.has(i);
  // Connected edges in screen order SE, SW, NW, NE. Isolated roads use frame 909.
  const sides=[1,N,-1,-N];
  const paving=[909,906,907,902,908,898,903,911,905,901,897,910,904,913,912,914];
  function roadFrame(s,i,planned){
    const mask=sides.reduce((bits,d,n)=>bits|((road(s,i+d)||planned?.has(i+d))?1<<n:0),0);
    return 'T'+paving[mask];
  }
  const ground=i=>i>=0 && i<a.tiles.length && a.tiles[i] && !(a.flags[i]&~(128|2048));
  const rect=(i,w,h)=>Array.from({length:w*h},(_,k)=>i+k%w+N*Math.floor(k/w));
  function project(i,cam){
    const u=X(i),v=Y(i);
    return [29+Math.round(30*(u-v+131-cam[0])),15+Math.round(15*(u+v-cam[1]-2*a.heights[i]))];
  }
  function locate(x,y,cam){
    const diff=(x-29)/30-131+cam[0],sum=(y-15)/15+cam[1];
    const px=Math.round((sum+diff)*.5),py=Math.round((sum-diff)*.5);
    if(Math.min(px,py)<0 || Math.max(px,py)>=N)return -1;
    const i=cell(px,py),hit=i+(N+1)*a.projected[i];
    return a.tiles[hit]?hit:-1;
  }
  // The leftmost cell of each compound frame is the only one with draw bit 6.
  const sorted=[];
  for(let d=0;d<2*N-1;d++){
    for(let x=Math.max(0,d-N+1);x<=Math.min(d,N-1);x++){
      const i=cell(x,d-x);
      if(a.tiles[i] && (a.draw[i]&64))sorted.push(i);
    }
  }
  function create(cam=a.camera){
    return {cam:[...cam],money:15000,orders:[],roads:new Set(),occupied:new Set(),preview:null};
  }
  function frontage(s,at){
    for(const dir of [N,1]){
      const across=dir===N?1:N;
      for(const side of [-1,2]){
        const strip=Array.from({length:6},(_,n)=>at+side*across+dir*n);
        const area=rect(at,dir===N?2:6,dir===N?6:2);
        if(strip.every(i=>road(s,i)&&!s.occupied.has(i)) && area.every(i=>ground(i)&&!s.occupied.has(i)&&!s.roads.has(i)))
          return {strip,dir,area};
      }
    }
  }
  // The tool quotes a complete path. If both elbows are blocked, leave the
  // whole drag unbuilt. A crossing or extension pays only for new pavement.
  function roadPlan(s,from,to){
    const dx=X(to)-X(from),dy=Y(to)-Y(from);
    function path(horizontal){
      const route=[from];
      for(const alongX of [horizontal,!horizontal]){
        const count=alongX?dx:dy,step=(alongX?1:N)*Math.sign(count);
        for(let n=0;n<Math.abs(count);n++)route.push(route[route.length-1]+step);
      }
      return route.filter(i=>!road(s,i));
    }
    const canPave=i=>ground(i)&&!s.occupied.has(i);
    const first=Math.abs(dx)>=Math.abs(dy);
    let route=path(first);
    if(dx&&dy&&!route.every(canPave)&&path(!first).every(canPave))route=path(!first);
    const cost=route.length*PRICES.road;
    const message=!route.length?'Road already built':!route.every(canPave)?'Road blocked':cost>s.money?'Not enough drachmas':'';
    const objects=route.map(origin=>({kind:'road',origin,cells:[origin],ok:!message}));
    return {objects,total:message?0:cost,message};
  }
  function preview(s,tool,from,to=from,dragging=false){
    if(from<0 || to<0)return null;
    if(tool==='road')return roadPlan(s,from,to);
    const objects=[];
    function propose(kind,origin,cells,extra={}){
      const cost=PRICES[kind],ok=cells.every(i=>ground(i)&&!s.occupied.has(i)&&!s.roads.has(i)) && cost<=s.money-total;
      if(ok)total+=cost;
      objects.push({kind,origin,cells,ok,...extra});
    }
    let total=0;
    if(tool==='house'){
      const dx=X(to)-X(from),dy=Y(to)-Y(from);
      const west=dx<0,north=dy<0;
      for(let j=0;j<=Math.abs(dy);j+=2)for(let k=0;k<=Math.abs(dx);k+=2){
        const index=cell(X(from)+(west?-k-1:k),Y(from)+(north?-j-1:j));
        propose(tool,index,rect(index,2,2));
      }
    }else if(tool==='post')propose(tool,from,rect(from,4,4));
    else if(tool==='agora'){
      const fit=frontage(s,from);
      if(fit)propose(tool,from,fit.area,fit);
      else objects.push({kind:tool,origin:from,cells:rect(from,2,6),ok:false});
    }else if(tool==='food'){
      const lot=s.orders.flatMap(order=>order.items).find(o=>o.kind==='agora'&&o.cells.includes(from));
      const slot=lot && [0,2,4].map(t=>lot.origin+lot.dir*t).find(i=>rect(i,2,2).includes(from));
      const ok=slot!=null && s.money>=PRICES.food && !s.orders.some(o=>o.items.some(t=>t.market===lot.origin));
      if(ok)total=PRICES.food;
      objects.push({kind:'food',origin:slot??from,market:lot?.origin,cells:rect(slot??from,2,2),ok});
    }
    return {objects,total,dragging};
  }
  function reserve(s,o){
    if(o.kind==='road'){s.roads.add(o.origin);return}
    if(o.kind!=='food')for(const i of [...o.cells,...o.strip||[]])s.occupied.add(i);
  }
  function commit(s,plan){
    s.preview=null;
    if(!plan||!plan.total)return false;
    const items=plan.objects.filter(t=>t.ok);
    if(plan.total>s.money||items.some(t=>t.kind!=='food'&&t.cells.some(i=>s.occupied.has(i)||s.roads.has(i))))return false;
    s.orders.push({items,cost:plan.total});
    for(const o of items)reserve(s,o);
    s.money-=plan.total;
    if(s.settlement)Settlement.sync(s);
    return true;
  }
  function undo(s){
    s.preview=null;
    const last=s.orders.pop();
    if(last){
      s.money+=last.cost;s.occupied.clear();s.roads.clear();
      for(const group of s.orders)for(const obj of group.items)reserve(s,obj);
      if(s.settlement)Settlement.sync(s);
    }
  }
  // The recorded Athens street uses the first dry-grass group in all three
  // density ranges. Resolve decorative grass cells from the local variation.
  function landscapeId(i){
    const id=a.tiles[i];
    if(id>=215&&id<=217 || id>=227&&id<=229)return 203+(id-203)%12;
    if(id>=496&&id<=499 || id>=509&&id<=512){
      const v=a.variation[i]%8;
      return v%2 ? 476+v : 306+v;
    }
    return id;
  }
  function renderer(sheet,newCanvas,walkers){
    const stamps=new Map();
    function stamp(ctx,id,x,y,mask=''){
      const bounds=ATLAS.rects[id];
      if(!bounds)throw Error('Missing sprite '+id);
      const [u,v,w,h]=bounds;
      if(!mask)ctx.drawImage(sheet,u,v,w,h,x,y,w,h);
      else{
        const key=mask+id;
        if(!stamps.has(key)){
          const pad=newCanvas(w,h),p=pad.getContext('2d');
          p.drawImage(sheet,u,v,w,h,0,0,w,h);
          p.globalCompositeOperation='multiply';p.fillStyle=mask;p.fillRect(0,0,w,h);
          p.globalCompositeOperation='destination-in';p.drawImage(sheet,u,v,w,h,0,0,w,h);
          stamps.set(key,pad);
        }
        ctx.drawImage(stamps.get(key),x,y);
      }
    }
    let terrain,tag='';
    function landscape(cam){
      const sig=cam.join();
      if(sig===tag)return terrain;
      if(!terrain)terrain=newCanvas(W,H);
      const ctx=terrain.getContext('2d');
      ctx.fillStyle='#192e35';ctx.fillRect(0,0,W,H);
      for(const i of sorted){
        const [cx,cy]=project(i,cam),number=landscapeId(i),frame='T'+number;
        const x=cx-29,bottom=cy+15*a.size[i];
        if(x>W||x< -220||bottom<0||bottom>H+260)continue;
        if(number>=1359){
          for(let dx=0;dx<a.size[i];dx++)for(let dy=0;dy<a.size[i];dy++)
            stamp(ctx,'T479',x+30*(dx+dy),cy-15+15*(dx-dy));
        }
        stamp(ctx,frame,x,bottom-ATLAS.rects[frame][3]);
      }
      tag=sig;
      return terrain;
    }
    return function render(ctx,s){
      ctx.drawImage(landscape(s.cam),0,0);
      function paint(id,i,mask){
        if(!a.tiles[i])return;
        const [x,y]=project(i,s.cam),frame=ATLAS.rects[id];
        const radius=(frame[2]+2)/60;
        stamp(ctx,id,x-frame[2]/2,y+15*(2*radius-1)-frame[3],mask);
      }
      // Repaint native roads touched by construction as bends and junctions.
      // Agora strips are drawn above the underlying road.
      const planned=new Set(s.preview?.objects.filter(o=>o.kind==='road').map(o=>o.origin));
      const repaint=new Set(s.roads);
      for(const i of s.roads)for(const d of sides)if(road(s,i+d))repaint.add(i+d);
      for(const i of repaint)paint(roadFrame(s,i),i);
      function draw(o,color,dragging){
        if(o.kind==='road'&&color)paint(roadFrame(s,o.origin,planned),o.origin,color);
        if(o.kind==='house'){
          if(dragging&&o.ok)for(const i of o.cells)paint('T631',i);
          else paint(o.residents?'G'+(1006+(a.variation[o.origin]&1)):'G1020',o.origin,color);
        }
        if(o.kind==='post'){
          for(const j of [0,1,2,3,4,5,6])for(let x=0;x<4;x++){
            const y=j-x;
            if(y>=0&&y<4)paint(j?'G934':'G471',o.origin+x+y*N,color);
          }
        }
        if(o.kind==='agora'){
          for(const i of o.strip||[])paint('G'+(457+a.variation[i]%3),i,color);
          for(const n of [0,2,4]){
            const i=o.origin+n*(o.dir||N);
            if(a.tiles[i])paint('G'+(460+a.variation[i]%3),i,color);
          }
        }
        if(o.kind==='food')paint('G445',o.origin,color);
      }
      for(const batch of s.orders)for(const obj of batch.items)draw(obj);
      if(s.settlement&&walkers){
        const figures=[];
        // Screen directions, starting at north. The companion follows slightly
        // behind the loaded cart. The northeast offset is measured in Athens.
        const offsets=[[0,21],[-22,4],[-31,0],[-22,-4],[0,-21],[22,-4],[31,0],[22,4]];
        for(const party of Settlement.travelers(s)){
          const {from,to,t,dir,frame}=party;
          const [sx,sy]=project(from,s.cam),[ex,ey]=project(to,s.cam);
          const cx=Math.round(sx+t*(ex-sx)),cy=Math.round(sy+t*(ey-sy))+18;
          if(cx< -100||cx>W+100||cy< -60||cy>H+120)continue;
          for(let index=0;index<2;index++){
            const [dx,dy]=index?offsets[dir]:[0,0];
            const key=[index,dir,frame%WALKERS.cycles[index]].join(':');
            const [u,v,w,h,ax,ay]=WALKERS.rects[key];
            figures.push({u,v,w,h,x:cx+dx-ax,y:cy+dy-ay,depth:cy+dy});
          }
        }
        figures.sort((a,b)=>a.depth-b.depth);
        for(const f of figures)ctx.drawImage(walkers,f.u,f.v,f.w,f.h,f.x,f.y,f.w,f.h);
      }
      if(s.preview)for(const obj of s.preview.objects)draw(obj,obj.ok?'#00ff00':'#ff0000',s.preview.dragging);
    };
  }
  return {create,preview,commit,undo,renderer,project,locate,roadFrame,road,cell,W,H,X,Y,N};
})();
