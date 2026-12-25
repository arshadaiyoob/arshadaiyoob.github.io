/* The picture behind the title: a camp above the island. Arshad and the five apps sit round a fire, and the sky keeps Sri Lanka's hours.
   It borrows the wide-view painting from vista.js, so for the length of one drawing the camp stands in for the view. */
const camp={kind:'title',cache:{},clock:.3,hour:null,sun:null,moon:null,own:null}
function asCamp(c,fn){const v=vista,w=W,h=H,o=g,f=facing,q=T;vista=camp;W=c.width;H=c.height;g=c.getContext('2d');g.imageSmoothingEnabled=false;try{fn()}finally{vista=v;W=w;H=h;g=o;facing=f;T=q}}

/* ---------- the hour and the moon ---------- */
const dayMarks=[[0,.77],[5.1,.935],[6.1,1.005],[7,1.055],[9,1.15],[12.2,1.29],[16.4,1.42],[17.6,1.5],[18.2,1.555],[19.1,1.64],[24,1.77]]
function clockOf(h){let i=1;while(i<dayMarks.length-1&&dayMarks[i][0]<h)i++;const [a,b]=dayMarks[i-1],[c,d]=dayMarks[i];return(b+(d-b)*(h-a)/(c-a))%1}
let hourAt=-1e9,hourWas=12;const hourThere=now=>{if(now-hourAt>5000||now<hourAt){hourAt=now;const c=colombo();hourWas=c.h+c.m/60}return hourWas}
/* light is how much of it is lit; up is 0 where it rises and 1 where it sets */
function moonOver(d=new Date()){const e=Astronomy.Equator('Moon',d,overUs,true,true),z=Astronomy.Horizon(d,overUs,e.ra,e.dec,'normal'),p=Astronomy.MoonPhase(d)/360,ha=((Astronomy.SiderealTime(d)+79.8612/15-e.ra)%24+36)%24-12;return{light:(1-Math.cos(p*TAU))/2,waxing:p<.5,phase:p,alt:z.altitude,up:clamp((ha+6.2)/12.4,0,1)}}
let moonAt='',moonWas=null
/* The bright edge faces the way it does from the north side of the equator */
function campMoon(hz,n,t){const now=Date.now(),key=Math.floor(now/6e4)+' '+camp.hour;if(key!==moonAt){moonAt=key;moonWas=moonOver(new Date(camp.hour==null?now:now+(camp.hour-hourThere(performance.now()))*36e5))}const m=moonWas;camp.moon=null;if(!m||m.alt<-1||m.light<.02)return;/* it crosses the open sky beside the name, or under it on a tall screen, so the letters never hide it */
 const tall=H>W,b=scene?.board,high=Math.sin(Math.max(0,m.alt)*Math.PI/180),r=9,x=Math.round(W*(tall?.1+.26*m.up:.55+.2*m.up)),y=Math.round(tall&&b?lerp(hz*1.02,Math.min(hz,b.y+b.h+r+4),high):hz*1.02-high*hz*.84),day=1-n;g.globalAlpha=1;if(n>.2)warm(x,y,54,'#cfdcff',.12+.3*n*m.light);g.globalAlpha=1-day*.55
 for(let j=-r;j<=r;j++){const w=Math.sqrt(r*r+4-j*j),e=w*Math.cos(m.phase*TAU),a=m.waxing?e:-w,b=m.waxing?w:-e;if(n>.4)box(x-w,y+j,w*2,1,'#2b3260');if(b-a>.6)box(x+a,y+j,b-a,1,'#f6f2df')}
 for(const [a,b,q] of [[-3,-3,2],[3,2,2],[-1,4,1],[4,-4,1]]){const w=Math.sqrt(r*r-b*b),e=w*Math.cos(m.phase*TAU);if(m.waxing?a>e+1:a<-e-1)oval(x+a,y+b,q,q-1,'#dcd5bd')}g.globalAlpha=1;camp.moon=n>.3?[x,y]:null}

