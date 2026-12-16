const {load,createCanvas,loadImage,root}=require('../tests/canvas.cjs');
const fs=require('node:fs'),path=require('node:path');
const output=process.argv[2]||'scratch';
const folder=path.resolve(root,output);
if(fs.existsSync(path.join(folder,'files.json')))throw Error('Choose a new directory. This build is already archived.');
fs.mkdirSync(folder,{recursive:true});
async function run(){
 const {draw,scene,CHECKPOINTS}=await load();
 const records=[];
 for(const test of CHECKPOINTS.filter(t=>t.camera)){
   const state=scene(test.id);
   const img=draw(state),original=await loadImage(path.join(root,'reference',test.id+'.png'));
   const [x,y,w,h]=test.region;
   if(x<0||y<0||x+w>img.width||y+h>img.height||x+w>original.width||y+h+30>original.height)
     throw Error('Comparison region outside image for '+test.id);
   const old=createCanvas(w,h),ctx=old.getContext('2d');
   ctx.drawImage(original,-x,-y-30);
   const native=ctx.getImageData(0,0,w,h).data;
   const made=img.getContext('2d').getImageData(x,y,w,h).data;
   let close=0,exact=0,delta=0;
   for(let i=0;i<made.length;i+=4){
     const d=Math.abs(made[i]-native[i])+Math.abs(made[i+1]-native[i+1])+Math.abs(made[i+2]-native[i+2]);
     delta+=d;
     if(!d)exact++;
     if(d<=30)close++;
   }
   const record={id:test.id,region:test.region,close,exact,pixels:w*h,avg:+(delta/(3*w*h)).toFixed(3),money:state.money,price:state.preview?.total||0};
   records.push(record);
   console.log(test.id,(100*close/(w*h)).toFixed(2)+'%',record.avg,state.money,record.price);
   fs.writeFileSync(path.join(folder,test.id+'.png'),img.toBuffer('image/png'));
 }
 fs.writeFileSync(path.join(folder,'scores.json'),JSON.stringify(records,null,2)+'\n');
}
run().catch(e=>{console.error(e.message,e.stack?.slice(-500));process.exitCode=1});
