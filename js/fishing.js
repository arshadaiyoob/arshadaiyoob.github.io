/* Fishing. You see the water from the side, pick a fish, tempt it, then bring it in without snapping the line.
   Everything in the water is measured 0 to 100: x is how far out, d is how deep. */
const fishes=[
 {name:'Silver minnow',home:1,price:5,cm:[6,12],style:'eager',pull:.1,sta:.35,run:[.35,.5],deep:[8,34],w:3,len:15,tall:6,c:['#5d8fb8','#a9d6ee','#f1fbff'],tail:'fork',clue:'Swims near the top and bites at anything.'},
 {name:'River carp',home:1,price:7,cm:[30,70],style:'still',nibs:2,pull:.5,sta:.9,run:[.8,1.2],deep:[62,86],w:2.4,len:31,tall:14,c:['#7a4a2c','#c98f56','#f2d49a'],tail:'fan',fin:[.3,.75,4],mark:'scale',clue:'Feeds near the bottom. Keep the lure still.'},
 {name:'Sun perch',home:1,price:10,cm:[14,30],style:'still',nibs:1,pull:.52,sta:.75,run:[.8,1.1],deep:[34,62],w:2.2,len:21,tall:13,c:['#b8641f','#ffb339','#ffe9a0'],tail:'fan',fin:[.25,.85,4],mark:'bars',mc:'#8a4a1c',clue:'Hangs at middle depth. Keep the lure still.'},
 {name:'Rainbow trout',home:1,price:14,cm:[25,55],style:'chase',pull:.62,sta:.95,run:[.7,1.1],leap:true,deep:[20,52],w:1.8,rain:2.4,len:29,tall:11,c:['#3f7f78','#78ceb3','#eafbe9'],tail:'fork',fin:[.4,.65,3],mark:'band',mc:'#f0788c',clue:'Chases a moving lure. Likes the rain.'},
 {name:'Golden koi',home:1,price:21,cm:[35,75],style:'shy',nibs:2,pull:.66,sta:1,run:[.8,1.2],deep:[26,70],w:1.1,len:32,tall:13,c:['#f66c2e','#ff9448','#fff2dc'],tail:'veil',fin:[.3,.7,4],mark:'patch',mc:'#fff6e6',clue:'Scares easily. Drop the lure short of it and wait.'},
 {name:'Moonfin',home:1,price:30,cm:[40,80],style:'shy',nibs:2,pull:.72,sta:1.15,run:[.8,1.3],deep:[40,82],w:1.3,only:'night',glow:'#b59afc',len:34,tall:17,c:['#6f55c9','#b59afc','#f0e8ff'],tail:'veil',fin:[.15,.85,8],mark:'dots',mc:'#fff',clue:'Only comes out at night, and scares easily.'},
 {name:'Harbor sardine',home:0,price:4,cm:[12,22],style:'eager',pull:.12,sta:.35,run:[.35,.5],deep:[8,36],w:3,len:17,tall:6,c:['#2f6a94','#8fc3dc','#f4fbff'],tail:'fork',mark:'dots',mc:'#2b5674',clue:'Swims in a crowd near the top. Not fussy.'},
 {name:'Parrotfish',home:0,price:12,cm:[25,50],style:'still',nibs:2,pull:.55,sta:.85,run:[.8,1.1],deep:[48,82],w:2.2,only:'day',len:28,tall:15,c:['#1f9aa0','#3fd0bd','#ffd06a'],tail:'fan',fin:[.2,.85,3],mark:'cheek',mc:'#ff7fa8',clue:'Out by day, asleep at night. Keep the lure still.'},
 {name:'Lanternfish',home:0,price:22,cm:[8,15],style:'still',nibs:1,pull:.56,sta:.75,run:[.8,1.1],deep:[60,88],w:2,only:'night',glow:'#7fe6ff',len:19,tall:11,c:['#26345f','#3f5796','#8fa8e0'],tail:'fork',fin:[.3,.7,3],mark:'lights',mc:'#9ff3ff',clue:'Look for its light in deep water, after dark.'},
 {name:'Barramundi',home:0,price:18,cm:[50,110],style:'still',nibs:2,pull:.7,sta:1.2,run:[.85,1.3],deep:[56,86],w:1.8,len:39,tall:16,c:['#56684f','#9fb3a2','#f1f3e2'],tail:'fan',fin:[.3,.8,5],mark:'scale',clue:'Waits near the bottom. Heavy, so let it run.'},
 {name:'Giant trevally',home:0,price:26,cm:[60,130],style:'chase',pull:.85,sta:1.5,run:[.9,1.3],deep:[22,60],w:1.2,len:42,tall:20,c:['#47566e','#a8b8c8','#f3f7fa'],tail:'fork',fin:[.35,.8,5],clue:'Chases a moving lure, then runs hard.'},
 {name:'Sailfish',home:0,price:60,cm:[170,290],style:'chase',pull:1,sta:2,run:[.9,1.4],leap:true,deep:[10,34],far:58,w:.42,len:62,tall:14,c:['#1f3f8f','#5f8fd8','#eef4ff'],tail:'fork',fin:[.22,.86,13],mark:'sail',mc:'#27479c',bill:12,clue:'Rare, far out and fast. Keep the lure moving.'}]
const fishId=i=>i<6?i+3:i+14
const mixed=(a,b,k)=>{const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),p=h(a),q=h(b);return '#'+p.map((v,i)=>Math.round(lerp(v,q[i],clamp(k,0,1))).toString(16).padStart(2,'0')).join('')}

