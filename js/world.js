/* The island: one hand-laid map with its own shape in every direction. Painted once, then lit, rained on and lived in. */
const landW=1760,landH=1200,CELL=5,COLS=landW/CELL,ROWS=landH/CELL,solid=new Uint8Array(COLS*ROWS),isleWet=new Uint8Array(COLS*ROWS)
const map=document.createElement('canvas'),bg=map.getContext('2d')
const titles=['Garden','Arena','Observatory','Vault','About','Guild','Skills','Contact','HashCoders','JWT Lab','UTCE','Portfolio']
const places=[[610,566],[170,478],[560,196],[130,862],[868,566],[980,522],[1104,566],[1092,742],[908,252],[1480,316],[1480,604],[1186,302]].map(([x,y],id)=>({x,y,id,name:titles[id]}))
const hub=[980,625],light=[1330,1040],piers=[{x:955,y:1052,name:'Harbor'},{x:300,y:684,name:'Wildwood pond'}],stall={x:900,y:700}
const river=[[905,-40],[885,110],[838,230],[792,330],[752,450],[745,560],[757,650],[735,780],[672,900],[610,1050]]
const roads=[[hub,[980,580],[980,528]],[hub,[920,604],[868,588],[868,572]],[hub,[1050,604],[1104,588],[1104,572]],[hub,[1010,700],[1040,768],[1092,758]],
 [hub,[880,640],[757,640],[660,640],[600,632],[505,612],[420,566],[330,520],[250,520],[172,494]],[[610,636],[610,572]],[[610,636],[650,560],[640,450],[585,350],[560,270],[560,202]],
 [[585,345],[690,330],[792,326],[880,320],[908,290],[908,258]],[[908,290],[990,320],[1070,385],[1165,470],[1168,580],[1120,630],hub],[[1165,470],[1190,390],[1186,308]],[[1190,390],[1300,420],[1400,440],[1480,430],[1480,322]],
 [[1120,630],[1230,650],[1330,690],[1400,700]],[hub,[985,730],[960,830],[950,930],[955,990]],[[950,935],[1080,925],[1210,940],[1300,985],[1330,1046]],[[420,566],[400,640],[330,650],[300,656]],[[330,650],[220,700],[172,785],[184,868],[132,876]],[[330,520],[345,420],[290,350],[225,330]],[hub,[930,672],[900,712]]]
const spots0=[[940,945],[1210,925],[1064,905],[930,830],[1012,760],[1046,640],[905,620],[700,622],[565,606],[440,592],[318,500],[240,540],[372,662],[205,730],[622,430],[590,300],[702,346],[968,296],[1140,430],[1290,400],[1455,452],[1240,632],[1350,712],[1308,1018]]
const posts=spots0.map(([x,y],i)=>({x,y,i,lit:false}))
const isle=[1480,300,70,46],lake=[1480,300,138,94],pond=[300,702,66,35],oval0=[1480,706,138,82],terrace=[560,170,125,75]
const inOval=([a,b,c,d],x,y)=>Math.sqrt(((x-a)/c)**2+((y-b)/d)**2)
const shore=x=>1000+8*Math.sin(x/57)+5*Math.sin(x/23)+96*Math.exp(-(((x-1330)/72)**2))
function spline(p,gap=4){const out=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c,n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/gap));for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);out.push([q(0),q(1)])}}out.push(p[p.length-1]);return out}
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
const blobs=(x,y,s)=>{const a=x/s,b=y/s,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,f=u*u*(3-2*u),k=v*v*(3-2*v);return lerp(lerp(hash(i,j),hash(i+1,j),f),lerp(hash(i,j+1),hash(i+1,j+1),f),k)}
function zoneAt(x,y){if(under)return region0(x,y).name+(cryptHere?' Crypt':' Caves');if(farOut(x,y)>0)return farOut(x,y)<40?'The Old Road':(probe(x,y),P.r.name);return y>850&&x>690?'Harbor':x<505&&y>290?'Wildwood':x<745&&y<470?'Star Hill':x>1290&&y<535?'Lab Lake':x>1290?'Cricket Ground':y<480?'Mill Road':'Village'}
const wild=(x,y)=>clamp((540-x)/90,0,1)*clamp((y-270)/60,0,1)
let wet,road
const fill=(x0,y0,x1,y1,v)=>{for(let j=Math.max(0,Math.floor(y0/CELL));j<=Math.min(ROWS-1,Math.floor(y1/CELL));j++)for(let i=Math.max(0,Math.floor(x0/CELL));i<=Math.min(COLS-1,Math.floor(x1/CELL));i++)solid[j*COLS+i]=v}

