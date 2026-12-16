const {load,createCanvas,loadImage,root}=require('../tests/canvas.cjs');
const fs=require('node:fs'),path=require('node:path');
const output=process.argv[2]||'scratch';
const folder=path.resolve(root,output);
if(fs.existsSync(path.join(folder,'files.json')))throw Error('Choose a new directory. This build is already archived.');
fs.mkdirSync(folder,{recursive:true});
async function run(){
 const {draw,drawCity,drawOpening,CityView,scene,CHECKPOINTS,Settlement}=await load();
 const records=[];
 for(const test of CHECKPOINTS.filter(t=>t.camera||t.opening)){
   const state=test.opening?null:scene(test.id);
   const ui=CityView.state(test.id,state);
   if(test.id==='athens')ui.paused=true;
   const offset=test.hud?0:30;
   const img=test.opening?await drawOpening(test.id):test.hud?drawCity(state,ui):draw(state);
   const raw=await loadImage(path.join(root,'reference',(test.source||test.id)+(test.run?'.jpg':'.png')));
   let original=raw;
   if(test.run){
     if(raw.width!==1024||raw.height!==796)throw Error('Unexpected game window '+test.id);
     original=createCanvas(800,600);
     original.getContext('2d').drawImage(raw,0,28,1024,768,0,0,800,600);
   }
   const [x,y,w,h]=test.region;
   const [ox,oy,ow,oh]=test.referenceRegion||test.region;
   if(x<0||y<0||ox<0||oy<0||w!==ow||h!==oh||x+w>img.width||y+h>img.height||ox+w>original.width||oy+h+offset>original.height)
     throw Error('Comparison region outside image for '+test.id);
   const old=createCanvas(w,h),ctx=old.getContext('2d');
   ctx.drawImage(original,-ox,-oy-offset);
   const native=ctx.getImageData(0,0,w,h).data;
   const made=img.getContext('2d').getImageData(x,y,w,h).data;
   let close=0,exact=0,delta=0;
   for(let i=0;i<made.length;i+=4){
     const d=Math.abs(made[i]-native[i])+Math.abs(made[i+1]-native[i+1])+Math.abs(made[i+2]-native[i+2]);
     delta+=d;
     if(!d)exact++;
     if(d<=30)close++;
   }
   const record={id:test.id,region:test.region,close,exact,pixels:w*h,avg:+(delta/(3*w*h)).toFixed(3),money:state?.money??null,price:state?.preview?.total||0};
   if(test.run){
     record.referenceRegion=test.referenceRegion;
     record.population=Settlement.status(state).population;
     record.time=state.settlement.tick/Settlement.rate;
   }
   if(test.hud)record.hud=true;
   records.push(record);
   console.log(test.id,(100*close/(w*h)).toFixed(2)+'%',record.avg,state?.money??'',record.price);
   fs.writeFileSync(path.join(folder,test.id+'.png'),img.toBuffer('image/png'));
 }
 fs.writeFileSync(path.join(folder,'scores.json'),JSON.stringify(records,null,2)+'\n');
}
run().catch(e=>{console.error(e.message,e.stack?.slice(-500));process.exitCode=1});