/* ---------- things on the island, far away ---------- */
function farHouse(x,y,k){const [a,b,c,d]=roofs[k%4],h=k%3?7:9;box(x-6,y,14,1,'#1f3a3a55');box(x-5,y-h,11,h,'#3a2230');box(x-4,y-h,9,h-1,'#f3e2bd');box(x+1,y-h,4,h-1,'#d8bd8e');box(x-4,y-1,9,1,'#a8835c');box(x-2,y-4,2,3,'#6b3a2c');for(let j=0;j<6;j++){box(x-7+j,y-h-j,15-j*2,1,'#3a2230');if(j<5)box(x-6+j,y-h-j,13-j*2,1,j===0?a:j<3?b:c);if(j&&j<5)box(x-6+j,y-h-j,2,1,d)}if(k%2){box(x+3,y-h-7,2,4,'#7a5a52');box(x+3,y-h-8,2,1,'#3a2230')}return[x+2,y-4]}
function farTree(x,y,r,k){const p=[['#1c5a48','#2b7f4c','#55a84e','#97d062'],['#1a4c46','#26704c','#3f9a4c','#7cc455'],['#2a6a44','#48964a','#7dbb4c','#c0e066']][k%3];oval(x+1,y,r,1,'#1f3a3a44');box(x,y-2,1,3,'#5a3a30');oval(x,y-r-1,r,r,p[0]);oval(x,y-r-2,r-1,Math.max(1,r-1),p[1]);box(x-r+1,y-r-3,Math.max(1,r-1),1,p[2]);box(x-1,y-r*2,2,1,p[3])}
const palmFar=(x,y,h)=>{for(let j=0;j<h;j++)box(x+Math.sin(j/h*1.4)*2,y-j,1,1,'#8a5a3c');const X=x+2;for(const [a,b] of [[-4,1],[-3,-1],[0,-2],[3,-1],[4,1]])for(let q=0;q<5;q++)box(X+a*q/4,y-h+b*q/4+q*q*.09,1,1,q<3?'#4fa04a':'#2f7a48')}
/* A pine near enough to have branches */
function campPine(x,y,s,k){const p=['#0f2f33','#17473f','#226349','#3a8652'];box(x-1,y-5,3,6,'#3a2430');for(let j=0;j<s;j++){const u=j/s,step=(j%8)/8,w=1+u*s*.27*(.55+.45*step);for(let a=-Math.round(w);a<=w;a++){const e=a/w,z=hash(x+a+k*9,y-s+j);box(x+a,y-4-s+j,1,1,p[step>.8?0:e<-.35&&z>.35?3:e<.3?z>.3?2:1:z>.4?1:0])}}}

