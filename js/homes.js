/* Buildings out in the wilds, drawn the way the village is: shingles, timber frames, plaster, rough stone.
   Every one is put together from the same few parts, so no two farms need to look alike. */
const HC={timber:['#201816','#483028','#604028','#785838','#a07048'],plaster:['#9c8464','#b8a080','#c6b592','#dcd2b4'],stone:['#30322f','#505850','#707058','#8a8468','#9ca09a','#b4c0c4'],brown:['#33231c','#483028','#5e4030','#74604a','#8a7252'],slate:['#262d36','#384050','#48566a','#64728a','#8796a4'],olive:['#262b28','#3a3c34','#525a4e','#707058','#8c8866'],thatch:['#806048','#a08050','#b89058','#cdac6a','#e6c878'],clayT:['#5a2a22','#7c3a2c','#9a4c38','#b8664a','#d08a66'],brickH:['#4a2c22','#6e4230','#8a5438','#a4683f','#b8804e']}
const rnd2=(a,b,c=0)=>hash(a+c*131+4001,b-c*57+907)
/* Shingles: staggered rows, a dark lower lip on each, some older than others. v counts down the slope */
const shingle=(p,u,v,dim=0)=>{const row=Math.floor(v/4),w=5,o=(row&1)*2+Math.floor(rnd2(row,3)*2),n=Math.floor((u+o)/w),f=((u+o)%w+w)%w,e=((v%4)+4)%4,z=rnd2(n,row,1);let i=z>.82?4:z>.45?3:z>.14?2:1;if(e===3)i=Math.max(0,i-2);else if(f===0)i=Math.max(0,i-2);else if(e===0&&z>.3)i=Math.min(4,i+1);return p[clamp(i-dim,0,4)]}
const thatchAt=(u,v,L)=>{const p=HC.thatch,z=rnd2(u,v>>2),b=Math.sin(u*.23)*1.4,e=(v+b)%11;return p[e<1?1:e<2?0:clamp(Math.floor(2+z*2.6-(v>L-4?1.4:0)),0,4)]}
/* Field stones of uneven width, laid in rows */
function rubble(x,y,w,h,k=0){for(let j=0;j<h;j++){const row=Math.floor(j/5),e=j%5;for(let u=0;u<w;u++){const s=u+Math.floor(rnd2(row,k,2)*7),n=Math.floor((s+Math.sin(s*.9+row*2)*1.2)/7),f=Math.floor((s-1+Math.sin((s-1)*.9+row*2)*1.2)/7)!==n,z=rnd2(n,row,k+3);box(x+u,y+j,1,1,e===4||f?HC.stone[z>.5?1:0]:HC.stone[clamp((z>.78?5:z>.5?4:z>.2?3:2)-(e===3?1:0),1,5)])}}}
const plaster=(x,y,w,h,k=0)=>{for(let j=0;j<h;j++)for(let u=0;u<w;u++){const z=rnd2((x+u)>>1,y+j,k);box(x+u,y+j,1,1,HC.plaster[j>h-3?z>.4?1:0:j<2?1:z>.9?1:z>.62?3:2])}}
function joist(x,y,w,h){const p=HC.timber;box(x,y,w,h,p[1]);if(w>=h){box(x,y,w,1,p[3]);if(h>2)box(x,y+h-1,w,1,p[0]);for(let u=2;u<w;u+=5+(u*7)%6)box(x+u,y+(h>2?1:0),2,1,p[2])}else{box(x,y,1,h,p[3]);if(w>2)box(x+w-1,y,1,h,p[0]);for(let j=2;j<h;j+=5+(j*5)%5)box(x+(w>2?1:0),y+j,1,2,p[2])}}
const brace=(x,y,n,s)=>{for(let k=0;k<n;k++){box(x+k*s,y+k,2,1,HC.timber[2]);box(x+k*s+(s>0?-1:2),y+k,1,1,HC.timber[1])}}
function casement(x,y,w,h,lit){box(x-1,y-1,w+2,h+2,HC.timber[1]);box(x-1,y-1,w+2,1,HC.timber[3]);box(x,y,w,h,lit?'#f6c25c':'#14161f');if(lit){box(x,y,w,1,'#c98a34');box(x+1,y+h-2,w-2,1,'#ffe6a0')}else{box(x,y,1,h,'#2c3546');box(x+1,y+1,1,1,'#6f87a4')}box(x+(w>>1),y,1,h,HC.timber[2]);box(x,y+(h>>1),w,1,HC.timber[2]);box(x-2,y+h+1,w+4,1,HC.timber[3]);box(x-2,y+h+2,w+4,1,HC.timber[0])}
function plankDoor(x,y,w,h,two){box(x-2,y-2,w+4,h+2,HC.timber[1]);box(x-2,y-2,w+4,1,HC.timber[4]);box(x-2,y-2,1,h+2,HC.timber[3]);for(let j=0;j<h;j++)for(let u=0;u<w;u++)box(x+u,y+j,1,1,u%4===0?HC.timber[0]:HC.timber[rnd2(u>>2,j>>2)>.6?3:2]);for(const e of [3,h-4])for(let u=0;u<(two?w:w-1);u++)if(!two||Math.abs(u-w/2)>1)box(x+u,y+e,1,1,'#3c4650');if(two){box(x+(w>>1),y,1,h,HC.timber[0]);box(x+(w>>1)-3,y+(h>>1),2,2,'#9ca9b0');box(x+(w>>1)+2,y+(h>>1),2,2,'#9ca9b0')}else box(x+w-3,y+(h>>1),2,2,'#e0a848')}
function chimney(x,y,h,w=8){rubble(x,y-h,w,h,9);box(x-1,y-h-2,w+2,3,HC.stone[4]);box(x-1,y-h-2,w+2,1,HC.stone[5]);box(x+1,y-h-3,w-2,1,HC.timber[0]);box(x+w-1,y-h,1,h,HC.stone[1])}
/* A gable that faces you: the roof runs back from a ridge beam, and the wall below it is framed in timber.
   half: half the width. wall: height to the eaves. steep: how sharp. Everything is measured up from the ground at y */
