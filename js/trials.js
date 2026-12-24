/* Four sparks, four small games, and one long night at the lighthouse. Each returns {step, draw, note}. */
let trial=null
const makers=[cart,seal,over,stack,beam],trialName=['The last cart','The seal press','The final over','The lantern tower','Guide the boat home']
const how=['Move left and right. Catch crates until the cart shows the exact weight.','Pick up header, payload, signature, in that order. Take them to the press.','{act} as the ring closes. Hold left or right to aim.','{drop} when the piece is over the tower.','Move the light left and right. The boat follows it. Keep it off the rocks.']
const verb=['','Swing','Swing','Drop','']
function startTrial(j){foes=[];balls=[];bits=[];pops=[];drops=[];trial=makers[j]();trial.j=j;trial.age=0;player.hp=player.max;hearts();resize();Snd.play(j===4?'boat':'trial');hint(how[j]);refresh()}
function endTrial(win){const j=trial.j;if(trial.over)return;trial.over=true;foes=[];balls=[];player.hp=player.max;player.inv=0;hearts();hint('');if(win){sfx.spark();flash=calmMotion?0:.6}
 const done=()=>wipe(()=>{trial=null;foes=[];bits=[];if(j===4){room=-1;Object.assign(player,{x:light[0],y:light[1]+10});facing='down';cam.fx=cam.fy=null}else roomBack(j);resize();refresh();if(win)won(j);else music()})
 if(win)later(.9,done);else say([[null,trial.lost]],null,[['Try again',()=>startTrial(j)],['Take a break',done]])}
function roomBack(j){room=j+8;furnish(room);Object.assign(player,{x:spots[2]?clamp(spots[2].x,60,240):150,y:196,vx:0,vy:0,swing:0,dash:0});facing='up'}
const press=()=>{const a=pressed.act;pressed.act=false;return a}
const text=(s,x,y,c=cream,z=10,a='center')=>{g.font=z+'px Pixel';g.textAlign=a;g.fillStyle=ink;g.fillText(s,x+1,y+1);g.fillStyle=c;g.fillText(s,x,y)}
const lives=n=>{for(let i=0;i<3;i++)heartAt(14+i*11,14,i<n)}

