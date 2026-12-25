/* Moving, fighting, light and weather. All positions are in map pixels, or room pixels when indoors. */
const world=$('#world'),ctx=world.getContext('2d'),keys=new Set(),stick={x:0,y:0,on:false},cam={x:0,y:0,shake:0,look:null}
let W=520,H=340,scale=2,goal=null,zone='',hitStop=0,flash=0,wind=.6,dusk=0,rainy=0,dayClock=0,bits=[],pops=[],foes=[],balls=[],drops=[],pressed={act:false,dash:false}
const player={x:868,y:586,vx:0,vy:0,hp:5,max:5,ang:Math.PI/2,swing:0,len:1,combo:0,last:-999,id:0,dash:0,cd:0,inv:0,walk:0,hits:0}
const dist=(x,y)=>Math.hypot(x-player.x,y-player.y)
const night=()=>save.act===3||outside()?dayClock>95:save.act>0
const locked=()=>talk.on||cut||vista||dlg.open||rod.open||sky.open||fade.on
const reach=()=>30+eco.levels[4]*5
function viewport(){scale=Math.max(innerWidth/780,innerHeight/670,Math.min(innerWidth/306,innerHeight/354,Math.max(innerWidth/520,innerHeight/385)));W=world.width=round(innerWidth/scale);H=world.height=round(innerHeight/scale);dark.width=W;dark.height=H}
const spit=(x,y,n,c,s=60,up=20)=>{for(let i=0;i<n&&bits.length<420;i++){const a=Math.random()*TAU,v=Math.random()*s;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,life:.25+Math.random()*.5,c:Array.isArray(c)?c[i%c.length]:c,s:1+(Math.random()>.6)})}}
const pop=(x,y,text,c='#ffe27a')=>pops.push({x,y,text,c,life:1.1})
const shake=n=>{if(!calmMotion)cam.shake=Math.max(cam.shake,n)}

/* ---------- the player ---------- */
function moveInput(){if(locked())return[0,0];const h=(a,b)=>Number(keys.has(a)||keys.has(b));let x=h('arrowright','d')-h('arrowleft','a'),y=h('arrowdown','s')-h('arrowup','w');if(stick.on){x=stick.x;y=stick.y}const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}return[x,y]}
function stepPlayer(dt,can=free){const p=player;let [x,y]=moveInput(),fast=1
 if(x||y)goal=null
 if(goal&&!locked()){while(goal.route.length&&dist(...goal.route[0])<5)goal.route.shift();if(goal.route.length){const [a,b]=goal.route[0],m=dist(a,b)||1;x=(a-p.x)/m;y=(b-p.y)/m;fast=1.2;goal.t=(goal.t||0)+dt;if(goal.t>14)goal=null}else{const f=goal.then;goal=null;if(f)f()}}
 const moving=Math.hypot(x,y)>.12;if(moving){p.ang=Math.atan2(y,x);if(p.swing<=0)facing=Math.abs(x)>=Math.abs(y)?x<0?'left':'right':y<0?'up':'down'}
 p.cd-=dt;p.inv-=dt;p.swing-=dt
 if(pressed.dash&&p.cd<=0&&!locked()){p.dash=.17;p.cd=.62;p.inv=Math.max(p.inv,.26);goal=null;sfx.dash();spit(p.x,p.y,7,['#e7c58d','#fff1c4'],40,6)}
 let vx=x*124*fast,vy=y*124*fast;if(p.dash>0){p.dash-=dt;vx=Math.cos(p.ang)*335;vy=Math.sin(p.ang)*335;if(Math.random()>.4)bits.push({x:p.x,y:p.y-8,vx:0,vy:0,life:.22,c:'#ffd98a',s:3})}
 const k=p.dash>0?1:1-Math.exp(-dt*16);p.vx=lerp(p.vx,vx,k);p.vy=lerp(p.vy,vy,k)
 slide(p,p.vx*dt,p.vy*dt,can);const sp=Math.hypot(p.vx,p.vy);if(sp>20){const a=p.walk;p.walk+=dt*sp/15;if(Math.floor(a/2)!==Math.floor(p.walk/2)){sfx.step();if(room<0)bits.push({x:p.x,y:p.y,vx:0,vy:-6,life:.25,c:'#e8cf98',s:2})}}else p.walk=0
 if(p.swing>0)strike()
 pressed.dash=false}
function slide(o,dx,dy,can){const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/3)||1;for(let i=0;i<n;i++){const stuck=!can(o.x,o.y);if(stuck||can(o.x+dx/n,o.y))o.x+=dx/n;else o.hitWall=true;if(stuck||can(o.x,o.y+dy/n))o.y+=dy/n;else o.hitWall=true}}
function swing(){const p=player;if(p.swing>.06||p.dash>0)return;p.combo=T-p.last<580?(p.combo+1)%3:0;p.last=T;p.len=p.swing=p.combo===2?.34:.23;p.id++;let best=62,f0=null;for(const f of foes){const d=dist(f.x,f.y);if(d<best){best=d;f0=f}}if(f0){p.ang=Math.atan2(f0.y-p.y,f0.x-p.x);facing=Math.abs(Math.cos(p.ang))>=.7?Math.cos(p.ang)<0?'left':'right':Math.sin(p.ang)<0?'up':'down'}
 p.vx+=Math.cos(p.ang)*70;p.vy+=Math.sin(p.ang)*70;sfx.swing()}