/* ---------- the mountains, the land and the hill, each painted once ---------- */
function campRing(P){return layer0('campring',P.w,P.hz+2,(w,h)=>{g.save();g.translate(0,h-1);const top=P.tall?P.hz-P.nameEnd-10:P.hz-8,list=P.tall?[[.3,.34,.2,1],[.42,.5,.24,2],[.56,.7,.3,3],[.76,.96,.36,5],[.98,1.02,.4,4],[1.1,.8,.36,6]]:[[.585,.24,.07,1],[.64,.36,.1,2],[.71,.52,.14,3],[.79,.72,.17,5],[.9,.9,.2,4],[1.02,1,.22,8]];for(const [x,a,b,k] of list)bigPeak(Math.round(x*w),0,Math.round(a*top),Math.round(b*w*1.75),k);g.restore()})}
const coastAt=(P,y)=>{const u=clamp((y-P.hz)/(P.gy-P.hz),0,1.4);return P.w*(P.tall?.36-.2*u:.615-.12*u)+Math.sin(y/5)*2.4+Math.sin(y/11+1)*4}
const ridgeAt=(P,x)=>P.hz-Math.max(0,2+(x-coastAt(P,P.hz))*(P.tall?.05:.035)+Math.sin(x/19)*2.2+Math.sin(x/7)*.8)
const cropC=[['#d9a441','#f0c95e'],['#58ad8f','#8fd6b4'],['#74b04a','#a4d65c'],['#b98ad0','#d8b0e6'],['#5b9c46','#83bf52'],['#e2bd55','#fbe486']]
function campLand(P){const {w,hz,gy}=P,end=Math.round(P.h*.92);return layer0('campland',w,end,()=>{const x0=Math.floor(Math.min(coastAt(P,hz),coastAt(P,end)))-6;P.lights=[]
 for(let x=x0;x<w;x++){const top=Math.round(ridgeAt(P,x));for(let y=top;y<end;y++){const c=coastAt(P,y);if(x<c)continue;const d=clamp((y-hz)/(gy-hz),0,1),z=blobs(x+300,y*2+700,16),q=hash(x,y),e=x-c;let col=e<1?'#fff4d0':e<3+d*2?'#f3d9a0':e<4+d*2?'#c9b070':['#3f8a4c','#55a44e','#6db653','#8bca5a'][clamp(Math.floor((z*1.25-.12+(q-.5)*.12+(y-top<2?.25:0))*4),0,3)]
   if(e>9&&d>.04){const persp=.32+d*1.1,u=(x-w*.7)/persp,v=Math.log(.12+d)*2.6,i=Math.floor(u/34+v*.6),j=Math.floor(v*1.5),pick=hash(i*3+5,j*7+3),fu=((u/34+v*.6)%1+1)%1,fv=((v*1.5)%1+1)%1;if(pick>.46){const s=cropC[Math.floor(pick*97)%cropC.length],edge=fu<.07||fu>.95||fv<.12;col=edge?'#4c8a46':s[(Math.floor(u/3.2)&1)]}}
   box(x,y,1,1,col)}}
 const at=(u,v)=>[Math.round(P.tall?w*(.3+u*.68):w*(.615+u*.375)),Math.round(hz+v*(gy-hz))],road=spline(P.tall?[at(-.1,.62),at(.2,.42),at(.5,.5),at(.8,.34),at(1.1,.42)]:[at(-.08,.5),at(.18,.36),at(.46,.46),at(.76,.3),at(1.08,.4)]);for(const [x,y] of road){box(x-1,y,3,1,'#f0cf92');if(hash(Math.round(x),3)>.6)box(x,y,1,1,'#d9b274')}
 const spots0=[[.1,.3,0],[.24,.24,1],[.36,.4,2],[.5,.27,3],[.6,.52,0],[.7,.2,5],[.86,.32,1],[.95,.5,2]],things=spots0.map(([u,v,k])=>[...at(u,v),k,1]);for(let i=0;i<44;i++){const [x,y]=at(hash(i,31)*1.06-.04,.02+hash(i,32)*1.1);if(x>coastAt(P,y)+5&&things.every(q=>!q[3]||Math.abs(q[0]-x)>9||Math.abs(q[1]-y)>7))things.push([x,y,i,0])}
 for(const [x,y,k,home] of things.sort((a,b)=>a[1]-b[1])){if(home)P.lights.push(farHouse(x,y,k));else farTree(x,y,2+Math.round((y-hz)/(gy-hz)*2.4)+(k%3===0),k)}
 for(const v of [.12,.3,.55]){const y=hz+v*(gy-hz),x=coastAt(P,y)+4;palmFar(Math.round(x),Math.round(y),9+Math.round(v*8))}})}
