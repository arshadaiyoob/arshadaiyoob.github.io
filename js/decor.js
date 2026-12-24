/* What the buildings look like inside. x = 150 is always the middle and the door is always at the bottom,
   so walking, talking and the sentinel work the same whatever shape the room is.
   Each room: l, r = side walls, top(x) = where the floor meets the back wall, h = wall height. */
const kept={}
/* Draw a thing once and blit it from then on. (0,0) is the middle of its front edge. */
function put(key,x,y,hw,hi,draw){const k=kept[key]??=(()=>{const c=document.createElement('canvas'),old=g,s=seed;c.width=hw*2;c.height=hi+8;g=c.getContext('2d');g.translate(hw,hi);seed=key.length*77+hi;draw();g=old;seed=s;return c})();g.drawImage(k,round(x)-hw,round(y)-hi)}
const storm=()=>save.act===1,word=(s,x,y,c=cream,z=8)=>{g.font=z+'px Pixel';g.textAlign='center';g.fillStyle=c;g.fillText(s,round(x),round(y))}
/* The weather outside, seen through glass */
function pane(x,y,w,h,t,bars=true){const S=storm(),N=!S&&night(),E=save.act===0;box(x,y,w,h,S?'#1d2348':N?'#171a48':E?'#f0a36a':'#8fd3ee');if(E){box(x,y+h*.55,w,h*.45,'#ffc98a')}
 if(!S&&!N&&!E){box(x,y+h*.6,w,h*.4,'#b9e8f2');const u=(t/170+x*3)%(w+24)-14;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();box(x+u,y+h*.25,12,3,'#fff');box(x+u+3,y+h*.25-2,6,2,'#fff');g.restore()}
 if(N)for(let i=0;i<w*h/40;i++)box(x+hash(i,x)*(w-1),y+hash(i,y+9)*(h-1),1,1,Math.sin(t/500+i)>-.4?'#fff6c8':'#8d90d8')
 if(S){for(let i=0;i<w*h/34;i++){const v=(hash(i,x)*h+t*.13*(1+hash(i,2)))%h;box(x+((hash(i,5)*w-v*.25)%w+w)%w,y+v,1,Math.min(3,h-v),'#9db6ff99')}if(bolt>.05){g.globalAlpha=clamp(bolt,0,1);box(x,y,w,h,'#eef0ff');g.globalAlpha=1}}
 if(bars){box(x+w/2-.5,y,1,h,wood);box(x,y+h/2,w,1,wood)}}