function gableFront(cx1,y,half,wall,steep,roof,o={}){const t=o.thick||13,rise=Math.round(half*steep),eave=y-wall,top=eave-rise-t+5,at=u=>top+Math.round(Math.abs(u)*steep*(half/(half+.01)));for(let u=-half;u<=half;u++){const a=at(u)+t-1;for(let v=a;v<y;v++){const z=rnd2((cx1+u)>>1,v,o.k);box(cx1+u,v,1,1,o.planks?(u+half)%5===0?HC.timber[0]:HC.timber[z>.7?3:2]:HC.plaster[z>.9?1:z>.62?3:2])}}
 const E=eave;joist(cx1-half,E,half*2+1,3);if(!o.planks){joist(cx1-half,E-Math.round(rise*.44),half*2+1,2);const m=Math.round(rise*.4);brace(cx1-Math.round(half*.62),E-m,m,-1);brace(cx1+Math.round(half*.62)-1,E-m,m,1);for(const u of [-Math.round(half*.36),Math.round(half*.36)])joist(cx1+u-1,E-m,2,m)}
 const bh=o.base??Math.round(wall*.45);rubble(cx1-half,y-bh,half*2+1,bh,o.k||0);if(bh<wall-4){joist(cx1-half,y-bh-2,half*2+1,2);if(!o.planks)for(const u of [-Math.round(half*.5),Math.round(half*.5)])joist(cx1+u-1,E+3,2,wall-bh-5)}
 joist(cx1-half,E,3,wall);joist(cx1+half-2,E,3,wall)
 for(let u=-half-5;u<=half+5;u++){const a=at(u),dim=u>0?1:0;for(let v=0;v<t;v++){const c=v===t-1?HC.timber[0]:v===t-2?HC.timber[3]:v===t-3?HC.timber[2]:shingle(HC[roof],u+40,v+(Math.abs(u)>>1),dim);box(cx1+u,a+v,1,1,c)}box(cx1+u,a,1,1,HC[roof][u>0?1:4])}
 joist(cx1-1,top-2,3,t);box(cx1-1,top-3,3,1,HC.timber[4]);return{top,eave:E,rise}}
