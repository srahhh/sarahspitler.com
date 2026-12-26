/* Rosie and Welby. dog.js draws them, model.js turns words into movement, this file is the page and their personalities. */
const HERE=document.currentScript.src;
{
const $=s=>document.querySelector(s),stage=$(".stage"),cv=$("#c"),cx=cv.getContext("2d"),say=$("#say"),echo=$("#echo");let still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.floor(Math.random()*a.length)];
const REST={y:0,x:0,crouch:0,pitch:0,sit:0,lie:0,rot:0,spin:0,roll:0,head:0,tilt:0,paw:0,ears:.1,mouth:0,eyes:0,look:0,squat:0,cock:0,hush:0,ride:0,bx:0,by:0,flip:0,dip:0,nap:0,long:0,trail:0};
const SPR={bone:["WW...WW","WWWWWWW","WWWWWWW","WW...WW"],heart:[".R.R.","RRRRR","RRRRR",".RRR.","..R.."],zzz:["KKK","..K",".K.","K..","KKK"],note:["..KK","..K.","..K.","KKK.","KKK."],bang:["O","O","O",".","O"],q:["OOO","..O",".OO","...",".O."],drop:[".L.",".L.","LLL","LLL"],star:["..Y..",".YYY.","YYYYY",".YYY.","..Y.."],crumb:["T"]};
const TREAT=["TT.....TT","TTTTTTTTT",".TTTDTTT.","TTTTTTTTT","TT.....TT"],HAND=["...KK....","..KWWK...","..KWWKKK.","..KWWKWWKK","KKKWWWWWWK","KWKWWWWWWK","KWWWWWWWWK",".KWWWWWWK.","..KWWWWWK.","...KKKKK.."],OUCH=["...KK....","..KRRK...","..KRRKKK.","..KBBKWWKK","KKKWWWWWWK","KWKWWWWWWK","KWWWWWWWWK",".KWWWWWWK.","..KWWWWWK.","...KKKKK.."];
const COL={R:"#fd0849",K:"#1a1a1a",O:"#f85c12",L:"#5b9bd8",Y:"#f5b400",W:"#fff",T:"#c98440",D:"#8f5520",B:"#f3c9a0",P:"#ff8fb1"};
{const t=$("#treat canvas").getContext("2d");TREAT.forEach((r,y)=>[...r].forEach((c,x)=>{if(COL[c]){t.fillStyle=COL[c];t.fillRect(x,y,1,1)}}))}
/* a treat is in your hand unless something else has turned up: then it waits in the corner, so your hand is free to play, and comes back after */
const held=()=>treat&&!prop,park=()=>[W-9,7];let aside=0,from={x:0,y:0};
let W=160,H=60,S=5,floor=50,fx=[],slob=[],hand={x:-99,y:-99,on:false,hurt:0},treat=false,t=0,lastTalk=0,sinceBite=0,told=0;
const dog=(name,home,face)=>({name,home,face,p:{...REST},from:null,play:null,x:0,base:0,ph:{tail:rnd(6),body:0,breath:rnd(6),run:0,paw:0,nod:0,shake:0,lick:0},blink:rnd(4,1),g:{tail:.5,wag:.35},queue:[],emit:0,next:rnd(14,7),mouth:[0,0]});
const R=dog("rosie",.29,1),B=dog("welby",.71,-1),dogs=[R,B];
/* captions; the same news goes to screen readers, along with what the dog did */
const news=new Map(),cap=(d,s,did)=>{const n=d===R?"Rosie":"Welby";(d===R?$("#cr"):$("#cw")).textContent=s;news.set(d,did?`${n} ${did}. ${s}`:`${n}: ${s}`);clearTimeout(cap.t);cap.t=setTimeout(()=>{const v=[...news.values()].join(" ");news.clear();$("#said").textContent="";setTimeout(()=>$("#said").textContent=v,60)},650)};
/* a motion score, in words */
const describe=(d,{keys,g})=>{const gone=leaves(g)>.5;const his=d===R?"her":"his",o=[],add=s=>{if(!o.includes(s))o.push(s)},top=Math.max(...keys.map(q=>q.y||0)),turn=Math.max(...keys.map(q=>Math.abs(q.spin||0))),flip=Math.max(...keys.map(q=>Math.abs(q.rot||0)));
  for(const q of keys){if(flip>.6&&Math.abs(q.rot||0)>.25)add("does a flip");else if((q.y||0)>.22&&flip<=.6)add(top>1?"jumps high":"jumps");if(turn>.6&&Math.abs(q.spin||0)>.25)add("spins around");if((q.roll||0)>.5)add("rolls over");if((q.lie||0)>.55)add((g.zzz||0)>.3?"lies down and sleeps":"lies down");else if((q.sit||0)>.55)add("sits");if((q.paw||0)>.45)add("lifts a paw");if(Math.abs(q.x||0)>.4&&!gone)add("runs around");if((q.crouch||0)>.7)add("crouches");if(Math.abs(q.tilt||0)>.5)add(`tilts ${his} head`);if(q.tongue)add("licks")}
  if(gone){const m=Math.max(...keys.map(q=>Math.abs(q.x||0)))||1,far=keys.findIndex(q=>Math.abs(q.x||0)>m*.9);o.length=0;add("leaves the screen");if(keys.slice(far).some(q=>{const u=Math.abs(q.x||0)/m;return u>.6&&u<.88}))add("peeks back in");add("comes back")}
  if((g.note||0)>.3&&keys.some(q=>q.mouth>.45&&q.head>.45))o.unshift("howls");if((g.bang||0)>.4)add("barks");if((g.shake||0)>.5)add("shakes");if((g.nod||0)>.5)add("nods");if(!o.length)add((g.tail||0)>.5?`wags ${his} tail`:`looks around`);
  const w=o.slice(0,3);return w.length>1?w.slice(0,-1).join(", ")+" and "+w[w.length-1]:w[0]};
const size=()=>{const r=stage.getBoundingClientRect(),dpr=1;S=Math.max(3,Math.min(8,Math.floor(Math.min(r.width/92,r.height/64))));W=Math.ceil(r.width/S);H=Math.ceil(r.height/S);cv.width=W;cv.height=H;cv.style.width=W*S+"px";cv.style.height=H*S+"px";floor=H-4;dogs.forEach(d=>d.base=Math.round(W*d.home))};
new ResizeObserver(size).observe(stage);size();

/* ---- playing a motion score ---- */
/* The model can send a dog off the screen: its "off" setting says how much a word means leave, and x says when. Then x=1 is past the edge and .75 is peeking back in. */
const leaves=g=>{const v=Math.max(0,Math.min(1,((g.off||0)-.45)/.2));return v*v*(3-2*v)};
const reach=(d,v)=>{const a=d.play?leaves(d.play.g):0,u=Math.abs(v),to=(v<0?d.base:W-d.base)+4;return Math.sign(v)*mix(u*span(),u<.75?u/.75*to:to+(u-.75)*128,a)};
const start=(d,score,o={})=>{if(leaves(score.g))d.loose=true;const rep=1+Math.round(Math.max(0,Math.min(1,score.g.rep||0))*2),keys=[];for(let i=0;i<rep;i++)keys.push(...score.keys.map(q=>({...REST,...q,spin:(q.spin||0)+i*Math.round((score.keys[score.keys.length-1].spin||0)*2)/2,rot:(q.rot||0)+i*Math.round(score.keys[score.keys.length-1].rot||0)})));
  d.play={keys,g:score.g,i:0,u:0,hold:.35+Math.max(0,score.g.hold||0)*1.5,o};d.from={...d.p,spin:0,rot:0};d.emit=0;d.next=rnd(16,8);draw(d,keys,score.g)};
const step=(d,dt)=>{const P=d.play;let g=d.g;
  if(P){g=P.g;P.u+=dt;const k=P.keys[P.i];
    if(k&&P.u>=k.dt){if(k.at)k.at();P.u-=k.dt;d.from={...k};P.i++}
    const n=P.keys[P.i];
    if(n){const e=Math.min(1,P.u/n.dt),s=e*e*(3-2*e);for(const c in REST)d.p[c]=mix(d.from[c]||0,n[c]||0,c==="flip"||c==="bx"?e:s);d.p.tongue=n.tongue||0}
    else{d.p.tongue=0;if(P.u>P.hold){const end=Math.round((d.from.spin||0)*2)%2;if(end)d.face*=-1;d.p.spin=0;d.p.rot=0;const done=P.o.done;d.play=null;d.back=d.x!==0;if(done)done()}}
  }else if(d.task){const c={...REST};g={tail:.6,wag:.6,nod:0,shake:0,body:0,run:0,pawOsc:0};d.task(d,dt,c,g);for(const k in REST)if(k!=="spin"&&k!=="rot")d.p[k]+=((c[k]||0)-d.p[k])*Math.min(1,dt*(k==="eyes"?30:k==="nap"?40:11));d.p.tongue=c.tongue||0
  }else{const c={...REST};
    const near=hand.on||held();if(held()){c.look=0;c.ears=1;c.sit=d===R?1:.0;c.mouth=still?.4:.3+.3*Math.sin(t*3);c.head=Math.max(-.5,Math.min(1,(floor-20-hand.y)/22));if(Math.abs(hand.x-d.px)<16){c.look=1}}
    else if(t-lastTalk<2.5&&typing){c.look=1;c.ears=.8;c.tilt=d===B?.3*Math.sin(t*2):0}
    else if(!still&&Math.sin(t*.23+(d===R?0:2))>.55)c.look=1;
    if(held()&&!d.goto){const f=Math.sign(hand.x-d.px);if(f&&Math.abs(hand.x-d.px)>12)d.face=f}
    if(!held()&&!d.goto&&!d.back&&Math.abs(d.x)<1)d.face=d===R?1:-1;
    if(!still)d.blink-=dt;if(!still&&d.blink<0){c.eyes=1;if(d.blink<-.14)d.blink=rnd(5,1.5)}
    for(const k in REST)if(k!=="spin"&&k!=="rot")d.p[k]+=(c[k]-d.p[k])*Math.min(1,dt*(k==="eyes"?40:9));
    d.p.tongue=0;g={tail:held()?1:(t-lastTalk<6?.6:.3),wag:held()?1:.35,nod:0,shake:0,body:0,run:0,pawOsc:0};
    if(d.x){const m=Math.sign(-d.x)*Math.min(Math.abs(d.x),dt*(Math.abs(d.x)>50?54:26));d.x+=m;if(Math.abs(d.x)<.5){d.x=0;d.back=false}else{d.face=Math.sign(m);g.run=.8;d.p.look=0;d.p.sit=0}}}
  if(still&&!P&&!d.task){g.wag=0;g.tail=held()?.8:.3}d.live=g;const f=d.ph,v=g.wag||0;
  f.tail+=still&&!P&&!d.task?0:dt*(4+Math.max(0,v)*20);f.body+=dt*34*(g.body>.12?1:0);f.breath+=still?0:dt*2.4;f.run+=dt*(13+8*Math.max(0,g.run||0));f.paw+=dt*11;f.nod+=dt*13;f.shake+=dt*30;f.lick+=dt*13;
  for(const c of["tail","pawOsc","nod","shake","body","run"])d.p[c]=Math.abs(g[c]||0)<.14?0:Math.min(1.2,Math.max(0,g[c]));
  if(d.p.run&&P&&Math.abs((P.keys[P.i]||d.from).x-d.from.x)<.08&&d.p.y<.05)d.p.run*=.25;
  if(P){d.emit-=dt;if(d.emit<0&&P.i>0&&P.i<=P.keys.length){d.emit=.34;for(const e of["heart","zzz","note","bang","q","drop","bone","star"])if((g[e]||0)>.18&&Math.random()<g[e]*(e==="bang"?.8:.6))puff(d,e)}}
};
const puff=(d,s,x,y)=>fx.push({s,x:x??d.px+rnd(14,-14)+d.f*6,y:y??d.py-26-rnd(6),vx:rnd(5,-5),vy:s==="drop"?rnd(-14,-6):-rnd(11,6),g:s==="drop"||s==="crumb"?50:0,t:0,life:s==="crumb"?.9:1.5});

