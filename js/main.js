/* Loop, loading and the title screen */
let ready=false,last=0,bank=0,paused=false
const STEP=1/60,fade={on:false,t:0,out:false,fn:null}
function wipe(fn){if(fade.on){const f=fade.fn;fade.fn=()=>{f&&f();fn()};return}Object.assign(fade,{on:true,t:0,out:true,fn});keys.clear();goal=null}
function stepFade(dt){if(!fade.on)return;fade.t+=dt/.3;if(fade.out&&fade.t>=1){fade.out=false;fade.t=0;const f=fade.fn;fade.fn=null;if(f)f()}else if(!fade.out&&fade.t>=1)fade.on=false}
function paintFade(){if(!fade.on)return;const k=clamp(fade.out?1-fade.t:fade.t,0,1),R=Math.hypot(W,H)/2,r=Math.round(R*k/6)*6;let x=W/2,y=H/2;if(room<0&&!trial&&!vista){x=player.x-cam.x;y=player.y-10-cam.y}g=ctx;if(r<4){box(0,0,W,H,'#0d0a1a');return}for(let j=0;j<H;j+=6){const d=j+3-y,w=Math.abs(d)<r*1.35?Math.round(Math.sqrt(Math.max(0,(r*1.35)**2-d*d))/6)*6:0;box(0,j,Math.max(0,x-w),6,'#0d0a1a');box(x+w,j,W,6,'#0d0a1a')}}
function resize(){if(room>=0||trial)roomView();else viewport()}
/* One tick of the whole game. Tests drive this directly. */
let queue=[];const later=(s,fn)=>queue.push({at:T+s*1000,fn})
function step(dt){T+=dt*1000;stepUi(dt);if(queue.length){const now=queue.filter(q=>q.at<=T);queue=queue.filter(q=>q.at>T);for(const q of now)q.fn()}if(hitStop>0){hitStop-=dt;return}stepFade(dt);if(vista){stepScene(dt);pressed.act=pressed.dash=false;return}stepTalk(dt);stepCut(dt);weather(T,dt)
 if(!fade.on||!fade.out){if(trial)stepTrial(dt);else if(room>=0)stepRoom(dt);else stepWorld(dt)}bitsStep(dt);pressed.act=pressed.dash=false}
function paint(){if(vista)paintScene(T);else if(trial)paintTrial(T);else if(room>=0)paintRoom(T);else paintWorld(T);paintFade()}
let mapT=0
function loop(now){requestAnimationFrame(loop);if(!ready||paused||document.hidden){last=now;return}const dt=Math.min(.05,(now-last)/1000||0);last=now;if(rod.open){T+=dt*1000;fishingFrame(T,dt);return}if(sky.open){skyMotion(dt);return}bank+=dt;let n=0;while(bank>=STEP&&n++<4){step(STEP);bank-=STEP}if(n>4)bank=0;paint();if(dlg.classList.contains('market'))drawStall(T);if(room<0&&!trial&&!vista&&now-mapT>160){mapT=now;drawMap($('#miniMap'))}}

function begin(isNew){Snd.start();sfx.lamp();if(save.far)save.far={...farFresh(),...save.far};if(isNew){resetSave();far();farReset();plots=save.plots;room=-1;trial=cut=cutArt=boatAt=vista=null;foes=[];balls=[];drops=[];queue=[];cam.look=null;rainy=wind=dayClock=0;checkpoint=null;for(const k in seen)delete seen[k];for(const v of villagers){v.path=v.home;[v.x,v.y]=v.home[0];v.leg=0;v.go=false}Object.assign(cat,{x:225,y:338});player.hits=0;$('#end').hidden=true;document.body.classList.remove('cut');for(const p of posts)p.lit=false;for(const c of coins)c.taken=false;Object.assign(player,{x:868,y:586})}else{const a=save.at||[868,586];Object.assign(player,{x:a[0],y:a[1]});far();farReset();if(!free(...a)&&!under)Object.assign(player,{x:hub[0],y:hub[1]+34});checkpoint={x:player.x,y:player.y}}
 handIcons();
 if(save.act===2)save.act=1;beaconLit=save.act===3;if(save.act===3)boatAt={...berth};if(save.cat===1)Object.assign(cat,{x:player.x-20,y:player.y});maxHearts();player.hp=player.max;dusk=save.act===1?.7:0;resize();cam.fx=cam.fy=null;zone='';refresh();hearts();music()
 leaveTitle();$('#splash').classList.add('gone');$('main').inert=false;ready=true;setTimeout(()=>$('#splash').hidden=true,calmMotion?0:600)
 if(save.act===0){banner('Festival eve');hint('{move} to walk. Follow the yellow arrow.',12)}}
/* Loading and the title. The picture is moving from the first moment; the menu comes when the game is ready and the fire has caught */
async function launch(){let loaded=0;const list=Object.entries(assets),total=list.length+2,re=()=>paintValley(),skip=()=>skipIntro();paintValley();addEventListener('resize',re);for(const e of ['keydown','pointerdown'])addEventListener(e,skip);if(location.hash==='#work')skip()
 let was=0;const tick=now=>{const dt=Math.min(60,now-(was||now));was=now;if(ready&&(leaving.at==null||now-leaving.at>600)){removeEventListener('resize',re);return}stepIntro(now,loaded/total);if(!dlg.open||!speech.ready){if(!$('#ember').hidden)$('#ember').hidden=true;drawTitle(now,loaded/total);stepSpeech(dt)}requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 try{await Promise.all(list.map(async([k,v])=>{const a=art[k]=new Image();a.src=v;await a.decode();loaded++}));await document.fonts.load('16px Pixel','Cat f 2').catch(()=>{});loaded++;await portrait.decode().catch(()=>{});buildWorld();loaded=total;resize();follow();paint()}catch(e){console.error(e);intro.k=0;$('#loadLabel').textContent='The village could not load.';$('#splash').classList.add('stuck');$('#retry').hidden=false;$('#retry').onclick=()=>location.reload();return}
 await introDone();for(const e of ['keydown','pointerdown'])removeEventListener(e,skip)
 Snd.prepare();$('#loadLabel').hidden=true;$('#startRow').hidden=false;$('#continue').hidden=!hasSave;$('#start span').textContent=hasSave?'New story':'Play The Last Lantern';$('#start').classList.toggle('big',!hasSave);openTitle();(hasSave?$('#continue'):$('#start')).focus({preventScroll:true})
 $('#start').onclick=()=>begin(true);$('#continue').onclick=()=>begin(false);$('#justWork').onclick=()=>profile('work');$('#aboutMe').onclick=()=>profile('about');$('#hello').onclick=()=>profile('hello');onresize=()=>{resize();if(sky.open)renderSky();if(rod.open){lakeFit();drawFishing(T)}if(dlg.classList.contains('market')){shopFit();drawStall(T)}};requestAnimationFrame(loop)
 if(location.hash==='#work')profile('work')}
launch()
