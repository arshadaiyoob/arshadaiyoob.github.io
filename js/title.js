/* The title is Arshad's profile and the game's front door: the name, a camp with one friend for every app, and a signpost to choose from. camp.js paints the picture. */
let scene=null
/* Hand-lettered capitals with room inside them, so O, D and B stay easy to tell apart */
const letters={A:['.####.','##..##','##..##','######','##..##','##..##','##..##'],R:['#####.','##..##','##..##','#####.','####..','##.##.','##..##'],S:['.#####','##....','##....','.####.','....##','....##','#####.'],H:['##..##','##..##','##..##','######','##..##','##..##','##..##'],D:['####..','##.##.','##..##','##..##','##..##','##.##.','####..'],I:['####','.##.','.##.','.##.','.##.','.##.','####'],Y:['##..##','##..##','##..##','.####.','..##..','..##..','..##..'],O:['.####.','##..##','##..##','##..##','##..##','##..##','.####.'],B:['#####.','##..##','##..##','#####.','##..##','##..##','#####.'],' ':['...']}
const goldC=['#fffbd4','#fff5b3','#ffeb90','#ffd166','#ffb440','#ff9a36','#ff832b'],coldC=['#4b3f66','#453a60','#3f3559','#393052','#332b4b','#2e2745','#29233f']
/* One letter, kept: 0 cold, 1 alight, 2 white hot */
const glyphs={};function glyph(l,s,k){return glyphs[l+s+k]??=(()=>{const rows=letters[l],c=document.createElement('canvas'),old=g;c.width=rows[0].length*s+6;c.height=7*s+8;g=c.getContext('2d');for(const [pad,dy,col] of [[2,4,'#170f2b'],[2,0,'#241336'],[1,1,k?'#9a4126':'#1c1532'],[0,0,null]])rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='#')box(3+i*s-pad,2+j*s+dy-pad,s+2*pad,s+2*pad,col||(k>1?j<5?'#ffffff':'#fff6c8':(k?goldC:coldC)[j]))}));if(k===1)rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='#'&&rows[j-1]?.[i]!=='#')box(3+i*s,2+j*s,s,1,'#ffffff')}));g=old;return c})()}
/* The name, lit letter by letter while the game loads, with a glint going over it now and then */
function drawName(P,t){const lines=P.name.split(' ');let n=0;const glint=calmMotion?-1:t%7000/42-20;lines.forEach((l,i)=>{let x=P.nameX;const y=P.nameY+i*(8*P.s+2);if(P.tall)x=Math.round((P.w-([...l].reduce((a,q)=>a+letters[q][0].length+1,-1))*P.s)/2);for(const q of l){const on=n<P.lit,age=on?t-(P.litAt[n]??-1e9):0,hot=on&&age<170,shine=on?clamp(1-Math.abs(glint-n*6-i*4)/9,0,1)*.42:0,up=on&&age<260?Math.round(Math.sin(age/260*Math.PI)*3):0;if(on)warm(x+3*P.s,y+3.5*P.s,8*P.s,'#ff9a3a',age<600?.5*(1-age/600)+.07:.07);g.drawImage(glyph(q,P.s,on?hot?2:1:0),x-3,y-2-up);if(shine){g.globalAlpha=shine;g.drawImage(glyph(q,P.s,2),x-3,y-2);g.globalAlpha=1}if(on&&age<700)for(let j=0;j<7;j++){const u=age/700,a=hash(n,j)*TAU;g.globalAlpha=1-u;box(x+3*P.s+Math.cos(a)*u*7*P.s,y+3*P.s+Math.sin(a)*u*5*P.s-u*8,1,1,j%2?'#ffe79a':'#ff9a3c');g.globalAlpha=1}x+=(letters[q][0].length+1)*P.s;n++}})}