/* ---- personalities ---- */
const words=s=>{echo.textContent="";echo.style.opacity=1;for(const w of s.split(/( )/)){const b=document.createElement("span");b.style.whiteSpace="nowrap";for(const c of w){const i=document.createElement("span");i.textContent=c;b.append(i)}echo.append(b)}clearTimeout(words.t);words.t=setTimeout(()=>echo.style.opacity=0,6500)};
const letters=()=>[...echo.querySelectorAll("span span")].filter(e=>e.textContent.trim()&&!e.classList.contains("gone"));
const G=(o={})=>({tail:.7,wag:.7,speed:0,rep:0,hold:0,...o});
const bite=()=>{sinceBite=0;const l=letters(),n=Math.max(1,Math.min(l.length-1,Math.round(rnd(4.4,1.6)))),i=Math.floor(rnd(l.length-n+1));
  start(B,{g:G({tail:.3,hold:.6,pawOsc:.5}),keys:[{dt:.3,crouch:.9,ears:-.7,head:.4},{dt:.2,y:1.15,head:1,mouth:1,ears:.6},{dt:.1,y:1.3,head:1,mouth:0,ears:.6,at(){l.slice(i,i+n).forEach(e=>e.classList.add("gone"));puff(B,"bang");for(let k=0;k<7;k++)fx.push({s:"crumb",c:COL.O,x:B.px+rnd(8,-8),y:B.py-34,vx:rnd(24,-24),vy:rnd(-16),g:70,t:0,life:1});cap(B,"Bit your sentence.")}},{dt:.25,y:0,mouth:.4},{dt:.15,crouch:.5},{dt:.2,mouth:.7,look:1},{dt:.2,mouth:0,look:1},{dt:.2,mouth:.7,look:1},{dt:.2,look:1},{dt:.4,look:1,tilt:.4,ears:.5}]})};
const smear=(x,y)=>{for(let i=0;i<11;i++)slob.push({x:x+Math.round(Math.sin(i*.35)*2),y:y-i,w:4+(i>1&&i<9?1:0),t:0})};
const lick=(why)=>{const to=hand.on&&!held()?(hand.x-8*R.face-R.base)/span():0;start(R,{g:G({tail:1,wag:1,heart:.35,hold:.3,run:Math.abs(to)>.2?.8:0}),keys:[{dt:.3,look:1,ears:.4},{dt:.5,x:Math.max(-1,Math.min(1,to*R.face)),look:0,mouth:.4},{dt:.3,look:1,mouth:.5,x:Math.max(-1,Math.min(1,to*R.face))},{dt:1.5,look:1,mouth:.5,tongue:1,ears:-.3,x:Math.max(-1,Math.min(1,to*R.face)),at(){smear(Math.round(R.px+R.f*19),Math.round(R.py-16));letters().forEach((e,i)=>{if(Math.random()<.45)e.classList.add("wet")})}},{dt:.4,look:1,mouth:.4,ears:.4}]});cap(R,why||pick(["Ignored that. Licked the screen.","Heard you. Chose licking.","Would like to lick you about it."]))};
const kissWelby=()=>{const gap=(B.px-R.base-35)/span();start(R,{g:G({tail:1,wag:.9,heart:.5,run:.9,hold:.2}),keys:[{dt:.2,ears:.6},{dt:.7,x:gap,ears:-.4,mouth:.4},{dt:1.5,x:gap,mouth:.5,tongue:1,ears:-.2},{dt:.3,x:gap,look:1,mouth:.4}]});if(!B.play)start(B,{g:G({tail:.4}),keys:[{dt:.9,ears:.2},{dt:.4,ears:-.8,eyes:1,tilt:-.4},{dt:1.2,ears:-.8,eyes:1},{dt:.4,look:1,ears:-.3}]});cap(R,"Ignored that. Licked Welby.")};
const span=()=>Math.min(34,W*.17);
/* ---- things that turn up when a word calls for one ---- */
let prop=null;const thing=$("#thing"),spare=$("#spare");
const box=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),w,h)};
const here=d=>d.base+d.x;
/* walk or run to a spot; true once there */
const go=(d,x,dt,v,c,g)=>{const gap=x-here(d);if(Math.abs(gap)<1.2)return true;d.x+=Math.sign(gap)*Math.min(Math.abs(gap),dt*v);d.face=Math.sign(gap);g.run=v>40?1:.8;return false};
const clear=()=>{if(!prop)return;prop=null;R.task=B.task=null;thing.hidden=spare.hidden=true;labels()};
const bring=(p,rosie,welby)=>{clear();prop=Object.assign(p,{t:0});for(const[d,f]of[[R,rosie],[B,welby]]){if(d.play){d.x=d.nx||0;d.p.x=0;d.play=null}d.loose=true;d.task=f;d.s={}}thing.hidden=false;thing.setAttribute("aria-label",p.label);spare.hidden=!p.extra;if(p.extra)spare.setAttribute("aria-label",p.extra.label);labels()};
/* on narrow screens, how far each dog has to budge outwards so two things fit between them */
const budge=need=>Math.max(0,Math.ceil((need-(B.base-R.base))/2));
const fall=t=>t<.4?Math.round((1-t/.4)**2*34):t<.5?-1:0;   /* drops in from above */

/* "play": tug is on, with a ball on the floor in case you'd rather. Pick up either one to switch. */
const floorBall=(x,y)=>({label:"Play with the ball instead",x,y,vy:0,tick(dt){this.vy+=95*dt;this.y+=this.vy*dt;if(this.y>floor-2){this.y=floor-2;this.vy=this.vy>14?-this.vy*.55:0}},draw(){drawBall(this.x,this.y)},hit(a,b){return this.y>floor-12&&Math.hypot(a-this.x,b-this.y)<7},use(drag){playBall(null,{x:this.x,y:this.y,drag})}});
const floorRope=x=>({label:"Play tug instead",x,y:floor-2,tick(){},draw(){for(let i=-9;i<9;i++){const y=floor-1+(Math.floor((i+20)/5)%2?-1:0);box(this.x+i,y,1,1,Math.floor((i+20)/2)%3?"#f85c12":"#2f5bd3")}for(const s of[-1,1]){box(this.x+s*10-1,floor-3,3,4,"#f85c12");box(this.x+s*10,floor-2,1,2,"#2f5bd3");box(this.x+s*13-1,floor-2,2,1,"#f85c12");box(this.x+s*13-1,floor,2,1,"#f85c12")}},hit(a,b){return Math.abs(a-this.x)<15&&b>floor-8},use(){tug(null,{hand:true,ball:prop})}});
const play=asked=>tug(asked,{extra:true});
/* the ball: throw it with the mouse or a finger. Rosie lives for this. Welby watches, and now and then keeps it. */
const BALL=[".YYY.","YYYWY","YYWYY","YWYYy",".yyy."];
const drawBall=(x,y)=>{const Y={Y:"#c3d82c",y:"#97ad1c",W:"#fff"};BALL.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!==".")dot(x-2+i,y-2+j,Y[q])}))};
const playBall=(asked,from)=>{const p={label:"Throw the ball",x:-5,y:floor-40,vx:W*.62,vy:-26,air:0,rest:0,n:0,by:null,drag:false,down:false,trail:[]};if(from)Object.assign(p,{x:from.x,y:from.y,vx:0,vy:0,air:1,drag:!!from.drag,extra:floorRope(Math.max(16,Math.min(W-16,here(R)+R.face*16)))});
  const toss=(vx,vy)=>{Object.assign(p,{vx,vy,by:null,drag:false,down:false,rest:0,air:0,steal:++p.n%4===3})};
  p.tick=dt=>{p.air+=dt;if(p.drag){p.x=hand.x;p.y=Math.min(hand.y,floor-2);p.rest=0}
    else if(p.by){p.x=p.by.m[0];p.y=Math.min(p.by.m[1]+1,floor-2);p.rest=0}
    else{p.vy+=95*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>floor-2){p.y=floor-2;p.vy=p.vy>14?-p.vy*.56:0;p.vx*=.86}if(!p.vy)p.vx*=Math.max(0,1-1.6*dt);if((p.x<3&&p.vx<0)||(p.x>W-4&&p.vx>0)){p.x=Math.max(3,Math.min(W-4,p.x));p.vx*=-.55}
      p.rest+=dt;if(p.rest>14){cap(R,"Ball’s gone. She’s still looking.");cap(B,"Listening.");clear()}}};
  const grab=(d,dt,c,g,v)=>{const gap=p.x-here(d),dir=Math.sign(gap)||1;c.ears=-.3;c.mouth=.4;if(p.air>.45&&p.vy>0&&p.y<floor-12&&p.y>floor-28&&Math.abs(gap)<15)return true;if(Math.abs(gap)>17)go(d,p.x-dir*15,dt,v,c,g);else{d.face=dir;if(Math.abs(gap)<10)d.x-=dir*dt*20;c.dip=p.y>floor-10?1:0;return d.p.dip>.6&&p.y>floor-9}return false};
  bring(p,(d,dt,c,g)=>{g.tail=1;g.wag=1;
    if(p.by===d){c.mouth=.3;c.head=.3;if(go(d,d.base+2,dt,46,c,g)){d.face=1;p.by=null;p.x=here(d)+17;p.vx=7;p.vy=0;p.down=true;p.y=floor-8;cap(d,pick(["Again. Again. Again.","Brought it back. Throw it.","She could do this all day."]))}}
    else if(p.by||p.drag||p.down){const to=p.down&&!p.drag?p.x-26:null;if(to!==null&&here(d)>to+3&&d.s.w!==p.n){if(go(d,to,dt,30,c,g))d.s.w=p.n}else d.s.w=p.n;d.face=Math.sign(p.x-here(d))||1;c.ears=1;c.pitch=p.by?0:-.8;c.sit=p.by?1:0;c.look=!p.drag&&Math.sin(t*1.7)>.2?1:0;c.mouth=.5}
    else if(grab(d,dt,c,g,64)){const high=p.y<floor-12;p.by=d;cap(d,high?"Caught it in the air. Obviously.":pick(["Got it.","Got it. Got it. Got it."]),"brings the ball back")}},
  (d,dt,c,g)=>{g.tail=.5;g.wag=.3;const s=d.s;
    if(p.by===d){s.k=(s.k||0)+dt;c.lie=1;c.head=.2;c.look=0;c.ears=.3;if(s.k>3.4){s.k=0;p.by=null;p.vx=-30;p.vy=-14;p.steal=false;p.air=0;cap(d,"Fine. Have it.")}}
    else if(p.steal&&!p.by&&!p.drag&&!p.down&&Math.abs(p.x-here(d))<40&&p.air>.4){if(grab(d,dt,c,g,60)){p.by=d;cap(d,"Took the ball. It’s his now.","steals the ball")}}
    else if(go(d,d.base,dt,26,c,g)){d.face=Math.sign(p.x-here(d))||-1;c.ears=.5;c.sit=1;c.look=Math.sin(t*.9)>.5?1:0}});
  p.box=()=>[p.x-5,p.y-5,11,11];p.hit=(x,y)=>Math.hypot(x-p.x,y-p.y)<8&&p.by!==B;
  p.press=()=>{p.drag=true;p.by=null;p.down=false;p.trail=[]};p.move=()=>{p.trail.push([hand.x,hand.y,performance.now()]);if(p.trail.length>6)p.trail.shift()};
  p.lift=()=>{const a=p.trail[0],b=p.trail[p.trail.length-1],s=a&&b?(b[2]-a[2])/1000:0,late=b?performance.now()-b[2]>140:true;const vx=s&&!late?(b[0]-a[0])/s:0,vy=s&&!late?(b[1]-a[1])/s:0;Math.hypot(vx,vy)<12?(p.trail.length>4?toss(0,0):p.use()):toss(Math.max(-W*.95,Math.min(W*.95,vx)),Math.max(-88,Math.min(60,vy)))};
  p.use=()=>toss((p.x>W/2?-1:1)*W*rnd(.6,.4),-rnd(62,44));
  p.front=()=>{drawBall(p.x,p.y);if(p.y<floor-8&&!p.by){box(p.x-2,floor+2,4,1,"#d9d9d9")}};
  if(from){if(!from.drag)p.use();cap(R,pick(["Dropped the rope. Ball!","Ball is also good."]),"drops the rope for the ball");cap(B,"Still watching.");return}
  cap(R,asked===B?"Nobody asked her. She went anyway.":pick(["No treat needed for this one.","Already running."]),"chases the ball");cap(B,asked===B?"Watched it go by. Not his thing.":pick(["Watching it go by.","That’s Rosie’s department."]))};

