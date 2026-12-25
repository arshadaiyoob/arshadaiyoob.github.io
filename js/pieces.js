/* The big drawn pieces: the telescope, the sentinel and the garden beds.
   A piece is painted once with real light and shade, gets its ink outline by itself, and is then moved about. */
const pieces={}
function piece(key,hw,hi,lo,draw,line=true){return pieces[key]??=(()=>{const c=document.createElement('canvas'),w=hw*2+1,h=hi+lo,old=g,s=seed;c.width=w;c.height=h;g=c.getContext('2d');g.translate(hw,hi);seed=key.length*91+hi;draw();const k=g;g=old;seed=s
 if(line){const d=k.getImageData(0,0,w,h).data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>0;k.fillStyle=ink;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))k.fillRect(x-hw,y-hi,1,1)}
 c.hw=hw;c.hi=hi;c.tints={};return c})()}
/* The same shape in one flat colour, for a hit flash, an afterimage or a glow round the edge */
const tinted=(c,color)=>(c.tints??={})[color]??=(()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const k=o.getContext('2d');k.drawImage(c,0,0);k.globalCompositeOperation='source-in';k.fillStyle=color;k.fillRect(0,0,o.width,o.height);return o})()
const upside=c=>c.upside??=(()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const k=o.getContext('2d');k.translate(0,c.height);k.scale(1,-1);k.drawImage(c,0,0);o.hw=c.hw;o.hi=c.height-c.hi;o.tints={};return o})()
function lay(c,x,y,color,flip){const p=color?tinted(c,color):c;x=round(x);y=round(y)-c.hi;if(flip){g.save();g.translate(x*2+1,0);g.scale(-1,1);g.drawImage(p,x-c.hw,y);g.restore()}else g.drawImage(p,x-c.hw,y)}
const tones={violet:['#2b1c4a','#46307a','#6547a0','#8a69c8','#b79bec'],steel:['#1a1230','#2d2347','#453765','#665790','#9385bd'],gold:['#7a4a1c','#b8782a','#e5a93c','#ffd35b','#fff3b8'],bone:['#8a6448','#c4a070','#ecd4a0','#fff3d6'],ivory:['#8f7058','#c4a47c','#ecd6a8','#fff0cf','#fffaea'],blue:['#1d2856','#304a8c','#4c70b8','#7da0e0','#c2d9ff'],leaf:['#1d5a36','#2f8a46','#55b64a','#96de50'],orange:['#a84a1c','#dd7420','#ff9f33','#ffd070'],red:['#7c1d2c','#c23038','#f2564a','#ffa68a'],iron:['#1e1d33','#34344f','#50516f','#7a7c9c','#b3b6d0']}
const tone=(ramp,v,x,y)=>ramp[clamp(Math.floor((v+((x+y)&1?.035:-.035))*ramp.length),0,ramp.length-1)]
/* A solid lit from the upper left. n=2 is an egg, higher is a rounder box */
function lump(cx,cy,rx,ry,ramp,n=2){for(let y=Math.ceil(cy-ry);y<=cy+ry;y++)for(let x=Math.ceil(cx-rx);x<=cx+rx;x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(Math.abs(u)**n+Math.abs(v)**n<=1)box(x,y,1,1,tone(ramp,.52-u*.3-v*.42,x,y))}}