const swingAngle=()=>{const p=player,k=1-clamp(p.swing/p.len,0,1),w=p.combo===2?TAU:3.7;return p.ang-w/2*(p.combo===1?-1:1)+w*k*(p.combo===1?-1:1)}
function strike(){const p=player,R0=reach();for(const f of foes){if(f.mark===p.id||f.dead)continue;const d=dist(f.x,f.y-4),a=Math.atan2(f.y-p.y,f.x-p.x);if(d<R0+f.r&&(p.combo===2||d<16||Math.cos(a-p.ang)>-.25)){f.mark=p.id;hurtFoe(f,1+(p.combo===2?1:0)+(eco.levels[4]>1?1:0),a)}}
 for(const b of balls)if(!b.mine&&dist(b.x,b.y)<R0+6){b.mine=true;const f=foes.filter(f=>!f.dead).sort((m,n)=>Math.hypot(m.x-b.x,m.y-b.y)-Math.hypot(n.x-b.x,n.y-b.y))[0],a=f?Math.atan2(f.y-6-b.y,f.x-b.x):p.ang;b.vx=Math.cos(a)*230;b.vy=Math.sin(a)*230;b.life=2;sfx.bat();hitStop=.05;spit(b.x,b.y,8,'#ffe27a',70)}
 if(room<0)for(const l of posts)if(!l.lit&&save.act>0&&dist(l.x,l.y)<R0+8)lightPost(l)}
function lightPost(l){l.lit=true;save.lamps.push(l.i);eco.coins+=2;sfx.lamp();spit(l.x,l.y-15,18,['#ffd34a','#fff3b8','#ff9b3d'],80,30);pop(l.x,l.y-28,'+2');checkpoint={x:l.x,y:l.y+9};for(const f of foes)if(Math.hypot(f.x-l.x,f.y-l.y)<60)hurtFoe(f,1,Math.atan2(f.y-l.y,f.x-l.x));const n=save.lamps.length;if(n===posts.length)toast('Every lamp on the island is lit!');else if(n===1)toast('Lit lamps keep the gloom away.');persist()}
let checkpoint=null
function hurt(from,n=1){const p=player;if(p.inv>0||p.dash>0||cut||talk.on)return false;p.hp-=n;p.inv=1.15;p.hits++;const a=from?Math.atan2(p.y-from.y,p.x-from.x):0;p.vx=Math.cos(a)*230;p.vy=Math.sin(a)*230;goal=null;sfx.hurt();shake(5);hitStop=.07;spit(p.x,p.y-10,10,['#ff5a4d','#ffd34a'],90);hearts();if(p.hp<=0)faint();return true}
function heal(n){player.hp=Math.min(player.max,player.hp+n);hearts()}
let wakeSay='You wake beside the last lamp you lit.'
function faint(){if(fade.on)return;goal=null;if(trial){endTrial(false);return}wipe(()=>{foes=[];balls=[];if(room===1){battle=null;roomIn(1)}else{const c=wakeAt();player.x=c.x;player.y=c.y;cam.fx=cam.fy=null}player.hp=player.max;player.inv=2;hearts();toast(room===1?'The sentinel waits. Try again.':wakeSay)})}

