import {advanceRunners,scorePitch,walkRunners,inningAfterThirdOut,gameHasEnded} from './rules.js';
const canvas=document.querySelector('#game');const ctx=canvas.getContext('2d');canvas.width=960;canvas.height=640;ctx.imageSmoothingEnabled=false;
const W=960,H=640;const random=(a,b)=>a+Math.random()*(b-a);const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let game,keys=new Set(),time=0,last=0,sound,muted=false;
const menu=document.querySelector('#menu');
let selectedRuleset='historical';
function reset(){game={phase:'menu',inning:1,half:'top',outs:0,balls:0,strikes:0,score:[0,0],bases:[false,false,false],pitcherEnergy:3,batterEnergy:3,cursor:{x:480,y:330},aim:{x:480,y:330},pitch:null,ball:null,message:'',messageTimer:0,paused:false,ruleset:selectedRuleset,atBats:0,history:[],aiDelay:0,flash:0};}
reset();
function tone(f=360,d=.09,type='square',vol=.035){if(muted)return;try{sound ||= new(window.AudioContext||window.webkitAudioContext)();if(sound.state==='suspended')sound.resume();let o=sound.createOscillator(),g=sound.createGain();o.type=type;o.frequency.setValueAtTime(f,sound.currentTime);g.gain.setValueAtTime(vol,sound.currentTime);g.gain.exponentialRampToValueAtTime(.001,sound.currentTime+d);o.connect(g).connect(sound.destination);o.start();o.stop(sound.currentTime+d);}catch{}}
function announce(s,seconds=1.4){document.querySelector('#status').textContent=s;game.message=s;game.messageTimer=seconds;game.history.unshift(s);game.history=game.history.slice(0,5)}
const isPlayerBatting=()=>game.half==='bottom';
function startAtBat(){game.balls=0;game.strikes=0;game.pitch=null;game.ball=null;game.phase='ready';game.cursor={x:480,y:326};game.aim={x:480,y:328};game.aiDelay=0.65;game.atBats++;}
function begin(){selectedRuleset=document.querySelector('#ruleset').value;reset();menu.hidden=true;document.body.classList.add('playing');document.querySelector('#pause').textContent='Ⅱ';tone(440,.12);game.phase='ready';announce('1963 • PHILADELPHIA vs HOUSTON',2);startAtBat();}
function finishGame(){game.phase='end';game.pitch=null;game.ball=null;document.body.classList.remove('playing');announce(game.score[0]>game.score[1]?'PHILADELPHIA WINS!':'HOUSTON WINS!',999);}
function score(n){game.score[game.half==='top'?1:0]+=n;if(gameHasEnded(game))finishGame();}
function nextBatter(){if(game.phase!=='end')startAtBat();}
function out(msg){
 game.outs++;tone(190,.16);announce(msg);
 if(game.outs>=3){
  if(gameHasEnded({...game,halfComplete:true})){finishGame();return;}
  const next=inningAfterThirdOut(game.inning,game.half);game.inning=next.inning;game.half=next.half;game.outs=0;game.bases=[false,false,false];
  game.pitcherEnergy=Math.min(5,game.pitcherEnergy+1);game.batterEnergy=Math.min(5,game.batterEnergy+1);
  announce('SIDE RETIRED • '+(game.half==='top'?'TOP':'BOTTOM')+' '+game.inning,1.7);
 }
 nextBatter();
}
function pitchOutcome(type){let r=scorePitch(game,type);if(r.walk){let a=walkRunners(game.bases);game.bases=a.bases;score(a.runs);if(game.phase==='end')return;tone(550,.09);announce('BALL FOUR! WALK');nextBatter();return;}if(r.strikeout){out('STRIKE THREE!');return;}game.balls=r.balls;game.strikes=r.strikes;game.phase='ready';game.aiDelay=.8;announce(type==='ball'?'BALL!':type==='foul'?'FOUL BALL!':'STRIKE!',.65);}
function throwPitch(superPitch=false){if(game.phase!=='ready')return;superPitch=superPitch&&game.ruleset==='arcade';const humanPitch=!isPlayerBatting();if(superPitch){if(humanPitch?game.pitcherEnergy<=0:game.batterEnergy<=0)return;if(humanPitch)game.pitcherEnergy--;else game.batterEnergy--;}
 const target=humanPitch?{...game.aim}:{x:random(396,564),y:random(246,412)};if(!humanPitch&&Math.random()<.18)target.x+=Math.random()<.5?-120:120;
 game.pitch={t:0,x:480,y:225,target,super:superPitch,humanPitch,swung:false,aiSwing:false,curve:random(-24,24),speed:superPitch?2.25:1.4+random(-.1,.2)};game.phase='pitch';tone(superPitch?720:240,.1,'sawtooth');
}
function swing(superSwing=false){if(game.phase!=='pitch'||!isPlayerBatting())return;superSwing=superSwing&&game.ruleset==='arcade'&&game.batterEnergy>0;const p=game.pitch;if(p.swung)return;p.swung=true;let dist=Math.hypot(game.cursor.x-p.x,game.cursor.y-p.y);let timing=Math.abs(p.t-.87);let tolerance=superSwing?.32:.23;let hit=dist<(superSwing?92:68)&&timing<tolerance;if(superSwing&&game.batterEnergy>0){game.batterEnergy--;hit=dist<115&&timing<.34;}else if(superSwing&&game.batterEnergy<=0){hit=false;}
 if(hit){hitBall(superSwing?1.35:1,dist,timing);}else{tone(150,.18);announce('SWING AND A MISS!',.7);}
}
function hitBall(power=1,dist=10,timing=.1){game.phase='flight';const quality=clamp(1-(dist/100+timing),0,1);const launch=random(-.35,.95)+quality*.4;let distance=(60+quality*230+random(-40,65))*power;let speed=1.2+quality*.7;game.ball={t:0,distance,launch,speed,angle:random(-1,1),endTime:1.35+distance/350,quality};game.pitch=null;game.flash=.16;tone(480,.22,'triangle',.1);announce(power>1?'THUNDER SWING!':'CRACK OF THE BAT!',.8);}
function resolveBall(){const b=game.ball;if(!b)return;let distance=b.distance,quality=b.quality;game.ball=null;const roll=Math.random();if(distance>300&&b.launch>.1){let a=advanceRunners(game.bases,4);game.bases=a.bases;score(a.runs);if(game.phase==='end')return;tone(720,.3);announce('HOME RUN! +'+a.runs+' RUN'+(a.runs===1?'':'S'),2);nextBatter();return;}
 if(distance<90||roll<.18){out(b.launch>.5?'HIGH FLY CAUGHT!':'GROUND OUT!');return;}
 const bases=distance>235&&roll>.18?3:distance>155&&roll>.23?2:1;let a=advanceRunners(game.bases,bases);game.bases=a.bases;score(a.runs);if(game.phase==='end')return;tone(520,.14);announce(['','BASE HIT!','DOUBLE!','TRIPLE!'][bases]+(a.runs?' +'+a.runs+' RUN':'') ,1.5);nextBatter();}
