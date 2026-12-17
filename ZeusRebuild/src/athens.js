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
  const surroundings=[-N,1-N,1,1+N,N,N-1,-1,-1-N];
  function roadFrame(s,i,planned){
    const appeal=s.residential?.values[i]||0;
    if(appeal>=30)return 'G'+(201+a.variation[i]%7);
    if(appeal<0||appeal>=16){
      const neighbors=surroundings.reduce((bits,d,n)=>bits|((road(s,i+d)||planned?.has(i+d))?1<<n:0),0);
      return 'T'+((appeal<0?1052:915)+RESIDENTIAL.roadFrames[neighbors]);
    }
    const mask=sides.reduce((bits,d,n)=>bits|((road(s,i+d)||planned?.has(i+d))?1<<n:0),0);
    return 'T'+paving[mask];
  }
  const vendor=kind=>['food','fleece','wine','oil','arms','horse'].includes(kind);
  const market=o=>o.kind==='agora'||o.kind==='great';
  const slots=o=>o.slots||[0,2,4].map(t=>o.origin+(o.dir||N)*t);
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
  const nativeRoads=sorted.filter(i=>a.flags[i]&64);
  function create(cam=a.camera){
    return {cam:[...cam],dairyLimit:8,prices:PRICES,money:15000,orders:[],blocks:new Set(),roads:new Set(),occupied:new Set(),preview:null};
  }
  // A footprint must not trap a walking monster partway across a tile.
  const reserved=(s,i)=>s.occupied.has(i)||!!s.industry?.reserved.has(i);
  const present=(actor,i)=>actor&&(i===actor.from||i===actor.to);
  const monsterHere=(s,i)=>present(s.beast,i)||present(s.myth?.fighter,i);
  function frontage(s,at,great=false){
    if(great)for(const dir of [1,N]){
      const across=dir===N?1:N;
      // Anchor either on the street or on the back of the first stall.
      const start=road(s,at)?at:at+2*across;
      const strip=Array.from({length:6},(_,n)=>start+n*dir);
      const slots=[-2,1].flatMap(d=>[0,2,4].map(n=>start+d*across+n*dir));
      const area=slots.flatMap(i=>rect(i,2,2));
      if(strip.every(i=>road(s,i)&&!s.blocks.has(i)&&!reserved(s,i))&&
          area.every(i=>ground(i)&&!reserved(s,i)&&!road(s,i)&&!monsterHere(s,i)))
        return {strip,slots,dir,area};
    }
    if(great)return;
    for(const dir of [N,1]){
      const across=dir===N?1:N;
      for(const side of [-1,2]){
        const strip=Array.from({length:6},(_,n)=>at+side*across+dir*n);
        const area=rect(at,dir===N?2:6,dir===N?6:2);
        if(strip.every(i=>road(s,i)&&!s.blocks.has(i)&&!reserved(s,i)) && area.every(i=>ground(i)&&!reserved(s,i)&&!s.roads.has(i)&&!monsterHere(s,i)))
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
    const canPave=i=>ground(i)&&!reserved(s,i);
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
    if(s.war&&['gate','tower','wharf'].includes(tool))return Military.preview(s,tool,from);
    if(s.war&&Object.hasOwn(SHRINEART.names,tool))return Shrines.preview(s,tool,from,s.shrineRotation||0);
    if(s.festival&&Object.hasOwn(Festivals.names,tool))return Festivals.preview(s,tool,from,to);
    if(s.residential&&s.distribution&&Object.hasOwn(RESIDENTIAL.names,tool))return Residential.preview(s,tool,from,s.rotated);
    if(s.myth&&!(s.residential&&tool==='park')&&Object.hasOwn(Civic.names,tool))return Civic.preview(s,tool,from,to);
    if(s.farms&&Object.hasOwn(HUSBANDRY.names,tool))return Husbandry.preview(s,tool,from,to);
    if(s.distribution&&tool==='pier')return Sea.preview(s,from);
    if(s.distribution&&tool==='ranch')return Distribution.ranch(s,from);
    if(tool==='road')return roadPlan(s,from,to);
    if(tool==='block'){
      const ok=canBlock(s,from);
      return {total:0,objects:[{kind:'block',origin:from,ok,cells:[from]}],message:ok?'':'Choose an open road'};
    }
    if(tool==='clear'){
      const target=s.orders.flatMap(order=>order.items).reverse().find(o=>o.cells.includes(from)||o.strip?.includes(from));
      const ok=target&&!(target.kind==='road'&&reserved(s,from));
      return {total:0,removing:true,objects:ok?[{...target,ok:false}]:[],message:ok?'':'Cannot clear this site'};
    }
    const objects=[];
    function propose(kind,origin,cells,extra={}){
      const cost=s.prices[kind],ok=cells.every(i=>ground(i)&&!reserved(s,i)&&!s.roads.has(i)&&!monsterHere(s,i)) && cost<=s.money-total;
      if(ok)total+=cost;
      objects.push({kind,origin,cells,ok,...extra});
    }
    let total=0;
    if(s.industry&&Object.hasOwn(INDUSTRY.names,tool))propose(tool,from,rect(from,2,2));
    else if(tool==='park'&&s.residential){
      for(let y=Math.min(Y(from),Y(to));y<=Math.max(Y(from),Y(to));y++)
        for(let x=Math.min(X(from),X(to));x<=Math.max(X(from),X(to));x++)propose(tool,cell(x,y),[cell(x,y)]);
    }else if(tool==='house'){
      const dx=X(to)-X(from),dy=Y(to)-Y(from);
      const west=dx<0,north=dy<0;
      for(let j=0;j<=Math.abs(dy);j+=2)for(let k=0;k<=Math.abs(dx);k+=2){
        const index=cell(X(from)+(west?-k-1:k),Y(from)+(north?-j-1:j));
        propose(tool,index,rect(index,2,2));
      }
    }else if(tool==='college'||tool==='drama'||tool==='store')propose(tool,from,rect(from,3,3));
    else if(tool==='theater')propose(tool,from,rect(from,5,5));
    else if(tool==='post'||tool==='granary'||tool==='infirmary')propose(tool,from,rect(from,4,4));
    else if(['dairy','fountain','maintenance','podium','watch'].includes(tool))propose(tool,from,rect(from,2,2));
    else if(tool==='goat'){
      const items=s.orders.flatMap(order=>order.items);
      const dairies=items.filter(o=>o.kind==='dairy');
      const space=dairies.length*s.dairyLimit-items.filter(o=>o.kind==='goat').length;
      const message=!dairies.length?'Build a Dairy first':space<=0?'Build another Dairy':
        !(a.flags[from]&2048)?'Goats need a meadow':'';
      if(message)return {objects:[{kind:tool,origin:from,cells:[from],ok:false}],total:0,message};
      propose(tool,from,[from]);
    }
    else if(tool==='agora'||s.distribution&&tool==='great'){
      const fit=frontage(s,from,tool==='great');
      if(fit)propose(tool,fit.slots?.[0]??from,fit.area,fit);
      else objects.push({kind:tool,origin:from,cells:rect(from,tool==='great'?5:2,6),ok:false,
        slots:tool==='great'?[0,2,4,3*N,3*N+2,3*N+4].map(j=>from+j):undefined});
    }else if(vendor(tool)&&s.prices[tool]!=null){
      const lot=s.orders.flatMap(order=>order.items).find(o=>market(o)&&o.cells.includes(from));
      const slot=lot && slots(lot).find(i=>rect(i,2,2).includes(from));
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
    if(o.passage){
      for(const i of o.cells)s.occupied.add(i);
      for(const i of o.passage)s.roads.add(i);
    }
    if(o.kind!=='gate'&&!vendor(o.kind))for(const i of [...o.cells,...o.strip||[]])s.occupied.add(i);
  }
  function commit(s,plan){
    s.preview=null;
    if(!plan)return false;
    if(plan.objects.some(o=>o.kind==='pier'||o.kind==='post')&&s.distribution){
      const o=plan.objects[0];
      if(!Trade.options(s,o.kind).some(p=>p.id===o.partner))return false;
    }
    if(plan.military)plan=Military.preview(s,plan.military,plan.objects[0].origin,plan.objects[0].axis);
    if(plan.shrine)plan=Shrines.preview(s,plan.shrine,plan.objects[0].origin,plan.objects[0].rotation);
    if(plan.decor)plan=Festivals.preview(s,...plan.decor);
    if(plan.residential){
      const o=plan.objects[0];plan=Residential.preview(s,plan.residential,o.origin,o.rotated);
    }
    if(plan.farm){
      if(!s.farms)return false;
      plan=Husbandry.preview(s,plan.tool,plan.from,plan.to);
    }
    if(plan.civic){
      const first=plan.objects[0];
      plan=Civic.preview(s,first.kind,first.origin,plan.objects.at(-1).origin);
    }
    if(!plan.total&&!plan.free)return false;
    const items=plan.objects.filter(t=>t.ok);
    if(plan.total>s.money||!plan.civic&&!plan.military&&!plan.decor&&items.some(t=>vendor(t.kind)?
      !preview(s,t.kind,t.origin)?.total:t.cells.some(i=>reserved(s,i)||s.roads.has(i)||t.kind!=='road'&&monsterHere(s,i))))return false;
    if(plan.residential==='elite'&&!Residential.furnish(s,items[0]))return false;
    if(plan.shrine&&!Shrines.pay(s,items[0]))return false;
    if(plan.decor&&items[0].award&&!Games.use(s,items[0].award))return false;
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
  const canBlock=(s,i)=>!s.myth?.barriers.has(i)&&road(s,i)&&!s.blocks.has(i)&&!reserved(s,i);
  function block(s,i){
    if(!canBlock(s,i))return false;
    s.orders.push({cost:0,items:[{kind:'block',origin:i,cells:[i]}]});rebuild(s);
    return true;
  }
  // Save only the affected order items. Other buildings keep operating
  // while a removal remains undoable.
  function clear(s,i){
    const all=s.orders.flatMap(order=>order.items);
    const target=all.slice().reverse().find(o=>o.cells.includes(i)||o.strip?.includes(i));
    if(!target)return false;
    const removed=new Set([target]);
    if(market(target))for(const o of all)if(o.market===target.origin)removed.add(o);
    if(target.kind==='dairy'||target.kind==='carder')for(const g of target.herd||[])removed.add(g);
    if(target.kind==='road'&&reserved(s,i))return false;
    const restore=[];
    for(const order of s.orders)for(let k=order.items.length-1;k>=0;k--){
      if(removed.has(order.items[k]))restore.push([order,k,order.items.splice(k,1)[0]]);
    }
    // An unplaced prize may be returned by undoing construction. Once
    // deliberately demolished, the commemorative gift is spent.
    s.orders.push(target.award?{cost:0,items:[],permanent:true}:{cost:0,items:[],restore});rebuild(s);
    return true;
  }
  // Destruction is a world event. Close the undo history at the impact,
  // otherwise restoring a cleared site could duplicate it or refund its cost.
  function destroy(s,target){
    const all=s.orders.flatMap(order=>order.items);
    if(!all.includes(target)||['road','block','rubble'].includes(target.kind))return false;
    const site=vendor(target.kind)?all.find(o=>market(o)&&o.origin===target.market):target;
    if(!site)return false;
    const lost=new Set([site]);
    if(market(site))for(const o of all)if(o.market===site.origin)lost.add(o);
    if(site.kind==='dairy'||site.kind==='carder')for(const goat of site.herd||[])lost.add(goat);
    for(const order of s.orders){
      order.items=order.items.filter(o=>!lost.has(o));
      delete order.restore;
    }
    const cells=['goat','sheep'].includes(site.kind)?[]:site.cells.filter(i=>!(a.flags[i]&4));
    const items=cells.map(origin=>({kind:'rubble',origin,cells:[origin],former:site.kind}));
    s.orders.push({items,cost:0,permanent:true});
    rebuild(s);
    return true;
  }
  const canUndo=(s,limit=0)=>s.orders.length>limit&&!s.orders.at(-1).permanent;
  function undo(s){
    if(!canUndo(s))return;
    s.preview=null;
    const last=s.orders.pop();
    if(last){
      if(last.restore)for(const [order,k,obj] of last.restore.reverse())order.items.splice(k,0,obj);
      for(const o of last.items){
        if(o.furnishings)Residential.refund(s,o);
        if(o.award)Games.refund(s,o.award,o.patron);
        if(o.sanctuary)Shrines.refund(s,o);
      }
      s.money+=last.cost;rebuild(s);
    }
  }
  // The recorded Athens street uses the first dry-grass group in all three
  // density ranges. Resolve decorative grass cells from the local variation.
  function landscapeId(i){
    const id=a.tiles[i];
    if(id>=215&&id<=219 || id>=227&&id<=231)return 203+(id-203)%12;
    if(id>=306&&id<=363 || id>=476&&id<=533){
      if(MEADOW[i])return MEADOW[i];
      const v=a.variation[i]%8;
      return v%2 ? 476+v : 306+v;
    }
    return id;
  }
  // Preview masks preserve two low bits of red and blue, one of green.
  // Undo the display curve before applying the mask.
  const dim=new Uint8Array(256);
  for(let i=0;i<256;i++)dim[i]=[0,6,15,24][Math.round(i/8.15)&3];
  function renderer(sheet,newCanvas,walkers,heroes,safety,crops,farmwalk,industryart,industrywalk,guildart,marketart,marketwalk,seaart,homeart,festart,warart,shrineart,gods,champions){
    const cropRect=id=>crops&&CROPART.rects[id];
    const fields={wheat:510,carrot:516,onion:522};
    const farmFrames={wheat:509,onion:509,carrot:509,vine:503,olive:497,grower:587,carder:552,fishery:544,urchin:548,hunter:528};
    const patches=[2*N,2*N+1,2*N+2,N+2,2];
    const safetyRect=id=>safety&&SAFETYART.rects[id];
    const industryRect=id=>industryart&&INDUSTRYART.rects[id];
    const guildRect=id=>guildart&&GUILDART.rects[id];
    const marketRect=id=>marketart&&MARKETART.rects[id];
    const seaRect=id=>seaart&&SEAART.rects[id];
    const warRect=id=>warart&&WARART.rects[id],shrineRect=id=>shrineart&&SHRINEART.rects[id];
    const festRect=id=>festart&&FESTART.rects[id];
    const homeRect=id=>homeart&&HOMEART.rects[id];
    const boundsFor=id=>id==='G1460'?HEROART.hall:safetyRect(id)||cropRect(id)||industryRect(id)||guildRect(id)||marketRect(id)||seaRect(id)||homeRect(id)||festRect(id)||warRect(id)||shrineRect(id)||ATLAS.rects[id];
    const stamps=new Map();
    function stamp(ctx,id,x,y,mask=''){
      const bounds=boundsFor(id);
      const image=id==='G1460'?heroes:safetyRect(id)?safety:cropRect(id)?crops:industryRect(id)?industryart:guildRect(id)?guildart:marketRect(id)?marketart:seaRect(id)?seaart:homeRect(id)?homeart:festRect(id)?festart:warRect(id)?warart:shrineRect(id)?shrineart:sheet;
      if(!bounds)throw Error('Missing sprite '+id);
      const [u,v,w,h]=bounds;
      if(!mask)ctx.drawImage(image,u,v,w,h,x,y,w,h);
      else{
        const key=mask+id;
        if(!stamps.has(key)){
          const pad=newCanvas(w,h),p=pad.getContext('2d');
          p.drawImage(image,u,v,w,h,0,0,w,h);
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
    // The alpha plane on the creature and effects is five bits. Even
    // opacity 31 keeps the original fixed-point divisor of 32.
    const masks=new Map();
    function blend(ctx,rect,x,y,source=walkers){
      const [u,v,w,h]=rect;
      let src=masks.get(rect);
      if(!src){
        const pad=newCanvas(w,h).getContext('2d');
        pad.drawImage(source,u,v,w,h,0,0,w,h);
        src=pad.getImageData(0,0,w,h).data;
        for(let i=0;i<src.length;i+=4){
          src[i]=Math.round(src[i]/8.2);
          src[i+1]=Math.round(src[i+1]/8.1);
          src[i+2]=Math.round(src[i+2]/8.2);
          src[i+3]=Math.round(src[i+3]*31/255);
        }
        masks.set(rect,src);
      }
      // A tracking camera can leave only the tip of a sprite on screen.
      const left=Math.max(0,x),top=Math.max(0,y);
      const width=Math.min(W,x+w)-left,height=Math.min(H,y+h)-top;
      if(width<=0||height<=0)return;
      const dst=ctx.getImageData(left,top,width,height),rgb=dst.data;
      const [rb,g]=WALKERS.palette;
      for(let row=0;row<height;row++){
        let i=4*row*width,j=4*((row+top-y)*w+left-x);
        for(let col=0;col<width;col++,i+=4,j+=4){
          const a=src[j+3];
          if(!a)continue;
          const b=31-a;
          rgb[i]=rb[(src[j]*a+Math.round(rgb[i]/8.2)*b)>>5];
          rgb[i+1]=g[(src[j+1]*a+Math.round(rgb[i+1]/8.1)*b)>>5];
          rgb[i+2]=rb[(src[j+2]*a+Math.round(rgb[i+2]/8.2)*b)>>5];
        }
      }
      ctx.putImageData(dst,left,top);
    }
    let terrain,tag='';
    function landscape(cam,felled){
      const sig=cam.join()+'|'+(felled?.size?[...felled].join():'');
      if(sig===tag)return terrain;
      if(!terrain)terrain=newCanvas(W,H);
      const ctx=terrain.getContext('2d');
      ctx.fillStyle='#192e35';ctx.fillRect(0,0,W,H);
      for(const i of sorted){
        const [cx,cy]=project(i,cam);
        const cut=felled?.has(i)&&a.flags[i]===0x81;
        const number=cut?1179+a.variation[i]%3:landscapeId(i),frame='T'+number;
        const x=cx-29,bottom=cy+15*a.size[i];
        if(x>W||x< -220||bottom<0||bottom>H+260)continue;
        if(number>=1359){
          for(let dx=0;dx<a.size[i];dx++)for(let dy=0;dy<a.size[i];dy++)
            stamp(ctx,'T479',x+30*(dx+dy),cy-15+15*(dx-dy));
        }
        stamp(ctx,frame,x,bottom-boundsFor(frame)[3]);
      }
      tag=sig;
      return terrain;
    }
    // Keep the last displayed sprite mask so inspection follows the visible
    // body between tiles without claiming the transparent part of its frame.
    let monsterFrame,heroFrame,hallFrame;
    const people=[];
    function render(ctx,s,indicators){
      monsterFrame=heroFrame=hallFrame=null;people.length=0;
      const cultural=s.festival&&(s.overlay==='culture'||Festivals.arts.includes(s.overlay));
      const industryView=s.overlay==='industry';
      const industrial=o=>s.industry&&industryart&&Object.hasOwn(INDUSTRY.names,o.kind);
      const cleared=s.trade?.cleared;
      const distributionView=s.overlay==='supplies';
      ctx.drawImage(landscape(s.cam,cleared?.length?new Set([...s.industry.felled,...cleared]):industryart&&s.industry?.felled),0,0);
      function paint(id,i,mask){
        if(!a.tiles[i])return;
        const custom=champions&&id==='G1460'&&Champions.hall(s);
        const [x,y]=project(i,s.cam),frame=custom||boundsFor(id);
        const radius=(frame[2]+2)/60;
        const left=x-frame[2]/2,top=y+15*(2*radius-1)-frame[3];
        if(custom&&!mask){
          ctx.drawImage(champions,...frame,left,top,frame[2],frame[3]);
          hallFrame={rect:frame,left,top,image:champions};
          return [left,top];
        }
        stamp(ctx,id,left,top,mask);
        if(id==='G1460'&&!mask){
          hallFrame={rect:HEROART.hall,left,top};
          const [u,v,w,h,ax,ay]=HEROART.fire[Math.floor(tick/4)%HEROART.fire.length];
          ctx.drawImage(heroes,u,v,w,h,left+125-ax,top+145-ay,w,h);
        }
        return [left,top];
      }
      // Repaint native roads touched by construction as bends and junctions.
      // Agora strips are drawn above the underlying road.
      const planned=new Set(s.preview?.objects.filter(o=>o.kind==='road').map(o=>o.origin));
      const repaint=new Set(s.roads);
      if(s.residential)for(const i of nativeRoads){
        const v=s.residential.values[i];if(v<0||v>=16)repaint.add(i);
      }
      for(const i of s.roads)for(const d of sides)if(road(s,i+d))repaint.add(i+d);
      for(const i of repaint)paint(roadFrame(s,i),i);
      if(s.overlay==='appeal'&&s.residential){
        const values=s.residential.values;
        for(let x=-30;x<W+60;x+=30)for(let y=-15;y<H+30;y+=15){
          const i=locate(x,y,s.cam);
          if(i<0||!a.tiles[i]||a.flags[i]&4)continue;
          const [px,py]=project(i,s.cam);
          if(Math.abs(x-px)>10||Math.abs(y-py)>5)continue;
          const v=values[i];
          ctx.fillStyle=v<0?'rgba(181,27,19,.58)':v>=46?'rgba(12,104,75,.76)':v>=25?'rgba(38,155,59,.65)':v>=10?'rgba(143,196,43,.56)':'rgba(172,113,34,.24)';
          ctx.beginPath();ctx.moveTo(px,py-15);ctx.lineTo(px+30,py);ctx.lineTo(px,py+15);ctx.lineTo(px-30,py);ctx.closePath();ctx.fill();
        }
      }
      const tick=s.settlement?.tick||0;
      const buildings={college:332,podium:415,drama:390,theater:440,food:445,fleece:447,oil:449,wine:451,arms:453,horse:455,granary:473,dairy:565,fountain:1055,maintenance:1075,infirmary:1062,watch:1139};
      const activity={college:[333,24,49,38],podium:[416,24,44,40],drama:[391,24,42,66],granary:[474,16,125,130],dairy:[566,21,49,20],fountain:[1056,6,36,41],maintenance:[1076,44,15,-30],infirmary:[1063,12,79,43]};
      function worker(o,position,x,y){
        if(!position||!tick||!walkers||!o.staff)return;
        const k=o.kind==='post'&&o.tradingUntil>tick?'postTrade':o.kind;
        const old=WALKERS.shows[k],seq=old||marketwalk&&MARKETWALK.shows[k];
        if(!seq)return;
        const [u,v,w,h,ax,ay]=seq[Math.floor(tick/(o.kind==='post'?2:4))%seq.length];
        ctx.drawImage(old?walkers:marketwalk,u,v,w,h,position[0]+x-ax,position[1]+y-ay,w,h);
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
        if(o.kind==='watch'&&o.staff&&safety){
          const seq=SAFETYART.shows.watch;
          const [u,v,w,h,ax,ay]=seq[Math.floor(tick/4)%seq.length];
          ctx.drawImage(safety,u,v,w,h,left+54-ax,top+71-ay,w,h);
        }
        if(o.kind==='theater'&&walkers&&o.staff&&o.showUntil>tick){
          const sequence=WALKERS.shows.theatre;
          const [u,v,w,h,ax,ay]=sequence[Math.floor(tick/4)%sequence.length];
          ctx.drawImage(walkers,u,v,w,h,left+150-ax,top+89-ay,w,h);
        }
        if(s.distribution&&vendor(o.kind)){
          if(o.stock){
            const [id,x,y]=MARKETART.stock[o.kind];
            stamp(ctx,id,left+x,top+y);
            worker(o,position,...MARKETART.workers[o.kind]);
          }
          return;
        }
        if(o.kind==='food'&&o.stock)stamp(ctx,'G446',left+2,top+11);
        if(o.kind==='fleece'&&o.stock)stamp(ctx,'G448',left+11,top+17);
        if(o.kind==='wine'&&o.stock)stamp(ctx,'G452',left+6,top+23);
        if(o.kind==='fleece')worker(o,position,51,52);
        if(o.kind==='wine')worker(o,position,39,63);
        if(o.kind==='granary'&&o.stock){
          const bins=[[63,82],[85,75],[105,68],[125,61],[145,54],[69,64],[91,58],[112,51]];
          const count=Math.ceil(o.stock*8/DISTRICT.limit);
          const food=['urchin','fish','meat','cheese','carrots','onions','wheat'];
          let j=0,units=Supplies.units(o,food[j]);
          for(const [n,[x,y]] of bins.slice(0,count).entries()){
            while(j<6&&units<=n*400)units+=Supplies.units(o,food[++j]);
            const id=s.distribution?'G'+(490+j):'G493';
            const [,,w,h]=boundsFor(id);
            stamp(ctx,id,left+x-Math.floor(w/2),top+y+4-h);
          }
        }
      }
      const farmSite=o=>s.farms&&crops&&Object.hasOwn(HUSBANDRY.names,o.kind);
      function husbandry(o,color){
        const {origin,kind}=o;
        if(!a.tiles[origin])return;
        if(kind==='sheep'){
          // Placed sheep are animated in Husbandry.travelers, including
          // grazing and the shepherd's combined shearing pose.
          if(color&&farmwalk){
            paint('T631',origin,color);
            const [x,y]=project(origin,s.cam);
            moving('sheepIdle',a.variation[origin]%8,Math.floor((tick+origin)/6),x,y);
          }
          return;
        }
        const renderAt=(tile,fn)=>color?fn():layer(row(tile),fn);
        const stage=Math.floor((o.growth||0)*25/HUSBANDRY.growth.max);
        const grove=kind==='olive'||kind==='vine';
        const coast=kind==='fishery'||kind==='urchin';
        const variant=grove?(o.fruit>0?5:Math.min(4,Math.floor(stage/5))):coast?Math.max(0,o.orientation||0):0;
        const id='G'+(farmFrames[kind]+variant);
        const base=()=>{
          const [left,top]=paint(id,origin,color);
          if(color||!o.staff)return;
          if(coast){
            const unloading=o.unloadUntil>tick;
            const building=kind==='fishery'&&!o.away&&(o.boat||0)<200;
            const seq=(unloading?CROPART.unload:building?CROPART.build:CROPART.idle)[id];
            const clock=unloading?Math.max(0,seq.length*4+tick-o.unloadUntil):tick+origin;
            const [u,v,w,h,dx,dy]=seq[Math.floor(clock/(unloading?4:building?5:6))%seq.length];
            ctx.drawImage(crops,u,v,w,h,left+dx,top+dy,w,h);
          }else if(CROPART.activity[id]){
            const [first,count,x,y]=CROPART.activity[id];
            stamp(ctx,'G'+(first+Math.floor((tick+origin)/4)%count),left+x,top+y);
          }
        };
        if(color)base();else layer(row(origin)+Math.sqrt(o.cells.length)-1,base);
        // Sow from left to right. Draw the outside corners first, so
        // mature stalks in front can overlap both the house and the row behind.
        if(fields[kind])for(const n of [0,4,1,3,2]){
          const tile=origin+patches[n];
          const growth=Math.min(5,Math.max(0,stage-5*n));
          renderAt(tile,()=>paint('G'+(fields[kind]+growth),tile,color));
        }
      }
      function workshop(o,color){
        const id=INDUSTRYART.frames[o.kind],pos=paint(id,o.origin,color);
        if(!pos||color)return;
        const [left,top]=pos,sequence=INDUSTRYART.activity[id];
        if(o.working&&sequence){
          const [first,count,x,y,delay]=sequence;
          stamp(ctx,'G'+(first+Math.floor((tick+o.origin)/delay)%count),left+x,top+y);
        }
        // Each cart removes one of the block's eight marble slabs.
        if(o.kind==='masonry'&&o.input>0){
          const piece='G'+(618-Math.min(8,Math.ceil(o.input/100)));
          const [,,w,h]=boundsFor(piece);
          stamp(ctx,piece,left+59-w/2,top+boundsFor(id)[3]-4-h);
        }
        if(industryView){
          const badges=Industry.warnings(s,o);
          for(let n=0;n<badges.length;n++)stamp(ctx,'G'+badges[n],left+59+24*n-12*badges.length,top-25);
        }
      }
      function foundation(origin,size){
        for(let y=0;y<size;y++)for(let x=0;x<size;x++){
          const tile=size===1?637:y===0?(x===0?639:x===size-1?641:640):
            y===size-1?(x===0?645:x===size-1?643:644):(x===0?646:x===size-1?642:638);
          paint('T'+tile,origin+x+y*N);
        }
      }
      const show={supplies:['food','fleece','oil','wine','arms','horse','granary','store','pier','post','agora','great'],distribution:[],taxes:['tax','palace'],appeal:['park','flowers','column','palace'],athlete:['gym'],competitor:['gym','stadium'],culture:['college','podium','drama','theater','gym','stadium'],philosopher:['college','podium'],
        actor:['drama','theater'],water:['fountain'],maintenance:['maintenance'],hygiene:['infirmary'],unrest:['watch'],food:['granary','food','dairy','goat','agora']};
      if(s.farms&&crops)show.food.push(...Object.keys(HUSBANDRY.names));
      // Ground, then raised sprites from back to front. The center of a
      // square footprint is size-1 map rows ahead of its rear corner.
      // Compare on the ground plane, before applying crop or height offsets.
      const layers=[];
      const row=i=>X(i)+Y(i);
      function layer(depth,paint){layers.push({depth,paint})}
      function moving(role,dir,pose,x,y,ref){
        if(champions&&s.myth?.champion&&(role.startsWith('hero:')||role.startsWith('minotaur'))){
          const key=role.startsWith('hero:')?role.slice(5):role;
          const rect=Champions.pose(s,key,dir,pose);
          if(rect){
            const left=x-rect[4],top=y-rect[5]+8;
            blend(ctx,rect,left,top,champions);
            if(!key.startsWith('minotaur'))heroFrame={rect,left,top};
            else if(key!=='minotaurDeath')monsterFrame={rect,left,top};
            return;
          }
        }
        if(role.startsWith('hero:')){
          const key=role.slice(5),poses=HEROART[key];
          const rect=poses[pose%poses.length][dir],left=x-rect[4],top=y-rect[5]+8;
          blend(ctx,rect,left,top,heroes);
          if(key!=='minotaurDeath')heroFrame={rect,left,top};
          return;
        }
        if(role.startsWith('minotaur')||role==='bolt'||role==='dust'){
          const cycle=WALKERS[role];
          const rect=cycle[pose%cycle.length][dir];
          const creature=role.startsWith('minotaur');
          const left=x-rect[4],top=y-rect[5]+(creature?8:4);
          blend(ctx,rect,left,top);
          if(creature)monsterFrame={rect,left,top};
          return;
        }
        const extra=safety&&Object.hasOwn(SAFETYART.roles,role);
        const farm=farmwalk&&Object.hasOwn(FARMWALK.roles,role);
        const industrial=industrywalk&&Object.hasOwn(INDUSTRYWALK.roles,role);
        const shipping=seaart&&Object.hasOwn(SEAART.roles,role);
        const vending=marketwalk&&Object.hasOwn(MARKETWALK.roles,role);
        const municipal=homeart&&Object.hasOwn(HOMEART.roles,role);
        const military=warart&&Object.hasOwn(WARART.roles,role);
        const divine=gods?.image&&Object.hasOwn(GODART.roles,role);
        const bank=divine?GODART:military?WARART:municipal?HOMEART:shipping?SEAART:vending?MARKETWALK:industrial?INDUSTRYWALK:extra?SAFETYART:farm?FARMWALK:WALKERS,index=bank.roles[role];
        const key=[index,dir,pose%bank.cycles[index]].join(':');
        const [u,v,w,h,ax,ay]=bank.rects[key];
        const [dx,dy]=bank.contacts[role][dir];
        const left=x-ax-dx,top=y-ay-dy;
        ctx.drawImage(divine?gods.image:military?warart:municipal?homeart:shipping?seaart:vending?marketwalk:industrial?industrywalk:extra?safety:farm?farmwalk:walkers,u,v,w,h,left,top,w,h);
        if(divine||military||extra||role==='maintenance'||s.festival&&Festivals.arts.includes(role)||(municipal||(farm||industrial||shipping||vending||s.distribution)&&ref))people.push({left,top,w,h,ref,role});
      }
      function goat(o,color){
        if(!walkers||!a.tiles[o.origin])return;
        let [x,y]=project(o.origin,s.cam),depth=row(o.origin),dir=a.variation[o.origin]%8;
        let walking=false;
        if(o.graze){
          const elapsed=tick-o.graze.launch;
          const [gx,gy]=project(o.graze.tile,s.cam);
          const t=Math.max(0,Math.min(1,elapsed/30,(140-elapsed)/30));
          walking=t<1;
          const outward=[-N,1,N,-1].indexOf(o.graze.tile-o.origin)*2+1;
          dir=(outward+(elapsed>=110?4:0))%8;
          x+=Math.round((gx-x)*t);y+=Math.round((gy-y)*t);
          depth+=t*(row(o.graze.tile)-depth);
        }
        const pose=Math.floor((tick+o.origin)/(walking?2:6));
        const render=()=>moving(walking?'goat':'goatIdle',dir,pose,x,y);
        if(color){paint('T631',o.origin,color);render()}
        else layer(depth,render);
      }
      function storage(o,color){
        // The office and bays have individual one-tile footprints.
        const warehouse=o.kind==='store',size=warehouse?3:4;
        const bays=warehouse?Supplies.bays(o):o.partner?Trade.bays(o):[];
        let bay=0;
        for(let j=0;j<size*2-1;j++)for(let x=0;x<size;x++){
          const y=j-x;
          if(y<0||y>=size)continue;
          const tile=o.origin+x+y*N;
          const id=j?bays[bay++]||'G934':warehouse?'G467':'G471';
          const render=()=>{
            const pos=paint(id,tile,color);
            if(warehouse&&!color&&!j)worker(o,pos,29,58);
            if(!warehouse&&!color&&!j&&s.distribution)worker(o,pos,31,24);
          };
          if(color)render();else layer(row(tile),render);
        }
      }
      function animated(id,tile,color,active){
        const pos=paint(id,tile,color);
        if(!active||!homeart||color||!pos)return;
        for(const seq of HOMEART.shows[id]||[]){
          const [key,x,y]=seq[Math.floor(tick/4)%seq.length];
          stamp(ctx,key,pos[0]+x,pos[1]+y);
        }
      }
      function draw(o,color,dragging){
        if(!color&&s.overlay==='security'&&!['wharf','tower','wall','gate','palace','road','house'].includes(o.kind))return;
        if(!color&&s.overlay==='immortals'&&o.kind!=='hall'&&!o.sanctuary)return;
        if(!color&&industryView&&!industrial(o)&&!['road','block','rubble'].includes(o.kind)){
          if(market(o)){
            for(const i of o.strip)paint('G'+(457+a.variation[i]%3),i);
            for(const i of slots(o))foundation(i,2);
          }else if(o.kind==='ranch'){foundation(o.origin,3);foundation(o.corral,4)}
          else if(!vendor(o.kind)&&!['goat','sheep','vine','olive'].includes(o.kind)){
            const size=Math.sqrt(o.cells.length);
            if(Number.isInteger(size))foundation(o.origin,size);
            else for(const i of o.cells)foundation(i,1);
          }
          return;
        }
        if(!color&&safety&&(o.burning||o.quarantine>tick)){
          const size=Math.sqrt(o.cells.length);
          const hazard=o.burning,fx=hazard?SAFETYART.fires[o.origin%5]:SAFETYART.stench;
          const phase=Math.floor(tick/3)+o.origin;
          const [x,y]=project(o.origin,s.cam);
          const center=y+15*(size-1);
          if(x>=-180&&x<W+180&&center>=-90&&center<H+200){
            const spread=hazard&&size>=2?[-1,0,1]:[0];
            layer(row(o.origin)+size-.7,()=>{
              for(const d of spread){
                const [u,v,w,h,ax,ay]=fx[(phase+8*(d+1))%fx.length];
                ctx.drawImage(safety,u,v,w,h,Math.round(x+8*d*size-ax),Math.round(center-ay-(hazard?3:12)*size+(d?8:0)),w,h);
              }
            });
          }
        }
        if(o.sanctuary){
          if(!color&&show[s.overlay]&&!['immortals','appeal'].includes(s.overlay)){
            for(const tile of o.cells)foundation(tile,1);
          }else Shrines.paint(s,o,(id,tile,depth)=>{
            if(color)paint(id,tile,color);else layer(depth,()=>paint(id,tile));
          });
          return;
        }
        if(s.war&&['wall','gate','wharf','tower'].includes(o.kind)){
          Military.paint(s,o,color,(id,tile,n)=>{
            const render=()=>{
              const pos=paint(id,tile,color);
              if(o.kind!=='wharf'||!pos||color||!o.staff)return;
              const seq=WARART.shows[o.ship?(o.ship.mode==='repair'?'repair':'work'):'build'][o.orientation];
              const [key,x,y]=seq[Math.floor(tick/4)%seq.length];
              stamp(ctx,key,pos[0]+x,pos[1]+y);
            };
            if(color)render();else layer(row(tile)+n-1,render);
          });
          return;
        }
        if(s.festival&&Object.hasOwn(Festivals.names,o.kind)){
          if(!color&&show[s.overlay]&&s.overlay!=='appeal'){
            for(const tile of o.cells)foundation(tile,1);
            return;
          }
          const put=(id,tile)=>{
            const pos=paint(id,tile,color);
            if(!color&&pos&&o.kind==='pond'){
              const [frame,dx,dy]=FESTART.fish[Math.floor(tick/4)%FESTART.fish.length];
              stamp(ctx,frame,pos[0]+dx,pos[1]+dy);
            }
          };
          const arch=(id,dx,dy)=>{
            const [x,y]=project(o.origin,s.cam);
            stamp(ctx,id,x+dx,y+dy,color);
          };
          const render=()=>Festivals.paint(s,o,color,put,arch);
          if(color)render();
          else if(o.strip){
            for(const tile of [...o.strip,...o.cells]){
              const frame=s.festival.frames.get(tile);
              if(frame)layer(row(tile)-.25,()=>paint(frame,tile));
            }
          }else{
            const n=o.kind==='park'?s.festival.parks.get(o.origin)?.n:Math.sqrt(o.cells.length);
            if(n)layer(row(o.origin)+n-1,render);
          }
          return;
        }
        if((s.myth||s.residential&&o.kind==='park')&&Object.hasOwn(Civic.names,o.kind)){
          if(!color&&(cultural||['taxes','appeal'].includes(s.overlay))&&!show[s.overlay].includes(o.kind)){
            for(const tile of o.cells)foundation(tile,1);
            return;
          }
          const drawSite=()=>Civic.paint(s,o,(n,i)=>animated('G'+n,i,color,s.residential?.office));
          if(color)drawSite();else layer(row(o.origin)+(o.kind==='palace'?7:Math.sqrt(o.cells.length)-1),drawSite);
          return;
        }
        if(o.kind==='rubble'){
          paint('T'+(615+(a.variation[o.origin]&7)),o.origin,color);
          return;
        }
        if(!color&&show[s.overlay]&&!['block','road','house'].includes(o.kind)&&!show[s.overlay].includes(o.kind)){
          if(market(o)){
            for(const i of o.strip)paint('G'+(457+a.variation[i]%3),i);
            for(const i of slots(o))foundation(i,2);
          }else if(!vendor(o.kind)&&!['sheep','goat','olive','vine'].includes(o.kind)){
            if(o.kind==='ranch'){foundation(o.origin,3);foundation(o.corral,4)}
            else if(Number.isInteger(Math.sqrt(o.cells.length)))foundation(o.origin,Math.sqrt(o.cells.length));
            else for(const i of o.cells)foundation(i,1);
          }
          return;
        }
        if(o.kind==='stadium'){
          for(const [j,id] of HOMEART.stadium[Number(o.rotated)].entries()){
            const tile=o.origin+5*j*(o.rotated?1:N);
            const part=()=>animated(id,tile,color,o.staff&&o.showUntil>tick);
            if(color)part();else layer(row(tile)+4,part);
          }
          return;
        }
        if(o.kind==='tax'||o.kind==='gym'){
          const part=()=>{
            const pos=paint(HOMEART[o.kind],o.origin,color);
            if(!color&&o.staff&&pos&&(o.kind!=='tax'||s.residential.office)){
              const [start,n,x,y]=HOMEART.activity[o.kind];
              stamp(ctx,'G'+(start+Math.floor(tick/4)%n),pos[0]+x,pos[1]+y);
            }
          };
          if(color)part();else layer(row(o.origin)+(o.kind==='tax'?1:2),part);
          return;
        }
        if(o.kind==='pier')return Sea.draw(s,o,color,paint,layer,row,(id,x,y)=>stamp(ctx,id,x,y));
        if(o.kind==='ranch'){
          const id=MARKETART.frames[o.kind];
          const render=()=>{
            const pos=paint(id,o.origin,color);
            if(!pos||color)return;
            const [left,top]=pos;
            if(o.staff&&o.stock){
              const [base,n,x,y,delay]=MARKETART.activity[id];
              stamp(ctx,'G'+(base+Math.floor(tick/delay)%n),left+x,top+y);
            }
          };
          const corral=()=>paint(MARKETART.frames.corral,o.corral,color);
          if(o.corral){if(color)corral();else layer(row(o.corral)+3,corral)}
          if(color)render();else layer(row(o.origin)+2,render);
          return;
        }
        if(industrial(o)){
          if(color)workshop(o,color);
          else layer(row(o.origin)+1,()=>workshop(o));
          return;
        }
        if(farmSite(o))return husbandry(o,color);
        // A vacant lot is ground. Queue only the occupied house and
        // other tall structures, keeping the whole animation in its layer.
        if(!color&&(buildings[o.kind]||o.kind==='block'||(o.kind==='house'&&o.residents))){
          layer(row(o.origin)+Math.sqrt(o.cells.length)-1,()=>structure(o));
          return;
        }
        if(o.kind==='post'||o.kind==='store')return storage(o,color);
        if(market(o)){
          for(const i of o.strip||[])paint('G'+(457+a.variation[i]%3),i,color);
          for(const i of slots(o)){
            if(a.tiles[i])paint('G'+(460+a.variation[i]%3),i,color);
          }
        }
        else if(o.kind==='goat')goat(o,color);
        else structure(o,color,dragging);
      }
      function structure(o,color,dragging){
        if(o.kind==='block')paint('G1150',o.origin,color);
        if(o.kind==='road'&&color)paint(roadFrame(s,o.origin,planned),o.origin,color);
        if(o.kind==='house'){
          if(o.elite){
            const id=(o.level?HOMEART.elite[o.residents?o.level:0]:HOMEART.abandoned)[a.variation[o.origin]&1];
            const pos=paint(id,o.origin,color);
            if(!pos||color||!o.residents)return;
            const [dx,dy]=HOMEART.shields[id];
            if(o.arms)stamp(ctx,'G'+(924+Math.min(4,Math.floor(o.arms/2))),pos[0]+dx,pos[1]+dy);
            for(const [x,y] of HOMEART.horses[id].slice(0,o.horse||0))worker({kind:'stable',staff:1},pos,x,y);
          }else if(dragging&&o.ok)for(const i of o.cells)paint('T631',i);
          else paint(o.residents?'G'+(1006+2*((o.level||1)-1)+(a.variation[o.origin]&1)):'G1020',o.origin,color);
        }
        if(buildings[o.kind])facility(o,color);
      }
      if(s.industry&&industryart)Industry.scenery(s,(id,tile)=>{
        const frame=boundsFor(id);
        if(frame)layer(row(tile)+(frame[2]+2)/60-1,()=>paint(id,tile));
      });
      for(const batch of s.orders)for(const o of batch.items)if(o.kind!=='road')draw(o);
      // A column belongs to its lot. Queue it after the structure, before
      // walkers at the same depth and all scenery closer to the camera.
      if(indicators)indicators(layer);
      if(s.settlement&&walkers){
        function add(role,point,frame,ref){
          if(!point)return;
          const {from,to,t,dir}=point;
          const [sx,sy]=project(from,s.cam),[ex,ey]=project(to,s.cam);
          const x=Math.round(sx+t*(ex-sx)),y=Math.round(sy+t*(ey-sy));
          // The Minotaur's flash reaches 132 px above the pivot.
          if(x< -100||x>W+100||y< -60||y>H+132)return;
          // The corral's floor covers all 16 cells. Even the horses at
          // its far edge must be queued after that floor is painted.
          const feet=row(from)+t*(row(to)-row(from));
          const depth=ref?.corral?row(ref.corral)+3+(feet-row(ref.corral))*.1:feet;
          layer(depth+(point.raise||0),()=>moving(role,dir,frame,x,y-(point.lift||0),ref));
        }
        if(s.beast){
          const monster=Chronicle.tracker(s);
          const role=['duel','attack'].includes(monster.action)?'minotaurAttack':monster.action==='cast'?'minotaurCast':'minotaur';
          add(role,monster,monster.frame);
          const {bolt,dust}=s.beast;
          if(bolt){
            const age=tick-bolt.start;
            add('bolt',{from:bolt.from,to:bolt.to,t:age/bolt.duration,dir:bolt.dir},age);
          }
          if(dust)for(const tile of dust.cells){
            const frame=Math.floor((tick-dust.start)/3);
            add('dust',{from:tile,to:tile,t:0,dir:a.variation[tile]%5},frame);
          }
        }
        if(s.myth){
          const h=Hero.tracker(s),body=s.myth.body;
          if(h)add('hero:'+h.action,h,h.frame);
          if(body)add('hero:minotaurDeath',{...body,t:0},Math.min(HEROART.minotaurDeath.length-1,Math.floor((tick-body.start)/2)));
        }
        if(s.war&&(!s.overlay||s.overlay==='security'))Military.travelers(s,add);
        if(s.war&&(!s.overlay||s.overlay==='immortals')&&s.industry.shrines.some(o=>o.walk)){
          if(gods?.image)Favor.travelers(s,add);
          else gods?.load();
        }
        if(s.games?.enabled)Games.travelers(s,add);
        if(s.residential&&!s.overlay)Residential.travelers(s,add);
        const special={taxes:'tax',athlete:'athlete',competitor:'competitor',hygiene:'healer',maintenance:'maintenance',unrest:'watchman'}[s.overlay];
        if(s.safety&&safety&&!cultural&&!industryView&&!distributionView&&!['taxes','appeal','immortals'].includes(s.overlay)){
          const dust=s.safety.dust;
          if(dust)for(const tile of dust.cells)add('dust',{from:tile,to:tile,t:0,dir:a.variation[tile]%5},Math.floor((tick-dust.start)/3));
          for(const actor of s.safety.actors){
            const ill=actor.kind==='plagued';
            if(special&&special!==(ill?'healer':'watchman'))continue;
            const role=ill?'plagued':actor.caught||actor.victim>tick-18?'outlawAttack':'outlaw';
            add(role,Safety.point(s,actor),Math.floor((tick-actor.born)/(ill?4:1)),actor);
          }
        }
        if(s.distribution&&seaart&&(!s.overlay||distributionView))Sea.travelers(s,add);
        if(s.distribution&&marketwalk&&!s.overlay)Distribution.travelers(s,add);
        if(s.industry&&industrywalk&&(!s.overlay||industryView||distributionView))Industry.travelers(s,add);
        if(s.farms&&farmwalk&&(!s.overlay||s.overlay==='food'))Husbandry.travelers(s,add);
        if(!['immortals','appeal'].includes(s.overlay))for(const party of [...Settlement.travelers(s),...Services.travelers(s),...(s.trade?Trade.travelers(s):[])]){
          const {job,frame,trail}=party;
          if(distributionView&&!['buyer','peddler','cart','freight','merchant','donkey'].includes(job?.kind))continue;
          if(industryView&&job?.kind!=='cart'&&job?.kind!=='freight')continue;
          if(s.industry&&job&&Industry.heavy(job))continue;
          if(cultural){
            const role=({teach:'philosopher',rehearse:'actor',train:'competitor'})[job?.kind]||job?.kind;
            if(!Festivals.arts.includes(role)||s.overlay!=='culture'&&s.overlay!==role)continue;
          }else if(special&&job?.kind!==special)continue;
          if(!job){
            if(party.elite)add('eliteImmigrant',party,frame);
            else {add('immigrant',party,frame);add('companion',trail,frame)}
          }else if(job.kind==='train')add('competitor',party,frame,job);
          else if(job.stopUntil>tick)add('watchmanAttack',party,tick,job);
          else if(job.emergency?.burning)add(job.spraying?'firemanSpray':'fireman',party,frame,job);
          else if(job.kind==='buyer'){
            const end=(job.route.length-1)*Settlement.steps;
            if(frame<=end)add(job.owner.kind+'Vendor',party,frame,job);
            for(let i=1;i<=Math.ceil((job.picked||job.cargo)/100);i++){
              const horse=job.product==='horse',age=frame-i*(horse?19:11);
              if(age<=end)add(horse?'horse':'assistant',Settlement.along(job.route,age),frame,job);
            }
          }else if(job.kind==='freight'||job.kind==='cart'){
            const cargo=Supplies.loaded(job);
            const level=job.produce&&cargo?Math.min(2,Math.floor((job.cargo-1)/200)):0;
            add(cargo?(job.product||'cheese')+'Cart':'emptyCart',party,level,job);
            add('cartPusher',trail,frame);
          }else if(job.kind==='herd')add(job.returning?'goatherdLoaded':'goatherd',party,frame);
          else if(job.kind==='teach')add('philosopher',party,frame,job);
          else if(job.kind==='rehearse')add('actor',party,frame,job);
          else add(job.kind,party,frame,job);
        }
      }
      layers.sort((a,b)=>a.depth-b.depth);
      for(const item of layers)item.paint();
      if(s.preview)for(const obj of s.preview.objects){
        // A partly obstructed building shows the ground under each cell.
        // Keep the entire footprint uncommitted even if most cells are clear.
        if(!obj.ok&&obj.cells.length>1&&!farmSite(obj)&&!vendor(obj.kind)&&!['house','agora','great','pier','ranch'].includes(obj.kind)&&!s.preview.removing){
          for(const i of obj.cells){
            const free=ground(i)&&!reserved(s,i)&&!monsterHere(s,i)&&!s.roads.has(i)&&s.money>=s.prices[obj.kind];
            const tile=road(s,i)?roadFrame(s,i):'T'+landscapeId(i);
            const [,,width,height]=ATLAS.rects[tile]||[];
            paint(width===58&&height===30?tile:'T479',i,free?'#00ff00':'#ff0000');
          }
        }else draw(obj,obj.ok?'#00ff00':'#ff0000',s.preview.dragging);
      }
    }
    function hit(frame,x,y){
      if(!frame||x<0||y<0||x>=W||y>=H)return false;
      const {rect,left,top}=frame,[,,w,h]=rect;
      const col=Math.floor(x-left),row=Math.floor(y-top);
      return col>=0&&col<w&&row>=0&&row<h&&masks.get(rect)[4*(row*w+col)+3]>=8;
    }
    render.hitPatrol=(x,y)=>people.slice().reverse().find(p=>x>=p.left&&x<p.left+p.w&&y>=p.top&&y<p.top+p.h);
    render.hitMonster=(x,y)=>hit(monsterFrame,x,y);
    render.hitHero=(x,y)=>hit(heroFrame,x,y);
    render.hitHall=(x,y)=>{
      if(!hallFrame)return false;
      const {left,top,rect:[u,v,w,h]}=hallFrame;
      const col=Math.floor(x-left),row=Math.floor(y-top);
      if(col<0||row<0||col>=w||row>=h)return false;
      if(!masks.has(hallFrame.rect)){
        const pad=newCanvas(w,h).getContext('2d');
        pad.drawImage(hallFrame.image||heroes,u,v,w,h,0,0,w,h);
        masks.set(hallFrame.rect,pad.getImageData(0,0,w,h).data);
      }
      return hit(hallFrame,x,y);
    };
    return render;
  }
  return {market,slots,rebuild,reserved,occupiedByFigure:monsterHere,vendor,create,preview,commit,undo,canUndo,destroy,clear,block,renderer,project,locate,roadFrame,road,ground,cell,W,H,X,Y,N};
})();
