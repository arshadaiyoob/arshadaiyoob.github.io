/* The endless land beyond the village. Every square of it is worked out from where it is and one number, the seed,
   so it never runs out and is the same whenever you come back. Only what you change is saved, in save.far. */
const TS=16,CT=16,CS=TS*CT
let under=0
const farFresh=()=>({seed:1+Math.floor(Math.random()*9e5),bag:{},ed:{},dug:{},seen:'',stones:[],axe:0,pick:0,gear:{},day:1,camp:null,step:0,plans:[],pages:[],crypts:[],shrines:[],count:{},errand:null,folk:[],opened:[],keys:[],unlocked:[],wonders:[],stat:{},under:0})
const far=()=>save.far??=farFresh()
const inIsle=(x,y)=>x>=0&&y>=0&&x<landW&&y<landH
const farOut=(x,y)=>Math.hypot(x<0?-x:x>landW?x-landW:0,y<0?-y:y>landH?y-landH:0)
const outside=()=>room<0&&!trial&&(under>0||farOut(player.x,player.y)>30)

/* ---------- the shape of the land ---------- */
let SX=0,SY=0
const fn=(x,y,s,k)=>blobs(x+SX+k*4513,y+SY-k*3671,s),fh=(x,y,k=0)=>hash(x+SX+k*977,y+SY-k*613)
const RW=2000,RH=1700,ringOne={'0,-1':'highland','1,-1':'blossom','-1,-1':'frost','1,0':'country','-1,0':'deepwood','0,1':'isle','-1,1':'glow','1,1':'ember','2,0':'dunes','-2,0':'amber'},farKinds=['meadow','deepwood','amber','blossom','frost','dunes','glow','ember','highland','country']
const nameBits={home:[['Old Road'],['']],meadow:[['Larksong','Long','Clover','Kite','Barley'],['Meadow','Downs','Field']],deepwood:[['Hush','Moss','Elder','Owl','Fern'],['Deep','Holt','Weald']],amber:[['Amber','Copper','Honey','Russet','Lantern'],['Hollow','Wood','March']],blossom:[['Petal','Blush','Silk','Paper','Dawn'],['Vale','Garden','Terrace']],frost:[['White','Bell','Glass','Quiet','Star'],['Peaks','Reach','Fells']],dunes:[['Singing','Gold','Kiln','Mirage','Long'],['Dunes','Sands','Flats']],glow:[['Lamp','Moth','Drowned','Violet','Whisper'],['Marsh','Fen','Mire']],ember:[['Cinder','Forge','Ash','Red','Kettle'],['Fields','Scar','Heath']],highland:[['Half Ring','Blue Bowl','Sky Crown','Cloud'],['Peaks','Heights']],country:[['Paddy','Harvest','Windward','Kite','Barley'],['Country','Fields','Vale']],isle:[['Gull','Pearl','Turtle','Coral','Drift'],['Isles','Cays','Keys']]}
const regionsFar=new Map(),rkey=(i,j)=>(i+4096)*8192+j+4096,bayAt=(x,y)=>1750-Math.hypot((x-880)/1.05,y-2300)
function region(i,j){const key=rkey(i,j),old=regionsFar.get(key);if(old)return old;const home=!i&&!j,tier=Math.max(Math.abs(i),Math.abs(j)),a=fh(i,j,31),b=fh(i,j,32),r={i,j,home,tier,x:880+i*RW,y:600+j*RH,bias:home?260:0}
 if(!home){r.x+=tier===1&&i?Math.sign(i)*a*280:(a-.5)*520;r.y+=tier===1&&j?Math.sign(j)*b*240:(b-.5)*440}
 r.biome=home?'home':ringOne[i+','+j]||(r.y>1100&&bayAt(r.x,r.y)>120?'isle':farKinds[Math.floor(fh(i,j,33)*farKinds.length)])
 if(r.biome!=='isle'&&!home&&r.y>900){const d=Math.hypot(r.x-880,r.y-2300)||1;for(let k=0;k<60&&bayAt(r.x,r.y)>-260;k++){r.x+=(r.x-880)/d*14;r.y+=(r.y-2300)/d*14}}
 const n=nameBits[r.biome],p=Math.floor(fh(i,j,34)*n[0].length),q=Math.floor(fh(i,j,35)*n[1].length);r.name=home?'The Old Road':n[0][p]+' '+n[1][q];regionsFar.set(key,r);return r}
/* What is at one point: s is how far out to sea, w how deep in fresh water, r which land, e how far from its edge */
const P={s:0,w:0,h:0,r:null,e:0,u:0,v:0}
function nearest(u,v,o){const i=Math.round((u-880)/RW),j=Math.round((v-600)/RH);let d1=1e9,d2=1e9,q=null;for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++){const r=region(a,b),d=Math.hypot(u-r.x,(v-r.y)*1.1)-r.bias;if(d<d1){d2=d1;d1=d;q=r}else if(d<d2)d2=d}o.r=q;o.e=clamp((d2-d1)/300,0,1)}
const lakeBias={glow:-.1,frost:-.02,dunes:.05,ember:-.03,blossom:-.03,deepwood:.02,home:.02,country:.09},springX=901,riverFar=y=>springX-y*.1+(fn(0,y,420,7)-.5)*420*clamp(-y/300,0,1)
function probe(x,y,o=P){const out=farOut(x,y),k=clamp((out-40)/500,0,1);let s=y-shore(x)-(fn(x,0,820,1)*.7+fn(x,0,240,2)*.3-.5)*560*k
 s=Math.min(s,bayAt(x,y)+(fn(x,y,300,3)-.5)*160*k);o.u=x+(fn(x,y,260,6)-.5)*220*k;o.v=y+(fn(x,y,260,10)-.5)*220*k;nearest(o.u,o.v,o)
 if(out<60){for(let a=-1;a<2;a++)if(o.r.home)break;o.r=region(0,0)}
 if(s>-60){let land=(.6-(fn(x,y,520,4)*.65+fn(x,y,170,5)*.35))*520+(1-clamp((out-220)/260,0,1))*420;if(o.r.biome==='isle')land=Math.min(land,Math.hypot(x-o.r.x,(y-o.r.y)*1.2)-300+(fn(x,y,120,11)-.5)*150);s=Math.min(s,land)}
 let w=((fn(x,y,430,8)*.72+fn(x,y,150,9)*.25+fn(x,y,60,12)*.03)-.7-(lakeBias[o.r.biome]||0)*o.e)*430-(1-clamp((out-60)/240,0,1))*200
 if(y<20&&y>-3600)w=Math.max(w,18*clamp((y+3600)/500,0,1)-Math.abs(x-riverFar(y))-(o.r.biome==='highland'?clamp(o.e*60,0,30):0));o.h=0
 if(o.r.biome==='highland'){const r=o.r,dx=x-r.x,dy=(y-r.y)*1.12,d=Math.hypot(dx,dy),da=Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)+Math.PI/4),Math.cos(Math.atan2(dy,dx)+Math.PI/4))),q=clamp((da-.5)/.55,0,1),n=fn(x,y,110,24),pk=peakOf(r)
  o.h=Math.max(0,Math.exp(-(((d-RING)/128)**2))*q*q*(3-2*q)*(.78+n*.42)+.3*Math.exp(-(((x-pk.x)**2+(y-pk.y)**2)/9000)))*clamp(o.e*4,0,1);w=Math.max(w>0&&d<900?-60:w,228-d+(fn(x,y,90,25)-.5)*44,dx>0&&dy<0&&d<1000?15-Math.abs(dx+dy+Math.sin(d/70)*26)*.7:-99)}
 o.s=s;o.w=w;return o}
