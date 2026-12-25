/* ---------- sound effects ----------
   Everything is made here from noise, strings and struck metal, a few takes of each so that nothing repeats exactly.
   Nothing is downloaded. Dsp is the workbench, `fxMade` is the list of sounds. */
const Dsp=(()=>{const SR=32000,R=(()=>{/* its own dice, so sound never changes what the game rolls */let s=Date.now()>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}})(),len=s=>Math.max(1,Math.round(s*SR)),buf=s=>new Float32Array(len(s))
 const noise=s=>{const b=buf(s);for(let i=0;i<b.length;i++)b[i]=R()*2-1;return b}
 /* a filter whose pitch may move: f is a number or a function of time */
 const filt=(b,kind,f,q=.7)=>{let a=0,c=0,a1=0,a2=0,a3=0;const k=1/q,out=new Float32Array(b.length),fn=typeof f==='function';for(let i=0;i<b.length;i++){if(i===0||fn&&i%16===0){const w=Math.tan(Math.PI*Math.min(SR*.45,Math.max(20,fn?f(i/SR):f))/SR);a1=1/(1+w*(w+k));a2=w*a1;a3=w*a2}const z=b[i]-c,u=a1*a+a2*z,v=c+a2*a+a3*z;a=2*u-a;c=2*v-c;out[i]=kind==='lp'?v:kind==='bp'?u*k:b[i]-k*u-v}return out}
 const shape=(b,e)=>{for(let i=0;i<b.length;i++)b[i]*=e(i/SR);return b}
 /* a slow curve, worked out 100 times a second and joined with straight lines */
 const slow=(s,e)=>{const n=Math.ceil(s*100)+2,l=Float32Array.from({length:n},(_,i)=>e(i/100));return t=>{const x=Math.min(t*100,n-2),i=x|0;return l[i]+(l[i+1]-l[i])*(x-i)}}
 const knock=(a,d)=>t=>t<a?t/a:Math.exp(-(t-a)/d),hump=(p,w)=>t=>Math.exp(-(((t-p)/w)**2))
 const mix=(out,b,at=0,v=1)=>{const o=Math.round(at*SR),n=Math.min(b.length,out.length-o);for(let i=Math.max(0,-o);i<n;i++)out[o+i]+=b[i]*v;return out}
 /* something struck: partials are [ratio, loudness, seconds it rings] */
 const struck=(s,f,parts)=>{const b=buf(s),n=b.length;for(const [r,v,d] of parts){const w=TAU*f*r/SR;if(w>2.9)continue;const k=Math.exp(-1/(d*SR)),c=2*k*Math.cos(w),q=k*k,end=Math.min(n,Math.ceil(d*SR*Math.log(Math.max(2,v/2e-4))));let y=v*k*Math.sin(w),z=0;for(let i=0;i<end;i++){b[i]+=i<24?y*i/24:y;const x=c*y-q*z;z=y;y=x}}return b}
 /* a sine that glides from f0 to f1 */
 const glide=(s,f0,f1,k=s/3)=>{const b=buf(s),m=Math.exp(-1/(SR*k));let p=0,d=f0-f1;for(let i=0;i<b.length;i++){p+=TAU*(f1+d)/SR;d*=m;b[i]=Math.sin(p)}return b}
 /* a buzzing source for voices, reeds and bows */
 const saw=(s,f)=>{const b=buf(s),fn=typeof f==='function';let p=R();for(let i=0;i<b.length;i++){const d=(fn?f(i/SR):f)/SR;p+=d;if(p>=1)p-=1;let v=2*p-1;if(p<d){const u=p/d;v-=u+u-u*u-1}else if(p>1-d){const u=(p-1)/d;v-=u*u+u+u+1}b[i]=v}return b}
 /* a plucked string */
 const pluck=(s,f,{soft=.5,keep=.996,pick=.18,dark=5200}={})=>{const n=SR/f-soft,N=Math.floor(n-.3),fr=n-N,C=(1-fr)/(1+fr),line=filt(noise(N/SR+.0005),'lp',dark).subarray(0,N),out=buf(s),off=Math.max(1,Math.floor(N*pick)),ex=line.slice();let m=0;for(let i=0;i<N;i++){line[i]=ex[i]-ex[(i+N-off)%N]*.8;m+=line[i]/N}for(let i=0;i<N;i++)line[i]-=m;let x1=0,y1=0,z1=0,j=0;for(let i=0;i<out.length;i++){const x=line[j],y=keep*((1-soft)*x+soft*x1);x1=x;const z=C*y+y1-C*z1;y1=y;z1=z;line[j]=z;out[i]=x;if(++j>=N)j=0}return out}
 const vowels={a:[800,1250],e:[520,1900],i:[330,2300],o:[470,880],u:[350,760]}
 const voice=(s,f,v,v2=v)=>{const src=saw(s,f),A=vowels[v],B=vowels[v2],at=i=>t=>lerp(A[i],B[i],Math.min(1,t/s)),o=filt(src,'bp',at(0),5);mix(o,filt(src,'bp',at(1),8),0,.7);return mix(o,filt(src,'lp',500),0,.25)}
 const push=(b,k)=>{for(let i=0;i<b.length;i++)b[i]=Math.tanh(b[i]*k);return b}
 /* the same loudness for every sound, judged on its loudest twentieth of a second, silence cut off, and a clean end */
 const level=(ch,to=.2,endless=false)=>{const l=[].concat(Array.isArray(ch)?ch:[ch]),w=1600;let peak=1e-6,loud=1e-6;for(const b of l){for(let i=0;i<b.length;i++){const a=Math.abs(b[i]);if(a>peak)peak=a}for(let j=0;j<b.length;j+=w){let q=0;for(let i=j;i<Math.min(b.length,j+w);i++)q+=b[i]*b[i];loud=Math.max(loud,Math.sqrt(q/w))}}const k=Math.min(.95/peak,to/loud);let n=0;for(const b of l){let i=b.length;while(i>400&&Math.abs(b[i-1])<peak*.0012)i--;n=Math.max(n,i)}if(endless)n=l[0].length;const e=endless?0:Math.min(400,n>>2);return l.map(b=>{b=b.slice(0,n);for(let i=0;i<n;i++)b[i]*=k*(i>n-e?(n-i)/e:1);return b})}
 const both=fn=>[fn(0),fn(1)]
 return{slow,SR,R,len,buf,noise,filt,shape,knock,hump,mix,struck,glide,saw,pluck,voice,push,level,both}})()

