/* ---------- the sound desk ----------
   Effects are made in effects.js and songs in music.js; this mixes them. Four things go in: music, effects, nature and their echo.
   Nothing plays before the first press, and nothing is downloaded. */
const SOUND=KEY+'-sound'
/* These are notes, so they are never pitched up or down by chance */
const tunedFx=new Set(['lamp','spark','solve','win','beacon','stone','warp','wonder','star','crystal','flip','bell','coin','heart','rest','quest','reward','perfect','bite','warden','tomb','made'])
/* These push the music back for a moment */
const bigFx={thunder:1.9,boom:1.2,slam:.8,beacon:2.2,win:1.8,stone:1.8,wonder:2.4,reward:1.5,tomb:2.2,warden:2.2,solve:1.2,crash:.6,distant:.8,rest:1.2}

/* An echo is noise that fades and darkens */
function echoOf(c,secs,dark,early=0){const n=Math.round(c.sampleRate*secs),b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const t=i/n;y+=(Dsp.R()*2-1-y)*lerp(.75,dark,Math.min(1,t*1.7));d[i]=y*Math.exp(-6.2*t)*Math.min(1,i/90)}for(let k=0;k<early;k++){const o=Math.round(c.sampleRate*(.007+k*.0093+Dsp.R()*.004));if(o<n)d[o]+=(k%2?-1:1)*.55*.72**k}}return b}
const echoes={open:[1.1,.12,0,.45],room:[.42,.3,5,.8],hall:[1.5,.2,4,.9],cave:[3,.07,3,1.5]}
function makeDesk(c){const vol=Snd.vol,G=(v,to)=>{const n=c.createGain();n.gain.value=v;if(to)n.connect(to);return n},D={c}
 const lim=c.createDynamicsCompressor(),glue=c.createDynamicsCompressor();for(const [n,o] of [[lim,{threshold:-7,ratio:20,knee:3,attack:.002,release:.11}],[glue,{threshold:-20,ratio:2.4,knee:14,attack:.012,release:.24}]])for(const k in o)n[k].value=o[k]
 D.end=G(.7,c.destination);lim.connect(D.end);glue.connect(lim);D.out=G(.8,glue)
 /* music is company, not the main thing: half as loud as the rest, with its top rounded off */D.music=G(vol.music,D.out);const quiet=G(.42,D.music),soft=c.createBiquadFilter();soft.type='highshelf';soft.frequency.value=2600;soft.gain.value=-9;soft.connect(quiet);D.duck=G(1,soft);D.fx=G(vol.fx,D.out);D.air=G(vol.air,D.out)
 D.airTone=c.createBiquadFilter();D.airTone.type='lowpass';D.airTone.frequency.value=16000;D.airTone.Q.value=.3;const hush=G(.7,D.air);D.airTone.connect(hush)
 const hall=c.createConvolver();hall.buffer=echoOf(c,2.3,.12,3);D.hall=G(1,hall);hall.connect(D.duck)
 D.send=G(1);D.rooms={};for(const k in echoes){const v=c.createConvolver(),q=G(k==='open'?echoes[k][3]:0,D.fx);v.buffer=echoOf(c,...echoes[k]);D.send.connect(v);v.connect(q);D.rooms[k]=q}D.place='open';return D}
const toBuffer=(l,rate=Dsp.SR)=>{const b=new AudioBuffer({length:l[0].length,numberOfChannels:l.length,sampleRate:rate});l.forEach((d,i)=>b.copyToChannel(d,i));return b}