/* ---------- the gloom ---------- */
const nests=[[388,548,'bb'],[375,480,'bm'],[348,440,'bbm'],[290,352,'bw'],[398,640,'bb'],[222,712,'bwm'],[182,840,'bbw'],[1052,352,'bb'],[1092,402,'bm'],[846,322,'b'],[1168,520,'bm'],[1262,440,'bw'],[1340,428,'bm'],[1440,440,'bbw'],[1290,668,'bb'],[1396,742,'bbm'],[1530,740,'bw'],[1100,926,'b'],[1190,936,'bb'],[962,850,'m']].map(([x,y,kinds])=>({x,y,kinds,wait:0}))
const regions=[{x:908,y:290,r:200},{x:1480,y:330,r:200},{x:1480,y:690,r:220},{x:1190,y:340,r:160}]
const calm=(x,y)=>save.act===0||save.act===3&&!(night()&&wild(x,y)>.5)||regions.some((r,j)=>save.lights.includes(j)&&Math.hypot(x-r.x,y-r.y)<r.r)
const nearLamp=(x,y,r=52)=>under?null:posts.find(l=>l.lit&&Math.hypot(l.x-x,l.y-y)<r)
const BODY={b:{hp:2,r:8},m:{hp:1,r:6},w:{hp:3,r:9},f:{hp:2,r:8}}
function foe(kind,x,y,more={}){const f={kind,x,y,z:0,vx:0,vy:0,...BODY[kind],t:.6+Math.random(),home:[x,y],born:T,mark:0,seed:Math.random()*9,...more};f.full=f.hp;foes.push(f);spit(x,y-6,10,['#59356f','#987ac8','#302038'],50,14);return f}
function stepNests(dt){if(locked())return;for(const n of nests){n.wait-=dt;if(n.wait>0||foes.length>9)continue;const d=dist(n.x,n.y);if(d<205&&d>74&&!calm(n.x,n.y)&&!nearLamp(n.x,n.y,62)&&night()){n.wait=38;const few=save.act===1&&save.lights.length===0&&save.popped<4?1:n.kinds.length;for(let i=0;i<few;i++){const x=n.x+(Math.random()-.5)*34,y=n.y+(Math.random()-.5)*26;foe(n.kinds[i],free(x,y)?x:n.x,free(x,y)?y:n.y)}}}}
function hurtFoe(f,n,a){if(f.dead||f.inv>T)return;if(f.boss){bossHit(f,n);return}f.hp-=n;f.vx=Math.cos(a)*210;f.vy=Math.sin(a)*210;f.t=.35;f.flash=T+110;hitStop=Math.max(hitStop,.045);shake(2);sfx.hit();spit(f.x,f.y-7,8,['#987ac8','#fff3b8'],90);if(f.hp<=0){f.dead=true;save.popped++;sfx.pop();spit(f.x,f.y-7,20,['#ffd34a','#fff3b8','#c9a7ff'],110,26);if(!trial&&room<0){const need=player.hp<player.max&&Math.random()<.45;drops.push({x:f.x,y:f.y,vx:(Math.random()-.5)*60,vy:-50,kind:need?'heart':'coin',t:0})}}}
function stepFoes(dt,can=free){for(const f of foes){if(f.dead)continue;if(f.boss){stepBoss(f,dt);continue}const d=dist(f.x,f.y)||1,ux=(player.x-f.x)/d,uy=(player.y-f.y)/d;f.t-=dt;f.vx*=Math.exp(-dt*(f.z>0?.6:7));f.vy*=Math.exp(-dt*(f.z>0?.6:7));const l=room<0&&nearLamp(f.x,f.y,44);if(l){const a=Math.atan2(f.y-l.y,f.x-l.x);f.vx+=Math.cos(a)*420*dt;f.vy+=Math.sin(a)*420*dt}
  if(locked()&&!trial)continue
  if(f.kind==='b'||f.kind==='f'){if(f.hop>0){f.hop-=dt;f.z=Math.sin(clamp(f.hop/.42,0,1)*Math.PI)*13;if(f.hop<=0){f.z=0;f.vx=f.vy=0;spit(f.x,f.y,3,'#59356f',20,4)}}else if(f.t<=0){const far=d>175;f.t=.45+Math.random()*.5;f.hop=.42;const a=far?Math.random()*TAU:Math.atan2(uy,ux)+(Math.random()-.5)*.5,v=far?50:f.kind==='f'?128:118;f.vx=Math.cos(a)*v;f.vy=Math.sin(a)*v}}
  else if(f.kind==='m'){f.z=16+Math.sin(T/190+f.seed)*3;if(f.dive>0){f.dive-=dt;f.z=Math.max(4,f.z-13)}else{const a=T/900+f.seed;f.vx+=(player.x+Math.cos(a)*62-f.x)*dt*4;f.vy+=(player.y+Math.sin(a)*46-f.y)*dt*4;if(f.t<=0&&d<100){f.t=2+Math.random();f.dive=.6;f.vx=ux*190;f.vy=uy*190}}}
  else if(f.kind==='w'&&f.t<=0&&d<190){f.t=2.1;f.puff=T+260;balls.push({x:f.x,y:f.y-12,vx:ux*86,vy:uy*86,life:3.4});Snd.tone('square',180,.2,.08,330)}
  if(f.kind==='m'){f.x+=f.vx*dt;f.y+=f.vy*dt}else slide(f,f.vx*dt,f.vy*dt,can)
  if(d<f.r+7&&Math.abs(f.z-(f.kind==='m'?4:0))<13&&hurt(f)&&f.kind==='f')trial?.touched?.(f)}
 for(const f of foes)for(const o of foes)if(f!==o&&!f.boss&&!o.boss){const d=Math.hypot(f.x-o.x,f.y-o.y);if(d<13&&d>0){f.x+=(f.x-o.x)/d*20*dt;f.y+=(f.y-o.y)/d*20*dt}}
 foes=foes.filter(f=>!f.dead&&(room>=0||trial||dist(f.x,f.y)<430))
 for(const b of balls){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(b.mine){for(const f of foes)if(Math.hypot(f.x-b.x,f.y-8-b.y)<f.r+7){b.life=0;hurtFoe(f,3,Math.atan2(b.vy,b.vx))}}else if(dist(b.x,b.y+6)<11&&hurt(b))b.life=0;if(Math.random()>.5)bits.push({x:b.x,y:b.y,vx:0,vy:0,life:.25,c:b.mine?'#ffd34a':'#59356f',s:2})}balls=balls.filter(b=>b.life>0)
 for(const o of drops){o.t+=dt;const d=dist(o.x,o.y);if(o.t>.35&&d<(o.kind==='item'?120:52)){o.x+=(player.x-o.x)/d*210*dt;o.y+=(player.y-o.y)/d*210*dt}else{o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=.94;o.vy=o.t<.35?o.vy+300*dt:0}if(o.t>.3&&d<10){o.gone=true;if(o.kind==='heart'){heal(1);sfx.ok();pop(player.x,player.y-34,'♥','#ff7a6d')}else if(o.kind==='item')takeItem(o);else{eco.coins++;sfx.coin();refresh()}}}drops=drops.filter(o=>!o.gone&&o.t<20)}