/* ---------- the fish, drawn once per size, facing right ---------- */
const fishPics={}
function fishArt(k,z=1){const key=k+'_'+z.toFixed(2);return fishPics[key]??=(()=>{const S=fishes[k],L=Math.max(9,round(S.len*z)),tall=Math.max(5,round(S.tall*z)),tl=Math.max(3,round(L*(S.tail==='veil'?.34:.24))),bill=S.bill?round(S.bill*z):0,fh=S.fin?Math.max(2,round(S.fin[2]*z)):0,w=L+bill+4,mid=fh+2+(tall>>1),h=mid+(tall>>1)+Math.max(3,round(tall*.28))+3,c=document.createElement('canvas'),old=g;c.width=w;c.height=h;g=c.getContext('2d')
 const [top,main,belly]=S.c,dark0=mixed(top,'#1b1426',.35),B=L-tl+1,half=u=>Math.max(1,tall/2*Math.max(.24*(1-u)+.1,Math.sin(Math.PI*Math.min(1,.1+.9*u**.82))**.72))
 for(let j=0;j<tl;j++){const u=1-j/tl,s=S.tail==='fork'?tall*(.16+.5*u):S.tail==='fan'?tall*(.18+.34*u):tall*(.2+.62*u);for(let y=-round(s);y<=round(s);y++){if(S.tail==='fork'&&Math.abs(y)<(u-.45)*tall*.62)continue;if(S.tail==='veil'&&u>.55&&(y+j)%4===0)continue;box(2+j,mid+y,1,1,Math.abs(y)>s*.7?top:main)}}
 if(S.fin){const [a,b]=S.fin;for(let i=0;i<B;i++){const u=i/B;if(u<a||u>b)continue;const f=S.mark==='sail'?Math.sin((u-a)/(b-a)*Math.PI*.82+.42):Math.sin((u-a)/(b-a)*Math.PI*.7+.5),y=Math.max(1,round(fh*f));for(let q=0;q<y;q++)box(1+tl+i,mid-round(half(u))-q-1,1,1,S.mark==='sail'?(i%4===0?dark0:q%5===3?'#7fa8ee':S.mc):q===y-1?dark0:top)}}
 for(let i=0;i<B;i++){const u=i/B,H=half(u);for(let y=-round(H);y<=round(H);y++){const v=(y+H)/(2*H);box(1+tl+i,mid+y,1,1,v<.3?top:v<.64?main:belly)}
  if(S.mark==='bars'&&i%5===2&&u>.12&&u<.7)box(1+tl+i,mid-round(H),1,round(H*1.25),S.mc)
  if(S.mark==='band')box(1+tl+i,mid,1,Math.max(1,round(tall*.16)),S.mc)
  if(S.mark==='scale'&&u>.12&&u<.72)for(let y=-round(H)+1;y<H*.5;y+=3)if((i+(y&1)*2)%4===0)box(1+tl+i,mid+y,1,1,mixed(main,top,.55))
  if(S.mark==='patch'&&(u>.24&&u<.42||u>.62&&u<.76))box(1+tl+i,mid-round(H),1,round(H*(1+.4*Math.sin(i))),S.mc)
  if(S.mark==='dots'&&u>.14&&u<.74&&i%4===1)box(1+tl+i,mid-round(H*.25)+(i%8===1?1:-1),1,1,S.mc)
  if(S.mark==='lights'&&i%3===1&&u>.1)box(1+tl+i,mid+round(H*.55),1,1,S.mc)
  if(S.mark==='cheek'&&u>.7&&u<.84)box(1+tl+i,mid-round(H*.1),1,round(H*.7),S.mc)}
 const ex=1+tl+round(B*.84),ey=mid-Math.max(1,round(tall*.12)),big=tall>9;box(ex,ey,big?3:2,big?3:2,'#fff');box(ex+1,ey+(big?1:0),big?2:1,big?2:1,'#1b1426');box(1+tl+round(B*.93),mid+round(tall*.14),Math.max(1,round(B*.06)),1,dark0)
 const px0=1+tl+round(B*.56),fl=Math.max(2,round(tall*.36));for(let q=0;q<fl;q++)box(px0-q,mid+round(tall*.16)+q,Math.max(1,fl-q),1,q===fl-1?dark0:top);for(let q=0;q<Math.max(2,round(tall*.24));q++)box(1+tl+round(B*.34)-q,mid+round(half(.34))+q,Math.max(2,round(B*.12))-q,1,top)
 if(bill)for(let q=0;q<bill;q++)box(1+L+q,mid+1,1,q<bill*.5?2:1,dark0)
 const o=document.createElement('canvas');o.width=w;o.height=h;const k2=o.getContext('2d');for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])k2.drawImage(c,a,b);k2.globalCompositeOperation='source-in';k2.fillStyle='#17132a';k2.fillRect(0,0,w,h);k2.globalCompositeOperation='source-over';k2.drawImage(c,0,0);g=old;o.mid=mid;o.nose=w-3;return o})()}
/* Drawn in thin slices so the tail swings */
function drawFish(k,z,x,y,dir,t,quick=1,turn=0){const a=fishArt(k,z),w=a.width,m=w/2;g.save();g.translate(round(x),round(y));if(dir<0)g.scale(-1,1);if(turn)g.rotate(turn);g.imageSmoothingEnabled=false;for(let i=0;i<w;i+=2){const off=calmMotion?0:Math.sin(t/130*quick+i*.22)*(1-i/w)**1.4*2.4;g.drawImage(a,i,0,2,a.height,round(i-m),round(off-a.mid),2,a.height)}g.restore()}
const sizeStep=o=>[.86,1,1.16][o.big<.34?0:o.big<.8?1:2]

/* ---------- what is happening ---------- */
const fishing={state:'idle',held:false,power:0,t:0,place:1,school:[],lure:null,fight:null,glint:null,bits:[],note:'',noteT:0,due:0,log:false,idle:0},waterEl=$('#lake'),castBtn=$('#cast'),pierNames=['Harbor pier','Wildwood pond']
const rodLv=()=>eco.levels[0]||0,reachOf=()=>76+rodLv()*12,landing=p=>14+p*(reachOf()-14),between=(a,b)=>a+Math.random()*(b-a)
function makeFish(kind,x,d){const S=fishes[kind],big=Math.random()**1.7;return{kind,x:x??between(S.far||24,106),d:d??between(...S.deep),dir:Math.random()<.5?-1:1,tx:null,td:0,rest:Math.random()*2,big,cm:Math.round(lerp(S.cm[0],S.cm[1],big)),nib:0,nt:0,flee:0,cool:0,keen:0,p:Math.random()*900}}
function newFish(x){const N=night(),pool=fishes.map((S,k)=>S.home!==fishing.place||S.only&&(S.only==='night')!==N?0:S.w*(S.rain&&rainy>.3?S.rain:1));let r=Math.random()*pool.reduce((a,b)=>a+b),k=0;while((r-=pool[k])>0)k++;return makeFish(k,x)}
function newGlint(){fishing.glint=Math.random()<.55?{x:between(26,72),what:Math.random()<.55?'coins':Math.random()<.7?'bottle':'boot'}:null}
const crowd=()=>lakeView.w<260?5:7
function startFishing(){goal=null;keys.clear();stick.on=false;const F=fishing;F.place=dist(piers[0].x,piers[0].y)<dist(piers[1].x,piers[1].y)?0:1;Object.assign(F,{state:'idle',held:false,power:0,t:0,lure:null,fight:null,bits:[],note:'',noteT:0,due:0,idle:0,got:null});closeLog(true);$('#catch').hidden=true
 if(!rod.open)rod.showModal();lakeFit();F.school=Array.from({length:crowd()},()=>newFish());newGlint();pierLine();castBtn.focus({preventScroll:true});tellLine()}
