/* Inside the buildings: getting in, walking around, the camera and the light. What each place looks like is in inside.js. */
const layer=document.createElement('canvas');layer.width=300;layer.height=240
const lx=layer.getContext('2d'),floors={};let ox=0,oy=0,plots=save.plots,spots=[],solids=[],hosts=[],stuff=[],battle=null,eye=null
const beds0=[[62,142],[150,142],[238,142]]
/* Who is in: the four workshops have someone waiting while their spark is loose. Leon is only ever in one place. */
function hostHere(id){const h=inside[id].host;if(!h)return[];if(id===9&&!(storm()&&!save.lights.includes(1)))return[];if(id===7&&storm()&&!save.lights.includes(1))return[];if(id===0&&storm())return[];const v=villagers[h[0]];return[{...v,x:h[1],y:h[2],dir:h[1]>150?-1:1,walk:false,up:false}]}
function furnish(id){stuff=inside[id].things();spots=id===0?beds0.map(([x,y],j)=>({x,y,label:'Plot '+(j+1),hi:20,hw:28})):stuff.filter(o=>o.label);hosts=hostHere(id);solids=[...stuff.filter(o=>o.hw).map(o=>[o.x-o.hw-5,o.y-o.d,o.x+o.hw+5,o.y+4]),...hosts.map(h=>[h.x-9,h.y-5,h.x+9,h.y+4])];eye=null}
const roomFree=(x,y)=>{if(room===1)return((x-150)/76)**2+((y-157)/32)**2<1;const r=inside[room];return x>r.l+9&&x<r.r-9&&y>r.top(x)+9&&(y<212||y<222&&Math.abs(x-150)<17)&&!solids.some(([a,b,c,d])=>x>a&&x<c&&y>b&&y<d)}
/* Find a way round the furniture */
function walkIn(x,y,then){const r=inside[room],S=6,cols=Math.ceil((r.r-r.l)/S)+1,rows=28,at=k=>[r.l+k%cols*S,56+Math.floor(k/cols)*S],id=(a,b)=>clamp(round((b-56)/S),0,rows-1)*cols+clamp(round((a-r.l)/S),0,cols-1),from=id(player.x,player.y),prev=new Map([[from,-1]]),q=[from];let best=from,score=1e9
 for(let i=0;i<q.length;i++){const k=q[i],[a,b]=at(k),d=Math.hypot(a-x,b-y);if(d<score&&roomFree(a,b)){score=d;best=k}for(const [n,u] of [[1,1],[-1,-1],[cols,0],[-cols,0]]){const j=k+n;if(j<0||j>=cols*rows||prev.has(j)||u&&Math.floor(j/cols)!==Math.floor(k/cols)||!roomFree(...at(j)))continue;prev.set(j,k);q.push(j)}}
 const route=[];let dir=0;for(let k=best;k!==from&&k>=0;k=prev.get(k)){if(k-prev.get(k)!==dir)route.push(at(k));dir=k-prev.get(k)}route.reverse();if(score<9&&roomFree(x,y))route.push([x,y]);goal={route,then}}
function roomView(){if(trial){scale=Math.min(innerWidth/300,innerHeight/(innerHeight<560?250:286));W=world.width=round(innerWidth/scale);H=world.height=round(innerHeight/scale);ox=round((W-300)/2);oy=round((H-240)/2)+(innerHeight<560?6:4);return}
 scale=Math.min(innerHeight/(innerHeight<560?244:280),Math.max(innerWidth/440,Math.min(innerWidth/206,2.6)));W=world.width=dark.width=round(innerWidth/scale);H=world.height=dark.height=round(innerHeight/scale);eye=null;stepRoomCam(1)}