/* The lighthouse on its rock, unlit */
function campLight(P){const [x,y]=P.light0,s=P.tall?.86:1,h=Math.round(31*s);P.lamp0=[x,y-h-3];lump(x,y+2,11,6,tones.steel);lump(x-6,y+4,6,3,tones.steel);lump(x+7,y+4,6,3,tones.steel);box(x-13,y+6,27,1,'#eafcff');for(let j=0;j<h;j++){const w=4.6-j/h*1.7,red=Math.floor(j/(h/5))%2===1;for(let a=-Math.round(w);a<=w;a++){const e=a/w;box(x+a,y-j,1,1,red?e<-.3?'#ef5a42':e<.4?'#cf3b35':'#92283a':e<-.3?'#ffffff':e<.4?'#ecdfd0':'#b9a8b4')}}box(x-1,y-4,2,5,'#4a2f3c');box(x-1,y-Math.round(h*.55),2,2,'#3a2a44');box(x-5,y-h,11,2,'#3a2a3e');box(x-3,y-h-6,7,6,'#33293e');box(x-2,y-h-5,5,4,'#4b4560');for(let j=0;j<4;j++)box(x-4+j,y-h-7-j,9-j*2,1,'#a83038');box(x,y-h-12,1,2,'#3a2a3e')}
const hillAt=(P,x)=>{const u=x/P.w;if(P.tall)return P.gy+Math.sin(x/17)*1.6+Math.sin(x/7)*.7+Math.max(0,.16-u)*20;const k=clamp((u-.41)/.17,0,1),s=k*k*(3-2*k);return lerp(P.h*.885,P.gy,s)+Math.sin(x/23)*1.7+Math.sin(x/8)*.7-Math.max(0,.06-u)*60}
const grassC=['#205a3e','#2f7a43','#479a49','#6cba50','#a4dc62']
function campHill(P){const {w,h,fire}=P,y0=Math.floor(P.gy)-14;P.hillY=y0;return layer0('camphill',w,h-y0,()=>{g.translate(0,-y0)
 for(let x=0;x<w;x++){const top=Math.round(hillAt(P,x));for(let y=top;y<h;y++){const v=y-top,z=blobs(x+90,y*1.5+40,19),q=hash(x,y),deep=clamp((y-P.gy)/(h-P.gy),0,1),d=Math.hypot((x-fire[0])/(P.tall?46:48),(y-fire[1]-1)/11)+(blobs(x+20,y*2,6)-.5)*.34;let c=v<2?grassC[4]:v<4?grassC[3]:grassC[clamp(Math.floor((z*1.1-.04-deep*.42+(q-.5)*.16)*4.4+.4),0,3)];if(d<1)c=d<.62?q>.86?'#c89055':'#d9a566':d<.86?q>.8?'#a97a46':'#c08d52':'#8a7a45';box(x,y,1,1,c)}
  if(x%7===3&&hash(x,9)>.3)for(let j=0;j<3;j++)box(x+(j>1?1:0),top-j-1,1,1,grassC[j+2])}
 for(let i=0;i<w*.55;i++){const x=Math.floor(hash(i,51)*w),y=Math.round(hillAt(P,x)+6+hash(i,52)*(h-hillAt(P,x)-6));if(Math.hypot((x-fire[0])/50,(y-fire[1])/13)<1.05)continue;if(i%4)for(const [a,b] of [[-1,2],[0,3],[2,2]])box(x+a,y-b,1,b,grassC[3+(i&1)]);else{const c=['#ff9ec4','#fff6e0','#ffd84a','#c9a2ff'][Math.floor(hash(i,53)*4)];box(x,y-3,1,3,'#2f7a43');box(x-1,y-5,3,2,c);box(x,y-6,1,1,c);box(x,y-5,1,1,'#fff')}}
 for(const [x,s,k] of P.tall?[[1,46,1],[w-3,58,2]]:[[2,62,1],[w*.055,40,3],[w-5,74,2],[w-22,48,5]])campPine(Math.round(x),Math.round(hillAt(P,x)+5),s,k)
 for(let k=0;k<11;k++){const a=k/11*TAU,x=fire[0]+Math.cos(a)*11,y=fire[1]+1+Math.sin(a)*4;if(Math.sin(a)<.1)campStone(x,y,k)}})}
const campStone=(x,y,k)=>{x=Math.round(x);y=Math.round(y);oval(x,y,2+k%2,2,'#4a4460');oval(x,y-1,1+k%2,1,'#8d86a0');box(x-1,y-2,2,1,'#c0b9cc')}