function aiBatterTick(dt){const p=game.pitch;if(!p||p.aiSwing)return;if(p.t>.8&&p.t<.95){p.aiSwing=true;const location=Math.hypot(p.target.x-480,p.target.y-330);const strike=location<105;const hitChance=(p.super?.25:.62)*(strike?1:.45);if(Math.random()<hitChance){hitBall(p.super?.8:1,random(10,85),random(.05,.22));}else if(Math.random()<.65){p.swung=true;announce('SWING AND A MISS!',.65);}}}
function finishPitch(){const p=game.pitch;if(!p)return;const strike=Math.abs(p.target.x-480)<86&&Math.abs(p.target.y-327)<90;game.pitch=null;pitchOutcome(p.swung||strike?'strike':'ball');}
function control(key){if(key==='KeyP'){if(['menu','end'].includes(game.phase))return;game.paused=!game.paused;document.querySelector('#pause').textContent=game.paused?'▶':'Ⅱ';return;}if(key==='Enter'&&(game.phase==='menu'||game.phase==='end')){begin();return;}if(game.paused)return;if(game.ruleset==='historical'&&key==='KeyX')key='Space';if(game.phase==='ready'&&isPlayerBatting()){if(key==='Space'||key==='KeyX')return;}else if(game.phase==='ready'){if(key==='Space'||key==='KeyX')throwPitch(key==='KeyX');}else if(game.phase==='pitch'&&isPlayerBatting()){if(key==='Space'||key==='KeyX')swing(key==='KeyX');}}
window.addEventListener('keydown',e=>{if(e.target?.tagName==='SELECT'||e.target?.tagName==='INPUT'||e.target?.tagName==='BUTTON')return;if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(!keys.has(e.code))control(e.code);keys.add(e.code)});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();if(!['menu','end'].includes(game.phase)){game.paused=true;document.querySelector('#pause').textContent='▶';}});
document.querySelectorAll('#touch button').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();control(k);keys.add(k);b.setPointerCapture(e.pointerId)});b.addEventListener('pointerup',()=>keys.delete(k));b.addEventListener('pointercancel',()=>keys.delete(k))});canvas.addEventListener('pointerdown',e=>{if(game.phase==='menu'||game.phase==='end'){begin();return}if(game.phase==='ready'||game.phase==='pitch'){if(!isPlayerBatting()||game.phase==='pitch')control('Space')}});
function update(dt){time+=dt;if(game.paused||['menu','end'].includes(game.phase))return;document.querySelector('#touch .action').textContent=isPlayerBatting()?'SWING':'PITCH';document.querySelector('#touch .special').hidden=game.ruleset!=='arcade';game.flash=Math.max(0,game.flash-dt);game.messageTimer=Math.max(0,game.messageTimer-dt);const v=230*dt;const c=isPlayerBatting()?game.cursor:game.aim;if(keys.has('ArrowLeft'))c.x-=v;if(keys.has('ArrowRight'))c.x+=v;if(keys.has('ArrowUp'))c.y-=v;if(keys.has('ArrowDown'))c.y+=v;c.x=clamp(c.x,325,635);c.y=clamp(c.y,209,455);
 if(game.phase==='ready'){if(isPlayerBatting()){game.aiDelay-=dt;if(game.aiDelay<=0)throwPitch(false);return;}/* human Culp pitching waits for input */}
 if(game.phase==='pitch'){let p=game.pitch;p.t+=dt*p.speed;if(p.t<1){let ease=p.t; p.x=480+(p.target.x-480)*ease+Math.sin(ease*Math.PI)*p.curve;p.y=225+(p.target.y-225)*ease;if(!isPlayerBatting())aiBatterTick(dt);}else finishPitch();}
 if(game.phase==='flight'){game.ball.t+=dt;if(game.ball.t>=game.ball.endTime)resolveBall();}}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x|0,y|0,w|0,h|0)}function line(x,y,xx,yy,w,color){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()}