/* ---------- the signpost ---------- */
const woodC=[['#5e3226','#76412f','#8a5036','#b57048'],['#c07c2c','#f2bd54','#ffd675','#fff3bd']]
/* A plank with grain and nails. The gold one is the way into the story. An arrow end when there is room for one */
function plank(w,h,gold,on,arrow,ring){const k='plank'+[w,h,+gold,+on,+arrow,+!!ring];return camp.cache[k]??=(()=>{const c=document.createElement('canvas'),old=g,tip=arrow?Math.floor(h/2):0;c.width=w+2;c.height=h+4;g=c.getContext('2d');const [d,m,l,hi]=woodC[gold?1:0],wide=j=>tip?w-Math.abs(j-(h-1)/2)*(tip/(h/2)):w-(j===0||j===h-1?1:0);
 for(let j=-1;j<=h+1;j++)box(0,1+j,wide(clamp(j,0,h-1))+(j<0||j>h-1?-1:1),1,ring?'#ffffff':'#26172c');for(let j=0;j<h;j++){const W0=Math.floor(wide(j))-1;for(let x=1;x<W0;x++){const q=blobs(x*.35+j*31,j*3+w,5),e=j===0||x===1;box(x,1+j,1,1,e?hi:j>=h-2?d:gold?q>.74?m:l:q>.8?d:on?l:q<.3?l:m)}if(j>1&&j<h-3&&hash(j,w)>.72)box(3+hash(j,3)*(W0-20),1+j,8+hash(j,5)*9,1,gold?'#eeb449':'#6a3a2a')}
 for(const x of [3,(tip?w-tip:w)-5])for(const y of [3,h-4]){box(x,1+y,1,1,'#2e1c2c');box(x,y,1,1,gold?'#fff6cc':'#e0b48a')}g=old;return c})()}
function drawSign(P,t){const n=nightK(camp.clock),rise=P.rise,sel=P.planks.find(q=>q.b===P.pickB)||P.planks[0];if(!P.planks.length)return
 if(P.board){const b=P.board,x=P.tall?b.x:b.x+Math.round(b.w*.16),y0=b.y+b.h-1,y1=P.tall?0:Math.round(hillAt(P,x+3)+5);if(!P.tall){for(let j=y0;j<y1;j++){box(x,j,8,1,'#26172c');box(x+1,j,6,1,'#7d4632');box(x+1,j,1,1,'#b57048');if(hash(3,j)>.62)box(x+2+hash(j,1)*2,j,2,1,'#5e3226');box(x+6,j,1,1,'#5e3226')}oval(x+4,y1,9,2,'#26172c66');for(let i=0;i<9;i++)box(x-4+i*2,y1-2-(i*7%3),1,3+(i*7%3),i%2?'#6cba50':'#479a49')}}
 const on0=document.activeElement,seen0=on0?.matches?.(':focus-visible');P.planks.forEach((q,i)=>{const ring=on0===q.b&&seen0,e=clamp(rise*2.2-i*.16,0,1),off=Math.round((1-e)*(1-e)*-(q.x+q.w+10)),on=q===sel;if(P.tall&&e<1){g.globalAlpha=e;}g.drawImage(plank(q.w,q.h,q.gold,on,q.arrow,ring),q.x+(P.tall?0:off),q.y-1);if(n>.05&&!on){g.globalAlpha=(P.tall?e:1)*n*.34;g.drawImage(washed(plank(q.w,q.h,q.gold,on,q.arrow),'#10143a'),q.x+(P.tall?0:off),q.y-1)}g.globalAlpha=1})
 /* the lantern goes to whichever plank is chosen */
 if(sel&&rise>=1){const L=P.lamp,tx=sel.x+sel.w-(sel.arrow?Math.floor(sel.h/2)+1:9),ty=sel.y+sel.h*.5;if(L.x==null||calmMotion){L.x=tx;L.y=ty}else{L.x=lerp(L.x,tx,.24);L.y=lerp(L.y,ty,.24)}const sw=calmMotion?0:Math.sin(t/420)*1.2,x=Math.round(L.x+sw),y=Math.round(L.y);warm(x,y+2,P.tall?22:30,'#ffb24a',.5+.06*Math.sin(t/120));box(Math.round(L.x),y-7,1,3,'#26172c');frame(x-3,y-4,7,9,'#ffc04a','#26172c');box(x-4,y-5,9,2,'#26172c');box(x-2,y-6,5,1,'#26172c');box(x-1,y-2,3,5,'#fffbd8');box(x-4,y+5,9,1,'#26172c')}}