/* The camera only moves when the room is bigger than the screen */
function stepRoomCam(dt){const r=inside[room],y0=(room===0?40:r.top(150)-r.h)-12,y1=228,cx=r.r-r.l+16<=W?(r.l+r.r)/2:clamp(player.x,r.l-8+W/2,r.r+8-W/2),cy=y1-y0<=H?(y0+y1)/2:clamp(player.y-24,y0+H/2,y1-H/2),k=eye&&!calmMotion?1-Math.exp(-dt*7):1;eye??=[cx,cy];eye[0]=lerp(eye[0],cx,k);eye[1]=lerp(eye[1],cy,k);ox=round(W/2-eye[0]);oy=round(H/2-eye[1])+(H<300?4:0)}
function roomIn(id){room=id;goal=null;foes=[];balls=[];drops=[];bits=[];pops=[];plots=save.plots;furnish(id);Object.assign(player,{x:150,y:id===1?182:198,vx:0,vy:0,swing:0,dash:0,inv:0,ang:-Math.PI/2});facing='up';resize();if(id===1)startArena();refresh();if(id>=8&&!save.lights.includes(id-8)&&save.act===1)approachTalk(id-8)}
function enter(id){if(id===3&&!save.victory){say([['Arshad','Locked. There is a sentinel seal pressed into the door.'],['Arshad','Ash trains with a sentinel at the Arena.']]);sfx.no();return}
 save.at=[places[id].x,places[id].y+10];sfx.ok();wipe(()=>roomIn(id))}
function leave(){const p=places[room];if(!p||fade.on)return;if(talk.on){talk.done=null;endTalk()}wipe(()=>{room=-1;foes=[];balls=[];bits=[];battle=null;if(player.hp<player.max&&save.act!==1)heal(9);Object.assign(player,{x:p.x,y:p.y+11,vx:0,vy:0,ang:Math.PI/2});facing='down';resize();cam.fx=cam.fy=null;refresh();music()})}
/* The part of a room that never changes is painted once. The picture starts at (-150,-110). */
function shell(id){return floors[id]??=(()=>{const c=document.createElement('canvas'),old=g,s=seed,r=inside[id];c.width=600;c.height=460;g=c.getContext('2d');g.translate(150,110);seed=id*31+7;cutaway(r)
 if(id>0){r.y0=Math.floor(Math.min(r.top(150),r.top(r.l)));for(let x=r.l-9;x<r.r+9;x++)box(x,r.top(clamp(x,r.l,r.r))-r.h-6,1,232-(r.top(clamp(x,r.l,r.r))-r.h),'#2a1c2c');for(let x=r.l-11;x<r.r+11;x++){const y=r.top(clamp(x,r.l,r.r))-r.h-8;box(x,y,1,3,'#120c18');box(x,226,1,3,'#120c18')}for(const x of [r.l-11,r.r+9])box(x,r.top(r.l)-r.h-8,2,237-(r.top(r.l)-r.h),'#120c18')
  g.save();g.beginPath();g.rect(r.l,r.y0,r.r-r.l,216-r.y0);g.clip();floorsOf[r.floor](r,...(r.floorArgs||[]));g.restore()
  for(let x=r.l;x<r.r;x++){const y=Math.floor(r.top(x));wallsOf[r.wall](x,y-r.h,y,r.h);box(x,y-r.h,1,4,'#2a1a22');box(x,y-r.h+1,1,1,'#a5673f');box(x,y-4,1,4,'#2a1a22');box(x,y-3,1,1,'#7a4c33');box(x,y,1,4,'#0d08144d');box(x,y+4,1,4,'#0d081426')}
  for(const x of [r.l-7,r.r]){const y=Math.floor(r.top(r.l))-r.h;frame(x,y-3,7,220-y,'#5b3329');box(x+1,y,1,214-y,'#9a5c3a')}
  frame(r.l-7,213,137-r.l+1,11,'#5b3329');box(r.l-6,214,135-r.l+1,1,'#9a5c3a');frame(169,213,r.r-169+7,11,'#5b3329');box(170,214,r.r-169+5,1,'#9a5c3a');box(131,213,38,13,'#1a1016');for(let k=0;k<3;k++)frame(131,212+k*4,38,5,['#db8541','#b86a35','#8a4c2b'][k]);rugAt(133,199,34,11,'#5a4a6a')}
 r.back();g=old;seed=s;return c})()}