function txt(t,x,y,size=20,color='#fff',align='left',weight='bold'){ctx.fillStyle='#081222';ctx.font=`${weight} ${size}px monospace`;ctx.textAlign=align;ctx.fillText(t,x+2,y+2);ctx.fillStyle=color;ctx.fillText(t,x,y)}
function drawStadium(){rect(0,0,W,H,'#273d6a');rect(0,90,W,265,'#5e95ae');ctx.fillStyle='#f6c786';ctx.beginPath();ctx.arc(765,138,52,0,Math.PI*2);ctx.fill();for(let i=0;i<95;i++){let x=(i*79+13)%960,y=145+((i*37)%85);rect(x,y,3,2,['#fff1c4','#e57a6c','#ffe8a2'][i%3]);}
 rect(0,225,960,85,'#b78f6c');for(let i=0;i<50;i++)rect(i*21,231+(i%3)*10,11,5,'#f0cf9d');rect(0,307,960,25,'#264c4a');rect(0,332,960,308,'#3e8c66');for(let i=0;i<6;i++)rect(0,357+i*55,960,16,i%2?'#39845f':'#448e6b');
 ctx.fillStyle='#bd8359';ctx.beginPath();ctx.moveTo(480,294);ctx.lineTo(860,575);ctx.lineTo(480,670);ctx.lineTo(100,575);ctx.closePath();ctx.fill();ctx.fillStyle='#6bb579';ctx.beginPath();ctx.moveTo(480,344);ctx.lineTo(750,562);ctx.lineTo(480,625);ctx.lineTo(215,562);ctx.closePath();ctx.fill();line(480,345,100,608,3,'#ece4c2');line(480,345,860,608,3,'#ece4c2');
 for(const [x,y] of [[480,351],[350,471],[610,471],[480,556]]){rect(x-7,y-6,14,12,'#f9ead0');}
 rect(459,400,42,12,'#c98e60');
 // 1960s-style pitcher and batter silhouettes
 ctx.fillStyle='#f2e6c2';ctx.beginPath();ctx.arc(480,284,12,0,Math.PI*2);ctx.fill();rect(468,295,24,39,'#f6eee0');rect(469,299,22,9,'#c93e37');rect(466,334,10,20,'#eee8d1');rect(485,334,10,20,'#eee8d1');rect(469,272,24,6,'#c73e37');
 ctx.fillStyle='#f0c79b';ctx.beginPath();ctx.arc(610,402,16,0,Math.PI*2);ctx.fill();rect(590,418,41,70,'#f6e2c5');rect(592,428,37,13,'#a32d35');rect(590,488,16,48,'#e5e7da');rect(613,488,16,48,'#e5e7da');line(587,425,559,386,11,'#a76c43');
 rect(410,236,140,204,'#ffffff10');ctx.strokeStyle='#f5dfaf99';ctx.lineWidth=2;ctx.strokeRect(401,245,158,184);
}
function drawHud(){rect(0,0,W,86,'#122842');rect(0,81,W,5,'#dfb45b');txt('PENNANT SUMMER',25,33,26,'#e9c984');txt('PHI',286,33,25,'#e8e4cc');txt(String(game.score[0]),347,33,30,'#ffe298');txt('HOU',413,33,25,'#e8e4cc');txt(String(game.score[1]),475,33,30,'#ffe298');txt((game.half==='top'?'▲':'▼')+' '+game.inning,566,33,24,'#fff');txt('OUTS '+game.outs,681,33,21,'#fff');txt('B '+game.balls+'  S '+game.strikes,810,33,20,'#aee7da');
 txt('PHILADELPHIA PHILLIES • RAY CULP 1963',22,67,16,'#9bbacc');txt(game.ruleset.toUpperCase()+' • 3 INNINGS',705,67,15,'#9bbacc');}