function pierLine(){const n=eco.caught.filter(Boolean).length;$('#pierZone').textContent=pierNames[fishing.place];$('#species').textContent=[night()?'Night':'Day',rainy>.3&&'rain'].filter(Boolean).join(', ')+' · '+n+' of 12 found'}
function toIdle(note='',secs=2.6){const F=fishing;F.state='idle';F.t=0;F.lure=null;F.fight=null;F.power=0;F.note=note;F.noteT=note?secs:0;F.idle=0}
function fishPress(){const F=fishing;if(F.held||F.log)return;F.held=true;Snd.start()
 if(F.state==='idle'){F.state='charge';F.t=0;F.power=0;F.latch=false;F.noteT=0}
 else if(F.state==='bite')hookFish(F.biter)
 else if(F.state==='sink'){for(const o of F.school)if(o.nib)scare(o,'You moved, and it swam off.')}
 else if(F.state==='card'&&F.t>.45){$('#catch').hidden=true;toIdle()}}
function fishRelease(){const F=fishing;if(!F.held)return;F.held=false;if(F.state==='charge'){if(F.t<.12&&!F.latch){F.latch=true;return}F.state='fly';F.t=0;F.goal=landing(F.power);sfx.swing()}}
function scare(o,note){o.flee=1.3;o.cool=5;o.nib=0;o.keen=0;o.dir=1;if(note){fishing.note=note;fishing.noteT=2.4}}
function hookFish(o){const F=fishing;F.state='fight';F.t=0;o.nib=0;F.lure={x:o.x,d:o.d,still:0};F.fight={fish:o,ten:.3,sta:o.loot?0:1,run:0,next:between(.7,1.3),slack:0,red:0,leap:0};for(const q of F.school)if(q!==o)q.keen=q.nib=0;Snd.tone('triangle',300,.18,.2,620);shakeLake(3)}
function lost(note){const F=fishing,o=F.fight?.fish||F.biter;if(o&&!o.loot)scare(o);sfx.no();toIdle(note,3)}
const shakeLake=n=>{if(!calmMotion)fishing.shake=Math.max(fishing.shake||0,n)}
const bottles=['“If found, return to Arshad. LinkedIn is the quickest way.”','“HTML, CSS, JavaScript. The whole island floats on it.”','“By night I build little tools. This one is a bottle.”','“A cart that is nearly right is wrong.” It smells of flour.']
function landed(){const F=fishing,o=F.fight.fish;F.state='card';F.t=0;let title,line1,line2='',tag=''
 if(o.loot){F.glint=null;F.due=0;if(o.loot==='coins'){const n=Math.round(between(8,18));eco.coins+=n;title='A pouch of coins';line1=n+' coins, a little wet.'}else if(o.loot==='bottle'){eco.coins+=3;title='A note in a bottle';line1=bottles[Math.floor(Math.random()*4)];line2='And three coins.'}else{title='An old boot';line1='Left foot. The other one is still out there.'}sfx.coin()}
 else{const k=o.kind,S=fishes[k],first=!eco.caught[k],record=!first&&eco.best[k]>0&&o.cm>eco.best[k],bonus=first?S.price:record?Math.ceil(S.price/2):0;eco.fish[k]++;eco.caught[k]++;eco.best[k]=Math.max(eco.best[k],o.cm);eco.coins+=bonus;F.school=F.school.filter(q=>q!==o);title=S.name;line1=o.cm+' cm';tag=first?'New in your log':record?'Your record':'';line2='Sells for '+S.price+' coins.'+(bonus?' Bonus: '+bonus+' coins.':'');first||record?sfx.spark():sfx.lamp()}
 persist();pierLine();const c=$('#catchPic'),old=g;c.width=88;c.height=46;g=c.getContext('2d');g.imageSmoothingEnabled=false;if(o.loot)lootArt(o.loot,44,30,2);else{const a=fishArt(o.kind,sizeStep(o)*1.15);g.drawImage(a,Math.round(44-a.width/2),Math.round(24-a.mid))}g=old
 $('#catchTag').textContent=tag;$('#catchTag').hidden=!tag;$('#catchName').textContent=title;$('#catchSize').textContent=line1;$('#catchWorth').textContent=line2;$('#catch').hidden=false;F.got=o}
function lootArt(what,x,y,k=1){g.save();g.translate(round(x),round(y));g.scale(k,k);if(what==='coins'){oval(0,-4,6,5,ink);oval(0,-4,5,4,'#a5673c');box(-3,-10,6,3,ink);box(-2,-9,4,1,'#ffd34a');box(-2,-6,4,3,'#ffd34a')}else if(what==='bottle'){frame(-3,-9,7,10,'#7fd6b0');frame(-1,-13,3,5,'#c98a4c');box(-1,-6,3,5,cream)}else{frame(-4,-10,6,9,'#7a4c33');frame(-4,-4,11,5,'#7a4c33');box(-3,0,9,1,'#3a2422')}g.restore()}

/* ---------- one tick ---------- */
function stepFishing(dt){const F=fishing;if(F.log)return;F.t+=dt;F.idle+=dt;if(F.noteT>0)F.noteT-=dt;if(F.shake>0)F.shake=Math.max(0,F.shake-dt*14)
 for(const b of F.bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=(b.g??150)*dt;b.life-=dt}F.bits=F.bits.filter(b=>b.life>0)
 if(F.state==='charge'){F.power=(1-Math.cos(F.t*2.5))/2}
 else if(F.state==='fly'&&F.t>=.55){F.state='sink';F.t=0;F.lure={x:F.goal,d:2,still:0,go:0};F.quiet=0;Snd.hiss(.25,.14,900,.6);splashAt(F.goal,9);for(const o of F.school)if(fishes[o.kind].style==='shy'&&Math.abs(o.x-F.goal)<10)scare(o,'The splash scared it.')}
 else if(F.state==='sink')stepLure(dt)
 else if(F.state==='bite'){const o=F.biter;F.lure.x=o.x;F.lure.d=o.d=Math.min(96,o.d+4*dt);if(F.t>1.05+rodLv()*.25)lost('Too slow. It took the bait.')}
 else if(F.state==='fight')stepFight(dt)
 else if(F.state==='land'&&F.t>=.8)landed()
 if(F.state==='card')F.lure=null
 for(const o of F.school)if(!(F.fight&&F.fight.fish===o)&&!(F.state==='bite'&&F.biter===o))stepFish(o,dt)
 F.school=F.school.filter(o=>o.x<118);if(F.school.length<crowd()&&(F.due+=dt)>2.4){F.due=0;F.school.push(newFish(111))}if(!F.glint&&Math.random()<dt/40)newGlint()
 tellLine()}
function stepLure(dt){const F=fishing,L=F.lure;F.quiet=(F.quiet||0)+dt;if(F.held){L.x-=11*dt;L.d=Math.max(3,L.d-21*dt);L.still=0;L.go=.7;click(dt)}else{L.d=Math.min(94,L.d+12*dt);L.still+=dt;L.go=Math.max(0,(L.go||0)-dt)}if(F.school.some(o=>o.keen||o.nib))F.quiet=0
 if(L.x<=9)return toIdle();if(F.glint&&L.d>=88&&Math.abs(L.x-F.glint.x)<4.5){hookFish({loot:F.glint.what,x:L.x,d:L.d,kind:0,big:0,dir:-1});F.note='Something heavy.';F.noteT=1.6}}