const Snd={ctx:null,desk:null,on:true,vol:{music:.75,fx:.85,air:.75},song:null,bank:{},last:{},gap:{},live:0,spot:{},decks:[],beds:{},big:0,tick:0,
 /* Only ever called from a press or a key, which is when a browser allows sound */
 start(){if(!this.on)return;if(!this.ctx){try{this.ctx=new AudioContext({latencyHint:'interactive'})}catch{return}this.desk=makeDesk(this.ctx);setInterval(()=>this.pump(),80);if(this.song)this.deckTo(this.song)}if(!document.hidden&&this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})},
 toggle(){this.on=!this.on;if(this.on)this.start();else if(this.ctx)this.ctx.suspend();this.keep()},
 keep(){try{localStorage.setItem(SOUND,JSON.stringify({on:this.on,...this.vol}))}catch{}},
 set(k,v){this.vol[k]=v;if(this.desk)this.desk[k].gain.setTargetAtTime(v,this.ctx.currentTime,.04);this.keep()},
 /* ---- effects ---- */
 bake(k,v){const [takes,loud,,fn]=fxMade[k];if(v>=takes)return null;return(this.bank[k]??=[])[v]??=toBuffer(Dsp.level(fn(v),.2*loud))},
 take(k){const n=fxMade[k][0],l=this.bank[k]||[],ready=[];for(let v=0;v<n;v++)if(l[v]&&(n<3||v!==this.last[k]))ready.push(v);const v=ready.length?ready[Math.floor(Dsp.R()*ready.length)]:(this.last[k]??-1)+1;this.last[k]=v%n;return this.bake(k,v%n)},
 hit(k,o){const D=this.desk;if(!D||!this.on||this.ctx.state!=='running')return;const now=this.ctx.currentTime,at=now+(o?.delay||0);if(at-(this.gap[k]??-1)<.03||this.live>46&&fxMade[k][1]<.5)return;this.gap[k]=at;this.live++;const s=this.voice(D,k,this.take(k),o);s.onended=()=>this.live--;const big=bigFx[k];if(big&&at-now<.3)this.big=Math.max(this.big,now+big)},
 hitOn(D,k,o){return Promise.resolve(this.voice(D,k,this.take(k),o))},
 voice(D,k,b,o={}){const c=D.c,t=c.currentTime+(o.delay||0),s=c.createBufferSource(),v=c.createGain(),p=c.createStereoPanner(),e=c.createGain();let pan=o.pan||0,far=1;s.buffer=b
  if(o.x!=null&&o.pan==null){const d=(o.x-cam.x-W/2)/(W/2),y=(o.y-cam.y-H/2)/(H/2);pan=clamp(d*.75,-.85,.85);far=1/(1+Math.max(0,Math.hypot(d,y)-.7)*1.5)}
  s.playbackRate.value=(o.rate||1)*(tunedFx.has(k)?1:.965+Dsp.R()*.07);v.gain.value=(typeof o.vol==='number'?o.vol:1)*far*(tunedFx.has(k)?1:.88+Dsp.R()*.2);p.pan.setValueAtTime(clamp(pan,-1,1),t)
  if(o.sweep!=null){p.pan.setValueAtTime(-.75*o.sweep,t);p.pan.linearRampToValueAtTime(.8*o.sweep,t+.2)}
  e.gain.value=fxMade[k][2]*(1+(1-far)*.6);s.connect(v);v.connect(p);p.connect(D.fx);p.connect(e);e.connect(D.send);s.start(t);return s},
 /* ---- songs ---- */
 play(k){if(this.song===k)return;this.song=k;if(this.desk)this.deckTo(k)},
 deckTo(k){const now=this.ctx.currentTime,old=this.decks.at(-1);if(old){this.spot[old.k]=old.i;old.bus.gain.cancelScheduledValues(now);old.bus.gain.setTargetAtTime(0,now,old.k==='trial'?.2:.5);old.off=now+3}const first=!old;this.decks.push(this.newDeck(this.desk,k,now+(first?.15:.55),this.spot[k]))},
 /* A song you left goes on from the part you left it in */
 newDeck(D,k,t,from=0){const s=compileSong(k),part=from&&s.ev[from]?s.at.filter(q=>q<=s.ev[from].step).at(-1):0,bus=D.c.createGain(),wet=D.c.createGain();bus.gain.value=s.vol;bus.connect(D.duck);wet.connect(D.hall);wet.gain.value=s.vol;return{k,s,bus,wet,D,t0:t-part*s.dur,i:Math.max(0,s.ev.findIndex(e=>e.step>=part)),done:0}},
 feed(d,until){const now=d.D.c.currentTime;for(;;){if(d.i>=d.s.ev.length){d.t0+=d.s.steps*d.s.dur;d.i=0;d.done++;if(songs[d.k].fresh)d.s=compileSong(d.k)}const e=d.s.ev[d.i];let t=d.t0+e.step*d.s.dur;if(t>until)return;if(t<now-.06&&!d.D.off){d.t0+=now+.05-t;t=now+.05}d.i++;if(!e.lay||e.lay<=layersNow())this.note(d,e,Math.max(now,t+(Dsp.R()-.5)*.011))}},
 note(d,e,t){const c=d.D.c,name=e.i==='lead'?wildLead().lead:e.i,I=band[name],f=e.n?e.n+(d.s.shift||0):0,[b,root]=I.pick(f),s=c.createBufferSource(),v=c.createGain(),p=c.createStereoPanner(),len=e.len*d.s.dur,vol=e.v*I.vol*(.88+Dsp.R()*.2);s.buffer=b;s.playbackRate.value=f?2**((f-root)/12)*(1+(Dsp.R()-.5)*.0022):1;p.pan.value=e.pan||0
  if(I.hold){const a=Math.min(I.hold,len*.4);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+a);if(I.loop){s.loop=true;s.loopStart=I.loop[0];s.loopEnd=I.loop[1]}v.gain.setValueAtTime(vol,t+Math.max(a,len-.03));v.gain.setTargetAtTime(0,t+Math.max(a,len-.03),I.rel||.07);s.start(t);s.stop(t+len+(I.rel||.07)*7)}
  else{v.gain.setValueAtTime(vol,t);const end=t+Math.max(.12,len)+I.ring;v.gain.setTargetAtTime(0,end,.12);s.start(t);s.stop(end+.8)}
  s.connect(v);v.connect(p);p.connect(d.bus);if(I.echo){const w=c.createGain();w.gain.value=I.echo;p.connect(w);w.connect(d.wet)}},
 pump(){const c=this.ctx;if(!c||c.state!=='running')return;const now=c.currentTime,d=this.decks.at(-1);if(d)this.feed(d,now+.38);while(this.decks.length>1&&this.decks[0].off<now){const o=this.decks.shift();o.bus.disconnect();o.wet.disconnect()}
  if(++this.tick%3===0)this.breathe(now)},
 /* Four times a second: which song, which echo, how much of each kind of nature, and does the music step back */
 breathe(now){const D=this.desk;if(!cut&&!this.trying)music();this.duckAt=this.big>now?.42:talk.on||rod.open&&fishing.state==='fight'?.72:1;D.duck.gain.setTargetAtTime(this.duckAt,now,this.big>now?.05:.45)
  const p=placeNow();if(p!==D.place){D.place=p;for(const k in D.rooms)D.rooms[k].gain.setTargetAtTime(k===p?echoes[k][3]:0,now,.12)}
  D.airTone.frequency.setTargetAtTime(ready&&room>=0&&!trial&&!sky.open?620:16000,now,.15);const want=airWant();for(const k in want){let b=this.beds[k];const v=want[k];if(v>.01&&!b)b=this.beds[k]=this.bed(D,k);if(b)b.gain.setTargetAtTime(v*airMade[k][1],now,.55)}this.creatures(now)},
 bed(D,k){const c=D.c,[slow,,make]=airMade[k],b=toBuffer([make()],slow?16000:Dsp.SR),v=c.createGain();v.gain.value=0;v.connect(D.airTone);for(const s of [-.8,.8]){const q=c.createBufferSource(),p=c.createStereoPanner();q.buffer=b;q.loop=true;p.pan.value=s;q.connect(p).connect(v);q.start(0,s>0?b.duration*.47:0)}return v},
 creatures(){const w=creaturesNow();for(const k in w)if(Dsp.R()<w[k]*.24)this.hit(k,{pan:Dsp.R()*1.6-.8,vol:.45+Dsp.R()*.55,rate:.94+Dsp.R()*.12})},
 /* A few seconds of a song as numbers, for the tests */
 async render(k,secs,from=0,rate=32000){const c=new OfflineAudioContext(2,Math.round(secs*rate),rate),D=makeDesk(c);D.off=1;const d=this.newDeck(D,k,0);d.t0=-from;while(d.s.ev[d.i]&&d.s.ev[d.i].step*d.s.dur<from)d.i++;for(;;){const e=d.s.ev[d.i];if(!e||e.step*d.s.dur-from>secs)break;d.i++;if(!e.lay||e.lay<=layersNow())this.note(d,e,Math.max(0,e.step*d.s.dur-from))}return c.startRendering()}}