const sash=(x,y,w,h,c='#7a4632')=>{frame(x-3,y-3,w+6,h+6,c);box(x-2,y-2,w+4,1,tan);frame(x-5,y+h+2,w+10,4,tan)}
function drapes(x,y,w,h,c){for(const s of [0,1]){const a=s?x+w-1:x-5;for(let j=0;j<6;j++)box(a+j,y-3,1,h+7-(s?5-j:j),j%2?c:'#00000033');box(a,y+h*.6,6,2,'#ffd98a')}for(let a=x-6;a<x+w+6;a++)box(a,y-6,1,3,(a>>1)%2?c:tan)}
/* Boards, stones and tiles */
const floorsOf={
 planks(r,a,c){for(let y=r.y0,k=0;y<216;y+=9,k++){let x=r.l-R(40);while(x<r.r){const w=34+R(30);box(x,y,w,9,['#6d3b2f','#75402f','#7b4533','#6a392d'][R(4)]);box(x,y+8,w,1,'#3f2224');box(x,y,w,1,'#98593b55');box(x+w-1,y,1,9,'#3f2224');if(!R(3))box(x+4+R(18),y+3,7+R(8),1,'#5a2f27');x+=w}}},
 honey(r){for(let x=r.l,k=0;x<r.r;x+=11,k++){let y=r.y0-R(30);while(y<216){const h=30+R(26);box(x,y,11,h,['#c98a4c','#d2945a','#c08045','#d89c60'][R(4)]);box(x+10,y,1,h,'#8a5430');box(x,y+h-1,11,1,'#8a5430');box(x+2+R(6),y+5,1,8+R(8),'#a86c3c');y+=h}}},
 herring(r){box(r.l,r.y0,r.r-r.l,216-r.y0,'#573430');for(let y=r.y0-12,j=0;y<220;y+=6,j++)for(let x=r.l-12+(j%4)*6;x<r.r+12;x+=24){const c=['#6d4238','#663d35','#74483c'][R(3)];for(let k=0;k<12;k++)box(x+k,y+k/2,1,4,c);for(let k=0;k<12;k++)box(x+12+k,y+6-k/2,1,4,c)}},
 flag(r,a=['#6c6a7e','#62607a','#767389'],e='#454259'){box(r.l,r.y0,r.r-r.l,216-r.y0,e);for(let y=r.y0;y<216;y+=15){let x=r.l-R(20);while(x<r.r){const w=20+R(20);box(x+1,y+1,w-1,14,a[R(a.length)]);box(x+1,y+1,w-2,1,'#ffffff1c');if(!R(4)){const u=x+5+R(w-9);box(u,y+4,1,5,e);box(u+1,y+8,3,1,e)}x+=w}}},
 checker(r,a=['#e8ddc4','#33658c'],s=14){for(let y=r.y0,j=0;y<216;y+=s*.72,j++)for(let x=r.l,i=0;x<r.r;x+=s,i++){box(x,y,s,s*.72+1,a[(i+j)%2]);box(x,y,s,1,'#ffffff30');if(!R(9))box(x+3+R(6),y+3,3,1,'#00000022')}},
 hex(r){box(r.l,r.y0,r.r-r.l,216-r.y0,'#1f1a36');for(let y=r.y0,j=0;y<220;y+=9,j++)for(let x=r.l-10+(j%2)*10;x<r.r;x+=20){const c=['#3a3160','#342c58','#40376a'][R(3)];box(x+3,y,14,8,c);box(x+1,y+2,18,4,c);box(x+4,y,12,1,'#ffffff18')}},
 sand(r){box(r.l,r.y0,r.r-r.l,216-r.y0,'#c08a55');for(let i=0;i<900;i++)box(r.l+R(r.r-r.l),r.y0+R(216-r.y0),2+R(4),1,['#cf9a63','#b07a49','#d9a871'][R(3)])},
 mosaic(r){box(r.l,r.y0,r.r-r.l,216-r.y0,'#262852');for(let y=r.y0;y<216;y+=5)for(let x=r.l;x<r.r;x+=5){const d=Math.hypot(x-150,(y-158)*2.2),c=d<108?['#2f3370','#2a2d66','#353a7c'][R(3)]:d<116?'#c9954a':d<190?['#23264f','#2a2d5a','#20234a'][R(3)]:d<196?'#a87838':['#33345f','#3b3c69','#2f305a'][R(3)];box(x,y,4,4,c)}},
 sawdust(r){for(let y=r.y0;y<216;y+=1)for(let x=r.l-20;x<r.r;x+=20){const u=x+((y*1.4)%20);box(u,y,20,1,['#9a673f','#a8744a','#8f5d39','#a06c43'][((x-r.l)/20+Math.floor(y*1.4/20)&3+8)%4]);box(u,y,1,1,'#6a4128')}for(let i=0;i<260;i++)box(r.l+R(r.r-r.l),r.y0+R(130),2,1,'#e6c48c88')},
 brickfloor(r){box(r.l,r.y0,r.r-r.l,216-r.y0,'#33304a');for(let y=r.y0,j=0;y<216;y+=7,j++)for(let x=r.l-(j%2)*8;x<r.r;x+=16)box(x+1,y+1,15,6,['#54506e','#4b4766','#5c5877','#48445f'][R(4)])}}