function drawFoe(f,t){if(f.kind==='k')return drawWarden(f,t);const x=round(f.x),y=round(f.y),lit=f.flash>T,a=lit?'#fff3b8':f.kind==='f'?'#a8334d':'#59356f',b=lit?'#ffffff':f.kind==='f'?'#e4566a':'#7d58a6',c=f.kind==='f'?'#ff9aa0':'#a988d8'
 oval(x,y,f.kind==='m'?4:8,2,'#0d0a2255')
 if(f.kind==='m'){const z=round(y-f.z),w=Math.sin(t/55+f.seed)>0?9:4;for(const s of [-1,1]){box(x+(s<0?-w-1:2),z-7,w,6,ink);box(x+(s<0?-w:2),z-6,w-1,4,b);box(x+(s<0?-w+1:3),z-5,2,2,c)}frame(x-3,z-8,7,11,a);box(x-1,z-5,1,2,'#8ffff7');box(x+1,z-5,1,2,'#8ffff7');return}
 if(f.kind==='w'){const p=f.puff>T?2:0;frame(x-7,y-4,15,5,'#302038');frame(x-6-p,y-19-p,13+p*2,15+p,a);frame(x-4-p,y-17-p,9+p*2,9+p,'#1c1430');oval(x,y-12-p,2+p,2+p,f.t<.45?'#ff4e47':'#8ffff7');box(x-3,y-23-p,7,3,ink);box(x-7+(t/200|0)%2,y-22-p,2,3,c);return}
 const h=round(f.z),q=f.hop>0?0:f.t<.16?2:Math.sin(t/160+f.seed)>.4?1:0;frame(x-8-q,y-13-h+q*2,17+q*2,14-q*2,a);box(x-6-q,y-12-h+q*2,13+q*2,8-q,b);box(x-5,y-12-h+q*2,6,2,c);box(x-6,y-15-h+q*2,3,3,ink);box(x+4,y-15-h+q*2,3,3,ink);for(const s of [-4,2]){box(x+s,y-9-h+q,3,4,f.kind==='f'?'#fff6d7':'#8ffff7');box(x+s+1,y-8-h+q,1,2,ink)}for(let k=-7;k<8;k+=5)box(x+k,y+1-h,3,1+(t/130+k|0)%2,a)}
function drawBall(b){const c=b.mine?['#ff9b3d','#ffe27a']:['#302038','#c9a7ff'];oval(b.x,b.y,5,5,c[0]);oval(b.x,b.y,3,3,c[1]);box(b.x-1,b.y-2,2,1,'white')}

/* The player, with the lantern on its chain */
function drawPlayer(t){const p=player,x=round(p.x),y=round(p.y),step=p.walk?1+Math.floor(p.walk)%2:0;oval(x,y,9,2,'#25204a66');if(p.inv>0&&p.dash<=0&&Math.floor(t/70)%2&&!cut)return
 const has=save.act>0,sw=p.swing>0&&has&&workT<=0;let a=sw?swingAngle():0;const L=()=>{const R0=reach()-6;for(let k=1;k<11;k++){const b=a-k*.13*(p.combo===1?-1:1);g.globalAlpha=.5*(1-k/11);const u=x+Math.cos(b)*R0,v=y-9+Math.sin(b)*R0*.8;box(u-3,v-3,6-k*.3,6-k*.3,k<4?'#fff3b8':'#ffad3d')}g.globalAlpha=1;for(let k=6;k<R0-4;k+=4)box(x+Math.cos(a)*k,y-9+Math.sin(a)*k*.8,2,2,'#d8b06a');const u=x+Math.cos(a)*R0,v=y-9+Math.sin(a)*R0*.8;frame(u-4,v-4,8,9,'#ffba43');box(u-2,v-2,4,5,'#fff8d0')}
 if(sw&&Math.sin(a)<0)L();hero(x,y,step);if(has&&!sw){const s=facing==='left'?-1:1,b=step?1:0;frame(x+s*8-2,y-9-b,6,7,'#ffad23');box(x+s*8,y-7-b,2,3,'#ffffab');box(x+s*8-1,y-11-b,4,2,ink)}if(sw&&Math.sin(a)>=0)L();drawTool()
 if(save.crown&&!cut)sprite(x-6,y-31,['y....y....y','yy..yyy..yy','yyyyyyyyyyy','yyyyyryyyyy','aaaaaaaaaaa'],{y:'#ffde32',a:'#b95618',r:'#ff3939'})
 if(save.act<2&&save.lights.length)save.lights.forEach((j,i)=>{const b=t/640+i*TAU/save.lights.length;spark0(x+Math.cos(b)*21,y-13+Math.sin(b)*9,j,t,.7)})}
