/* The village art, carried over from the first version of the game. Each function draws with g, the current canvas context. */
const $=s=>document.querySelector(s)
let g,T=0,seed=42,facing='down',room=-1
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),R=n=>Math.floor(rand()*n),round=Math.round
const ink='#33223a',wood='#81402e',tan='#db8541',cream='#ffe7a4'
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function oval(x,y,w,h,c){for(let a=-h;a<=h;a++){let r=round(w*Math.sqrt(1-a*a/(h+.35)**2));box(x-r,y+a,r*2+1,1,c)}}
function frame(x,y,w,h,c,b=ink){box(x,y,w,h,b);box(x+1,y+1,w-2,h-2,c)}
function sprite(x,y,rows,p){rows.forEach((s,j)=>[...s].forEach((a,i)=>{if(p[a])box(x+i,y+j,1,1,p[a])}))}
function front(x,y,step=0){
sprite(x-9,y-23,[
'......#######.....','....##bbbbbbb#....','...#bttssssssb#...','...#btssssssss#...','..#btssssssssss#..','..#bsssssssssss#..','..#bsssssssssss#..','..#bbss###ss###...','.##bsssssssssss#..','.#sbbsstt#sstt##..','.#sbbsswt#sswt##..','..#bbssssssssss#..','...#bbbsstttssb#..','...#bbbbssssbbb#..','....#bbbbbbbbbb#..','...#r#bbbbbbbb#...','..#orrr######r#...','..#rr#rrrooorr##..','..#ss#dddrrodds#..','..###nnnnnnnn##...','....#nnnn#nnn#....',step==1?'....#####wnnn#....':'....#www##www#....',step==2?'....#####.........':step==1?'.........#####....':'....#####.####....'
],{'#':'#211a30',s:'#f9b574',t:'#ffda93',b:'#573036',w:'#fff5da',r:'#e44732',d:'#98243b',o:'#ff933e',n:'#384572'})}
function coin(x,y){sprite(x-5,y-5,['...oooo...','..oyyyyo..','.oywwwyyo.','oywyaayayo','oywyayyayo','oyyyayaayo','oayyaaayao','.oayyyyyo.','..oaaaao..','...oooo...'],{o:'#8f441d',y:'#ffda22',a:'#ee8811',w:'#fffbd4','y':'#ffda22'})}
function shade(x,y,w){oval(x,y,w,4,'#48874c')}
function tree(x,y,k=1){
g.save();g.translate(round(x),round(y));g.scale(k,k)
shade(1,0,13);frame(-4,-11,8,12,wood);box(-2,-8,2,7,tan)
let hue=R(3),palette=[['#155749','#208157','#37a852','#78cf48','#b2e85e'],['#164d48','#187155','#209950','#53bd4a','#93db4a'],['#185844','#258549','#52ae3e','#98d944','#ceee67']][hue]
for(let [a,b,r] of [[0,-14,12],[-7,-15,8],[7,-16,8],[-4,-22,9],[5,-23,8],[0,-28,7]]){
oval(a,b,r,r-1,palette[0]);oval(a,b-1,r-1,r-2,palette[1]);oval(a,b-3,r-2,r-4,palette[2])
for(let j=0;j<9;j++){let l=a+R(r*1.5)-r*.8,t=b-R(r*.7)-1;box(l,t,3,2,palette[2+R(2)]);if(j%3==0)box(l,t-1,2,1,palette[3])}}
for(let j=0;j<12;j++)box(R(11)-6,-30-R(4),2,1,palette[4])
g.restore()}
function bush(x,y){oval(x,y,7,3,'#438c43');for(let j=-4;j<6;j+=4){let h=R(4);oval(x+j,y-h-2,4,4,'#226343');oval(x+j,y-h-3,3,3,'#50ae39');box(x+j-2,y-h-6,4,2,'#a6dc3c')}}
function flower(x,y){box(x,y,1,3,'#3a9a46');box(x-1,y+1,3,1,'#559932');let c=['#fff8dc','#ff7b88','#fff7dc','#ffcd24'][R(4)];box(x-1,y-2,3,3,c);box(x,y-1,1,1,'#ec8025')}
function fence(x,y,n){for(let k of [0,4]){box(x,y+k,n*9,3,wood);box(x,y+k,n*9,1,'#ffc66a')}for(let j=0;j<=n;j++){frame(x+j*9-2,y-3,5,12,tan,wood);box(x+j*9-1,y-3,3,2,cream)}}
function windowAt(x,y){frame(x-5,y-6,11,12,wood);frame(x-4,y-5,9,10,'#589fba');box(x-3,y-4,7,3,'#b1e4de');box(x,y-5,1,10,wood);box(x-4,y,9,1,wood);box(x-6,y+5,13,2,wood);box(x-5,y+5,11,1,tan)}
const roofs=[['#81233a','#c43435','#ed5134','#ff8850'],['#273866','#3558a2','#4185cf','#77cbff'],['#512d69','#753f9a','#a05ec4','#dc98ee'],['#984124','#d7661f','#f69823','#ffdb58']]
function dirt(x,y,w,h){box(x,y,w,h,'#f4c577');for(let j=0;j<w*h/26;j++)box(x+R(w),y+R(h),1+R(3),1,R(2)?'#e7aa60':'#ffe394')}
const crops=[{name:'Carrot',price:5,cost:1,ms:3000,color:'#ff973d'},{name:'Tomato',price:9,cost:3,ms:5000,color:'#fe5148'},{name:'Pumpkin',price:15,cost:5,ms:8000,color:'#ffb42d'}]
const fishes=['Silver minnow','River carp','Sun perch','Rainbow trout','Golden koi','Moonfin'].map((name,i)=>({name,price:[5,7,10,14,21,30][i],color:['#93c8e1','#c98f56','#ffb339','#78ceb3','#f66c2e','#b59afc'][i]}))
const gear=[{name:'Rod',desc:'More time to hook and fewer reel taps'},{name:'Hoe',desc:'Till up to two plots at once'},{name:'Watering can',desc:'Crops grow 30% faster'},{name:'Sickle',desc:'Harvest one extra crop per plot'}]
function itemIcon(ctx,id,x,y,k=1){
let old=g;g=ctx;g.save();g.translate(x,y);g.scale(k,k)
if(id<3){
if(id===0)for(let i=0;i<14;i++)box(-6+i*.45,-5+i,12-i*.8,1,crops[id].color)
else{oval(0,1,id===1?7:9,7,wood);oval(0,1,id===1?6:8,6,crops[id].color);if(id===2)for(let j of [-4,3])box(j,-4,2,11,'#df741c')}
box(-4,-3,2,4,cream);box(-1,-10,3,6,'#78dd48');box(-5,-8,10,2,'#49953b')
}else if(id<9){
let c=fishes[id-3].color
for(let j=0;j<7;j++)box(10-j,-5+j*.6,1,11-j,c)
box(-2,-7,5,4,c);oval(-2,0,7,5,ink);oval(-2,0,6,4,c);box(-6,2,8,2,cream);box(-6,-2,2,2,ink)
for(let j=0;j<id-3;j++)box(-2+j,-2+(j%2)*2,1,2,'white')
}else if(id===13){frame(-5,-5,11,12,'#ffba43');box(-2,-3,5,7,'#fff8d0');box(-6,-7,13,2,ink);box(-2,-10,5,3,ink)
}else if(id===11){frame(-9,-4,14,11,'#54c0dd');frame(-6,-9,8,6,'#51a2ca');for(let j=0;j<6;j++)box(4+j,-j,2,3,'#6ec4e6')}
else{for(let j=0;j<17;j++)box(-8+j,8-j,2,3,tan)
if(id===9){box(8,-7,1,13,cream);box(7,4,3,4,'#fa5541');frame(-5,3,6,6,'#95a4ba')}
else{frame(1,-9,11,5,'#bddbe3');if(id===12)box(9,-5,3,8,cream)}}
g.restore();g=old}
function bodySprite(x,y,step){
if(facing==='down')return front(x,y,step)
g.save();g.translate(x,y);if(facing==='left')g.scale(-1,1)
front(0,0,step)
if(facing==='up'){
oval(0,-14,7,6,ink);oval(0,-15,7,6,'#573036');oval(0,-17,6,4,'#f9b574');box(-6,-17,13,4,'#f9b574');box(-6,-10,12,2,'#c53738');frame(-5,-8,10,6,wood);box(-4,-7,8,2,tan);box(-1,-6,2,2,cream)
}else{
box(-6,-16,12,7,'#573036');box(-5,-17,12,3,'#f9b574');box(-1,-15,8,4,'#f9b574');box(3,-15,4,1,ink);box(4,-13,2,2,ink);box(2,-13,2,2,'white');box(7,-12,2,2,'#f9b574');box(-4,-13,2,3,'#f9b574');box(5,-10,3,1,cream);frame(-9,-9,5,7,tan);frame(-3,-7,6,5,'#e44732');box(0,-4,2,2,'#f9b574')}
g.restore()}
function lamp(x,y){frame(x-1,y-14,3,15,wood);frame(x-3,y-18,7,8,'#ffba43');box(x-1,y-17,2,5,cream);box(x-4,y-19,9,2,ink);box(x-2,y-21,5,2,ink)}
function hero(x,y,step){
let bob=step?1:0
bodySprite(x,y-bob,step)
if(facing==='up'){frame(x-5,y-10-bob,11,8,'#854026');box(x-4,y-9-bob,9,3,'#de843b');box(x-1,y-7-bob,3,2,'#ffdc66')}
if(facing==='down'){
for(let k=0;k<6;k++)box(x-5+k,y-8+Math.floor(k/2)-bob,2,1,'#fac764')
frame(x-1,y-7-bob,6,5,'#a95429');box(x+1,y-6-bob,2,1,cream)
if(T%3800<110){box(x-1,y-13-bob,4,2,'#f9b574');box(x+4,y-13-bob,3,2,'#f9b574')}
}
if(facing==='left'||facing==='right'){let s=facing==='left'?1:-1;for(let j=0;j<7;j++)box(x+s*(6+j),y-8-bob+Math.sin(j+T/140),1,2,'#d03728')}
if(save.finale){box(x-9,y-8,3,4,'#ffab32');box(x-8,y-7,1,2,'#fff6a1')}}
function tile(name,x,y,size){g.imageSmoothingEnabled=false;g.drawImage(art[name],round(x-size/2),round(y-size/2),size,size)}
function anim(name,x,y,size,t,rate=84,loop=true){
let a=art[name],h=a.height,count=a.width/h,k=Math.floor(t/rate)
if(!loop&&k>=count)return
g.imageSmoothingEnabled=false;g.drawImage(a,k%count*h,0,h,h,round(x-size/2),round(y-size/2),size,size)}
function neighbor(v,t){
let x=round(v.x),y=round(v.y),step=v.walk?Math.sin(t/85)>0?1:-1:0
let skin=['#b96c41','#fcc087','#aa5e3f','#e69962'][v.id%4],hair=['#432839','#784833','#453137','#e4beb3'][v.id%4]
g.save();g.translate(x,y);g.scale(v.dir,1)
oval(0,0,8,2,'#25243c55')
frame(-5,-5,5,6-(step===1?2:0),wood);frame(1,-5,5,6-(step===-1?2:0),wood)
if(step)g.translate(0,-1)
frame(-6,-13,13,10,v.color);box(-5,-11,2,7,'#ffffff42');box(-5,-6,11,1,ink);box(1,-6,2,1,'#ffd460')
frame(-7,-20,15,11,hair);box(-5,-21,11,2,ink)
if(!v.up||!v.walk){
box(-3,-17,10,6,skin);box(-4,-16,2,3,skin);box(0,-15,1,2,ink);box(5,-15,1,2,ink);box(2,-12,2,1,wood)}
if(v.id%3===0){frame(-7,-23,14,5,v.color);frame(-8,-20,18,3,v.color);box(-5,-20,10,1,cream)}
else if(v.id%3===1){frame(-5,-23,10,5,hair);box(-6,-20,11,3,hair);box(-4,-22,4,1,'#ffffff44')}
else{frame(-8,-23,14,5,'#e2a242');frame(-10,-20,21,4,'#ffdf7a');box(-6,-21,12,1,v.color)}
frame(-6,-10+step,5,6,skin)
if(v.id===6||v.id===1){frame(2,-10,8,6,v.id===6?cream:tan);box(5,-9,1,4,wood)}
if(!v.walk){
if(v.id===0&&v.fishing){for(let j=0;j<25;j++)box(4+j,-6-j*.5,2,2,wood);box(29,-18,1,33,cream);oval(29,15,2,2,'#ee6040')}else if(v.id===0||v.id===3||v.id===8){frame(7,-14,6,8,'#ffb327');box(9,-12,2,4,cream)}
else if(v.id===2){frame(5,-9,9,6,'#8dd9ed');for(let i=0;i<4;i++)box(15+i,-6+(i+t/110)%7,1,1,'#42bdeb')}
else if(v.id===7)oval(9,-6-round(Math.abs(Math.sin(t/220))*12),2,2,'#ed453c')
else if(v.id===5||v.id===4)tile('book',7,-8,18)}
g.restore()}
