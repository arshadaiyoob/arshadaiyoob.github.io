/* The people, what they say, and what happens */
const cast=[
 ['Nila','Harbor keeper','#3177b4','','','',[[1308,1058],[1346,1058]]],
 ['Ravi','Millwright','#c36b31','','','',[[936,270],[968,306],[912,284]]],
 ['Maya','Gardener','#50a358','The night watch is hungry and my knees are done for the day. Would you grow one carrot for the stew?','Harvest a crop in the Garden','Bowl of stew: one more heart',[[584,602],[634,604],[610,622]]],
 ['Ash','Ranger','#865fa4','My training sentinel woke up in the storm and it is not training any more. Its eyes go red before it moves.','Beat the sentinel in the Arena','Silver shield: one more heart',[[204,508],[262,526],[306,522]]],
 ['Tara','Astronomer','#6156bb','There is a hole in the clouds right over the dome. Find me a star, a planet and a galaxy before it shuts.','Scan a star, a planet and a galaxy','25 coins and a star pin',[[600,212],[572,234],[528,218]]],
 ['Devi','Bookseller','#b54856','I left the window open and my cat walked out into Wildwood. She hates the dark. She will not say so.','Find the cat in Wildwood','A friend who follows you',[[1026,592],[1034,652],[952,664],[926,600]]],
 ['Leon','Courier','#37877c','The wind took the boat fare right out of my bag. Coins all over the roads. Could you bring me word of five?','Collect five coins from the roads','Running shoes: dash more often',[[1062,772],[1026,746],[1000,712],[1026,746]]],
 ['Imani','Cricketer','#aa4350','','','',[[1452,650],[1480,640],[1508,650]]],
 ['Suri','Lamplighter','#ce8033','Twenty-four lamps on this island and the storm blew out every one. Light ten and I will owe you.','Light ten lamps','Fireflies and 20 coins',[[1218,346],[1196,384],[1222,366]]]]
const villagers=cast.map(([name,role,color,line,task,reward,path],id)=>({id,name,role,color,line,task,reward,home:path,path,x:path[0][0],y:path[0][1],leg:0,rest:1+id*.4,dir:1,walk:false}))
const jobIds=[2,3,4,5,6,8],eve={1:'Boats by sundown, soup after that, dancing after that. Do not be late for the soup.',2:'I hung forty paper lanterns this morning. Somebody has hung them all again, straighter.',3:'Quiet evening in Wildwood. I do not like quiet.',4:'Clouds from the south. My telescope is sulking.',5:'Have you seen my cat? No? She will turn up when there is fish.',6:'Letters first, festival second. That is the rule. I break it every year.',7:'One over before dark? You always say later.',8:'The new lantern glass is in. It sings if you tap it.'}
const after={0:'Kesh has told that story four times now. The rocks get bigger every time.',1:'Listen to that wheel. That is what exact sounds like.',2:'The stew is on. There is always a bowl for you.',3:'It only wants to spar now. I checked.',4:'Clear all the way out tonight.',5:'She has picked you, you know. I only feed her.',6:'Every letter is delivered. I do not know what to do with my hands.',7:'Same time tomorrow? And do not say later.',8:'Look at them all burning. I may never sleep.'}
const complete=id=>({2:save.crops>0,3:save.victory,4:save.star,5:save.cat===1,6:save.gold.length>=5,8:save.lamps.length>=10})[id]
const who=n=>villagers.find(v=>v.name===n)
function maxHearts(){player.max=5+(save.jobs[2]===3)+(save.jobs[3]===3);player.hp=Math.min(player.hp,player.max)}
function townStep(dt){for(const v of villagers){const far=Math.hypot(v.x-v.path[0][0],v.y-v.path[0][1])>220;if(far&&!v.go&&(Math.abs(v.x-player.x)>W*.6||Math.abs(v.y-player.y)>H*.6)){[v.x,v.y]=v.path[0];v.leg=0}
  const near=dist(v.x,v.y)<46;if(near&&!v.go&&!cut){v.walk=false;if(!talk.on&&Math.abs(player.x-v.x)>4)v.dir=Math.sign(player.x-v.x);if(Math.abs(player.x-v.x)<13&&Math.abs(player.y-v.y)<9){const s=Math.sign(v.x-player.x)||1;if(free(v.x+s*40*dt,v.y))v.x+=s*40*dt}continue}
  if(v.rest>0&&!v.go){v.rest-=dt;v.walk=false;continue}const [x,y]=v.path[v.leg%v.path.length],d=Math.hypot(x-v.x,y-v.y),s=dt*(v.go?64:21);if(d<=s){v.x=x;v.y=y;v.leg=(v.leg+1)%v.path.length;v.rest=1.4+v.id%3;v.walk=false;if(v.path.length===1)v.leg=0}else{if(Math.abs(x-v.x)>1)v.dir=Math.sign(x-v.x);v.up=y<v.y-1&&Math.abs(x-v.x)<3;v.walk=true;v.x+=(x-v.x)*s/d;v.y+=(y-v.y)*s/d}}}