/* tug: Rosie's favorite. Your hand is one end of the rope. Pull away from her to win; stand still and she will.
   who: "R" the rope is in her mouth only, "H" in your hand only, "both" the game is on */
const FIST=[".KKKKKK..","KWWKWKWK.","KWWKWKWKK","KWWWWWWWK","KWWWWWWWK",".KWWWWWK.","..KKKKK.."];
const tug=(asked,o={})=>{const narrow=W<130,L=narrow?17:27,p={front1:R,label:"Pull the rope",who:o.hand?"H":"R",m:0,off:0,yank:0,next:1.4,heave:0,idle:0,wins:0,losses:0,hx:W*.5,hy:floor-24,f:1,at:.25,lap:0,extra:o.ball?floorBall(o.ball.x,o.ball.y):o.extra?floorBall(W*(narrow?.6:.57),-6):null};
  const score=()=>`Rosie ${p.wins}, you ${p.losses}.`;
  const reach=()=>{const mine=hand.on||p.drag;let x=mine?hand.x:(narrow?W*.56:W*.5)+Math.sin(t*1.3)*4,y=mine?hand.y:floor-25+Math.sin(t*2.1)*3;x+=p.f*p.heave*34;return[Math.max(5,Math.min(W-5,x)),Math.max(6,Math.min(floor-4,y))]};
  p.tick=dt=>{const mine=hand.on||p.drag||p.heave>0;p.idle=mine?0:p.idle+dt;p.heave=Math.max(0,p.heave-dt);p.yank=Math.max(0,p.yank-dt);p.off+=((p.yank>0?9:0)-p.off)*Math.min(1,dt*(p.yank>0?22:7));const[x,y]=reach();p.hx=x-(p.who==="both"?p.f*p.off:0);p.hy=y;
    const dist=Math.hypot(p.hx-R.m[0],p.hy-R.m[1]);p.strain=dist-L;
    if(p.who!=="both"){if(!p.lap&&p.t>p.at&&dist<L+5){p.who="both";p.m=0;p.next=rnd(1.2,.6)}}
    else if(p.strain>46){p.who="R";p.at=p.t+.3}
    else{const n=Math.max(0,Math.min(1.3,p.strain/(narrow?8:14)));p.m+=(n>.5&&p.off<2?(n-.45)*1.25:-.2)*dt+(p.heave>0?dt*.9:0);if((p.next-=dt)<0){p.yank=.34;p.next=rnd(1.9,.9);p.m-=.05}
      if(p.m>1){p.who="H";p.losses++;p.at=p.t+1.9;puff(R,"bang");cap(R,`${pick(["Let you win.","A fluke."])} ${score()}`,"loses her grip on the rope and wants it back")}
      else if(p.m<-1){p.who="R";p.wins++;p.lap=2.9;cap(R,`${pick(["Won. Obviously.","Victory lap."])} ${score()}`,"pulls the rope out of your hand and shows it off")}}
    if(p.idle>24){cap(R,"Took the rope to bed with her.");cap(B,"Listening.");clear()}};
  bring(p,(d,dt,c,g)=>{g.tail=1;g.wag=1;const x=here(d),gap=p.hx-x;if(Math.abs(gap)>9)p.f=Math.sign(gap);const keep=()=>{const q=Math.max(13,Math.min(W-13,here(d)));d.x=q-d.base};
    if(p.lap>0){p.lap-=dt;g.nod=1;g.shake=.6;c.mouth=.3;c.ears=.7;const to=Math.max(18,Math.min(W-18,p.lap>1.4?d.base-24:d.base+14));if(go(d,to,dt,44,c,g)){c.look=p.lap<.7?1:0;g.body=.8}if(p.lap<=0)p.lap=0;return}
    d.face=p.f;
    if(p.who==="both"){const dig=p.yank>0;c.mouth=.3;c.ears=-.6;c.look=0;c.hush=0;
      if(dig){c.pitch=-.75;c.crouch=.5;c.head=-.2}else{c.pitch=Math.max(.5,Math.min(1,.62+Math.max(0,p.strain)*.03+.12*Math.sin(t*9)));c.head=-.5}
      g.nod=dig?0:.7;const v=p.f*Math.max(0,p.strain)*3.4-p.f*(dig?62:p.strain<4?20:12);d.x+=Math.max(-66,Math.min(66,v))*dt;keep()}
    else if(p.who==="H"&&p.t<p.at){c.pitch=-.85;c.ears=1;c.mouth=.4+.4*Math.sin(t*14);g.body=.7;if(Math.random()<dt*1.5)puff(d,"bang")}
    else{c.ears=.6;c.mouth=.35;const to=p.hx-p.f*(L+9);if(!go(d,to,dt,p.who==="H"?66:52,c,g)){if(p.who==="H"&&Math.abs(to-here(d))<14)c.y=.35}d.face=p.f;keep()}},
  (d,dt,c,g)=>{g.tail=.5;g.wag=.4;const o=narrow?17:0;if(go(d,d.base+o,dt,26,c,g)){d.face=Math.sign(here(R)-here(d))||-1;c.sit=1;c.ears=.6;c.look=p.lap>0||p.who==="H"?1:Math.sin(t*.8)>.6?1:0;c.tilt=c.look?.25:0}});
  /* a mouse holds the rope just by being there; a finger has to land on your end of it, so the rest of the screen still scrolls */
  p.hit=(x,y)=>Math.hypot(x-p.hx,y-p.hy)<(narrow?12:16);p.press=()=>{p.drag=true};p.move=()=>{};p.lift=()=>{p.drag=false};p.use=()=>{p.heave=.55};
  p.box=()=>[p.hx-7,p.hy-6,14,13];
  /* two twisted strands, two pixels thick */
  const strand=pts=>{let s=0;for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let k=0;k<n;k++,s++){const x=mix(a[0],b[0],k/n),y=mix(a[1],b[1],k/n),q=Math.floor(s/2)%3;box(x,y,1,1,q===0?"#2f5bd3":"#f85c12");box(x,y+1,1,1,q===1?"#2f5bd3":"#d4470a")}}};
  const knot=(x,y,dx,dy)=>{box(x-2,y-1,4,4,"#f85c12");box(x-1,y,2,2,"#2f5bd3");for(let i=-1;i<2;i++)box(x+dx*3+(dy?i*2:0)-(dx?0:0),y+dy*3+(dx?i*2+1:0),dx?2:1,dy?2:1,i?"#f85c12":"#2f5bd3")};
  const hang=(x,y,sw)=>{const pts=[[x,y]],n=6,len=L*.8;let X=x,Y=y;for(let i=1;i<=n;i++){const a=Math.sin(t*(sw?11:3)-i*.5)*(sw?.9:.25);X+=Math.sin(a)*len/n;Y=Math.min(floor-2,Y+Math.cos(a)*len/n);pts.push([X,Y])}strand(pts);knot(X,Y,0,1)};
  p.front=()=>{const[a,b]=R.m,mx=a-R.f*2,my=b-1,f=R.f;
    if(p.who==="both"){const d=Math.hypot(p.hx-mx,p.hy-my),sag=d<L?Math.sqrt(L*L-d*d)*.45:0,hum=sag<1?Math.sin(t*40)*.7:0,pts=[];for(let i=0;i<=10;i++){const k=i/10;pts.push([mix(mx,p.hx,k),Math.min(floor-1,mix(my,p.hy,k)+(sag+hum)*4*k*(1-k))])}strand(pts);strand([[mx,my],[mx-f*3,my+4]]);knot(mx-f*4,my+5,0,1)}
    else if(p.who==="R"){hang(mx,my,p.lap>0);strand([[mx,my],[mx-f*3,my+4]]);knot(mx-f*4,my+5,0,1)}
    else hang(p.hx,p.hy+2,false);
    if(p.who!=="R"){spr(FIST,Math.round(p.hx)-4,Math.round(p.hy)-3);if(p.who==="both")knot(p.hx+p.f*6,p.hy,p.f,0)}else if(!hand.on)spr(HAND,Math.round(p.hx)-4,Math.round(p.hy)-2)};
  Object.defineProperty(p,"grip",{get:()=>p.who!=="R"});
  if(o.hand){cap(R,"The rope! Even better.","runs back for the rope");cap(B,"Refereeing again.");return}
  cap(R,asked===B?"Took the rope. It was never his.":pick(["Her favorite game. Hold on tight.","Forget the ball. This."]),o.extra?"brings you a rope to pull. There’s a ball on the floor too":"brings you a rope to pull");cap(B,asked===B?"Handed it straight to Rosie.":pick(["Refereeing.","Staying out of this one."]))};