/* Trials still play on a small stage of their own */
function stage(draw,back='#181325'){const s=cam.shake;g=ctx;box(0,0,W,H,back);if(back==='#181325')for(let k=0;k<90;k++){let u=(k*79)%W,v=(k*41+Math.sin(T/1240+k)*3)%H;box(u,v,1,1,'#ffcb742c')}g=lx;g.save();g.clearRect(0,0,300,240);g.imageSmoothingEnabled=false;draw();g.restore();g=ctx;g.imageSmoothingEnabled=false;g.drawImage(layer,ox+round((Math.random()-.5)*s),oy+round((Math.random()-.5)*s));if(flash>0){g.globalAlpha=Math.min(.7,flash);box(0,0,W,H,'#fff');g.globalAlpha=1}}
function stepRoom(dt){cam.shake=Math.max(0,cam.shake-dt*18);stepPlayer(dt,roomFree);if(room===1)stepFoes(dt,roomFree);stepRoomCam(dt);for(const h of hosts)if(dist(h.x,h.y)<60&&Math.abs(player.x-h.x)>6)h.dir=Math.sign(player.x-h.x)
 if(room!==1&&player.y>214&&Math.abs(player.x-150)<20&&player.vy>10&&!locked())leave()}
function paintRoom(t){const r=inside[room],s=cam.shake;g=ctx;g.imageSmoothingEnabled=false;box(0,0,W,H,r.open||'#0d0914');g.save();g.translate(ox+round((Math.random()-.5)*s),oy+round((Math.random()-.5)*s));g.drawImage(shell(room),-150,-110);r.live(t);if(room===0)plotsDraw(t)
 const A=[[player.y,()=>drawPlayer(t)]];for(const o of stuff)A.push([o.y,()=>{const veil=player.y<o.y-1&&player.y>o.y-(o.hi||32)-4&&Math.abs(player.x-o.x)<o.hw+7;if(veil)g.globalAlpha=.42;o.draw(o,t);g.globalAlpha=1}]);for(const h of hosts)A.push([h.y,()=>neighbor(h,t)]);for(const f of foes)A.push([f.y,()=>f.boss?drawBoss(f,t):drawFoe(f,t)])
 if(room===1&&battle)A.push([90,rings]);A.sort((a,b)=>a[0]-b[0]);for(const a of A)a[1]();for(const b of balls)drawBall(b)
 roomLight(r,t);if(room>=8&&storm()&&!save.lights.includes(room-8)){const p=spots[2];warm(p.x,p.y-p.hi-8,46,glowC[room-8],.55);spark0(p.x,p.y-p.hi-8+Math.sin(t/300)*3,room-8,t,1.5)}
 bitsDraw();for(const h of hosts)drawMark(h,t);g.restore();if(flash>0||bolt>.8){g.globalAlpha=Math.min(.7,Math.max(flash,(bolt-.8)*(calmMotion?.3:1.2)));box(0,0,W,H,'#fff');g.globalAlpha=1}}