function buildWorld(){
 map.width=landW;map.height=landH;g=bg;seed=4711;solid.fill(0)
 wet=new Float32Array(landW*landH).fill(-99);road=new Float32Array(landW*landH).fill(99)
 const stamp=(pts,r,put)=>{for(const [px,py] of pts)for(let y=Math.max(0,Math.floor(py-r));y<Math.min(landH,py+r);y++)for(let x=Math.max(0,Math.floor(px-r));x<Math.min(landW,px+r);x++)put(y*landW+x,Math.hypot(x-px,y-py))}
 stamp(spline(river,3),27,(i,d)=>{if(18-d>wet[i])wet[i]=18-d});for(const r of roads)stamp(spline(r),19,(i,d)=>{if(d<road[i])road[i]=d})
 for(let y=190;y<410;y++)for(let x=1330;x<1630;x++){const d=Math.min((1-inOval(lake,x,y))*94,(inOval(isle,x,y)-1)*46),i=y*landW+x;if(d>wet[i])wet[i]=d}
 for(let y=655;y<750;y++)for(let x=225;x<375;x++){const d=(1-inOval(pond,x,y))*35,i=y*landW+x;if(d>wet[i])wet[i]=d}
 const im=bg.createImageData(landW,landH),px=new Uint32Array(im.data.buffer),C=h=>{const n=parseInt(h.slice(1),16);return 0xff000000|(n&255)<<16|(n&0xff00)|n>>16}
 const K=Object.fromEntries('g:#88cf56 g2:#9bdb5b g3:#79c452 w:#5fae4c w2:#6fbd50 w3:#519b46 d:#f4c577 d2:#e7aa60 d3:#ffe394 de:#c09b4f b1:#599445 b2:#945938 b3:#d9934d a0:#baf6cf a1:#47d6d0 a2:#31bace a3:#2ba7ce a4:#2795c0 a5:#2283b0 s:#f6dc9f s2:#ecc987 s3:#fff0c4 s4:#cda763 p:#dcbc8d p2:#c39f70 p3:#a47f58 m1:#7fce50 m2:#93dc62 c:#fff6da y:#e3c084 y2:#cfa869'.split(' ').map(s=>{const [k,v]=s.split(':');return [k,C(v)]}))
 for(let y=0,i=0;y<landH;y++)for(let x=0;x<landW;x++,i++){
  const h=hash(x>>1,y),h2=hash(x,y*3+7),wob=1.6*Math.sin(x/9+y/13)+1.2*Math.sin(y/7-x/17),sea=x<470||x>1720?Math.min(y-shore(x),y-shore(x)):y-shore(x);let v,d=wet[i]+(wet[i]>-20?wob*.8:0)
  if(sea>-2+wob){const s=sea-wob;v=s<1?K.a0:s<5?K.a1:s<11?K.a2:s<46?K.a3:s<96?K.a4:K.a5;if(s>2&&hash(x>>2,y)>.965)v=s<30?K.a0:K.a1}
  else if(d>0){v=d<2?K.a0:d<5?K.a1:d<9?K.a2:K.a3;if(d>2&&hash(x>>2,y)>.94)v=K.a1}
  else if(d>-6&&sea<-30)v=d>-2?K.b3:d>-4?K.b2:K.b1
  else if(sea>-34+wob*3){v=sea>-7?K.s2:h>.93?K.s2:h2>.985?K.s3:K.s;if(road[i]<9)v=h>.8?K.d2:K.d}
  else if(sea>-37+wob*3)v=K.s4
  else{const r=road[i]+wob*.5,pz=inOval([hub[0],hub[1],72,52],x,y),ov=inOval(oval0,x,y)
   if(pz<1){const ring=Math.floor(pz*7),a=Math.atan2((y-hub[1])/52,(x-hub[0])/72)*(ring*2+3)*1.3;v=pz>.965?K.p3:(pz*7)%1<.12||((a%1)+1)%1<.09?K.p2:h2>.95?K.p3:hash(ring,Math.floor(a))>.6?K.s2:K.p}
   else if(ov<1){v=ov>.955&&ov<.985?(Math.floor(Math.atan2(y-706,x-1480)*26)%2?K.c:K.m1):Math.floor((x+4)/17)%2?K.m1:K.m2;if(Math.abs(x-1480)<9&&Math.abs(y-706)<35)v=h>.85?K.y2:K.y;if(Math.abs(x-1480)<12&&(Math.abs(y-678)<1||Math.abs(y-734)<1))v=K.c}
   else if(r<9)v=h>.94?K.d2:h2>.97?K.d3:K.d
   else if(r<10.6)v=K.de
   else{const w=wild(x,y)>hash(x>>1,(y>>1)+99);v=h>.955?(w?K.w2:K.g2):h<.04?(w?K.w3:K.g3):w?K.w:K.g}}
  px[i]=v}
 bg.putImageData(im,0,0)
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const x=i*CELL+2,y=j*CELL+2;if(wet[y*landW+x]>-1||y-shore(x)>2)solid[j*COLS+i]=isleWet[j*COLS+i]=1}
 const at=(x,y)=>{const i=clamp(round(y),0,landH-1)*landW+clamp(round(x),0,landW-1);return{w:Math.max(wet[i],y-shore(x)),r:road[i]}}
 for(let j=0;j<21000;j++){const x=R(landW),y=R(landH),a=at(x,y);if(a.w>-37&&y>930||a.w>-7||a.r<11||inOval(oval0,x,y)<1||inOval([...hub,72,52],x,y)<1)continue;const w=wild(x,y)>.5;box(x,y-2,1,2,w?'#3f8a45':'#5bb24d');box(x+2,y-1,1,2,w?'#4a9446':'#63b949');box(x-1,y-2,1,1,w?'#8cc255':'#bcdf64')}
 for(let j=0;j<430;j++){const x=R(landW),y=R(landH);if(wild(x,y)>.6&&R(3))continue;for(let k=0;k<R(6);k++){const a=x+R(16),b=y+R(8),q=at(a,b);if(q.w<-9&&q.r>12&&!(b>930&&q.w>-40)&&inOval(oval0,a,b)>1.03&&inOval([...hub,72,52],a,b)>1.05)flower(a,b)}}
 cliff();beds();for(const p of places)frontYard(p)
 bridgeH(757,640);bridgeH(792,326);bridgeV(1480,340,400,11,10);bridgeV(955,986,1066,12);bridgeV(300,652,694,9)
 for(const p of places)fill(p.x-31,p.y-46,p.x+31,p.y-1,1)
 fill(hub[0]-15,hub[1]-10,hub[0]+15,hub[1]+3,1);fill(light[0]-18,light[1]-26,light[0]+18,light[1]-3,1);fill(stall.x-24,stall.y-12,stall.x+24,stall.y,1)
 plant(at);coinSpots(at);openRoads(at)
 for(const p of posts){p.lit=save.lamps.includes(p.i);prop(p.x,p.y,30,(x,y)=>post(x,y,p.lit),14);fill(p.x-2,p.y-2,p.x+2,p.y,1)}
 props.sort((a,b)=>a.y-b.y);wet=road=null}