function drawBases(){const xx=817,yy=140;const coords=[[xx,yy+55],[xx+47,yy],[xx-47,yy]];coords.forEach(([x,y],i)=>{ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);rect(-12,-12,24,24,game.bases[i]?'#f4b940':'#eee7ce');ctx.restore();});txt('ON BASE',815,216,15,'#d5e4de','center');}
function drawPitch(){if(game.pitch){const p=game.pitch;ctx.fillStyle=p.super?'#ffb82c':'#fcf6e1';ctx.beginPath();ctx.arc(p.x,p.y,7+p.t*6,0,Math.PI*2);ctx.fill();if(p.super){ctx.strokeStyle='#f04f39';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(p.x-6,p.y-17);ctx.lineTo(p.x-11,p.y-34);ctx.stroke();}}
 if(game.phase==='ready'||(game.phase==='pitch'&&isPlayerBatting())){let c=isPlayerBatting()?game.cursor:game.aim;ctx.strokeStyle=isPlayerBatting()?'#ffe8af':'#94ffcd';ctx.lineWidth=3;ctx.strokeRect(c.x-18,c.y-18,36,36);line(c.x-25,c.y,c.x+25,c.y,1,ctx.strokeStyle);line(c.x,c.y-25,c.x,c.y+25,1,ctx.strokeStyle);}}
function drawFlight(){const b=game.ball;if(!b)return;let t=clamp(b.t/b.endTime,0,1),x=480+t*b.angle*240,y=392-t*460*Math.max(.1,b.launch+.5)*Math.sin(t*Math.PI)+t*170;ctx.strokeStyle='#fff6a3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(480,398);ctx.quadraticCurveTo(x,40,x,y);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,Math.max(3,9*(1-t)),0,Math.PI*2);ctx.fill();txt(Math.round(b.distance*t)+' FT',480,147,28,'#ffe79b','center');}
function drawOverlay(){rect(0,561,W,79,'#122842e9');rect(0,561,W,3,'#ddb363');if(game.phase==='menu')return;
 if(game.phase==='end'){rect(150,190,660,270,'#102b48f5');txt(game.score[0]>game.score[1]?'PHILLIES WIN!':'HOUSTON WINS!',480,283,41,'#ffdf84','center');txt('FINAL '+game.score[0]+' – '+game.score[1],480,343,30,'#fff','center');txt('PRESS ENTER OR TAP TO REPLAY',480,411,21,'#b5e7de','center');return;}
 const mode=isPlayerBatting()?'AT BAT — PHILADELPHIA':'ON THE MOUND — RAY CULP';txt(mode,30,591,20,'#f7d99b');txt('ARROWS AIM • SPACE '+(isPlayerBatting()?'SWING':'PITCH')+(game.ruleset==='arcade'?' • X SPECIAL':''),30,620,17,'#eee5c8');if(game.ruleset==='arcade')txt('SUPER '+(isPlayerBatting()?game.batterEnergy:game.pitcherEnergy),825,595,21,'#f5c357','center');
 if(game.messageTimer>0)txt(game.message,480,119,24,'#fff0af','center');if(game.paused){rect(250,232,460,180,'#142b49ee');txt('PAUSED',480,310,45,'#fff0af','center');txt('PRESS P TO RESUME',480,363,22,'#e6e3d5','center');}
}
function draw(){drawStadium();drawPitch();drawFlight();drawHud();drawBases();drawOverlay();if(game.flash>0)rect(0,86,W,460,'#ffffff23');}
function frame(now){let dt=Math.min((now-last)/1000||0,.04);last=now;update(dt);draw();requestAnimationFrame(frame);}requestAnimationFrame(frame);

// DOM controls remain usable on mobile and inside an itch iframe.
document.querySelector('#play').addEventListener('click',begin);
document.querySelector('#pause').addEventListener('click',()=>control('KeyP'));
document.querySelector('#home').addEventListener('click',()=>{keys.clear();reset();menu.hidden=false;document.body.classList.remove('playing');});
document.querySelector('#mute').addEventListener('click',()=>{muted=!muted;document.querySelector('#mute').textContent=muted?'SOUND OFF':'SOUND ON';document.querySelector('#mute').setAttribute('aria-pressed',String(muted));if(muted)sound?.suspend();else sound?.resume();});