/* ---------- the opening: a cold camp, a falling star, and the light coming back ---------- */
const intro={k:0,over:false,last:0,quick:false,done:null}
const introFor=()=>hasSave?1500:2700
function stepIntro(now,share){const dt=Math.min(60,now-(intro.last||now));intro.last=now;if(intro.over)return;if(calmMotion||intro.quick&&share===1)intro.k=share===1?1:0;else intro.k=Math.min(1,.16+share*.841,intro.k+dt/introFor());const lit=intro.k>=1?12:Math.floor(clamp((intro.k-.34)/.5,0,1)*12);while(scene.lit<lit)scene.litAt[scene.lit++]=calmMotion||intro.quick?-1e9:now;if(intro.k>=1){intro.over=true;intro.done?.()}}
const introDone=()=>new Promise(r=>{if(intro.over)r();else intro.done=r}),skipIntro=()=>{intro.quick=true}
/* The dark, with a ragged round hole in it */
function veil(P,k,r){const [x,y]=P.fire;for(let j=0;j<P.h;j+=2){const d=(j+1-y+8)*1.12,at=q=>Math.abs(d)<q?Math.round(Math.sqrt(q*q-d*d)/2)*2:0;for(const [q,a] of [[r,1],[r*.8,.5],[r*.6,.28]]){const w=at(q+Math.sin(j*.7)*2);g.globalAlpha=a;if(!w)box(0,j,P.w,2,'#0b0a1c');else{box(0,j,x-w,2,'#0b0a1c');box(x+w,j,P.w-x-w,2,'#0b0a1c')}}}g.globalAlpha=1}
const smooth0=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
function fallStar(P,k,t){const u=clamp(k/.2,0,1);if(u>=1)return;const q=v=>[P.fire[0]-(1-v)*P.w*.22,P.fire[1]-6-(1-v*v)*P.fire[1]*.62];for(let i=0;i<20;i++){const v=u-i*.012;if(v<0)break;const [x,y]=q(v);g.globalAlpha=(1-i/20);box(x,y,i<4?3:i<10?2:1,i<4?3:i<10?2:1,i<3?'#ffffff':i<9?'#ffe79a':'#ff9a3c')}g.globalAlpha=1;const [x,y]=q(u);warm(x,y,26,'#ffd98a',.7)}
function drawTitle(now,share){const P=scene,k=intro.k,t=calmMotion?700:now;asCamp(P.c,()=>{const open=k>=1,fire=open?1:k<.2?0:k<.3?(k-.2)*16:lerp(1.6,1,smooth0((k-.3)/.25)),far0=Math.hypot(P.w,P.h),reach=open?1e4:k<.2?0:lerp(18,far0*1.1,((k-.2)/.8)**1.7);if(open&&P.rise<1)P.rise=calmMotion?1:Math.min(1,P.rise+.035)
  drawCamp(P,t,{fire,reach,pick:speech.pick});if(!open){veil(P,k,reach);fallStar(P,k,t)}if(open)drawSign(P,t);drawName(P,t);if(leaving.at!=null)punch(P,now)})
 if(!calmMotion){const z=1-smooth0((k-.24)/.62),q=P.c.style;if(z>0){const zoom=1+1.5*z;q.transformOrigin=P.fire[0]*P.px+'px '+P.fire[1]*P.px+'px';q.transform=`translate(${round((P.iw/2-P.fire[0]*P.px)*z)}px,${round((P.ih*.62-P.fire[1]*P.px)*z)}px) scale(${zoom.toFixed(4)})`}else if(q.transform)q.transform=''}}
/* Going in: the picture opens from the fire outwards and the village is already there behind it */
const leaving={at:null};function leaveTitle(){if(leaving.at==null&&!calmMotion)leaving.at=performance.now()}
function punch(P,now){const r=smooth0((now-leaving.at)/560)*Math.hypot(P.w,P.h),[x,y]=P.fire;for(let j=0;j<P.h;j+=2){const d=j+1-y,w=Math.abs(d)<r?Math.round(Math.sqrt(r*r-d*d)/3)*3:0;if(w){box(x-w-2,j,2,2,'#ffcf7a');box(x+w,j,2,2,'#ffcf7a');g.clearRect(x-w,j,w*2,2)}}}