function cliff(){const [cx,cy,rx,ry]=terrace;for(let x=cx-rx;x<=cx+rx;x++){const k=Math.sqrt(1-((x-cx)/rx)**2),y=round(cy+ry*k),h=round(4+9*k),stair=Math.abs(x-cx)<12
  if(stair){for(let j=0;j<h;j++)box(x,y+j,1,1,j%4===0?'#ffe394':j%4===3?'#a0693f':'#dfa763');continue}
  box(x,y-1,1,2,'#c6ea74');for(let j=1;j<h;j++)box(x,y+j,1,1,hash(x>>1,j>>1)>.72?'#7d5240':hash(x>>2,j)>.5?'#a2704c':'#b98358');box(x,y+h,1,3,'#4f8f46');fill(x,y-1,x,y+h,1)}
 for(let k=0;k<4;k++)for(let x=460+k*8;x<540;x+=11)if(inOval(terrace,x,120+k*13)<.84){bush(x,120+k*13)}
 for(let k=0;k<4;k++)for(let x=590;x<660-k*8;x+=11)if(inOval(terrace,x,120+k*13)<.84){bush(x,120+k*13)}
 for(const [x,y] of [[1474,672],[1480,672],[1486,672],[1474,740],[1480,740],[1486,740]])box(x,y-7,2,8,cream)}
