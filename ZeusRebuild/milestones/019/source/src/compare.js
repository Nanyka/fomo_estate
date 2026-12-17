'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const {scenes,builds}=HISTORY;
 const number=n=>n.toLocaleString('en-US');
 const pct=rec=>100*rec.close/rec.pixels;
 const before=build=>builds[builds.indexOf(build)-1];
 const equalRegion=(r,t)=>r&&t&&r.region.join()===t.region.join()&&(r.referenceRegion||r.region).join()===(t.referenceRegion||t.region).join();
 const delta=(r,t)=>{
   const diff=pct(r)-pct(t);
   return (diff>0?'+':'')+diff.toFixed(2)+' pp';
 };
 let state,current=0,mode='pair',nonce=0;
 function set(id,tag){$(id).textContent=tag}
 function link(i,b){return '#compare/'+b.id+'/'+scenes[i].id}
 function jump(i){if(i>=0&&i<scenes.length)location.hash=link(i,state)}
 function rowOf(i){return state.results[scenes[i].id]}
 function controls(){
   let category='';
   for(const stage of [...builds].reverse()){
     const opt=document.createElement('option');
     opt.value=stage.id;opt.textContent='Build '+stage.id;$('build').append(opt);
   }
   $('build').onchange=()=>{location.hash=link(current,builds.find(b=>b.id===$('build').value))};
   scenes.forEach((step,i)=>{
     if(step.kind!==category){
       category=step.kind;
       const group=document.createElement('div');group.className='group';group.textContent=category;$('steps').append(group);
     }
     const b=document.createElement('button');
     b.id='go-'+i;b.onclick=()=>jump(i);b.textContent=step.label;
     const status=document.createElement('span');status.id='status-'+i;b.append(status);
     $('steps').append(b);
   });
   $('prev').onclick=()=>jump(current-1);
   $('next').onclick=()=>jump(current+1);
   document.addEventListener('keydown',e=>{
     if(e.target.matches('input,select')||e.metaKey||e.ctrlKey||e.altKey||$('compare').hidden)return;
     if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();jump(current+(e.key==='ArrowRight'?1:-1))}
   });
   for(const b of $('modes').children)b.onclick=()=>{mode=b.dataset.mode;view()};
   $('wipe').oninput=mix;
 }
 function draw(c,img,region,top=0){
   const [x,y,w,h]=region;
   c.width=w;c.height=h;
   c.getContext('2d').drawImage(img,x,y+top,w,h,0,0,w,h);
 }
 function mix(){
   if(mode==='pair'||!rowOf(current))return;
   const a=$('original'),b=$('candidate'),target=$('mix');
   const split=mode==='split';
   target.width=a.width;target.height=a.height;
   const c=target.getContext('2d');
   c.drawImage(a,0,0);
   if(split){
     const x=Math.round(a.width*Number($('wipe').value)/100);
     c.save();c.beginPath();c.rect(x,0,a.width-x,a.height);c.clip();c.drawImage(b,0,0);c.restore();
     c.fillStyle='#ffefa9';c.fillRect(x-1,0,2,a.height);
     $('grip').style.left=$('wipe').value+'%';
   }else{
     c.globalCompositeOperation='difference';c.drawImage(b,0,0);c.globalCompositeOperation='source-over';
   }
   $('wipe').hidden=$('grip').hidden=!split;
   set('singleTitle',split?'Original on left · Build '+state.id+' on right':'Color difference · Black means unchanged');
 }
 function view(){
   const ready=!!rowOf(current),combined=ready&&mode!=='pair';
   $('frames').classList.toggle('one',!ready||combined);
   $('a').hidden=combined;$('b').hidden=!ready||combined;$('single').hidden=!combined;
   for(const b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
   if(combined)mix();
 }
 function picture(src){
   const image=new Image();image.src=src;return image.decode().then(()=>image);
 }
 async function refresh(){
   const serial=++nonce;
   const here=scenes[current],result=rowOf(current),old=before(state),then=old?.results[here.id];
   $('build').value=state.id;
   $('prev').disabled=current===0;$('next').disabled=current===scenes.length-1;
   set('count',Object.keys(state.results).length+' paired');
   scenes.forEach((entry,k)=>{
     const btn=$('go-'+k),exists=!!rowOf(k);
     btn.setAttribute('aria-current',String(k===current));btn.classList.toggle('ready',exists);
     set('status-'+k,exists?'':'Ref');
   });
   const list=$('steps'),active=$('go-'+current);
   if(list.scrollWidth>list.clientWidth)list.scrollLeft=active.offsetLeft-list.offsetLeft-(list.clientWidth-active.offsetWidth)/2;
   set('position',(current+1)+' of '+scenes.length);set('sceneName',here.label);set('context',here.hint);
   set('error','');
   const raw='reference/'+(here.file||(here.source||here.id)+'.png'),built='milestones/'+state.id+'/'+here.id+'.png';
   $('ref').href=$('ref2').href=raw;$('snapshot').href=built;
   $('open').href=here.hud?'city.html#'+here.id:'play.html#'+(result?here.id:'entry');
   $('open').textContent=here.opening||here.kind==='Campaign'?'Open screen ↗':'Open map ↗';
   $('open').title='Open the latest interactive version';
   $('stats').hidden=$('modes').hidden=!result;$('pending').hidden=!!result;
   if(result){
     set('version','Build '+state.id+' · Browser');
     set('percent',pct(result).toFixed(2)+'%');$('fill').style.width=pct(result)+'%';
     set('gain',equalRegion(result,then)?delta(result,then)+' vs '+old.id:'First measurement');
     set('pixels',number(result.close)+' of '+number(result.pixels)+' pixels');
     set('region',result.region[2]+' × '+result.region[3]+' px · selected region');
     if(here.opening)set('detail',number(result.exact)+' pixels match exactly. The front end is drawn at 800 × 600 and enlarged to the recorded window size.');
     else if(here.id==='rubble')set('detail',number(result.exact)+' pixels match exactly in the rubble inspection panel.');
     else if(here.id==='patrol')set('detail',number(result.exact)+' pixels match exactly in the creature and surrounding meadow. The score covers a single pose.');
     else if(here.kind==='Campaign')set('detail',number(result.exact)+' pixels match exactly in the letter panel. The rest of the city is outside this comparison.');
     else if(here.hud)set('detail',number(result.exact)+' pixels match exactly in the complete city window. This comparison includes the map and '+(here.id==='athens'?'Population panel.':'radar.'));
     else if(here.file)set('detail',result.population+' residents at '+result.time+' s. The recording is aligned to the original 800 × 600 game area. The score compares still images only.');
     else set('detail',number(result.exact)+' pixels match exactly. The crop starts at ('+result.region[0]+', '+(result.region[1]+30)+') in the original frame and ('+result.region[0]+', '+result.region[1]+') in the map render.');
   }
   $('frames').style.visibility='hidden';
   try{
     const [a,b]=await Promise.all([picture(raw),result?picture(built):null]);
     if(serial!==nonce)return;
     let source=a;
     if(here.file&&result){
       source=document.createElement('canvas');source.width=800;source.height=600;
       source.getContext('2d').drawImage(a,0,28,1024,768,0,0,800,600);
     }
     draw($('original'),source,result?(result.referenceRegion||result.region):[0,0,a.width,a.height],result&&!here.hud?30:0);
     if(result)draw($('candidate'),b,result.region);
     view();$('frames').style.visibility='visible';
   }catch(error){if(serial===nonce)set('error','Could not display the scene. Keep the reference and milestones folders beside index.html.')}
 }
 function historyView(){
   const latest=builds.at(-1),earlier=before(latest);
   set('coverage',Object.keys(latest.results).length+' of '+scenes.length+' captured screens have a browser comparison. The rest are available for inspection in their original form.');
   $('buildList').innerHTML=builds.slice().reverse().map(b=>'<article><div class="overline">Build '+b.id+' &nbsp; / &nbsp; '+b.date+'</div><h2>'+b.title+'</h2><p>'+b.notes+'</p><a href="'+link(3,b)+'">Inspect build ↗</a></article>').join('');
   $('tableHead').innerHTML='<tr><th>Checkpoint</th>'+builds.map(b=>'<th>Build '+b.id+'</th>').join('')+'<th>Last change</th></tr>';
   $('tableRows').innerHTML=scenes.map((entry,i)=>{
     const now=latest.results[entry.id],then=earlier?.results[entry.id];
     const cells=builds.map(b=>{
       const r=b.results[entry.id];
       return '<td>'+(r?'<a href="'+link(i,b)+'">'+pct(r).toFixed(2)+'%</a>':'—')+'</td>';
     }).join('');
     return '<tr><td><a href="'+link(i,latest)+'">'+entry.label+'</a></td>'+cells+'<td>'+(equalRegion(now,then)?delta(now,then):'—')+'</td></tr>';
   }).join('');
 }
 function route(){
   const [tab,label,step]=location.hash.slice(1).split('/');
   const progress=tab==='progress';
   $('progress').hidden=!progress;$('compare').hidden=$('buildControl').hidden=progress;
   $('compareTab').setAttribute('aria-current',progress?'false':'page');
   $('progressTab').setAttribute('aria-current',progress?'page':'false');
   set('title',progress?'Build history':'Unlikely Beginnings');
   if(progress){$('open').href='city.html';$('open').textContent='Play Zeus ↗';return}
   state=builds.find(b=>b.id===label)||builds.at(-1);
   current=scenes.findIndex(t=>t.id===step);
   if(current<0)current=scenes.findIndex(t=>t.id==='title');
   $('compareTab').href=link(current,state);
   refresh();
 }
 controls();historyView();window.addEventListener('hashchange',route);route();
})();