/* name: [takes, loudness, echo, how to make take v]. Two channels when it returns a pair */
const fxMade=(()=>{const {slow,R,buf,noise,filt,shape,knock,hump,mix,struck,glide,saw,pluck,voice,push,both}=Dsp
 const puff=(s,kind,f,q,e)=>shape(filt(noise(s),kind,f,q),e),tap=(f,d=.02)=>struck(d*7,f,[[1,1,d],[2.76,.45,d*.5],[5.4,.2,d*.3]])
 const chime=(s,f,v=1)=>struck(s,f,[[1,.6*v,s*.3],[2,.25*v,s*.2],[3.01,.16*v,s*.12],[4.2,.08*v,s*.06]])
 const midi=n=>440*2**((n-69)/12),crumbs=(s,n,lo,hi,dec)=>{const b=buf(s);for(let i=0;i<n;i++){const t=R()**1.6*s*.85;mix(b,puff(.03,'bp',lo+R()*(hi-lo),3,knock(.0006,.004+R()*.007)),t,(1-t/s)**(dec||1)*(.4+R()*.6))}return b}
 const thud=(f0,f1,d,s=d*5)=>shape(glide(s,f0,f1,d*.45),knock(.002,d)),wood=(f,v=1)=>struck(.22,f,[[1,.8*v,.045],[2.45,.4*v,.026],[4.1,.18*v,.014]])
 /* thunder: a tearing crack, a boom you feel, then rolls that wander from side to side */
 const roll=(s,near)=>{const bumps=Array.from({length:near?9:7},(_,i)=>[(near?.3:.5)+i*s*.09+R()*.3,.16+R()*.4,(near?1:.8)*(.88**i)*(.5+R()*.6)]);return both(c=>{const swell=slow(s,t=>{let a=0;for(const [p,w,v] of bumps)a+=v*Math.exp(-(((t-p-c*.05)/(t<p?w*.45:w*1.5))**2));return a*Math.min(1,Math.max(0,s-t)/1.2)}),low=filt(filt(noise(s),'lp',t=>(near?210:150)*Math.exp(-t/4)+48,.8),'lp',t=>(near?260:170)*Math.exp(-t/4)+60),o=shape(low,t=>swell(t)*9);mix(o,shape(filt(noise(s),'bp',t=>420*Math.exp(-t/2.4)+130,.7),t=>swell(t)*(near?.8:.35)));return push(o,1.5)})}
 const L={
  /* moving and fighting */
  swing:[4,.5,.05,v=>{const p=.085+v*.006,b=puff(.32,'bp',t=>480+(2300+v*180)*hump(p,.07)(t),1.4,hump(p,.05));mix(b,puff(.32,'lp',520,.7,hump(p+.02,.06)),0,.8);return mix(b,struck(.25,2300+v*140,[[1,.05,.05],[1.52,.045,.04],[2.47,.03,.03]]),.05)}],
  dash:[3,.75,.08,v=>{const p=.075,sub=thud(135,42,.055,.3),fl=shape(filt(noise(.46),'lp',380),t=>Math.abs(Math.sin(t*78))*hump(.2,.09)(t));return both(c=>{const b=puff(.46,'bp',t=>330+(1750+v*160)*hump(p+c*.012,.075)(t)+260*t,1,t=>t<p?hump(p,.03)(t):Math.exp(-(t-p)/.095));mix(b,puff(.46,'hp',4200,.7,hump(p,.045)),0,.28);mix(b,fl,c*.01,.5);return mix(b,sub,.012,.55)})}],
  hit:[4,.8,.04,v=>{const b=thud(230-v*12,58,.06,.3);mix(b,puff(.12,'bp',1900+v*220,1,knock(.0008,.016)),0,1.1);mix(b,puff(.2,'bp',620,1.2,knock(.002,.045)),.004,.9);return push(b,1.5)}],
  clang:[3,.6,.3,v=>{const b=struck(1.1,310+v*18,[[1,.4,.3],[2.32,.35,.36],[3.86,.3,.2],[5.12,.25,.14],[7.7,.15,.07]]);mix(b,puff(.1,'hp',2600,.7,knock(.0006,.012)),0,.8);return mix(b,thud(170,70,.05),0,.5)}],
  bat:[3,.75,.12,v=>{const b=wood(940+v*70);mix(b,puff(.05,'bp',2600,1.2,knock(.0004,.006)),0,1.3);mix(b,struck(.5,1870+v*60,[[1,.12,.12],[1.48,.08,.09]]),.004);return mix(b,thud(240,110,.03),0,.6)}],
  pop:[4,.6,.14,v=>{const b=puff(.6,'lp',t=>3400*Math.exp(-t/.08)+240,.8,knock(.004,.1));for(let i=0;i<6;i++)mix(b,shape(glide(.07,360+i*90+v*40,820+i*190,.03),hump(.03,.018)),.03+i*.034,.22);return mix(b,chime(.5,[2093,2349,2637,1976][v],.5),.13)}],
  hurt:[3,.8,.05,v=>{const b=thud(175,46,.075,.42);mix(b,puff(.16,'lp',1100,.8,knock(.001,.035)),0,.9);return mix(b,shape(voice(.3,t=>(185+v*12)*Math.exp(-t*2.1),'o','u'),hump(.07,.075)),.015,.75)}],
  spit:[3,.4,.1,v=>{const b=shape(glide(.3,700+v*60,210,.07),hump(.05,.05));return mix(b,puff(.3,'bp',t=>1500-3600*t,2.4,hump(.06,.05)),0,.8)}],
  growl:[3,.75,.2,v=>shape(push(filt(saw(.95,t=>(58+v*5)*(1+.09*Math.sin(t*71)+.35*Math.min(1,t*1.6))),'lp',t=>260+900*hump(.45,.25)(t),1.6),2.4),hump(.42,.27))],
  charge:[2,.8,.12,v=>both(c=>{const b=puff(.8,'bp',t=>180+900*t,1,t=>Math.min(1,t/.35)*Math.exp(-Math.max(0,t-.4)/.12));for(let i=0;i<6;i++)mix(b,thud(110,48,.035),.02+i*(.13-i*.009)+c*.004,.5+i*.09);return b})],
  slam:[3,.95,.25,v=>both(c=>{const b=thud(118-v*6,30,.17,1.2);mix(b,puff(.5,'lp',900,.7,knock(.001,.06)),0,.9);mix(b,crumbs(1.1,26,500,2600),.05,.5);return push(b,1.7)})],
  boom:[2,.95,.35,()=>both(c=>{const b=thud(90,27,.32,1.9);mix(b,puff(1.6,'lp',t=>1500*Math.exp(-t/.13)+90,.8,knock(.003,.34)),0,1.2);return push(b,1.8)})],
  warden:[1,.95,.55,()=>both(c=>{const b=struck(3.4,71+c*.35,[[1,.8,1.3],[1.51,.5,1.1],[2.29,.45,.9],[3.13,.3,.6],[4.4,.2,.35]]);mix(b,thud(80,28,.3,1.6),0,.9);return mix(b,shape(voice(1.9,t=>54+7*Math.sin(t*2.2),'o','a'),hump(1,.5)),.35,.5)})],
  tomb:[1,.9,.5,()=>both(c=>{const b=buf(3.2);mix(b,filt(crumbs(2.2,90,180,1300,.5),'lp',1500),.1,.8);mix(b,puff(3,'lp',130,.9,hump(.9,.6)),0,2);for(const [i,n] of [50,57,62,66,69].entries())mix(b,chime(2.2,midi(n)*(1+c*.0012),.6),.9+i*.09,.5);return b})],
  /* light and magic */
  lamp:[3,.7,.35,v=>{const b=buf(1.9);for(let i=0;i<3;i++)mix(b,puff(.03,'hp',3200,.7,knock(.0005,.004)),i*.035,.5+i*.2);mix(b,puff(.8,'lp',t=>300+1500*hump(.17,.08)(t),.8,t=>t<.14?t/.14:Math.exp(-(t-.14)/.15)),.05,.9);mix(b,shape(glide(.5,130,72,.1),hump(.13,.08)),.05,.5);for(const [i,n] of [65,69,72,77].entries())mix(b,shape(struck(1.6,midi(n+v*0),[[1,.16,.55],[2,.05,.3],[3,.02,.14]]),t=>Math.min(1,t/.05)),.14+i*.05,1);return b}],
  spark:[2,.62,.5,v=>both(c=>{const b=buf(2.4);for(const [i,n] of (v?[74,77,79,81,84,86,89,91]:[72,74,77,79,81,84,86,89]).entries())mix(b,pluck(1.6,midi(n),{soft:.3,keep:.995,dark:7000}),i*.052+c*.004,.5+(i%2===c?.3:0));mix(b,puff(2,'bp',7600,1.6,hump(.5,.3)),0,.1);return b})],
  solve:[1,.7,.45,()=>both(c=>{const b=buf(2.6);for(const [i,n] of [67,72,74,79].entries()){mix(b,struck(1.7,midi(n),[[1,.5,.5],[4,.16,.12],[9.2,.05,.03]]),i*.13);mix(b,chime(1.8,midi(n+12)*(1+c*.001),.35),i*.13+.01)}for(const n of [60,64,67,74])mix(b,shape(struck(1.6,midi(n),[[1,.14,.7],[2,.05,.4]]),t=>Math.min(1,t/.08)),.52);return b})],
  win:[1,.85,.4,()=>both(c=>{const b=buf(3),horn=(n,at,s,v)=>mix(b,shape(filt(mix(saw(s,midi(n)*(1.002-c*.004)),saw(s,midi(n)*(.997+c*.003))),'lp',t=>600+2300*Math.min(1,t/.09)*Math.exp(-t/.9),.9),t=>Math.min(1,t/.03)*Math.min(1,(s-t)/.12)),at,v);for(const [n,at,s] of [[65,0,.16],[69,.14,.16],[72,.28,.16],[77,.42,1.5]])horn(n,at,s,.3);for(const n of [60,65,69,72])horn(n,.42,1.5,.13);for(const [i,n] of [77,81,84,89].entries())mix(b,chime(1.8,midi(n),.5),.44+i*.06,.45);mix(b,thud(105,50,.1),.42,.8);return b})],
  beacon:[1,.95,.5,()=>both(c=>{const b=buf(4.2);mix(b,puff(2.2,'lp',t=>200+3400*hump(.42,.2)(t),.8,t=>t<.4?(t/.4)**2:Math.exp(-(t-.4)/.4)),0,1);mix(b,thud(82,34,.28,1.4),.36,.9);for(const [i,n] of [41,53,60,65,69,72,77,84].entries())mix(b,shape(struck(3.4,midi(n)*(1+(c-.5)*.0016*(i%3)),[[1,.3,1.3],[2,.13,.8],[3,.06,.4]]),t=>Math.min(1,t/.12)),.4+i*.045,.6);return b})],
  stone:[1,.8,.55,()=>both(c=>{const b=buf(3.6);mix(b,shape(struck(3.4,midi(38)*(1+c*.002),[[1,.7,1.2],[2.01,.4,.9],[3.02,.2,.6]]),t=>Math.min(1,t/.2)),0,1);for(const [i,n] of [62,69,74,78,81,86].entries())mix(b,struck(2.4,midi(n)*(1+(c-.5)*.002),[[1,.3,.8],[2.76,.12,.3],[5.4,.05,.12]]),.16+i*.1,.8);return b})],
  warp:[1,.8,.45,()=>both(c=>{const b=puff(1.9,'bp',t=>300+5200*(t/1.1)**2*(t<1.1?1:Math.exp(-(t-1.1)/.1)),2.2,t=>t<1.1?(t/1.1)**1.6:Math.exp(-(t-1.1)/.16));mix(b,shape(glide(1.2,90,880,-.55),t=>(t/1.2)**2*.3*Math.max(0,1-(t-1.1)*10)),0,1);for(const [i,n] of [74,81,86,93].entries())mix(b,chime(.8,midi(n),.4),1.05+i*.035+c*.006,.6);return b})],
  wonder:[1,.7,.6,()=>both(c=>{const b=buf(4.4);for(const [i,n] of [53,60,64,67,71,74,79].entries())mix(b,shape(struck(4,midi(n)*(1+(c-.5)*.0018),[[1,.26,1.5],[2,.09,.9],[3,.03,.4]]),t=>Math.min(1,t/.35)),i*.16,.8);for(let i=0;i<7;i++)mix(b,chime(1.2,midi([83,86,88,91,95][Math.floor(R()*5)]),.14),1.2+R()*2,1);return b})],
  star:[2,.5,.6,v=>both(c=>{const b=buf(2.6);for(const [i,n] of [86,90,93,97].entries())mix(b,struck(1.9,midi(n+v*2)*(1+(c-.5)*.0014),[[1,.4,.6],[4,.12,.2],[6.3,.05,.08]]),i*.09+c*.008,.8);return b})],
  crystal:[1,.6,.55,()=>struck(2.2,523.25,[[1,.5,.8],[2.76,.18,.35],[5.4,.09,.16],[8.9,.04,.07]])],
  flip:[2,.45,.35,v=>struck(1,659*(v?1.122:1),[[1,.5,.28],[2.01,.2,.2],[3.9,.1,.08]])],
  bell:[2,.7,.55,v=>both(c=>{const f=392*(1+(c-.5)*.0012),b=struck(4.6,f,[[.5+v*.0006,.35-v*.1,1.7],[1,.6,1.5-v*.2],[1.19+v*.0009,.4+v*.12,1.1],[1.5,.25+v*.14,.8],[2,.35,.8],[2.51,.2,.5],[2.99,.16,.4],[4.1,.12,.22],[5.4,.08,.12]]);return mix(b,puff(.06,'bp',3000,1,knock(.0005,.008)),0,.7)})],
  /* things picked up and given */
  coin:[3,.42,.2,v=>{const ring=(s,f)=>struck(s,f,[[1,.5,s*.2],[2.01,.35,s*.26],[3.03,.2,s*.13],[5.2,.14,s*.06]]),b=buf(.95);mix(b,ring(.3,1568+v*9),0,.9);return mix(b,ring(.85,2093+v*12),.062,1)}],
  heart:[2,.55,.2,v=>{const b=buf(.9);for(const [i,n] of [72,79].entries())mix(b,shape(struck(.7,midi(n+v*2),[[1,.6,.2],[2,.12,.1]]),t=>Math.min(1,t/.012)),i*.1);return mix(b,thud(95,60,.05),0,.5)}],
  key:[2,.55,.3,v=>{const b=buf(1.5);for(let i=0;i<8;i++)mix(b,struck(.4,2900+R()*2500,[[1,.4,.05+R()*.05],[1.41,.3,.04],[2.3,.2,.03]]),i*.05+R()*.025,.35+R()*.4);mix(b,struck(1,1175*(1+v*.003),[[1,.5,.3],[2.76,.2,.12],[5.4,.1,.05]]),.46,.9);return b}],
  chest:[1,.75,.3,()=>{const b=buf(2.1);mix(b,shape(filt(saw(.5,t=>46+60*t+9*Math.sin(t*40)),'bp',t=>620+900*t,5),hump(.27,.13)),0,.9);mix(b,thud(150,62,.05),.52,.8);mix(b,wood(270),.52,.6);for(let i=0;i<9;i++)mix(b,struck(.5,1500+R()*1700,[[1,.3,.09],[2.03,.2,.07],[3.1,.1,.04]]),.6+i*.05+R()*.03,.6);for(const [i,n] of [77,81,84].entries())mix(b,chime(1,midi(n),.5),.75+i*.08,.6);return b}],
  buy:[2,.5,.08,v=>{const b=buf(.7);for(let i=0;i<4;i++)mix(b,struck(.2,2100-i*160+R()*200,[[1,.35,.03],[2.04,.25,.026],[3.2,.12,.015]]),i*.045+R()*.012,.9);return mix(b,shape(crumbs(.32,30,1700,5200,.6),hump(.14,.1)),.24,.7)}],
  sack:[3,.55,.06,v=>{const b=thud(150-v*9,64,.05);mix(b,puff(.24,'lp',900,.7,knock(.004,.04)),0,.9);return mix(b,crumbs(.25,14,1200,3800),.02,.35)}],
  /* work */
  chop:[4,.8,.12,v=>{const b=wood(215+v*17,1.1);mix(b,puff(.09,'bp',1500+v*120,.9,knock(.0006,.013)),0,1.4);mix(b,thud(150,70,.035),0,.7);return mix(b,crumbs(.35,9,1500,4200),.03,.4)}],
  mine:[4,.65,.25,v=>{const b=struck(.6,[1480,1620,1390,1710][v],[[1,.4,.09],[1.71,.3,.07],[2.93,.22,.04],[4.6,.12,.02]]);mix(b,puff(.07,'hp',2400,.8,knock(.0005,.009)),0,1);mix(b,thud(190,85,.03),0,.55);return mix(b,crumbs(.5,15,900,3600),.04,.45)}],
  pick:[4,.42,.05,v=>{const b=crumbs(.2,16,2200,6200,.4);mix(b,shape(glide(.09,430+v*50,760+v*70,.03),hump(.03,.018)),.03,.55);return b}],
  crash:[2,.9,.25,v=>both(c=>{const b=buf(1.9);for(let i=0;i<9;i++)mix(b,puff(.05,'bp',900+R()*1200,3,knock(.0006,.008)),i*.045*(1+R()*.3),.3+i*.06);mix(b,puff(1,'bp',t=>900-500*t,.7,hump(.42,.16)),0,.55);mix(b,thud(98,36,.16,1),.56,1.2);mix(b,crumbs(1.2,60,900,5000),.55,.55);return b})],
  build:[4,.7,.12,v=>{const b=wood(330+v*28);mix(b,puff(.05,'bp',2300,1,knock(.0005,.007)),0,1);mix(b,thud(170,90,.03),0,.6);return mix(b,wood(300+v*20,.5),.12,.55)}],
  made:[1,.7,.3,()=>{const b=buf(1.8);for(const at of [0,.13])mix(b,struck(.35,1180,[[1,.4,.07],[1.9,.3,.05],[3.4,.2,.03]]),at,.7);for(const [i,n] of [69,74,78,81].entries())mix(b,chime(1.3,midi(n),.7),.28+i*.065,.8);return b}],
  till:[2,.6,.03,v=>{const b=shape(crumbs(.4,60,500,2400,.3),hump(.13,.09));return mix(b,puff(.4,'lp',420,.8,hump(.14,.07)),0,1.1)}],
  sow:[2,.45,.03,()=>{const b=buf(.55);for(let i=0;i<6;i++)mix(b,struck(.05,900+R()*700,[[1,.5,.008],[2.3,.2,.005]]),i*.06+R()*.02,.8);return mix(b,puff(.3,'lp',700,.7,hump(.1,.06)),.2,.35)}],
  water:[2,.5,.06,()=>{const b=puff(1,'bp',2600,.6,t=>.3*Math.min(1,t/.08)*Math.min(1,(1-t)/.4));for(let i=0;i<26;i++){const f=700+R()*1500;mix(b,shape(glide(.05,f,f*1.6,.02),hump(.014,.009)),R()*.85,.12+R()*.22)}return b}],
  harvest:[2,.6,.1,v=>{const b=puff(.5,'bp',t=>800+2600*t,1.3,hump(.09,.05));mix(b,thud(260,140,.03),.12,.6);for(const [i,n] of [72,76,79].entries())mix(b,struck(.5,midi(n+v),[[1,.45,.12],[4,.1,.03]]),.15+i*.055,.7);return b}],
  eat:[2,.55,.03,()=>{const b=buf(.75);for(let i=0;i<3;i++)mix(b,crumbs(.13,18,700+i*120,3000,.5),i*.19,1-i*.18);return mix(b,shape(glide(.12,240,120,.05),hump(.04,.03)),.6,.5)}],
  cook:[1,.55,.1,()=>{const b=puff(1.5,'hp',2800,.7,t=>.35*Math.min(1,t/.02)*Math.exp(-t/.6));mix(b,crumbs(1.4,50,1800,6000),0,.4);for(let i=0;i<9;i++)mix(b,shape(glide(.08,170+R()*120,330,.03),hump(.03,.018)),.15+R()*1.1,.45);return b}],
  /* doors, pages and small touches */
  ok:[3,.34,.05,v=>{const b=struck(.12,740+v*26,[[1,.7,.016],[2.4,.35,.01],[5.1,.12,.005]]);return mix(b,puff(.02,'bp',4200,1,knock(.0003,.002)),0,.6)}],
  no:[2,.5,.04,v=>{const b=buf(.36);for(const [i,f] of [196-v*9,156-v*7].entries()){mix(b,struck(.2,f,[[1,.8,.045],[2.1,.25,.02]]),i*.11);mix(b,puff(.05,'lp',420,.8,knock(.001,.012)),i*.11,.9)}return b}],
  page:[3,.27,.04,v=>both(c=>{const b=puff(.42,'bp',t=>1500+(3600+v*300)*hump(.17,.09)(t),.8,t=>hump(.15,.07)(t)*(.75+.25*Math.sin(t*190)));mix(b,crumbs(.4,24,2600,7000,.3),c*.008,.3);return mix(b,thud(170,110,.012),.3,.22)})],
  door:[2,.65,.15,v=>{const b=shape(filt(saw(.42,t=>(38+v*5)*(1+t*1.7)+6*Math.sin(t*52)),'bp',t=>700+1200*t,6),hump(.2,.11));mix(b,thud(128,56,.06),.4,1);return mix(b,wood(215,.8),.4,.8)}],
  unlock:[1,.65,.25,()=>{const b=buf(1.1);for(const [t,f] of [[0,1500],[.09,1240],[.25,820]]){mix(b,struck(.2,f,[[1,.5,.03],[2.6,.3,.018]]),t,.9);mix(b,puff(.03,'bp',2600,1,knock(.0005,.005)),t,.8)}mix(b,thud(120,50,.08),.3,1);return mix(b,wood(170),.3,.9)}],
  text:[5,.2,0,v=>shape(voice(.085,t=>205-160*t,'aeiou'[v]),hump(.032,.021))],
  meow:[2,.55,.1,v=>shape(voice(.62,t=>(520+v*60)*(1+.38*hump(.2,.12)(t)-.25*t),'i','a'),t=>hump(.24,.15)(t)*(1+.12*Math.sin(t*160)))],
  rest:[1,.6,.45,()=>both(c=>{const b=buf(3.2);for(const [i,n] of [81,77,72,69,65].entries())mix(b,shape(struck(2,midi(n)*(1+(c-.5)*.001),[[1,.45,.6],[2,.1,.3],[4,.05,.1]]),t=>Math.min(1,t/.02)),i*.21,.8);return b})],
  quest:[1,.7,.35,()=>both(c=>{const b=buf(1.9);for(const [n,t] of [[72,0],[77,.1],[81,.2],[84,.36]]){mix(b,pluck(1.4,midi(n),{soft:.35,keep:.994}),t+c*.004,.9);mix(b,chime(1.2,midi(n+12),.3),t,.7)}return b})],
  reward:[1,.8,.4,()=>both(c=>{const b=buf(2.9);for(const [n,t] of [[65,0],[69,.09],[72,.18],[77,.27],[76,.45],[77,.6],[81,.75]])mix(b,struck(1.6,midi(n)*(1+(c-.5)*.001),[[1,.5,.4],[4,.14,.1],[9.2,.05,.03]]),t,.8);for(const n of [53,60,65,69])mix(b,pluck(1.9,midi(n),{soft:.45,keep:.996,dark:3600}),.75+c*.006,.55);return b})],
  perfect:[1,.55,.25,()=>{const b=buf(1);mix(b,chime(.8,1760,.8),0);return mix(b,chime(.9,2637,.7),.07)}],
  cheer:[1,.75,.2,()=>both(c=>{const b=buf(2.6);for(let i=0;i<150;i++){const t=R()*2.2,f=900+R()*900;mix(b,puff(.05,'bp',f,1.5,knock(.0008,.009)),t,.55*Math.sin(Math.PI*Math.min(1,(t+.25)/2.45))*(.4+R()*.7))}for(let i=0;i<7;i++){const f=170+R()*190;mix(b,shape(voice(1.6,t=>f*(1+.22*hump(.5,.3)(t)),'e','a'),hump(.65,.35)),R()*.35,.2)}return b})],
  stumps:[1,.8,.12,()=>{const b=wood(620,1.2);mix(b,puff(.06,'bp',2300,1,knock(.0005,.008)),0,1.2);for(let i=0;i<6;i++)mix(b,wood(700+R()*700,.6),.07+i*.055+R()*.03,.9-i*.11);return b}],
  whiz:[2,.45,.06,v=>puff(.5,'bp',t=>700+2600*hump(.3,.14)(t),3,hump(.29,.1))],
  block:[3,.75,.12,v=>{const b=thud(140-v*8,52,.07);mix(b,struck(.3,410+v*35,[[1,.4,.045],[2.2,.25,.03],[3.7,.15,.015]]),0,1);return mix(b,crumbs(.3,12,700,2400),.02,.4)}],
  tumble:[1,.85,.2,()=>{const b=buf(1.5);for(let i=0;i<9;i++){const t=i*.085+R()*.05;mix(b,thud(150-i*6,55,.045),t,.9-i*.07);mix(b,struck(.2,330+R()*300,[[1,.3,.035],[2.3,.2,.02]]),t,.8)}return mix(b,crumbs(1.3,50,600,3000),.1,.45)}],
  drop:[2,.45,.05,v=>{const b=puff(.4,'bp',t=>2300*Math.exp(-t/.16)+350,1.5,hump(.09,.07));return mix(b,wood(520+v*50,.6),0,.7)}],
  bump:[2,.95,.12,v=>{const b=thud(130-v*14,44-v*4,.09,.6);mix(b,wood(180+v*22,1.2),0,1);mix(b,wood(260-v*30,.8),.05+v*.02,.8);return mix(b,crumbs(.5,20,700,2600),.02,.6)}],
  /* water and fishing */
  splash:[3,.65,.12,v=>both(c=>{const b=puff(1.1,'bp',t=>900+2400*Math.exp(-t/.09),.6,t=>t<.012?t/.012:Math.exp(-(t-.012)/.13));for(let i=0;i<16;i++){const f=380+R()*1000;mix(b,shape(glide(.07,f,f*1.9,.025),hump(.02,.012)),.05+R()**1.4*.85,.2+R()*.25)}return mix(b,thud(150,70,.04),0,.5)})],
  plop:[4,.5,.1,v=>{const b=shape(glide(.16,300+v*45,1050+v*90,.05),hump(.035,.022));return mix(b,puff(.1,'bp',1500,1,knock(.001,.014)),0,.35)}],
  cast:[2,.55,.08,v=>{const b=puff(.75,'bp',t=>700+3000*hump(.09,.05)(t),1.6,hump(.09,.045));for(let i=0;i<17;i++)mix(b,struck(.02,2700,[[1,.5,.0025],[1.7,.3,.002]]),.15+i*.02*(1+i*.035),.3*(1-i/18));return b}],
  reel:[4,.2,0,v=>{const b=struck(.045,2350+v*130,[[1,.5,.004],[1.63,.4,.003],[2.9,.2,.002]]);return mix(b,thud(420,300,.004,.04),0,.3)}],
  nibble:[2,.5,.08,v=>{const b=shape(glide(.12,240+v*30,520,.04),hump(.03,.018));return mix(b,shape(glide(.1,420,760,.03),hump(.02,.012)),.05,.4)}],
  bite:[1,.62,.12,()=>{const b=buf(.75);mix(b,shape(glide(.14,260,700,.04),hump(.03,.02)),0,.7);for(const [n,t] of [[84,.03],[91,.13]])mix(b,struck(.5,midi(n),[[1,.55,.12],[2.76,.2,.05],[5.4,.1,.02]]),t,1);return b}],
  hook:[2,.65,.1,v=>{const b=puff(.4,'bp',t=>600+3600*t,1.4,hump(.07,.045));return mix(b,pluck(.6,185+v*15,{soft:.3,keep:.985}),.05,.7)}],
  tense:[3,.3,0,v=>shape(filt(saw(.1,150+v*24),'bp',1100+v*160,7),hump(.045,.028))],
  tug:[1,.45,.04,()=>{const b=buf(.3);for(const t of [0,.09])mix(b,struck(.12,620,[[1,.6,.02],[2.4,.2,.01]]),t,1);return b}],
  snap:[1,.8,.12,()=>{const b=puff(.09,'hp',2200,.8,knock(.0003,.008));const o=buf(.8);mix(o,b,0,1.4);return mix(o,shape(pluck(.7,150,{soft:.2,keep:.985}),t=>1+.4*Math.sin(t*90)),.004,.9)}],
  /* the weather */
  thunder:[2,1.15,.3,v=>{const o=roll(5.8,true),tear=[.6,.75,1,.5,.8,.35,.6].map(a=>[R()*.16,a]);return o.map((b,c)=>{for(const [t,a] of tear)mix(b,puff(.12,'hp',1300,.7,knock(.0008,.012+R()*.02)),t+c*.006,a*2);let held=1;mix(b,shape(filt(noise(.9),'bp',t=>2600*Math.exp(-t/.25)+420,.6),t=>{if(R()<.012)held=t<.1?.8+R()*.8:R()**2*1.6;return held*Math.min(1,t/.004)*Math.exp(-t/.17)}),0,2.2);return mix(b,thud(78,27,.38,2.4),.05,1.1)})}],
  distant:[3,.85,.4,()=>roll(6.4,false)],
  gull:[2,.3,.3,v=>{const b=buf(1.5);for(let i=0;i<3+v;i++)mix(b,shape(voice(.3,t=>1150*(1+.35*hump(.07,.06)(t)-.3*t),'e','a'),hump(.1,.06)),i*.27,1-i*.18);return b}],
  bird:[5,.26,.3,v=>{const b=buf(1.3),f=[3100,2500,3700,2100,4200][v],n=[5,3,7,2,4][v],g=[.12,.2,.075,.34,.13][v];for(let i=0;i<n;i++)mix(b,shape(glide(g*.8,f*(1+.25*Math.sin(i*2.1+v)),f*[.72,1.3,.9,.8,1.15][v],g*.3),hump(g*.32,g*.2)),i*g*(1+.1*R()),.6+R()*.4);return b}],
  owl:[1,.35,.5,()=>{const b=buf(1.9);for(const [t,s] of [[0,.22],[.42,.16],[.62,.6]])mix(b,shape(glide(s,380,345,.1),q=>Math.sin(Math.PI*q/s)),t,1);return filt(b,'lp',900)}],
  drip:[4,.32,.8,v=>shape(glide(.12,900+v*190,1700+v*260,.035),hump(.022,.012))]}
 /* a step sounds like the ground it lands on */
 /* a step: the heel lands, the foot rolls over the ground, the toe pushes off. The thump sits high enough for a laptop or a phone to play it */
 const footfall=(heel,toe,at,roll,much)=>{const b=buf(.36);mix(b,heel);mix(b,toe,at,.5);return filt(mix(b,roll,.012,much),'lp',5200,.6)},body=(f,d,v=1)=>shape(glide(d*6,f*1.5,f,d*.5),t=>v*Math.min(1,t/.004)*Math.exp(-t/d))
 const grit=(s,n,lo,hi)=>{const b=buf(s);for(let i=0;i<n;i++)mix(b,puff(.03,'bp',lo+R()*(hi-lo),3,knock(.0006,.004+R()*.007)),(i+R())/n*s*.85,.5+R()*.5);return b}
 const steps={
  grass:v=>footfall(body(150+R()*16,.022),body(186+R()*16,.016),.075,puff(.2,'bp',t=>1250-2600*t,.7,hump(.07,.042)),.85),
  dirt:v=>footfall(body(172+R()*16,.02),body(224+R()*16,.013),.062,mix(grit(.11,26,1500,3200),puff(.08,'bp',1000,.7,hump(.03,.02)),0,.5),1.3),
  sand:v=>footfall(body(128+R()*10,.026,.8),body(146+R()*10,.02,.6),.1,puff(.26,'bp',t=>2300-4200*t,.6,hump(.09,.05)),.55),
  snow:v=>footfall(body(138+R()*10,.028),body(158+R()*10,.022),.14,/* it gives twice */shape(grit(.3,46,480,1200),t=>hump(.05,.025)(t)*.7+hump(.17,.035)(t)),2.6),
  wood:v=>{const f=205+v*9+R()*6;return footfall(mix(struck(.2,f,[[1,.9,.04],[2.3,.5,.026],[3.9,.2,.014]]),puff(.03,'lp',1500,.7,knock(.001,.006)),0,.5),struck(.16,f*1.3,[[1,.7,.03],[2.3,.35,.018]]),.07,puff(.1,'bp',700,.8,hump(.05,.025)),.35)},
  stone:v=>footfall(mix(body(196+R()*22,.015),struck(.09,610+v*26,[[1,.42,.011],[2.4,.2,.006]]),0,.9),mix(body(230,.01),struck(.06,780+v*22,[[1,.34,.007]]),0,.8),.065,puff(.12,'bp',1700,.8,hump(.055,.026)),.4)}
 for(const k in steps)L['step_'+k]=[6,.18,k==='stone'?.16:.03,steps[k]]
 return L})()