function beds(){for(const [x,y] of [[540,664],[584,664],[676,590]]){fence(x-21,y-10,4);frame(x-20,y,40,24,'#944e34',wood);for(let k=0;k<4;k++){box(x-19,y+2+k*5,38,3,'#773c30');for(let j=0;j<6;j++){box(x-17+j*6,y+2+k*5,3,3,'#ff9945');box(x-18+j*6,y+k*5,5,2,'#68bc42')}}fill(x-20,y-8,x+20,y+22,1)}}
function frontYard({x,y,id}){for(let k=0;k<9;k++){let u=x-30+R(60),v=y+R(7);box(u,v,5,2,'#ca9c62');box(u,v,5,1,'#ffdb97')}
 shade(x,y-1,30);for(let a of [-1,1])for(let j=0;j<5;j++)flower(x+a*32+R(12)-6,y+R(4))
 const pic=art['h'+id],c=document.createElement('canvas');c.width=c.height=80;const k=c.getContext('2d');k.drawImage(pic,0,0);const d=k.getImageData(0,0,80,80).data;let last=79;while(last>0){let any=false;for(let i=0;i<80;i++)if(d[(last*80+i)*4+3]>100)any=true;if(any)break;last--}
 const base=round((last+1)*.95);prop(x,y,78,(u,v,t)=>{g.imageSmoothingEnabled=false;g.drawImage(pic,u-38,v-base+1,76,76);if(id===4)anim('smoke',u+14,v-69,27,t,102);if(id===3)tile('key',u,v-24,25)},40)
 for(const a of [-1,1])if(!(id===8&&a<0)){prop(x+a*36,y+3,14,bakedBush(id*2+a),10);fill(x+a*36-4,y,x+a*36+4,y+3,1)}
 if(id===8)prop(866,y-2,40,(u,v,t)=>wheel(u,v,t),22)}