/* dinner: Rosie finishes hers, then his */
const dinner=()=>{const p={label:"Fill the bowls again",r:1,b:1,done:0,thief:false};const o=()=>budge(59),rx=()=>R.base-o()+22,bx=()=>B.base+o()-22;
  const chew=(d,c)=>{c.dip=1;c.crouch=.45;c.mouth=.25+.25*Math.sin(t*16);c.ears=-.2;if(Math.random()<.12)fx.push({s:"crumb",c:"#8f5520",x:d.px+d.f*20+rnd(4,-4),y:floor-6,vx:rnd(16,-16),vy:rnd(-10,-20),g:80,t:0,life:.6})};
  bring(p,(d,dt,c,g)=>{g.tail=1;g.wag=.8;if(p.t<.6){c.look=1;c.ears=1;return}
    if(p.r>0){if(!go(d,R.base-o(),dt,30,c,g))return;d.face=1;chew(d,c);if(d.p.dip>.7)p.r-=dt/2.2}
    else if(p.b>0){if(go(d,bx()-22,dt,48,c,g)){d.face=1;if(!p.thief){p.thief=true;cap(d,"Finished hers. Helping with his.","eats Welby’s dinner too");cap(B,pick(["Looking at you like you’ll fix it.","Would like to report a crime."]))}chew(d,c);if(d.p.dip>.7)p.b-=dt/1.5}else c.ears=.5}
    else{c.sit=1;c.look=1;c.tongue=p.done<1.6?1:0;c.mouth=.4}},
  (d,dt,c,g)=>{if(p.t<.6){c.look=1;c.ears=1;return}if(p.thief){g.tail=.2;g.wag=.1;if(go(d,d.base+o()+5,dt,20,c,g)){d.face=-1;c.sit=1;c.look=1;c.ears=-.5;c.tilt=.3}}else{g.tail=.6;g.wag=.5;if(go(d,d.base+o(),dt,26,c,g)){d.face=-1;chew(d,c);if(d.p.dip>.7)p.b-=dt/12}}});
  p.tick=dt=>{if(p.r<=0&&p.b<=0){p.done+=dt;if(p.done>6)clear()}};
  p.use=()=>{p.r=p.b=1;p.done=0;p.thief=false;cap(R,"Second dinner. Her best idea yet.");cap(B,"Eating faster this time.")};
  p.box=()=>[rx()-9,floor-9,bx()-rx()+18,11];p.hit=(x,y)=>y>floor-12&&(Math.abs(x-rx())<9||Math.abs(x-bx())<9);
  const bowl=(x,f,c1,c2)=>{const y=floor-fall(p.t);if(f>0){const h=Math.ceil(f*3);for(let i=0;i<h;i++)box(x-4+i,y-5-i,9-i*2,1,i%2?"#8f5520":"#a86a2c")}box(x-6,y-5,13,1,c2);box(x-6,y-4,13,2,c1);box(x-5,y-2,11,2,c1);box(x-6,y,13,1,c2)};
  p.front=()=>{bowl(rx(),p.r,"#ff62b1","#d43f8d");bowl(bx(),p.b,"#2f5bd3","#1e2a78")};
  cap(R,pick(["Best word there is.","No treat needed. This is the treat."]),"eats dinner");cap(B,"Eating like a gentleman.","eats dinner")};

/* the squirrel */
const SQ={sit:[".TTT.......","TTTTT......","TTtTT..T...","TT.TT.TTT..",".T.TTTTTeTN","..TTTTTTTT.","...TTTWWT..","...TTTTTT.."],run:[["TTT.....T..","TTTTTTTTTT.",".TTTTTTTeTN","...TTTTTTT.","..T..T..T.T"],["TTT.....T..","TTTTTTTTTT.",".TTTTTTTeTN","...TTTTTTT.","....TT.TT.."]]};
const squirrel=()=>{const p={label:"Scare the squirrel off",x:W+8,off:false,lost:0,face:-1};const spot=()=>W*.5;
  p.tick=dt=>{if(!p.off){if(p.x>spot()+1)p.x-=dt*74;else{p.sat=(p.sat||0)+dt;p.face=1;if(p.sat>2.6)p.use()}}else{p.x+=dt*92;if(p.x>W+40&&(p.lost+=dt)>1.5){cap(R,pick(["It got away. She’ll allow it.","Will be thinking about this for days."]));cap(B,pick(["Says it was this close.","Didn’t want it anyway."]));clear()}}};
  const hunt=lag=>(d,dt,c,g)=>{g.tail=1;g.wag=p.off?.8:0;if(p.off){c.ears=-.7;c.mouth=.7;go(d,W+30+lag,dt,58-lag*.3,c,g)}else{d.face=Math.sign(p.x-here(d))||1;c.ears=1;c.crouch=p.sat?.75:0;c.hush=1;c.look=0}};
  bring(p,hunt(0),hunt(8));
  p.use=()=>{if(p.off)return;p.off=true;p.face=1;cap(R,"No treat needed for squirrels.","chases the squirrel off the screen");cap(B,"Actually working as a team.","chases the squirrel too")};
  p.box=()=>[p.x-7,floor-10,14,11];p.hit=(x,y)=>Math.abs(x-p.x)<9&&y>floor-13;
  p.front=()=>{const run=p.off||!p.sat,s=run?SQ.run[Math.floor(t*12)%2]:SQ.sit,K={T:"#9a6a45",t:"#7a5032",W:"#f3e4d2",e:"#1a1a1a",N:"#1a1a1a"},tw=!run&&Math.sin(t*9)>.6?1:0,hop=run&&Math.floor(t*12)%2?1:0;s.forEach((r,j)=>[...r].forEach((q,i)=>{if(q!==".")dot(p.x+(i-5)*p.face,floor-s.length+1+j-hop-(tw&&i<5&&j<3?1:0),K[q])}))};
  cap(R,"SQUIRREL.","freezes and stares at a squirrel");cap(B,"SQUIRREL.","freezes too")};

/* bath time: Welby loves it, and the towel even more. Rosie is the worst husky. */
const bath=(asked)=>{const p={label:"Pop a bubble",b:[],next:0,foam:0,stage:0,dry:0,popped:0};const tx=()=>B.base;
  const later=(s,f)=>{if(p.stage===s-1){p.stage=s;p.at=p.t;f&&f()}};
  p.tick=dt=>{const soak=p.t-p.at;if(p.stage<2||p.b.length){p.next-=dt;if(p.stage===1&&p.next<0){p.next=rnd(.95,.5);p.b.push({x:tx()+rnd(18,-18),y:floor-13,r:Math.round(rnd(4.4,1.8)),v:rnd(13,7),w:rnd(6)})}for(const b of p.b){b.y-=b.v*dt;b.x+=Math.sin(t*2+b.w)*dt*5}p.b=p.b.filter(b=>b.y>-4&&!b.gone)}
    if(p.stage===1&&soak>7.5)later(2,()=>{cap(B,"Shaking off. Stand back.","hops out and shakes off")});
    if(p.stage===2&&soak>1.7)later(3,()=>{p.dry=3.6;p.label="Dry Welby some more";thing.setAttribute("aria-label",p.label);cap(B,pick(["Towel time. The best part.","This is why he does baths."]),"gets dried off with a towel")});
    if(p.stage===3&&(p.dry-=dt)<0)later(4,()=>{cap(B,"Clean. For now.");cap(R,"Is it over?")});
    if(p.stage===4&&soak>1.2)clear()};
  bring(p,(d,dt,c,g)=>{g.tail=.1;g.wag=.1;c.ears=-.9;if(p.t<.35){c.look=1;return}if(go(d,3,dt,78,c,g)){d.face=1;c.look=1;c.crouch=.6;c.eyes=p.stage===2?1:0}},
  (d,dt,c,g)=>{g.tail=1;g.wag=1;d.face=-1;
    if(p.stage===0){c.look=p.t<.5?1:0;c.ears=1;if(p.t>.7){c.y=p.t<1?.75:0;c.ride=1}if(p.t>1.25)later(1)}
    else if(p.stage===1){c.ride=1;c.look=1;c.eyes=Math.sin(t*.8)>-.5?1:0;c.mouth=.45;c.ears=-.1;c.tilt=.25*Math.sin(t*1.4);if(Math.random()<dt*.5)puff(d,"heart")}
    else if(p.stage===2){g.shake=1;g.body=p.t-p.at>.35?1:0;c.ears=.4;c.look=1;c.eyes=1;if(g.body&&Math.random()<.8)fx.push({s:"crumb",c:"#7cc0f0",x:d.px+rnd(16,-16),y:d.py-14-rnd(10),vx:rnd(70,-70),vy:rnd(-46,-10),g:90,t:0,life:.8})}
    else if(p.stage===3){g.body=.9;c.look=1;c.eyes=1;c.mouth=.6;c.ears=.2;c.tilt=.35*Math.sin(t*5);if(Math.random()<dt*1.4)puff(d,"heart")}
    else{c.look=1;c.mouth=.6;c.ears=.6}});
  p.use=()=>{if(p.stage===3){p.dry=Math.min(7,p.dry+2);puff(B,"heart")}else if(p.b.length)pop(p.b[p.b.length-1])};
  const pop=b=>{b.gone=true;p.popped++;for(let k=0;k<6;k++)fx.push({s:"crumb",c:k%2?"#ff8fb1":"#7cc0f0",x:b.x,y:b.y,vx:rnd(26,-26),vy:rnd(16,-26),g:30,t:0,life:.45})};
  p.box=()=>[tx()-21,floor-(p.stage>1?30:14),42,p.stage>1?31:15];
  p.hit=(x,y)=>{const b=p.b.find(b=>Math.hypot(x-b.x,y-b.y)<b.r+3);p.aim=b;return!!b||(p.stage===3&&Math.abs(x-tx())<20&&y>floor-32)};p.press=()=>{p.aim?pop(p.aim):p.use()};
  const tubUp=()=>p.stage>=2?Math.min(60,Math.round((p.t-p.at)*(p.stage>2?999:70))):-fall(p.t)*-1;
  p.back=()=>{const y=floor-tubUp();if(p.stage<3){box(tx()-20,y-13,40,2,"#9db4ea");box(tx()-18,y-11,36,3,"#cfe8fb")}};
  p.front=()=>{const x=tx(),y=floor-tubUp();if(p.stage<3){box(x-21,y-12,42,2,"#2f5bd3");box(x-19,y-10,38,8,"#fff");box(x-20,y-10,1,6,"#2f5bd3");box(x+19,y-10,1,6,"#2f5bd3");box(x-19,y-4,1,2,"#2f5bd3");box(x+18,y-4,1,2,"#2f5bd3");box(x-18,y-2,36,1,"#2f5bd3");box(x-15,y-1,4,2,"#f5b400");box(x+11,y-1,4,2,"#f5b400");
      if(p.stage===1){for(let i=-18;i<18;i+=4)box(x+i,y-14-(Math.sin(i+t*2)>.2?1:0),4,3,i%8?"#eaf6ff":"#fff");const[a,b]=B.m;box(a-4,b-14,8,3,"#eaf6ff");box(a-2,b-16,5,2,"#fff");box(a-4,b-12,9,1,"#b9e0fb")}}
    for(const b of p.b){const n=b.r*8;for(let k=0;k<n;k++){const q=k/n*Math.PI*2;dot(b.x+Math.cos(q)*b.r,b.y+Math.sin(q)*b.r,k<n/2?"#7cc0f0":"#ff8fb1")}}
    if(p.stage===3){const s=Math.round(Math.sin(t*13)*3),X=B.px-B.f*3+s,Y=B.py-20;for(let i=0;i<20;i++){const h=9+(i%5===0?1:0),dy=Math.round(Math.abs(i-9.5)*.18);box(X-10+i,Y+dy,1,h,i%5<2?"#ff8fb1":"#ffe3ec");box(X-10+i,Y+dy,1,1,"#f3a5bf");box(X-10+i,Y+dy+h,1,1,"#f3a5bf")}box(X-11,Y+2,1,8,"#f3b8cc");box(X+10,Y+2,1,8,"#f3b8cc")}};
  cap(R,asked===R?"Absolutely not.":pick(["Worst husky. Hates getting wet.","Left the moment she heard it."]),"runs and hides at the edge of the screen");cap(B,asked===R?"Nobody asked him. He got in anyway.":pick(["His favorite word.","Already in the tub."]),"gets in the bath")};