const lights=['Amber','Indigo','Jade','Ruby'],glowC=['#ffae2b','#a998ff','#72fbb5','#ff6b78']
function spark0(x,y,j,t,k=1){const r=round((4+Math.sin(t/120+j))*k);x=round(x);y=round(y);for(let d=-r;d<=r;d++)box(x-r+Math.abs(d),y+d,(r-Math.abs(d))*2+1,1,glowC[j]);box(x-1,y-1,3,3,'white');box(x,y-r-2,1,2,glowC[j]);box(x,y+r+1,1,2,glowC[j])}

/* ---------- light and weather ---------- */
const dark=document.createElement('canvas'),dk=dark.getContext('2d'),halos={}
/* Stepped rings instead of a smooth fade, so light looks drawn with the same pixels as everything else */
function halo0(r){r=Math.round(r/4)*4;return halos[r]??=(()=>{const c=document.createElement('canvas');c.width=c.height=r*2;const k=c.getContext('2d'),im=k.createImageData(r*2,r*2);for(let y=0;y<r*2;y++)for(let x=0;x<r*2;x++){const d=Math.hypot(x-r+.5,y-r+.5)/r,n=(1-d)*6+((x+y)%2?.28:-.28),v=clamp(Math.floor(n),0,5)/5;im.data[(y*r*2+x)*4+3]=255*Math.min(1,v*1.25)}k.putImageData(im,0,0);return c})()}
function warm(x,y,r,c,a){const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,c);G.addColorStop(1,'transparent');g.globalAlpha=a;g.globalCompositeOperation='lighter';g.fillStyle=G;g.fillRect(round(x-r),round(y-r),r*2,r*2);g.globalCompositeOperation='source-over';g.globalAlpha=1}
let bolt=0
function lighting(t){if(dusk<.02&&!under)return;const L=[];const add=(x,y,r,c)=>{if(x>cam.x-r&&x<cam.x+W+r&&y>cam.y-r&&y<cam.y+H+r)L.push([x-cam.x,y-cam.y,r,c])}
 farLights(add);
 if(save.act>0)add(player.x,player.y-8,(save.finale&&!outside()?66:78)+eco.levels[4]*8+(under?26:0)+(far().gear.glass?under?34:16:0)+Math.sin(t/140)*2)
 if(!under)for(const l of posts)if(l.lit)add(l.x,l.y-14,58);if(!under)for(const v of villagers)add(v.x,v.y-8,34)
 if(!under)places.forEach((p,i)=>{const on=save.act!==1||calm(p.x,p.y)||(i>3&&i<8);if(on){add(p.x-12,p.y-20,46);add(p.x+12,p.y-20,46)}})
 if(!under)for(const [j,r] of regions.entries())if(save.lights.includes(j))add(r.x,r.y,r.r+28);else if(save.act===1)add(places[8+j].x,places[8+j].y-60,56)
 if(beaconLit&&!under)add(light[0],light[1]-76,190);if(boatAt&&!under)add(boatAt.x,boatAt.y-10,50);for(const b of balls)add(b.x,b.y,b.mine?26:16)
 dk.globalCompositeOperation='source-over';dk.clearRect(0,0,W,H);dk.fillStyle=under?'#080511':save.act===3?'#17124a':'#10103c';dk.globalAlpha=clamp(dusk-bolt*.5,0,1);dk.fillRect(0,0,W,H);dk.globalAlpha=1;dk.globalCompositeOperation='destination-out';dk.imageSmoothingEnabled=false;for(const [x,y,r] of L){const c=halo0(r);dk.drawImage(c,round(x-c.width/2),round(y-c.height/2))}
 g.drawImage(dark,cam.x,cam.y);for(const [x,y,r,c] of L)if(r<120)warm(x+cam.x,y+cam.y,r*.8,c||'#ff9a3d',c?.24:.13)
 if(beaconLit&&save.act===3&&!under)beaconBeams(t)}
/* The turning light. Each beam is a narrow bright heart inside two wider, fainter ones, and fades as it goes out */
function beaconBeams(t){const x=light[0],y=light[1]-76;g.globalCompositeOperation='lighter';for(const s of [0,Math.PI]){const a=t/2600+s,c=Math.cos(a),d=Math.sin(a)*.54;for(const [w,k] of [[.13,.10],[.075,.12],[.03,.2]]){const G=g.createLinearGradient(x,y,x+c*430,y+d*430);G.addColorStop(0,'rgba(255,226,150,'+k*2.2+')');G.addColorStop(.35,'rgba(255,214,128,'+k+')');G.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=G;g.beginPath();g.moveTo(x-Math.sin(a)*2,y+c*2);g.lineTo(x+Math.cos(a-w)*430,y+Math.sin(a-w)*232);g.lineTo(x+Math.cos(a+w)*430,y+Math.sin(a+w)*232);g.lineTo(x+Math.sin(a)*2,y-c*2);g.fill()}}g.globalCompositeOperation='source-over';warm(x,y,46,'#ffe2a0',.5*Math.min(1,dusk*2));for(let i=-9;i<=9;i++){g.globalAlpha=(1-Math.abs(i)/10)*Math.min(1,dusk*2);box(x+i,y,1,1,'#fffbe0');if(Math.abs(i)<7)box(x,y+i,1,1,'#fffbe0')}g.globalAlpha=1}
function weather(t,dt){const want=save.act===1?[1,.7,.4,.12][Math.min(3,save.lights.length)]*(save.lights.length>3?0:1)*(room<0?under?0:1-clamp(farOut(player.x,player.y)/260,0,1):1):0;if(!cut)rainy=lerp(rainy,want,Math.min(1,dt*.8));wind=lerp(wind,save.act===1?1.9-save.lights.length*.35:.7,Math.min(1,dt));if(Snd.rain)Snd.rain.gain.value=rainy*.12*(room>=0||trial?.4:1)
 if(rainy>.3&&!calmMotion&&!cut&&Math.random()<dt*.09*rainy){bolt=1;sfx.thunder()}bolt=Math.max(0,bolt-dt*2.2)}