const cache={}
function bake(key,w,h,fn){return cache[key]??=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const old=g,s=seed;g=c.getContext('2d');seed=[...key].reduce((a,x)=>a*31+x.charCodeAt(0)|0,7);for(let i=0;i<4;i++)rand();fn();g=old;seed=s;return c})()}
const bakedBush=n=>{const c=bake('bush'+Math.abs(n%5),22,24,()=>bush(11,20));return(x,y)=>g.drawImage(c,x-11,y-20)}
const props=[];function prop(x,y,h,draw,w=18){props.push({x:round(x),y:round(y),h,w,draw})}
function pineTree(x,y){shade(x,y,11);frame(x-2,y-7,5,8,'#5b3a34');const p=['#123f47','#1b5a55','#2c7a5c','#57a968'];for(let k=0;k<4;k++){const w=13-k*3,b=y-5-k*9;for(let j=0;j<12;j++){const l=round(w*(1-j/13));box(x-l,b-j,l*2+1,1,p[j<2?0:j<7?1:2]);if(j%4===3)box(x-l+1,b-j,Math.max(1,l),1,p[2]);if(j===7)box(x-2,b-j,4,1,p[3])}}}
function palm(x,y){shade(x+2,y,10);for(let j=0;j<27;j++){const u=x+round(Math.sin(j/27*1.4)*6);box(u-1,y-j,4,1,j%4?'#a5673c':'#7a452e');box(u,y-j,1,1,'#d99a57')}const u=x+7,v=y-28;for(const [a,b,c] of [[-1,.1,15],[1,.1,15],[-1,.75,13],[1,.75,13],[-1,-.5,11],[1,-.5,11]])for(let k=0;k<c;k++){const X=u+a*k,Y=v+round(b*k*.8+k*k*.035-3);box(X,Y-1,2,2,'#1f7a4d');box(X,Y-2,1,1,'#7ccf4c');if(k%2)box(X,Y+1,1,3,'#2c9a55')}for(const a of [-2,2])oval(u+a,v,2,2,'#8b4a2b')}
function rock(x,y,s=1){shade(x,y,8*s);oval(x,y-3*s,7*s,round(5*s),ink);oval(x,y-3*s,7*s-1,round(5*s)-1,'#7d8597');oval(x-1,y-5*s,round(5*s)-1,round(3*s)-1,'#a9b1bf');box(x-3,y-6*s,3,1,'#dfe5ea')}
const treePic=i=>i<8?bake('tree'+i,40,48,()=>tree(20,42)):i<12?bake('pine'+i,34,56,()=>pineTree(17,50)):i<14?bake('palm'+i,44,56,()=>palm(16,50)):bake('rock'+i,26,20,()=>rock(13,16,i===14?1:.7))
/* Three roads run on through the trees at the edge of the map. Cut last, so nothing else in the village moves */
function openRoads(at){for(const q of gates){const p=spline(q.road,3);for(let k=props.length-1;k>=0;k--){const o=props[k];if(o.grown&&p.some(([x,y])=>Math.hypot(x-o.x,y-o.y)<25)){props.splice(k,1);fill(o.x-4,o.y-5,o.x+4,o.y,0)}}
  const near0=new Map;for(const [a,b] of p)for(let y=Math.floor(b-12);y<=b+12;y++)for(let x=Math.floor(a-12);x<=a+12;x++){if(!inIsle(x,y))continue;const k=y*landW+x,d=Math.hypot(x-a,y-b);if(!(near0.get(k)<=d))near0.set(k,d)}
  for(const [k,d] of near0){const x=k%landW,y=Math.floor(k/landW),e=at(x,y),r=d+.5*(1.6*Math.sin(x/9+y/13)+1.2*Math.sin(y/7-x/17)),h=hash(x>>1,y);if(e.r<9||e.w>-7||r>10.6)continue;box(x,y,1,1,r>=9?'#c09b4f':h>.94?'#e7aa60':hash(x,y*3+7)>.97?'#ffe394':'#f4c577')}
  for(const [x,y] of p)if(inIsle(x,y)&&at(x,y).w<-3)fill(x-7,y-7,x+7,y+7,0)
  for(let k=props.length-1;k>=0;k--){const o=props[k];if(o.grown&&Math.abs(o.x-q.x)<(q.dir[1]?84:36)&&o.y-q.y<(q.dir[1]?54:92)&&o.y-q.y>(q.dir[1]?-30:-52)){props.splice(k,1);fill(o.x-4,o.y-5,o.x+4,o.y,0)}}
  const side=q.dir[1]===0;if(side){prop(q.x,q.y-20,70,(x,y,t)=>drawGateBack(q,t),24);prop(q.x,q.y+26,96,(x,y,t)=>drawGate(q,t),24);for(const o of [-20,26])fill(q.x-9,q.y+o-7,q.x+9,q.y+o,1)}else{prop(q.x,q.y,84,(x,y,t)=>drawGate(q,t),130);for(const [a,b] of [[-70,-22],[22,70]])fill(q.x+a,q.y-6,q.x+b,q.y,1)}}}