/* The mountains stand in a half ring round blue water and are open to the north-east. The peak is across from the gap */
const RING=450,peakOf=r=>r.peak??={x:r.x-Math.cos(Math.PI/4)*RING,y:r.y+Math.sin(Math.PI/4)*RING/1.12,k:'peak',r,id:r.i+','+r.j},tierOf=h=>h<.2?0:h<.42?1:h<.64?3:5
const climb=r=>{const at=(a,d)=>[r.x+Math.cos(a*Math.PI/180)*d,r.y+Math.sin(a*Math.PI/180)*d/1.12],s=placesOf(r).stone,p=peakOf(r);return spline([[s.x,s.y+20],at(104,720),at(122,700),at(143,668),at(155,600),at(150,540),at(141,500),[p.x,p.y+16]])}
/* The open country: every field has its own crop, with grassy banks between them to walk on */
const FW=216,FD=148,cropAt=(gx,gy)=>{const q=fh(gx,gy,43);return q<.27?'paddy':q<.47?'rice':q<.69?'wheat':q<.77?'sunflower':q<.84?'lavender':q<.9?'greens':q<.95?'stubble':'rest'},isCountry=r=>r.biome==='country'
function fieldAt(u,v){const gy=Math.floor(v/FD),U=u+(fh(gy,3,44)-.5)*150,gx=Math.floor(U/FW),lx=U-gx*FW,ly=v-gy*FD,cut0=fh(gx,gy,45),half=cut0>.62?FW*(.38+cut0*.24):0,part=half&&lx>half,l2=part?lx-half:lx,b=13+Math.sin(v/19)*3+Math.sin(u/27)*3;return{gx,gy,lx:l2-b+9,ly:ly-b+9,bank:l2<b||ly<b,k:cropAt(gx+(part?500:0),gy)}}

/* ---------- places worth walking to ---------- */
const snapTo=(x,y)=>[Math.floor(x/TS)*TS+8,Math.floor(y/TS)*TS+12],dryAt=(x,y)=>{if(farOut(x,y)<70)return false;probe(x,y);return P.s<-52&&P.w<-30&&P.h<.1}
function findDry(x,y,r,max=900){for(let d=0;d<max;d+=44)for(let a=0;a<(d?10:1);a++){const u=x+Math.cos(a*.628+d)*d,v=y+Math.sin(a*.628+d)*d;if(dryAt(u,v)&&P.r===r&&dryAt(u-34,v)&&dryAt(u+34,v)&&dryAt(u,v+34)){const [X,Y]=snapTo(u,v);return{x:X,y:Y}}}return null}
const featKinds=['camp','mouth','crypt','ruin','wonder'],featFar={camp:[300,130],mouth:[370,150],crypt:[560,160],ruin:[520,150],wonder:[460,210]},roomy={stone:46,camp:62,mouth:40,crypt:52,ruin:58,wonder:54,peak:52,turbine:24,farm:56,mount:34,fall:20},wideOf=f=>f.k==='fall'?250:f.k==='farm'?160:f.k==='mount'?130:90
function placesOf(r){if(r.places)return r.places;const o=r.places={};if(r.home)return o;const s=r.biome==='highland'?findDry(r.x+50,r.y+655,r):findDry(r.x,r.y,r);if(!s)return o;o.stone=s;const turn=fh(r.i,r.j,40)*TAU,way=r.biome==='highland'?climb(r).filter((_,n)=>n%5===0):[],room0=(f,d)=>f&&Object.values(o).every(q=>Math.hypot(q.x-f.x,q.y-f.y)>d)&&way.every(([x,y])=>Math.hypot(x-f.x,y-f.y)>66)
 featKinds.map((k,n)=>[fh(r.i,r.j,41+n),k]).sort((a,b)=>a[0]-b[0]).forEach(([,k],n)=>{const a=turn+n*TAU/5+(fh(r.i,r.j,50+n)-.5)*.6,[d0,d1]=featFar[k],d=d0+fh(r.i,r.j,60+n)*d1,isle=r.biome==='isle'?.45:1;for(let q=0;q<11&&!o[k];q++){const b=a+(q%2?1:-1)*Math.ceil(q/2)*.55,e=(d+(q>5?150:0))*isle,f=findDry(s.x+Math.cos(b)*e,s.y+Math.sin(b)*e*.9,r,q?260:600);if(room0(f,q?104:120))o[k]=f}})
 if(r.biome==='highland'){o.peak=peakOf(r);for(let n=0;n<17;n++){const a=(12+n*15.6+(fh(r.i,n,75)-.5)*5)*Math.PI/180,d=RING+(n%2?26:-22)+(fh(n,r.j,76)-.5)*24,x=Math.round(r.x+Math.cos(a)*d),y=Math.round(r.y+Math.sin(a)*d/1.12);if(Math.hypot(x-o.peak.x,(y-o.peak.y)*1.2)>112&&way.every(([a,b])=>Math.abs(a-x)>78||b<y-52||b>y+16)){probe(x,y);if(tierOf(P.h)>2)o['mount'+n]={x,y}}}const X=r.x-96;let Y=r.y;for(;Y>r.y-400;Y-=2){probe(X,Y);if(P.w<=2)break}let top=Y;for(;top>Y-260;top-=2){probe(X,top);if(tierOf(P.h)>3)break}o.fall={x:X,y:Y+5,top:top-6}}if(isCountry(r)){let n=0;for(let q=0;q<9&&n<6;q++){const a=q*2.4+turn,d=190+q*74,f=findDry(s.x+Math.cos(a)*d,s.y+Math.sin(a)*d*.8,r,200);if(f&&Object.values(o).every(t=>Math.hypot(t.x-f.x,t.y-f.y)>(n%3===2||t.farm?136:92))){f.farm=n%3===2;o[(f.farm?'farm':'turbine')+n++]=f}}}
 for(const [k,f] of Object.entries(o)){f.k=k.replace(/\d+$/,'');f.r=r;f.id=r.i+','+r.j}return o}
const gates=[{name:'North gate',x:1046,y:22,dir:[0,-1],to:[0,-1],road:[[990,320],[1024,240],[1050,140],[1046,60],[1046,22],[1046,-30]]},{name:'West gate',x:22,y:516,dir:[-1,0],to:[-1,0],road:[[172,494],[116,518],[60,516],[22,516],[-30,516]]},{name:'East gate',x:1738,y:470,dir:[1,0],to:[1,0],road:[[1480,430],[1580,448],[1668,468],[1738,470],[1790,470]]}]
/* Roads are strings of points, kept by the square they fall in */
const roadBits=new Map(),roadsDone=new Set()
function layRoad(pts,w){for(let n=0;n<pts.length;n++){const [x,y]=pts[n],q=pts[Math.min(pts.length-1,n+3)],p=pts[Math.max(0,n-3)],flat=Math.abs(q[0]-p[0])>Math.abs(q[1]-p[1])?1:0;for(let cy=Math.floor((y-16)/CS);cy<=Math.floor((y+16)/CS);cy++)for(let cx=Math.floor((x-16)/CS);cx<=Math.floor((x+16)/CS);cx++){const k=cx+','+cy;let l=roadBits.get(k);if(!l)roadBits.set(k,l=[]);l.push(x,y,w,flat)}}}
function bend(a,b,k,sway=150){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,n=Math.max(1,Math.round(d/420)),p=[a];for(let q=1;q<=n;q++){const u=q/(n+1),o=(fh(k,q,71)-.5)*2*Math.min(sway,d*.16);p.push([a[0]+dx*u-dy/d*o,a[1]+dy*u+dx/d*o])}p.push(b);return spline(p)}
const flatWay=p=>{for(let i=0;i<p.length;i+=8){probe(...p[i]);if(P.h>.16)return false}return true}
const crossable=p=>{let sea=0,n=0;for(let i=0;i<p.length;i+=8){const [x,y]=p[i];if(farOut(x,y)<26&&i>40&&i<p.length-40)return false;probe(x,y);n++;if(P.s>-6)sea++}return sea/n<.12}
function roadTo(r){const q=gates.find(q=>q.to[0]===r.i&&q.to[1]===r.j),s=placesOf(r).stone;return bend([q.x+q.dir[0]*52,q.y+q.dir[1]*52],[s.x,s.y+20],r.i*7+r.j*3+900,190)}
function roadsOf(r){const key=rkey(r.i,r.j);if(roadsDone.has(key))return;roadsDone.add(key);const o=placesOf(r),s=o.stone
 if(r.home){for(const q of gates){layRoad(spline([[q.x,q.y],[q.x+q.dir[0]*30,q.y+q.dir[1]*30],[q.x+q.dir[0]*52,q.y+q.dir[1]*52]]),9);layRoad(roadTo(region(...q.to)),9)}return}
 if(!s)return;for(const [n,k] of ['camp','mouth','crypt'].entries())if(o[k]){const p=bend([s.x,s.y+20],[o[k].x,o[k].y+16],r.i*13+r.j*29+n);if(crossable(p)&&flatWay(p))layRoad(p,6.5)}
 if(o.peak)layRoad(climb(r),10)
 for(const [a,b] of [[1,0],[0,1]]){const t=region(r.i+a,r.j+b);if(t.home||t.biome==='isle'||r.biome==='isle')continue;if(Math.max(Math.abs(r.i),Math.abs(r.j),Math.abs(t.i),Math.abs(t.j))>(r.j||t.j?1:2)&&fh(r.i*2+a,r.j*2+b,73)>.72)continue;const u=placesOf(t).stone;if(!u)continue;const p=bend([s.x,s.y+20],[u.x,u.y+20],r.i*17+r.j*31+a*5);if(crossable(p)&&flatWay(p))layRoad(p,7.5)}}