/* bed: Rosie on her back with her legs everywhere, Welby in a doughnut */
const bedtime=()=>{const at=d=>d.base+(d===R?-1:1)*budge(49),p={label:"Poke the sleeping dogs",z:1.5};const down=d=>d.p.nap>.5;
  bring(p,(d,dt,c,g)=>{g.tail=.2;g.wag=0;d.face=1;if(!go(d,at(d),dt,30,c,g))return;d.face=1;if(p.t<.5){c.look=1;c.ears=.8;return}c.ride=1;if(p.t<1.4){c.lie=1;c.eyes=1;return}c.lie=1;c.nap=1;c.ride=2;c.eyes=d.s.peek>0?0:1;d.s.peek=(d.s.peek||0)-dt},
  (d,dt,c,g)=>{g.tail=.3;g.wag=0;const q=p.t-.5;if(q<0){c.look=1;c.ears=.8;return}c.ride=1;if(q<2.9){const k=Math.floor(q/.48);d.face=k%2?1:-1;d.x+=(at(d)-d.base+Math.sin(q/.96*Math.PI*2)*6-d.x)*Math.min(1,dt*10);g.run=.7;c.head=-.7;c.crouch=q>2.4?.8:.15;return}d.x+=(at(d)-d.base-d.x)*Math.min(1,dt*8);d.face=-1;c.lie=1;c.nap=q>3.2?1:0;c.ride=c.nap?1.6:1;c.eyes=d.s.peek>0?0:1;d.s.peek=(d.s.peek||0)-dt});
  p.poke=d=>{if(!down(d))return;d.s.peek=1.8;cap(d,d===R?pick(["Opened one eye. Moved nothing.","Too comfortable to lick you."]):pick(["Opened one eye. Still a doughnut.","Not biting you. Too sleepy."]))};
  p.use=()=>p.poke(pick(dogs));p.hit=()=>false;p.box=()=>[at(R)-24,floor-14,at(B)-at(R)+46,16];
  p.tick=dt=>{if(!still&&down(R)&&(p.z-=dt)<0){p.z=1.3;const d=pick(dogs);if(down(d))puff(d,"zzz",d.px+d.f*14,d.py-14)}if(p.t>45){cap(R,"Slept wonderfully. Refuses to get up early.");cap(B,"Up. Mostly.");clear()}};
  const bed=(d,w,c1,c2,back)=>{const x=at(d),y=floor-fall(p.t);if(back){box(x-w,y-7,w*2,4,c2);box(x-w+2,y-8,w*2-4,1,c2);box(x-w+3,y-5,w*2-6,3,"#fff4e2")}else{box(x-w-1,y-3,w*2+2,3,c1);box(x-w,y,w*2,1,c2);box(x-w-1,y-5,3,3,c1);box(x+w-2,y-5,3,3,c1);for(let i=-w+4;i<w-3;i+=7)box(x+i,y-2,1,1,c2)}};
  p.back=()=>{bed(R,24,"#ff62b1","#d43f8d",true);bed(B,20,"#2f5bd3","#1e2a78",true)};p.front=()=>{bed(R,24,"#ff62b1","#d43f8d");bed(B,20,"#2f5bd3","#1e2a78")};
  cap(R,pick(["On her back. Legs everywhere.","This is how she sleeps. Every time."]),"flops onto her bed, belly up");cap(B,pick(["Three circles, then doughnut.","One perfect doughnut."]),"circles three times and curls up in his bed")};

/* zoomies: one dog tears around for no reason. The other joins in or waits it out. */
const ZOOM=/\bzoom(ies?|s|ing)?\b/;
const zoomies=asked=>{const a=asked||pick(dogs),b=a===R?B:R,join=!asked&&!still&&Math.random()<.55,p={label:"Set off more zoomies",laps:still?1:Math.floor(rnd(7,4)),over:0};
  const speed=()=>(W*.85+30)*(still?.4:1);
  const wait=(d,o,c,g)=>{d.face=Math.sign(here(o)-here(d))||d.face;c.sit=1;c.ears=Math.abs(here(o)-here(d))<40?-.5:.6;c.look=o.s.n===undefined&&Math.sin(t*2)>0?1:0;g.tail=.4;g.wag=.2};
  const zoom=lag=>(d,dt,c,g)=>{const s=d.s,o=d===R?B:R;if(s.n===undefined){s.n=0;s.lag=lag;s.dir=d.face;s.wind=.45}
    if((s.lag-=dt)>0){wait(d,o,c,g);return}
    if((s.wind-=dt)>0){d.face=s.dir;c.crouch=.9;c.pitch=-.7;c.ears=-.6;c.mouth=.5;g.tail=1;g.wag=1;g.body=.6;return}
    if(s.n<p.laps){d.face=s.dir;d.x+=s.dir*speed()*dt;g.run=1.2;g.tail=.7;c.ears=-1;c.mouth=.8;c.crouch=.3;const near=(here(o)-here(d))*s.dir;if(!join&&near>-4&&near<34)c.y=1.15;
      if(!still&&Math.random()<.7)fx.push({s:"crumb",c:"#cdbfae",x:here(d)-s.dir*rnd(20,12),y:floor-1,vx:-s.dir*rnd(20,6),vy:rnd(-6,-18),g:60,t:0,life:.45});
      if(s.dir>0?here(d)>W+36:here(d)<-36){s.n++;if(Math.random()<.5)d.x=(s.dir>0?-36:W+36)-d.base;else s.dir*=-1}return}
    if(!go(d,d.base,dt,58,c,g)){c.mouth=.6;return}
    d.face=d===R?1:-1;s.done=(s.done||0)+dt;c.mouth=.55+.35*Math.sin(t*16);c.look=1;c.ears=-.2;if(s.done>.7)c.lie=1;g.tail=.7;g.wag=.4};
  bring(p,a===R||join?zoom(a===R?0:.7):(d,dt,c,g)=>wait(d,B,c,g),a===B||join?zoom(a===B?0:.7):(d,dt,c,g)=>wait(d,R,c,g));
  p.tick=dt=>{const d=join?b:a;if((a.s.done||0)>.05&&!p.said){p.said=true;cap(a,pick(["All better now.","Feels great. Explains nothing.","Done. Until the next one."]))}if((d.s.done||0)>3&&(a.s.done||0)>3)clear()};
  p.use=()=>{for(const d of dogs)if(d.s.n!==undefined){d.s.n=0;d.s.done=0}p.said=false};p.hit=()=>false;p.box=()=>[here(a)-20,floor-30,40,32];p.front=()=>{};
  cap(a,a===R?pick(["No treat needed. No reason, either.","Nobody started this."]):pick(["Something came over him.","Nobody started this."]),"gets the zoomies and tears around the screen");
  cap(b,join?pick(["Joined in. Doesn’t know why.","Caught it too."]):b===B?pick(["Staying very still until it’s over.","Nearly got run over."]):pick(["Judging him.","Would like it noted she’s sitting."]),join?"catches the zoomies too":"sits and waits for it to pass")};

/* left alone, they fall asleep. Come back and they jump up. Never while you're holding a treat, or with motion paused. */
const IDLE=45e3,AWAY=15e3;let lastAct=performance.now(),woke=-1e4,left=0,mx=-1,my=-1;
const hush=(d,s)=>{(d===R?$("#cr"):$("#cw")).textContent=s};   /* a caption that isn't read out, since nobody asked for it */
const doze=already=>{const spot=d=>d.base+(d===R?-1:1)*budge(47),p={label:"Wake them up",snooze:true,z:1.2};
  bring(p,(d,dt,c,g)=>{g.tail=.2;g.wag=0;if(!go(d,spot(d),dt,30,c,g))return;d.face=1;const q=p.t;if(q<.4)return;if(q<1.7){c.head=.7;c.mouth=q<1.4?1:.2;c.eyes=1;c.ears=-.6;return}c.lie=1;c.eyes=1;if(q>2.6)c.nap=1},
  (d,dt,c,g)=>{g.tail=.3;g.wag=0;const q=p.t-1.6;if(q<0){c.eyes=Math.sin(p.t*4)>.2?1:0;c.head=-.3*p.t;return}if(q<2.9){const k=Math.floor(q/.48);d.face=k%2?1:-1;d.x+=(spot(d)-d.base+Math.sin(q/.96*Math.PI*2)*6-d.x)*Math.min(1,dt*10);g.run=.7;c.head=-.7;c.crouch=q>2.4?.8:.15;return}d.x+=(spot(d)-d.base-d.x)*Math.min(1,dt*8);d.face=-1;c.lie=1;c.nap=q>3.2?1:0;c.eyes=1});
  p.tick=dt=>{if(p.t>5&&(p.z-=dt)<0){p.z=1.4;const d=pick(dogs);puff(d,"zzz",d.px+d.f*14,d.py-14)}};
  p.use=()=>rouse();p.hit=()=>false;p.box=()=>[R.base-22,floor-14,B.base-R.base+44,16];p.front=()=>{};
  if(already){p.t=9;for(const d of dogs){d.x=spot(d)-d.base;d.face=d===R?1:-1;Object.assign(d.p,REST,{lie:1,nap:1,eyes:1})}}
  hush(R,"Asleep. Legs everywhere.");hush(B,"Asleep. One perfect doughnut.")};
const rouse=()=>{if(!prop||!prop.snooze)return;clear();woke=performance.now();for(const d of dogs)start(d,{g:G({tail:1,wag:1,hold:.4,bang:d===B?.3:0}),keys:[{dt:.16,lie:.8,look:1,ears:1},{dt:.16,crouch:.7,ears:1},{dt:.2,y:d===R?.7:.55,ears:1,mouth:.5},{dt:.16,crouch:.4,ears:.6},{dt:.9,look:1,ears:.7,mouth:.5}]});
  hush(R,pick(["You’re back. Did you bring a treat?","Wasn’t asleep. Resting her legs."]));hush(B,pick(["Was awake the whole time.","Guarding. With his eyes closed."]))};
const act=e=>{if(e&&e.type==="pointermove"){if(e.clientX===mx&&e.clientY===my)return;mx=e.clientX;my=e.clientY}lastAct=performance.now();if(prop&&prop.snooze&&!prop.wait)rouse()};
for(const e of["pointermove","pointerdown","keydown","wheel","scroll"])addEventListener(e,act,{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(document.hidden){left=Date.now();return}const gone=left&&Date.now()-left>AWAY;left=0;lastAct=performance.now();
  if(gone&&!treat&&!still&&Brain.ready&&!teach.open){clear();for(const d of dogs)d.play=null;doze(true);const p=prop;p.wait=true;setTimeout(()=>{p.wait=false;if(prop===p)rouse()},1600)}});