function drawMark(v,t){if(cut)return;const s=save.jobs[v.id],mark=save.act===0?v.id===0:save.act===1&&v.id===0?save.lights.length===4:save.act>0&&jobIds.includes(v.id)&&s!==3;if(!mark)return;const ready=s&&complete(v.id)||v.id===0,h=round(v.y)-37+round(Math.sin(t*.005+v.id)),x=round(v.x);frame(x-5,h,11,11,ready?'#88ffb5':s?'#fff6d7':'#ffdb58');box(x-1,h+11,3,2,ink);if(s&&!ready){box(x-2,h+5,5,1,ink);box(x,h+3,1,3,ink)}else{box(x-1,h+2,2,4,ink);box(x-1,h+7,2,2,ink)}}
function talkTo(v){facing=v.x>player.x?'right':'left';v.dir=-Math.sign(v.x-player.x)||1;v.walk=false;const n=v.name,s=save.jobs[v.id];sfx.ok()
 if(save.act===0)return v.id===0?play(stormScene()):say([[n,eve[v.id]]])
 if(v.id===0){if(save.act===1)return save.lights.length===4?play(beaconScene()):say([[n,save.lights.length?'I can count the bells now. '+['One spark home. Three to go.','Two. Halfway.','Three. One more, Arshad.'][save.lights.length-1]:'Look for the colours in the sky. Each one is standing over a spark.'],[n,'Lit lamps keep the gloom off the road. Use them.']]);return say([[n,after[0]],[n,'The light is yours whenever you want it.']],null,[['Steer the light again',()=>startTrialFrom(4)],['Not now',null]])}
 if(jobIds.includes(v.id)&&s!==3){if(s&&complete(v.id))return say([[n,{2:'Look at that. Real food. Sit, eat.',3:'You beat it? On your own? Take this. You have earned the weight of it.',4:'A star, a planet, a galaxy. Three kinds of light in one night. This is for you.',5:'There you are, you terrible animal. No, no. Look at her. She wants to stay with you.',6:'Five! That covers the fare. My old running shoes will fit you.',8:'Ten lamps. I can see the road from here. Hold out your hands.'}[v.id]]],()=>reward(v));if(s)return say([[n,v.task+'. No hurry. Well, some hurry.']])
  return say([[n,v.line]],null,[['I will do it',()=>{save.jobs[v.id]=1;if(save.act===3)save.tracked=v.id;persist();sfx.coin();if(complete(v.id))talkTo(v);else toast('New request: '+v.task)}],['Maybe later',null]])}
 if(save.act===3)return say([[n,after[v.id]]])
 if(v.id===1)return say(save.lights.includes(0)?[[n,'The wheel is true again. Go on, the others need you more.']]:[[n,'A spark went straight through my roof. The whole mill is running wild. Come in, come in.']])
 if(v.id===7)return say(save.lights.includes(2)?[[n,'Twelve off the over. I am telling everyone it was my coaching.']]:[[n,'It landed in the ball. I am not joking. Get your pads, I am in the pavilion.']])
 say([[n,after[v.id]]])}
function reward(v){save.jobs[v.id]=3;if(v.id===4)eco.coins+=25;if(v.id===8)eco.coins+=20;if(save.tracked===v.id)save.tracked=null;maxHearts();heal(9);sfx.spark();spit(player.x,player.y-14,26,['#ffd34a','#fff3b8'],100,30);toast(v.reward);persist()}

/* ---------- the four workshops ---------- */
const arrive=[[['Ravi','The spark fell in the hopper, and now every chute is running at once.'],['Ravi','Load each cart to the exact number. One kilo over and the wheel jams.'],['Arshad','Pack it tight, waste nothing. I like this one already.']],
 [['Leon','I only came to get a letter sealed. Now the place is full of forgeries.'],['Leon','A real pass has three parts. Header, payload, signature. Always that order.'],['Arshad','And the red ones are fakes. Stay behind the door.']],
 [['Imani','The spark is inside the ball. Do not ask me how.'],['Imani','Twelve runs from six balls and it is yours. Watch the ring, then swing.'],['Arshad','No pressure, then.']],
 [['Suri','The spark is sitting at the top of the scaffold. There is no scaffold.'],['Suri','Frame, glass, flame. Stack them straight and climb.'],['Arshad','HTML, CSS, JavaScript. I have been building this tower for years.']]]