/* ---------- the fire ---------- */
const flames=[['#a82a1c',8.6,25],['#e4542a',7.6,22],['#ff8f2e',6,17],['#ffc648',4.2,11.5],['#fff0a0',2.4,6.5]]
function campBlaze(x,y,t,k){for(const [a,b,c] of [[-9,3,-1],[9,3,1]])for(let j=0;j<19;j++)box(x+a+c*-j,y+b-j*.28-1,2,3,j%5===2?'#4a2a26':j<2||j>16?'#c98d55':'#7a4430');for(let j=0;j<17;j++)box(x-8+j,y+1,1,3,j<2||j>14?'#d9a566':j%4===1?'#5a3228':'#8a4e34')
 if(k>.02){for(const [c,hw,hh] of flames){const N=Math.round(hh*k);for(let j=0;j<N;j++){const u=j/N,s=Math.sin(j*.42-t/88)*u*2.6+Math.sin(j*.21+t/150)*u*1.7,w=hw*Math.min(1.25,.55+k*.45)*(u<.16?.72+u*1.8:Math.pow(1-(u-.16)/.84,.72))*(.86+.14*Math.sin(t/70+j*.8+hw)),cut=hw>7&&j>N*.55&&(Math.floor(j/2+t/60)%4===0);if(!cut&&w>.3)box(x-w+s,y-j,w*2,1,c)}}
  for(let i=0;i<4;i++){const u=(t/760+i*.27)%1;g.globalAlpha=1-u;box(x-3+Math.sin(i*5+t/200)*4,y-17*k-u*13,2,3-u*2,i%2?'#ffb03a':'#ff7a34')}g.globalAlpha=1}
 else for(let i=0;i<4;i++)box(x-5+i*3,y,1,1,'#5a2a2a');for(let i=0;i<5;i++)campStone(x-10+i*5,y+4+(i%4?1:0),i)}
function embers(x,y,t,k,n){for(let i=0;i<22;i++){const u=((t/2600+hash(i,61)*3)%1),s=Math.sin(u*7+i)*7*u+(hash(i,62)-.5)*22*u;g.globalAlpha=Math.min(1,(1-u)*1.5)*k;box(x+s,y-14-u*(52+hash(i,63)*46),1,1,u<.4?'#ffe79a':u<.72?'#ff9a3c':'#d8502e')}g.globalAlpha=1;if(n<.5)for(let i=0;i<5;i++){const u=(t/5200+i/5)%1;g.globalAlpha=(1-u)*.2*k;oval(Math.round(x+Math.sin(u*4+i)*5+u*14),Math.round(y-24-u*46),2+Math.round(u*6),2+Math.round(u*4),'#f2ece6')}g.globalAlpha=1}
/* Arshad on a log, with something on a stick */
function arshadSits(x,y,t,n){oval(x,y+2,15,3,'#0c1a2a55');facing='right';T=t;hero(x,y-2,0);for(let j=0;j<17;j++)box(x+7+j,y-9-j*.34,1,1,j<3?'#f9b574':'#8a5a3a');const q=(t/9000)%1,c=q<.4?'#fff8ea':q<.7?'#f6dcae':'#dba25c';box(x+23,y-17,4,4,'#4a3038');box(x+24,y-16,2,2,c);box(x+23,y-16,1,2,c)
 for(let j=0;j<7;j++)box(x-13,y-4+j,26,1,['#a86a44','#8f5338','#7a4430','#7a4430','#653628','#532c24','#3a2026'][j]);for(let a=-10;a<8;a+=5)box(x+a,y-2+(a&1),3,1,'#5e3226');oval(x+13,y-1,2,3,'#3a2026');oval(x+13,y-1,1,2,'#e0b27c');box(x+13,y-1,1,1,'#a87848')}