/* ---------- the telescope ---------- */
const scopeAt=t=>round(Math.sin(t/9000)*6)
const pierArt=()=>piece('pier',28,46,9,()=>{oval(0,0,25,7,'#4a4766');oval(0,-2,24,6,'#8b88a3');oval(0,-3,21,5,'#b0adc6');for(const x of [-10,10])lump(x,-4,5,3,tones.gold,2.4);for(let j=0;j<34;j++){const w=5+(j<5?5-j:0)+(33-j)*.07;for(let x=-round(w);x<=round(w);x++)box(x,-4-j,1,1,tone(j===7||j===8||j===26||j===27?tones.gold:tones.iron,.58-x/w*.5,x,j))}frame(-5,-24,11,10,'#1a1230','#b8782a');lump(0,-39,9,6,tones.gold,3)})
const scopeArt=k=>piece('scope'+k,58,106,6,()=>{const a=(62+k*.5)*Math.PI/180,dx=Math.cos(a),dy=-Math.sin(a),nx=-dy,ny=dx,py=-42,at=(u,v)=>[dx*u+nx*v,py+dy*u+ny*v]
 for(let v=6;v<27;v++){const [x,y]=at(0,v);box(x-1,y-1,3,3,v%3?'#b8782a':'#ffd35b')}{const [x,y]=at(0,26);lump(x,y,7,7,tones.iron,2);lump(x,y,3,3,tones.gold,2)}
 const tube=(v0,parts,cap)=>{const end=parts[parts.length-1][1],R=parts[parts.length-1][2];for(let y=-105;y<5;y++)for(let x=-56;x<57;x++){const u=dx*x+dy*(y-py),v=nx*x+ny*(y-py)-v0;for(const [a0,a1,r,ramp] of parts){const s=v/r;if(Math.abs(s)>1)continue;const w=u+r*.36*Math.sqrt(1-s*s);if(w<a0||w>=a1)continue;box(x,y,1,1,tone(ramp,Math.cos(Math.asin(s)+.5)*.98,x,y));break}
   const e=((u-end)/(R*.36))**2+(v/R)**2;if(e<=1)box(x,y,1,1,e>.62?tones.gold[v<0?3:1]:cap?(e>.5?'#173a6b':v<-R*.25?'#8fdcff':v<R*.2?'#3f97d8':'#2467ad'):'#2467ad')}}
 tube(0,[[-31,-27,3.4,tones.iron],[-27,-21,2.6,tones.gold],[-21,-17,4.6,tones.gold],[-17,-13,6.2,tones.iron],[-13,17,6.8,tones.ivory],[17,20,8.2,tones.gold],[20,40,7.8,tones.ivory],[40,43,8.6,tones.gold],[43,55,9.6,tones.blue]],true)
 for(const u of [-11,2])for(let v=-13;v<-5;v++){const [x,y]=at(u,v);box(x,y,2,2,'#7a4a1c')}tube(-13.5,[[-20,-16,1.8,tones.iron],[-16,6,2.7,tones.gold],[6,10,3.4,tones.iron]])
 {const [x,y]=at(-19,6);lump(x,y,3,3,tones.gold,2)}for(const u of [-7,7])for(let v=-7;v<=7;v+=.5){const [x,y]=at(u-2.4*Math.sqrt(1-(v/7.2)**2),v);box(x,y,2,2,v<-2?'#6f7296':'#34344f')}
 oval(0,py,8,8,ink);oval(0,py,7,7,'#e5a93c');oval(0,py,5,5,'#34244a');for(let j=0;j<6;j++)for(let q=0;q<6;q++)box(Math.cos(j/6*TAU+a)*q,py+Math.sin(j/6*TAU+a)*q,1,1,'#ffd35b');for(let j=0;j<12;j++)box(Math.cos(j/12*TAU+a)*7,py+Math.sin(j/12*TAU+a)*7,1,1,'#7a4a1c');lump(0,py,2,2,tones.gold)})
function drawScope(o,t){oval(o.x,o.y+2,28,6,'#140d1a66');lay(pierArt(),o.x,o.y);const b=t/700;for(let k=0;k<4;k++)box(o.x+Math.cos(b)*k,o.y-19+Math.sin(b)*k,1,1,'#ffe27a');box(o.x,o.y-19,1,1,'#fff');const k=scopeAt(t);lay(scopeArt(k),o.x,o.y)
 const a=(62+k*.5)*Math.PI/180,x=round(o.x+Math.cos(a)*55),y=round(o.y-42-Math.sin(a)*55),u=(t/3400)%1;if(u<.16){const r=u<.05||u>.11?1:3;box(x-r-2,y,r*2+1,1,'#fff');box(x-2,y-r,1,r*2+1,'#fff')}else box(x-4,y,2,1,'#fff')}

