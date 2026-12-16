'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {page,wait}=require('./page.cjs');
const {load,loadImage,createCanvas}=require('./canvas.cjs');
async function run(){
 const {Opening:O,STORY,LEVELS,PRICES,Athens:A,drawOpening,scene}=await load();
 assert.equal(STORY.adventures.length,10);
 assert.equal(STORY.episode.goals.map(g=>g.target).join(','),'12,12,500');
 assert.equal(STORY.episode.events.map(e=>e.month).join(','),'3,6');
 assert.equal(STORY.episode.treasury,15000);
 assert.equal(STORY.names.length,84);
 assert.equal(JSON.stringify(LEVELS[1]),JSON.stringify(PRICES));
 for(const [i,level] of LEVELS.entries()){
   const city=scene('athens');city.prices=level;
   assert.equal(A.preview(city,'house',A.cell(155,155)).total,[10,15,20,25,30][i]);
   assert.equal(A.preview(city,'road',A.cell(155,155)).total,[2,2,3,4,5][i]);
   assert.equal(A.preview(city,'college',A.cell(154,134)).total,[30,50,65,75,100][i]);
 }
 const old=createCanvas(1024,768).getContext('2d');
 for(const id of O.screens){
   old.drawImage(await loadImage('reference/'+id+'.png'),0,0);
   const pixels=old.getImageData(0,0,1024,768).data;
   const now=(await drawOpening(id)).getContext('2d').getImageData(0,0,1024,768).data;
   let close=0;
   for(let j=0;j<now.length;j+=4){
     const diff=Math.abs(now[j]-pixels[j])+Math.abs(now[j+1]-pixels[j+1])+Math.abs(now[j+2]-pixels[j+2]);
     if(diff<=30)close++;
   }
   assert(close/786432>.985,id+' exceeds expected visual difference');
 }
 const {nodes:n,window:w,location,document:d,ctx,sounds}=page('city.html','');
 const can=n.city;
 await wait(()=>can.onpointerdown||n.reason.textContent,'game menu');
 assert(!n.reason.textContent,n.reason.textContent);
 const label=()=>can['aria-label'];
 const key=key=>d.onkeydown({key,preventDefault(){}});
 const pos=(x,y)=>({clientX:10+x*.5,clientY:25+y*.5,pointerId:1,button:0});
 function tap(x,y){can.onpointerdown(pos(x,y));can.onpointerup(pos(x,y))}
 const pick=(x,y)=>tap(x*1.28,y*1.28);
 assert.match(label(),/Play Zeus/);
 pick(578,102);assert.match(label(),/not in the Athens build/);key('Escape');
 pick(219,103);assert.match(label(),/Enter a leader name/);
 key('Enter');assert.match(label(),/Type a name/);key('Enter');
 pick(385,319);assert(STORY.names.some(name=>label().endsWith(name)));
 key('Delete');
 d.paste({clipboardData:{getData:()=> '  Klé  '},preventDefault(){}});
 assert.match(label(),/Kle$/);key('o');key('s');
 key('Backspace');key('n');assert.match(label(),/Kleon$/);
 pick(553,318);assert.match(label(),/Kleon. Adventures/);
 pick(590,260);assert.match(label(),/Zeus and Europa/);
 for(let i=0;i<10;i++){
   pick(128,162+16*i);assert(label().includes(STORY.adventures[i].title));
 }
 pick(315,442);assert.match(label(),/Select Athens/);
 key('Escape');key('3');assert.match(label(),/Athens through the Ages/);
 pick(315,445);assert.match(label(),/Unlikely Beginnings/);assert.match(label(),/Beginner/);
 const voice=sounds.find(a=>a.src.endsWith('.mp3'));
 assert(voice.playing);assert(sounds.every(a=>fs.statSync(a.src).size>500));
 key('m');assert(!voice.playing);key('m');assert(voice.playing);
 for(let i=0;i<6;i++)key('ArrowUp');assert.match(label(),/Olympian/);
 for(let i=0;i<6;i++)key('ArrowDown');assert.match(label(),/Beginner/);
 pick(197,491);assert.match(label(),/Mortal/);
 pick(656,492);assert(!voice.playing);assert.match(label(),/Kleon, Mortal, Athens, Feb 800 BC, 0 people, 15000/);
 key('p');assert.match(label(),/Paused/);
 can.onpointerdown(pos(600,150));can.onpointermove(pos(360,120));can.onpointerup(pos(360,120));
 key('h');can.onpointerdown(pos(779,435));can.onpointermove(pos(209,720));can.onpointerup(pos(209,720));
 assert.match(label(),/14850 drachmas.*Room for 80 more people/);
 tap(866,579);assert.match(label(),/Episode Goals.*500 people in Homestead/);
 tap(180,487);assert.match(label(),/500 people in Homestead/);
 w.advance(1200);key('Enter');assert.match(label(),/Kleon, Mortal, Athens.*14850 drachmas.*Room for 80 more people.*Paused/);
 key('p');w.advance(0);w.advance(57000);assert.doesNotMatch(label(),/blossoms/);
 w.advance(1500);assert.match(label(),/Thermopylai blossoms.*Apr.*800.*Kleon/);
 const letter=label();w.advance(3000);assert.equal(label(),letter);
 tap(810,737);w.advance(40000);assert.match(label(),/Knossos.*Jun.*one month/i);
 const warning=label();key('Escape');tap(896,488);assert.equal(label(),warning);
 key('Escape');w.advance(20000);assert.match(label(),/Bribe 525/);
 tap(420,742);assert.match(label(),/Marathon blossoms.*Jul.*800.*Kleon/);
 key('Escape');assert.match(label(),/Invaders paid off/);
 key('Escape');tap(997,488);tap(566,439);assert.equal(label(),letter);
 key('Escape');tap(14,12);tap(77,193);assert.equal(location.hash,'#title');w.hashchange();
 assert.match(label(),/Play Zeus/);
 // A second adventure starts with a new leader, fresh treasury and no queued letters.
 key('Enter');for(const c of 'Demo')key(c);key('Enter');key('Enter');key('3');key('Enter');key('Enter');
 assert.match(label(),/Demo, Beginner, Athens, Feb 800 BC, 0 people, 15000/);
 assert.equal(vm.runInContext('STORY.episode.events.length',ctx),2);
 console.log('PASS five opening screens, all ten descriptions, five price tables, registration, audio controls, briefing, housing, calendar and archived letters');
}
run().catch(e=>{console.error(e.message,e.stack?.slice(-650));process.exitCode=1});