function campCat(x,y,t){const p=['#a5602a','#d98840','#f0ac60'],b=Math.sin(t/800)*.6;oval(x,y+1,8,2,'#0c1a2a55');lump(x,y-3-b*.4,8,5,p);lump(x-6,y-4,4,3.4,p);box(x-9,y-9,2,3,p[1]);box(x-5,y-9,2,3,p[1]);box(x-8,y-4,2,1,'#5a3020');box(x-5,y-4,1,1,'#5a3020');for(let j=0;j<9;j++)box(x+6-j,y+1-Math.sin(j/8*Math.PI)*1.5,2,2,p[1])}
/* Which friends the firelight has reached, for the opening */
function campCrew(P,t,pick,reach){P.friends.forEach((o,k)=>{if(reach<Math.hypot(o.x-P.fire[0],(o.y-10-P.fire[1])*1.3))return;oval(o.x,o.y+1,9,2,'#0c1a2a50');const near=reach<900&&reach-Math.hypot(o.x-P.fire[0],(o.y-10-P.fire[1])*1.3)<46;pal(k,o.x,o.y-(k===4?1:0),t+k*400,pick===k||near?1:0)})}
/* ---------- one frame ---------- */
function drawCamp(P,t,o){const {w,h,hz,fire}=P,hr=camp.hour??hourThere(performance.now()),c=camp.clock=clockOf(hr),n=nightK(c);
 vastSky(c,hz,t);cloudsAt(c,hz,t,.95);const haze=step16(hazeOf(c)),ring=campRing(P),land=campLand(P);
 for(let x=0;x<w*.62;x++){const a=Math.sin(x/31+1)*2+Math.sin(x/12)*1.2+2;if(a>0)box(x,hz-a,1,a+1,mixC(haze,n>.4?'#26305c':'#6f9fc4',.45))}
 shaded(ring,0,0,haze,.26+n*.12);waterBowl(t,c,hz-14,[ring,-2]);
 if(P.tall||w>280){const bx=((t*.0021+w*.12)%(w*.56))-6,by=hz+(P.gy-hz)*.62+Math.sin(t/900);campBoat(bx,by,t,n)}
 g.drawImage(land,0,0);campLight(P);if(!P.tall)for(const [x,s] of [[.705,.62],[.745,.5],[.955,.56]])farMill(Math.round(w*x),Math.round(ridgeAt(P,w*x))+2,s,t,c);else farMill(Math.round(w*.47),Math.round(ridgeAt(P,w*.47))+2,.6,t,c)
 tintBy(c,.86);if(n>.05)for(const [i,[x,y]] of (P.lights||[]).entries()){if(Math.sin(t/900+i*3)<-.98)continue;g.globalAlpha=n;box(x-1,y,3,2,'#ffd873');box(x-7,y,2,2,'#ffb84e');g.globalAlpha=1;warm(x,y,13,'#ffae4a',.42*n)}
 campBeam(P,t,n);birdsAt(t,hz*.9,1-n)
 const hill=campHill(P),low=camp.sun?camp.sun[2]:0;shaded(hill,0,P.hillY,n>.02?'#0f1640':haze,n>.02?n*.6:.05+low*.12);
 const k=o.fire,pulse=.9+.1*Math.sin(t/110)+.05*Math.sin(t/47);if(k>0){warm(fire[0],fire[1]-4,(P.tall?92:112)*k,'#ff8a2e',(.1+n*.42)*pulse);warm(fire[0],fire[1],46*k,'#ffc05a',(.12+n*.34)*pulse)}
 campCrew(P,t,o.pick,o.reach);if(save.cat===1)campCat(...P.cat,t);const f=()=>campBlaze(fire[0],fire[1],t,k);if(P.me[1]>fire[1]){f();if(o.reach>30)arshadSits(...P.me,t,n)}else{if(o.reach>30)arshadSits(...P.me,t,n);f()}if(k>0)embers(fire[0],fire[1],t,Math.min(1,k),n)
 /* the sparks already found keep the fire company */
 if(save.act===1)for(const [i,j] of save.lights.entries()){const m=save.lights.length,x=P.me[0]+(i-(m-1)/2)*13-2,y=P.me[1]-34-(i===0||i===m-1?0:3)+Math.sin(t/700+i*1.7)*2;warm(x,y,12,glowC[j],.4);spark0(x,y,j,t,.62)}
 if(n>.3&&!calmMotion)for(let i=0;i<16;i++){const u=Math.sin(t/420+i*2.3);if(u<=0)continue;const x=hash(i,81)*w+Math.sin(t/1300+i)*12,y=P.gy+hash(i,82)*(h-P.gy)+Math.cos(t/900+i*2)*5;g.globalAlpha=u*n;box(x,y,1,1,'#fbf5a0');g.globalAlpha=u*n*.22;box(x-1,y-1,3,3,'#ffe87a')}g.globalAlpha=1}