function settle(x,y){const i=Math.round((x-880)/RW),j=Math.round((y-600)/RH);for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++)roadsOf(region(a,b));const l=[];for(let b=j-1;b<=j+1;b++)for(let a=i-1;a<=i+1;a++)l.push(...Object.values(placesOf(region(a,b))));return l}

/* ---------- colours ---------- */
const abgr=h=>{const n=parseInt(h.slice(1),16);return(0xff000000|(n&255)<<16|(n&0xff00)|n>>16)>>>0}
const paletteOf=s=>s.split(' ').map(abgr)
/* ground: plain, light, dark, dark patch, light patch. water: edge to deep. bank: three steps. sand: plain, dark, light, edge */
const groundsFar={
 home:{g:'#88cf56 #9bdb5b #79c452 #7ec64f #93d75c',tuft:['#5bb24d','#63b949','#bcdf64']},
 meadow:{g:'#93d45a #a8e067 #82c750 #86ca52 #9fdc62',tuft:['#5bb24d','#6fc04a','#d3ec78']},
 deepwood:{g:'#5fae4c #6fbd50 #519b46 #57a449 #68b64e',tuft:['#3f8a45','#4a9446','#8cc255']},
 amber:{g:'#d3a746 #e2bb57 #c0913c #c99b41 #dcb350',tuft:['#a5702f','#b9803a','#f2d472'],fleck:['#dd5a2c','#c23f2e','#f2a137','#ffd25c']},
 blossom:{g:'#b4dc92 #c8e9a6 #a0ce82 #e9bccb #bfe59c',tuft:['#6fb868','#7fc574','#d8f5b0'],fleck:['#ffc3dc','#ff9ec4','#ffe6f0','#f07fae']},
 frost:{g:'#e6f1fa #f7fcff #d0e2f3 #dae9f6 #f0f8fe',tuft:['#b4cfe6','#c4dbee','#ffffff'],fleck:['#ffffff','#b9d3ea']},
 dunes:{g:'#f0cd88 #f9dfa2 #dfb56e #e8c27c #f5d694',tuft:['#c9984f','#d8aa63','#fff0c0'],fleck:['#c9984f','#fff3cc']},
 glow:{g:'#2c6460 #377872 #235250 #285b58 #327069',tuft:['#1c4346','#3f9583','#69d8b8'],fleck:['#6ff0d0','#a98bff','#3f9583']},
 ember:{g:'#4d3b45 #5e4a52 #3c2d38 #44333e #56434c',tuft:['#2e212c','#6d5458','#80625f'],fleck:['#2e212c','#7d5f5c']},
 highland:{g:'#7cbb82 #91cc94 #6aa973 #70b079 #88c48c',tuft:['#4f9a58','#5fab60','#c4e89a']},
 country:{g:'#abd451 #c4e268 #97c343 #a0ca49 #b8dc5c',tuft:['#5aa845','#6db94c','#dcef86']},
 isle:{g:'#9ed761 #b3e36f #8ccb55 #94d05a #a9de68',tuft:['#5bb24d','#6cbf4c','#d8ee80']}}
const crustC=paletteOf('#8a3a30 #6a2a2b #552328 #a23f2c'),waterFar={home:'#baf6cf #47d6d0 #31bace #2ba7ce #2795c0 #2283b0',amber:'#ffe6b0 #5cc4b4 #3aa3a6 #338f9c #2e7f92 #286f85',blossom:'#fff0f6 #7fe0dc #56c6d6 #4bb2d2 #439fc6 #3a8bb6',frost:'#ffffff #e2f4fd #cbe8f8 #b9def4 #a9d3ef #9bc9ea',dunes:'#e8fbd0 #5fe0c4 #35c6bd #2bb1b6 #259cab #20889d',glow:'#a8ffdf #3fbfa6 #2a8f8a #237a7c #1d696f #185a62',ember:'#fff2a0 #ffc24a #ff962f #f8742a #e85d29 #d24a27'}
const bankFar={home:'#d9934d #945938 #599445',frost:'#ffffff #b7cfe6 #cfe1f2',dunes:'#d9a45c #b9803f #cda15a',glow:'#1c4346 #16363a #214c4c',ember:'#2a1a22 #1d1219 #33242f',amber:'#c98744 #8a4f30 #a97c36'}
const sandFar={home:'#f6dc9f #ecc987 #fff0c4 #cda763',frost:'#e9f0f6 #d3e0ec #ffffff #b3c8dc',ember:'#5a4a52 #493a43 #6e5b60 #33262f',glow:'#6f9a84 #5f8874 #88b49a #3f6a5c'}
const PF=Object.fromEntries(Object.keys(groundsFar).map(k=>[k,{g:paletteOf(groundsFar[k].g),w:paletteOf(waterFar[k]||waterFar.home),b:paletteOf(bankFar[k]||bankFar.home),s:paletteOf(sandFar[k]||sandFar.home),f:groundsFar[k].fleck?.map(abgr)}]))
const roadC=paletteOf('#f4c577 #e7aa60 #ffe394 #c09b4f'),snowRoad=paletteOf('#d9c9b0 #c4b094 #efe3cf #a9b6c6'),darkRoad=paletteOf('#8a6f66 #755c57 #a1847a #33262f'),marshRoad=paletteOf('#8f8a62 #7b7553 #a7a277 #274a48'),plankC=paletteOf('#edab5b #ffd27a #ba6839 #81402e'),grassy=PF.home.g,woody=PF.deepwood.g,lavaCrack=paletteOf('#ff8a34 #ffcf5a #c2442a')