/* ---------- the sentinel ---------- */
const crack=(x,y,s)=>{for(const c of s){box(x-1,y,3,1,'#1a1230');box(x,y,1,1,'#ffa04a');x+=c==='r'?1:c==='l'?-1:0;y+=1}}
const sentinelArt={
 foot:()=>piece('sn_foot',10,17,3,()=>{lump(0,-10,5,7,tones.steel,3);lump(0,-3,8,5,tones.violet,3);box(-7,0,15,1,'#2b1c4a');box(-4,-8,9,2,'#e5a93c');box(-4,-8,4,1,'#fff3b8')}),
 body:hurt=>piece('sn_body'+hurt,23,31,12,()=>{lump(0,-6,13,8,tones.steel,3);for(let j=0;j<12;j++){const w=j>8?(12-j)*1.4:5.5;for(let x=-round(w);x<=round(w);x++)box(x,-3+j,1,1,Math.abs(x)===4&&j<9?'#e5a93c':x===-2||x===2?'#8f2434':x<0?'#d23c42':'#b52f3a')}
  lump(0,-17,19,12,tones.violet,3.2);for(const s of [-1,1]){for(let j=0;j<9;j++)box(s*(9+j*.55),-23+j*1.2,1,2,'#46307a');for(const y of [-22,-12])box(s*15,y,2,2,'#ffd35b')}for(let x=-12;x<=12;x++){const y=-28+round(x*x/34);box(x,y,1,3,x<0?'#ffd35b':'#e5a93c');box(x,y+2,1,1,'#7a4a1c')}
  for(let x=-13;x<=13;x++)box(x,-7,1,4,tone(tones.gold,.62-x*.03,x,0));for(const x of [-10,10])box(x-1,-6,2,2,'#7a4a1c');oval(0,-16,8,7,'#2b1c4a');oval(0,-16,7,6,'#e5a93c');oval(0,-16,5,5,'#7a4a1c');oval(0,-16,4,4,'#1a0c26')
  if(hurt){crack(-13,-22,'rdrrd');crack(12,-20,'ldldrdl');crack(-9,-13,'rdr')}}),
 pad:hurt=>piece('sn_pad'+hurt,14,15,10,()=>{for(let j=0;j<6;j++)for(let x=-round((5-j)*.6);x<=round((5-j)*.6);x++)box(x-1,-8-j,1,1,x<0?'#fff3d6':'#c4a070');lump(0,0,11.5,8.5,tones.violet,2.5);for(let x=-10;x<=10;x++){const y=round(6*Math.sqrt(1-(x/11)**2));box(x,y,1,2,x<-2?'#ffd35b':x<5?'#e5a93c':'#b8782a')}for(let x=-7;x<=7;x++)box(x,round(1+2*Math.sqrt(1-(x/9)**2)),1,1,'#46307a');if(hurt)crack(-4,-6,'rdrdldr')}),
 fist:()=>piece('sn_fist',11,17,13,()=>{lump(0,-8,6,8,tones.steel,3);box(-6,-3,13,3,'#e5a93c');box(-6,-3,7,1,'#fff3b8');box(-6,-1,13,1,'#7a4a1c');lump(0,5,9,7,tones.violet,3);for(const x of [-5,-1,3])box(x,6,1,5,'#2b1c4a');for(const x of [-7,-3,1,5])box(x,4,2,1,'#b79bec')}),
 helm:hurt=>piece('sn_helm'+hurt,26,34,4,()=>{for(const s of [-1,1])for(let k=0;k<(hurt&&s>0?5:13);k++)lump(s*(12+k*.95-(k>8?(k-8)*.9:0)),-13-k*k*.1,4.4-k*.3,4-k*.24,tones.bone,2);lump(0,-11,14.5,12,tones.violet,3);lump(0,-21,3,7,tones.gold,2.6);for(let x=-14;x<=14;x++){const y=-14+round(Math.abs(x)*.16);box(x,y,1,3,x<-3?'#ffd35b':x<6?'#e5a93c':'#b8782a');box(x,y+2,1,1,'#7a4a1c')}
  box(-11,-10,23,7,'#120a20');box(-2,-4,5,5,'#120a20');for(const x of [-9,-6,5,8])box(x,-2,2,3,'#2b1c4a');for(const x of [-13,12])box(x,-6,2,2,'#ffd35b');if(hurt){crack(7,-21,'rdrdlr');crack(-8,-20,'ldd')}})}