/* 1. HashCoders: fill each cart to the exact number, never over */
function cart(){const goalKg=[8,11,15];return{n:0,kg:0,hp:3,x:150,v:0,load:[],items:[],wait:.5,go:0,last:0,lost:'The wheel jams. Ravi clears the chutes and waves you back.',
 note(){return 'Cart '+Math.min(3,this.n+1)+' of 3'},
 step(dt){const [mx]=moveInput();this.v=lerp(this.v,mx*190,1-Math.exp(-dt*13));this.x=clamp(this.x+this.v*dt,34,266);if(this.v)facing=this.v<0?'left':'right'
  if(this.go>0){this.go-=dt;if(this.go<=0){this.n++;this.kg=0;this.load=[];if(this.n===3)return endTrial(true)}return}
  const left=goalKg[this.n]-this.kg;this.wait-=dt;if(this.wait<=0){this.wait=[1.0,.86,.74][this.n];let lane;do lane=Math.floor(Math.random()*3);while(lane===this.last);this.last=lane;const soot=Math.random()<[.12,.2,.25][this.n],kg=Math.random()<.62?1+Math.floor(Math.random()*Math.min(5,left)):1+Math.floor(Math.random()*5);this.items.push({x:62+lane*88+(Math.random()-.5)*22,y:44,vy:58+this.n*13,kg:soot?0:kg,a:Math.random()})}
  for(const o of this.items){o.y+=o.vy*dt;o.vy+=26*dt;const top=183-this.load.length*0;if(!o.hit&&o.y>top-8&&o.y<top+10&&Math.abs(o.x-this.x)<25){o.hit=true;if(o.kg){this.kg+=o.kg;this.load.push(o.kg);sfx.coin();pop(this.x,150,'+'+o.kg);const t=goalKg[this.n];if(this.kg===t){this.go=1.2;sfx.bell();spit(this.x,170,30,['#ffd34a','#fff3b8'],120,40);pop(this.x,136,'Exact!','#88ffb5');this.items=[];return}if(this.kg>t){this.hp--;sfx.hurt();shake(6);pop(this.x,136,'Too heavy','#ff7a6d');spit(this.x,176,20,['#d8964e','#9c5a37'],130,30);this.kg=0;this.load=[]}}else{this.hp--;sfx.hurt();shake(4);spit(o.x,176,16,['#302038','#59356f'],90);const k=this.load.pop();if(k)this.kg-=k}if(this.hp<=0)return endTrial(false)}
   else if(o.y>206){o.hit=true;spit(o.x,206,5,'#c39f70',40)}}this.items=this.items.filter(o=>!o.hit)},
 draw(t){const G0=goalKg[Math.min(2,this.n)];box(0,0,300,240,'#2b1a22');for(let y=30;y<206;y+=9){box(0,y,300,1,'#1a0f18');for(let x=(y%18)*3;x<300;x+=54)box(x,y,1,9,'#1a0f18')}
  for(let k=0;k<10;k++){const a=t/1400+k*TAU/10;for(let r=8;r<58;r+=2)box(150+Math.cos(a)*r-1,118+Math.sin(a)*r-1,3,3,'#4a2c2c');frame(150+Math.cos(a)*58-6,118+Math.sin(a)*58-4,13,9,'#5c3830','#1a0f18')}oval(150,118,8,8,'#6b4234')
  for(const x of [62,150,238]){frame(x-22,18,45,16,'#6d3830');frame(x-15,32,31,11,'#40212a');box(x-20,20,41,3,tan);anim('flame',x-34,58,13,t+x);box(x-37,63,7,3,wood)}
  box(0,206,300,34,'#4c2727');for(let x=0;x<300;x+=20)frame(x,206,20,7,'#81402e');for(const y of [214,221])box(0,y,300,2,'#9aa3b3');for(let x=4;x<300;x+=14)box(x,212,5,13,'#3a1f22')
  const cx=round(this.x+(this.go>0?(1.2-this.go)**2*260:0));facing=this.go>0?'right':facing;if(this.go<=0)hero(cx-(facing==='left'?-30:30),212,Math.abs(this.v)>20?1+Math.floor(t/90)%2:0)
  frame(cx-24,186,49,18,'#8b4a2b');box(cx-22,188,45,3,tan);box(cx-22,196,45,2,wood);for(const a of [-14,14]){oval(cx+a,207,6,6,ink);oval(cx+a,207,4,4,'#9aa3b3');box(cx+a+Math.cos(t/90)*3-1,207+Math.sin(t/90)*3-1,2,2,ink)}
  this.load.forEach((k,i)=>this.crate(cx-15+(i%3)*15,186-Math.floor(i/3)*14,k,.8));for(const o of this.items)o.kg?this.crate(o.x,o.y+7,o.kg,1):(oval(o.x,o.y,8,8,'#120c1c'),oval(o.x,o.y,6,6,'#59356f'),box(o.x-3,o.y-2,2,2,'#ff4e47'),box(o.x+2,o.y-2,2,2,'#ff4e47'))
  frame(107,50,86,30,'#1c1430','#ffcf74');text(this.kg+' / '+G0+' kg',150,71,this.kg===G0?'#88ffb5':'#ffe27a',18);lives(this.hp)},
 crate(x,y,k,s){const w=round(17*s),c=['','#a9d36a','#7cc0e8','#ffc75b','#ff9b52','#ef6a5a'][k];x=round(x);y=round(y);frame(x-w/2,y-w,w,w,'#9c5a37');box(x-w/2+2,y-w+2,w-4,w-4,c);g.font=(s<1?9:12)+'px Pixel';g.textAlign='center';g.fillStyle=ink;g.fillText(k,x+.5,y-w/2+(s<1?3:4))}}}