/* ---------- where the words and buttons go ---------- */
function paintValley(){const c=$('#valley'),was=scene;camp.cache={};scene=campPlan();Object.assign(scene,{c,lit:intro.k>=1?12:was?.lit||0,litAt:was?.litAt||[],rise:was?.rise||0,lamp:{x:null,y:null},pickB:was?.pickB||null});c.width=scene.w;c.height=scene.h;c.style.width=scene.w*scene.px+'px';c.style.height=scene.h*scene.px+'px';placeTitle();return scene}
function placeTitle(){const P=scene,{px,tall}=P,css=n=>n*px+'px',role=$('#role'),R0=role.style,row=[...$('#startRow').children].filter(b=>!b.hidden),up=n=>Math.ceil(n/px)
 P.box={left:P.nameX*px,right:(P.nameX+40*P.s)*px,top:P.nameY*px,bottom:P.nameEnd*px}
 /* the board under the name */
 const bw=tall?Math.min(P.w-8,up(620)):Math.max(41*P.s+2,up(330)),bx=tall?Math.round((P.w-bw)/2):P.nameX-3;R0.left=css(bx);R0.width=css(bw);R0.height='auto';R0.top=css(P.nameEnd+up(9));const bh=up(role.offsetHeight||48);R0.height=css(bh);P.board={x:bx,y:P.nameEnd+up(9),w:bw,h:bh}
 P.planks=[];if(row.length){const y0=P.board.y+bh+up(8),H1=up(P.ih<560?46:56),H2=up(P.ih<560?44:50),add=(b,x,y,w,h,arrow)=>{P.planks.push({b,x,y,w,h,arrow,gold:b.classList.contains('big')});Object.assign(b.style,{left:css(x),top:css(y),width:css(w),height:css(h)})}
  /* in rows: the way in first, the rest side by side under it */
  const inRows=(x0,w0,base,gap)=>{const first=row.length>4?2:1,rest=row.slice(first),w3=Math.floor((w0-gap*2)/3),w1=first>1?w0-w3-gap:w0;row.slice(0,first).forEach((b,i)=>add(b,i?x0+w1+gap:x0,base-gap-H1,i?w3:w1,H1,false));rest.forEach((b,i)=>add(b,x0+i*(w3+gap),base,i===2?w0-(w3+gap)*2:w3,H2,false))}
  if(tall){const w0=Math.min(P.w-up(10)*2,up(620));inRows(Math.round((P.w-w0)/2),w0,P.h-up(Math.max(12,P.ih*.022))-H2,up(8))}
  else{const gap=up(7),need=H1+(row.length-1)*(H2+gap),two=y0+need>P.h-up(14),wide=Math.min(up(clamp(P.iw*.27,270,430)),Math.round(P.w*.42));if(two)inRows(bx,Math.round(P.w*.46),y0+H1+up(8),up(8));else{let y=y0;row.forEach((b,i)=>{const h=i?H2:H1,w=i?Math.round(wide*[.8,.74,.78,.72][i-1]):wide;add(b,bx+(i?[3,0,4,1][i-1]:0),y,w,h,true);y+=h+gap})}}}
 /* a name over every friend */
 P.friends.forEach((o,k)=>{const b=$('#crew').children[k];if(!b)return;const e=b.firstChild,mid=o.x*px,lift=up(29),top=P.row-(tall?27:22)-lift-(k%2?up(30):0);e.textContent=o.span*px<104&&apps[k].short||apps[k].name;Object.assign(b.style,{left:css(Math.round(o.x-o.span/2)+1),width:css(Math.round(o.span)-2),top:css(top),height:css(o.y+3-top)});const half=e.offsetWidth/2;e.style.marginLeft=(Math.max(0,half+4-mid)-Math.max(0,mid+half+4-P.iw))+'px'})
 /* the sound button keeps clear of the name */
 $('#titleSound').style.top=tall?role.offsetTop+role.offsetHeight+10+'px':''
 /* and what Arshad says, next to the log */
 const b=$('#bubble'),q=b.style,[mx,my]=P.me;b.classList.toggle('beside',tall);if(tall){q.left=css(mx+17);q.right='10px';q.width='auto';q.top='auto';q.bottom=P.ih-(my+2)*px+'px'}else{const left=Math.max(css(P.w*.5|0).slice(0,-2),(mx-16)*px),w=Math.min(P.iw<900?400:480,P.iw-left-14);q.left=left+'px';q.right='auto';q.width=w+'px';q.bottom='auto';q.setProperty('--tail',mx*px-left+'px');seatBubble()}}
/* Under Arshad, but never off the bottom of the screen */
function seatBubble(){const P=scene,b=$('#bubble');if(!P.tall)b.style.top=Math.min((P.me[1]+9)*P.px,P.ih-b.offsetHeight-8)+'px'}