try{const s=JSON.parse(localStorage.getItem(SOUND));if(s){Snd.on=s.on!==false;for(const k in Snd.vol)if(s[k]>=0&&s[k]<=1)Snd.vol[k]=s[k]}}catch{}
addEventListener('visibilitychange',()=>{const c=Snd.ctx;if(!c)return;if(document.hidden)c.suspend();else if(Snd.on)c.resume()},true)
for(const e of ['pointerdown','keydown','touchend'])addEventListener(e,()=>Snd.start(),true)
/* Every sound is made ahead of time, one small piece whenever the page has a moment: the everyday ones first */
Snd.prepare=function(){const first=['ok','page','step_grass','step_dirt','swing','dash','text','hit','pop','coin','lamp','step_wood','step_sand','hurt','bat','thunder'],names=[...first,...Object.keys(fxMade).filter(k=>!first.includes(k))],l=names.flatMap(k=>Array.from({length:fxMade[k][0]},(_,v)=>()=>this.bake(k,v)));l.splice(24,0,...Object.keys(band).flatMap(k=>band[k].at.map((_,i)=>()=>band[k].get(i))))
 const go=q=>{const t=performance.now();do l.shift()();while(l.length&&q?.timeRemaining?.()>8&&performance.now()-t<8);if(l.length)next()},next=()=>window.requestIdleCallback?requestIdleCallback(go,{timeout:350}):setTimeout(go,45);next()}