function plantAt(x,y,i){const c=treePic(i),ox=i<8?20:i<12?17:i<14?16:13,oy=i<8?42:i<12?50:i<14?50:16;prop(x,y,oy,(u,v,t)=>{const s=i>13||calmMotion?0:Math.round(Math.sin(t/520+x*.03+y*.02)*wind);if(!s){g.drawImage(c,u-ox,v-oy);return}const cut=Math.floor(c.height*.5);g.drawImage(c,0,0,c.width,cut,u-ox+s,v-oy,c.width,cut);g.drawImage(c,0,cut,c.width,c.height-cut,u-ox,v-oy+cut,c.width,c.height-cut)},20);props[props.length-1].grown=1;fill(x-4,y-5,x+4,y,1)}
function plant(at){for(let y=14;y<landH-40;y+=23)for(let x=8;x<landW;x+=25){const X=x+R(15),Y=y+R(13),a=at(X,Y),sea=Y-shore(X),w=wild(X,Y)
  if(a.w>-13&&sea<-40||sea>-9)continue
  if(sea>-36){if(R(100)<17&&at(X,Y).r>20)plantAt(X,Y,R(3)?12+R(2):14+R(2));continue}
  if(a.r<16||inOval(oval0,X,Y)<1.13||inOval([...hub,72,52],X,Y)<1.3||Math.hypot(X-170,Y-525)<58||Math.hypot(X-225,Y-335)<34||Math.hypot(X-130,Y-885)<36||Math.hypot(X-light[0],Y-light[1])<60||(X>505&&X<700&&Y>560&&Y<680)||inOval(terrace,X,Y)<1.16||Math.hypot(X-stall.x,Y-stall.y)<46)continue
  if(places.some(p=>Math.abs(X-p.x)<56&&Y>p.y-26&&Y<p.y+48)||posts.some(p=>Math.abs(X-p.x)<17&&Math.abs(Y-p.y)<17))continue
  const edge=X<40||X>landW-40||Y<34,dense=edge?.95:w>.4?.8:blobs(X,Y,92)>.61?.7:.035
  if(R(1000)/1000<dense)plantAt(X,Y,w>.4||Y<330&&X<760?(R(4)?8+R(4):R(8)):R(8));else if(R(100)<4)plantAt(X,Y,15)}
 for(const [x,y] of [[1262,1010],[1398,1010],[1290,1062],[1372,1074],[1300,1040],[1385,1040]])plantAt(x,y,14)
 prop(hub[0],hub[1]+4,34,fountain,20);prop(light[0],light[1],104,tower,30);prop(stall.x,stall.y,38,market0,30)
 for(const [x,y] of [[1010,968],[1022,974],[900,966],[1150,322],[1144,330],[1224,318],[945,262]]){prop(x,y,18,(u,v)=>crate0(u,v),10);fill(x-7,y-7,x+7,y,1)}
 for(const [x,y,s] of [[1042,606,1],[640,618,-1],[1184,612,1],[1150,478,-1],[960,900,1]]){prop(x,y,20,(u,v)=>sign0(u,v,s),14);fill(x-1,y-1,x+1,y,1)}
 for(let k=0;k<3;k++)prop(1232,318+k*9,12,(u,v)=>{for(let j=0;j<3-k%2;j++){oval(u+j*11-10,v-5,5,5,ink);oval(u+j*11-10,v-5,4,4,'#d99a57');oval(u+j*11-10,v-5,2,2,'#a5673c')}},24)}
function sign0(x,y,s){frame(x-2,y-17,5,18,tan,wood);frame(x-10,y-19,22,10,'#dc9046',wood);box(x-9,y-18,20,1,'#ffcf74');box(x-5,y-15,10,2,wood);for(let j=0;j<4;j++)box(x+s*(3+j),y-18+j,2,8-2*j,wood)}
function crate0(x,y){x-=8;y-=16;frame(x,y,17,17,'#9c5a37');frame(x+2,y+2,13,13,'#6d3830','#d8964e');for(let j=0;j<11;j++)box(x+3+j,y+3+j,2,2,'#c7824d')}
function market0(x,y){lay(stallArt(),x,y)}
function fountain(x,y,t){shade(x,y,19);oval(x,y-5,19,9,ink);oval(x,y-6,18,8,'#9aa3b3');oval(x,y-7,15,6,'#5b6577');oval(x,y-7,14,5,'#47d6d0');frame(x-4,y-24,8,18,'#aab3c2');oval(x,y-24,8,3,ink);oval(x,y-25,7,2,'#c7ced9');for(let k=0;k<9;k++){const a=(t/420+k/9)%1;box(x+(k-4)*a*3.2,y-27-10*a*(1-a)*2+a*18,1,2,'#d7fbff')}}
function wheel(x,y,t){const a=t/900;for(let k=0;k<8;k++){const u=a+k*TAU/8;for(let r=3;r<18;r++)box(x+Math.cos(u)*r*.62,y-18+Math.sin(u)*r,2,2,wood);frame(x+Math.cos(u)*11-3,y-18+Math.sin(u)*18-2,7,5,tan)}oval(x,y-18,3,3,ink)}
/* The lighthouse. Lit before the storm and after the story. */
let beaconLit=false
function tower(x,y,t){shade(x,y,24);for(let j=0;j<62;j++){const w=round(17-j*.105);box(x-w,y-j,w*2+1,1,Math.floor(j/12)%2?'#c8443a':'#f6ead0');box(x-w,y-j,1,1,ink);box(x+w,y-j,1,1,ink);box(x+w-5,y-j,5,1,Math.floor(j/12)%2?'#982f38':'#cdb79c');box(x-w+2,y-j,2,1,'#ffffff44')}
 frame(x-5,y-15,11,16,'#5b3a34');box(x-3,y-13,7,12,'#7f4c33');box(x+2,y-7,1,2,'#ffd34a');frame(x-3,y-42,7,9,'#343d70');frame(x-16,y-66,33,6,'#7f4c33');for(let k=-14;k<15;k+=7)box(x+k,y-71,2,6,ink);box(x-15,y-72,31,2,wood)
 frame(x-10,y-84,21,18,beaconLit?'#ffcf5a':'#28304f');if(beaconLit){box(x-7,y-82,15,14,'#fff3b8');anim('flame',x,y-78,26,t)}box(x-1,y-84,2,18,ink);for(let j=0;j<9;j++)box(x-12+j*1.3,y-85-j,25-j*2.6,1,j<2?'#81233a':'#c43435');box(x-1,y-98,3,5,'#ffd34a')}