/* ---------- one square, painted once ---------- */
const mirrorC=paletteOf('#2d6a9c #8fbfdd #3a7bad'),cobble=paletteOf('#a9acbb #c4c7d2 #8f92a4 #6c6e82'),grassAt=r=>PF[r.biome].g[0]
/* What lies under the trees: darker, with old leaves in it */
const floorC=Object.fromEntries(Object.entries({home:'#6cb84a #7ec64f #5ba645',meadow:'#74bd49 #86ca52 #62ac45',deepwood:'#468f41 #57a449 #3a8040',amber:'#b9823a #d4662f #a56f30',blossom:'#93c97e #e9a8c0 #7fb972',frost:'#cfe0ef #e6f1fa #bdd2e6',glow:'#1f4e4c #2c6460 #1a4244',ember:'#3a2c37 #4d3b45 #30232d',highland:'#5a9f68 #6fb378 #4c8f5c',country:'#86bd45 #9acb50 #75ae42',isle:'#7cc04f #8fd05a #6bb04a'}).map(([k,v])=>[k,paletteOf(v)]))
const rockC=paletteOf('#c3c9d6 #a0a6bb #80859f #62657f #45465f'),earthC=paletteOf('#c8a981 #a98662 #8a6a50 #6a5044 #4c3a39'),topC=['#7cbb82 #91cc94 #6aa973','#9ac97e #aedb90 #88b76e','#b4bf96 #c6d0a8 #a0ab86','#aeb6c2 #c0c8d2 #98a1af','#dbe6ef #edf5fa #c6d5e2','#f6fbff #ffffff #e1ecf6'].map(paletteOf),fieldC={paddy:paletteOf('#8fcfe8 #c3e9f6 #74bcdb #3f9a46 #6a5a3c #86d060 #5fa3c4'),sunflower:paletteOf('#4a8c38 #63a944 #3a7631 #ffd34a #6a5a3c #8a4a20'),lavender:paletteOf('#8a72cc #a88df0 #6c57ab #5f8250 #6a5a3c #cdb8ff'),rice:paletteOf('#4f9a3a #66b445 #3f8532 #6a5a3c #6a5a3c #8fd25c'),wheat:paletteOf('#d09a34 #e6b84a #b27f2a #8a6432 #8a6432 #ffdf7c'),greens:paletteOf('#8f6240 #a37450 #7a5236 #5cb448 #7a5236'),stubble:paletteOf('#dcc07a #ead292 #c8a860 #b8944c #b08c48'),rest:paletteOf('#abd451 #c4e268 #97c343 #a0ca49 #97c343')}
const LN=CS/8+1,latH=new Float32Array(LN*(LN+2)),latA=new Float32Array(LN*LN),latB=new Float32Array(LN*LN),latS=new Float32Array(LN*LN),latW=new Float32Array(LN*LN),latU=new Float32Array(LN*LN),latV=new Float32Array(LN*LN),latM=new Float32Array(LN*LN),latF=new Float32Array(LN*LN),latE=new Float32Array((LN+2)*(LN+2)),roadD=new Float32Array(CS*CS),roadF=new Uint8Array(CS*CS)
function lattice(x0,y0){const seen=new Set(),L2=LN+2;for(let j=-1;j<=LN;j++)for(let i=-1;i<=LN;i++){const x=x0+i*8,y=y0+j*8;probe(x,y);latE[(j+1)*L2+i+1]=P.w;if(i<0||j<0||i>=LN||j>=LN)continue;const k=j*LN+i;latF[k]=fn(x,y,92,20);latS[k]=P.s;latU[k]=P.u-x;latV[k]=P.v-y;latM[k]=fn(x,y,74,14)*.7+fn(x,y,26,15)*.3;latH[k+LN*2]=P.h;latA[k]=(fn(x,y,340,41)-.5)*260;latB[k]=(fn(x,y,300,42)-.5)*230;if(!(farOut(x,y)<60))seen.add(P.r);else seen.add(region(0,0))}for(let j=0;j<LN;j++)for(let i=0;i<LN;i++){const k=(j+1)*L2+i+1,a=Math.hypot(latE[k+1]-latE[k-1],latE[k+L2]-latE[k-L2])/16;latW[j*LN+i]=latE[k]/clamp(a,.34,1.3)}for(let j=0;j<2;j++)for(let i=0;i<LN;i++){probe(x0+i*8,y0-16+j*8);latH[j*LN+i]=P.h}return[...seen]}
/* Height at a point of the square being painted; it reaches 16 dots above the square so cliffs meet across the join */
const high=(x,y)=>{const Y=Math.max(0,Math.min(CS+15.9,y+16)),X=Math.max(0,Math.min(CS-.1,x)),i=X>>3,j=Y>>3,u=(X&7)/8+(X%1)/8,v=(Y&7)/8,k=j*LN+i;return(latH[k]*(1-u)+latH[k+1]*u)*(1-v)+((latH[k+LN]??latH[k])*(1-u)+(latH[k+LN+1]??latH[k+1])*u)*v}
const mixLat=(a,i,j,u,v)=>{const k=j*LN+i;return(a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+LN]*(1-u)+a[k+LN+1]*u)*v}
/* A square of land is painted in slices, so the ones ahead of you never cost a frame. Only one is on the go at a time: they share their scratch paper */
let landJob=null;function finishJob(){if(!landJob)return;const j=landJob;let r;while(!(r=j.work.next()).done);landJob=null;chunks[0].set(j.key,r.value)}
function makeLand(cx,cy){finishJob();const had=chunks[0].get(ckey(cx,cy));if(had)return had;const w=landWork(cx,cy);let r;while(!(r=w.next()).done);return r.value}
function workAhead(ms){const t=performance.now();while(landJob&&performance.now()-t<ms){const r=landJob.work.next();if(r.done){chunks[0].set(landJob.key,r.value);landJob=null}}}
function*landWork(cx,cy){const x0=cx*CS,y0=cy*CS,feats=tillFeats=settle(x0+128,y0+128).filter(f=>{const w=wideOf(f);return f.x>x0-w&&f.x<x0+CS+w&&f.y>y0-w&&f.y<y0+CS+w}),sites=lattice(x0,y0),pic=document.createElement('canvas');pic.width=pic.height=CS;const k=pic.getContext('2d'),im=k.createImageData(CS,CS),px=new Uint32Array(im.data.buffer),wet=new Uint8Array(4096),glints=[],bits=roadBits.get(cx+','+cy);let anyWater=false
 if(bits){roadD.fill(99);for(let n=0;n<bits.length;n+=4){const a=bits[n]-x0,b=bits[n+1]-y0,w=9-bits[n+2],f=bits[n+3];for(let y=Math.max(0,Math.floor(b-15));y<Math.min(CS,b+15);y++)for(let x=Math.max(0,Math.floor(a-15));x<Math.min(CS,a+15);x++){const d=Math.hypot(x-a,y-b)+w;if(d<roadD[y*CS+x]){roadD[y*CS+x]=d;roadF[y*CS+x]=f}}}}
 const foam=[null,null,null],spray=[],hilly=sites.some(r=>r.biome==='highland'),farmed=sites.some(isCountry),plaza=feats.filter(f=>f.k==='stone'),yards=feats.filter(f=>f.k==='farm'),tarn=hilly&&sites.find(r=>r.biome==='highland');let one=sites.length===1?sites[0]:null
 yield;for(let y=0,q=0;y<CS;y++){if(y&&!(y&15))yield;const j=y>>3,v=(y&7)/8;for(let x=0;x<CS;x++,q++){const X=x0+x,Y=y0+y;if(inIsle(X,Y))continue;const i=x>>3,u=(x&7)/8,h=hash(X>>1,Y),h2=hash(X,Y*3+7),wob=1.6*Math.sin(X/9+Y/13)+1.2*Math.sin(Y/7-X/17),s=mixLat(latS,i,j,u,v),w=mixLat(latW,i,j,u,v)+wob*.8,m=mixLat(latM,i,j,u,v)
  let r=one;if(!r){const a=X+mixLat(latU,i,j,u,v)+(h2-.5)*30,b=Y+mixLat(latV,i,j,u,v)+(hash(Y,X)-.5)*30;let d=1e9;for(const t of sites){const e=Math.hypot(a-t.x,(b-t.y)*1.1)-t.bias;if(e<d){d=e;r=t}}}
  const C=PF[r.biome],rd=bits?roadD[q]:99;let c,water=0,depth=0,cliff0=0
  if(s>-2+wob){depth=s-wob;const W=PF.home.w;c=depth<1?W[0]:depth<5?W[1]:depth<11?W[2]:depth<46?W[3]:depth<96?W[4]:W[5];if(depth>2&&hash(X>>2,Y)>.965)c=depth<30?W[0]:W[1];water=1}
  else if(w>0){depth=w;const W=C.w;c=w<2?W[0]:w<5?W[1]:w<9?W[2]:w<26?W[3]:w<52?W[4]:W[5];water=r.biome==='ember'?2:r.biome==='frost'?3:1
   if(water===3){const a=Math.abs(fn(X,Y,34,16)-.5);if(a<.012)c=W[0];else if(hash(X>>2,Y>>1)>.985)c=W[1]}else if(water===2&&w>5){const a=Math.abs(fn(X+wob*2,Y*1.25,44,16)-.5),b=Math.abs(fn(X,Y*1.25+wob*2,26,19)-.5)*1.5,m=Math.min(a,b),o=fn(X,Y,120,20),k=m-(o>.58?(o-.58)*.5:0)-(w<14?(14-w)*.006:0);if(k<-.03){const z=fn(X+wob*3,Y*1.6,20,21);c=z>.64?W[0]:z>.5?W[1]:z>.36?W[2]:W[3]}else if(k<.008)c=W[1];else if(k<.024)c=W[2];else if(k<.044)c=W[4];else{const u=Math.min(Math.abs(fn(X+wob*2-1,Y*1.25-1.5,44,16)-.5),Math.abs(fn(X-1,Y*1.25+wob*2-1.5,26,19)-.5)*1.5)-m;c=k<.056?crustC[3]:u<-.006?crustC[0]:h>.95?crustC[0]:h<.06?crustC[2]:o<.42?crustC[2]:crustC[1]}}else if(w>2&&hash(X>>2,Y)>.94)c=W[1];if(tarn===r&&w>7&&w<240){const dx=X-r.x,q=228*228-dx*dx;if(q>0&&dx<120){const D=Y-(r.y-Math.sqrt(q)/1.12),z=X+Math.sin(Y*.8)*1.6,e=(p,s)=>{const f=((z/p+s)%1+1)%1;return 1-Math.abs(f*2-1)},H0=(24+Math.max(e(74,.2)*70,e(47,.6)*46,e(118,.45)*88))*clamp((130-dx)/70,0,1);if(D<H0&&hash(X>>3,Y)>.14)c=D>H0*.58&&D<H0-3?mirrorC[1]:mirrorC[(z|0)%9<5?0:2]}}}
  else if(w>-6&&s<-30)c=w>-2?C.b[0]:w>-4?C.b[1]:C.b[2]
  else if(s>-34+wob*3){c=s>-7?C.s[1]:h>.93?C.s[1]:h2>.985?C.s[2]:C.s[0];if(hash(X>>2,Y>>1)>.997)c=C.s[2]}
  else if(s>-37+wob*3)c=C.s[3]
  else{const G=r.home?(wild(X,Y)>hash(X>>1,(Y>>1)+99)?woody:grassy):C.g,out=farOut(X,Y),t=(h2-.5)*.1;c=h>.955?G[1]:h<.04?G[2]:m+t>.6&&out>40?G[3]:m+t<.36&&out>40?G[4]:G[0]
   {const fl=mixLat(latF,i,j,u,v);if(out>30&&floorC[r.biome]&&fl+(h2-.5)*.09>(r.biome==='deepwood'?.47:r.biome==='glow'?.42:.6)){const Q=floorC[r.biome];c=h>.9?Q[1]:h<.1?Q[2]:Q[0];if(r.biome==='deepwood'&&fn(X,Y,13,93)>.74)c=h2>.5?G[0]:G[1]}}
   if(r.biome==='dunes'){const e=Math.sin((Y+X*.35)/5.5+fn(X,Y,60,17)*13);if(e>.86)c=G[2];else if(e<-.9)c=G[1]}
   else if(r.biome==='ember'){const e=Math.abs(fn(X,Y,40,18)-.5);if(e<.011)c=lavaCrack[e<.005?1:0];else if(e<.022)c=G[2]}
   else if(r.biome==='frost'&&h2>.988)c=C.f[0]
   if(C.f&&hash(X>>1,(Y>>1)+31)>.982)c=C.f[Math.floor(h2*C.f.length)]
   if(hilly&&r.biome==='highland'){const H0=high(x,y),t0=tierOf(H0),a=tierOf(high(x,y-13)),n=tierOf(high(x,y+2));if(a>t0){const Q=a>2?rockC:earthC,top=tierOf(high(x,y-2))>t0?3:tierOf(high(x,y-5))>t0?2:tierOf(high(x,y-9))>t0?1:0,p=X/8+fn(X,a*40,26,50)*2.6,n0=Math.floor(p),f0=p-n0;c=f0>.9?Q[4]:Q[clamp((top===3?0:top===0?2:1)+(f0<.3?-1:f0>.66?1:0)+(hash(n0,(Y+n0*3)>>3)>.66?1:0),0,4)];if(top===0&&h>.7)c=Q[4];cliff0=1}
    else{const T=topC[t0];c=h>.93?T[1]:h<.06?T[2]:m+t>.58?T[2]:m+t<.34?T[1]:t0?T[0]:c;if(tierOf(high(x,y-15.5))>t0)c=T[2];if(t0>3&&h2>.996)c=0xffffffff;if(n<t0)c=t0>3?0xffffffff:T[1];else if(tierOf(high(x-3,y))<t0||tierOf(high(x+3,y))<t0||tierOf(high(x,y-4))<t0)c=T[2]}
    if(!cliff0&&((x&3)===2&&(y&3)===2)&&(tierOf(high(x-5,y))!==t0||tierOf(high(x+5,y))!==t0||tierOf(high(x,y-5))!==t0||tierOf(high(x,y+5))!==t0))cliff0=1}
   if(farmed&&isCountry(r)&&tilled(X,Y,s,w,rd)){const f=fieldAt(X+mixLat(latA,i,j,u,v),Y+mixLat(latB,i,j,u,v));if(!f.bank&&f.k!=='rest'){const Q=fieldC[f.k],E=f.lx<11.5||f.ly<11.5;if(E)c=f.ly<11.5&&f.ly>10?Q[4]:f.lx<11.5?Q[4]:Q[2];else if(f.k==='paddy'){const row=Math.floor(Y/9),a=((X+(hash(row,f.gy)*11|0))%11+11)%11,b=(Y%9+9)%9,z=mixLat(latM,i,j,u,v)+(h2-.5)*.05,bare=hash(f.gx,f.gy*3+1)>.6;c=z>.57?Q[1]:z<.41?Q[2]:Q[0];if(hash(X>>3,Y)>.965)c=0xffffffff;if(f.ly<17)c=Q[2];if(!bare&&hash((X-a)/11,row)>.14){if(b===0&&(a===0||a===3))c=Q[5];else if(b===1&&a<4)c=a===1||a===2?Q[5]:Q[3];else if(b===2&&(a===1||a===2))c=Q[3];else if((b===3||b===4)&&a>0&&a<3)c=Q[6]}}
    else if(f.k==='rice'||f.k==='wheat'||f.k==='lavender'){const z=mixLat(latM,i,j,u,v),b=((Y+(hash(X>>1,3)*3|0))%8+8)%8,n0=hash(X,Y>>2);c=b===0?n0>.4?Q[5]:Q[1]:b<3?n0>.6?Q[1]:Q[0]:b<6?n0>.72?Q[1]:Q[0]:Q[2];if(f.k==='lavender'&&b>5)c=Q[3];if(z>.6&&c===Q[0])c=Q[1];else if(z<.38&&c===Q[1])c=Q[0]}
    else if(f.k==='sunflower'){const cx1=Math.floor((X+(Math.floor(Y/8)&1)*5)/10),a=((X+(Math.floor(Y/8)&1)*5)%10+10)%10,b=(Y%8+8)%8,q0=hash(cx1,Math.floor(Y/8));c=h>.66?Q[1]:h<.3?Q[2]:Q[0];if(q0>.3){const A=a-3-(q0*4|0),B=b-3;if(Math.abs(A)+Math.abs(B)<3)c=!A&&!B||A===1&&!B?Q[5]:Q[3]}}
    else if(f.k==='greens'){const b=(Y%10+10)%10;c=b<3?Q[2]:Q[b===5?1:0]}else c=h>.9?Q[1]:h<.1?Q[2]:Q[0]}}}
  if(rd<10.6&&!(s>60)){if(water&&water!==3){if(rd<9){const f=roadF[q]?X:Y,e=((f%5)+5)%5;c=rd>7.4?plankC[3]:e===0?plankC[3]:e===1?plankC[1]:h2>.9?plankC[2]:plankC[0];water=0}}else if(!water){const R=r.biome==='frost'?snowRoad:r.biome==='ember'?darkRoad:r.biome==='glow'?marshRoad:roadC,e=rd+wob*.5;if(e<9){c=h>.94?R[1]:h2>.97?R[2]:R[0];if(Math.abs(rd-3.6)<.9&&hash(X>>3,Y>>3)>.35)c=R[1];else if(rd>7.4&&h2>.93)c=R[3]}else if(e<10.6)c=R[3];if(cliff0&&rd<9){const z=((Y%4)+4)%4;c=z===0?rockC[4]:z===1?rockC[0]:z===2?rockC[1]:rockC[2]}if(rd<10.8)cliff0=0}}
  for(const f of plaza){const a=X-f.x,b=(Y-f.y-8)*1.35,d=Math.hypot(a,b);if(d>39||water)continue;const ring=d/7.8,n=Math.floor(ring),N=Math.max(1,Math.round(n*5.4)),p=(Math.atan2(b,a)/TAU+.5+n*.13)*N,z=hash(Math.floor(p)%N+n*31,n+f.x);c=ring-n<.13||n&&(p-Math.floor(p))*(TAU*d/N)<1?cobble[3]:cobble[z>.7?1:z<.25?2:0];if(ring-n>.86&&z<.8)c=cobble[1];if(d>34&&hash(X>>1,Y)>.45)c=grassAt(r)}
  for(const f of yards){const a=X-f.x,b=Y-f.y-28;if(water||Math.abs(a)>112||Math.abs(b)>40)continue;let d=(a/86)**2+(b/9.5)**2;for(const [id,u,v] of farmPlan(f).b)if(Math.abs(a-u)<7&&b>v-29&&b<2)d=Math.min(d,.8);d+=(fn(X,Y,17,95)-.5)*.9+(h2-.5)*.16;if(d<1)c=h>.94?roadC[1]:h2>.97?roadC[2]:roadC[0];else if(d<1.13)c=roadC[3]}
  px[q]=c;if(water){anyWater=true;if(water!==3){const n=Math.floor((depth-2.5)/4.2);if(n>=0&&n<3&&(depth-2.5)%4.2<1.3&&h>.24)spray.push([n,q]);if(depth>14&&!(x&7)&&!(y&7)&&h2>.8)glints.push([X,Y,h2,water])}}
  if((x&3)===2&&(y&3)===2)wet[(y>>2)*64+(x>>2)]=water||(cliff0?4:0)}}
 k.putImageData(im,0,0);if(spray.length)for(let n=0;n<3;n++){const c=document.createElement('canvas');c.width=c.height=CS;const e=c.getContext('2d'),d=e.createImageData(CS,CS),p=new Uint32Array(d.data.buffer);for(const [a,q] of spray)if(a===n)p[q]=n?0xfffbffe4:0xffffffff;e.putImageData(d,0,0);foam[n]=c}
 const c={cx,cy,x0,y0,pic,wet,foam:spray.length?foam:null,glints,sites,nodes:new Map,floor:new Map,lights:[],water:anyWater,deep:0,feats}
 c.at=(X,Y)=>{const x=clamp(X-x0,0,255),y=clamp(Y-y0,0,255),i=x>>3,j=y>>3;return fieldAt(X+mixLat(latA,i,j,(x&7)/8,(y&7)/8),Y+mixLat(latB,i,j,(x&7)/8,(y&7)/8))}
 const siteAt=(X,Y)=>{if(one)return one;const x=clamp(X-x0,0,255),y=clamp(Y-y0,0,255),i=x>>3,j=y>>3,u=(x&7)/8,v=(y&7)/8,a=X+mixLat(latU,i,j,u,v),b=Y+mixLat(latV,i,j,u,v);let d=1e9,r;for(const t of sites){const e=Math.hypot(a-t.x,(b-t.y)*1.1)-t.bias;if(e<d){d=e;r=t}}return r},lay0=(X,Y)=>{const x=clamp(X-x0,0,255),y=clamp(Y-y0,0,255);return{s:mixLat(latS,x>>3,y>>3,(x&7)/8,(y&7)/8),w:mixLat(latW,x>>3,y>>3,(x&7)/8,(y&7)/8),h:hilly?tierOf(high(x,y)):0,steep:wet[(clamp(Math.round(y),0,255)>>2)*64+(clamp(Math.round(x),0,255)>>2)]===4||wet[(clamp(Math.round(y)-8,0,255)>>2)*64+(clamp(Math.round(x),0,255)>>2)]===4,rd:bits?roadD[(y|0)*CS+(x|0)]:99}}
 yield;dressLand(c,k,siteAt,lay0);c.at=null;return c}