/* ---------- what each thing sounds like in the game ---------- */
const sfx={};for(const k in fxMade)sfx[k]=o=>Snd.hit(k,o)
let coinRun=0,coinAt=0,foot=1
Object.assign(sfx,{
 /* coins picked up quickly climb a scale */
 coin:o=>{coinRun=T-coinAt<900?Math.min(coinRun+1,7):0;coinAt=T;Snd.hit('coin',{...o,rate:[1,1.125,1.25,1.5,1.667,2,2.25,2.5][coinRun],vol:1-coinRun*.05})},
 dash:()=>Snd.hit('dash',{sweep:clamp(Math.cos(player.ang||0)*1.1,-1,1)}),
 /* left, right, left */
 step:()=>{foot=-foot;Snd.hit('step_'+groundNow(),{vol:.82+Dsp.R()*.26,pan:foot*(.05+Dsp.R()*.05),rate:1+foot*.025})},
 /* everyone has their own voice */
 text:()=>{const n=talk.lines?.[talk.i]?.[0],h=n?[...n].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7):0;Snd.hit('text',{rate:n==='Arshad'?.82:n?.92+h%9*.07:1.05,vol:n?1:.6})},
 /* a bell, a stone or a crystal at a pitch of its own */
 ring:(hz,k='bell')=>Snd.hit(k,{rate:hz/(k==='crystal'?523.25:392)}),
 /* near lightning cracks at once; far lightning is seen first and heard later */
 storm:near=>{if(near??Dsp.R()<.3)Snd.hit('thunder',{delay:.12,pan:(Dsp.R()-.5)*.5});else Snd.hit('distant',{delay:.7+Dsp.R()*1.6,pan:(Dsp.R()-.5)*1.1,vol:.7+Dsp.R()*.3})}})