/* One column of wall at a time, so a wall can curve */
const wallsOf={
 paper(x,b,t,h){const k=((x%16)+16)%16;box(x,b,1,h,k<8?'#9c4a4a':'#a5534f');if(k===4||k===12)for(let y=b+8+(k===4?0:7);y<t-22;y+=14)box(x-1,y,3,3,'#c97b5f');box(x,t-21,1,2,tan);box(x,t-19,1,16,k%8===0?'#5b3128':'#83492f');box(x,t-17,1,1,'#a5643f')},
 timber(x,b,t,h){const k=((x%12)+12)%12;box(x,b,1,h,k===0?'#33211f':k===1?'#7a4c33':'#5f3a2a');box(x,b+h*.38,1,5,'#472a22');box(x,b+h*.38,1,1,'#96603d');box(x,t-13,1,13,(x>>3)%2?'#5d5a70':'#514e64');box(x,t-7,1,1,'#3a374b')},
 shelves(x,b,t,h){box(x,b,1,h,'#3c2230')},
 brass(x,b,t,h){const k=((x%30)+30)%30;box(x,b,1,h,'#2b2f63');if(k>12&&k<17)box(x,b,1,h,'#343974');if(k<3)box(x,b,1,h,['#7a5527','#d7a251','#a87838'][k]);box(x,t-16,1,2,'#c9954a');box(x,t-14,1,14,'#1f2249');if((k-4)%9===0)box(x,t-10,1,6,'#3d4384')},
 block(x,b,t,h){for(let y=b,j=0;y<t;y+=11,j++){const u=x+(j%2)*11,k=((u%22)+22)%22;box(x,y,1,Math.min(11,t-y),k===0?'#34344a':['#5a5d78','#53566f','#62657f'][(Math.floor(u/22)+j*2+99)%3]);if(k)box(x,y,1,1,'#777b97');box(x,Math.min(t-1,y+10),1,1,'#34344a')}},
 tiles(x,b,t,h){box(x,b,1,h,'#e9dcc0');const k=((x%9)+9)%9;for(let y=t-24;y<t-2;y+=8)box(x,y,1,7,k===0?'#26506f':'#3d7aa5');box(x,t-26,1,2,'#c9954a');box(x,b+4,1,2,'#c9b78f')},
 rough(x,b,t,h){const k=((x%14)+14)%14,s=(Math.floor(x/14)*37%5+5)%5;box(x,b+s,1,h-s,k===0?'#2c1b1c':['#6b4733','#74503a','#5f3e2e','#69482f','#7a5439'][s]);if(k===13)box(x,b+s,1,h-s,'#8d6345');box(x,b+20,1,5,'#4a3024');box(x,b+20,1,1,'#9a6d49');box(x,t-8,1,5,'#4a3024');box(x,t-8,1,1,'#9a6d49')},
 rune(x,b,t,h){for(let y=b,j=0;y<t;y+=8,j++){const u=x+(j%2)*9,k=((u%18)+18)%18;box(x,y,1,Math.min(8,t-y),k===0?'#1c1433':['#3a2b5e','#423168','#352656'][(Math.floor(u/18)+j+99)%3]);box(x,Math.min(t-1,y+7),1,1,'#1c1433')}box(x,t-20,1,4,'#6f7a8f');box(x,t-20,1,1,'#b7c3d6')},
 field(x,b,t,h){box(x,b,1,h,'#7cc4e6')},
 brick(x,b,t,h){for(let y=b,j=0;y<t;y+=6,j++){const u=x+(j%2)*7,k=((u%14)+14)%14;box(x,y,1,Math.min(6,t-y),k===0?'#59302f':['#9a5546','#8d4c41','#a55f4d'][(Math.floor(u/14)*3+j+99)%3]);box(x,Math.min(t-1,y+5),1,1,'#59302f')}},
 stands(x,b,t,h){box(x,b,1,h,'#3a2b3f');for(let j=0;j<3;j++){box(x,b+16+j*13,1,3,'#8a6a5a');box(x,b+19+j*13,1,10,'#4a3648')}box(x,t-12,1,12,((x%24)+24)%24===0?'#4e4a60':'#76728a');box(x,t-12,1,2,'#9c97b3')},
 hedge(x,b,t,h){}}