/* Fields keep clear of roads, water and places */
let tillFeats=[];const tilled=(x,y,s,w,rd)=>{if(s>-64||w>-34||rd<13)return false;for(const f of tillFeats)if(f.k==='farm'?((f.x-x)/122)**4+((y-f.y+2)/(52+Math.sin(x/19)*3))**4<1:Math.hypot(f.x-x,(f.y-y-4)*1.25)<roomy[f.k]*1.05+Math.sin(Math.atan2(f.y-y,f.x-x)*5)*3)return false;return true}
const meadowy=new Set(['home','meadow','highland','country','blossom','isle','deepwood']),petalC=[['#ffffff','#ffd84a'],['#ff7f9a','#ffe08a'],['#ffd23f','#c9731c'],['#8f8bf2','#fff1a8'],['#ff9d5c','#fff0b0'],['#d98bea','#fff']]
function posy(x,y,[a,b]){box(x,y-1,1,3,'#3f9447');if(R(3)){box(x-1,y-3,3,3,a);box(x,y-2,1,1,b)}else{box(x-1,y-3,2,2,a);box(x+2,y-1,1,2,'#4fa64a');box(x+1,y-2,2,2,a)}}
/* Grass, flowers and everything that grows. One thing at most in every block of four tiles, so trees never crowd */
function dressLand(c,k,siteAt,at){const old=g,s0=seed;g=k;seed=Math.floor(fh(c.cx,c.cy,80)*1e9);g.save();g.translate(-c.x0,-c.y0)
 for(let n=0;n<620;n++){const x=c.x0+3+R(250),y=c.y0+4+R(248);if(farOut(x,y)<1)continue;const a=at(x,y);if(a.s>-37||a.w>-7||a.rd<11||a.steep||a.h>2)continue;const r=siteAt(x,y);if(isCountry(r)&&tilled(x,y,a.s,a.w,a.rd)){const f=c.at(x,y);if(!f.bank&&f.k!=='rest')continue}const G=groundsFar[r.biome],t=r.home&&wild(x,y)>.5?groundsFar.deepwood.tuft:G.tuft;if((r.biome==='dunes'||r.biome==='frost'||r.biome==='ember')&&n%3)continue;if(n%6===0&&farOut(x,y)>24){for(const [q,l] of [[-3,3],[-1,5],[1,6],[3,4]]){box(x+q,y-l,1,l,q&2?t[1]:t[0]);box(x+q,y-l,1,2,t[2])}continue}box(x,y-2,1,2,t[0]);box(x+2,y-1,1,2,t[1]);box(x-1,y-2,1,1,t[2])}
 for(let n=0;n<230;n++){const x=c.x0+3+R(250),y=c.y0+5+R(248),q=fn(x,y,170,90);if(q<.6+R(9)*.012||farOut(x,y)<20)continue;const r=siteAt(x,y);if(!meadowy.has(r.biome))continue;const e=at(x,y);if(e.s>-44||e.w>-12||e.rd<13||e.steep||e.h>1||fn(x,y,92,20)>.6||isCountry(r)&&tilled(x,y,e.s,e.w,e.rd)&&!c.at(x,y).bank)continue;const z=Math.floor(fn(x,y,520,91)*petalC.length*1.4+R(2)*.6)%petalC.length;posy(x,y,petalC[z])}
 for(let n=0;n<9;n++){const x=c.x0+10+R(230),y=c.y0+10+R(230),r=siteAt(x,y);for(let q=0;q<R(7);q++){const a=x+R(16)-8,b=y+R(10)-5;if(farOut(a,b)<2)continue;const e=at(a,b);if(e.s>-40||e.w>-9||e.rd<12||e.steep||e.h>2||isCountry(r)&&tilled(a,b,e.s,e.w,e.rd)&&!c.at(a,b).bank)continue;blooms(r,a,b)}}
 for(let n=0;n<26;n++){const x=c.x0+8+R(240),y=c.y0+8+R(240),e=at(x,y),r=siteAt(x,y);if(e.w>9&&e.w<34&&e.s<-30&&['home','meadow','blossom','deepwood','glow','amber'].includes(r.biome)&&!inIsle(x,y))lily(x,y,r.biome)}
 g.restore();g=old;seed=s0
 const gone=far().ed[c.cx+','+c.cy]||{}
 for(let by=0;by<8;by++)for(let bx=0;bx<8;bx++){const X=c.cx*8+bx,Y=c.cy*8+by,q=fh(X,Y,81),tx=bx*2+(q<.5?0:1),ty=by*2+(fh(X,Y,82)<.5?0:1),x=c.x0+tx*TS+8+Math.round((fh(X,Y,83)-.5)*13),y=c.y0+ty*TS+9+Math.floor(fh(X,Y,87)*6);if(farOut(x,y)<14||gates.some(q=>Math.abs(q.x-x)<44&&Math.abs(q.y-y)<70))continue;const e=at(x,y);if(e.s>-6||e.w>-9||e.rd<17)continue;const near0=c.feats.some(f=>Math.hypot(f.x-x,(f.y-y)*1.2)<roomOf(f));if(near0)continue
  const r=siteAt(x,y);if(e.steep)continue;if(isCountry(r)&&tilled(x,y,e.s,e.w,e.rd)){const f=c.at(x,y);if(!f.bank&&f.k!=='rest')continue;e.bank=f.bank}const bits0=roadBits.get(c.cx+','+c.cy);let rd=99;if(bits0&&(isCountry(r)||r.home))for(let n=0;n<bits0.length;n+=4)rd=Math.min(rd,Math.hypot(bits0[n]-x,bits0[n+1]-y));e.rd=rd;const k0=growing(r,x,y,e,fh(X,Y,84),fh(X,Y,85));if(!k0)continue;const i=ty*16+tx,cut0=gone[i];if(typeof cut0==='string')continue;if(cut0<0&&far().day<(nodes[k0].back||4)-cut0)continue;addNode(c,k0,i,x,y,Math.floor(fh(X,Y,86)*97))}
 if(c.sites.some(isCountry)){const k1=(tx,ty)=>{const x=c.x0+tx*TS+8,y=c.y0+ty*TS+13,f=c.at(x,y);if(f.k==='sunflower'&&fh(c.cx*16+tx,c.cy*16+ty,89)<.45)return true;if(f.k!=='greens'&&f.k!=='sunflower'&&f.k!=='stubble'&&fh(c.cx*16+tx,c.cy*16+ty,89)<.12)return true;return false};c.rows=new Map;for(let ty=0;ty<16;ty++)for(let tx=0;tx<16;tx++){const x=c.x0+tx*TS+8,y=c.y0+ty*TS+13,i=ty*16+tx;if(inIsle(x,y)||c.nodes.has(i))continue;const e=at(x,y);if(k1(tx,ty))continue;if(!isCountry(siteAt(x,y))||!tilled(x,y,e.s,e.w,e.rd-6))continue;const f=c.at(x,y);if(f.bank||f.lx<15||f.ly<17||f.k==='paddy'||f.k==='rest')continue;const k0=f.k==='stubble'?fh(c.cx*16+tx,c.cy*16+ty,88)<.09?'hay':null:f.k;if(!k0)continue;const cut0=gone[i];if(typeof cut0==='string'||cut0<0&&far().day<(nodes[k0].back||4)-cut0)continue;const n=addNode(c,k0,i,x,y,Math.floor(fh(c.cx*16+tx,c.cy*16+ty,86)*97));if(nodes[k0].row){let l=c.rows.get(ty);if(!l)c.rows.set(ty,l=[]);l.push(n)}}}
 for(const f of c.feats)for(const [i,q] of [...c.nodes])if((f.k==='camp'||f.k==='stone'||f.k==='wonder'||f.k==='crypt'||f.k==='mouth')&&nodes[q.k].h>30&&Math.abs(q.x-f.x)<46&&q.y>f.y&&q.y<f.y+96||Math.hypot(f.x-q.x,(f.y-(f.k==='mount'?16:0)-q.y)*1.2)<roomOf(f)*(f.k==='mount'?1.5:.8))c.nodes.delete(i)
 setBuilt(c,gone)}