function sentinelPose(f,t){const s=(f.dir?.[0]??1)<0?-1:1,w=Math.sin(t/120),b=Math.sin(t/260),st=f.dead?'over':f.state,L=(a,b)=>s<0?[[-a[0],a[1]],[-b[0],b[1]]]:[a,b]
 if(st==='wind')return{b:5,h:[0,2],f:[[-25,-31],[25,-31]],up:true,feet:[[-11,0],[11,0]]}
 if(st==='jump'){const k=1-f.t/.46;return{b:0,h:[0,k>.55?3:-1],f:k>.55?[[-17,-1],[17,-1]]:[[-24,-34],[24,-34]],up:k<=.55,feet:[[-8,-2],[8,-4]]}}
 if(st==='aim')return{b:4,x:-s*4,h:[s*4,2],f:L([-25,-14],[21,-1]),feet:[[-12,0],[12,0]]}
 if(st==='rush'){const r=Math.sin(t/45);return{b:3,x:s*5,h:[s*6,3],f:L([12,-5],[29,-12]),feet:[[-9,Math.min(0,r*5)],[9,Math.min(0,-r*5)]],ghost:true}}
 if(st==='tired')return{b:7+b,h:[2,6],f:[[-26,-3-b],[26,-3-b]],feet:[[-12,0],[12,0]]}
 if(st==='over')return{b:9,h:[0,8],f:[[-25,-5],[25,-5]],feet:[[-13,0],[13,0]]}
 return{b:b*1.2,h:[0,b*.6],f:[[-24,w*2],[24,-w*2]],feet:[[-9,Math.min(0,w*4)],[9,Math.min(0,-w*4)]]}}
function drawBoss(f,t){const st=f.state,A=sentinelArt,hot=!f.dead&&['wind','aim','rush','jump'].includes(st),tired=st==='tired'&&!f.dead,hurt=f.hp<=7?1:0,P=sentinelPose(f,t),X=f.x+(!f.dead&&(st==='wind'||st==='aim')?Math.sin(t/18)*1.4:0),Y=f.y-f.z,flash=f.flash>T?'#ffffff':''
 oval(f.x,f.y+2,25-f.z/5,6-f.z/16,'#4a242e88')
 const figure=(X,Y,c)=>{const bx=X+(P.x||0),by=Y-9+P.b,arms=()=>{for(const i of [0,1])lay(P.up?upside(A.fist()):A.fist(),bx+P.f[i][0],by-5+P.f[i][1],c,i===1)},pads=()=>{for(const i of [0,1])lay(A.pad(hurt),bx+(i?20:-20),by-20-(P.up?3:0),c,i===1)};for(const i of [0,1])lay(A.foot(),X+P.feet[i][0],Y+P.feet[i][1],c,i===1);if(P.up)arms();g.save();g.beginPath();g.rect(bx-40,by-60,80,f.y-f.z+4-(by-60));g.clip();lay(A.body(hurt),bx,by,c);g.restore();pads();lay(A.helm(hurt),bx+P.h[0],by-25+P.h[1],c);if(!P.up)arms();return[bx,by]}
 if(P.ghost&&!calmMotion)for(const k of [2,1]){g.globalAlpha=.3/k;figure(X-f.dir[0]*13*k,Y-f.dir[1]*9*k,'#8a69c8')}g.globalAlpha=1
 const [bx,by]=figure(X,Y,flash),hx=round(bx+P.h[0]),hy=round(by-25+P.h[1]),cy=round(by-16),cx=round(bx)
 if(!flash){if(!f.dead){const e=hot?['#ff4038','#ffd0b0']:['#5fe6e0','#e8ffff'],n=tired?2:4;for(const s of [-1,1]){const x=hx+s*6-2;box(x,hy-9+(4-n),5,n,e[0]);if(!tired){box(s<0?x+3:x,hy-9,2,1,'#120a20');box(x+2,hy-7,2,1,e[1])}}
   const u=.5+.5*Math.sin(t/(tired?90:hot?70:300)),r=tired?4:3;oval(cx,cy,r,r,tired?'#ffb52e':hot?'#e0402f':'#d99a2b');oval(cx,cy,r-1,r-1,tired?'#ffe98a':hot?'#ff9a5a':'#ffd35b');box(cx-1,cy-2,2,2,u>.4?'#fff':'#fff3b8');warm(cx,cy,tired?34:24,tired?'#ffc040':hot?'#ff4038':'#ffb040',(tired?.45:.22)+u*.15);if(hot)warm(hx,hy-7,20,'#ff3020',.4)}}
 if(tired)for(let k=0;k<3;k++){const u=t/260+k*2.1;box(hx+Math.cos(u)*19-1,hy-27+Math.sin(u)*4,3,3,'#ffe27a');box(hx+Math.cos(u)*19,hy-26+Math.sin(u)*4,1,1,'#fff');const v=(t/900+k/3)%1;g.globalAlpha=(1-v)*.6;box(hx+(k-1)*9,hy-4-v*16,2+v*2,2+v*2,'#e8e0f4');g.globalAlpha=1}
 if(st==='rush'&&!f.dead)for(let k=0;k<5;k++){const u=(t/240+k/5)%1;g.globalAlpha=1-u;box(f.x-f.dir[0]*(8+u*26)+(k%3-1)*8,f.y-u*7,3,2,'#e3b98a');g.globalAlpha=1}
 frame(98,23,105,11,ink,'#b8782a');box(102,26,97,5,'#4a2438');const k=97*Math.max(0,f.hp)/f.full;box(102,26,k,5,'#e8443f');box(102,26,k,2,'#ff8a70');for(let j=1;j<7;j++)box(102+j*97/7,26,1,5,'#33223a66');g.font='9px Pixel';g.textAlign='center';g.fillStyle=cream;g.fillText('SENTINEL',150,20)}