const flowersAt=(x,y,w)=>{for(let u=0;u<w;u+=2){box(x+u,y-2-(u%4?0:1),2,3,u%3?'#4a7c3a':'#6a9c48');if(rnd2(u,x)>.35)box(x+u,y-4+(u%3),2,2,['#d86a5a','#e8c050','#d8d0b8','#a478c0'][Math.floor(rnd2(x,u)*4)])}}

/* ---------- the village's own houses, used again out here ---------- */
/* Same pictures as the village: 76 across, feet at the bottom. swap gives the roof another colour, flip turns the house round */
const roofPick={4:(r,g0,b,y)=>y<44&&b>r-6,0:(r,g0,b,y)=>y<40&&r>g0&&g0>b+34&&r>120}
function townPic(id,flip=0,swap=''){const key='town'+id+(flip?'f':'')+swap;if(cache[key])return cache[key];const c=document.createElement('canvas');c.width=76;c.height=76;const k=c.getContext('2d');k.imageSmoothingEnabled=false;if(flip){k.translate(76,0);k.scale(-1,1)}k.drawImage(art['h'+id],0,0,76,76);const im=k.getImageData(0,0,76,76),d=im.data;let last=0;const pick=roofPick[id],ramp=swap&&pick?HC[swap].map(hx3):null
 for(let y=0;y<76;y++)for(let x=0;x<76;x++){const q=(y*76+x)*4;if(d[q+3]<100){d[q+3]=0;continue}d[q+3]=255;last=y;if(ramp&&pick(d[q],d[q+1],d[q+2],y)){const l=(d[q]*.3+d[q+1]*.59+d[q+2]*.11),v=clamp((l-34)/(id===0?160:110),0,.999)*5,n=ramp[Math.floor(v)];d[q]=n[0];d[q+1]=n[1];d[q+2]=n[2]}}
 k.setTransform(1,0,0,1,0,0);k.putImageData(im,0,0);c.hw=38;c.hi=last;return cache[key]=c}
const hx3=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]
/* The round tower on its own, taken from the village workshop: a grain store, or with sails a windmill */
function roundTower(tall=0,swap=''){const key='roundtower'+tall+swap;if(cache[key])return cache[key];const src=art.h9,o=document.createElement('canvas');o.width=o.height=80;const e=o.getContext('2d');e.drawImage(src,0,0);const s=e.getImageData(0,0,80,80),cx1=28,H1=80+tall,c=document.createElement('canvas');c.width=40;c.height=H1;const k=c.getContext('2d'),im=k.createImageData(40,H1),d=im.data;let last=0
 for(let y=0;y<80;y++)for(let u=-19;u<=20;u++){const door=y>54&&u>-7&&u<8,m=u>4&&!door&&y<74?-u:u,x=cx1+m,q=(y*80+x)*4;if(x<0||s.data[q+3]<100)continue;const w=u>4&&!door?.8-(u>12?.12:0):1,rows=y<48?[y]:y===48?Array.from({length:tall+1},(_,j)=>48+j):[y+tall];for(const Y of rows){const src2=y===48?((48+(Y-48)%10)*80+x)*4:q,p=(Y*40+u+19)*4;d[p]=s.data[src2]*w;d[p+1]=s.data[src2+1]*w;d[p+2]=s.data[src2+2]*w;d[p+3]=255;last=Math.max(last,Y)}}
 k.putImageData(im,0,0);c.hw=19;c.hi=last;return cache[key]=c}