const cheer=[[['Ravi','Exact! Three carts, all exact! Where did you learn that?'],['Arshad','Hash Code, 2020. A team, a lot of tea, and a packing problem.']],
 [['Leon','Sealed. Nobody can change a word of it now.'],['Arshad','That is the whole idea of a token. You do not trust the paper. You check the seal.']],
 [['Imani','Did you hear that? They heard that in the harbor.'],['Arshad','I made the app for a match like this once. Uva Thomian, 2019.']],
 [['Suri','Nine floors, and it is still standing. I would live in that.'],['Arshad','Then the last one is done. Let us get it to the lighthouse.']]]
const seen={};function approachTalk(j){if(seen[j]||save.act!==1||save.lights.includes(j))return;seen[j]=true;later(.42,()=>{if(room===j+8&&!trial)say(arrive[j],null,[['Start',()=>startTrialFrom(j)],['Look around first',null]])})}
const startTrialFrom=j=>wipe(()=>startTrial(j))
function won(j){if(j===4){play(endingScene());return}const first=!save.lights.includes(j);if(first)save.lights.push(j);persist();music();const n=save.lights.length;say([...(j===3&&n<4?[cheer[3][0],['Arshad','It only had to hold up once. Same as every launch.']]:cheer[j]),...(first?[[null,lights[j]+' spark. '+(n<4?n+' of 4. The rain is easing.':'That is all four.')]]:[]),...(first&&n===4?[['Arshad','Nila will be watching the hill. Time to go.']]:[])],null,[['See the project',()=>showProject(j)],['Back outside',()=>leave()]])}

/* ---------- scenes ---------- */
let cut=null,cutArt=null
function play(gen){goal=null;keys.clear();player.vx=player.vy=0;cut={gen,wait:null};document.body.classList.add('cut');refresh()}
function stepCut(dt){if(!cut)return;if(cut.wait&&!cut.wait(dt))return;const n=cut.gen.next();if(n.done){cut=null;cutArt=null;cam.look=null;document.body.classList.remove('cut');refresh()}else cut.wait=n.value}
const wait=s=>dt=>(s-=dt)<=0,lines=(...l)=>{let ok=false;say(l,()=>ok=true);return()=>ok},until=(f,s=9)=>dt=>f()||(s-=dt)<=0
const ease=k=>k<.5?2*k*k:1-(-2*k+2)**2/2
function*stormScene(){const N=villagers[0];N.go=true;N.path=[[1304,1056]];Object.assign(player,{ang:-Math.PI/2});cam.look=[light[0],light[1]-40]
 yield lines(['Nila','There you are. Six boats went out this morning.'],['Nila','Five are in. My brother Kesh is on the last one.'],['Arshad','Then let us give him something to steer by.'],['Nila','Light it with me? Your hands are steadier than mine.'])
 player.x=1334;player.y=1052;facing='up';yield wait(.5);beaconLit=true;sfx.spark();spit(light[0],light[1]-76,40,['#ffd34a','#fff3b8'],110,30);yield wait(1.5)
 yield lines(['Nila','Every year I think it will not catch. Every year it does.']);Snd.play('hush');let k=0
 yield dt=>{k+=dt/2.6;dusk=k*.62;wind=.7+k*2.4;rainy=k*.55;return k>=1};yield lines(['Arshad','Nila. Look south.'])
 bolt=1;flash=1;shake(16);sfx.thunder();beaconLit=false;hitStop=.12;spit(light[0],light[1]-76,70,['#fff','#ffd34a','#a998ff'],190,30);yield wait(.7)
 let u=0;const along=(j,k)=>{const p=places[8+j],e=ease(clamp(k-j*.07,0,1));return[lerp(light[0],p.x,e),lerp(light[1]-76,p.y-80,e)-Math.sin(e*Math.PI)*(110+j*22)]};cutArt=t=>{for(const j of [0,1,2,3]){for(let i=26;i>0;i--){const [x,y]=along(j,u-i*.011),s=Math.max(1,round((27-i)/5));g.globalAlpha=(27-i)/30;box(x-s/2+Math.sin(i+t/60)*1.5,y-s/2,s,s,i%3?glowC[j]:'#fff3b8')}g.globalAlpha=1;const [x,y]=along(j,u);warm(x,y,34,glowC[j],.75);spark0(x,y,j,t,1.7)}}
 cam.look=[light[0]+20,light[1]-120];yield dt=>{u+=dt/3.4;const e=ease(clamp(u-.1,0,1));cam.look=[lerp(light[0]+20,1320,e),lerp(light[1]-120,270,e)];rainy=.55+u*.3;return u>=1.15}
 for(const j of [0,1,2,3])spit(places[8+j].x,places[8+j].y-80,20,glowC[j],90);sfx.lamp();yield wait(1);cutArt=null;cam.look=[light[0],light[1]-30];yield wait(1.1)
 yield lines(['Nila','The flame. It broke. It went four ways.'],['Arshad','The mill. The lab. The cricket ground. My own workshop.'],['Nila','Without it Kesh cannot see the rocks. He has until the tide turns.'],['Arshad','Four sparks. I will bring them back.'],['Nila','Take my lantern. Things come out in a dark like this, and they hate light. So swing it.'])
 save.act=1;save.at=[player.x,player.y];checkpoint={x:light[0]-14,y:light[1]+12};N.go=false;N.path=N.home;facing='down';sfx.lamp();spit(player.x,player.y-10,24,['#ffd34a','#fff3b8'],80);persist();music();hint('{act} swings the lantern. Try it on the lamp by the path.')}