function addNode(c,k,i,x,y,v){const d=nodes[k],n={k,i,x,y,v,hp:d.hp,shake:0,c};c.nodes.set(i,n);if(d.light)c.lights.push({x,y:y-(d.lift||6),r:d.light,c:d.tint});return n}
const lineUp={
 home:[.86,.15,'oak11 bush2 mushroom.6','tall7 bush2 branch2 pebble2 rock2 oak1.4 petals4'],
 meadow:[.8,.18,'oak9 bush2','tall7 bush2 branch2 pebble2 rock2 oak2 petals5 claypatch.3'],
 deepwood:[.9,.3,'pine12 oak2 fern2 elder.4','fern7 mossrock2.4 log1.6 mushroom2.6 tall3 pine2.4 oak1.6 branch1 coalrock.8 petals1.4'],
 amber:[.84,.22,'maple10 bush1','maple3 leaves4 tall2 rock2 copperrock1.2 mushroom2 resin.7 branch2'],
 blossom:[.78,.24,'cherry9 bush1','cherry2 petals5 tall3 rock2 bush2 bamboo2 copperrock.6'],
 frost:[.76,.17,'snowpine9','snowpine3 snowrock4 iceshard1.3 ironrock1.2 coalrock.7'],
 dunes:[.18,.09,'cactus6 sandrock3','cactus3 sandrock3 bones1.2 deadbush3 sunstone.6'],
 glow:[.5,.3,'bigshroom8 willow3','reed5 glowcap1.8 bigshroom2 tall2 rock1 claypatch1'],
 ember:[.34,.17,'charred7 basalt3','basalt4 charred2 coalrock2 emberrock.9 vent1.2 ironrock.8'],
 highland:[.88,.17,'pine9 snowpine1 bush1','rock2 pine1.4 tall4 petals4 bush1 crag1.6 ironrock.9 coalrock.7'],
 country:[.34,.1,'palm3 oak4 bush2','tall5 petals5 palm1 bush1 branch1'],
 isle:[.5,.17,'palm9 bush1','palm2 shell2 driftwood2 clam.6 bush1 rock1 tall1']}