function post(x,y,lit){frame(x-1,y-14,3,15,wood);frame(x-3,y-19,7,8,lit?'#ffba43':'#3a4568');if(lit)box(x-1,y-18,3,5,'#fff3b8');else box(x-2,y-18,2,2,'#5d6b94');box(x-4,y-20,9,2,ink);box(x-2,y-22,5,2,ink)}
function bridgeH(x,y){const b=18;for(let j of [y-14,y+12]){box(x-b-12,j,b*2+25,4,ink);box(x-b-12,j+1,b*2+24,2,tan)}for(let j=-b-11;j<=b+11;j+=5){frame(x+j,y-12,6,25,'#ba6839',wood);box(x+j+1,y-11,3,21,'#edab5b');box(x+j+1,y-11,1,21,'#ffd27a')}for(let j of [y-16,y+10]){frame(x-b-12,j,b*2+25,4,tan,wood);for(let k of [-b-10,0,b+10]){frame(x+k-3,j-4,7,10,wood);frame(x+k-3,j-5,7,6,tan);box(x+k-1,j-4,3,2,cream)}}fill(x-b-14,y-20,x+b+14,y+17,1);fill(x-b-16,y-9,x+b+16,y+9,0)}
function bridgeV(x,y0,y1,w,on=-2){for(let y=y0;y<y1;y+=5){frame(x-w,y,w*2+1,6,'#ba6839',wood);box(x-w+1,y+1,w*2-1,3,'#edab5b');box(x-w+1,y+1,w*2-1,1,'#ffd27a')}for(const s of [-1,1])for(let y=y0;y<=y1;y+=18){frame(x+s*w-3,y-5,7,11,wood);frame(x+s*w-3,y-6,7,6,tan);box(x+s*w-1,y-5,3,2,cream)}fill(x-w-4,y0,x+w+4,y1+4,1);fill(x-w+3,y0-12,x+w-3,y1+on,0)}
/* 24 coins, dropped along the roads by the wind */
const coins=[];function coinSpots(){coins.length=0;for(const r of roads){const p=spline(r,34);for(let i=2;i<p.length-1&&coins.length<40;i+=5)if(free(...p[i])&&inOval([...hub,72,52],...p[i])>1.1&&!coins.some(c=>Math.hypot(c.x-p[i][0],c.y-p[i][1])<60))coins.push({x:round(p[i][0]),y:round(p[i][1])})}coins.length=Math.min(24,coins.length);coins.forEach((c,i)=>c.taken=save.gold.includes(i))}
function walkTo(x,y,near=13){if(under||!inIsle(x,y)||!inIsle(player.x,player.y)||far().gear.raft&&wetAt(player.x,player.y))return farWalk(x,y,near);const id=(u,v)=>clamp(round(v/CELL),0,ROWS-1)*COLS+clamp(round(u/CELL),0,COLS-1),start=id(player.x,player.y),prev=new Int32Array(COLS*ROWS),q=new Int32Array(COLS*ROWS);let best=start,score=Infinity;q[0]=start;prev[start]=-1
 for(let a=0,end=1;a<end;a++){const k=q[a],u=k%COLS*CELL,v=Math.floor(k/COLS)*CELL,r=(x-u)**2+(y-v)**2;if(r<score){best=k;score=r;if(r<=near*near)break}for(const o of [1,-1,COLS,-COLS]){const j=k+o;if(j<0||j>=prev.length||prev[j]||!free(j%COLS*CELL,Math.floor(j/COLS)*CELL))continue;prev[j]=k;q[end++]=j}}
 const route=[];let dir=0;for(let k=best;k!==start&&k>=0;k=prev[k]){if(k-prev[k]!==dir)route.push([k%COLS*CELL,Math.floor(k/COLS)*CELL]);dir=k-prev[k]}return route.reverse()}