function rainDraw(t){if(rainy<.03)return;const n=round(230*rainy*W*H/190000);for(let i=0;i<n;i++){const v=.7+hash(i,3)*.6,x=cam.x+((hash(i,1)*W*1.3-t*.09*v)%(W*1.3)+W*1.3)%(W*1.3)-W*.1,y=cam.y+(hash(i,2)*H+t*.52*v)%H;box(x,y,1,6,i%3?'#a8c4ff55':'#dbe8ff77');box(x-1,y+5,1,3,'#a8c4ff44')}
 for(let i=0;i<n/5;i++){const k=(t/320+hash(i,7))%1,c=Math.floor(t/320+hash(i,7));const x=cam.x+hash(i,c)*W,y=cam.y+hash(c,i+5)*H;box(x-k*3,y,1,1,'#cfe0ff88');box(x+k*3,y,1,1,'#cfe0ff88');if(k<.3)box(x,y-1,1,1,'#ffffff99')}}

/* ---------- the overworld ---------- */
const berth={x:1003,y:1058}
let boatAt=null
function follow(dt=1){const k=calmMotion?1:1-Math.exp(-dt*6),tx=cam.look?cam.look[0]:player.x+Math.cos(player.ang)*(Math.hypot(player.vx,player.vy)>30?18:0),ty=cam.look?cam.look[1]:player.y-10+Math.sin(player.ang)*(Math.hypot(player.vx,player.vy)>30?12:0);cam.fx=lerp(cam.fx??tx,tx,cam.look?1-Math.exp(-dt*2.6):k);cam.fy=lerp(cam.fy??ty,ty,cam.look?1-Math.exp(-dt*2.6):k);cam.shake=Math.max(0,cam.shake-dt*18);const s=cam.shake;cam.x=round(cam.fx-W/2+(Math.random()-.5)*s);cam.y=round(cam.fy-H*.5+(Math.random()-.5)*s)}
const clockDusk=()=>dayClock>150?(170-dayClock)/20*.6:dayClock>85?Math.min(1,(dayClock-85)/14)*.6:0
function stepWorld(dt){const out=under?999:farOut(player.x,player.y);if(save.act===3||out>0){const was=dayClock;dayClock=(dayClock+dt*(out>0?.45:1))%170;if(dayClock<was)newDay()}const base=save.act===0?0:save.act===1?[.8,.72,.63,.55,.5][save.lights.length]:save.act===2?.5:clockDusk()*.92,want=under?.87:lerp(base,clockDusk(),clamp(out/260,0,1));if(!cut)dusk=lerp(dusk,want,Math.min(1,dt*(under?6:1.4)))
 stepPlayer(dt,canGo);if(!under)stepNests(dt);stepFoes(dt);if(!under)townStep(dt);stepFar(dt);follow(dt)
 const z=zoneAt(player.x,player.y);if(z!==zone){zone=z;if(!cut)banner(z)}
 if(!under)for(const [i,c] of coins.entries())if(!c.taken&&dist(c.x,c.y)<12){c.taken=true;save.gold.push(i);eco.coins++;sfx.coin();spit(c.x,c.y-8,8,'#ffda22',50);persist();if(save.gold.length===5)toast('Five coins. Leon will want to hear.');if(save.gold.length===coins.length){save.crown=true;persist();toast('Every coin found. You earned a crown!')}}
 save.cat===1&&catStep(dt)}