/* 2. JWT Lab: three parts, one order, and forgeries that want them back */
function seal(){const names=['Header','Payload','Signature'],cols=['#ff5f6d','#c37bff','#4fc3ff'],R0=(x,y)=>x>30&&x<270&&y>70&&y<222&&!(Math.abs(x-150)<27&&y<104);Object.assign(player,{x:150,y:180,vx:0,vy:0,swing:0,dash:0,inv:1.4})
 return{n:0,got:0,parts:[],lost:'The forgeries scatter the pieces. The press resets itself.',room:R0,shut:0,
 note(){return 'Pass '+Math.min(3,this.n+1)+' of 3'},
 deal(){this.got=0;const at=[[60,110],[240,110],[60,196],[240,196],[150,205]].sort(()=>Math.random()-.5);this.parts=[0,1,2].map(i=>({i,x:at[i][0],y:at[i][1],a:Math.random()*TAU,on:true}));foes=foes.filter(f=>f.dead);for(let k=0;k<1+this.n;k++)foe('f',at[3+k%2][0]+k*9-4,at[3+k%2][1]-6)},
 touched(){if(this.got>0){this.got--;const p=this.parts[this.got];p.on=true;p.x=clamp(player.x+(Math.random()-.5)*130,46,254);p.y=clamp(player.y+(Math.random()-.5)*90,112,206);pop(player.x,player.y-36,'Dropped '+names[this.got].toLowerCase(),'#ff7a6d')}},
 step(dt){if(!this.parts.length)this.deal();if(this.shut>0){this.shut-=dt;if(this.shut<=0){this.n++;if(this.n===3)return endTrial(true);this.deal()}}if(pressed.act){pressed.act=false;swing()}stepPlayer(dt,R0);stepFoes(dt,R0)
  if(foes.length<1+this.n&&this.shut<=0){this.more=(this.more||0)+dt;if(this.more>3.2){this.more=0;foe('f',player.x<150?250:50,150)}}
  for(const p of this.parts){if(!p.on)continue;if(this.n){p.a+=dt*(.8+p.i*.2);p.x=clamp(p.x+Math.cos(p.a)*22*this.n*dt,44,256);p.y=clamp(p.y+Math.sin(p.a)*16*this.n*dt,112,208)}
   if(dist(p.x,p.y)<14){if(p.i===this.got){p.on=false;this.got++;sfx.coin();spit(p.x,p.y-6,14,cols[p.i],80);pop(p.x,p.y-20,names[p.i],cols[p.i])}else if(!(p.no>T)){p.no=T+1100;sfx.no();pop(p.x,p.y-20,names[this.got]+' first','#ffe27a')}}}
  if(this.got===3&&this.shut<=0&&dist(150,108)<34){this.shut=1.1;sfx.bell();shake(5);flash=.25;spit(150,92,34,cols,130,30);pop(150,66,'Verified','#88ffb5');for(const f of foes)hurtFoe(f,9,0)}},
 draw(t){box(0,0,300,240,'#191628');g.save();g.beginPath();g.rect(22,60,256,163);g.clip();for(let y=62;y<226;y+=16)for(let x=10+(y/16%2|0)*12;x<278;x+=24)frame(x,y,24,16,(x*7+y*3)%5?'#4b4a63':'#54536e','#35344a');g.restore();frame(18,20,264,42,'#6b4280');for(let x=24;x<276;x+=12){box(x,24,2,34,'#30192655');box(x+3,24,1,34,'#c79be044')}for(const y of [20,57])frame(18,y,264,6,'#4a2c5c');for(const x of [40,100,200,260]){tile('candelabra',x,52,36);warm(x,42,34,'#ffb75a',.35)}
  frame(18,60,5,166,wood);frame(277,60,5,166,wood);frame(18,222,264,5,wood)
  const ready=this.got===3;oval(150,104,36,12,'#22203a');frame(126,76,49,26,'#7d8597');box(128,78,45,4,'#c7ced9');const z=this.shut>.7?10:0;frame(134,54+z,33,18,'#5b6577');box(136,56+z,29,3,'#a9b1bf');box(147,40+z,7,14,'#a9b1bf');for(let i=0;i<3;i++){box(131+i*14,87,11,10,ink);box(132+i*14,88,9,8,this.got>i?cols[i]:'#35344a')}if(ready&&this.shut<=0){text('Bring them here',150,120,Math.sin(t/140)>0?'#88ffb5':cream,10)}
  const A=[[player.y,()=>drawPlayer(t)],...foes.map(f=>[f.y,()=>drawFoe(f,t)]),...this.parts.filter(p=>p.on).map(p=>[p.y,()=>{const y=p.y-7+Math.sin(t/260+p.i)*2,on=p.i===this.got;oval(p.x,p.y,8,2,'#1016');if(on)warm(p.x,y,30,cols[p.i],.5);frame(p.x-8,y-8,17,15,cream);box(p.x-6,y-6,13,3,cols[p.i]);for(let k=0;k<3;k++)box(p.x-6,y-1+k*2,11-k*2,1,'#8a7b93');text(names[p.i],p.x,y-12,on?cols[p.i]:'#a59fbd',9)}])];A.sort((a,b)=>a[0]-b[0]);for(const a of A)a[1]();for(let i=0;i<this.got;i++){const a=t/500+i*2.1;frame(player.x+Math.cos(a)*17-3,player.y-16+Math.sin(a)*6-3,7,7,cols[i])}bitsDraw()}}}

