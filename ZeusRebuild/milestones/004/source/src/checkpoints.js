'use strict';
// Coordinates are in the parent map. Scenes are built with the same commands as the workbench.
const CHECKPOINTS = [
  {id:'title',label:'Main menu',kind:'Front end',hint:'Game selection and leader registration.'},
  {id:'campaign',label:'Adventure list',kind:'Front end',hint:'Athens through the Ages selected in the campaign list.'},
  {id:'briefing',label:'Episode briefing',kind:'Front end',hint:'Unlikely Beginnings, the first Athens episode.'},
  {id:'entry',label:'Opening terrain',kind:'Athens',camera:ATHENS.camera,region:[0,60,838,678],hint:'The initial camera, terrain, elevation and road, below the pause banner.'},
  {id:'ghost',label:'Housing preview',kind:'Housing',camera:[106,284],region:[560,374,270,182],hint:'Hover beside the road. The green stakes show a valid two-by-two site.'},
  {id:'drag',label:'Drag ten plots',kind:'Housing',camera:[106,284],region:[154,360,684,378],hint:'Ten lots are in the preview. The treasury stays unchanged until release.'},
  {id:'row',label:'Release to build',kind:'Housing',camera:[106,284],region:[154,360,684,378],hint:'The first row costs 150 Dr. The red site is already occupied.'},
  {id:'rows',label:'Two rows',kind:'Housing',camera:[106,284],region:[154,360,684,378],hint:'Twenty vacant lots line the road. The second row costs another 150 Dr.'},
  {id:'arrivals',label:'First arrivals',kind:'Population',camera:[110.5,291],region:[411,293,386,185],referenceRegion:[126,248,386,185],run:true},
  {id:'huts',label:'Occupied huts',kind:'Population',camera:[110.5,291],region:[569,294,258,150],referenceRegion:[284,249,258,150],run:true},
  {id:'trade',label:'Market district',kind:'Distribution',camera:[130,278],region:[160,220,640,240],hint:'A Food Vendor occupies the middle space. The Trading Post has fifteen empty bays. Nearby foundations are absent from this isolated test.'},
  {id:'orders',label:'Trade orders',kind:'Distribution',hint:'The original Trading Post order panel with fleece available.'}
];
function scene(id,live=false){
  const step=CHECKPOINTS.find(v=>v.id===id);
  if(!step?.camera)throw Error('No current implementation for '+id);
  const city=Athens.create(step.camera);
  const plan=(tool,x,y,end=y,drag=false)=>Athens.preview(city,tool,Athens.cell(x,y),Athens.cell(x,end),drag);
  if(step.run){
    const first=ARRIVAL.plots[0],last=ARRIVAL.plots.at(-1);
    Athens.commit(city,plan('house',first[0],first[1],last[1],true));
    // Run01.sav begins on the 10th day of February, tick 7.
    Settlement.create(city,10*50+7);
    if(!live||id==='huts')Settlement.advance(city,ARRIVAL.times[id]);
  }
  if(id==='ghost')city.preview=plan('house',155,159);
  if(id==='drag')city.preview=plan('house',155,155,174,true);
  if(id==='row'||id==='rows'){
    Athens.commit(city,plan('house',155,155,174,true));
    if(id==='row')city.preview=plan('house',155,173);
    else Athens.commit(city,plan('house',158,156,175,true));
  }
  if(id==='trade'){
    Athens.commit(city,plan('agora',155,145));
    Athens.commit(city,plan('food',155,147));
    Athens.commit(city,plan('post',159,139));
  }
  return city;
}