let clickT=0;const click=dt=>{if((clickT-=dt)<=0){clickT=.075;Snd.tone('square',1500,.012,.018)}}
function stepFish(o,dt){const F=fishing,S=fishes[o.kind],L=F.lure;o.p+=dt*1000;o.cool=Math.max(0,o.cool-dt)
 if(o.flee>0){o.flee=Math.max(0,o.flee-dt);o.x+=o.dir*42*dt;o.d=clamp(o.d+8*dt,5,92);o.tx=null;return}
 const go=(x,d,v)=>{const a=x-o.x,b=(d-o.d)*.6,m=Math.hypot(a,b);if(Math.abs(a)>.6)o.dir=Math.sign(a);const s=Math.min(1,v*dt/(m||1));o.x+=a*s;o.d+=(d-o.d)*s;return m<1.6}
 if(F.state==='sink'&&L&&!o.cool&&!F.school.some(q=>q!==o&&q.nib)||o.nib){const far=Math.hypot(L?L.x-o.x:99,L?(L.d-o.d)*.6:99),moving=(L?.go||0)>0,ok=S.style==='chase'?moving:S.style==='eager'||L&&L.still>(o.keen||o.nib?.05:S.style==='shy'?1.5:.36),sees=S.style==='chase'?34:S.style==='shy'?22:28
  if(F.state!=='sink'||!L){o.nib=o.keen=0;return}
  if(o.nib){o.dir=Math.sign(L.x-o.x)||o.dir;go(L.x-o.dir*.6,L.d,30);o.nt-=dt;if(o.nt<=0){if(--o.nib<=0)return biteNow(o);o.nt=between(.5,.85);F.tug=.16;Snd.tone('triangle',720,.05,.07,520)}return}
  if(ok&&far<(o.keen?sees*1.5:sees)){if(!o.keen){o.keen=1;o.wait=S.style==='shy'?.7:.25}if(o.wait>0){o.wait-=dt;o.dir=Math.sign(L.x-o.x)||o.dir;return}if(go(L.x,L.d,S.style==='chase'?30:S.style==='eager'?24:17)){if(S.style==='chase'||S.style==='eager'&&Math.random()<.6)return biteNow(o);o.nib=(S.nibs||1)+1;o.nt=.01}return}
  if(o.keen){o.keen=0;o.cool=S.style==='chase'?.5:1.1}}
 else o.keen=0
 if(o.rest>0){o.rest-=dt;o.d+=Math.sin(o.p/600)*dt*1.5;return}
 if(o.tx==null){o.tx=between(S.far||18,108);o.td=between(...S.deep)}if(go(o.tx,o.td,S.style==='chase'?13:S.style==='eager'?10:6)){o.tx=null;o.rest=between(.4,2.6)}}
function biteNow(o){const F=fishing;o.nib=o.keen=0;F.biter=o;if(F.held)return hookFish(o);F.state='bite';F.t=0;shakeLake(2);Snd.tone('square',1050,.12,.09);Snd.ctx&&Snd.tone('square',1400,.16,.09,1400,Snd.ctx.currentTime+.09)}
/* What the player sees: it turns away just before it runs */
const pulling=f=>f.run>0||!!f.warn
function stepFight(dt){const F=fishing,f=F.fight,o=f.fish,S=o.loot?{pull:0,sta:1,run:[0,0]}:fishes[o.kind],lv=rodLv(),pull=S.pull*(.88+.24*o.big),heavy=o.loot?.7:clamp(S.sta/2,.2,1)
 if(f.sta>0&&!o.loot){if(f.run>0){f.run-=dt;if(f.run<=0){f.run=0;f.next=between(1.15,2);f.leap=0;if(f.up)splashAt(o.x,10);f.up=false}}else if((f.next-=dt)<.28&&f.next>0){if(!f.warn){f.warn=true;Snd.tone('square',760,.05,.05)}}else if(f.next<=0){f.run=f.len=between(...S.run);f.vim=between(.8,1.2);f.warn=false;if(S.leap&&Math.random()<.55){f.leap=1;f.up=true;splashAt(o.x,12);sfx.splash()}else Snd.hiss(.3,.12,500,.6)}}else{f.run=f.leap=0;f.up=f.warn=false}
 const run=f.run>0;f.sta=Math.max(0,f.sta-dt*(.05+(run?.13:F.held?.06:0))/S.sta)
 if(F.held){click(dt*(run?.4:1));f.slack=Math.max(0,f.slack-dt*2);if(run)f.ten+=(.6+.86*pull)*f.vim*dt/(1+.2*lv);else f.ten+=f.ten<.6?(.6-f.ten)*1.9*dt:-.5*dt;if(!run)o.x-=(17-8*heavy)*(1.12-.34*f.sta)*(1+.12*lv)*dt}
 else if(run){f.ten=lerp(f.ten,.32,1-Math.exp(-dt*6));o.x=Math.min(108,o.x+pull*21*(.45+.55*f.sta)*dt)}
 else{f.ten=Math.max(0,f.ten-.62*dt);o.x=Math.min(108,o.x+1.6*dt);if(f.ten<=.03&&(f.slack+=dt)>2.4)return lost(o.loot?'It sank back into the mud.':'The line went slack and it shook the hook.')}
 o.dir=pulling(f)?1:-1;const want=f.leap?1:o.loot?(F.held?4+(o.x-8)*.4:94):run?Math.min(80,o.d+10):6+(o.x-8)*.55;o.d=lerp(o.d,want,1-Math.exp(-dt*(f.leap?9:1.6)));F.lure={x:o.x,d:o.d,still:0}
 if(f.ten>=1){f.ten=1;f.red+=dt;if(f.red>.12){splashAt(o.x,8);shakeLake(4);Snd.tone('sawtooth',900,.14,.16,120);return lost('Snap! Let go when it runs.')}}else f.red=Math.max(0,f.red-dt);if(f.ten>.8&&F.held&&(f.creak=(f.creak||0)-dt)<=0){f.creak=.12;Snd.tone('sawtooth',170+f.ten*160,.06,.05)}
 if(o.x<=9){F.state='land';F.t=0;splashAt(9,18);sfx.splash()}}
function splashAt(x,n){const X=lakeX(x),y=lakeView.top;for(let i=0;i<(calmMotion?n/3:n);i++)fishing.bits.push({x:X+between(-4,4),y,vx:between(-34,34),vy:between(-85,-30),life:between(.3,.7),c:Math.random()<.4?'#fff':'#a8ecff'});fishing.ring={x,t:0}}