/* ---------- where am I, for the ears ---------- */
let pathCells=null
function onPath(x,y){pathCells??=(()=>{const s=new Set();for(const r of roads)for(const [a,b] of spline(r,6))for(const i of [-8,0,8])for(const j of [-8,0,8])s.add(Math.floor((a+i)/8)+','+Math.floor((b+j)/8));return s})();return pathCells.has(Math.floor(x/8)+','+Math.floor(y/8))}
function groundNow(){if(room>=0)return inside[room]?.floor==='grass'?'grass':'wood';if(under)return'stone';const {x,y}=player,o=farOut(x,y);if(o<=0){if(x>936&&x<974&&y>980)return'wood';if(y>shore(x)-34)return'sand';return onPath(x,y)?'dirt':'grass'}const b=biomeNow(x,y);return b==='frost'?'snow':b==='dunes'||b==='isle'?'sand':b==='ember'?'stone':'grass'}
const placeNow=()=>!ready||sky.open||vista||rod.open?'open':trial?trial.j===4||trial.full?'open':'hall':room>=0?room===12||room>=4?'room':'hall':under?'cave':'open'
let fires=null
const hasFire=i=>(fires??=inside.map(r=>/hearthWall|firepit/.test(''+r.back+r.things)))[i]||room===12
const earP={},biomeNow=(x=player.x,y=player.y)=>{probe(x,y,earP);return earP.r?.biome}
/* How much of each kind of nature there is right here, from 0 to 1 */
function airWant(){const w={sea:0,wind:0,rain:0,stream:0,fire:0,crickets:0,cave:0},dark=ready?night()||sky.open:nightK(camp.clock)>.35,wet0=rainy>.03?rainy:0
 if(!ready){w.fire=.75;w.sea=.3;w.crickets=dark?.45:0;w.wind=.12;return w}
 if(sky.open){w.crickets=.5;w.wind=.2;return w}
 if(vista){w.wind=vista.kind==='peak'?.9:vista.kind==='field'?.4:.1;w.crickets=vista.kind==='sleep'?.6:0;w.stream=vista.kind==='peak'?.35:0;return w}
 if(trial){w.rain=trial.j===4?Math.max(.3,wet0):wet0*.3;w.sea=trial.j===4?1:0;w.wind=trial.j===4?.7:0;return w}
 if(rod.open){const sea=fishing.place===0;w[sea?'sea':'stream']=sea?.8:.3;w.crickets=dark?.3:0;w.rain=wet0*.8;w.wind=.12;return w}
 if(under){w.cave=room<0?.9:.3;w.stream=room<0?.08:0;return w}
 const {x,y}=room>=0&&room<12?places[room]||player:player,o=farOut(x,y);w.rain=wet0;w.wind=.1+clamp((wind-.7)/1.2,0,1)*.5
 if(o<=0){w.sea=clamp((y-shore(x)+430)/430,0,1)**1.7;const d=y<1010?Math.abs(x-riverAt(y)):400;w.stream=clamp(1-d/130,0,1)*.65}
 else{const b=biomeNow(x,y);w.wind=Math.max(w.wind,{highland:.65,frost:.8,dunes:.6,ember:.5}[b]||.2);w.sea=Math.max(b==='isle'?.45:0,clamp((earP.s+330)/330,0,1)**1.7);w.stream=clamp((earP.w+110)/110,0,1)*.6;w.fire=b==='ember'?.35:0}
 w.crickets=dark&&save.act!==1&&!wet0?.5:0;if(room>=0){w.wind*=.6;w.crickets*=.5;w.stream=0;w.fire=hasFire(room)?2.2:0}return w}
/* and who calls: chances a second */
function creaturesNow(){if(!ready)return{owl:nightK(camp.clock)>.35?.025:0};if(under)return room<0?{drip:.35}:{};if(room>=0||trial||cut||rainy>.2||sky.open||dlg.open&&!Snd.trying)return{};const dark=night(),y=player.y,sea=farOut(player.x,y)<=0?y>820:biomeNow()==='isle';return dark?{owl:.03}:{bird:sea?.05:.16,gull:sea?.09:0}}
const layersNow=()=>save.act===1?save.lights.length:4