/* teaching a trick: a made-up word and up to three moves. The model really practices it, here in the page (see learn in model.js). */
const teach=$("#teach"),MOVES={
  Sit:[[{dt:.3,sit:1,ears:.4},{dt:.5,sit:1,ears:.5,look:1}]],"Lie down":[[{dt:.3,crouch:.6},{dt:.6,lie:1,ears:-.2}]],"Stand tall":[[{dt:.3,pitch:1,paw:.5,ears:.6},{dt:.6,pitch:1,paw:.8,look:1,mouth:.4,ears:.6}],{pawOsc:.4}],
  Bow:[[{dt:.3,pitch:-.9,ears:.5},{dt:.6,pitch:-1,look:1,mouth:.5,ears:.6}]],Paw:[[{dt:.25,sit:1,paw:.8,look:1},{dt:.6,sit:1,paw:.8,look:1,mouth:.4,ears:.5}],{pawOsc:.6}],"Tilt head":[[{dt:.4,tilt:.9,look:1,ears:.6},{dt:.4,tilt:-.9,look:1,ears:.6}]],
  Jump:[[{dt:.2,crouch:.9,ears:-.3},{dt:.3,y:.9,ears:.8,mouth:.5}]],Spin:[[{dt:.3,spin:.5,ears:.4},{dt:.3,spin:1,ears:.4,mouth:.4}],{run:.5}],Flip:[[{dt:.28,y:.95,rot:.45,ears:.8},{dt:.28,y:.4,rot:1,ears:.6}],{star:.6}],
  "Roll over":[[{dt:.3,lie:1,roll:.6},{dt:.7,lie:1,roll:1,mouth:.6,paw:.5,ears:-.5}],{heart:.4}],Bark:[[{dt:.14,mouth:1,head:.5,ears:.9},{dt:.16,mouth:.1,head:.2,ears:.7}],{bang:.6}],Howl:[[{dt:.3,sit:1,head:.8,mouth:.7,ears:-.6},{dt:.9,sit:1,head:1,mouth:.9,eyes:1,ears:-.7}],{note:.9}]};
const routine=names=>{const keys=[],g={tail:.7,wag:.7,hold:.4};let spin=0,rot=0;for(const n of names){const[ks,set={}]=MOVES[n];for(const q of ks)keys.push({...q,spin:spin+(q.spin||0),rot:rot+(q.rot||0)});if(n==="Spin")spin++;if(n==="Flip")rot++;for(const k in set)g[k]=Math.max(g[k]||0,set[k])}
  keys.push({dt:.4,look:1,mouth:.5,ears:.5,spin,rot});while(keys.length<7)keys.push({spin,rot});return{keys,g}};
let tricks=[],picked=[],lesson=0;const KEEP=3,SHELF="ss-dog-tricks";
const store=()=>{try{localStorage.setItem(SHELF,JSON.stringify(tricks.map(w=>[w,Brain.taught.get(w)])))}catch(e){}};
const shelf=()=>{const row=$("#mine"),list=$("#known");row.textContent="";list.textContent="";$("#knownh").hidden=$("#mineh").hidden=!tricks.length;
  for(const w of tricks){const b=document.createElement("button");b.type="button";b.textContent=b.dataset.t=w;const l=document.createElement("li");l.append(b);row.append(l);
    const li=document.createElement("li"),f=document.createElement("button"),n=document.createElement("span");n.textContent=w;f.type="button";f.textContent="Forget";f.setAttribute("aria-label",`Forget ${w}`);f.addEventListener("click",()=>{Brain.taught.delete(w);tricks=tricks.filter(q=>q!==w);store();shelf();$("#word").focus()});li.append(n,f);list.append(li)}};
const remember=()=>{try{for(const[w,q]of JSON.parse(localStorage.getItem(SHELF)||"[]").slice(0,KEEP))if(/^[a-z]{2,14}$/.test(w)&&Brain.recall(w,q))tricks.push(w)}catch(e){}shelf()};
const chips=()=>{for(const b of teach.querySelectorAll("#moves button")){const i=picked.indexOf(b.dataset.m);b.setAttribute("aria-pressed",i>-1);b.firstElementChild.textContent=i>-1?i+1:""}};
for(const m in MOVES){const b=document.createElement("button"),i=document.createElement("i");b.type="button";b.dataset.m=m;b.append(i," "+m);b.addEventListener("click",()=>{const k=picked.indexOf(m);if(k>-1)picked.splice(k,1);else if(picked.length<3)picked.push(m);else{$("#oops").textContent="Three moves is the limit. They’re dogs.";return}$("#oops").textContent="";chips()});$("#moves").append(b)}
$("#teachb").addEventListener("click",()=>{if(!Brain.ready)return;picked=[];$("#word").value="";$("#oops").textContent="";chips();teach.showModal()});
$("#teachx").addEventListener("click",()=>teach.close());teach.addEventListener("click",e=>{if(e.target===teach)teach.close()});
$("#lesson").addEventListener("submit",e=>{e.preventDefault();const w=$("#word").value.trim().toLowerCase(),no=s=>{$("#oops").textContent=s};
  if(!/^[a-z]{2,14}$/.test(w)){no(w?"One word, just letters.":"They need a word to listen for.");$("#word").focus();return}
  if(/^(rosie|welby|welbie)$/.test(w)){no("That one’s taken. By a dog.");$("#word").focus();return}
  if(!picked.length){no("Pick at least one move.");return}
  const tries=Brain.learn(w,routine(picked));tricks=tricks.filter(q=>q!==w);tricks.push(w);let lost=null;if(tricks.length>KEEP){lost=tricks.shift();Brain.taught.delete(lost)}store();shelf();teach.close();practice(w,tries,lost)});
/* three real tries from the practice run: before any, early on, and at the end */
const practice=(w,tries,lost)=>{clear();const me=++lesson,snack=treat;stage.scrollIntoView({block:"nearest",behavior:still?"auto":"smooth"});let at=600;
  const say1=["Try 1. Never heard of it.","Try 2. Getting closer.",lost?`Got it. Forgot “${lost}” to make room.`:`Got it. Knows “${w}” now.`];
  tries.forEach((sc,i)=>{setTimeout(()=>{if(me!==lesson)return;lastAct=performance.now();lastTalk=t;words(w);start(B,sc);cap(B,say1[i],describe(B,sc));
    if(snack&&treat){start(R,sc);cap(R,["Try 1. Watching the treat.","Try 2. For the treat.","Learned it. Pay up."][i],describe(R,sc))}else{const n=sc.keys.reduce((s,q)=>s+q.dt,0);R.face=1;start(R,{g:G({tail:.4,wag:.2,hold:1}),keys:[{dt:.35,sit:1,ears:.6},{dt:n*.5,sit:1,ears:.6,tilt:i?.3:0},{dt:n*.5,sit:1,ears:.6,look:i===2?1:0}]});if(!i)cap(R,"Would learn it for a treat.");else if(i===2)cap(R,"Saw all that. Still wants a treat first.")}},at);at+=sc.keys.reduce((s,q)=>s+q.dt,0)*1e3*(1+Math.round(Math.max(0,Math.min(1,sc.g.rep||0))*2))+1500})};