/* ---------- words ---------- */
const lineWords={}
function tellLine(){const F=fishing,f=F.fight,key=touch?'':' <kbd>Space</kbd>';let h='',b='Cast',tone=''
 if(F.state==='idle'){h='Hold'+(touch?'':key)+' to cast. Let go when the marker is by a fish.'}
 else if(F.state==='charge'){h='Let go to cast.';b='Let go'}
 else if(F.state==='fly'){h='Out it goes.';b='Reel'}
 else if(F.state==='sink'){b='Reel';h=F.school.some(o=>o.nib)?'It is nibbling. Wait.':F.school.some(o=>o.keen)?'Something is coming.':F.quiet>5?'Quiet. Some fish chase a lure that moves, so reel and stop.':'Let it sink, and wait. Hold to reel in.';if(F.school.some(o=>o.nib)){b='Wait';tone='wait'}}
 else if(F.state==='bite'){h='Now!';b='Hook it!';tone='hot'}
 else if(F.state==='fight'){const run=pulling(f);h=run?(f.leap?'It jumps! Let go.':'It is running. Let go!'):f.fish.loot?'Hold to lift it.':f.ten>.8?'Ease off a little.':f.sta<=0?'It is tired. Bring it in.':'Hold to reel. Let go when it runs.';b=run?'Let go!':'Reel';tone=run?'stop':'hot'}
 else if(F.state==='land'){h='Got it!';b='Reel'}else if(F.state==='card'){h='Into the bag it goes.';b='Fish again'}
 if(F.noteT>0&&['idle','sink','fight'].includes(F.state)&&!(f&&pulling(f)))h=F.note
 const w=lineWords;if(w.h!==h)$('#lineHint').innerHTML=w.h=h;if(w.b!==b)castBtn.textContent=w.b=b;if(w.tone!==tone)castBtn.className=w.tone=tone}