/* 3. UTCE: a real over. Read the bounce, time the swing, find the gap */
function over(){const plan=[[1.12,0],[.95,-3],[1.35,3],[.86,0],[1.16,-2],[.8,2]],men=[[-1.25,70],[-.62,86],[.12,60],[.7,84],[1.3,66]];return{ball:0,runs:0,out:0,ph:'ready',t:0,u:0,trail:[],lost:'The umpire calls a replay. Imani tosses you the ball again.',need:12,
 note(){return this.runs+' / '+this.need+' runs, '+(6-this.ball)+' balls left'},
 spot(u){const [,l]=plan[this.ball],z=u<.6?Math.sin(u/.6*Math.PI*.5+Math.PI/2)*22:Math.sin((u-.6)/.62*Math.PI)*11;return[lerp(154,150+l,u),lerp(72,197,u),Math.max(0,z)]},
 step(dt){this.t+=dt;const hit=press(),[mx]=moveInput()
  if(this.swingT>0)this.swingT-=dt
  if(this.ph==='ready'&&this.t>.85){this.ph='run';this.t=0}
  else if(this.ph==='run'&&this.t>.75){this.ph='fly';this.t=this.u=0;this.used=false;sfx.dash()}
  else if(this.ph==='fly'){const D=plan[this.ball][0];this.u=this.t/D;if(hit&&!this.used){this.used=true;this.swingT=.28;const e=(this.u-.88)*D,a=Math.abs(e);sfx.swing();if(a<.17){const ang=clamp(e/.17,-1,1)*.95+mx*.6;let r=a<.045?6:a<.085?4:a<.13?2:1;const man=men.some(m=>Math.abs(m[0]-ang)<.17);if(r<6&&man)r=Math.max(1,r/2);this.ph='hit';this.t=0;this.r=r;this.a=ang;this.runs+=r;sfx.bat();shake(r===6?6:3);hitStop=r===6?.12:.06;const [x,y,z]=this.spot(this.u);this.from=[x,y-z];spit(x,y-z,r*4,['#fff3b8','#ffd34a'],110)}}
   if(this.ph==='fly'&&this.u>1.02){const bowled=Math.abs(plan[this.ball][1])<9;this.ph='dead';this.t=0;this.r=0;if(bowled){this.out++;sfx.hurt();shake(5);spit(150,192,16,cream,110,30)}}}
  else if((this.ph==='hit'&&this.t>1.35)||(this.ph==='dead'&&this.t>1.15)){this.ball++;if(this.runs>=this.need)return endTrial(true);if(this.ball===6||this.out===2)return endTrial(false);this.ph='ready';this.t=.2}
  if(this.ph==='hit'&&this.runs>=this.need&&!this.cheer){this.cheer=true;sfx.spark()}},
 draw(t){box(0,0,300,240,'#2d7a46');for(let i=0;i<14;i++)box(i*22,0,11,240,'#338650');g.strokeStyle=cream;g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.ellipse(150,150,142,112,0,0,7);g.stroke();g.setLineDash([])
  for(let i=0;i<22;i++){const x=8+i*13.6,j=this.cheer||this.ph==='hit'&&this.r>=4?Math.abs(Math.sin(t/90+i))*7:Math.abs(Math.sin(t/600+i))*1.5;frame(x-4,20-j,9,9,['#3177b4','#c36b31','#50a358','#865fa4','#b54856','#e2a242'][i%6]);box(x-2,13-j,5,6,['#b96c41','#fcc087','#aa5e3f'][i%3]);box(x-3,11-j,7,3,['#432839','#784833','#ffd34a'][i%3])}box(0,28,300,5,wood);box(0,28,300,1,tan)
  for(let y=66;y<206;y++){const w=12+(y-66)*.075;box(150-w,y,w*2,1,(y*7)%11?'#e3c084':'#d4ae72')}for(const [y,w] of [[78,16],[186,26]])box(150-w,y,w*2,1,cream)
  for(const x of [-4,0,4]){box(150+x,64,2,10,cream);const fall=this.ph==='dead'&&Math.abs(plan[Math.min(5,this.ball)][1])<9;box(150+x+(fall?x*this.t*6:0),190-(fall?Math.sin(Math.min(1,this.t*2)*3)*10:0),2,14,cream)}
  for(const [a,r] of men){const x=145+Math.sin(a)*r*1.35,y=184-Math.cos(a)*r;oval(x,y,7,2,'#1b4d33');frame(x-4,y-12,9,9,'#4f79c9');box(x-3,y-18,7,6,'#c98a5a');box(x-4,y-20,9,3,'#24427e');box(x-3,y-4,3,4,cream);box(x+1,y-4,3,4,cream)}
  const by=this.ph==='run'?lerp(44,66,this.t/.75):this.ph==='ready'?44:66,arm=this.ph==='run'?this.t*14:0;oval(160,by,7,2,'#1b4d33');frame(155,by-13,11,10,'#aa4350');box(157,by-20,7,7,'#aa5e3f');box(156,by-22,9,3,ink);box(160+Math.cos(arm)*8,by-15+Math.sin(arm)*8,3,3,'#aa5e3f')
  facing='right';hero(137,192,0);const k=this.swingT>0?1-this.swingT/.28:-1,a=k<0?-1.15:lerp(-1.6,1.4,k);for(let r=7;r<22;r++)box(142+Math.sin(a)*r*(k<0?.4:1),180-Math.cos(a)*r*.9,3,3,r<11?wood:'#f0cf8c')
  if(this.ph==='fly'){const [x,y,z]=this.spot(Math.min(1.05,this.u)),D=plan[this.ball][0],q=clamp((.88-this.u)/.88,0,1);oval(x,y,3,1,'#0006');oval(x,y-z,3,3,'#8c1f2c');oval(x-1,y-z-1,1,1,'#ff9a8a');g.strokeStyle=q*D<.09&&this.u<.98?'#ffe27a':'#ffffffaa';g.lineWidth=2;g.beginPath();g.ellipse(147,182,10+q*46,6+q*28,0,0,7);g.stroke()}
  if(this.ph==='hit'){const s=Math.min(1,this.t/1.1),L=this.r===6?215:this.r===4?165:this.r===2?92:58,x=this.from[0]+Math.sin(this.a)*L*s*1.2,y=this.from[1]-Math.cos(this.a)*L*s,z=this.r===6?Math.sin(s*2.6)*60:0;oval(x,y,3,1,'#0006');oval(x,y-z,3+z/30,3+z/30,'#c0303c');text(this.r===6?'SIX!':this.r===4?'FOUR!':this.r+(this.r>1?' runs':' run'),150,120,this.r>=4?'#ffe27a':cream,this.r>=4?26:16)}
  if(this.ph==='dead')text(Math.abs(plan[Math.min(5,this.ball)][1])<9?'Bowled':'Missed',150,120,'#ff9a8a',20)
  frame(100,36,100,20,'#134536','#0c2b22');text(this.runs+' / '+this.need,150,51,'#ffe27a',14);for(let i=0;i<6;i++)oval(212+i*9,46,3,3,i<this.ball?'#8fdb5f':i===this.ball?'#ffe27a':'#1d5a3b');for(let i=0;i<2;i++)heartAt(70+i*11,46,i>=this.out);bitsDraw()}}}