function*beaconScene(){yield lines(['Nila','You have them. All four.']);const from=save.lights.map((j,i)=>[player.x+Math.cos(i*1.6)*20,player.y-14]);let u=0;save.carry=true;cam.look=[light[0],light[1]-50];cutArt=t=>from.forEach(([x,y],j)=>{const e=ease(clamp(u*1.4-j*.13,0,1));spark0(lerp(x,light[0],e)+Math.sin(e*7+j)*14*(1-e),lerp(y,light[1]-76,e),j,t,1.3)})
 yield dt=>(u+=dt/2.2)>=1;cutArt=null;beaconLit=true;flash=.5;sfx.spark();shake(4);yield wait(1.1)
 yield lines(['Nila','Hear that? Two bells. He is close, and he is guessing.'],['Arshad','Then I will steer the light. He will follow it.']);startTrialFrom(4);yield until(()=>trial,3)}
function*endingScene(){if(save.act===3){beaconLit=true;save.finale=true;yield wait(.1);toast('Safe home, again.');music();return}
 save.act=3;save.finale=true;save.tracked=null;dayClock=165;beaconLit=true;rainy=0;dusk=.55;const spotsAt=[[930,968],[1000,962],[1022,950],[906,956],[884,972],[1040,968],[1060,952],[866,958],[980,944]];villagers.forEach((v,i)=>{[v.x,v.y]=spotsAt[i];v.path=[spotsAt[i]];v.go=false;v.dir=i%2?-1:1;v.walk=false});Object.assign(player,{x:955,y:984});facing='down';refresh()
 let k=0;boatAt={x:1120,y:1160};cam.look=[960,1010];cam.fx=960;cam.fy=1010;Snd.play('day');yield dt=>{k+=dt/4.4;const e=ease(Math.min(1,k));boatAt.x=lerp(1130,986,e);boatAt.y=lerp(1150,1058,e);dusk=lerp(.55,.3,e);if(Math.random()<dt)sfx.bell();return k>=1};sfx.splash()
 villagers[0].go=true;villagers[0].path=[[968,1036]];yield wait(1.5);yield lines(['Nila','Kesh!'],['Kesh','I saw a light swinging all over the sea. I thought, that is either a rescue or a party.'],['Nila','Both. You are late for both.'],['Kesh','Who was on the light?'],['Nila','Arshad. The one who builds things. We got lucky.'])
 k=0;yield dt=>{k+=dt/4;dusk=lerp(.3,0,k);cam.look=[960,lerp(1010,930,ease(k))];if(Math.random()<dt*14)spit(860+Math.random()*220,955,1,['#ffd34a','#ff7a6d','#88ffb5','#8fd3ff'],50,90);return k>=1};dayClock=0
 yield lines([null,'Six boats out. Six boats home. The lanterns went up anyway, in broad daylight, because nobody wanted to wait.']);villagers.forEach(v=>{v.go=false;v.path=v.home});persist();showEnd()}
function showEnd(){hint('');$('#end').hidden=false;refresh();$('#endWork').focus()}