const lineUps=Object.fromEntries(Object.entries(lineUp).map(([b,[a,c,d,e]])=>{const cut1=s=>{const l=s.split(' ').map(q=>{const m=/^([a-z]+)([\d.]+)$/.exec(q);return[m[1],+m[2]]}),n=l.reduce((a,q)=>a+q[1],0);let k=0;return l.map(([id,w])=>[id,k+=w/n])};return[b,[a,c,cut1(d),cut1(e)]]}))
function growing(r,x,y,e,a,b){if(e.s>-36)return a<.12?b<.5?'palm':b<.7?'shell':b<.85?'driftwood':'rock':null;if(e.h>1)return a<.2?b<.4?e.h>3?'snowpine':'pine':b<.62?'crag':b<.72?'ironrock':e.h>3?'snowrock':'rock':null;if(e.w>-24&&a<.24)return r.biome==='ember'||r.biome==='frost'?null:b<.9?'reed':'claypatch'
 const out=farOut(x,y);if(r.home&&out<170&&a<.8-out/230)return b<.74?wild(x,y)>.5?b<.5?'pine':'oak':'oak':b<.88?'bush':'tall';if(isCountry(r)&&e.rd<36)return a<.42?b<.55?'palm':b<.85?'oak':'petals':null;if(isCountry(r)&&e.bank)return a<.34?b<.34?'bush':b<.56?'oak':b<.7?'palm':b<.88?'petals':'tall':null;
 const f=fn(x,y,92,20),[thick,thin,l1,l2]=lineUps[r.biome],dense=r.biome==='glow'?f>.4:r.biome==='deepwood'?f>.47:f>.58,l=dense?l1:l2;if(e.h>1&&b<0)return null;if(a>(dense?thick:thin))return null;return l.find(q=>b<=q[1])?.[0]||l[0][0]}

/* ---------- keeping squares ready ---------- */
const chunks=[new Map,new Map],ckey=(x,y)=>x+','+y
const chunkAt=(cx,cy,d=under)=>{const m=chunks[d],k=ckey(cx,cy);let c=m.get(k);if(!c){c=d?makeCave(cx,cy):makeLand(cx,cy);m.set(k,c);if(m.size>90){const X=player.x/CS,Y=player.y/CS,far1=[...m.values()].sort((a,b)=>Math.hypot(b.cx-X,b.cy-Y)-Math.hypot(a.cx-X,a.cy-Y)).slice(0,24);for(const o of far1)if(o!==c)m.delete(ckey(o.cx,o.cy))}}return c}
const chunkOf=(x,y,d=under)=>chunkAt(Math.floor(x/CS),Math.floor(y/CS),d),tileOf=(x,y)=>(Math.floor(y/TS)&15)*16+(Math.floor(x/TS)&15)
function inView(fn0,pad=0,d=under){for(let cy=Math.floor((cam.y-pad)/CS);cy<=Math.floor((cam.y+H+pad)/CS);cy++)for(let cx=Math.floor((cam.x-pad)/CS);cx<=Math.floor((cam.x+W+pad)/CS);cx++){if(!d&&cx>=0&&cy>=0&&(cx+1)*CS<=landW&&(cy+1)*CS<=landH)continue;const c=chunks[d].get(ckey(cx,cy));if(c)fn0(c);else if((cx+1)*CS>cam.x&&cx*CS<cam.x+W&&(cy+1)*CS>cam.y&&cy*CS<cam.y+H)fn0(chunkAt(cx,cy,d))}}
/* One new square a tick, the nearest first, before it is needed */
function stream(){const m=chunks[under],X=player.x+player.vx*1.2,Y=player.y+player.vy*1.2,rx=Math.ceil((W/2+150)/CS),ry=Math.ceil((H/2+150)/CS),a=Math.floor(X/CS),b=Math.floor(Y/CS);let best=null,d0=1e9;for(let y=b-ry;y<=b+ry;y++)for(let x=a-rx;x<=a+rx;x++){if(!under&&x>=0&&y>=0&&(x+1)*CS<=landW&&(y+1)*CS<=landH||m.has(ckey(x,y)))continue;const d=Math.hypot((x+.5)*CS-X,(y+.5)*CS-Y);if(d<d0){d0=d;best=[x,y]}}if(!best)return;if(under)return void chunkAt(...best);landJob??={key:ckey(...best),work:landWork(...best)};workAhead(4)}
function farReset(){landJob=null;SX=far().seed*61%700001;SY=far().seed*37%500009;regionsFar.clear();roadBits.clear();roadsDone.clear();for(const m of chunks)m.clear();thumbs.clear();seenSet=null;under=far().under||0;farBegin();findHouses()}

