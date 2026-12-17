// Recover decorative grass placement at the Minotaur's home from the
// unobstructed site capture. Only IDs from the original terrain atlas
// survive this step. No pixels, collision, elevation or road data change.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {loadImage,createCanvas}=require('@napi-rs/canvas');
const root=path.join(__dirname,'..');
function data(name){
 const file=path.join(root,'data',name+'.js');
 return vm.runInNewContext(fs.readFileSync(file,'utf8')+';'+name.toUpperCase());
}
async function run(folder){
 const sheet=data('atlas'),map=vm.runInNewContext(fs.readFileSync(path.join(root,'data/terrain.js'),'utf8')+';ATHENS');
 async function pixels(src){
   const image=await loadImage(src);
   const c=createCanvas(image.width,image.height).getContext('2d');
   c.drawImage(image,0,0);
   return c;
 }
 const site=await pixels(path.join(folder,'111-minotaur-site.png')),atlas=await pixels(sheet.src);
 const read=(ctx,x,y)=>Buffer.from(ctx.getImageData(x+13,y+9,32,12).data).toString('base64');
 const grass=id=>id>=306&&id<=363||id>=476&&id<=533;
 const names=new Map();
 for(const [key,[x,y,w,h]] of Object.entries(sheet.rects)){
   if(w!==58||h!==30||key[0]!=='T'||!grass(+key.slice(1)))continue;
   const signature=read(atlas,x,y);
   names.set(signature,names.has(signature)?null:+key.slice(1));
 }
 const meadow={};
 for(let i=0;i<map.tiles.length;i++){
   if(!grass(map.tiles[i])||map.size[i]!==1||map.flags[i]!==0)continue;
   const x=i%228,y=Math.floor(i/228);
   const left=30*(x-y+131-80),top=30+15*(x+y-120-2*map.heights[i]);
   if(left<0||left+58>838||top<30||top+30>765)continue;
   const sprite=names.get(read(site,left,top));
   if(!sprite)continue;
   const v=map.variation[i]%8;
   if(sprite!==(v%2?476+v:306+v))meadow[i]=sprite;
 }
 if(meadow[92*228+57]!==352)throw Error('Different meadow capture');
 fs.writeFileSync(path.join(root,'data/meadow.js'),'const MEADOW='+JSON.stringify(meadow)+';\n');
 console.log('Meadow grass tiles',Object.keys(meadow).length);
}
run(process.argv[2]).catch(e=>{console.error(e.message.slice(0,200));process.exitCode=1});