/* ---------- things you can look at indoors ---------- */
const lore=['Four chutes, one wheel. Someone has carved “EXACT” into the beam, twice.','A note on the wall reads: “Trust the seal, not the paper.”','Uva Thomian Cricket Encounter, 2019. The chalk has never been wiped off.','The plan is simple. HTML holds it up. CSS lets the light through. JavaScript is the flame.']
const skillPage=k=>{const [n,d,l]=uses[k];modal(n,'<p>'+(k===5?'The day job: traces, alerts, and the quiet work that keeps them boring. Jaeger Toolkit came straight out of it.':d+'.')+'</p>'+l.filter(([,i])=>i==null).map(([t])=>link(github+'/'+t,t,repos.find(r=>r[0]===t)?.[2])).join(''));for(const [t,i] of k===5?[['Jaeger Toolkit',2]]:l.filter(([,i])=>i!=null))action(t,()=>profile('work',i))}
const relic={'Offline sync':4,'Phone key':5,'COVID-ZERO':6},shelf={TypeScript:0,Rust:1,JavaScript:2,Python:3,Java:4,'On-call':5}
function inspect(i){const s=spots[i],l=s.label
 if(s.app!=null)return profile('work',s.app);if(l in relic)return showProject(relic[l]);if(l in shelf)return skillPage(shelf[l])
 if(room>=8&&i<3){const j=room-8;if(i===2)return save.act===0?say([[null,'It is festival eve. The work can wait until tomorrow.']]):say([[null,save.lights.includes(j)?'You could go again, just for fun.':how[j].replace('{act}',touch?'Swing':'Press Space').replace('{drop}',touch?'Drop':'Press Space')]],null,[['Start',()=>startTrialFrom(j)],['Not yet',null]]);if(i===1)return showProject(j);return say([[null,lore[j]]])}
 const at={Letter:()=>say(save.act===0?[[null,'“Come to the lighthouse before dark. Bring your good hands. Nila.”']]:[[null,'“Come to the lighthouse before dark.” You did. The dark came too.']]),
  Profile:()=>profile('about'),Skills:()=>profile('about'),
  Pager:()=>say([[null,save.act===1?'Forty alerts. All of them say the same thing: weather.':'Quiet. A quiet pager is what a good day looks like.'],['Arshad','I get paged, so I build tools that make the page shorter.']]),
  Tea:()=>{heal(9);sfx.lamp();say(save.act===3?[['Arshad','Ceylon tea. Still warm. I could sit here until '+(night()?'morning.':'dark.')]]:[['Arshad','Ceylon tea. Still warm. That is better.']],null,save.act===3?[['Sit a while',()=>wipe(()=>{dayClock=night()?0:100})],['Get up',null]]:null)},
  Requests:requests,Hearth:()=>{heal(9);sfx.lamp();say([[null,'The fire takes the chill off. Your hearts are full.']])},
  'Star chart':()=>fieldBook(),Telescope:()=>save.act===0?say([[null,'Nothing but cloud, coming up from the south.']]):openSky(),Journal:()=>fieldBook(),
  Orrery:()=>say([[null,'Three moons on brass arms. Someone has scratched a fourth orbit into the base and labelled it “side project”.']]),
  Notes:()=>say([[null,'“If you are reading this, you got past the sentinel. Good. Take the lantern, and light something.”']]),'Earlier work':()=>{profile('work');$('.earlier').scrollIntoView({block:'center'})},
  Chest:()=>{if(save.chest)return say([[null,'Empty now. It smells of cedar.']]);save.chest=true;eco.coins+=30;if(eco.levels[4]<2)eco.levels[4]++;sfx.spark();flash=.3;persist();say([[null,'Thirty coins, and an old lantern glass. It fits yours exactly.'],['Arshad','Longer chain. Brighter light.']])},
  Postcard:()=>profile('hello'),Contact:()=>profile('hello'),GitHub:()=>modal('GitHub','<p>The wire hums. Everything I have made in the open is on the other end.</p>'+link(github,'@arshadaiyoob','All public repositories')),
  Clock:()=>{const c=colombo();say([[null,'It is '+c.text+' in Sri Lanka. '+(c.h>=20||c.h<5?'Building hours.':c.h<8?'Tea first.':c.h<18?'On call.':'Nearly building hours.')]])},
  'The tower':()=>say([[null,save.lights.includes(3)||save.act!==1?'Timber, coloured glass, flame. It stands on its own now.':'Timber, coloured glass, and a flame that keeps going out.']])};at[l]?.()}
