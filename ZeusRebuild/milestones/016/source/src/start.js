'use strict';
// Controls for the original front end. Views share one canvas with the city,
// so opening the briefing during play does not discard the current town.
const StartGame=(()=>{
 function bind(canvas,ctx,draw,enter,backToCity){
   const O=Opening, U=STORY.ui;
   let s=null,then=0,lastBlink=0,muted=false;
   const sound=(file,volume)=>{
     if(typeof Audio==='undefined')return null;
     const clip=new Audio('data/audio/'+file);clip.volume=volume;return clip;
   };
   const click=sound('button.wav',.5),voice=sound('athens.mp3',.82),victory=sound('victory.mp3',.82);
   function play(clip,rewind=true){
     if(!clip||muted)return;
     if(rewind)clip.currentTime=0;
     const pending=clip.play();
     if(pending)pending.catch(()=>{});
   }
   const effects=new Map();
   function effect(file){
     if(muted)return;
     if(!effects.has(file))effects.set(file,sound(file,.45));
     play(effects.get(file));
   }
   function silence(){voice?.pause();victory?.pause();for(const clip of effects.values())clip?.pause()}
   function paint(){
     draw(ctx,s);
     canvas.style.cursor=s.hover==='name'?'text':s.hover?'pointer':'default';
     canvas.setAttribute('aria-label',O.banner(s));
   }
   function updateUrl(screen){
     // file: origins differ by browser. Navigation never requires storage.
     try{window.history?.replaceState(null,'','#'+screen)}catch{}
   }
   function goto(screen){
     silence();then=0;lastBlink=0;
     s={...O.state(screen),leader:s.leader,level:s.level,selected:s.selected};
     if(screen==='briefing')play(voice);
     updateUrl(screen);paint();
   }
   function open(screen,current){
     silence();s=null;
     if(!O.screens.includes(screen))return false;
     s=O.state(screen);then=0;lastBlink=0;
     if(current){
       s.inCity=true;s.leader=current.leader||'Kleon';s.level=current.level??1;
     }else if(screen==='leader')s.leader='';
     paint();return true;
   }
   function typeName(text){
     const letters=text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9 .'-]/g,'');
     if(Lettering.width(letters,'largeWhite')<=278&&letters.length<=30)s.leader=letters;
     s.caret=true;paint();
   }
   function paste(e){
     if(s?.screen!=='leader'||s.dialog||!e.clipboardData)return;
     e.preventDefault();
     typeName(s.leader+e.clipboardData.getData('text/plain').trim());
   }
   function quitBriefing(){
     silence();s=null;backToCity();
   }
   const notice=(heading,line)=>{s.dialog=[heading,line];paint()};
   function back(){
     if(s.dialog){s.dialog=null;paint();return}
     if(s.inCity){quitBriefing();return}
     const prior={leader:'title',menu:'leader',campaign:'menu',briefing:'campaign'};
     if(prior[s.screen])goto(prior[s.screen]);
   }
   function choose(index){
     s.selected=Math.max(0,Math.min(index,STORY.adventures.length-1));paint();
   }
   function difficulty(step){
     if(s.inCity)return notice(U.level,'Choose difficulty before entering Athens.');
     s.level=Math.max(0,Math.min(LEVELS.length-1,s.level+step));paint();
   }
   function activate(k){
     if(!k)return;
     if(s.dialog){s.dialog=null;paint();return}
     s.pressed=null;
     if(k!=='name')play(click);
     if(k==='zeus'){s.leader='';goto('leader')}
     else if(k==='name'){s.caret=true;paint()}
     else if(k==='choose'){
       const names=STORY.names.filter(n=>n!==s.leader);
       typeName(names[Math.floor(Math.random()*names.length)]);
     }else if(k==='continue'){
       if(!s.leader.trim())return notice(U.leader,'Type a name or click Choose name.');
       s.leader=s.leader.trim();goto('menu');
     }else if(k==='adventures'){s.selected=0;goto('campaign')}
     else if(k==='roster'||k==='cancel')back();
     else if(k.startsWith('row'))choose(Number(k.slice(3)));
     else if(k==='up'||k==='down')choose(s.selected+(k==='down'?1:-1));
     else if(k==='begin'){
       if(s.selected!==STORY.athens)
         return notice(STORY.adventures[s.selected].title,'Select Athens through the Ages to play.');
       goto('briefing');
     }else if(k==='harder'||k==='easier')difficulty(k==='harder'?1:-1);
     else if(k==='city'){
       if(s.inCity)return quitBriefing();
       const {leader,level}=s;silence();s=null;updateUrl('athens');enter(leader,level);
     }else if(k==='quit')location.href='index.html#compare/latest/title';
     else if(k==='website')notice(U.website,'This offline version has no website link.');
     else notice(U[k]||'Zeus','This option is not in the Athens build.');
   }
   function point(e){
     const r=canvas.getBoundingClientRect();
     return O.hit(s,(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*600/r.height);
   }
   function pointer(e,phase){
     if(e.button===2)return;
     const key=point(e);
     if(phase==='move'&&s.hover===key)return;
     s.focus=null;s.hover=key;
     if(phase==='down'){
       canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
       s.pressed=key;s.pointerId=e.pointerId;
     }else if(phase==='up'&&e.pointerId===s.pointerId){
       const pressed=s.pressed;s.pressed=null;s.pointerId=null;
       if(key&&pressed===key){activate(key);return}
     }
     paint();
   }
   function keydown(e){
     if(e.ctrlKey||e.altKey||e.metaKey)return;
     const k=e.key,screen=s.screen;
     if(k==='Escape'){e.preventDefault();back();return}
     if(s.dialog){if(k==='Enter'||k===' '){e.preventDefault();back()}return}
     if(screen==='leader'&&k!=='Tab'&&k!=='Enter'){
       if(k==='Backspace'||k==='Delete'||k.length===1){
         e.preventDefault();typeName(k==='Backspace'?s.leader.slice(0,-1):k==='Delete'?'':s.leader+k);
       }
       return;
     }
     if(k.toLowerCase()==='m'){
       e.preventDefault();toggleSound();return;
     }
     const order=Object.keys(FrontPanels.buttons[screen]);
     if(k==='Tab'){
       e.preventDefault();s.hover=null;
       const i=order.indexOf(s.focus);
       s.focus=order[(i<0?(e.shiftKey?order.length-1:0):i+(e.shiftKey?-1:1)+order.length)%order.length];paint();return;
     }
     let action;
     if(k==='Enter'||k===' ')action=s.focus||({title:'zeus',leader:'continue',menu:'adventures',campaign:'begin',briefing:'city'})[screen];
     else if(screen==='campaign'){
       if(k==='ArrowDown'||k==='ArrowUp')action=k==='ArrowDown'?'down':'up';
       else if(/^[0-9]$/.test(k))action='row'+((Number(k)+9)%10);
     }else if(screen==='briefing'){
       if(k==='ArrowUp'||k==='ArrowRight')action='harder';
       if(k==='ArrowDown'||k==='ArrowLeft')action='easier';
     }
     if(action){e.preventDefault();if(!e.repeat||action==='up'||action==='down')activate(action)}
   }
   function toggleSound(){
     muted=!muted;if(muted)silence();else if(s?.screen==='briefing'&&!s.inCity)play(voice,false);
     return muted;
   }
   function update(now){
     let changed=false;
     if(!s||s.dialog)return;
     if(s.screen==='leader'&&now-lastBlink>=550){s.caret=!s.caret;lastBlink=now;changed=true}
     if(['title','campaign','menu'].includes(s.screen)&&now-then>=175){
       if(then){s.frame=(s.frame+1)%12;changed=true}
       then=now;
     }
     if(changed)paint();
   }
   function leave(){s.hover=null;s.pressed=null;s.pointerId=null;paint()}
   function visibility(){
     if(!s||s.screen!=='briefing'||s.inCity||!voice)return;
     if(document.hidden)silence();else if(voice.currentTime>0&&!voice.ended)play(voice,false);
   }
   return {get active(){return !!s},victory:()=>play(victory),effect,silence,open,pointer,keydown,paste,leave,back,update,toggleSound,visibility};
 }
 return {bind};
})();