function paintWorld(t){g=ctx;g.save();g.translate(-cam.x,-cam.y);g.imageSmoothingEnabled=false;farGround(t);const isle=!under&&cam.x<landW&&cam.y<landH&&cam.x+W>0&&cam.y+H>0;if(isle){const x=Math.max(0,cam.x),y=Math.max(0,cam.y),w=Math.min(landW,cam.x+W)-x,h=Math.min(landH,cam.y+H)-y;g.drawImage(map,x,y,w,h,x,y,w,h);g.save();g.beginPath();g.rect(0,0,landW,landH);g.clip();waters(t);g.restore()}
 if(isle)for(const c of coins)if(!c.taken){const y=c.y-7+round(Math.sin(t*.004+c.x)*1.5);oval(c.x,c.y,4,1,'#b4844888');coin(c.x,y)}
 if(isle)for(const f of nests)if(save.act===1&&!calm(f.x,f.y)&&!nearLamp(f.x,f.y,62))oval(f.x,f.y,9+Math.sin(t/300+f.x)*1.5,4,'#2b1d4577')
 /* Trees turn see-through when they cover the player or gloom close by */
 const A=[],hidden=[player,...foes.filter(f=>dist(f.x,f.y)<90)];if(isle)for(const p of props)if(p.x>cam.x-60&&p.x<cam.x+W+60&&p.y>cam.y-6&&p.y-p.h<cam.y+H+8)A.push([p.y,()=>{const veil=hidden.some(o=>p.y>o.y&&p.y-p.h<o.y-3&&Math.abs(p.x-o.x)<(p.w||30)/2+3);if(veil)g.globalAlpha=.38;p.draw(p.x,p.y,t);g.globalAlpha=1}])
 farThings(A,t,hidden);A.push([player.y+(onRaft()?1:0),()=>{if(onRaft())drawRaft(t);drawPlayer(t)}]);if(isle)for(const v of villagers)if(v.x>cam.x-30&&v.x<cam.x+W+30)A.push([v.y,()=>neighbor(v,t)]);for(const f of foes)A.push([f.y,()=>drawFoe(f,t)]);for(const o of drops)A.push([o.y,()=>o.kind==='heart'?heartAt(o.x,o.y-8,1):o.kind==='item'?itemPic(g,o.id,o.x,o.y-6+Math.sin(t/200+o.x)*1.5,1):coin(o.x,o.y-7)])
 if(save.cat===1||isle&&save.act>0)A.push([catAt().y,()=>drawCat(t)]);if(boatAt&&isle)A.push([boatAt.y,()=>{boatWake(boatAt.x,boatAt.y,t,boatAt.go||0);drawBoat(boatAt.x,boatAt.y+Math.sin(t/500)*1.5,t)}])
 A.sort((a,b)=>a[0]-b[0]);for(const a of A)a[1]();farOver(t);if(isle)critters(t);for(const b of balls)drawBall(b)
 if(!under&&(save.act===0||save.act===3&&(cut||!night()))){g.globalAlpha=save.act===0?.13:cut?.15:.05;box(cam.x,cam.y,W,H,'#ff9438');g.globalAlpha=1}
 if(save.act===1&&!under)for(const [j] of regions.entries())if(!save.lights.includes(j)){const p=places[8+j],y=p.y-78;g.globalCompositeOperation='lighter';for(let k=0;k<3;k++){g.globalAlpha=.10+.03*Math.sin(t/300+j);box(p.x-9+k*3,cam.y-10,18-k*6,Math.max(0,y-cam.y+10),glowC[j])}g.globalAlpha=1;g.globalCompositeOperation='source-over'}
 lighting(t);cutArt&&cutArt(t);if(!under)ambient(t,false);bitsDraw();if(save.act===1&&!under)for(const [j] of regions.entries())if(!save.lights.includes(j))spark0(places[8+j].x,places[8+j].y-84+Math.sin(t/400+j)*3,j,t,1.3)
 rainDraw(t);if(isle)for(const v of villagers)drawMark(v,t);farMarks(t);if(isle&&night()&&rainy<.2)for(let j=0;j<26;j++){const x=cam.x+((j*97+Math.sin(t*.001+j)*9)%W+W)%W,y=cam.y+((j*53+Math.cos(j+t*.0012)*7)%H+H)%H;if(Math.cos(j+t*.002)>0)box(x,y,1,2,'#ffe87a')}
 if(isle&&save.finale&&(night()||cut))for(let j=0;j<46;j++){const x=round((j*173+Math.sin(j+t/1500)*10+landW)%landW),y=landH-60-round((j*67+t/60)%(landH-120));if(x<cam.x-5||x>cam.x+W+5)continue;box(x-2,y-3,5,7,'#ed6432');box(x-1,y-2,3,5,'#ffdb57');box(x,y,1,2,'white');box(x-1,y+4,3,1,ink)}
 guideArrow(t);g.restore();hazardDraw();if(bolt>.75||flash>0){g.globalAlpha=calmMotion?.15:Math.max(flash,(bolt-.75)*2.4);box(0,0,W,H,'#e9ecff');g.globalAlpha=1}}