/* One building standing in the world, with its shadow, the bushes at its corners and its lamps */
const nightGlass={0:[[-22,-29],[17,-29]],4:[[-1,-52],[-1,-36]],10:[[-15,-41],[-3,-41],[20,-43],[19,-26]],11:[[0,-48]],9:[[17,-24],[-9,-41]],7:[[16,-29]]}
function hutDraw(A,id,x,y,t,flip=0,swap='',lit=1){A.push([y,()=>{const hide=player.y<y-2&&player.y>y-62&&Math.abs(player.x-x)<34;if(hide)g.globalAlpha=.5;lay(townPic(id,flip,swap),x,y);g.globalAlpha=1;const n=clamp(dusk*2,0,1)*lit;if(n>.1)for(const [a,b] of nightGlass[id]||[])warm(x+(flip?-a:a),y+b,17,'#ffbf5a',.5*n);if(id===4){const X=x+(flip?-14:14);for(let j=0;j<5;j++){const u=(t/2600+j/5)%1;g.globalAlpha=(1-u)*.5;oval(X+Math.sin(u*5+j)*3+u*7,y-66-u*24,2+u*3,2+u*2,'#f2ecf5')}g.globalAlpha=1}}]);for(const a of [-1,1])A.push([y+3,()=>bakedBush(id*2+a)(x+a*36,y+3)])}
/* Farmyards. Each building stands on its own ground: [house, across, down, turned, roof] */
const farmPlans=[{b:[[0,-56,16,0,''],[11,38,-10,0,'']],s:[92,14],hay:[[4,18],[16,24]]},{b:[[10,-46,-6,1,''],[0,48,22,0,'clayT']],s:[-98,14],hay:[[-4,22],[92,-14]]},{b:[[4,-62,4,0,'clayT'],[11,18,-12,1,'']],s:[76,12],hay:[[-22,18],[44,24]]},{b:[[4,54,2,1,''],[0,-38,18,0,'']],s:[96,8],hay:[[12,20],[24,14]]}]
const farmPlan=f=>farmPlans[Math.abs(Math.round(f.x)+Math.round(f.y))%farmPlans.length]
const farmBoxes=f=>f.boxes??=(()=>{const p=farmPlan(f),l=p.b.map(([id,a,b])=>[a-31,b-(id===0?32:40),a+31,b-1]);l.push([p.s[0]-14,p.s[1]-16,p.s[0]+14,p.s[1]]);for(const [a,b] of p.hay)l.push([a-9,b-6,a+9,b]);return l})()
const hayPile=()=>piece('haypile',13,18,3,()=>{oval(0,1,11,3,'#00000030');lump(0,-6,11,7,HC.thatch,3);lump(-2,-11,6,4,HC.thatch,2);for(let k=0;k<18;k++)box(R(18)-9,-R(12)-1,3,1,HC.thatch[k%2?4:1])})
function drawFarm(f,A,t){const {x,y}=f,p=farmPlan(f);for(const [id,a,b,flip,sw] of p.b)hutDraw(A,id,x+a,y+b,t,flip,sw);A.push([y+p.s[1],()=>lay(roundTower(),x+p.s[0],y+p.s[1])]);for(const [a,b] of p.hay)A.push([y+b,()=>lay(hayPile(),x+a,y+b)]);const [,da,db]=p.b[0];A.push([y+db+15,()=>g.drawImage(bakedCrate(),x+da+(p.b[0][3]?-40:34),y+db-1)])}
const bakedCrate=()=>bake('yardcrate',22,20,()=>{g.translate(11,18);crateAt()()})
const windmillArt=()=>roundTower(16)
/* Houses you can put up yourself. They are the village's own, so they belong beside each other */
const hutKinds={hut0:[0,''],hut4:[4,'clayT'],hut10:[10,''],hut9:[9,''],hut11:[11,'']};let huts=[],hutIn=null
const hutAt=(x,y)=>{if(under)return null;for(const h of huts)if(Math.abs(x-h.x)<=31&&y>h.y-40&&y<h.y)return h;return null}
function goHome(h){hutIn=h;sfx.door();wipe(()=>roomIn(12))}