/* ---------- what Arshad says ---------- */
const whereNow=()=>'Sri Lanka, '+colombo().text+' there now'
/* The whole line is laid out at once, so the bubble does not grow while the words appear */
const speech={text:'',n:0,pick:-1,idle:0,turn:0}
const hiThere=()=>innerHeight<700?'Hi, I’m Arshad. By day I keep payments up. By night I build little tools. These are the five.':'Hi, I’m Arshad. By day I keep payments up. By night I build little tools with big personalities. Pull up a log and meet the five.'
const skyLine=()=>{const n=nightK(camp.clock)>.4;return'The sky up there keeps Sri Lanka time. It is '+colombo().text+' now'+(n&&camp.moon?', and that is tonight’s moon.':'.')}
const farLine=()=>save.act===3?'The land past the village gates goes on for as long as you can walk.':save.act===1?'The lighthouse is still dark. '+(4-save.lights.length)+(save.lights.length===3?' spark is':' sparks are')+' out there.':'That is my village down there. You can walk round it.'
function speak(text,pick=-1,quiet=false){speech.pick=pick;speech.idle=0;if(speech.text===text)return;speech.text=text;speech.n=calmMotion?text.length:0;$('#bubble').dataset.says=text;if(!quiet)$('#bubbleAloud').textContent=text;showSpeech();seatBubble()}
function showSpeech(){const n=Math.floor(speech.n);$('#said').textContent=speech.text.slice(0,n);$('#unsaid').textContent=speech.text.slice(n)}
const finishSaying=()=>{speech.n=speech.text.length;showSpeech()}
/* Left alone, Arshad finds something else to say. Screen readers are not told about these */
function stepSpeech(dt){if(!speech.ready)return;if(speech.n<speech.text.length){speech.n=Math.min(speech.text.length,speech.n+dt*.066);showSpeech();return}if(calmMotion||speech.pick>=0||dlg.open)return;speech.idle+=dt;if(speech.idle>9000){speech.turn=(speech.turn+1)%3;speak([hiThere,skyLine,farLine][speech.turn](),-1,true)}}

/* ---------- wiring ---------- */
function openTitle(){const crew=$('#crew'),splash=$('#splash'),row=()=>[...$('#startRow').children].filter(b=>!b.hidden);$('#ember').hidden=true;crew.replaceChildren(...apps.map((a,k)=>{const b=document.createElement('button');b.append(document.createElement('span'));b.setAttribute('aria-label',a.name);b.onclick=()=>profile('work',k);b.dataset.line=[a.name+'. '+a.line,a.why].filter(Boolean).join(' ');b.dataset.k=k;return b}))
 const home=save.act===3?'Welcome back. Everyone is home, the village is yours, and there is land past the gates.':'Welcome back. '+(save.lights.length?save.lights.length+' of 4 sparks are home.':'The storm is still out there.')
 for(const [s,l] of [['#continue',home],['#start',hasSave?'Start again from festival eve. This clears your sparks, coins and lamps.':'My village is also a story. The lighthouse goes dark, and every spark you bring back is something I built.'],['#justWork','Five apps I’m making now, and seven earlier projects with their code.'],['#aboutMe','Who I am, what I work with, and where each app came from.'],['#hello','A job, an app idea, or a trace nobody can read? Drop me a line.']])$(s).dataset.line=l
 const all=[...document.querySelectorAll('#splash [data-line]')],say=e=>{speak(e.dataset.line,+(e.dataset.k??-1));if(e.dataset.k==null)scene.pickB=e},rest=()=>{const f=document.activeElement;if(f?.dataset?.line&&f.matches(':focus-visible')&&f.dataset.k!=null)say(f);else{scene.pickB=row().includes(f)?f:null;speak(hiThere())}}
 for(const e of all){e.onpointerenter=ev=>{if(ev.pointerType==='mouse')say(e)};e.onpointerleave=rest;e.onfocus=()=>{if(speech.ready)say(e)};e.onblur=()=>speak(hiThere())}
 /* up and down along the planks, left and right to the friends and along them */
 splash.onkeydown=e=>{const d={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key];if(!d)return;e.preventDefault();const f=document.activeElement,flat=e.key==='ArrowLeft'||e.key==='ArrowRight',l=[...crew.children],r=row(),i=l.indexOf(f);if(i>=0){if(!flat||(i+d<0))return r[0].focus();return l[Math.min(l.length-1,i+d)].focus()}if(flat)return l[d>0?0:l.length-1].focus();const j=r.indexOf(f);r[j<0?0:(j+d+r.length)%r.length].focus()}
 $('#bubble').hidden=crew.hidden=$('#role').hidden=false;$('#role .place').textContent=whereNow();placeTitle();splash.classList.add('open');speak(hiThere());speech.ready=true}
