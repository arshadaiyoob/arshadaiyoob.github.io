/* Market, fishing and the telescope, carried over from the first version */
gear.push({name:'Lantern',desc:'Longer reach and a wider light'})
function market(tab=0,msg=''){
modal('Village market','<div class="wallet">'+eco.coins+' coins</div><div class="trade"></div><div id="shopMsg" role="status">'+(msg||['Sell one item at a time.','Each packet plants one plot.','Upgrades last across visits.'][tab])+'</div>')
for(let [i,name] of ['Sell','Seeds','Tools'].entries()){
let el=action(name,()=>market(i));$('.trade').append(el);el.classList.toggle('selected',tab===i)}
function row(id,name,info,label,text,price,change){
let r=document.createElement('div');r.className='wares';r.innerHTML='<canvas width="24" height="24"></canvas><div>'+name+'<small>'+info+'</small></div>'
itemIcon(r.firstChild.getContext('2d'),id,12,12)
let b=action(text,()=>{if(price>eco.coins||b.disabled)return
eco.coins-=price;let note=change();persist();beep(price>0?585:784);market(tab,note)})
b.setAttribute('aria-label',label);b.disabled=price>eco.coins||!change;r.append(b);$('#content').append(r)}
if(tab===0){
let count=0
for(let [arr,stock,offset] of [[fishes,eco.fish,3],[crops,eco.stock,0]])arr.forEach((it,i)=>{
if(!stock[i])return
count++
row(i+offset,it.name,'In bag × '+stock[i],offset===3&&count===1?'Sell fish':'Sell '+it.name,'Sell +'+it.price,-it.price,()=>{stock[i]--;return it.name+' sold • +'+it.price+' coins'})})
if(!count)$('#content').insertAdjacentHTML('beforeend','<p>Bring fish or harvested crops here to earn coins.</p>')
}else if(tab===1)crops.forEach((it,i)=>row(i,it.name,'Owned × '+eco.seeds[i]+' · sells for '+it.price,'Buy '+it.name,'Buy '+it.cost,it.cost,()=>{eco.seeds[i]++;return it.name+' seeds added to backpack'}))
else gear.forEach((it,i)=>{
let level=eco.levels[i],cost=10+level*15
row(i+9,it.name+' • Lv. '+(level+1),level===1?['Longest hook window and easier reeling','Till all three plots','Double growth speed','Harvest two extra crops per plot','Hits harder, reaches further'][i]:level>=2?'Fully upgraded':it.desc,'Upgrade '+it.name,level===2?'Max':'Buy '+cost,cost,level===2?null:()=>{eco.levels[i]++;return it.name+' upgraded to Lv. '+(level+2)})})
}