/* ---------- nature: loops of noise that never show their seam. [half speed?, loudness, how] ---------- */
const airMade=(()=>{const {R,SR,buf,noise,filt,shape,mix,glide,hump,knock,struck}=Dsp
 const seam=(b,x=1)=>{const m=Math.round(x*SR),n=b.length-m,o=b.slice(0,n);let e=0;for(let i=0;i<m;i++){const k=i/m;o[i]=b[i]*Math.sqrt(k)+b[n+i]*Math.sqrt(1-k)}for(let i=0;i<n;i++)e+=o[i]*o[i];const g=.16/Math.sqrt(e/n+1e-9);for(let i=0;i<n;i++)o[i]=clamp(o[i]*g,-.95,.95);return o}
 const wave=(s,l)=>t=>{let a=0;for(const [p,w,v] of l)a+=v*Math.exp(-(((t-p)/(t<p?w*.7:w*1.3))**2));return a}
 return{
  sea:[1,.5,()=>{const s=9,up=wave(s,[[1.6,.8,1],[4.6,.95,.8],[7.4,.75,.95]]),b=shape(filt(noise(s),'lp',t=>420+1500*up(t),.6),t=>.2+up(t));return seam(mix(b,shape(filt(noise(s),'hp',5200,.6),t=>up(t-.35)**2),0,.3))}],
  wind:[1,.42,()=>{const s=8,go=wave(s,[[1.2,.9,.8],[3.6,.7,1],[6,1.1,.7]]);return seam(shape(filt(filt(noise(s),'bp',t=>480+700*go(t),1.5),'lp',2600),t=>.25+go(t)))}],
  rain:[0,.55,()=>{const s=5,b=filt(filt(noise(s),'hp',900,.6),'lp',7200,.6);for(let i=0;i<b.length;i++)b[i]*=.55;for(let i=0;i<420;i++){const f=1400+R()*3600;mix(b,shape(filt(noise(.02),'bp',f,3),knock(.0006,.003)),R()*(s-.03),.4+R()*1.3)}return seam(b,.6)}],
  stream:[0,.42,()=>{const s=6,b=shape(filt(noise(s),'bp',t=>900+260*Math.sin(t*3.1),.5),t=>.4+.12*Math.sin(t*5));for(let i=0;i<150;i++){const f=420+R()*900;mix(b,shape(glide(.07,f,f*1.55,.03),hump(.022,.013)),R()*(s-.1),.1+R()*.35)}return seam(b,.7)}],
  fire:[0,.34,()=>{const s=7,b=shape(filt(noise(s),'lp',190,.8),t=>1.6+.7*Math.sin(t*2.7)+.4*Math.sin(t*7.3));for(let i=0;i<75;i++){const t=R()*(s-.1),f=900+R()*3600;mix(b,shape(filt(noise(.05),'bp',f,1.4),knock(.0005,.002+R()*.009)),t,(R()**2.4)*4+.3)}return seam(b,.7)}],
  crickets:[0,.16,()=>{const s=6,b=buf(s);for(const [f,gap,off,v] of [[4300,.62,.1,1],[4750,.8,.34,.6],[3850,1.07,.05,.45]])for(let t=off;t<s-.3;t+=gap)for(let k=0;k<4;k++){const o=Math.round((t+k*.034)*SR),n=Math.round(.022*SR);for(let i=0;i<n&&o+i<b.length;i++)b[o+i]+=Math.sin(TAU*f*i/SR)*Math.sin(Math.PI*i/n)**2*v}return seam(b,.5)}],
  cave:[1,.42,()=>{const s=8,b=filt(noise(s),'lp',210,.8);for(const [f,v,m] of [[110,.09,.5],[164.8,.05,.75],[221,.03,.25]]){let p=0;for(let i=0;i<b.length;i++){p+=TAU*f/SR;b[i]+=Math.sin(p)*v*(.6+.4*Math.sin(TAU*m*i/SR))}}return seam(b)}]}})()