function bitsStep(dt){for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=130*dt;b.life-=dt}bits=bits.filter(b=>b.life>0);for(const p of pops){p.y-=22*dt;p.life-=dt}pops=pops.filter(p=>p.life>0);flash=Math.max(0,flash-dt*1.8)}
function bitsDraw(){for(const b of bits)box(b.x,b.y,b.s,b.s,b.c);g.font='10px Pixel';g.textAlign='center';for(const p of pops){g.fillStyle=ink;g.fillText(p.text,round(p.x)+1,round(p.y)+1);g.fillStyle=p.c;g.fillText(p.text,round(p.x),round(p.y))}}
function waters(t){for(let j=0;j<70;j++){const y=(j*47+t*.014)%990,p=riverAt(y);if(p&&y>cam.y&&y<cam.y+H&&!(Math.abs(y-640)<18||Math.abs(y-326)<18))box(p+Math.sin(j*8)*11,y,4,1,'#adfafa')}
 if(cam.y+H<985)return;const pier=x=>x>936&&x<974;for(let x=Math.floor(cam.x/3)*3;x<cam.x+W;x+=3){if(pier(x))continue;const roll=Math.sin(t/1150+x/63)*.5+.5,y=shore(x),n=hash(x,3);box(x,y-1-roll*3,3,3+roll*2,'#c9974e55');box(x,y+2-roll*4,3,2+roll,'#f4fffb');box(x,y+4-roll*3,3,1,'#a5efe6cc');const far=(t/3600+Math.sin(x/90)*.12)%1;g.globalAlpha=Math.sin(far*Math.PI)*.75;if(n>.14)box(x,y+24-far*21+Math.sin(x/15)*1.4,3,1+n*1.3,'#e9fff7');g.globalAlpha=1}
 for(let j=0;j<46;j++){const x=(j*131+t*.008)%landW,y=1022+(j*37)%172;if(x<cam.x-12||x>cam.x+W+12||y<shore(x)+16||pier(x))continue;const u=(t/2300+j*.37)%1,w=2+Math.sin(u*Math.PI)*6;g.globalAlpha=Math.sin(u*Math.PI);box(x-w,y,w*2,1,'#9beaf0');box(x-w*.5,y-1,w,1,'#e4fffb');box(x+w*.4,y+2,w*.7,1,'#1f6f9f');g.globalAlpha=1}}
let riverX=null;function riverAt(y){riverX??=(()=>{const a=[];for(const [x,v] of spline(river,2))if(v>=0)a[Math.round(v)]=x;for(let i=1;i<1050;i++)a[i]??=a[i-1];return a})();return riverX[Math.round(y)]}
function critters(t){for(let k=0;k<4;k++){const u=round(1010+k*13+Math.sin(t/1600+k*2)*18),v=round(800+Math.sin(t/2100+k)*13+k*7),s=Math.sign(Math.cos(t/1600+k*2))||1;oval(u,v,5,2,'#58934188');oval(u,v-4,4,3,k===1?'#ec9946':cream);const h=v-(Math.sin(t/440+k)>.6?3:8);box(u+s*4-2,h,5,5,cream);box(u+s*4-1,h-2,3,2,'#dd3b25');box(u+s*4,h+1,1,1,ink);box(u+s*6,h+3,2,1,tan)}
 for(const [a,b] of [[0,480],[1,820],[2,200]]){const y=b+Math.sin(t/3000+a)*27,u=riverAt(y)+4*Math.sin(t/800);oval(u,y,8,2,'#a3f0ea');oval(u,y-2,5,2,cream);box(u-5,y-8,5,6,cream);box(u-4,y-7,1,1,ink);box(u-7,y-5,3,2,tan)}
 for(const [x,y,c] of [[1068,1035,'#3177b4'],[896,1040,'#50a358']])drawBoat(x,y+Math.sin(t/600+x)*1.5,t,c,true)
 if(!night())for(let j=0;j<5;j++){const x=cam.x+(j*151+t*.012)%(W+40)-20,y=cam.y+H*.3+Math.sin(t*.002+j*4)*40+j*24;box(x-1,y,3,1,ink);if(Math.sin(t*.02+j)>0){box(x-3,y-2,2,2,['white','#ffd34a','#ff9ab0'][j%3]);box(x+2,y-2,2,2,['white','#ffd34a','#ff9ab0'][j%3])}}}
function heartAt(x,y,k){sprite(round(x)-4,round(y)-4,['.##.##.','#rr#rr#','#rwrrr#','#rrrrr#','.#rrr#.','..#r#..','...#...'],{'#':ink,r:k?'#ff4f4a':'#4a4560',w:k?'#ffd9cf':'#5d5878'})}
/* Devi's cat waits at the end of a dark path, then follows you */
let cat={x:225,y:338,p:0};const catAt=()=>cat
function catStep(dt){const d=dist(cat.x,cat.y);if(d>30){cat.x+=(player.x-cat.x)/d*Math.min(d*3,260)*dt;cat.y+=(player.y-cat.y)/d*Math.min(d*3,260)*dt;cat.p+=dt*9}else cat.p=0}
function drawCat(t){const x=round(cat.x),y=round(cat.y),s=player.x<x?-1:1,w=cat.p?Math.floor(cat.p)%2:0;oval(x,y,7,2,'#25204a55');box(x-6,y-6,11,5,ink);box(x-5,y-6,9,4,'#ec9b51');box(x-5+w,y-2,2,3,tan);box(x+2-w,y-2,2,3,tan);box(x+s*5-3,y-11,7,6,ink);box(x+s*5-2,y-10,5,4,'#ec9b51');box(x+s*5-3,y-13,2,3,tan);box(x+s*5+2,y-13,2,3,tan);box(x+s*5-1,y-9,1,1,ink);box(x+s*5+2,y-9,1,1,ink);const q=round(Math.sin(t/240)*2);box(x-s*7,y-9+q,2,5,tan)}