function rugAt(x,y,w,h,c,d='#e1a25b'){frame(x,y,w,h,c,'#42293a');frame(x+2,y+2,w-4,h-4,c,d);for(let a=4;a<w-5;a+=6){box(x+a,y+4,2,2,cream);box(x+a,y+h-6,2,2,cream)}for(let a=10;a<w-8;a+=12)for(let b=11;b<h-8;b+=10){box(x+a,y+b,3,1,'#ffffff33');box(x+a+1,y+b-1,1,3,'#ffffff33')}}
/* ---------- furniture, drawn around (0,0) ---------- */
const shadow=(w,h=3)=>oval(0,1,w,h,'#140d1a66')
const desk=(w,c=tan)=>()=>{shadow(w/2+2);frame(-w/2+3,-10,w-6,11,wood);box(-w/2+5,-8,w-10,1,'#a35a38');for(const a of [-w/2+3,w/2-8])frame(a,-10,5,12,'#6a3326');frame(-w/2,-20,w,11,c);box(-w/2+1,-19,w-2,1,'#ffd08a');box(-w/2+1,-11,w-2,1,'#a8602f')}
const books=(x,y,w,tints,h=8)=>{for(let j=0;j<w-2;){const b=2+R(2),k=h-R(3);box(x+j,y-k,b,k,tints[R(tints.length)]);box(x+j,y-k+1,b,1,'#ffffff55');j+=b+(R(6)?0:2)}}
const bookcase=(w,h,tints)=>()=>{shadow(w/2+1);frame(-w/2,-h,w,h+1,'#4a2a30');box(-w/2+1,-h+1,w-2,2,tan);for(let y=-h+14;y<=-3;y+=12){box(-w/2+2,y-10,w-4,10,'#2a1620');books(-w/2+3,y,w-5,tints);box(-w/2+1,y,w-2,2,'#8f5236');box(-w/2+1,y,w-2,1,'#d8925a')}}
const barrel=()=>{shadow(9);for(let j=0;j<17;j++){const w=7+round(Math.sin((j+1)/18*Math.PI)*2);box(-w,-17+j,w*2,1,j===3||j===12?'#4b5068':'#8a4f33');box(-w+2,-17+j,2,1,j===3||j===12?'#8f96b3':'#b87245')}oval(0,-17,6,2,'#5b3226')}
const crateAt=(c='#9c5a37')=>()=>{shadow(9);frame(-9,-17,18,18,c);box(-8,-16,16,1,'#e0a066');frame(-7,-13,14,12,'#6d3830','#d8964e');for(let j=0;j<10;j++)box(-6+j,-12+j,2,2,'#c7824d')}
const sack=(c='#d9b98a',mark='')=>()=>{shadow(9);oval(0,-6,9,7,'#4a3024');oval(0,-6,8,6,c);oval(2,-4,6,4,'#00000018');frame(-4,-17,8,5,c,'#4a3024');box(-5,-13,10,2,'#8a4c2b');if(mark){frame(-4,-9,8,6,mark);box(-3,-8,2,1,cream);box(1,-8,2,1,cream)}else box(-4,-8,4,1,'#ffffff55')}
const pot=()=>{shadow(7);frame(-6,-9,12,10,'#b85c3a');box(-6,-9,12,2,'#e07b4c');for(const [a,b,c] of [[-6,-17,'#2f8a4a'],[0,-22,'#3fa85a'],[5,-16,'#2f8a4a'],[-2,-14,'#57c26e']]){oval(a,b,4,4,'#1f5b38');oval(a,b,3,3,c)}}
const stool=()=>{shadow(6,2);box(-4,-5,2,6,'#5b2f25');box(3,-5,2,6,'#5b2f25');frame(-6,-9,13,5,tan)}
const pillar=(h,a='#6d7090',b='#8b8fb0')=>()=>{shadow(10);frame(-9,-6,19,7,a);frame(-6,-h+5,13,h-9,a);box(-4,-h+6,3,h-11,b);frame(-9,-h,19,7,a);box(-8,-h+1,17,1,b)}
const stickCandles=()=>{shadow(6,2);box(-1,-24,2,24,'#c9954a');box(-5,0,10,2,'#8a5a2a');box(-7,-24,15,2,'#c9954a');for(const a of [-7,0,6])box(a,-30,2,6,cream)}
const lectern=(c=tan)=>()=>{shadow(9);box(-2,-14,4,14,wood);frame(-7,-3,14,4,wood);frame(-11,-22,22,10,c);box(-9,-20,18,6,'#fff3d6');box(0,-20,1,6,'#c9b78f');for(let j=0;j<3;j++){box(-8,-19+j*2,6,1,'#8d7a6a');box(2,-19+j*2,6,1,'#8d7a6a')}}
const screenBox=(w=30,h=20)=>()=>{desk(w+18)();frame(-w/2,-20-h,w,h,'#5a5470');box(-w/2+1,-19-h,w-2,1,'#8a83a6');box(-w/2+2,-18-h,w-4,h-5,'#101a26');box(-3,-20,6,3,'#46415a');frame(-w/2+3,-15,w-10,4,'#8a83a6');for(let j=0;j<w-13;j+=2)box(-w/2+4+j,-14,1,1,'#3a354c')}
/* Moving lines of code, or a trace */
function codeOn(x,y,w,h,t,trace=false){const n=Math.floor(h/3),s=Math.floor(t/420);for(let j=0;j<n;j++){const k=s+j;if(trace){const u=(t/1700+j*.13)%1.3,a=hash(j,4)*w*.4;box(x+a,y+j*3,Math.max(1,Math.min(1,u)*(w-a-1)*(.3+hash(j,9)*.7)),2,['#4fd1c5','#63b3ed','#f6ad55','#b794f4'][j%4])}else{const a=Math.floor(hash(k,1)*3)*2,b=3+hash(k,2)*(w-a-5);box(x+a,y+j*3,j===n-1?b*((t/420)%1):b,1,['#77fac3','#ffbc6b','#9db8ff','#e6e6f0'][Math.floor(hash(k,3)*4)])}}}
function steam(x,y,t,c='#ffffff'){for(let j=0;j<4;j++){const u=(t/1300+j/4)%1;g.globalAlpha=(1-u)*.5;box(x+Math.sin(u*6+j)*2,y-u*14,2,2,c)}g.globalAlpha=1}
function gearAt(x,y,r,a,c='#8a5a34',teeth=10){oval(x,y,r-2,r-2,'#2c1b1c');for(let j=0;j<teeth;j++){const b=a+j/teeth*TAU;box(x+Math.cos(b)*(r-1)-2,y+Math.sin(b)*(r-1)-2,5,5,'#2c1b1c');box(x+Math.cos(b)*(r-1)-1,y+Math.sin(b)*(r-1)-1,3,3,c)}oval(x,y,r-3,r-3,c);oval(x,y,r-6,r-6,'#5b3a28');for(let j=0;j<4;j++){const b=a+j/4*TAU;for(let k=0;k<r-3;k+=2)box(x+Math.cos(b)*k-1,y+Math.sin(b)*k-1,3,3,c)}oval(x,y,3,3,'#e0a860')}
const flameAt=(x,y,t,s=26)=>anim('flame',x,y,s,t)
function hearthWall(x,y,t){frame(x-21,y-62,42,20,'#6b6880');frame(x-23,y-46,46,46,'#7c7992');for(let j=0;j<6;j++)for(let k=0;k<4;k++)if(!(k>0&&k<3&&j>1))frame(x-23+k*12-(j%2)*2+1,y-46+j*8,11,8,['#7c7992','#6b6880','#85829b'][(j+k)%3],'#4d4a60');frame(x-14,y-29,28,30,'#1a0f16');frame(x-26,y-50,52,6,tan);box(x-25,y-49,50,1,'#ffd08a')}
/* From outside, a building cut open: a tiled roof above, stones in the earth below */
function cutaway(r){const c=r.roof;if(!c)return;for(let k=0;k<54;k++){const dim=.42-k*.0055,row=k>>3;for(let x=r.l-12;x<r.r+12;x++){if(Math.abs(x-150)>(r.r-r.l)/2+12-k*1.15)continue;const y=Math.floor(r.top(clamp(x,r.l,r.r)))-r.h-9-k,u=x+(row%2)*5;box(x,y,1,1,'#0d0914');g.globalAlpha=Math.max(0,dim+(k%8===7?.2:0)-(((u%10)+10)%10===0?.16:0));box(x,y,1,1,c);g.globalAlpha=1}}
 for(let j=0;j<4;j++)for(let x=r.l-8+(j%2)*9+j*6;x<r.r+2-j*6;x+=19){g.globalAlpha=.34-j*.08;frame(x,229+j*8,17,7,'#5a4a66','#1a1224');g.globalAlpha=1}}
