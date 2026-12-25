/* ---------- the music ----------
   A small band, every instrument made in code, and songs written as notes. "C5:6" is C in the fifth octave for six steps; a bar is sixteen steps (twelve in the waltz of the wilds). */
const noteOf=s=>{const m=/^([A-G])([b#]?)(-?\d)$/.exec(s);return{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12*(+m[3]+1)}
const band=(()=>{const {SR,R,buf,noise,filt,shape,knock,hump,mix,struck,glide,saw,pluck,push}=Dsp
 /* a blown or bowed note: harmonics that swell in one after the other, with vibrato that arrives late */
 const blown=(s,f,parts,{vib=5.2,deep=.0045,late=.45,rise=.07}={})=>{const b=buf(s),n=b.length,k=parts.filter((_,i)=>f*(i+1)<SR*.45).length;let p=R();for(let i=0;i<n;i++){const t=i/SR,v=1+deep*Math.sin(TAU*vib*t)*Math.min(1,Math.max(0,t-late)/.4);p+=f*v/SR;let a=0;for(let h=0;h<k;h++)a+=parts[h]*Math.min(1,t/(rise*(1+h*.35)))*Math.sin(TAU*p*(h+1));b[i]=a}return b}
 const seam=(b,from,x,w=Math.sqrt)=>{const m=Math.round(x*SR),end=b.length-m,at=Math.round(from*SR);for(let i=0;i<m;i++){const k=i/m;b[end-m+i]=b[end-m+i]*w(1-k)+b[at-m+i]*w(k)}return b.slice(0,end)}
 const LS=3.7,bows=(f,dark)=>{const b=buf(LS);for(const d of [-.0062,-.0025,.0011,.0048])mix(b,saw(LS,f*(1+d)),0,.25);return seam(filt(filt(b,'lp',Math.min(dark,f*7),.6),'hp',f*.6,.6),1.2,.7)},loop=[1.2,LS-.7]
 const M={
  harp:{at:[45,57,69,81],vol:.62,ring:1.1,echo:.4,make:f=>pluck(2.7,f,{soft:.36,keep:.9968,pick:.31,dark:4600})},
  guitar:{at:[43,52,61,70],vol:.5,ring:.5,echo:.22,make:f=>{const b=pluck(2.2,f,{soft:.5,keep:.9955,pick:.14,dark:3300});return mix(b,filt(b.slice(),'bp',190,1.4),0,.7)}},
  bass:{at:[31,40],vol:.85,ring:.1,echo:.05,make:f=>{const b=filt(pluck(1.8,f,{soft:.5,keep:.994,pick:.3,dark:1100}),'lp',620,.7);return mix(b,struck(1.8,f,[[1,.35,.6],[2,.1,.25]]))}},
  kalimba:{at:[60,71,82],vol:.5,ring:.8,echo:.35,make:f=>mix(struck(1.7,f,[[1,.7,.45],[2,.05,.2],[5.4,.13,.06],[6.3,.07,.04]]),filt(shape(noise(.04),knock(.0006,.006)),'bp',900,1),0,.3)},
  celesta:{at:[64,76,88],vol:.4,ring:1.3,echo:.5,make:f=>struck(2.4,f,[[1,.6,.75],[2,.05,.3],[4,.17,.22],[10,.035,.04]])},
  marimba:{at:[48,60,72],vol:.6,ring:.35,echo:.25,make:f=>mix(struck(1.1,f,[[1,.8,.26],[3.95,.2,.06],[9.6,.06,.02]]),filt(shape(noise(.03),knock(.0006,.005)),'lp',1400),0,.35)},
  crystal:{at:[60,72,84],vol:.36,ring:1.8,echo:.8,make:f=>shape(struck(3.2,f,[[1,.5,1.2],[2.01,.12,.7],[2.76,.12,.5],[5.4,.06,.2]]),t=>Math.min(1,t/.012))},
  flute:{at:[60,68,76,84],vol:.42,hold:.05,rel:.07,echo:.45,make:f=>{const b=blown(3.5,f,[1,.32,.12,.035],{deep:.0055});return mix(b,shape(filt(noise(3.5),'bp',f*2,1.1),t=>.16+.5*Math.exp(-t/.05)),0,.5)}},
  reed:{at:[56,64,72,80],vol:.3,hold:.035,rel:.06,echo:.4,make:f=>filt(blown(3.3,f,[.7,.36,.8,.3,.42,.16,.2,.08],{vib:5.6,deep:.005,rise:.03}),'lp',4200,.6)},
  horn:{at:[50,58,66,74],vol:.42,hold:.06,rel:.1,echo:.5,make:f=>filt(blown(3.3,f,[1,.72,.5,.3,.17,.09,.05],{vib:4.6,deep:.0025,late:.8,rise:.06}),'lp',t=>500+f*3*Math.min(1,t/.14),.6)},
  strings:{at:[43,53,63,73],vol:.3,hold:.24,rel:.22,echo:.4,loop,make:f=>bows(f,3000)},
  low:{at:[31,42],vol:.42,hold:.3,rel:.3,echo:.2,loop,make:f=>bows(f,900)},
  air:{at:[48,60,72],vol:.3,hold:.7,rel:.6,echo:.7,loop,make:f=>{const b=buf(LS);for(const [r,v] of [[.9985,.55],[1.0015,.2],[2.003,.14],[3,.05]]){/* a whole number of turns in the loop, so it meets itself */const q=Math.round(f*r*1.8)/1.8;let p=R();for(let i=0;i<b.length;i++){p+=q/SR;b[i]+=Math.sin(TAU*p)*v}}return seam(mix(b,filt(noise(LS),'bp',f*2,2),0,.2),1.2,.7,x=>x)}},
  kick:{at:[0],vol:.7,ring:.1,make:()=>mix(shape(glide(.34,120,46,.035),knock(.002,.1)),filt(shape(noise(.03),knock(.0005,.005)),'lp',2200),0,.25)},
  drum:{at:[0],vol:.62,ring:.4,echo:.4,make:()=>mix(shape(glide(1.1,128,72,.06),knock(.003,.24)),filt(shape(noise(.3),knock(.001,.05)),'lp',700),0,.7)},
  shaker:{at:[0],vol:.24,ring:.05,make:()=>shape(filt(noise(.14),'hp',5200,.7),hump(.035,.022))},
  brush:{at:[0],vol:.3,ring:.1,echo:.2,make:()=>shape(filt(noise(.3),'bp',3000,.5),t=>hump(.02,.012)(t)*.9+.35*Math.exp(-t/.07))},
  rim:{at:[0],vol:.3,ring:.05,echo:.3,make:()=>struck(.12,1650,[[1,.6,.012],[1.62,.4,.009],[3.1,.15,.004]])},
  hat:{at:[0],vol:.17,ring:.05,make:()=>shape(filt(noise(.1),'hp',7600,.8),knock(.0006,.018))},
  swell:{at:[0],vol:.3,ring:.5,echo:.4,make:()=>shape(filt(noise(2.6),'hp',t=>5200-1500*t,.6),t=>t<1.7?(t/1.7)**3:Math.exp(-(t-1.7)/.35))}}
 for(const k in M){const I=M[k],have0=[];I.get=i=>have0[i]??=toBuffer(Dsp.level(I.make(440*2**((I.at[i]-69)/12)),.2,!!I.loop));I.pick=f=>{let j=0;I.at.forEach((r,i)=>{if(Math.abs(r-f)<Math.abs(I.at[j]-f))j=i});return[I.get(j),I.at[j]]}}
 return M})()

/* ---------- chords ---------- */
const chordKinds={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],sus4:[0,5,7],'7sus4':[0,5,7,10],m9:[0,3,7,10,2],add9:[0,4,7,2],m7b5:[0,3,6,10],5:[0,7],'6':[0,4,7,9]}
const chordOf=s=>{const [,r,k,b]=/^([A-G][b#]?)([^/]*)(?:\/([A-G][b#]?))?$/.exec(s),pc=n=>noteOf(n+'4')%12,root=pc(r);return{root,bass:b?pc(b):root,pcs:chordKinds[k].map(i=>(root+i)%12)}}
/* the notes of a chord, from a lowest note upwards */
const voicing=(c,low,n)=>{const l=[];for(let m=low;l.length<n;m++)if(c.pcs.includes(m%12))l.push(m);return l}

/* ---------- songs ----------
   Quiet company for a walk: slow, few notes, no drums outside a fight. `rest` is how many steps of nature alone come before a song goes round again. */
const themeA='C5:6 F5:2 E5:4 C5:4 | D5:6 C5:2 G4:8 | A4:6 D5:2 C5:4 A4:4 | Bb4:6 A4:2 F4:8 | A4:6 C5:2 F5:4 A5:4 | G5:6 F5:2 D5:6 C5:2 | ',themeOpen=themeA+'Bb4:6 D5:2 F5:4 G5:4 | F5:4 E5:4 C5:8',themeHome=themeA+'Bb4:4 D5:2 F5:2 E5:4 D5:2 C5:2 | F5:12 R:4',
 themeB='D5:2 E5:2 F5:4 E5:2 D5:2 A4:4 | C5:2 D5:2 E5:4 D5:2 C5:2 A4:4 | Bb4:2 C5:2 D5:4 F5:4 D5:4 | C5:6 A4:2 C5:8 | Bb4:2 D5:2 G5:4 F5:2 D5:2 Bb4:4 | C5:2 E5:2 A5:4 G5:2 E5:2 C5:4 | D5:2 F5:2 Bb5:4 A5:2 G5:2 F5:4 | G5:6 E5:2 C5:8',
 chA='F C/E Dm7 Bbmaj7 F/A Bbmaj7 Gm7 Csus4,C7',chHome='F C/E Dm7 Bbmaj7 F/A Bbmaj7 Gm7,C7 F',chB='Dm7 Am7 Bbmaj7 F Gm7 Am7 Bbmaj7 C7'
const twice=s=>s.trim().split(' ').flatMap(c=>c.includes(',')?c.split(','):[c,c]).join(' ')
const songs={
 day:{bpm:72,vol:1.6,rest:48,form:()=>[
  {ch:'F C/E Dm7 Bbmaj7',parts:[fingers('harp','0...2...1...3...',{low:53,v:.6,pan:-.15}),pads('air',{low:57,n:2,v:.45})]},
  {ch:chA,parts:[melody('flute',themeOpen,{v:.62}),fingers('guitar','0...2...1...3...',{low:53,v:.5,pan:-.2}),pads('low',{low:41,n:1,v:.4})]},
  {ch:'Bbmaj7 F/A Gm7 Csus4,C7',parts:[fingers('harp','0...2...3...2...',{low:53,v:.5,pan:-.15}),pads('air',{low:57,n:3,v:.5})]},
  {ch:chHome,parts:[melody('kalimba',themeHome,{v:.68,pan:.15}),fingers('guitar','0.......2.......',{low:53,v:.5,pan:-.2}),pads('air',{low:57,n:3,v:.5}),pads('low',{low:41,n:1,v:.35})]},
  {ch:chB,parts:[melody('harp',themeB,{v:.6,pan:.1}),pads('strings',{low:57,n:3,v:.34}),pads('low',{low:41,n:1,v:.35})]},
  {ch:chHome,parts:[melody('flute',themeHome,{v:.56}),fingers('harp','0...2...3...2...',{low:53,v:.46,pan:-.2}),pads('air',{low:57,n:3,v:.45})]},
  {ch:'Bbmaj7 F/A Gm7 F',parts:[melody('kalimba','R:8 F5:8 | R:8 C5:8 | R:8 D5:8 | F5:16',{v:.45,pan:.2}),fingers('guitar','0.......2.......',{low:53,v:.45,pan:-.2}),pads('air',{low:57,n:2,v:.4})]}]},
 title:{bpm:60,vol:1.35,shift:-3,rest:32,form:()=>[
  {ch:'F Bbmaj7 F/A Csus4,C7',parts:[fingers('harp','0...2...4...2...',{low:53,v:.65}),pads('air',{low:57,n:2,v:.5})]},
  {ch:chA,parts:[melody('flute',themeOpen,{v:.6}),fingers('harp','0...2...4...2...',{low:53,v:.55,pan:-.2}),pads('low',{low:41,n:1,v:.45}),pads('air',{low:57,n:2,v:.45})]},
  {ch:chB,parts:[melody('kalimba',themeB,{v:.6,pan:.1}),fingers('harp','0.......3.......',{low:53,v:.45,pan:-.2}),pads('air',{low:57,n:3,v:.5})]},
  {ch:chHome,parts:[melody('flute',themeHome,{v:.6}),fingers('harp','0...2...4...2...',{low:53,v:.5,pan:-.2}),pads('strings',{low:57,n:3,v:.34}),pads('low',{low:41,n:1,v:.4})]}]},
 night:{bpm:54,vol:1.55,rest:40,form:()=>[
  {ch:twice(chHome),parts:[melody('celesta',themeHome,{v:.8,slow:2,pan:.1}),pads('air',{low:57,n:3,v:.6}),fingers('harp','0...2...3...2...',{low:48,v:.42,pan:-.25}),pads('low',{low:41,n:1,v:.4})]},
  {ch:'Bbmaj7 F/A Gm7 Csus4,C7',parts:[fingers('harp','0...2...4...3...',{low:48,v:.5,pan:-.2}),pads('air',{low:57,n:3,v:.6}),melody('flute','R:16 | R:8 A5:8 | Bb5:6 A5:2 F5:8 | G5:16',{v:.4,pan:.2})]}]},
 storm:{bpm:58,vol:1.15,rest:24,form:()=>{const A='A4:6 D5:2 C#5:4 A4:4 | Bb4:6 A4:2 E4:8 | F4:6 Bb4:2 A4:4 F4:4 | G4:6 F4:2 E4:8 | G4:6 Bb4:2 D5:4 G5:4 | F5:6 E5:2 D5:8 | G4:6 Bb4:2 E5:4 D5:4 | C#5:8 A4:8',B='D5:4 F5:4 Bb5:6 A5:2 | G5:6 E5:2 C5:8 | C5:4 E5:4 A5:6 G5:2 | F5:6 E5:2 D5:8 | D5:4 F5:4 Bb5:4 D6:4 | C6:6 Bb5:2 G5:8 | A5:12 C5:4 | C#5:12 R:4',cA='Dm Dm/C Bbmaj7 A7sus4,A7 Gm Dm/F Em7b5 A7',cB='Bbmaj7 C Am7 Dm Bbmaj7 C F A7',
  under0=[pads('low',{low:38,n:1,v:.75}),pads('strings',{low:53,n:3,v:.45}),fingers('harp','0...2...1...2...',{low:50,v:.5,pan:-.25}),fingers('marimba','..2...1...3...1.',{low:50,v:.22,pan:.3,lay:1}),lowline('R.......5.......',{v:.45,lay:1}),drums('drum','x...............',.4,2),drums('drum','..........-.....',.4,3),drums('swell','x...............',.2,4)]
  return[{ch:'Dm Bbmaj7 Gm A7sus4,A7',parts:under0},{ch:cA,parts:[melody('flute',A,{v:.6}),below('flute',A,{v:.3,pan:.25,lay:3}),...under0]},{ch:cB,parts:[melody('flute',B,{v:.6}),melody('horn',B,{v:.32,up:-12,pan:-.2,lay:2}),melody('celesta',B,{v:.35,up:12,pan:.3,lay:4}),...under0]},{ch:cA,parts:[melody('strings',A,{v:.6}),melody('celesta',A,{v:.28,up:12,pan:.2,lay:1}),below('horn',A,{v:.3,pan:-.25,lay:4}),...under0]}]}},
 trial:{bpm:104,vol:1.12,form:()=>{const A='D5:3 A4:3 D5:2 F5:4 E5:2 D5:2 | C5:3 A4:3 C5:2 D5:8 | D5:3 Bb4:3 D5:2 F5:4 G5:2 F5:2 | E5:3 C5:3 E5:2 G5:8 | A5:3 F5:3 D5:2 A5:4 G5:2 F5:2 | E5:3 F5:3 E5:2 D5:8 | Bb4:3 D5:3 G5:2 F5:4 D5:4 | E5:4 C#5:4 A4:8',B='F5:6 D5:2 Bb5:8 | G5:6 E5:2 C6:8 | A5:4 F5:4 D5:4 F5:4 | E5:4 F5:4 D5:8 | F5:3 G5:3 F5:2 D5:4 Bb4:4 | G5:3 A5:3 G5:2 E5:4 C5:4 | E5:4 G5:4 A5:4 Bb5:4 | A5:8 R:8',cA='Dm Dm Bb C Dm Dm Gm A7',cB='Bb C Dm Dm Bb C A7 A7',
  drive=[lowline('R...R...R...5...',{v:.6}),fingers('marimba','0..2..1.0..2..1.',{low:50,v:.32,pan:.3}),drums('drum','x.......x.......',.5),drums('brush','....x.......x...',.5),pads('strings',{low:53,n:3,v:.36})]
  return[{ch:'Dm Dm',parts:drive.slice(0,4)},{ch:cA,parts:[melody('reed',A,{v:.55}),...drive]},{ch:cA,parts:[melody('strings',A,{v:.7}),below('horn',A,{v:.35,pan:-.25}),...drive]},{ch:cB,parts:[melody('horn',B,{v:.55,up:-12}),melody('flute',B,{v:.45,pan:.2}),...drive]},{ch:cA,parts:[melody('strings',A,{v:.65}),melody('celesta',A,{v:.3,up:12,pan:.3}),...drive]}]}},
 boat:{bpm:80,vol:1.3,rest:16,form:()=>{const A='D5:6 E5:2 F5:4 A5:4 | G5:6 F5:2 D5:8 | C5:6 F5:2 E5:4 C5:4 | D5:6 E5:2 C5:8 | D5:6 E5:2 F5:4 A5:4 | Bb5:6 A5:2 F5:8 | G5:4 F5:4 D5:4 Bb4:4 | C#5:4 E5:4 A5:8',cA='Dm Bb F C Dm Bb Gm A7',
  sea=[lowline('R.......5.......',{v:.5}),fingers('guitar','0..2..1...3.2...',{low:50,v:.42,pan:.2}),drums('drum','x.......-.......',.4),pads('strings',{low:53,n:3,v:.36})]
  return[{ch:'Dm Dm',parts:sea},{ch:cA,parts:[melody('flute',A,{v:.6}),...sea]},{ch:chA,parts:[melody('horn',themeOpen,{v:.6}),...sea]},{ch:cA,parts:[melody('strings',A,{v:.65}),melody('celesta',A,{v:.28,up:12,pan:.25}),...sea]},{ch:chHome,parts:[melody('horn',themeHome,{v:.6}),melody('flute',themeHome,{v:.4,pan:.2}),...sea]}]}},
 wild:{bpm:60,bar:12,vol:1.45,rest:36,form:()=>{const a='F#5:4 E5:2 D5:4 A4:2 | E5:6 C#5:6 | D5:4 C#5:2 B4:4 F#4:2 | G4:6 B4:6 | A4:4 D5:2 F#5:4 A5:2 | G5:6 F#5:4 D5:2 | ',A=a+'E5:4 F#5:2 G5:4 B4:2 | D5:6 C#5:6',A2=a+'E5:4 D5:2 B4:2 C#5:2 E5:2 | D5:12',B='B5:6 A5:4 F#5:2 | A5:6 E5:4 C#5:2 | G5:4 F#5:2 D5:6 | F#5:4 E5:2 D5:6 | G5:4 F#5:2 E5:4 B4:2 | A5:4 E5:2 C#5:6 | D5:4 G5:2 B5:4 A5:2 | A5:6 G5:4 E5:2',c='D A/C# Bm7 G D/F# Gmaj7 ',cA=c+'Em7 A7sus4,A7',cA2=c+'Em7,A7 D',cB='Bm7 F#m7 G D Em7 F#m7 G A7',
  walk0=[fingers('guitar','0...2...1...',{low:50,v:.5,pan:-.2}),pads('low',{low:38,n:1,v:.36})]
  return[{ch:'D G D A7',parts:[walk0[0],pads('air',{low:57,n:2,v:.5})]},{ch:cA,parts:[melody('lead',A,{v:.62}),...walk0]},{ch:cA2,parts:[melody('lead',A2,{v:.62}),pads('air',{low:57,n:3,v:.45}),...walk0]},{ch:cB,parts:[melody('strings',B,{v:.45}),melody('kalimba',B,{v:.4,pan:.2}),...walk0]},{ch:cA2,parts:[melody('lead',A2,{v:.62}),pads('strings',{low:57,n:3,v:.3}),...walk0]},{ch:'G D/F# Em7 A7sus4,A7 G D/F# Em7,A7 D',parts:[walk0[0],pads('air',{low:57,n:3,v:.55}),melody('kalimba','R:6 D5:6 | A5:12 | R:6 G5:4 F#5:2 | E5:12 | R:6 B5:6 | A5:12 | G5:6 E5:6 | D5:12',{v:.45,pan:.25})]}]}},
 cave:{bpm:48,vol:1.7,rest:32,form:()=>{const A='R:4 E5:12 | B5:6 A5:10 | R:4 C5:12 | E5:6 A5:10 | R:4 F5:12 | E5:6 D5:10 | R:4 B4:12 | E5:16',c=twice('Am9 Fmaj7 Dm9 E7sus4'),deep=[pads('low',{low:33,n:1,v:.6}),pads('air',{low:52,n:3,v:.55})];return[{ch:c,parts:[melody('crystal',A,{v:.8}),fingers('kalimba','....2.......4...',{low:57,v:.35,pan:-.4}),...deep]},{ch:c,parts:[melody('flute',A,{v:.42,up:-12}),fingers('crystal','0.....2.....3...',{low:69,v:.35,pan:.4}),drums('drum','x...............',.35),...deep]}]}},
 /* the observatory: never the same twice */
 stars:{bpm:46,vol:1.9,fresh:1,rest:32,form:()=>{const s=[69,71,74,76,78,81,83,86],ch='Dmaj7 Gmaj7 Dmaj7 Gmaj7 Bm7 Gmaj7 Em7 A7sus4';let j=3;const line=Array.from({length:8},(_,b)=>{const c=chordOf(ch.split(' ')[b]),l=[];let left=16;while(left>0){const len=Math.min(left,[4,6,8][Math.floor(Dsp.R()*3)]);j=clamp(j+Math.floor(Dsp.R()*5)-2,0,7);let n=s[j];if(!c.pcs.includes(n%12)&&len>4)n=voicing(c,n,1)[0];l.push(Dsp.R()<.22?'R:'+len:nameOf(n)+':'+len);left-=len}return l.join(' ')}).join(' | '),sky0=[pads('air',{low:57,n:4,v:.6}),pads('low',{low:38,n:1,v:.4})];return[{ch,parts:[melody('crystal',line,{v:.75}),...sky0]},{ch,parts:[melody('celesta',line,{v:.6,up:12,pan:.25}),fingers('harp','0...2...4...3...',{low:50,v:.4,pan:-.25}),...sky0]}]}},
 hush:{bpm:54,vol:1.7,rest:32,form:()=>[{ch:'Dm5 Dm5 Bbmaj7 Bbmaj7 Gm Gm A7sus4 A7sus4 Dm5 Dm5 Bbmaj7 Bbmaj7 Gm Gm A7sus4 A7sus4'.replace(/Dm5/g,'D5'),parts:[pads('low',{low:38,n:1,v:.8}),pads('air',{low:50,n:2,v:.5}),fingers('harp','0.......2.......',{low:50,v:.3,pan:-.2})]}]},
 finale:{bpm:72,vol:1.5,rest:32,form:()=>{const all=[pads('strings',{low:57,n:3,v:.4}),pads('low',{low:41,n:1,v:.4}),fingers('harp','0...2...4...2...',{low:53,v:.5,pan:-.3})]
  return[{ch:chA,parts:[melody('horn',themeOpen,{v:.55}),...all]},{ch:chB,parts:[melody('flute',themeB,{v:.6}),...all]},{ch:chHome,parts:[melody('horn',themeHome,{v:.55}),melody('strings',themeHome,{v:.45}),melody('celesta',themeHome,{v:.28,up:12,pan:.3}),...all]}]}}}
const nameOf=n=>['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'][n%12]+(Math.floor(n/12)-1)
/* Out in the wilds each land has its own voice */
const wildVoices={country:['flute',0],highland:['horn',-2],deepwood:['reed',-5],amber:['reed',-2],blossom:['harp',0],frost:['celesta',2],dunes:['reed',-7],glow:['crystal',-3],ember:['horn',-5],isle:['kalimba',3],meadow:['flute',0]}
function wildLead(){const [lead,up]=wildVoices[ready&&!under&&room<0&&biomeNow()]||wildVoices.meadow;return{lead,up}}

/* ---------- the parts a song is written in. Each is a function that adds notes to a section ---------- */
const tuneNotes=(s,slow=1)=>s.split('|').map(b=>b.trim().split(/\s+/).map(x=>{const [n,l]=x.split(':');return[n==='R'?null:noteOf(n),+l*slow]}))
function melody(i,str,{v=.8,up=0,pan=0,lay=0,slow=1}={}){return S=>{let at=0;const bars=tuneNotes(str,slow);bars.forEach((b,k)=>{const sum=b.reduce((a,x)=>a+x[1],0);if(sum!==S.bar*slow)S.sums.push(i+' bar '+(k+1)+': '+sum);for(const [n,l] of b){if(n!=null){S.add(i,n+up,at,l*.96,v*(at%S.bar===0?1.08:at%4===0?1:.92),pan,lay);S.lead(n+up,at,l)}at+=l}});if(at!==S.steps)S.sums.push(i+' is '+at+' of '+S.steps)}}
/* a second voice, on the nearest chord note a third or more below */
function below(i,str,{v=.4,pan=0,lay=0}={}){return S=>{let at=0;for(const [n,l] of tuneNotes(str).flat()){if(n!=null){const c=S.chord(at);let m=n-3;while(!c.pcs.includes(((m%12)+12)%12))m--;S.add(i,m,at,l*.96,v,pan,lay)}at+=l}}}
/* fingers going over the chord: 0 is its lowest note */
function fingers(i,pat,{low=53,v=.6,pan=0,lay=0}={}){return S=>{for(let at=0;at<S.steps;at++){const x=pat[at%pat.length];if(x!=='.')S.add(i,voicing(S.chord(at),low,+x+1)[+x],at,2,v*(at%S.bar===0?1.12:at%4===0?1:.85),pan,lay)}}}
function lowline(pat,{v=.7,lay=0}={}){return S=>{for(let at=0;at<S.steps;at++){const x=pat[at%pat.length];if(x==='.')continue;const c=S.chord(at),pc=x==='R'?c.bass:(c.root+(c.pcs.includes((c.root+7)%12)?7:c.pcs[2]-c.root+12)%12)%12;let m=28+(pc-28%12+12)%12;if(m<31)m+=12;S.add('bass',m,at,3,v*(at%S.bar===0?1.1:.9),0,lay)}}}
function pads(i,{low=57,n=3,v=.5,pan=0,lay=0}={}){return S=>{for(const [c,at,len] of S.spans)voicing(n===1?{pcs:[c.bass]}:c,low,n).forEach((m,k)=>S.add(i,m,at,len,v/Math.sqrt(n),pan+(n>1?(k/(n-1)-.5)*.7:0),lay))}}
function drums(i,pat,v=1,lay=0){return S=>{for(let at=0;at<S.steps;at++){const x=pat[at%pat.length];if(x!=='.')S.add(i,0,at,1,v*{x:1,o:.62,'-':.34}[x],i==='shaker'?.25:i==='hat'?-.2:0,lay)}}}
/* A song as one list of notes in time order, with what the tests want to know about it */
function compileSong(k){const s=songs[k],bar=s.bar||16,ev=[],at0=[],leads=[],sums=[];let base=0;for(const sec of s.form()){const spans=[];let at=0;for(const c of sec.ch.trim().split(/\s+/)){const l=c.split(',');for(const x of l){spans.push([chordOf(x),at,bar/l.length]);at+=bar/l.length}}const chord=p=>spans.findLast(q=>q[1]<=p)[0],S={bar,steps:at,spans,chord,sums,add:(i,n,p,len,v,pan,lay)=>ev.push({i,n,step:base+p,len,v,pan,lay}),lead:(n,p,l)=>{if(p%4===0&&l>=4)leads.push(chord(p).pcs.includes(n%12))}};at0.push(base);for(const p of sec.parts)p(S);base+=at}
 ev.sort((a,b)=>a.step-b.step);return{ev,steps:base+(s.rest||0),dur:15/s.bpm,at:at0,vol:s.vol||1,shift:(s.shift||0)+(k==='wild'?wildLead().up:0),leads,sums,fit:leads.length?+(leads.filter(Boolean).length/leads.length).toFixed(2):1}}