const waterEl=$('#lake'),castBtn=$('#cast'),water=waterEl.getContext('2d')
let line={}
function startFishing(){
goal=null;keys.clear();stick.on=false;line={phase:'ready',power:.25,time:0,kind:0}
$('#pierZone').textContent=zoneAt(player.x,player.y)+' • Rod Lv. '+(eco.levels[0]+1)
rod.showModal();castBtn.focus();phase('ready','Tap Cast to start the power meter.','Cast')}
function phase(state,hint,label,duration=0){
line.phase=state;line.time=0;line.duration=duration
$('#lineHint').textContent=hint;castBtn.textContent=label
$('#species').textContent=eco.caught.filter(Boolean).length+' / 6 species • '+(state==='caught'?'Sell your catch at the market':'Tap or Space • Longer casts reach rarer fish')
beep(state==='bite'?1050:state==='caught'?815:380)}
function castAction(){
let p=line.phase
if(['ready','caught','lost'].includes(p)){line.power=0;phase('power','Choose your distance. Tap again to release.','Release');return}
if(p==='power'){
let roll=Math.random()*.6+line.power*.38+eco.levels[0]*.045+(night()?.05:0)
line.kind=roll<.28?0:roll<.47?1:roll<.62?2:roll<.77?3:roll<.93?4:5
phase('cast','Casting…','In flight',.65)}
else if(p==='wait')phase('lost','Too soon! Wait for the float to dip.','Cast again')
else if(p==='bite'){
line.taps=0;line.need=4+Math.floor(line.kind/2)-eco.levels[0]
phase('reel','Hooked! Tap Reel '+line.need+' times.','Reel',5)}
else if(p==='reel'){
line.taps++;beep(480+line.taps*48)
if(line.taps>=line.need){
let i=line.kind;eco.fish[i]++;eco.caught[i]++;persist()
phase('caught',fishes[i].name+' caught! Worth '+fishes[i].price+' coins.','Cast again')}
else $('#lineHint').textContent='Keep reeling • '+(line.need-line.taps)+' left'}}
castBtn.onclick=castAction;waterEl.onclick=()=>{castBtn.focus();castAction()}
$('#leaveRod').onclick=()=>rod.close()
$('#toShop').onclick=()=>{rod.close();walk(stall.x,stall.y+12,()=>market())}
function fishingFrame(t,dt){
line.time+=dt
let l=line,level=eco.levels[0]
if(l.phase==='power')l.power=(1-Math.cos(l.time*3.5))*.5
if(l.duration&&l.time>=l.duration){
if(l.phase==='cast')phase('wait','Watch the float. Wait for a bite…','Wait',1+Math.random()*1.9)
else if(l.phase==='wait')phase('bite','Bite! Hook it now!','Hook',2+level*.7)
else phase('lost','It slipped away! Try another cast.','Cast again')}
let p=l.phase,progress=l.duration?Math.min(1,l.time/l.duration):0
let bar=$('#power div');bar.style.width=100*(p==='power'?l.power:p==='reel'?l.taps/l.need:p==='bite'?1-progress:p==='caught'?1:0)+'%';bar.style.background=p==='bite'?'#ffbe5a':'#7ce2c0'
let old=g,previous=seed;g=water;seed=827
box(0,0,320,172,'#239bbc')
for(let j=0;j<15;j++)box(0,j*12,320,12,'rgba(13,57,111,'+(j*.025)+')')
for(let i=0;i<260;i++){let x=R(320),y=R(172);box(x+Math.sin(t/800+i)*4,y,2+R(10),1,i%5?'#74ddde55':'#b3fff6aa')}
for(let i=0;i<320;i+=5){let y=27+round(7*Math.sin(i/30));box(i,0,5,y+6,'#79e2cb');box(i,0,5,y+4,wood);box(i,0,5,y,'#88d257')}
for(let i=-3;i<337;i+=17){tree(i,15+R(10));bush(i+6,21+round(Math.sin(i/30)*7));flower(i+R(8),20+round(Math.sin(i/30)*7))}
for(let j=0;j<10;j++){let x=R(260)+64,y=j%2?146+R(23):40+R(8);oval(x,y,6,3,'#146753');oval(x,y-1,6,3,'#6abc50');if(j%3===0)flower(x,y-3)}
for(let i=0;i<4;i++){let x=round((t/36+i*96)%390)-25,y=58+24*i+Math.sin(t/510+i)*3;oval(x,y,9,3,'#11557384');box(x-11,y-2,5,5,'#15557988')}
box(0,27,32,145,'#49894a');box(0,26,28,146,'#94cd56')
for(let j=0;j<5;j++){tree(4,66+j*32);bush(24,53+j*28)}
box(0,90,92,39,'#15426388')
for(let i=0;i<=84;i+=7){frame(i,79,8,43,tan,wood);box(i+1,80,1,40,cream);box(i+4,82,1,R(29)+3,'#aa5935')}
for(let x of [20,51,84])for(let y of [78,118]){frame(x,y-6,7,14,wood);frame(x,y-6,7,6,tan)}
lamp(35,82)
if(night()){box(0,0,320,172,'#16123e82');lamp(35,82);anim('flame',35,64,15,t)}
let oldFace=facing;facing='right';g.save();g.translate(73,104);g.scale(1.45,1.45);hero(0,0,0);g.restore();facing=oldFace
let a=p==='power'?-.6-l.power:p==='cast'?-.6+progress*1.52:.92
let tipX=84+Math.sin(a)*39,tipY=92-Math.cos(a)*39
for(let k=0;k<39;k++)box(84+Math.sin(a)*k,92-Math.cos(a)*k,2,2,k%10?wood:cream)
frame(82,90,6,6,'#7daeba')
let fraction=p==='cast'?progress:p==='reel'?1-l.taps/l.need:['wait','bite'].includes(p)?1:0
let x=tipX+(132+l.power*154-tipX)*fraction,y=tipY+14+(103-tipY)*fraction+(p==='bite'?7:Math.sin(t/240)*2)
if(p==='cast')y-=Math.sin(progress*Math.PI)*49
g.strokeStyle='#fff6d7';g.lineWidth=.85;g.beginPath();g.moveTo(tipX,tipY);g.quadraticCurveTo((tipX+x)/2,y-6,x,y);g.stroke()
if(['bite','wait','reel'].includes(p)){let r=5+(t/140)%10;g.beginPath();g.ellipse(x,y+2,r,r*.27,0,0,Math.PI*2);g.stroke()}
frame(x-2,y-5,5,8,'#ff524a');box(x-1,y-1,3,3,cream)
if(p==='bite'){frame(x-3,y-32,7,15,'#ffdc5c');frame(x-3,y-16,7,6,'#ffdc5c')}
if(p==='reel')itemIcon(g,l.kind+3,x+9,y+3,.9)
if(p==='caught'){anim('glow',179,101,75,t);itemIcon(g,l.kind+3,178,83+Math.sin(t/260)*4,3)}
g=old;seed=previous}
const lens=$('#lens'),sc=lens.getContext('2d'),rad=Math.PI/180
function position(ra,dec){let a=ra*rad,d=dec*rad;return {ra,dec,x:Math.cos(a)*Math.cos(d),y:Math.sin(a)*Math.cos(d),z:Math.sin(d)}}
const stars=catalog.map(([a,d,m,b])=>({...position(a,d),m,b}))
const targets=[['Sirius','Star',0],['Saturn','Planet'],['Andromeda','Galaxy',3],['Betelgeuse','Star',1],['Jupiter','Planet'],['Triangulum','Galaxy',4],['Vega','Star',2],['Mars','Planet'],['Orion Nebula','Nebula',5]].map(([name,type,id])=>({name,type,id,...(id!=null?position(...points[id]):{})}))
save.sights=Array.isArray(save.sights)?save.sights.filter(i=>targets[i]):[]
function planets(){let now=new Date()
for(let o of targets)if(o.type==='Planet'){let p=Astronomy.EquatorFromVector(Astronomy.GeoVector(o.name,now,true));Object.assign(o,position(p.ra*15,p.dec))}
$('#stamp').textContent='All sky · '+now.toISOString().slice(0,10)+' UTC'}
planets()
let centerRA=86,centerDec=-3,zoomSky=1,focusID=0,drag=null,skyKeys=new Set(),cx,cy,focal,recent='',sn=0,cs=0,sd=0,cd=0
function project(o){
let u=o.x*cs+o.y*sn,v=o.x*sn-o.y*cs,w=o.z*cd-u*sd
let factor=2*focal/Math.max(.00001,1+u*cd+o.z*sd)
return [cx+v*factor,cy-w*factor]}
function screenPoint(){return project(targets[focusID])}
function halo(x,y,r,color,alpha=1){
let grad=sc.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'transparent')
sc.globalAlpha=alpha;sc.fillStyle=grad;sc.fillRect(x-r,y-r,r*2,r*2);sc.globalAlpha=1}
function disc(x,y,r,color){sc.fillStyle=color;sc.beginPath();sc.arc(x,y,r,0,7);sc.fill()}
function object(o,x,y){
let z=zoomSky,r=(o.type==='Star'?2:4)*z
sc.save();sc.translate(x,y)
if(o.type==='Planet'){
let sat=o.name==='Saturn',mars=o.name==='Mars'
r*=2.15
halo(0,0,r*2.6,'#ffdda9',.38)
sc.rotate(sat?-.34:.13)
if(sat){sc.strokeStyle='#e4ccab';sc.lineWidth=r*.34;sc.beginPath();sc.ellipse(0,0,2*r,r*.55,0,0,7);sc.stroke()}
let grad=sc.createRadialGradient(-r*.42,-r*.4,0,0,0,r*1.25)
grad.addColorStop(0,mars?'#ffbd8a':'#fff0c6');grad.addColorStop(.68,mars?'#bb4d31':'#d49a65');grad.addColorStop(1,'#342035')
disc(0,0,r,grad);sc.save();sc.clip()
for(let j=-3;j<=3;j++){sc.fillStyle=j%2?'#72312577':'#ffefac55';sc.fillRect(-r,j*r*.24,2*r,r*(sat?.07:.17))}
if(o.name==='Jupiter')disc(r*.35,r*.33,r*.17,'#bd533b');sc.restore()
if(sat){sc.beginPath();sc.ellipse(0,0,2*r,r*.55,0,0,Math.PI);sc.stroke()}
}else if(o.type==='Galaxy'){
r*=1.65;sc.rotate(-.55);sc.scale(1,o.id===3?.38:.68);halo(0,0,r*3.9,'#85aeff',.76)
for(let j=1;j<660;j++){let a=j*.063,dr=r*(j%103)/31,th=dr/r*1.9+(j%2)*Math.PI+.39*Math.sin(a*36)
sc.fillStyle=j%3?'#bbd0ff66':'#fff1db99';sc.fillRect(Math.cos(th)*dr,Math.sin(th)*dr,Math.max(1,z*.34),Math.max(1,z*.34))}
halo(0,0,r*1.45,'#ffdfb0');halo(0,0,r*.65,'white')
}else if(o.type==='Nebula'){for(let i=0;i<20;i++)halo(Math.cos(i*9)*r,Math.sin(i*3)*r,r*1.8,i%2?'#ed679d':'#7a8afa',.32);disc(0,0,2,'white')}
else{halo(0,0,r*6,o.id===1?'#ff9062':'#73b7ff');disc(0,0,r,'#fffcea');sc.fillStyle='#ffffffba';sc.fillRect(-r*3,-.6,6*r,1.2);sc.fillRect(-.6,-r*3,1.2,6*r)}
sc.restore()}
function renderSky(){
if(!sky.open)return
let w=innerWidth,h=innerHeight,D=Math.min(2,devicePixelRatio),size=Math.min(w,h)
if(lens.width!==round(w*D)||lens.height!==round(h*D)){lens.width=round(w*D);lens.height=round(h*D)}
sc.setTransform(D,0,0,D,0,0)
cx=w/2;cy=h*.5;focal=size*.86*zoomSky
sn=Math.sin(centerRA*rad);cs=Math.cos(centerRA*rad);sd=Math.sin(centerDec*rad);cd=Math.cos(centerDec*rad)
sc.fillStyle='#030717';sc.fillRect(0,0,w,h)
halo(cx,cy,size*.85,'#203769',.6)
sc.globalCompositeOperation='lighter'
for(let o of stars){
let [x,y]=project(o);if(x<0||x>w||y<0||y>h)continue
let r=Math.max(.52,(6.8-o.m)*.37)*Math.sqrt(zoomSky)
if(o.m<3.6)halo(x,y,r*5,o.b>1?'#fa8c66':'#7592ff',.48)
disc(x,y,r,o.b>1?'#f4c2a9':o.b<.2?'#bed9ff':'#eeeaff')}
sc.globalCompositeOperation='source-over'
for(let [i,o] of targets.entries()){
let [x,y]=project(o)
if(x< -120||x>w+120||y< -120||y>h+120)continue
object(o,x,y)
if(save.sights.includes(i)){sc.fillStyle='#8be3d5';sc.font='14px Pixel';sc.textAlign='center';sc.fillText(o.name,x,y+28+5*zoomSky)}}
let [sx,sy]=screenPoint(),dx=sx-cx,dy=sy-cy,d=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),lock=d<=23
sc.save();sc.translate(cx,cy);sc.strokeStyle=lock?'#83ffd7':'#dfecffb0';sc.lineWidth=1.5
sc.beginPath();sc.arc(0,0,23,0,Math.PI*2);sc.stroke()
for(let i=0;i<4;i++){sc.rotate(Math.PI/2);sc.beginPath();sc.moveTo(16,0);sc.lineTo(35,0);sc.stroke()}
if(!lock){sc.rotate(angle);sc.translate(Math.min(size*.24,Math.max(46,d-18)),0);sc.fillStyle='#ffdb76';sc.beginPath();sc.moveTo(9,0);sc.lineTo(-6,-7);sc.lineTo(-3,0);sc.lineTo(-6,7);sc.fill()}
sc.restore()
let o=targets[focusID],sep=2*Math.atan(d/(2*focal))/rad
$('#mark').innerHTML=o.name+'<small>'+o.type+' · '+(save.sights.includes(focusID)?'Logged':(focusID+1)+' / '+targets.length)+'</small>'
$('#signal').textContent=recent||(lock?(zoomSky>=2?'Centered • Scan now':'Centered • Zoom to 2×'):'Follow the arrow · '+sep.toFixed(1)+'° away')+' · '+zoomSky.toFixed(1)+'×'
$('#coords').textContent='RA '+((centerRA%360+360)%360/15).toFixed(2)+'h   DEC '+centerDec.toFixed(2)+'°'}
function choose(id){focusID=(id+targets.length)%targets.length;recent='';renderSky()}
function panSky(dx,dy){
centerRA=(centerRA+dx/focal/rad/Math.max(.16,Math.cos(centerDec*rad))+3600)%360
centerDec=clamp(centerDec+dy/focal/rad,-88,88);recent='';renderSky()}
function skyZoom(by){zoomSky=clamp(zoomSky+by,1,6);recent='';renderSky()}
function scan(){
let [x,y]=screenPoint()
if(Math.hypot(x-cx,y-cy)>23||zoomSky<2){recent='Center the target and zoom to 2×';renderSky();return}
let o=targets[focusID],fresh=!save.sights.includes(focusID)
if(fresh)save.sights.push(focusID)
let count=new Set(save.sights.map(i=>targets[i].type).filter(n=>n!=='Nebula')).size
recent=o.name+' logged • '+count+'/3 types • › next'
if(count===3&&!save.star){save.star=true;recent='Moonstone earned! Return to Tara.'}
persist();beep(890);renderSky()}
function openSky(){
keys.clear();goal=null;skyKeys.clear();drag=null;planets()
if(save.act===3&&!night())dayClock=110
sky.tabbed=false;sky.showModal();$('#backSky').focus();zoomSky=1;centerRA=86;centerDec=-3
let missing=targets.findIndex((o,i)=>!save.sights.includes(i))
choose(missing<0?0:missing)}
function fieldBook(){
let inside=sky.open
modal('Sky journal','<p>Center a star, a planet and a galaxy at 2× or higher and scan each to earn the moonstone. Use ‹ and › to switch targets.</p><small>J2000 all-sky atlas • 5,044 catalog stars. Planet positions are geocentric for today. Sizes and colors are illustrations. The atlas includes objects below your horizon.</small>')
targets.forEach((o,i)=>action((save.sights.includes(i)?'✓ ':'◇ ')+o.name+' • '+o.type,()=>{dlg.close();if(!inside)openSky();choose(i)}))}
$('#records').onclick=fieldBook;$('#backSky').onclick=()=>sky.close();$('#next').onclick=()=>choose(focusID+1);$('#prev').onclick=()=>choose(focusID-1)
$('#scan').onclick=scan;$('#plus').onclick=()=>skyZoom(1);$('#minus').onclick=()=>skyZoom(-1)
function skyKey(e){
if(dlg.open)return
let k=e.key.toLowerCase()
if(k==='tab'){sky.tabbed=true;return}
if(k==='escape'||(sky.tabbed&&(k==='enter'||k===' ')))return
if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].includes(k)){skyKeys.add(k);sky.tabbed=false}
else if(k==='+'||k==='=')skyZoom(1)
else if(k==='-')skyZoom(-1)
else if(k==='enter'||k===' ')scan()
else if(k==='['||k===']')choose(focusID+(k==='['?-1:1))
else return
e.preventDefault()}
addEventListener('keyup',e=>skyKeys.delete(e.key.toLowerCase()))
addEventListener('blur',()=>skyKeys.clear());addEventListener('resize',renderSky)
function skyMotion(dt){
if(dlg.open)return
let held=(a,b)=>Number(skyKeys.has(a)||skyKeys.has(b)),x=held('arrowleft','a')-held('arrowright','d'),y=held('arrowup','w')-held('arrowdown','s')
if(x||y)panSky(x*dt*360,y*dt*360)}
lens.onpointerdown=e=>{lens.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,moved:false}}
lens.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<4)return;panSky(dx,dy);drag={x:e.clientX,y:e.clientY,moved:true}}
lens.onpointerup=e=>{
if(drag&&!drag.moved){
let u=(cx-e.clientX)/focal,v=(cy-e.clientY)/focal,s=(u*u+v*v)/4
centerRA=(centerRA+Math.atan2(u,cd*(1-s)-sd*v)/rad+360)%360
centerDec=Math.asin(clamp((sd*(1-s)+cd*v)/(1+s),-1,1))/rad
recent='';renderSky()}
drag=null}
lens.onpointercancel=()=>drag=null
lens.onwheel=e=>{e.preventDefault();skyZoom(e.deltaY>0?-.5:.5)}