function campBoat(x,y,t,n){x=Math.round(x);y=Math.round(y);box(x-8,y,17,1,'#33223a');box(x-7,y+1,15,2,'#8a4a34');box(x-6,y+3,13,1,'#4a2a2c');box(x-7,y+1,15,1,'#d08a54');box(x,y-13,1,13,'#4a2f2c');for(let j=0;j<11;j++){box(x+2,y-12+j,1+j*.62,1,'#fff4dc');box(x-1-j*.42,y-11+j,j*.42,1,'#e9cfa8')}box(x-6,y-3,2,3,'#ffd873');if(n>.1)warm(x-5,y-2,12,'#ffb54a',.5*n);for(let i=0;i<4;i++)box(x-8+Math.sin(t/300+i)*2,y+5+i*2,16-i*3,1,n>.4?'#ffcf7a33':'#ffffff55')}
/* It is dark only while the story has it dark */
function campBeam(P,t,n){const [x,y]=P.lamp0,on=save.act!==1;if(!on){box(x-1,y-1,3,3,'#241c34');return}box(x-1,y-2,3,4,'#fff6c0');box(x,y-1,1,2,'#ffffff');warm(x,y,10+n*16,'#ffe9a0',.35+n*.5);if(n<=.05)return;const a=calmMotion?.5:t/2300;for(const s of [0,Math.PI]){const d=Math.cos(a+s),dy=Math.sin(a+s)*.1;if(Math.abs(d)<.12)continue;const L=Math.abs(d)*P.w*.34;for(let q=4;q<L;q+=2){g.globalAlpha=.2*n*(1-q/L);const e=1+q*.085;box(d>0?x+q:x-q-1,y+dy*q-e/2,2,e,'#fff0b8')}}g.globalAlpha=1}
/* Where things stand. Everything is measured in the picture's own pixels, and one of those is px on the screen */
function campPlan(){const iw=innerWidth,ih=innerHeight,tall=iw<ih*1.04,px=tall?clamp(Math.floor(iw/180),2,7):clamp(Math.min(Math.round(ih/225),Math.floor(iw/330)),2,10),w=Math.ceil(iw/px),h=Math.ceil(ih/px),s=tall?clamp(Math.min(Math.floor((w-10)/41),Math.floor(h*.24/15)),2,9):clamp(Math.min(Math.floor(w*.46/41),Math.floor(h*.285/15)),2,8),nameY=tall?Math.round(h*.026)+3:Math.round(h*.045)+3,nameEnd=nameY+14*s+s+2+3,hz=Math.round(h*(tall?.4:.43)),gy=Math.round(h*(tall?.565:.685)),row=Math.round(h*(tall?.612:.74)),dy=tall?[3,-4,-7,-4,3]:[3,-1,-2,-1,3]
 const fire=tall?[Math.round(w*.5),Math.round(h*.662)]:[Math.round(w*.755),Math.round(h*.825)],me=tall?[Math.round(w*.1)+2,Math.round(h*.765)]:[Math.round(w*.582),Math.round(h*.846)],cat=tall?[Math.round(w*.86),Math.round(h*.662)]:[Math.round(w*.9),Math.round(h*.842)]
 return{iw,ih,tall,px,w,h,s,nameY,nameEnd,nameX:tall?Math.round((w-40*s)/2):Math.round(w*.045)+2,hz,gy,fire,me,cat,light0:tall?[Math.round(w*.17),Math.round(hz+(gy-hz)*.58)]:[Math.round(w*.545),Math.round(hz+(gy-hz)*.24)],friends:apps.map((a,k)=>({x:Math.round(tall?w*(k+.5)/5:w*(.6+.077*(k+.5))),y:row+dy[k],span:tall?w/5:w*.077})),row,planks:[],lit:0,name:'ARSHAD AIYOOB'}}
/* A soft round glow. The water uses it too */
function glowAt(x,y,r,c){const G=g.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,c);G.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,G)}