/* 4. Portfolio: structure, style, behaviour. Stack it straight */
function stack(){const kinds=[['HTML','#c36b31','#ef9b52'],['CSS','#2f73b8','#7cc0e8'],['JS','#d49a1d','#ffe27a']];return{pile:[{x:150,w:70}],fall:null,w:62,hp:3,sway:0,cy:0,lost:'The tower slumps. Suri hands you a new set of beams.',
 note(){return 'Floor '+Math.min(9,this.pile.length)+' of 9'},hook(){const n=this.pile.length;return 150+Math.sin(this.sway)*(80-Math.min(24,n*3))},
 step(dt){const n=this.pile.length;this.sway+=dt*(1.3+n*.1);this.cy=lerp(this.cy,Math.max(0,(n-5)*17),1-Math.exp(-dt*5));const hit=press();if(this.done){this.done-=dt;if(this.done<=0)endTrial(true);return}
  if(hit&&!this.fall){this.fall={x:this.hook(),y:62-0,v:60};sfx.ok()}
  if(this.fall){const f=this.fall,top=208-n*17+this.cy;f.v+=620*dt;f.y+=f.v*dt;if(f.y>=top){const b=this.pile[n-1],d=f.x-b.x,o=(b.w+this.w)/2-Math.abs(d);if(o<9){this.hp--;f.gone=true;sfx.no();shake(4);if(this.hp<=0)return endTrial(false);this.fall=null;pop(150,110,'Missed','#ff7a6d')}else{const good=Math.abs(d)<5;let w=this.w,x=f.x;if(good){x=b.x;w=Math.min(66,this.w+3);sfx.lamp();pop(x,top-14,'Perfect','#88ffb5');spit(x,top,18,['#ffe27a','#fff'],110,20)}else{const l=Math.max(f.x-this.w/2,b.x-b.w/2),r=Math.min(f.x+this.w/2,b.x+b.w/2);w=Math.max(24,r-l);x=(l+r)/2;sfx.hit();spit(f.x+Math.sign(d)*this.w/2,top+8,12,kinds[(n-1)%3][2],70)}this.pile.push({x,w,k:(n-1)%3});this.w=w;shake(2);this.fall=null;if(this.pile.length===10){this.done=1.5;sfx.spark();spit(x,top-10,50,['#ff6b78','#ffe27a','#fff'],150,40)}}}}},
 draw(t){for(let i=0;i<24;i++)box(0,i*10,300,10,['#10122f','#141636','#191a40','#201f4b','#282455','#322a5e'][Math.min(5,i>>2)]);const c=this.cy;for(let i=0;i<60;i++)box(hash(i,1)*300,(hash(i,2)*300+c*.25)%240,1,1,'#fef4e088')
  for(let x=0;x<300;x+=2){const y=176+Math.sin(x/21)*6+Math.sin(x/9)*3+c*.5;box(x,y,2,240-y,'#241f45');const z=196+Math.sin(x/33+2)*5+c*.8;box(x,z,2,Math.max(0,240-z),'#1a1636')}for(const x of [30,66,232,268]){const y=206+c*.8;frame(x-9,y-12,19,13,'#3a2b4c');for(let j=0;j<8;j++)box(x-11+j,y-13-j,23-j*2,1,'#6b3a4e');box(x-3,y-8,3,4,'#ffcd68')}
  const Y=i=>208-i*17+c;frame(96,Y(0)+17,108,30,wood);box(98,Y(0)+19,104,3,tan)
  this.pile.forEach((p,i)=>{if(i===0){frame(p.x-p.w/2,Y(0),p.w,17,'#7d8597');box(p.x-p.w/2+2,Y(0)+2,p.w-4,3,'#c7ced9');return}this.block(p.x,Y(i),p.w,p.k,i,t)})
  const h=this.hook(),k=this.pile.length-1;if(!this.done&&!this.fall){for(let j=0;j<46;j+=3)box(lerp(150,h,j/46),j,2,2,'#c7ced9');frame(h-5,44,11,6,'#9aa3b3');for(let j=0;j<12;j++){box(h-j*2,50+j,2,1,cream);box(h+j*2,50+j,2,1,cream)}this.block(h,62,this.w,k%3,k,t);const b=this.pile[k];for(let y=84;y<Y(k)-2;y+=7)box(h,y,1,3,'#ffffff44')}
  if(this.fall)this.block(this.fall.x,this.fall.y,this.w,k%3,k,t);if(this.done){const p=this.pile[9];warm(p.x,Y(9)-8,70,'#ff6b78',.8);anim('flame',p.x,Y(9)-14,38,t)}
  lives(this.hp);bitsDraw();for(let i=0;i<9;i++)frame(286,214-i*11,8,9,i<this.pile.length-1?kinds[i%3][1]:'#252244')},
 block(x,y,w,k,i,t){const [n,a,b]=kinds[k];x=round(x-w/2);w=round(w);frame(x,y,w,17,a);box(x+1,y+1,w-2,2,b);box(x+1,y+14,w-2,2,'#00000033');for(let u=x+4;u<x+w-6;u+=9){frame(u,y+5,6,8,k===1?'#b1e4de':k===2?'#fff3b8':'#7a4427');if(k===2)box(u+2,y+7,2,4,Math.sin(t/90+u)>0?'#ff7b2d':'#ffd34a')}if(w>30){const m=n.length*6+6;box(x+w/2-m/2,y+4,m,10,a);text(n,x+w/2,y+12,cream,9)}}}}