function openLog(){const F=fishing;fishRelease();if(F.state==='charge')toIdle();F.log=true;const n=eco.caught.filter(Boolean).length;$('#logCount').textContent=n+' of 12 found';const box0=$('#logList');box0.replaceChildren()
 for(const home of [1,0]){const h=document.createElement('h3');h.textContent=pierNames[home];box0.append(h);const grid=document.createElement('ul');box0.append(grid);fishes.forEach((S,k)=>{if(S.home!==home)return;const got=eco.caught[k],e=document.createElement('li'),c=document.createElement('canvas'),a=fishArt(k,Math.min(1.5,44/(S.len+(S.bill||0))));c.width=62;c.height=30;const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(a,Math.round(31-a.width/2),Math.round(16-a.mid));if(!got){q.globalCompositeOperation='source-in';q.fillStyle='#100d20';q.fillRect(0,0,62,30)}e.className=got?'got':'';const t=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small');b.textContent=got?S.name:'Not found yet';s.textContent=got?(eco.best[k]?'Best '+eco.best[k]+' cm. ':'')+'Caught '+got+'.':S.clue;t.append(b,s);e.append(c,t);grid.append(e)})}
 $('#fishLog').hidden=false;$('#fishLog').scrollTop=0;$('#shutLog').focus({preventScroll:true})}
function closeLog(quiet){fishing.log=false;$('#fishLog').hidden=true;if(!quiet)castBtn.focus({preventScroll:true})}
$('#openLog').onclick=()=>openLog();$('#shutLog').onclick=()=>closeLog();$('#leaveRod').onclick=()=>rod.close();$('#toShop').onclick=()=>{rod.close();walk(stall.x,stall.y+12,()=>market())}
rod.addEventListener('cancel',e=>{if(fishing.log){e.preventDefault();closeLog()}});rod.addEventListener('close',()=>{fishing.held=false})
const ofLine=e=>!e.target.closest('#pierTools,#fishLog')
rod.onpointerdown=e=>{if(!ofLine(e)||e.button>0)return;if(fishing.log)return closeLog();e.preventDefault();try{rod.setPointerCapture(e.pointerId)}catch{/* synthetic pointers cannot be captured */}fishPress()};rod.onpointerup=rod.onpointercancel=()=>fishRelease();rod.oncontextmenu=e=>e.preventDefault()
function fishKey(e,down){const k=e.key,el=document.activeElement;if(!down){if(k===' '||k==='Enter')fishRelease();return}if(e.metaKey||e.ctrlKey||e.altKey)return;if(k==='Escape'&&fishing.log){e.preventDefault();return closeLog()}if((k==='l'||k==='L')&&!e.repeat)return fishing.log?closeLog():openLog();if(![' ','Enter'].includes(k)||fishing.log||el&&el.closest?.('#pierTools'))return;e.preventDefault();if(!e.repeat)fishPress()}

/* ---------- the view ---------- */
const lakeView={w:320,h:230,s:3,top:90,bed:200,x0:70,still:null},lakeX=x=>lakeView.x0+x/100*(lakeView.w-lakeView.x0-8),lakeY=d=>lakeView.top+6+d/100*(lakeView.bed-lakeView.top-9)
function lakeFit(){const V=lakeView;V.s=Math.min(innerHeight/232,innerWidth/206);V.w=waterEl.width=round(innerWidth/V.s);V.h=waterEl.height=round(innerHeight/V.s);V.top=round(V.h<270?88:88+(V.h-232)*.28);V.bed=round(V.h-($('#tackle').offsetHeight+Math.min(20,innerHeight*.02))/V.s-9);V.x0=V.w<260?52:78;V.light={x:round(V.w*(innerHeight<530?.61:.84)),base:V.top-22};V.hud=round($('#pierTools').getBoundingClientRect().bottom/V.s)+17;V.still=null}
const bands=(y0,y1,a,b,n,w)=>{const s=(y1-y0)/n;for(let i=0;i<n;i++){const y=Math.floor(y0+i*s),c=mixed(a,b,i/(n-1));box(0,y,w,Math.ceil(s)+1,c);if(i)for(let x=(i%2);x<w;x+=2)box(x,y-1,1,1,c)}}
/* Low hills that taper off into the sea, and the lighthouse on its own rocky point */
function headland(V,far){const lx=V.light.x,base=V.light.base,hill=(x0,x1,h,k)=>{for(let x=x0;x<x1;x++){const u=(x-x0)/(x1-x0),y=round(Math.sin(u*Math.PI)**.7*(h+1.6*Math.sin(x/9+k)));if(y>0){box(x,far-y,1,y,x%3?'#7dbfae':'#87c8b5');box(x,far-y,1,1,'#a5dcc4')}}}
 hill(-30,round(V.w*.26),9,1);hill(lx-14,lx+round(V.w*.34),12,4)
 for(let x=-30;x<=36;x++){const u=x<0?(x+30)/21:(36-x)/26,top=far-round(Math.min(1,Math.max(0,u))**.6*(far-base+1)+(Math.abs(x)>9?Math.sin(x*1.3)*.8:0));if(top>=far)continue;box(lx+x,top,1,far-top,x%3?'#3f8f6f':'#4a9c78');box(lx+x,top,1,2,'#7cc66a');if(far-top>5&&x%5===0)box(lx+x,top+3,2,1,'#2f7a60')}
 for(const [x,w] of [[-31,7],[-22,5],[-9,6],[3,5],[15,8],[28,8]]){frame(lx+x,far-4,w,5,'#8d8aa0','#4a4664');box(lx+x+1,far-3,w-3,1,'#bab7cc')}for(let x=-34;x<40;x+=5)box(lx+x,far+1,3,1,'#ffffffbb')
 for(let j=0;j<23;j++){const w=round(6-j*.085),y=base-j,red=Math.floor(j/5)%2;box(lx-w,y,w*2+1,1,ink);box(lx-w+1,y,w*2-1,1,red?'#d8463f':cream);box(lx+w-2,y,2,1,red?'#a5323a':'#d9bd8c')}box(lx-1,base-4,3,5,'#5c3828')
 frame(lx-7,base-25,15,3,'#7a4c33');for(let x=-6;x<=6;x+=3)box(lx+x,base-27,1,2,ink);frame(lx-4,base-32,9,8,'#ffcf5a');box(lx-2,base-31,2,6,'#fff3c4');box(lx+2,base-31,1,6,ink);for(let j=0;j<5;j++)box(lx-5+j,base-33-j,11-j*2,1,j?'#c43435':ink);box(lx,base-39,1,2,ink)}
function lakeStill(){const V=lakeView,F=fishing,N=night(),wet=rainy>.3,sea=F.place===0,key=[V.w,V.h,V.bed,F.place,N,wet].join();if(V.still?.key===key)return V.still;const c=document.createElement('canvas'),old=g,was=seed;c.width=V.w;c.height=V.h;c.key=key;g=c.getContext('2d');g.imageSmoothingEnabled=false;seed=sea?411:97
 const sky=wet?['#20264a','#4a5478']:N?['#141539','#3b3a72']:sea?['#5cc0ea','#d9f2ea']:['#6fc7e6','#e4f4cf'],far=V.top-13
 bands(0,far,sky[0],sky[1],10,V.w);const shadeAll=(a)=>{if(N||wet){g.globalAlpha=a;box(0,0,V.w,V.top,wet?'#141a3c':'#12123a');g.globalAlpha=1}}
 if(sea)headland(V,far)
 else{for(let x=-6;x<V.w+14;x+=11){const h=16+R(16);for(let j=0;j<h;j++)box(x-round((h-j)*.0+j*.32),far-h+j+3,round(j*.64)+1,1,j%5===4?'#2c7a55':'#23664c')}for(let x=0;x<V.w+20;x+=20){if(R(3))tree(x+R(8),far+4,1);else pineTree(x+R(8),far+4)}for(let x=0;x<V.w;x+=9)bush(x+R(5),far+3)}
 shadeAll(N?.62:.36)
 const wtop=sea?(N?'#2a5f96':wet?'#3d7f9e':'#5fd3e6'):(N?'#2b5a86':wet?'#3f8088':'#6ed6c4');box(0,far,V.w,14,mixed(wtop,'#ffffff',N||wet?0:.12));for(let i=0;i<V.w/3;i++)box(R(V.w),far+1+R(12),3+R(9),1,mixed(wtop,'#ffffff',N?.18:.42))
 const deep=sea?(N?['#1f4c86','#0a1236']:wet?['#2c6688','#0c1f3c']:['#34b3d6','#123f80']):(N?['#22507c','#0b1434']:wet?['#2f6d78','#0d2438']:['#3fb7ae','#134a62']);bands(V.top,V.h,deep[0],deep[1],13,V.w)
 /* the bed */
 const sand=sea?['#d8b777','#b18c58','#7d6248']:['#8a6a44','#6a4e38','#4a372f'],tint=N?.5:wet?.38:.2;for(let x=0;x<V.w;x++){const y=V.bed+round(2*Math.sin(x/17)+1.5*Math.sin(x/7+1));box(x,y,1,V.h-y,mixed(sand[1],deep[1],tint));box(x,y,1,2,mixed(sand[0],deep[1],tint));if(x%4===1)box(x,y+4+R(20),2,1,mixed(sand[2],deep[1],tint))}
 for(let i=0;i<V.w/26;i++){const x=V.x0+R(V.w-V.x0),y=V.bed+3,r=3+R(5),k=mixed(sea?'#8b86a0':'#7d8479',deep[1],tint);oval(x,y,r+1,r*.7+1,'#17132a');oval(x,y,r,r*.7,k);box(x-r*.5,y-r*.5,r*.7,1,mixed(k,'#ffffff',.35))}
 if(sea){for(let i=0;i<V.w/40;i++){const x=V.x0+12+R(V.w-V.x0-20),k=mixed(['#ff7f8e','#ffae5c','#c98af0'][i%3],deep[1],tint*.8);for(const [a,h] of [[-4,7],[0,11],[4,8]]){frame(x+a-1,V.bed+3-h,4,h,k,'#17132a');box(x+a-2,V.bed+1-h,6,3,k)}}const s=round(V.w*.55);sprite(s,V.bed+4,['...#...','..#s#..','##sss##','#sssss#','.#sss#.','#ss#ss#','##...##'],{'#':'#17132a',s:mixed('#ff9a5c',deep[1],tint*.7)})}
 else{const x=round(V.w*.62),k=mixed('#8a5a38',deep[1],tint);frame(x,V.bed-3,44,8,k,'#17132a');for(let j=4;j<40;j+=7)box(x+j,V.bed-1,4,1,mixed('#5c3828',deep[1],tint));oval(x+43,V.bed+1,3,4,'#17132a');oval(x+43,V.bed+1,2,3,mixed('#d9a066',deep[1],tint));frame(x+12,V.bed-10,4,8,k,'#17132a')}
 /* the shore and the pier, cut away to show the posts */
 const e=V.x0-10,land0=sea?['#f3d391','#d8a964','#a8794c']:['#7cc64a','#8a5b38','#5e3d2c'];for(let y=V.top-7;y<V.h;y++){const w=round((e-18)*(1-(y-V.top)/(V.h-V.top)*.25)+3*Math.sin(y/9)+2*Math.sin(y/4));box(0,y,Math.max(8,w),1,mixed(y<V.top-3?land0[0]:y<V.top+3?land0[1]:land0[2],deep[1],y<V.top?0:.18+.4*(y-V.top)/(V.h-V.top)));if(y>V.top+4&&y%9===0)box(4+R(Math.max(4,w-14)),y,5,3,mixed(land0[1],deep[1],.4))}
 {const s=document.createElement('canvas'),o=g;s.width=60;s.height=V.top+4;g=s.getContext('2d');if(sea)palm(11,V.top-6);else{bush(8,V.top-6);flower(19,V.top-8);bush(27,V.top-7)}if(N||wet){g.globalCompositeOperation='source-atop';g.globalAlpha=N?.55:.3;box(0,0,60,V.top+4,'#141a3c')}g=o;g.drawImage(s,0,0)}
 for(const x of [V.x0-36,V.x0-7]){frame(x,V.top-9,6,V.bed-V.top+14,'#6d4030');for(let y=V.top;y<V.bed;y+=7)box(x+1,y,4,1,'#4c2b27');box(x+1,V.top+2,4,5,'#4f8a5c')}for(let x=-2;x<V.x0-2;x+=7){frame(x,V.top-12,8,6,tan,wood);box(x+1,V.top-11,6,1,cream)}box(0,V.top-6,V.x0,2,'#5a332b');lamp(V.x0-30,V.top-11);g=old;seed=was;V.still=c;return c}
const reedAt=(x,h,t,c,b)=>{for(let j=0;j<h;j++){const s=calmMotion?0:Math.sin(t/700+x+j*.18)*(j/h)*3;box(x+s,lakeView.bed+2-j,j<h*.6?2:1,1,j%4===0?b:c)}}
function drawFishing(t){const F=fishing,V=lakeView,old=g,was=facing,k=waterEl.getContext('2d'),S0=lakeStill(),N=night(),wet=rainy>.3,sea=F.place===0;g=k;g.imageSmoothingEnabled=false;g.save();if(F.shake>.3)g.translate(round(Math.sin(t/17)*F.shake),round(Math.cos(t/13)*F.shake*.6));g.drawImage(S0,0,0)
 if(N&&!wet)for(let i=0;i<V.w/9;i++)if((Math.floor(t/600)+i*7)%9)box(hash(i,5)*V.w,hash(i,9)*Math.max(20,V.top-44),1,1,i%4?'#bcb9ec':'#fff');if(!wet)for(let i=0;i<3;i++){const x=(i*V.w*.42+t/(230+i*60))%(V.w+70)-40,y=14+i*13;g.globalAlpha=N?.16:.8;for(const [a,b,w] of [[0,3,30],[5,0,16],[14,1,11]])box(x+a,y+b,w,4,'#fff');g.globalAlpha=1}
 if(sea){const bx=V.w*.5+Math.sin(t/4000)*8,by=V.top-10+Math.sin(t/800);drawBoat(bx,by,t,'#3177b4',true);if(N||wet){g.globalAlpha=N?.46:.26;lay(boatSide('#3177b4',true),bx,by,'#141a3c');g.globalAlpha=1}if(N){const lx=V.light.x,ly=V.light.base-32;glowAt(lx,ly+4,16,'#ffe9a0aa');for(let j=0;j<60;j++){g.globalAlpha=(.34+.08*Math.sin(t/500))*(1-j/60);box(lx-8-j*2,ly+4-j*.12,2,2+j*.32,'#fff0b0')}g.globalAlpha=1}}
 if(!N&&!wet)for(let i=0;i<4;i++){const x=V.x0+(i+.5)*(V.w-V.x0)/4+(calmMotion?0:Math.sin(t/2600+i*2)*9);g.globalAlpha=.07;for(let j=0;j<V.bed-V.top;j+=2)box(x-j*.32,V.top+j,10+j*.1,2,'#fff');g.globalAlpha=1}
 const weed=N?['#1f5b57','#2f7f6c']:['#2c8a5c','#6cc46a'];for(let i=0;i<V.w/24;i++){const x=V.x0+6+(i*37)%(V.w-V.x0-8);reedAt(x,10+(i*13)%20,t,weed[0],weed[1])}
 if(!sea)for(let i=0;i<4;i++){const x=round(V.x0+(V.w-V.x0)*(.2+i*.22)),y=V.top-3-(i%2)*4;oval(x,y,7,2,'#1f6b4a');oval(x,y-1,6,1,'#62c25c');if(i%2)box(x-1,y-4,3,2,'#ff9ec0')}
 for(let i=0;i<5;i++){const u=(t/(2600+i*400)+i*.23)%1;g.globalAlpha=.55*(1-u);box(V.x0+20+(i*71)%(V.w-V.x0-30)+Math.sin(t/300+i)*2,lerp(V.bed,V.top+4,u),2,2,'#dff8ff');g.globalAlpha=1}
 if(F.glint&&!(F.fight&&F.fight.fish.loot)){const x=lakeX(F.glint.x),y=V.bed-1;lootArt(F.glint.what,x,y+3);const q=t%1500<420?Math.sin(t%1500/420*Math.PI):0;if(q>.2){box(x-q*4,y-8,q*8+1,1,'#fff');box(x,y-8-q*4,1,q*8+1,'#fff')}}
 /* fish */
 const f=F.fight,hooked=f?.fish||F.state==='bite'&&F.biter;for(const o of [...F.school].sort((a,b)=>a.d-b.d)){if(o===hooked&&F.state==='land')continue;const S=fishes[o.kind],x=lakeX(o.x),y=lakeY(o.d);if(S.glow){glowAt(x,y,S.len*.75,S.glow+'55')}let Y=y,turn=0;if(o===hooked&&f?.leap&&f.len){const u=1-f.run/f.len;Y=V.top+4-Math.sin(u*Math.PI)*34;turn=lerp(-.7,.7,u)}drawFish(o.kind,sizeStep(o),x-o.dir*(o===hooked?fishArt(o.kind,sizeStep(o)).width*.42:0),Y,o.dir,o.p+(o===hooked?t*1.5:0),o===hooked&&f?.run>0?2.2:o.flee>0?2.4:1,turn);if(o.keen&&!o.nib&&o!==hooked)mark(x,Y-S.tall*.6-8,'?')}
 if(f?.fish.loot&&F.state==='fight')lootArt(f.fish.loot,lakeX(f.fish.x),lakeY(f.fish.d)+12)
 /* the rod, the line and the lure */
 const deck=V.top-12,hx=V.x0-17,ten=f?f.ten:F.state==='bite'?.45:0,len=V.w<260?27:36,back=F.state==='fight'||F.state==='land';let a=F.state==='charge'?lerp(.55,-.75,F.power):F.state==='fly'?lerp(-.75,1.05,Math.min(1,F.t*5)):back?.34:F.state==='bite'?1:.78,bx=hx+6-(back?2:0),by=deck-10;const bend=F.state==='charge'?-F.power*.5:ten*1.5+(F.tug>0?.35:0);if(F.tug>0)F.tug-=.016;const rodPts=[];for(let j=0;j<len;j++){const q=a+bend*(j/len)**2;bx+=Math.sin(q);by-=Math.cos(q);rodPts.push([bx,by])}
 const L=F.lure;let lx,ly;if(F.state==='fly'){const u=F.t/.55;lx=lerp(bx,lakeX(F.goal),u);ly=lerp(by,V.top,u)-Math.sin(u*Math.PI)*34}else if(F.state==='land'){const u=Math.min(1,F.t/.62);lx=lerp(lakeX(9),hx+13,u);ly=lerp(V.top,deck-30,u)-Math.sin(u*Math.PI)*22}else if(L){lx=lakeX(L.x);ly=lakeY(L.d)+(F.state==='bite'?Math.sin(t/35)*1.5:F.tug>0?2:0);if(f?.leap&&f.len)ly=V.top+4-Math.sin((1-f.run/f.len)*Math.PI)*34}else{lx=bx+Math.sin(t/500);ly=by+11}
 if(F.state!=='card'){const sag=F.state==='fly'?-8:f?(1-f.ten)*16:L?10:2,n=Math.max(8,round(Math.hypot(lx-bx,ly-by))),col=f?(f.ten>.8?'#ff5a4e':f.ten>.6?'#ffd34a':'#fff6d7'):'#fff6d7';g.globalAlpha=.9;for(let j=0;j<=n;j++){const u=j/n;box((1-u)**2*bx+2*u*(1-u)*((bx+lx)/2)+u*u*lx,(1-u)**2*by+2*u*(1-u)*((by+ly)/2+sag)+u*u*ly,1,1,col)}g.globalAlpha=1}
 facing='right';hero(hx-(back?2:0),deck,0);rodPts.forEach(([x,y],j)=>box(x,y,j<len*.5?2:1,j<len*.5?2:1,j<5?'#3a2422':j%9<2?cream:'#c4854a'));frame(rodPts[4][0]-3,rodPts[4][1]+1,5,5,'#9db0c4')
 if(!f&&F.state!=='card'&&F.state!=='land'){box(lx-1,ly-2,4,5,ink);box(lx,ly-1,2,2,'#ff524a');box(lx,ly+1,2,1,cream);box(lx+1,ly+3,1,2,'#cfd8e6')}
 if(F.state==='land'){if(f.fish.loot)lootArt(f.fish.loot,lx,ly+14);else{const q=fishArt(f.fish.kind,sizeStep(f.fish));drawFish(f.fish.kind,sizeStep(f.fish),lx,ly+q.width*.45,1,t,2.4,-1.35)}}
 if(F.state==='card'&&F.got){if(F.got.loot)lootArt(F.got.loot,hx+1,deck-26);else drawFish(F.got.kind,Math.min(1,30/fishes[F.got.kind].len),hx,deck-31,1,t,.6)}
 if(save.cat===1){const x=V.x0-44,y=deck,b=Math.floor(t/900)%2;box(x-5,y-8,9,8,ink);box(x-4,y-7,7,7,'#ec9b51');box(x-3,y-14,9,8,ink);box(x-2,y-13,7,6,'#ec9b51');box(x-3,y-16,2,3,ink);box(x+4,y-16,2,3,ink);box(x+1,y-11,1,F.got&&F.state==='card'?1:2,ink);box(x+4,y-11,1,F.got&&F.state==='card'?1:2,ink);box(x-1,y-7,3,5,cream);for(let j=0;j<6;j++)box(x-6-j*.5,y-2-j+(b&&j>3?1:0),2,2,'#d98439');if(F.state==='card'&&!F.got?.loot)heartAt(x+2,y-22-Math.sin(t/200)*2,1)}
 if(N||wet){const q=V.x0-30;glowAt(q,V.top-24,46,'#ffc35a66');anim('flame',q+.5,V.top-26,12,t)}
 /* the top of the water */
 for(let x=V.x0-1;x<V.w;x+=2){const y=V.top+round((calmMotion?0:Math.sin(t/420+x*.09)*(wet?1.8:1)+Math.sin(t/650+x*.031)));box(x,y-1,2,1,N?'#bfe0ff':'#fff');box(x,y,2,1,N?'#5f9ad0':'#b8f3f4')}
 if(F.ring){F.ring.t+=.016;const u=F.ring.t/.7;if(u<1){const r=3+u*18,x=lakeX(F.ring.x);g.globalAlpha=1-u;box(x-r,V.top-2,r*.6,1,'#fff');box(x+r*.4,V.top-2,r*.6,1,'#fff');g.globalAlpha=1}else F.ring=null}
 for(const b of F.bits)box(b.x,b.y,2,2,b.c);if(wet)for(let i=0;i<V.w*.36;i++){const y=(hash(i,2)*(V.top+30)+t*(.3+hash(i,4)*.12))%(V.top+30)-20,x=((hash(i,1)*V.w-y*.25)%V.w+V.w)%V.w;if(y<V.top)box(x,y,1,5,'#b9d4ff88')}
 if(F.state==='charge'){const x=lakeX(landing(F.power)),b=round(Math.sin(t/120));g.globalAlpha=.22;for(let y=V.top+4;y<V.bed;y+=6)box(x,y,1,3,'#fff');g.globalAlpha=1;for(let j=0;j<5;j++)box(x-4+j,V.top-12+j+b,9-j*2,1,j?'#ffdb58':'#fff');box(x-1,V.top-16+b,3,4,'#ffdb58');const n=14;for(let j=1;j<n;j++){const u=j/n;g.globalAlpha=.5;box(lerp(bx,x,u),lerp(by,V.top,u)-Math.sin(u*Math.PI)*34,1,1,'#fff');g.globalAlpha=1}}
 if(F.state==='bite')mark(lx,Math.max(V.hud,ly-26),'!');if(f&&F.state==='fight'){const w=38,x=clamp(round(lx-w/2-(pulling(f)?8:-6)),3,V.w-w-3),y=clamp(round(ly-fishes[f.fish.kind].tall*.5-22),V.hud,V.bed-10),hot=f.ten>.8&&t%180<90;frame(x,y,w,7,'#17132a',hot?'#fff':'#17132a');box(x+1,y+1,w-2,5,'#2f3a5c');box(x+1+(w-2)*.8,y+1,(w-2)*.2,5,'#7a2c3c');box(x+1,y+1,(w-2)*f.ten,5,f.ten>.8?'#ff5a4e':f.ten>.6?'#ffd34a':'#7cf0a8');if(!f.fish.loot){box(x,y+8,w,3,'#17132a');box(x+1,y+9,(w-2)*f.sta,1,'#8fd0ff')}if(pulling(f))mark(x+w/2,y-14,'!')}
 g.restore();facing=was;g=old}
function mark(x,y,s){x=round(x);y=round(y)+(calmMotion?0:round(Math.sin(T/90)));if(s==='!'){frame(x-3,y-2,7,14,'#ffdb58');box(x-1,y+1,3,5,ink);box(x-1,y+8,3,2,ink)}else sprite(x-3,y,['.####.','##..##','...##.','..##..','......','..##..'],{'#':'#fff6d7'})}
function fishingFrame(t,dt){stepFishing(dt);drawFishing(t)}
