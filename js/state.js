/* Saved progress, sound and small helpers */
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),lerp=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2
const dlg=$('#panel'),rod=$('#rod'),sky=$('#sky')
const art={},portrait=$('#face'),KEY='aiyoob-village-3'
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
const fresh=()=>({act:0,lights:[],gold:[],lamps:[],coins:0,fish:Array(12).fill(0),caught:Array(12).fill(0),best:Array(12).fill(0),stock:[0,0,0],seeds:[4,0,0],levels:[0,0,0,0,0],plots:[0,0,0],plants:[0,0,0],crop:0,crops:0,jobs:{},sights:[],star:false,cat:0,victory:false,chest:false,finale:false,popped:0,at:null,tracked:null,far:null})
let save=fresh(),storageOK=true,hasSave=false
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.lights)){save={...fresh(),...d};for(const k of ['fish','caught','best'])save[k]=fresh()[k].map((v,i)=>Number(d[k]?.[i])||0);hasSave=save.act>0}}catch{storageOK=false}
let eco=save
function persist(){if(ready&&room<0)save.at=[Math.round(player.x),Math.round(player.y)];if(ready&&save.far)farFlush();try{localStorage.setItem(KEY,JSON.stringify(save))}catch{storageOK=false}refresh()}
function resetSave(){save=eco=fresh();try{localStorage.removeItem(KEY)}catch{storageOK=false}}

/* ---------- sound: everything is synthesised, nothing is downloaded ---------- */
const Snd={ctx:null,on:true,song:null,next:0,i:0,
 start(){if(!this.ctx){try{this.ctx=new AudioContext()}catch{return}const c=this.ctx;this.out=c.createGain();this.out.gain.value=this.on?.55:0;const k=c.createDynamicsCompressor();this.out.connect(k).connect(c.destination);this.mus=c.createGain();this.mus.gain.value=.5;this.mus.connect(this.out);const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=b;
   const r=c.createBufferSource(),f=c.createBiquadFilter();r.buffer=b;r.loop=true;f.type='lowpass';f.frequency.value=900;this.rain=c.createGain();this.rain.gain.value=0;r.connect(f).connect(this.rain).connect(this.out);r.start();setInterval(()=>this.pump(),90)}this.ctx.resume()},
 toggle(){this.start();this.on=!this.on;if(this.ctx)this.out.gain.setTargetAtTime(this.on?.55:0,this.ctx.currentTime,.03)},
 tone(type,f,dur,vol=.1,to=f,at=0,dest=this.out){if(!this.ctx)return;const t=(at||this.ctx.currentTime),o=this.ctx.createOscillator(),v=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to!==f)o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+dur);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(v).connect(dest);o.start(t);o.stop(t+dur+.02)},
 hiss(dur,vol,freq=1200,q=.7,type='bandpass',at=0,dest=this.out){if(!this.ctx)return;const t=at||this.ctx.currentTime,s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),v=this.ctx.createGain();s.buffer=this.noise;f.type=type;f.frequency.value=freq;f.Q.value=q;v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f).connect(v).connect(dest);s.start(t,Math.random()*.5);s.stop(t+dur+.02)},
 play(name){if(this.song!==name){this.song=name;this.i=0;if(this.ctx)this.next=Math.max(this.next,this.ctx.currentTime+.05)}},
 pump(){const c=this.ctx,s=SONGS[this.song];if(!c||!s||c.state!=='running'||document.hidden)return;if(this.next<c.currentTime)this.next=c.currentTime+.05
  while(this.next<c.currentTime+.24){this.beat(s,this.i++,this.next);this.next+=60/s.bpm/4}},
 beat(s,i,t){const bar=Math.floor(i/16)%s.chords.length,k=i%16,ch=s.chords[bar],hz=n=>440*2**((n-69)/12),parts=s.parts?s.parts():9
  if(k%8===0||(s.drive&&k%4===2))this.tone('triangle',hz(ch[0]-12),.3,.3,hz(ch[0]-12),t,this.mus)
  if(parts>1&&k%2===0)this.tone('square',hz(ch[(k/2)%ch.length]+12),.13,.035,hz(ch[(k/2)%ch.length]+12),t,this.mus)
  const m=s.tune[Math.floor(i/16)%s.tune.length][k];if(m&&parts>0)this.tone(s.lead||'square',hz(m),.32,.075,hz(m),t,this.mus)
  if(parts>2&&k%4===0)this.hiss(.05,k%8===4?.12:.05,k%8===4?1700:7000,.8,'bandpass',t,this.mus);if(s.drive&&k%8===0)this.tone('sine',120,.14,.4,42,t,this.mus)}}