/* 5. The lighthouse: the boat goes where you point the light */
function beam(){const rocks=[],L=2700;let y=320;let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};let gap=0,row=0;while(y<L-250){const p=y/L;gap=clamp(gap+(r()<.5?-1:1)*(34+r()*42),-72,72);for(const k of [-1,1]){const n=1+Math.floor(r()*2);for(let i=0;i<n;i++)rocks.push({x:gap+k*(52-p*15+i*36+r()*12),y:y+(r()-.5)*22,s:.75+r()*.5})}y+=150-p*22+r()*20}
 return{x:0,v:0,aim:0,y:0,hull:3,safe:0,rocks,L,lost:'The bell fades back into the mist. But it is still ringing.',note(){return Math.round(clamp(this.y/L,0,1)*100)+'% of the way home'},
 step(dt){const [mx]=moveInput();this.aim=clamp(this.aim+mx*230*dt,-118,118);if(stick.point!=null)this.aim=lerp(this.aim,clamp(stick.point,-118,118),1-Math.exp(-dt*7));const drift=Math.sin(this.y/310)*12;this.v=lerp(this.v,clamp((this.aim-this.x)*2.6,-112,112),1-Math.exp(-dt*4.4));this.x=clamp(this.x+(this.v+drift)*dt,-130,130);this.y+=dt*(58+this.y/L*22);this.safe-=dt
  for(const k of rocks)if(this.safe<=0&&Math.abs(k.x-this.x)<8+9*k.s&&Math.abs(k.y-this.y)<5+6*k.s){this.hull--;this.safe=2;this.v=-this.v;this.x+=Math.sign(this.x-k.x||1)*12;shake(8);sfx.hurt();sfx.splash();spit(W/2+this.x,this.by(),24,['#d7fbff','#8b4a2b'],110,30);if(this.hull<=0)return endTrial(false)}
  if(Math.random()<dt*.35)sfx.bell();if(this.y>L)endTrial(true)},
 by(){return round(H*(H>W?.47:.34))},
 full(t){const cx=W/2,by=this.by(),S=yy=>by+(yy-this.y);box(0,0,W,H,'#0b1230');for(let j=0;j<130;j++){const x=hash(j,1)*W,yy=((hash(j,2)*H-this.y*1+Math.sin(t/700+j)*3)%H+H)%H;box(x,yy,4+hash(j,3)*12,1,'#1d3a63')}
  const ex=cx+this.aim,sy=H+26,ends=[];for(const e of [-1,1]){const dx=ex-cx,dy=by-sy,m=Math.hypot(dx,dy),k=1.75;ends.push([cx+dx*k+e*46*(m/200+.6),sy+dy*k])}
  const inBeam=(x,yy)=>{const f=(sy-yy)/(sy-by),mid=cx+(ex-cx)*f;return Math.abs(x-mid)<8+27*f&&yy<sy};g.globalCompositeOperation='lighter';for(const [w,a] of [[1,.10],[.6,.12],[.25,.14]]){g.fillStyle='#ffe9a0';g.globalAlpha=a;const m0=(ends[0][0]+ends[1][0])/2,h=(ends[1][0]-ends[0][0])/2*w;g.beginPath();g.moveTo(cx-6*w,sy);g.lineTo(m0-h,ends[0][1]);g.lineTo(m0+h,ends[0][1]);g.lineTo(cx+6*w,sy);g.fill()}g.globalAlpha=1;g.globalCompositeOperation='source-over'
  for(let j=0;j<60;j++){const x=hash(j,11)*W,yy=((hash(j,12)*H-this.y*1)%H+H)%H;if(inBeam(x,yy))box(x,yy,6,1,'#9fd8e8aa')}
  for(const k of rocks){const x=cx+k.x,yy=S(k.y);if(yy<-24||yy>H+24)continue;const lit=inBeam(x,yy)||Math.hypot(x-cx-this.x,yy-by)<34;g.globalAlpha=lit?1:.34;oval(x,yy+4,14*k.s,4*k.s,lit?'#d7fbff':'#1d3a63');oval(x,yy-3,11*k.s,round(8*k.s),'#0a0d20');oval(x,yy-3,11*k.s-1,round(8*k.s)-1,lit?'#8b93a8':'#28325a');if(lit){oval(x-2,yy-6*k.s,6*k.s,round(3*k.s),'#c7ced9')}g.globalAlpha=1}
  const home=S(this.L+60);if(home<H+80){box(0,home,W,H,'#5fae4c');box(0,home,W,10,'#f6dc9f');box(0,home-2,W,2,'#d7fbff');for(let y=home-34;y<home+10;y+=5)frame(cx-12,y,25,6,'#ba6839',wood)}
  for(let i=0;i<8;i++)for(const s of [-1,1]){const yy=S(L*(i+1)/9),x=cx+s*(Math.min(W/2-8,158)),on=this.y>L*(i+.6)/9;if(yy<-10||yy>H+10)continue;if(on)warm(x,yy-14,36,'#ff9a3d',.5);oval(x,yy+1,12,4,'#223');oval(x,yy,11,3,'#4c5a3a');post(x,yy,on)}
  if(!(this.safe>0&&Math.floor(t/80)%2))drawBoat(cx+this.x,by+Math.sin(t/300)*1.6,t);warm(cx+this.x-7,by-10,34,'#ffb75a',.5);rainy>.1&&rainDraw2(t);bitsDraw()
  const w=Math.min(150,W-120),px=cx-w/2;frame(px,H-18,w,7,'#292640');box(px+1,H-17,(w-2)*clamp(this.y/L,0,1),5,'#ffd34a');for(let i=0;i<3;i++)heartAt(px-34+i*10,H-14,i<this.hull)}}}
function rainDraw2(t){const x=cam.x,y=cam.y;cam.x=cam.y=0;rainDraw(t);cam.x=x;cam.y=y}
function stepTrial(dt){if(!trial||trial.over||locked())return;trial.age+=dt;cam.shake=Math.max(0,cam.shake-dt*18);trial.step(dt)}
function paintTrial(t){if(trial.full){g=ctx;g.save();g.translate(round((Math.random()-.5)*cam.shake),round((Math.random()-.5)*cam.shake));trial.full(t);g.restore();if(flash>0){g.globalAlpha=flash;box(0,0,W,H,'#fff');g.globalAlpha=1}}else stage(()=>{trial.draw(t);if(trial.j===0)bitsDraw()},'#120e1c')}