/* Lamps, fires and windows push the dark back. How dark it is depends on the hour and the storm. */
function roomLight(r,t){const S=storm(),N=!S&&night(),deep=clamp((S?.46:N?.38:save.act===0?.1:.03)+(r.dim||0)-bolt*.3,0,.8);if(!S&&!N&&r.shaft){g.globalCompositeOperation='lighter';for(const x of [60,220]){g.globalAlpha=.07;g.fillStyle='#ffe7a8';g.beginPath();g.moveTo(x-18,r.top(150)-r.h+16);g.lineTo(x+18,r.top(150)-r.h+16);g.lineTo(x+72,212);g.lineTo(x+4,212);g.fill()}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 const L=[...(r.glow||[]).map(([x,y,k],i)=>[x,y,k+Math.sin(t/170+i*2)*1.5])];if(save.act>0)L.push([player.x,player.y-8,50+eco.levels[4]*6]);for(const h of hosts)L.push([h.x,h.y-8,26]);for(const b of balls)L.push([b.x,b.y,22]);if(deep>.04){dk.globalCompositeOperation='source-over';dk.clearRect(0,0,W,H);dk.globalAlpha=deep;dk.fillStyle=N||r.dim?'#120e38':'#100e30';dk.fillRect(0,0,W,H);dk.globalAlpha=1;dk.globalCompositeOperation='destination-out';dk.imageSmoothingEnabled=false;for(const [x,y,k] of L){const c=halo0(k);dk.drawImage(c,round(x+ox-c.width/2),round(y+oy-c.height/2))}g.drawImage(dark,-ox,-oy)}
 for(const [x,y,k] of r.glow||[])warm(x,y,k*.95,'#ff9a3d',S||N?.2:.1+(r.dim||0)*.3)}

/* ---------- garden: one button, the right tool is picked for you ---------- */
const plotStage=j=>{const s=plots[j]||0;return s>4?Date.now()>=s?3:4:s}
function plotsDraw(t){for(const [j,{x,y}] of spots.entries()){const s=plotStage(j),on=dist(x,y+8)<34;frame(x-29,y-18,58,31,s?'#995231':'#6da934',on?'#ffe27a':wood);for(let l=0;l<4;l++)box(x-27,y-15+l*7,54,4,s>2?'#61312b':s?'#c5854d':'#87cd40')
 for(const a of [-16,0,16]){if(s===2)oval(x+a,y-5,2,1,crops[eco.plants[j]].color);if(s>2){const k=s===3?1:clamp(1-(plots[j]-Date.now())/crops[eco.plants[j]].ms,.15,1);if(s===3)itemIcon(g,eco.plants[j],x+a,y-5,.75);const h=round(8*k);box(x+a-1,y-10-h,3,h,'#337733');if(k>.5){box(x+a-5,y-19,4,5,'#56ab36');box(x+a+2,y-20,4,6,'#91df42')}}}}}
const plotVerb=j=>['Till the soil','Plant '+crops[eco.crop].name.toLowerCase(),'Water','Harvest','Growing'][plotStage(j)]
function farm(j){const s=plotStage(j),i=s===1?eco.crop:eco.plants[j],crop=crops[i],p=spots[j];if(s===4){toast('Growing. '+Math.ceil((plots[j]-Date.now())/1000)+' seconds left.');return}
 if(s===0){plots[j]=1;let more=eco.levels[1];for(let k=0;k<3&&more;k++)if(!plots[k]){plots[k]=1;more--}spit(p.x,p.y,12,['#995231','#6da934'],60)}
 if(s===1){if(!eco.seeds[i]){const o=eco.seeds.findIndex(n=>n>0);if(o<0){toast('No seeds left. The market sells more.');return}eco.crop=o;return farm(j)}eco.seeds[i]--;eco.plants[j]=i;plots[j]=2}
 if(s===2){plots[j]=Date.now()+crop.ms*[1,.7,.5][eco.levels[2]];spit(p.x,p.y-6,16,'#8fe3ff',60)}
 if(s===3){const n=1+eco.levels[3];save.crops+=n;eco.stock[i]+=n;plots[j]=0;pop(p.x,p.y-24,'+'+n+' '+crop.name);spit(p.x,p.y-6,14,crop.color,80);if(save.jobs[2]===1)toast('Maya will be glad of that.')}
 player.swing=.2;player.len=.2;player.id++;beep(310+s*130);persist()}

/* ---------- the sentinel ---------- */
function startArena(){battle={rings:[],over:false,mad:false};foes=[{boss:true,kind:'s',x:150,y:142,z:0,r:18,hp:14,full:14,state:'wait',t:1.4,n:0,vx:0,vy:0,mark:0}];Snd.play('trial');hint('Dodge when its eyes turn red. Strike when it is tired.')}
function stepBoss(f,dt){if(battle.over||locked())return;f.t-=dt;const d=dist(f.x,f.y)||1,ux=(player.x-f.x)/d,uy=(player.y-f.y)/d,mad=f.hp<=7
 if(mad&&!battle.mad){battle.mad=true;foe('b',95,150);foe('b',205,150);toast('It calls for help.')}
 if(f.state==='wait'){f.x+=ux*26*dt;f.y+=uy*20*dt;if(f.t<=0){f.state=f.n++%2?'aim':'wind';f.t=mad?.48:.66;Snd.tone('sawtooth',90,.5,.16,180)}}
 else if(f.state==='wind'){if(f.t<=0){f.state='jump';f.t=.46;f.to=[player.x,player.y];f.from=[f.x,f.y]}}
 else if(f.state==='jump'){const k=1-clamp(f.t/.46,0,1);f.x=lerp(f.from[0],f.to[0],k);f.y=lerp(f.from[1],f.to[1],k);f.z=Math.sin(k*Math.PI)*46;if(f.t<=0){f.z=0;f.state='tired';f.t=mad?1.25:1.6;battle.rings.push({x:f.x,y:f.y,r:14,hit:false});shake(9);sfx.thunder();spit(f.x,f.y,22,['#e3b98a','#ac6a4c'],120,30);if(d<26)hurt(f)}}
 else if(f.state==='aim'){f.dir=[ux,uy];if(f.t<=0){f.state='rush';f.t=.75;sfx.dash()}}
 else if(f.state==='rush'){f.x+=f.dir[0]*265*dt;f.y+=f.dir[1]*190*dt;if(d<24)hurt(f);if(((f.x-150)/72)**2+((f.y-157)/30)**2>1||f.t<=0){f.x=lerp(f.x,150,.06);f.y=lerp(f.y,157,.06);f.state='tired';f.t=mad?1.2:1.5;shake(7);sfx.hit();spit(f.x,f.y-14,14,'#e3b98a',90)}}
 else if(f.state==='tired'&&f.t<=0){f.state='wait';f.t=mad?.55:.9}
 for(const r of battle.rings){r.r+=dt*92;if(!r.hit&&Math.abs(Math.hypot(player.x-r.x,(player.y-r.y)*1.7)-r.r)<8){if(hurt(r))r.hit=true}}battle.rings=battle.rings.filter(r=>r.r<78)}
function bossHit(f,n){if(battle.over)return;const tired=f.state==='tired';f.hp-=tired?n:Math.min(n,1)*.5;f.flash=T+110;hitStop=.05;shake(3);sfx.hit();spit(f.x,f.y-22,10,tired?['#ffd34a','#fff3b8']:['#987ac8'],100);if(!tired)pop(f.x,f.y-52,'Guarded','#c9a7ff')
 if(f.hp<=0){battle.over=true;f.dead=true;foes=foes.filter(o=>o===f);hitStop=.25;flash=.7;sfx.spark();spit(f.x,f.y-20,60,['#ffd34a','#987ac8','#fff3b8'],170,40);heal(9);const first=!save.victory;save.victory=true;persist();music();later(.5,()=>say(first?[['Arshad','You were guarding something. This seal.'],['Arshad','It fits the vault deep in Wildwood.']]:[['Arshad','Good fight. Same time tomorrow?']]))}}
function rings(){for(const r of battle.rings){g.strokeStyle='#ffe0a0';g.lineWidth=3;g.globalAlpha=clamp(1.3-r.r/78,0,1);g.beginPath();g.ellipse(r.x,r.y,r.r,r.r/1.7,0,0,7);g.stroke();g.globalAlpha=1}}
function drawBoss(f,t){const x=round(f.x+(f.state==='wind'||f.state==='aim'?Math.sin(t/18)*2:0)),y=round(f.y-f.z),lit=f.flash>T,red=['wind','aim','rush','jump'].includes(f.state),A=lit?'#fff':'#987ac8',B=lit?'#fff':'#59356f',C=lit?'#fff':'#765aa7',b=f.state==='tired'?round(Math.sin(t/200)*2)+3:round(Math.sin(t/170)*2)
 oval(f.x,f.y+2,22-f.z/6,5,'#4a242e88');frame(x-16,y-30+b,33,30-b,B);frame(x-20,y-46+b,41,30,A);frame(x-15,y-37+b,31,15,'#302038');for(const a of [-1,1]){frame(x+a*20-6,y-24+b*1.5,13,21,C);box(x+a*8-3,y-32+b,6,f.state==='tired'?2:5,red?'#ff4e47':'#8ffff7');frame(x+a*12-5,y-3,11,8,'#634983')}box(x-4,y-13+b/2,9,8,'#ffd85b')
 if(f.state==='tired')for(let k=0;k<3;k++){const u=t/260+k*2.1;box(x+Math.cos(u)*17,y-52+Math.sin(u)*4,3,3,'#ffe27a')}
 frame(100,24,101,9,ink);box(102,26,97,5,'#4a2438');box(102,26,97*Math.max(0,f.hp)/f.full,5,'#ff5a4d');g.font='9px Pixel';g.textAlign='center';g.fillStyle=cream;g.fillText('SENTINEL',150,20)}
