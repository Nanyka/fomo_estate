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
  const vendor=kind=>kind==='food'||kind==='fleece'||kind==='wine';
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
    return {cam:[...cam],prices:PRICES,money:15000,orders:[],blocks:new Set(),roads:new Set(),occupied:new Set(),preview:null};
  }
  function frontage(s,at){
    for(const dir of [N,1]){
      const across=dir===N?1:N;
      for(const side of [-1,2]){
        const strip=Array.from({length:6},(_,n)=>at+side*across+dir*n);
        const area=rect(at,dir===N?2:6,dir===N?6:2);
        if(strip.every(i=>road(s,i)&&!s.blocks.has(i)&&!s.occupied.has(i)) && area.every(i=>ground(i)&&!s.occupied.has(i)&&!s.roads.has(i)))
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
    const cost=route.length*s.prices.road;
    const message=!route.length?'Road already built':!route.every(canPave)?'Road blocked':cost>s.money?'Not enough drachmas':'';
    const objects=route.map(origin=>({kind:'road',origin,cells:[origin],ok:!message}));
    return {objects,total:message?0:cost,message};
  }
  function preview(s,tool,from,to=from,dragging=false){
    if(from<0 || to<0)return null;
    if(tool==='road')return roadPlan(s,from,to);
    if(tool==='block'){
      const ok=canBlock(s,from);
      return {total:0,objects:[{kind:'block',origin:from,ok,cells:[from]}],message:ok?'':'Choose an open road'};
    }
    if(tool==='clear'){
      const target=s.orders.flatMap(order=>order.items).reverse().find(o=>o.cells.includes(from));
      const ok=target&&!(target.kind==='road'&&s.occupied.has(from));
      return {total:0,removing:true,objects:ok?[{...target,ok:false}]:[],message:ok?'':'Cannot clear this site'};
    }
    const objects=[];
    function propose(kind,origin,cells,extra={}){
      const cost=s.prices[kind],ok=cells.every(i=>ground(i)&&!s.occupied.has(i)&&!s.roads.has(i)) && cost<=s.money-total;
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
    }else if(tool==='college'||tool==='drama'||tool==='store')propose(tool,from,rect(from,3,3));
    else if(tool==='theater')propose(tool,from,rect(from,5,5));
    else if(tool==='post'||tool==='granary')propose(tool,from,rect(from,4,4));
    else if(['dairy','fountain','maintenance','podium'].includes(tool))propose(tool,from,rect(from,2,2));
    else if(tool==='goat'){
      const items=s.orders.flatMap(order=>order.items);
      const dairies=items.filter(o=>o.kind==='dairy');
      const space=dairies.length*4-items.filter(o=>o.kind==='goat').length;
      const message=!dairies.length?'Build a Dairy first':space<=0?'Build another Dairy':
        !(a.flags[from]&2048)?'Goats need a meadow':'';
      if(message)return {objects:[{kind:tool,origin:from,cells:[from],ok:false}],total:0,message};
      propose(tool,from,[from]);
    }
    else if(tool==='agora'){
      const fit=frontage(s,from);
      if(fit)propose(tool,from,fit.area,fit);
      else objects.push({kind:tool,origin:from,cells:rect(from,2,6),ok:false});
    }else if(vendor(tool)){
      const lot=s.orders.flatMap(order=>order.items).find(o=>o.kind==='agora'&&o.cells.includes(from));
      const slot=lot && [0,2,4].map(t=>lot.origin+lot.dir*t).find(i=>rect(i,2,2).includes(from));
      const stalls=lot?s.orders.flatMap(order=>order.items).filter(o=>o.market===lot.origin):[];
      const message=!lot?'Select a stall in an Agora':stalls.some(t=>t.origin===slot)?'This stall is occupied':
        stalls.some(t=>t.kind===tool)?'This Agora already has that vendor':s.money<s.prices[tool]?'Not enough drachmas':'';
      if(!message)total=s.prices[tool];
      objects.push({kind:tool,origin:slot??from,market:lot?.origin,cells:rect(slot??from,2,2),ok:!message});
      return {objects,total,message};
    }
    return {objects,total,dragging};
  }
  function reserve(s,o){
    if(o.kind==='road'){s.roads.add(o.origin);return}
    if(!vendor(o.kind))for(const i of [...o.cells,...o.strip||[]])s.occupied.add(i);
  }
  function commit(s,plan){
    s.preview=null;
    if(!plan||!plan.total)return false;
    const items=plan.objects.filter(t=>t.ok);
    if(plan.total>s.money||items.some(t=>vendor(t.kind)?
      !preview(s,t.kind,t.origin)?.total:t.cells.some(i=>s.occupied.has(i)||s.roads.has(i))))return false;
    s.orders.push({items,cost:plan.total});
    for(const o of items)reserve(s,o);
    s.money-=plan.total;
    if(s.settlement)Settlement.sync(s);
    return true;
  }
  function rebuild(s){
    s.preview=null;s.occupied.clear();s.roads.clear();s.blocks.clear();
    for(const group of s.orders)for(const obj of group.items){
      if(obj.kind==='block')s.blocks.add(obj.origin);
      else reserve(s,obj);
    }
    if(s.settlement)Settlement.sync(s);
  }
  const canBlock=(s,i)=>road(s,i)&&!s.blocks.has(i)&&!s.occupied.has(i);
  function block(s,i){
    if(!canBlock(s,i))return false;
    s.orders.push({cost:0,items:[{kind:'block',origin:i,cells:[i]}]});rebuild(s);
    return true;
  }
  // Save only the affected order items. Other buildings keep operating
  // while a removal remains undoable.
  function clear(s,i){
    const all=s.orders.flatMap(order=>order.items);
    const target=all.slice().reverse().find(o=>o.cells.includes(i));
    if(!target)return false;
    const removed=new Set([target]);
    if(target.kind==='agora')for(const o of all)if(o.market===target.origin)removed.add(o);
    if(target.kind==='dairy')for(const g of target.herd||[])removed.add(g);
    if(target.kind==='road'&&s.occupied.has(i))return false;
    const restore=[];
    for(const order of s.orders)for(let k=order.items.length-1;k>=0;k--){
      if(removed.has(order.items[k]))restore.push([order,k,order.items.splice(k,1)[0]]);
    }
    s.orders.push({cost:0,items:[],restore});rebuild(s);
    return true;
  }
  function undo(s){
    s.preview=null;
    const last=s.orders.pop();
    if(last){
      if(last.restore)for(const [order,k,obj] of last.restore.reverse())order.items.splice(k,0,obj);
      s.money+=last.cost;rebuild(s);
    }
  }
  // The recorded Athens street uses the first dry-grass group in all three
  // density ranges. Resolve decorative grass cells from the local variation.
  function landscapeId(i){
    const id=a.tiles[i];
    if(id>=215&&id<=219 || id>=227&&id<=231)return 203+(id-203)%12;
    if(id>=306&&id<=363 || id>=476&&id<=533){
      const v=a.variation[i]%8;
      return v%2 ? 476+v : 306+v;
    }
    return id;
  }
  // Preview masks preserve two low bits of red and blue, one of green.
  // Undo the display curve before applying the mask.
  const dim=new Uint8Array(256);
  for(let i=0;i<256;i++)dim[i]=[0,6,15,24][Math.round(i/8.15)&3];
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
          const pixels=p.getImageData(0,0,w,h),rgba=pixels.data;
          const keep=mask==='#00ff00'?1:0;
          for(let i=0;i<rgba.length;i+=4){
            if(keep)rgba[i]=dim[rgba[i]];
            else rgba[i+1]=(Math.round(rgba[i+1]/8.1)&1)*6;
            rgba[i+2]=dim[rgba[i+2]];
          }
          p.putImageData(pixels,0,0);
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
        const left=x-frame[2]/2,top=y+15*(2*radius-1)-frame[3];
        stamp(ctx,id,left,top,mask);
        return [left,top];
      }
      // Repaint native roads touched by construction as bends and junctions.
      // Agora strips are drawn above the underlying road.
      const planned=new Set(s.preview?.objects.filter(o=>o.kind==='road').map(o=>o.origin));
      const repaint=new Set(s.roads);
      for(const i of s.roads)for(const d of sides)if(road(s,i+d))repaint.add(i+d);
      for(const i of repaint)paint(roadFrame(s,i),i);
      const tick=s.settlement?.tick||0;
      const buildings={college:332,podium:415,drama:390,theater:440,food:445,fleece:447,wine:451,granary:473,dairy:565,fountain:1055,maintenance:1075};
      const activity={college:[333,24,49,38],podium:[416,24,44,40],drama:[391,24,42,66],granary:[474,16,125,130],dairy:[566,21,49,20],fountain:[1056,6,36,41],maintenance:[1076,44,15,-30]};
      function worker(o,position,x,y){
        if(!position||!tick||!walkers||!o.staff)return;
        const seq=WALKERS.shows[o.kind];
        const [u,v,w,h,ax,ay]=seq[Math.floor(tick/4)%seq.length];
        ctx.drawImage(walkers,u,v,w,h,position[0]+x-ax,position[1]+y-ay,w,h);
      }
      function facility(o,color){
        const position=paint('G'+buildings[o.kind],o.origin,color);
        if(!position||color)return;
        const [left,top]=position;
        if(tick&&o.staff&&activity[o.kind]&&(o.kind!=='podium'||o.showUntil>tick)){
          const [first,count,x,y]=activity[o.kind];
          const n=Math.floor((tick+o.origin)/4)%count;
          stamp(ctx,'G'+(first+n),left+x,top+y);
        }
        if(o.kind==='theater'&&walkers&&o.staff&&o.showUntil>tick){
          const sequence=WALKERS.shows.theatre;
          const [u,v,w,h,ax,ay]=sequence[Math.floor(tick/4)%sequence.length];
          ctx.drawImage(walkers,u,v,w,h,left+149-ax,top+85-ay,w,h);
        }
        if(o.kind==='food'&&o.stock)stamp(ctx,'G446',left+2,top+11);
        if(o.kind==='fleece'&&o.stock)stamp(ctx,'G448',left+11,top+17);
        if(o.kind==='wine'&&o.stock)stamp(ctx,'G452',left+6,top+23);
        if(o.kind==='fleece')worker(o,position,51,52);
        if(o.kind==='wine')worker(o,position,39,63);
        if(o.kind==='granary'&&o.stock){
          const bins=[[63,82],[85,75],[105,68],[125,61],[145,54],[69,64],[91,58],[112,51]];
          const [,,w,h]=ATLAS.rects.G493;
          for(const [x,y] of bins.slice(0,Math.ceil(o.stock*8/DISTRICT.limit)))
            stamp(ctx,'G493',left+x-Math.floor(w/2),top+y+4-h);
        }
      }
      function foundation(origin,size){
        for(let y=0;y<size;y++)for(let x=0;x<size;x++){
          const tile=size===1?637:y===0?(x===0?639:x===size-1?641:640):
            y===size-1?(x===0?645:x===size-1?643:644):(x===0?646:x===size-1?642:638);
          paint('T'+tile,origin+x+y*N);
        }
      }
      const show={distribution:[],culture:['college','podium','drama','theater'],philosopher:['college','podium'],
        actor:['drama','theater'],water:['fountain'],maintenance:['maintenance'],food:['granary','food','dairy','goat','agora']};
      function draw(o,color,dragging){
        if(o.kind==='rubble'){
          paint('T'+(615+(a.variation[o.origin]&7)),o.origin,color);
          return;
        }
        if(!color&&show[s.overlay]&&!['block','road','house'].includes(o.kind)&&!show[s.overlay].includes(o.kind)){
          if(o.kind==='agora'){
            for(const i of o.strip)paint('G'+(457+a.variation[i]%3),i);
            for(const n of [0,2,4])foundation(o.origin+n*o.dir,2);
          }else if(!vendor(o.kind))foundation(o.origin,Math.sqrt(o.cells.length));
          return;
        }
        if(o.kind==='block')paint('G1150',o.origin,color);
        if(o.kind==='road'&&color)paint(roadFrame(s,o.origin,planned),o.origin,color);
        if(o.kind==='house'){
          if(dragging&&o.ok)for(const i of o.cells)paint('T631',i);
          else paint(o.residents?'G'+(1006+2*((o.level||1)-1)+(a.variation[o.origin]&1)):'G1020',o.origin,color);
        }
        if(o.kind==='post'||o.kind==='store'){
          const warehouse=o.kind==='store',size=warehouse?3:4;
          const bays=warehouse?Supplies.bays(o):o.partner?Trade.bays(o):[];let bay=0;
          for(let j=0;j<size*2-1;j++)for(let x=0;x<size;x++){
            const y=j-x;
            if(y>=0&&y<size){
              const pos=paint(j?bays[bay++]||'G934':warehouse?'G467':'G471',o.origin+x+y*N,color);
              if(warehouse&&!color&&!j)worker(o,pos,29,58);
            }
          }
        }
        if(o.kind==='agora'){
          for(const i of o.strip||[])paint('G'+(457+a.variation[i]%3),i,color);
          for(const n of [0,2,4]){
            const i=o.origin+n*(o.dir||N);
            if(a.tiles[i])paint('G'+(460+a.variation[i]%3),i,color);
          }
        }
        if(buildings[o.kind])facility(o,color);
        if(o.kind==='goat'&&walkers&&a.tiles[o.origin]){
          let [x,y]=project(o.origin,s.cam),dir=a.variation[o.origin]%8;
          let moving=false;
          if(o.graze){
            const elapsed=tick-o.graze.launch;
            const [gx,gy]=project(o.graze.tile,s.cam);
            const t=Math.max(0,Math.min(1,elapsed/30,(140-elapsed)/30));
            moving=t<1;
            const outward=[-N,1,N,-1].indexOf(o.graze.tile-o.origin)*2+1;
            dir=(outward+(elapsed>=110?4:0))%8;
            x+=Math.round((gx-x)*t);y+=Math.round((gy-y)*t);
          }
          const variant=moving?WALKERS.roles.goat:WALKERS.roles.goatIdle;
          const frame=Math.floor((tick+o.origin)/(moving?2:6))%WALKERS.cycles[variant];
          const [u,v,w,h,ax,ay]=WALKERS.rects[[variant,dir,frame].join(':')];
          if(color)paint('T631',o.origin,color);
          ctx.drawImage(walkers,u,v,w,h,x-ax,y+15-ay,w,h);
        }
      }
      // A goat on the rear edge of the pasture must disappear behind the roof.
      const objects=s.orders.flatMap(batch=>batch.items);
      const dairies=objects.filter(o=>o.kind==='dairy');
      const behind=new Set(objects.filter(o=>o.kind==='goat'&&dairies.some(d=>
        Math.abs(X(d.origin)-X(o.origin))<4&&X(o.origin)+Y(o.origin)<X(d.origin)+Y(d.origin)+1)));
      for(const obj of behind)draw(obj);
      for(const obj of objects)if(!behind.has(obj))draw(obj);
      if(s.settlement&&walkers){
        const figures=[];
        // Screen directions, starting at north. The companion follows slightly
        // behind the loaded cart. The northeast offset is measured in Athens.
        const offsets=[[0,21],[-22,4],[-31,0],[-22,-4],[0,-21],[22,-4],[31,0],[22,4]];
        const cart=[[0,-11],[20,-9],[28,3],[20,11],[0,13],[-20,11],[-28,3],[-20,-9]];
        for(const party of [...Settlement.travelers(s),...Services.travelers(s),...(s.trade?Trade.travelers(s):[])]){
          const {from,to,t,dir,frame}=party;
          const [sx,sy]=project(from,s.cam),[ex,ey]=project(to,s.cam);
          const cx=Math.round(sx+t*(ex-sx)),cy=Math.round(sy+t*(ey-sy))+18;
          if(cx< -100||cx>W+100||cy< -60||cy>H+120)continue;
          function add(role,offset=[0,0],pose=frame){
            const index=WALKERS.roles[role],[dx,dy]=offset;
            const key=[index,dir,pose%WALKERS.cycles[index]].join(':');
            const [u,v,w,h,ax,ay]=WALKERS.rects[key];
            figures.push({u,v,w,h,x:cx+dx-ax,y:cy+dy-ay,depth:cy+dy});
          }
          const job=party.job;
          if(!job){add('immigrant');add('companion',offsets[dir])}
          else if(job.kind==='buyer'){
            add(job.owner.kind+'Vendor');
            if(job.cargo)add('assistant',offsets[dir]);
          }else if(job.kind==='freight'){
            add('cartPusher');add(job.returning?'emptyCart':job.product+'Cart',cart[dir],0);
          }else if(job.kind==='cart'){
            add('cartPusher');add(job.cargo?'cheeseCart':'emptyCart',cart[dir],0);
          }else if(job.kind==='herd')add(job.returning?'goatherdLoaded':'goatherd');
          else if(job.kind==='teach')add('philosopher');
          else if(job.kind==='rehearse')add('actor');
          else add(job.kind);
        }
        figures.sort((a,b)=>a.depth-b.depth);
        for(const f of figures)ctx.drawImage(walkers,f.u,f.v,f.w,f.h,f.x,f.y,f.w,f.h);
      }
      if(s.preview)for(const obj of s.preview.objects){
        // A partly obstructed building shows the ground under each cell.
        // Keep the entire footprint uncommitted even if most cells are clear.
        if(!obj.ok&&obj.cells.length>1&&!vendor(obj.kind)&&!['house','agora'].includes(obj.kind)&&!s.preview.removing){
          for(const i of obj.cells){
            const free=ground(i)&&!s.occupied.has(i)&&!s.roads.has(i)&&s.money>=s.prices[obj.kind];
            const tile=road(s,i)?roadFrame(s,i):'T'+landscapeId(i);
            const [,,width,height]=ATLAS.rects[tile]||[];
            paint(width===58&&height===30?tile:'T479',i,free?'#00ff00':'#ff0000');
          }
        }else draw(obj,obj.ok?'#00ff00':'#ff0000',s.preview.dragging);
      }
    };
  }
  return {vendor,create,preview,commit,undo,clear,block,renderer,project,locate,roadFrame,road,ground,cell,W,H,X,Y,N};
})();