/* which word brings which thing. After the listed words, the model can add ones that mean nearly the same. */
const THINGS=[
  [/\b(squirrels?|chipmunks?|rabbits?|bunny|bunnies|raccoons?)\b/,squirrel,["squirrel","rabbit","raccoon"],.77],
  [/\bplay ?time\b|^(let'?s |go |wanna |want to |time to )?play( with me)?\W*$/,play,[],9],
  [/\b(tug(s|ging)?|ropes?|toys?|pull(ing)?)\b/,tug,["rope","ropes"],.9],
  [/\b(balls?|fetch|throw|catch|tennis)\b/,playBall,["ball","tennis","soccer","baseball","basketball"],.74],
  [/\b(bath(s|e|time|tub)?|shower|soapy?|shampoo|bubbles?|scrub|towel|muddy|dirty|stinky|smelly)\b/,bath,["bath","shower","soap","shampoo"],.74],
  [/\b(dinner|breakfast|lunch|supper|hungry|food|kibble|eat|meal|feed|bowl)\b/,dinner,["breakfast","dinner","lunch","meal"],.65],
  [/\b(bed(time)?|sleep(y|ing)?|asleep|naps?|napping|tired|snooze|good ?night)\b/,bedtime,["sleep","nap","bedtime","asleep"],.74]];
const thingFor=low=>{const hit=THINGS.find(q=>q[0].test(low));if(hit)return hit[1];let best=null,top=0;for(const w of low.match(/[a-z]{3,}/g)||[])for(const q of THINGS){const s=Brain.near(w,q[2])-q[3];if(s>top){top=s;best=q[1]}}return best};

/* the worst husky: no snow, no rain, no heat */
const FUSS=[[/\b(snow(y|ing|ball)?|cold|freez(e|ing)|winter|icy?|blizzard)\b/,["A husky who hates snow. Yes, really.","Worst husky ever."],"shivers",{shake:.3,body:.6},{crouch:.7}],[/\b(rain(y|ing)?|wet|swim(ming)?|water|puddles?|storm)\b/,["One wet paw. Done for the day.","Worst husky ever."],"shakes off imaginary water",{shake:.9,body:.9},{crouch:.2,eyes:1}],[/\b(hot|heat|summer|sunny)\b/,["Too hot. Also too cold. Also too wet.","Worst husky ever."],"flops down and pants",{},{lie:1,mouth:.7}]];
const fuss=low=>{const f=FUSS.find(q=>q[0].test(low));if(!f)return false;start(R,{g:G({tail:.1,wag:0,hold:.5,...f[3]}),keys:[{dt:.3,ears:-.8},{dt:.3,ears:-.9,look:1,...f[4]},{dt:1.5,ears:-.9,look:1,...f[4]},{dt:.4,ears:-.4,look:1}]});cap(R,pick(f[1]),f[2]);return true};

/* some things aren't up to the model: tails stop, dogs squat, and Welby lifts a leg to pee. Rosie doesn't need a treat for this one. */
const SKATE=/\b(kick[ -]?flips?|ollies?|skate(s|board|boards|boarding|r)?)\b/;
const kickflip=d=>{const m=W<170?.12:.72,on=o=>({ride:1,...o});
  start(d,{g:G({tail:.8,wag:.5,hold:.5,star:.5}),keys:[{dt:.75,bx:0,ears:.8,head:-.4},{dt:.14,crouch:.7},{dt:.16,...on({y:.3})},{dt:.14,...on({crouch:.6})},{dt:.65,...on({x:.4*m,crouch:.25,ears:-.5})},{dt:.16,...on({x:.5*m,crouch:1})},{dt:.38,...on({x:.68*m,y:1.3,by:.68,flip:.5,ears:.8,mouth:.6})},{dt:.38,...on({x:.86*m,flip:1,crouch:.7})},{dt:.3,...on({x:.96*m,flip:1,ears:-.3})},{dt:.9,...on({x:m,flip:1,look:1,ears:.6,mouth:.6})},{dt:.16,x:m,flip:1,y:.25},{dt:.16,x:m,flip:1,bx:.25,crouch:.4},{dt:.9,x:m,flip:1,bx:2.2,look:1,mouth:.5,ears:.5}]},{board:d===R?["#ff62b1","#1e2a78"]:["#2f5bd3","#ffd92e"]});d.from.bx=-1.2;
  cap(d,d===R?pick(["Secretly great at this.","For a skateboard, she’ll listen.","Landed it. Wants a treat now."]):pick(["Landed it.","Never had a lesson.","Has been practicing."]),"does a kickflip on a skateboard")};
/* the board from the side: deck and wheels on the ground, or turning over its long edge in the air */
const board=(d,X,p)=>{const[deck,wheel]=d.play.o.board,x=X+Math.round(p.bx*(W*.32+18))*d.f,y=floor-2-Math.round(p.by/1.7*Math.max(12,floor-33)),a=Math.max(0,Math.min(1,(p.flip-.17)/.66))*Math.PI*2,h=Math.round(Math.abs(Math.sin(a))*3),w=Math.round(Math.cos(a)*2)||1;
  cx.fillStyle=wheel;if(h<3||Math.sin(a)<0)for(const q of[-9,8])cx.fillRect(x+q,w>0?y+1:y+w,2,2);
  cx.fillStyle=h&&Math.sin(a)>0?"#1a1a1a":deck;cx.fillRect(x-13,y-h,26,h*2+1);cx.fillStyle=deck;if(h){cx.fillRect(x-13,y+(Math.sin(a)>0?h:-h),26,1);cx.fillRect(x-14,y-h+1,28,h*2-1)}else{cx.fillRect(x-15,y-w/Math.abs(w),2,1);cx.fillRect(x+13,y-w/Math.abs(w),2,1)}
  if(h&&Math.sin(a)>0){cx.fillStyle="#1a1a1a";cx.fillRect(x-13,y-h+1,26,Math.max(1,h*2-1))}};
const POTTY=/\b(pee(s|d|ing)?|wee|piddle|tinkle|potty|poo|poops?|pooped|pooping)\b/,PEE=/\b(pee(s|d|ing)?|wee|piddle|tinkle)\b/;
const potty=(d,lift)=>{const k=lift?"cock":"squat",go=o=>({[k]:1,hush:1,...o});
  start(d,{g:G({tail:.6,wag:0,hold:.3}),keys:[{dt:.45,hush:1,head:-.9,ears:.3},{dt:.3,hush:1,head:-.9,ears:.3},{dt:.4,...go({ears:-.1})},{dt:.7,...go({ears:-.1})},{dt:.15,...go({look:1,ears:-.4})},{dt:1.3,...go({look:1,ears:-.4})},{dt:.15,...go({look:1,eyes:1,ears:-.4})},{dt:.5,...go({look:1,eyes:1,ears:-.4})},{dt:.35,look:1,ears:.3},{dt:.5,look:1,mouth:.5,ears:.5}]});
  cap(d,d===R?pick(["Didn’t need a treat for that.","Some privacy, please.","Finally, a good idea."]):lift?pick(["That’s his spot now.","Marked it. It’s his.","Aim: questionable."]):pick(["Holding eye contact the whole time.","Some privacy, please.","You asked."]),lift?"lifts his leg":"squats")};
/* "big stretch", "biiiig stretch", "BIG STREEETCH!": front half, back half, shake. The more letters, the longer it goes. On a phone they back up first, to have room. */
const squash=s=>s.replace(/([a-z])\1+/g,"$1"),STRETCH=/\b(big(er|est)?|huge|giant|long(er|est)?|mega|masive|enormous|super|good)\W*(\w+\W+)?stret?ch(es|y|ies|ing)?\b|\bstret?ch(es|ing)?\W+(real(y)? |so |super |extra )?(big|long|far)\b/;
const bigStretch=raw=>{const low=raw.toLowerCase(),q=squash(low);if(!STRETCH.test(q)&&!(/\bstret?ch\b/.test(q)&&/([a-z])\1\1/.test(low)))return 0;
  return 1+Math.min(10,low.length-q.length+(/\b[A-Z]{3,}\b/.test(raw)?2:0)+(raw.match(/!/g)||[]).length)};
const stretch=(d,n)=>{const k=n/11,L=.75+k*.75,g=G({tail:.35,wag:.2,hold:.4}),far=W<130?-.5:0,low={x:far,pitch:-1,long:L,ears:-.5},back={x:far*.45,trail:1,long:L*.8,head:.9,ears:-.6,eyes:1,pitch:.12};
  start(d,{g,keys:[{dt:.3,look:1,ears:.6,x:far*.5},{dt:.9+k*.4,...low,eyes:.6},{dt:.35,...low,eyes:1,mouth:1,head:.8},{dt:.9+k*2.6,...low,long:L*1.12,eyes:1,mouth:1,head:1},{dt:.35,...low,eyes:1,head:.3},
    {dt:.7,...back},{dt:.7+k*1.6,...back,long:L},{dt:.35,ears:.2,at(){g.body=1;g.shake=.8}},{dt:.65,look:1,eyes:1,ears:.3,at(){g.body=g.shake=0;g.tail=g.wag=.9}},{dt:.5,look:1,mouth:.6,ears:.6}]});
  cap(d,d===R?pick(["Didn’t need a treat for that one.","She was going to anyway.","Worst husky. Best stretch."]):pick(["Longer than he looks.","Felt that one in his tail.","That was overdue."]),`does a ${n>6?"very, very ":n>2?"very ":""}long stretch, front legs and then back legs, and shakes it off`)};
const speak=raw=>{const s=raw.trim();if(!s||!Brain.ready)return;lastTalk=t;words(s);const low=s.toLowerCase(),r=/\brosie\b/.test(low),w=/\bwelb(y|ie)\b/.test(low),all=r===w,cmd=s.replace(/\b(rosie|welby|welbie)\b/gi," ").replace(/^[\s,]+|[\s,]+$/g,"")||"come here";
  clear();lesson++;const own=(cmd.toLowerCase().match(/[a-z]+/g)||[]).some(q=>Brain.taught.has(q));   /* a word you taught them beats everything else */
  if(!own&&ZOOM.test(low)){zoomies(all?null:r?R:B);return}
  if(!own&&SKATE.test(low)){if(all||w)setTimeout(()=>kickflip(B),140);else cap(B,"Watching. Taking notes.");if(all||r)setTimeout(()=>kickflip(R),all?520:140);else cap(R,"Watching. Unimpressed.");return}
  const long=!own&&bigStretch(cmd);if(long){if(all||w)setTimeout(()=>stretch(B,long),140);else cap(B,"Watching. Getting ideas.");if(all||r)setTimeout(()=>stretch(R,long),all?480:140);else cap(R,"Watching. Yawning.");return}
  if(!own&&POTTY.test(low)){if(all||w)setTimeout(()=>potty(B,PEE.test(low)),140);else cap(B,"Looking away, politely.");if(all||r)setTimeout(()=>potty(R),all?420:140);else cap(R,"Looking away, politely.");return}
  const item=!own&&thingFor(cmd.toLowerCase());if(item){item(all?null:r?R:B);return}
  if(all||w){sinceBite++;const sc=Brain.think(cmd),grumpy=(sc.g.tail<.12&&sc.keys.some(k=>k.ears<-.7))||/\bbit(e|es|ing)\b/.test(low),off=!own&&leaves(sc.g)>.5,risk=told<2||own?0:off?.05:treat?.05:sinceBite>7?.6:grumpy?.3:.13;told++;
    setTimeout(()=>{if(Math.random()<risk)bite();else if(off){sc.keys[sc.keys.length-1].at=()=>cap(B,pick(sc.g.star>.5?["And he’s back. Ta-da.","Reappeared. Missed you.","Won’t say how he did it."]:["Back. Nobody said how long.","Came back. Missed you.","That was long enough."]));start(B,sc);cap(B,pick(sc.g.star>.5?["Vanished. No assistant.","Gone. Might come back.","He’s not here right now."]:["Left. You said so.","Gone. Might come back.","He’s not here right now."]),describe(B,sc))}else{start(B,sc);cap(B,pick(["Did it. No questions asked.","Obeyed, more or less.","His own take on that.","Happy to help.","Nailed it, he thinks."]),describe(B,sc))}},140)}
  else cap(B,"Not his problem.");
  if(all||r){const food=/\b(treats?|cookies?|biscuits?|cheese|bacon|food|dinner|snacks?|chicken)\b/.test(low);setTimeout(()=>{
    if(treat){const sc=Brain.think(cmd+"!",.05);start(R,sc);cap(R,pick(["Suddenly an excellent listener.","Did it for the treat.","Amazing what a biscuit can do."]),describe(R,sc))}
    else if(own){start(R,Brain.think("what"));cap(R,"Knows this one. Wants a treat first.","tilts her head")}
    else if(leaves(Brain.think(cmd).g)>.5)lick(pick([cmd.length<19?`Heard “${cmd}”. Came closer.`:"Heard you. Came closer.","Not going anywhere.","Could be bribed to go."]))
    else if(fuss(low)){}
    else if(food){start(R,Brain.think("treat"));cap(R,"Heard that word. Would like to see it.")}
    else{const n=Math.random();n<.56?lick():n<.76&&!R.x&&all?kissWelby():(start(R,Brain.think(pick(["lie down","sniff","what","yawn"]))),cap(R,pick(["Busy. Do you have a treat?","Pretending not to hear you.","Not without a treat."])))}},all?420:140)}
  else cap(R,"Not listening. Wasn’t going to anyway.")};
const labels=()=>{const v=held();$("#br").setAttribute("aria-label",v?"Give Rosie the treat":"Pet Rosie");$("#bw").setAttribute("aria-label",v?"Give Welby the treat":"Pet Welby")};
const setTreat=v=>{treat=v;const b=$("#treat");b.classList.toggle("is-on",v);if(v)clear();labels();b.lastElementChild.textContent=v?"Put it back":"Grab a treat";say.placeholder=v?"Now tell them what to do":"Say something to the dogs";if(v){if(hand.y<0||hand.x<0){hand.x=W/2;hand.y=floor-34}cap(R,"You have her full attention.");cap(B,"Has also noticed the treat.")}else{cap(R,"Back to not listening.");cap(B,"Listening.")}};
const give=d=>{setTreat(false);const o=d===R?B:R;start(d,{g:G({tail:1,wag:1,heart:.7,hold:.3}),keys:[{dt:.18,look:1,mouth:1,head:.6,ears:.6},{dt:.1,look:1,at(){for(let k=0;k<8;k++)fx.push({s:"crumb",c:COL.T,x:d.px+d.f*9+rnd(5,-5),y:d.py-16,vx:rnd(20,-20),vy:rnd(-12),g:70,t:0,life:.9})}},...[1,0,1,0,1,0].map(m=>({dt:.15,look:1,mouth:m*.7,ears:.3})),{dt:.5,look:1,tilt:.4,mouth:.5,ears:.5}]});cap(d,d===R?"Got the treat. Loves you. Won’t listen now.":"Got the treat. Didn’t take any fingers.");cap(o,d===R?"Saw that.":"Will remember this.")};
/* Welby bolts from your hand, waits a moment to see if you mean it, then trots home */
const flee=()=>{if(B.play){B.x=B.nx||0;B.p.x=0}let way=hand.x<=B.px?1:-1;if(way*B.x>30)way=-way;const far=56/span();B.face=way;B.loose=true;
  start(B,{g:G({tail:.1,wag:.1,run:1,hold:.4}),keys:[{dt:.14,crouch:.7,ears:-.9},{dt:.16,y:.14,x:far*.1,ears:-.9},{dt:.95,x:far,ears:-.9},{dt:.35,x:far,ears:-.5,look:1},{dt:1.1,x:far,look:1,tilt:.35,ears:.4}]});cap(B,pick(["Ran away from your hand.","Not a fan of hands.","Saw the hand. Left."]))};
const pet=d=>{if(prop&&prop.poke){prop.poke(d);return}if(d===R){lick("Licked your hand instead.")}else if(Math.random()<.35){start(B,{g:G({tail:.2,hold:.4}),keys:[{dt:.15,ears:-.8,head:.3},{dt:.12,mouth:1,head:.6,look:1},{dt:.1,mouth:0,head:.4,look:1,at(){hand.hurt=t+3.5;puff(B,"bang")}},{dt:.5,look:1,ears:.4},{dt:.4,look:1,tilt:.5,ears:.4}]});cap(B,"Bit you. He does that.")}else flee()};

/* ---- drawing ---- */
const dot=(x,y,c)=>{cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),1,1)},spr=(rows,x,y,over)=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=="."&&(COL[c]||over))dot(x+i,y+j,over||COL[c])}));
const paint=()=>{cx.clearRect(0,0,W,H);$("#line").style.top=(floor+1)*S+"px";
  if(prop&&prop.back)prop.back();
  for(const d of prop&&prop.front1?[B,R]:dogs){const p=d.p,a=Math.cos((p.spin||0)*Math.PI*2),sq=d.play&&Math.abs((d.p.spin*2)%1)>.04?Math.max(.4,Math.abs(a)):1,f=(a<-.02?-1:1)*d.face;const o=drawDog(d.name,p,d.ph);
    const sx=d.play?d.x0+reach(d,p.x*d.face0):d.x;d.nx=sx;if(d.loose&&!d.play&&!d.task&&!d.x)d.loose=false;const X=d.loose?Math.round(d.base+sx):Math.max(20,Math.min(W-20,Math.round(d.base+sx))),Y=floor-Math.round(Math.min(p.y,1.7)/1.7*Math.max(12,floor-33))-Math.round((p.ride||0)*3);if(d.play&&d.play.o.board){d.f=f;board(d,X,p)}d.px=X;d.py=Y;d.f=f;d.m=[X+o.mouth[0]*f,Y+o.mouth[1]];
    if(p.y>.08){cx.fillStyle="#d9d9d9";const w=Math.round(20-p.y*7);cx.fillRect(X-w/2|0,floor+2,w,1)}
    {const q=(d===R?$("#br"):$("#bw")).style;q.width=40*S+"px";q.height=36*S+"px";q.transform=`translate(${(X-20)*S}px,${(Y-34)*S}px)`}
    const pal=PAL[d.name];for(const[x,y,c]of o.px)dot(X+(sq<1?Math.round(x*sq):x)*f,Y+y,pal[c]||"#f0f")}
  if(prop){if(prop.extra){const e=prop.extra,y=spare.style;e.draw();y.width=18*S+"px";y.height=11*S+"px";y.transform=`translate(${(e.x-9)*S}px,${(e.y-7)*S}px)`}prop.front();const q=prop.box(),y=thing.style;y.width=q[2]*S+"px";y.height=q[3]*S+"px";y.transform=`translate(${q[0]*S}px,${q[1]*S}px)`}
  for(const s of slob){cx.globalAlpha=Math.max(0,.75*(1-s.t/5));cx.fillStyle="#b9e0fb";cx.fillRect(s.x-2,Math.round(s.y+s.t*s.t*.35),s.w,1)}cx.globalAlpha=1;
  for(const f of fx){if(f.t>f.life-.3&&Math.floor(f.t*16)%2)continue;f.s==="crumb"?dot(f.x,f.y,f.c):f.s==="bone"?spr(SPR.bone,f.x-3,f.y-2,"#c98440"):spr(SPR[f.s],f.x-2,f.y-2)}
  if(treat){if(!prop&&hand.x<0){hand.x=W/2;hand.y=floor-34}const b=still?0:Math.round(Math.sin(t*3)),k=aside*aside*(3-2*aside),q=park();spr(TREAT,Math.round(mix(prop&&aside<1?from.x:hand.x,q[0],k))-4,Math.round(mix(prop&&aside<1?from.y:hand.y,q[1],k))-2+(hand.on||prop?0:b))}
  if(!held()&&hand.on&&!(prop&&(prop.grip||prop.drag&&prop.trail))){const h=t<hand.hurt;spr(h?OUCH:HAND,Math.round(hand.x)-4+(h&&hand.hurt-t>3?Math.round(rnd(2,-2)):0),Math.round(hand.y)-2)}
};
/* the score, as rows of blocks: darker means more of it */
const draw=(d,keys,g)=>{const c=d===R?$("#sr"):$("#sw");c.setAttribute("aria-label",`${d===R?"Rosie":"Welby"} ${describe(d,{keys,g})}`);const w=c.width=360,h=c.height=160,k=c.getContext("2d"),rows=[["jump","y"],["sit","sit"],["lie","lie"],["paw","paw"],["ears","ears"],["mouth","mouth"],["eyes shut","eyes"],["tail"]],T=keys.reduce((s,q)=>s+q.dt,0),n=34;k.font="12px Plex, sans-serif";k.textBaseline="middle";
  rows.forEach(([l,ch],r)=>{k.fillStyle="#4d4d4d";k.fillText(l,0,r*20+10);for(let i=0;i<n;i++){let s=i/n*T,j=0,prev=REST;while(j<keys.length-1&&s>keys[j].dt){s-=keys[j].dt;prev=keys[j];j++}const v=ch?mix(prev[ch]||0,keys[j][ch]||0,Math.min(1,s/keys[j].dt)):(g.tail||0)*(.6+.4*Math.sin(i*(.6+g.wag)));k.globalAlpha=.07+.93*Math.min(1,Math.abs(v));k.fillStyle=d===R?"#6b4230":"#c9822f";k.fillRect(66+i*8.6,r*20+3,7,14);k.globalAlpha=1}})};