/* ---------- the garden beds ---------- */
const bedArt=()=>piece('bed',36,25,20,()=>{const plank=(x,y,w,h,v)=>{for(let i=0;i<w;i++)for(let j=0;j<h;j++)box(x+i,y+j,1,1,j===0?'#f5b873':j===h-1?'#7d4326':hash(i>>3,y+j*7+v)>.72?'#b3683a':hash(i>>2,y+j)>.8?'#d98b50':'#c67842')};plank(-30,-18,61,5,1);for(const x of [-33,27])for(let j=0;j<24;j++){box(x,-14+j,7,1,x<0?'#d98b50':'#a55c34');box(x<0?-33:33,-14+j,1,1,x<0?'#f5b873':'#7d4326')};box(-26,-13,53,21,'#3d2218');plank(-31,7,63,5,3);plank(-31,12,63,4,5);for(const x of [-12,13])box(x,7,1,5,'#7d4326');for(const x of [-1,20,-22])box(x,12,1,4,'#7d4326')
 for(const [x,y,h] of [[-34,-22,12],[29,-22,12],[-34,2,16],[29,2,16]]){for(let j=0;j<h;j++){box(x,y+j,6,1,'#b3683a');box(x,y+j,2,1,'#e39a5a');box(x+5,y+j,1,1,'#7d4326')}box(x,y,6,3,'#ffd59a');box(x,y+3,6,1,'#7d4326')}})
const soilArt=k=>piece('soil'+k,27,14,9,()=>{const C=k?[['#5a3322','#8c5434','#b87a4a'],['#3b2119','#5d3627','#7f4e38']][k-1]:['#7a5232','#93683f','#ab8050'];for(let y=-13;y<8;y++)for(let x=-26;x<27;x++){let v;if(k){const u=((y+13+round(Math.sin(x/6)*.7))%7+7)%7;v=u===0||u===6?0:u===1?2:1;if(hash(x,y)>.9)v=clamp(v+(x&1?1:-1),0,2)}else v=hash(x>>1,y)>.78?2:hash(x>>2,y>>1)>.45?1:0;box(x,y,1,1,C[v])}
 if(k===2)for(let j=0;j<14;j++)box(R(50)-25,R(19)-12,2,1,'#8a6a78');if(k)return
 for(let j=0;j<9;j++){const x=R(44)-22,y=R(15)-9;oval(x,y,4+R(4),2+R(2),'#4c9440');oval(x-1,y-1,3+R(3),1+R(2),'#69b548')}for(let j=0;j<34;j++){const x=R(50)-25,y=R(17)-8,h=3+R(5);box(x,y-h,1,h,'#3b8a3c');box(x+1,y-h+1,1,h-1,'#7cc94e');box(x-1,y-h+2,1,h-2,'#58ab46')}
 for(const [x,y] of [[-18,-6],[4,-9],[17,-2],[-6,1]]){box(x,y,1,5,'#3b8a3c');lump(x,y-1,2,2,['#e09a1c','#ffcd2f','#fff08a'])}for(const [x,y] of [[-11,3],[11,4]]){box(x,y-3,1,4,'#6ba44a');oval(x,y-5,1,1,'#fff')}for(const [x,y] of [[-22,4],[22,3]])lump(x,y,3,2,tones.iron)},false)