const _=0,SONGS={
 day:{bpm:104,parts:()=>3,chords:[[65,69,72],[60,64,67],[62,65,69],[58,62,65]],tune:[[69,_,72,_,74,_,_,72,77,_,_,_,76,_,72,_],[67,_,_,_,_,_,69,_,72,_,_,_,_,_,_,_],[69,_,72,_,74,_,_,72,69,_,_,_,65,_,67,_],[65,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_]]},
 storm:{bpm:84,lead:'triangle',parts:()=>1+save.lights.length,chords:[[50,57,62,65],[46,53,58,62],[53,57,60,65],[48,55,60,64]],tune:[[69,_,_,72,74,_,_,_,72,_,_,_,69,_,_,_],[65,_,_,_,67,_,_,_,69,_,_,_,_,_,_,_],[72,_,_,74,77,_,_,_,76,_,_,_,72,_,_,_],[67,_,_,_,_,_,_,_,64,_,_,_,_,_,_,_]]},
 trial:{bpm:138,drive:true,chords:[[50,57,62,65],[50,57,62,65],[46,53,58,62],[48,55,60,64]],tune:[[74,_,_,74,_,_,72,_,74,_,77,_,74,_,72,_],[69,_,_,69,_,_,72,_,69,_,_,_,_,_,_,_],[74,_,_,74,_,_,72,_,70,_,72,_,74,_,77,_],[79,_,_,76,_,_,72,_,_,_,_,_,_,_,_,_]]},
 boat:{bpm:96,drive:true,chords:[[46,53,58,62],[48,55,60,64],[50,57,62,65],[53,57,60,65]],tune:[[70,_,_,_,74,_,_,_,77,_,_,_,74,_,_,_],[72,_,_,_,76,_,_,_,79,_,_,_,_,_,_,_],[77,_,_,_,74,_,_,_,69,_,_,_,74,_,_,_],[72,_,_,_,69,_,_,_,72,_,_,_,_,_,_,_]]},
 night:{bpm:76,lead:'triangle',parts:()=>2,chords:[[53,60,64,69],[50,57,62,65],[46,53,58,62],[48,55,60,64]],tune:[[72,_,_,_,_,_,69,_,_,_,_,_,64,_,_,_],[65,_,_,_,_,_,_,_,69,_,_,_,_,_,_,_],[70,_,_,_,_,_,74,_,_,_,_,_,69,_,_,_],[67,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_]]},
 cave:{bpm:58,lead:'triangle',parts:()=>1,chords:[[45,52,57,60],[41,48,53,57],[43,50,55,59],[45,52,57,60]],tune:[[_,_,_,_,81,_,_,_,_,_,_,_,_,_,76,_],[_,_,_,_,_,_,_,_,72,_,_,_,_,_,_,_],[_,_,_,_,74,_,_,_,_,_,71,_,_,_,_,_],[69,_,_,_,_,_,_,_,_,_,_,_,_,_,_,_]]},
 hush:{bpm:60,parts:()=>1,chords:[[50,57]],tune:[Array(16).fill(0)]}}
const sfx={swing:()=>Snd.hiss(.13,.22,2400,.9),hit:()=>{Snd.tone('square',220,.12,.14,90);Snd.hiss(.08,.3,900)},pop:()=>{Snd.tone('square',300,.22,.12,900);Snd.tone('triangle',600,.3,.12,1500)},hurt:()=>{Snd.tone('sawtooth',260,.3,.16,70);Snd.hiss(.2,.25,500)},coin:()=>{Snd.tone('square',988,.07,.07);Snd.ctx&&Snd.tone('square',1319,.22,.07,1319,Snd.ctx.currentTime+.07)},lamp:()=>{for(const [i,f] of [523,659,784].entries())Snd.ctx&&Snd.tone('triangle',f,.4,.14,f,Snd.ctx.currentTime+i*.06)},dash:()=>Snd.hiss(.18,.25,800,.6),ok:()=>Snd.tone('square',660,.09,.07,880),no:()=>Snd.tone('square',200,.2,.1,120),text:()=>Snd.tone('square',430+Math.random()*90,.03,.022),thunder:()=>{Snd.hiss(2.2,1.1,160,.4,'lowpass');Snd.hiss(.25,.6,2600,.3,'highpass')},spark:()=>{for(let i=0;i<6;i++)Snd.ctx&&Snd.tone('triangle',[523,659,784,1047,1319,1568][i],.6,.12,undefined,Snd.ctx.currentTime+i*.09)},bat:()=>{Snd.hiss(.05,.6,1500,1.5);Snd.tone('triangle',190,.1,.4,120)},bell:()=>{for(const f of [660,1320,1983])Snd.tone('sine',f,1.6,.1)},step:()=>Snd.hiss(.03,.035,1500),splash:()=>Snd.hiss(.4,.25,700,.5)}
function beep(hz){Snd.tone('square',hz,.18,.06)}