const begin=start;
let prev=0,acc=0,typing=false;
const frame=n=>{const dt=Math.min(.1,(n-prev)/1000||0);prev=n;acc+=dt;if(acc>1/15){const s=acc;acc=0;t+=s;typing=document.activeElement===say&&say.value.length>0;
  if(held())from={x:hand.x,y:hand.y};aside=still?(prop?1:0):Math.max(0,Math.min(1,aside+(prop?s:-s)*2.6));
  if(prop){prop.t+=s;if(prop.extra)prop.extra.tick(s);prop.tick(s)}
  for(const d of dogs){const was=d.play;if(was&&was.x0===undefined){was.x0=d.x;d.x0=d.x;d.face0=d.face}step(d,s);if(was&&!d.play){d.x=d.nx}
    if(!d.play&&!d.task&&!still&&!held()&&Brain.ready){d.next-=s;if(d.next<0){start(d,Brain.think(pick(d===R?["sniff","yawn","lie down","scratch","roll over","stretch"]:["sniff","sit","yawn","scratch","what","dig"]),.05))}}}
  fx=fx.filter(f=>(f.t+=s)<f.life);fx.forEach(f=>{f.vy+=f.g*s;f.x+=f.vx*s;f.y+=f.vy*s});slob=slob.filter(q=>(q.t+=s)<5);if(!prop&&!treat&&!still&&Brain.ready&&!say.value&&!teach.open&&!R.play&&!B.play&&performance.now()-lastAct>IDLE)doze();paint()}requestAnimationFrame(frame)};
requestAnimationFrame(frame);

/* ---- tips and drawer ---- */
{const h=$("#hold"),set=()=>{h.classList.toggle("is-on",still);h.lastElementChild.textContent=still?"Play motion":"Pause motion"};set();h.addEventListener("click",()=>{still=!still;set()})}
for(const[d,s]of[[R,"#br"],[B,"#bw"]])$(s).addEventListener("click",()=>{if(!Brain.ready||performance.now()-woke<400)return;hand.on=false;if(held())give(d);else{hand.x=hand.y=-99;pet(d)}});
/* the two small panels in the row: things to try (click) and tips (click, or hover with a mouse) */
const panel=(w,b,tip,hover)=>{let pinned=false,timer;
const place=()=>{tip.style.left="0px";const over=tip.getBoundingClientRect().right-(document.documentElement.clientWidth-16),s=Math.max(0,over);tip.style.left=-s+"px";tip.style.setProperty("--ax",14+s-(s?4:0)+"px")};
const show=v=>{clearTimeout(timer);tip.hidden=!v;b.setAttribute("aria-expanded",v);if(v)place();else pinned=false};
b.addEventListener("click",()=>{if(pinned)show(false);else{show(true);pinned=true}});
if(hover){w.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")show(true)});w.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&!pinned)timer=setTimeout(()=>show(false),220)})}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!tip.hidden){if(tip.contains(document.activeElement))b.focus();show(false)}});document.addEventListener("pointerdown",e=>{if(!w.contains(e.target))show(false)});w.addEventListener("focusout",e=>{if(e.relatedTarget&&!w.contains(e.relatedTarget))show(false)});addEventListener("resize",()=>{if(!tip.hidden)place()});
return show};
panel($(".tips"),$("#tipb"),$("#tip"),true);const tries=panel($(".tries"),$("#tryb"),$("#try"),false);
/* picking a word says it, and gets the panel out of the dogs' way */
$("#try").addEventListener("click",e=>{const q=e.target.closest("button");if(!q)return;tries(false);$("#tryb").focus({preventScroll:true});speak(q.dataset.t)});
{const how=$(".how");how.addEventListener("toggle",()=>{if(how.open)setTimeout(()=>how.scrollIntoView({behavior:still?"auto":"smooth",block:"start"}),still?0:470)})}

/* ---- hands and keys ---- */
/* on a phone the page scrolls as usual over the dogs; only a finger that lands on a toy holds it still */
stage.addEventListener("touchstart",e=>{const q=e.touches[0],r=stage.getBoundingClientRect(),x=(q.clientX-r.left)/S,y=(q.clientY-r.top)/S;if(e.touches.length===1&&prop&&((prop.press&&prop.hit(x,y))||(prop.extra&&prop.extra.hit(x,y))))e.preventDefault()},{passive:false});
const at=e=>{const r=stage.getBoundingClientRect();return[(e.clientX-r.left)/S,(e.clientY-r.top)/S]};
stage.addEventListener("pointermove",e=>{[hand.x,hand.y]=at(e);hand.on=e.pointerType==="mouse";if(prop&&prop.drag)prop.move()});
for(const e of["pointerup","pointercancel"])stage.addEventListener(e,()=>{if(prop&&prop.drag)prop.lift()});
thing.addEventListener("click",()=>{if(prop)prop.use()});
spare.addEventListener("click",()=>{if(prop&&prop.extra){prop.extra.use(false);thing.focus()}});
stage.addEventListener("pointerleave",()=>{hand.on=false});
stage.addEventListener("pointerdown",e=>{[hand.x,hand.y]=at(e);if(treat&&prop&&!prop.drag&&Math.hypot(hand.x-park()[0],hand.y-park()[1])<11){clear();if(e.pointerType!=="mouse"){hand.x=W/2;hand.y=floor-34}return}if(prop&&prop.extra&&prop.extra.hit(hand.x,hand.y)&&!(prop.trail&&prop.hit(hand.x,hand.y))){prop.extra.use(true);if(prop.drag)stage.setPointerCapture(e.pointerId);return}if(prop&&prop.hit(hand.x,hand.y)){if(prop.press)prop.press();else prop.use();if(prop&&prop.drag)stage.setPointerCapture(e.pointerId);return}const d=dogs.find(d=>Math.abs(hand.x-d.px)<17&&hand.y>d.py-34&&hand.y<floor+4);if(performance.now()-woke<400)return;if(d&&held())give(d);else if(d&&Brain.ready)pet(d)});
$("#treat").addEventListener("click",()=>{setTreat(!treat);if(matchMedia("(hover:hover)").matches)say.focus({preventScroll:true})});
say.addEventListener("input",()=>{lastTalk=t});
$(".dogs form").addEventListener("submit",e=>{e.preventDefault();speak(say.value);say.value=""});
if(matchMedia("(hover:hover)").matches)say.focus({preventScroll:true});
/* same ?v= as this file, so a browser never pairs a new page with an old model */
fetch(new URL("model.json"+new URL(HERE).search,HERE)).then(r=>r.json()).then(m=>{Brain.load(m);remember();say.placeholder="Say something to the dogs"}).catch(()=>{cap(B,"Can’t hear you. Try reloading the page.");cap(R,"Can’t hear you either. Wouldn’t matter.")});
}