const cropArt=(i,q)=>piece('crop'+i+q,11,22,6,()=>{const k=q/8,leaf=(x,y,a,b)=>lump(x,y,a,b,tones.leaf)
 if(q<2){const h=[5,3,2][i];box(0,-h,1,h+1,'#4fae48');if(i===0)for(const [x,y] of [[-1,-4],[1,-5],[-2,-6],[2,-7],[0,-7]])box(x,y,1,2,'#7cd04c');else{leaf(-i-1,-h-1,1+i,1.4);leaf(i+1,-h-1,1+i,1.4)}return}
 if(i===0){const h=5+k*9;if(k>.55)lump(0,1,k<1?1.6:2.8,k<1?1.6:2.6,tones.orange,2.4);for(const a of k<.5?[-.5,0,.5]:[-.95,-.5,0,.5,.95])for(let u=0;u<h*(1-Math.abs(a)*.25);u++){const x=Math.sin(a)*u*.95,y=-1-u*Math.cos(a)-(a?Math.sin(u/h*2.6)*1.5:0);box(x,y,1,1,u<h*.4?'#2f8a46':'#55b64a');if(u>h*.35&&u%3===1){box(x-1,y,1,1,'#96de50');box(x+1,y-1,1,1,'#7cd04c')}}}
 if(i===1){const h=6+k*11;if(k>.3)box(0,-19,1,20,'#d9a868');for(const [x,y,r] of [[-2,-.3,3.2],[3,-.42,3],[-1,-.68,3.4],[2,-.92,2.6]])leaf(x*(.5+k*.6),h*y,r*(.55+k*.45),r*(.5+k*.4));if(k>.45)for(const [x,y] of [[-4,-.28],[4,-.5],[-2,-.74],[2,-.2]])lump(x,h*y,k<1?1.5:2.5,k<1?1.5:2.5,k<1?['#7fae3c','#b9dc58']:tones.red)}
 if(i===2){const r=k*6.4;for(const [x,y] of [[-6,0],[6,-1],[-4,-4],[4,-5]])leaf(x*(.4+k*.6),y*k,1.5+k*2.6,1.2+k*1.8);if(k>.35&&k<.7)lump(3,-5*k,2,2,['#e09a1c','#ffcd2f','#fff08a']);if(k>.45){lump(0,-r*.62,r,r*.78,tones.orange,2.3);if(r>4)for(const x of [-.55,0,.55])for(let y=-r*1.2;y<0;y++)box(x*r,y,1,1,'#c9641c');box(0,-r*1.4-1,2,3,'#4b8a3a')}}})
const signArt=i=>piece('sign'+i,8,15,3,()=>{box(-1,-6,2,8,'#8a4f33');box(-6,-14,13,10,'#f0c88c');box(-6,-14,13,1,'#fff0cf');box(-6,-5,13,1,'#b3683a');itemIcon(g,i,0,-8.5,.45)})
function plotsDraw(t){for(const [j,{x,y}] of spots.entries()){const s=plotStage(j),i=eco.plants[j],on=dist(x,y+8)<34,B=bedArt(),X=round(x),Y=round(y);box(X-33,Y+16,68,3,'#1f5b3855');if(on)for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]])lay(B,X+a,Y+b,'#ffe27a');lay(B,X,Y);lay(soilArt(s>1&&s!==2?2:s===2?1:s),X,Y)
  if(s===2)for(const b of [-8,-1,6])for(const a of [-19,-11,-3,5,13,21]){oval(X+a,Y+b-2,2,1,'#5a3322');box(X+a-1,Y+b-3,2,1,'#c98a58');box(X+a,Y+b-2,1,1,'#fff0cf')}
  if(s>2){const k=s===3?1:clamp(1-(plots[j]-Date.now())/crops[i].ms,0,1),q=s===3?8:Math.min(7,Math.floor(k*8)),P=cropArt(i,q),spot=i===2?[[-17,1],[0,3],[17,1]]:[[-18,-4],[-1,-5],[16,-4],[-10,5],[7,5]];for(const [n,[a,b]] of spot.entries()){const w=round(Math.sin(t/620+a*.2+x)*(q>2?1:0)),u=X+a-P.hw,v=Y+b-P.hi,cut=14;oval(X+a,Y+b+1,5,1,'#24130f88');g.drawImage(P,0,cut,P.width,P.height-cut,u,v+cut,P.width,P.height-cut);g.drawImage(P,0,0,P.width,cut,u+w,v,P.width,cut)
    if(s===3&&((t/900+n*.37+j*.2)%1)<.16){box(X+a+4,Y+b-12,1,5,'#fff');box(X+a+2,Y+b-10,5,1,'#fff')}}}
  if(s>1)lay(signArt(i),X+41,Y+14)}}
