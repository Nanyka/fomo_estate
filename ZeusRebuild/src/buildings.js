'use strict';
(()=>{
 const {rows,levels,atlas}=BUILDINGS;
 const $=id=>document.getElementById(id);
 const put=(id,t)=>{$(id).textContent=t};
 function element(tag,text,cls){
   const el=document.createElement(tag);
   if(text!==undefined)el.textContent=text;
   if(cls)el.className=cls;
   return el;
 }
 function option(id,label,value){
   const opt=element('option',label);
   opt.value=value;
   $(id).append(opt);
 }
 const titles={15:'Hygiene & safety',16:'Husbandry & roads',17:'Industry',18:'Goods & distribution',
   19:'Housing & taxation',20:'Culture & civic spaces',21:'Military & mythology'};
 const statuses=['All','Playable','Partial','Icon only','Missing','Reference'];
 const focus=[76,124,31,40,41,69,36,37,54,70];
 const ordered=[...focus.map(i=>rows[i]),...rows.filter(r=>!focus.includes(r.id))];
 const type=s=>s.toLowerCase().replaceAll(' ','-');
 const gateType=v=>v===true?'yes':v===false?'no':'live';
 const permission={yes:'Enabled',no:'Locked',live:'Conditional'};
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
 const lookup=rows.map(r=>norm([r.name,r.label,r.model,r.alias,r.category,r.tool||''].join(' ')));
 let current,filter='All';
 const fromHash=()=>/^#\d{1,3}$/.test(location.hash)?rows[Number(location.hash.slice(1))]:undefined;
 function sprite(r,big){
   const [x,y,w,h]=atlas.rects[r.image];
   const image=element('span',undefined,'sprite');
   const scale=big?Math.min(1,202/w,140/h):Math.min(1,50/w,42/h);
   Object.assign(image.style,{width:Math.round(w*scale)+'px',maxWidth:'100%',aspectRatio:w+'/'+h,
     backgroundSize:(100*atlas.width/w)+'% '+(100*atlas.height/h)+'%',
     backgroundPosition:(100*x/(atlas.width-w))+'% '+(100*y/(atlas.height-h))+'%'});
   image.setAttribute('aria-hidden','true');
   return image;
 }
 function stats(){
   if(!current)return;
   const level=Number($('difficulty').value),r=current;
   const [cost,appeal,step,change,range,staff,fire,damage]=r.stats[level];
   $('numbers').replaceChildren();
   for(const [name,value] of [['Layout or base',r.size],['Drachmas',cost],['Staff',staff],['Appeal',appeal>0?'+'+appeal:appeal]]){
     const pair=element('div');
     pair.append(element('dt',name),element('dd',value));
     $('numbers').append(pair);
   }
   const h=r.housing?.[level];
   const extra=h?'Capacity '+h[17]+' · Appeal thresholds '+h[0]+' / '+h[1]+' · Culture or science '+h[2]+' · Disease increment '+h[20]:
     'Fire increment '+fire+' · Damage increment '+damage+' · Appeal range '+range+(step?' · Step '+change+' every '+step+(step===1?' tile':' tiles'):'');
   put('extra',h||r.kind==='Construction'?extra:'Raw model values for a '+r.kind.toLowerCase()+' record.');
 }
 function mark(id,value){
   const tone=gateType(value);
   $(id).className='badge '+tone;
   put(id,permission[tone]);
 }
 function detail(r){
   put('eyebrow',r.edition+'  /  '+r.category+'  /  '+String(r.id).padStart(3,'0'));
   put('name',r.name);
   put('state',r.status);
   $('state').className='badge '+type(r.status);
   put('phase',r.phase?'Review '+String(r.phase).padStart(3,'0')+' · '+titles[r.phase]:
      r.kind==='Construction'?'Expansion':r.kind);
   put('coverage',r.note);
   put('availability',r.opening?'Opening menu in this build · '+r.opening:'');
   $('availability').hidden=!r.opening;
   $('try').hidden=!r.tool;
   $('try').href=r.tool?'city.html#sandbox/'+r.tool:'city.html#sandbox';
   $('illustration').replaceChildren(sprite(r,true));
   put('caption',r.image.startsWith('G')?'Base sprite · '+r.image:'Category icon · '+r.image);
   stats();
   $('permissions').hidden=!r.gate;
   if(r.gate){
     mark('opening',r.gate.first);mark('next',r.gate.second);
     put('condition',r.gate.note||'Placement and live city conditions still apply.');
   }
   $('function').hidden=!r.needs;
   put('needs',r.needs||'');put('effect',r.effect||'');
   $('links').replaceChildren();
   for(const id of r.links||[]){
     const target=rows[id];
     const a=element('a',target.name+' ↗');a.href='#'+id;
     a.title=target.kind==='Construction'?target.status:target.kind;
     $('links').append(a);
   }
   put('origin','Zeus_Text.eng group 28 · '+r.label+' · '+r.model+' · Model slot '+r.id+
      (r.printed!==r.id?' (printed as '+r.printed+' in all five difficulty files).':'.')+
      ' Base side '+r.base+' from the supplied executable. Prices and staffing use the selected original difficulty table.');
   put('evidence',[r.source,r.gate&&'Athens · '+r.gate.source].filter(Boolean).join(' · '));
   put('checks',r.tool?'Rebuild checks in tests/sandbox.cjs and '+r.tests.map(t=>'tests/'+t+'.cjs').join(', ')+'.':
     'No standalone sandbox tool for this record.');
 }
 function select(r,reveal=false){
   current=r;
   $('entry').hidden=!r;$('empty').hidden=!!r;
   const list=$('results');
   for(const el of list.children){
     const active=r&&el.dataset.slot===String(r.id);
     el.setAttribute('aria-current',String(!!active));
     if(active&&reveal){
       const box=list.getBoundingClientRect(),item=el.getBoundingClientRect();
       if(item.top<box.top||item.bottom>box.bottom)list.scrollTop+=item.top-box.top;
     }
   }
   if(!r)return;
   if(location.hash!=='#'+r.id){
     try{window.history.replaceState(null,'','#'+r.id)}
     catch{location.hash='#'+r.id}
   }
   detail(r);
 }
 function item(r){
   const row=element('button',undefined,'item');
   row.type='button';row.dataset.slot=String(r.id);
   const img=element('span'),txt=element('span',r.name,'labeltext');
   img.append(sprite(r,false));
   txt.append(element('small',r.category+' · '+String(r.id).padStart(3,'0')));
   row.append(img,txt,element('span',r.status,'badge '+type(r.status)));
   row.onclick=()=>select(r);
   return row;
 }
 function inScope(r){
   const scope=$('scope').value;
   return scope==='all'||(r.kind==='Construction'&&(scope==='choices'||r.edition===scope));
 }
 function matches(r){
   const cat=$('category').value,query=norm($('search').value);
   const [ep,state]=$('episode').value.split('-');
   return inScope(r)&&(cat==='any'||cat===r.category)&&
     (ep==='any'||r.gate&&gateType(r.gate[ep])===state)&&
     (!query||lookup[r.id].includes(query)||(/^\d+$/.test(query)&&Number(query)===r.id));
 }
 const accept=r=>filter==='All'||r.status===filter;
 function render(preferred=current){
   const available=ordered.filter(matches);
   const shown=available.filter(accept);
   $('statuses').replaceChildren();
   for(const label of statuses){
     if(label==='Reference'&&$('scope').value!=='all')continue;
     const count=label==='All'?available.length:available.filter(r=>r.status===label).length;
     const b=element('button',label);
     b.append(element('strong',String(count)));b.type='button';
     b.setAttribute('aria-pressed',String(label===filter));
     b.onclick=()=>{filter=label;render();$('statuses').children[statuses.indexOf(label)].focus()};
     $('statuses').append(b);
   }
   put('count',shown.length+(shown.length===1?' result':' results'));
   $('results').replaceChildren(...shown.map(item));
   $('results').scrollTop=0;
   select(shown.includes(preferred)?preferred:shown[0],true);
 }
 function categories(){
   const cats=[...new Set(ordered.filter(inScope).map(r=>r.category))].sort();
   $('category').replaceChildren();
   option('category','All categories','any');
   for(const cat of cats)option('category',cat,cat);
   $('category').value='any';
   $('episode').disabled=$('scope').value==='Poseidon';
   $('episode').value='any';
 }
 function reset(r){
   $('scope').value=r.kind==='Construction'?r.edition:'all';
   $('search').value='';filter='All';categories();render(r);
 }
 levels.forEach((name,i)=>option('difficulty',name,String(i)));
 $('difficulty').value='1';
 $('difficulty').onchange=stats;
 $('reset').onclick=()=>reset(rows[76]);
 $('scope').onchange=()=>{filter='All';categories();render()};
 $('episode').onchange=$('category').onchange=$('search').oninput=()=>render();
 window.addEventListener('hashchange',()=>{
   const r=fromHash();
   if(r&&matches(r)&&accept(r))select(r,true);
   else reset(r||rows[76]);
 });
 reset(fromHash()||rows[76]);
})();