/* ---------- what stands in the way ---------- */
function wetAt(x,y){if(under)return 0;if(inIsle(x,y)){const i=Math.floor(x/CELL),j=Math.floor(y/CELL);return isleWet[j*COLS+i]}const c=chunkOf(x,y,0);return c.wet[(Math.floor(y/4)&63)*64+(Math.floor(x/4)&63)]}
function farBlocked(x,y,raft){const c=chunkOf(x,y,0),w=c.wet[(Math.floor(y/4)&63)*64+(Math.floor(x/4)&63)];if(w===2||w===4||w===1&&!raft&&!boards(c,x,y))return true;return stuffAt(c,x,y)}
function stuffAt(c,x,y){const i=tileOf(x,y),n=c.nodes.get(i);if(n){const d=nodes[n.k];if(d.hw&&Math.abs(x-n.x)<=d.hw&&y>n.y-(d.dp||6)&&y<=n.y+1)return true}const b=c.built?.get(i);return b&&solidPiece(b,x,y)||huts.length&&hutAt(x,y)?true:fixtureAt(c,x,y)}
const blocked=(x,y,raft)=>{if(under)return caveBlocked(x,y);if(inIsle(x,y)){const i=Math.floor(x/CELL),j=Math.floor(y/CELL);return solid[j*COLS+i]&&!(raft&&isleWet[j*COLS+i]&&solid[j*COLS+i]===1&&wetNow(i,j))}return save.act===0||farBlocked(x,y,raft)}
const wetNow=(i,j)=>isleWet[j*COLS+i]===1
const free=(x,y)=>!(blocked(x-4,y-3)||blocked(x+4,y-3)||blocked(x-4,y+1)||blocked(x+4,y+1))
/* The same, for someone with a raft */
/* Is the land there painted yet? The guide arrow never paints any just to point: that would cost a frame */
let pointing=false;const drawn=(x,y)=>!pointing||!under&&inIsle(x-6,y-6)&&inIsle(x+6,y+6)||chunks[under].has(ckey(Math.floor((x-9)/CS),Math.floor((y-12)/CS)))&&chunks[under].has(ckey(Math.floor((x+9)/CS),Math.floor((y+9)/CS)))
const canGo=(x,y)=>!far().gear.raft||under?free(x,y):!(blocked(x-4,y-3,1)||blocked(x+4,y-3,1)||blocked(x-4,y+1,1)||blocked(x+4,y+1,1))
function findWater(x,y){for(let d=0;d<1600;d+=24)for(let a=0;a<12;a++){const u=x+Math.cos(a*.52)*d,v=y+Math.sin(a*.52)*d;if(farOut(u,v)>60&&wetAt(u,v)===1&&wetAt(u+12,v)===1&&wetAt(u-12,v)===1&&wetAt(u,v+12)===1&&wetAt(u,v-12)===1)return[u,v]}return null}
/* A way round trees and water, looked for in the part you can see */
function farWalk(x,y,near0=13){const S=8,N=171,h=85,ox0=Math.round(player.x/S)-h,oy0=Math.round(player.y/S)-h,id=(u,v)=>clamp(Math.round(v/S)-oy0,0,N-1)*N+clamp(Math.round(u/S)-ox0,0,N-1),start=id(player.x,player.y),prev=new Int32Array(N*N).fill(-2),q=new Int32Array(N*N);let best=start,score=1e12;q[0]=start;prev[start]=-1
 for(let a=0,end=1;a<end;a++){const k=q[a],c=k%N,r=Math.floor(k/N),u=(c+ox0)*S,v=(r+oy0)*S,d=(x-u)**2+(y-v)**2;if(d<score){best=k;score=d;if(d<=near0*near0*.3)break}for(const [m,n] of [[1,0],[-1,0],[0,1],[0,-1]]){const C=c+m,R0=r+n;if(C<0||R0<0||C>=N||R0>=N)continue;const j=R0*N+C;if(prev[j]!==-2)continue;const X=(C+ox0)*S,Y=(R0+oy0)*S;if(!drawn(X,Y)||!canGo(X,Y))continue;prev[j]=k;q[end++]=j}}
 const route=[];let dir=0;for(let k=best;k!==start&&k>=0;k=prev[k]){if(k-prev[k]!==dir)route.push([(k%N+ox0)*S,(Math.floor(k/N)+oy0)*S]);dir=k-prev[k]}route.reverse();if(drawn(x,y)&&canGo(x,y)&&score<140)route.push([x,y]);return route}

/* ---------- where you have been ---------- */
let seenSet=null
const seenAll=()=>seenSet??=new Set(far().seen?far().seen.split(' '):[]),seenCount=()=>seenAll().size
function look(){if(under)return;const S=seenAll(),n=S.size;for(let cy=Math.floor((player.y-H*.5)/CS);cy<=Math.floor((player.y+H*.4)/CS);cy++)for(let cx=Math.floor((player.x-W*.5)/CS);cx<=Math.floor((player.x+W*.5)/CS);cx++)if(!(cx>=0&&cy>=0&&(cx+1)*CS<=landW&&(cy+1)*CS<=landH))S.add(ckey(cx,cy));if(S.size!==n)farDirty=true}
/* A thumbnail of one square, 16 dots across, for the maps */
const thumbs=new Map
function thumb(cx,cy){const k=ckey(cx,cy);let c=thumbs.get(k);if(c)return c;c=document.createElement('canvas');c.width=c.height=16;const e=c.getContext('2d'),im=e.createImageData(16,16),p=new Uint32Array(im.data.buffer),bits=(settle(cx*CS+128,cy*CS+128),roadBits.get(k))
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=cx*CS+i*32+16,y=cy*CS+j*32+16;probe(x,y);const tr=P.h?tierOf(P.h):0,cf=isCountry(P.r)&&P.s<-64&&P.w<-34?fieldAt(x,y).k:null;const C=PF[P.r.biome],f=fn(x,y,92,20),G=P.r.home&&wild(x,y)>.5?PF.deepwood.g:C.g,v=P.s>0?PF.home.w[P.s<30?2:P.s<96?4:5]:P.w>0?C.w[P.w<14?2:4]:P.s>-34?C.s[0]:tr?topC[tr][0]:cf?fieldC[cf][0]:f>(P.r.biome==='deepwood'||P.r.biome==='glow'?.4:.58)&&P.r.biome!=='dunes'?treeDot[P.r.biome]:G[0];for(const q of [0,1,16,17])p[j*32+i*2+q]=v}
 e.putImageData(im,0,0);if(bits)for(let n=0;n<bits.length;n+=12){e.fillStyle='#ffe0a0';e.fillRect(Math.floor((bits[n]-cx*CS)/16),Math.floor((bits[n+1]-cy*CS)/16),1,1)}thumbs.set(k,c);return c}
const treeDot=Object.fromEntries(Object.entries({home:'#3f9a48',meadow:'#4fa64a',deepwood:'#2c6f46',amber:'#d4662f',blossom:'#f29abd',frost:'#7fa9bd',dunes:'#e2b972',glow:'#4cc9b0',ember:'#2c1f2a',isle:'#3fa05a',highland:'#4a8f5c',country:'#6fb44a'}).map(([k,v])=>[k,abgr(v)]))
let farDirty=false,farSaved=0
const farFlush=()=>{if(seenSet)far().seen=[...seenSet].join(' ');far().under=under}
