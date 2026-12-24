/* Rosie and Welby. dog.js draws them, model.js turns words into movement, this file is the page and their personalities. */
const HERE=document.currentScript.src;
{
const $=s=>document.querySelector(s),stage=$(".stage"),cv=$("#c"),cx=cv.getContext("2d"),say=$("#say"),echo=$("#echo");let still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.floor(Math.random()*a.length)];
const REST={y:0,x:0,crouch:0,pitch:0,sit:0,lie:0,rot:0,spin:0,roll:0,head:0,tilt:0,paw:0,ears:.1,mouth:0,eyes:0,look:0,squat:0,cock:0,hush:0,ride:0,bx:0,by:0,flip:0};
const SPR={bone:["WW...WW","WWWWWWW","WWWWWWW","WW...WW"],heart:[".R.R.","RRRRR","RRRRR",".RRR.","..R.."],zzz:["KKK","..K",".K.","K..","KKK"],note:["..KK","..K.","..K.","KKK.","KKK."],bang:["O","O","O",".","O"],q:["OOO","..O",".OO","...",".O."],drop:[".L.",".L.","LLL","LLL"],star:["..Y..",".YYY.","YYYYY",".YYY.","..Y.."],crumb:["T"]};
const TREAT=["TT.....TT","TTTTTTTTT",".TTTDTTT.","TTTTTTTTT","TT.....TT"],HAND=["...KK....","..KWWK...","..KWWKKK.","..KWWKWWKK","KKKWWWWWWK","KWKWWWWWWK","KWWWWWWWWK",".KWWWWWWK.","..KWWWWWK.","...KKKKK.."],OUCH=["...KK....","..KRRK...","..KRRKKK.","..KBBKWWKK","KKKWWWWWWK","KWKWWWWWWK","KWWWWWWWWK",".KWWWWWWK.","..KWWWWWK.","...KKKKK.."];
const COL={R:"#fd0849",K:"#1a1a1a",O:"#f85c12",L:"#5b9bd8",Y:"#f5b400",W:"#fff",T:"#c98440",D:"#8f5520",B:"#f3c9a0",P:"#ff8fb1"};
{const t=$("#treat canvas").getContext("2d");TREAT.forEach((r,y)=>[...r].forEach((c,x)=>{if(COL[c]){t.fillStyle=COL[c];t.fillRect(x,y,1,1)}}))}
let W=160,H=60,S=5,floor=50,fx=[],slob=[],hand={x:-99,y:-99,on:false,hurt:0},treat=false,t=0,lastTalk=0,sinceBite=0,told=0;
const dog=(name,home,face)=>({name,home,face,p:{...REST},from:null,play:null,x:0,base:0,ph:{tail:rnd(6),body:0,breath:rnd(6),run:0,paw:0,nod:0,shake:0,lick:0},blink:rnd(4,1),g:{tail:.5,wag:.35},queue:[],emit:0,next:rnd(14,7),mouth:[0,0]});
const R=dog("rosie",.29,1),B=dog("welby",.71,-1),dogs=[R,B];
/* captions; the same news goes to screen readers, along with what the dog did */
const news=new Map(),cap=(d,s,did)=>{const n=d===R?"Rosie":"Welby";(d===R?$("#cr"):$("#cw")).textContent=s;news.set(d,did?`${n} ${did}. ${s}`:`${n}: ${s}`);clearTimeout(cap.t);cap.t=setTimeout(()=>{const v=[...news.values()].join(" ");news.clear();$("#said").textContent="";setTimeout(()=>$("#said").textContent=v,60)},650)};
/* a motion score, in words */
const describe=(d,{keys,g})=>{const his=d===R?"her":"his",o=[],add=s=>{if(!o.includes(s))o.push(s)},top=Math.max(...keys.map(q=>q.y||0)),turn=Math.max(...keys.map(q=>Math.abs(q.spin||0))),flip=Math.max(...keys.map(q=>Math.abs(q.rot||0)));
  for(const q of keys){if(flip>.6&&Math.abs(q.rot||0)>.25)add("does a flip");else if((q.y||0)>.22&&flip<=.6)add(top>1?"jumps high":"jumps");if(turn>.6&&Math.abs(q.spin||0)>.25)add("spins around");if((q.roll||0)>.5)add("rolls over");if((q.lie||0)>.55)add((g.zzz||0)>.3?"lies down and sleeps":"lies down");else if((q.sit||0)>.55)add("sits");if((q.paw||0)>.45)add("lifts a paw");if(Math.abs(q.x||0)>.4)add("runs around");if((q.crouch||0)>.7)add("crouches");if(Math.abs(q.tilt||0)>.5)add(`tilts ${his} head`);if(q.tongue)add("licks")}
  if((g.note||0)>.3&&keys.some(q=>q.mouth>.45&&q.head>.45))o.unshift("howls");if((g.bang||0)>.4)add("barks");if((g.shake||0)>.5)add("shakes");if((g.nod||0)>.5)add("nods");if(!o.length)add((g.tail||0)>.5?`wags ${his} tail`:`looks around`);
  const w=o.slice(0,3);return w.length>1?w.slice(0,-1).join(", ")+" and "+w[w.length-1]:w[0]};
const size=()=>{const r=stage.getBoundingClientRect(),dpr=1;S=Math.max(3,Math.min(8,Math.floor(Math.min(r.width/92,r.height/64))));W=Math.ceil(r.width/S);H=Math.ceil(r.height/S);cv.width=W;cv.height=H;cv.style.width=W*S+"px";cv.style.height=H*S+"px";floor=H-4;dogs.forEach(d=>d.base=Math.round(W*d.home))};
new ResizeObserver(size).observe(stage);size();

/* ---- playing a motion score ---- */
const start=(d,score,o={})=>{const rep=1+Math.round(Math.max(0,Math.min(1,score.g.rep||0))*2),keys=[];for(let i=0;i<rep;i++)keys.push(...score.keys.map(q=>({...REST,...q,spin:(q.spin||0)+i*Math.round((score.keys[score.keys.length-1].spin||0)*2)/2,rot:(q.rot||0)+i*Math.round(score.keys[score.keys.length-1].rot||0)})));
  d.play={keys,g:score.g,i:0,u:0,hold:.35+Math.max(0,score.g.hold||0)*1.5,o};d.from={...d.p,spin:0,rot:0};d.emit=0;d.next=rnd(16,8);draw(d,keys,score.g)};
const step=(d,dt)=>{const P=d.play;let g=d.g;
  if(P){g=P.g;P.u+=dt;const k=P.keys[P.i];
    if(k&&P.u>=k.dt){if(k.at)k.at();P.u-=k.dt;d.from={...k};P.i++}
    const n=P.keys[P.i];
    if(n){const e=Math.min(1,P.u/n.dt),s=e*e*(3-2*e);for(const c in REST)d.p[c]=mix(d.from[c]||0,n[c]||0,c==="flip"||c==="bx"?e:s);d.p.tongue=n.tongue||0}
    else{d.p.tongue=0;if(P.u>P.hold){const end=Math.round((d.from.spin||0)*2)%2;if(end)d.face*=-1;d.p.spin=0;d.p.rot=0;const done=P.o.done;d.play=null;d.back=d.x!==0;if(done)done()}}
  }else{const c={...REST};
    const near=hand.on||treat;if(treat){c.look=0;c.ears=1;c.sit=d===R?1:.0;c.mouth=still?.4:.3+.3*Math.sin(t*3);c.head=Math.max(-.5,Math.min(1,(floor-20-hand.y)/22));if(Math.abs(hand.x-d.px)<16){c.look=1}}
    else if(t-lastTalk<2.5&&typing){c.look=1;c.ears=.8;c.tilt=d===B?.3*Math.sin(t*2):0}
    else if(!still&&Math.sin(t*.23+(d===R?0:2))>.55)c.look=1;
    if(treat&&!d.goto){const f=Math.sign(hand.x-d.px);if(f&&Math.abs(hand.x-d.px)>12)d.face=f}
    if(!treat&&!d.goto&&!d.back&&Math.abs(d.x)<1)d.face=d===R?1:-1;
    if(!still)d.blink-=dt;if(!still&&d.blink<0){c.eyes=1;if(d.blink<-.14)d.blink=rnd(5,1.5)}
    for(const k in REST)if(k!=="spin"&&k!=="rot")d.p[k]+=(c[k]-d.p[k])*Math.min(1,dt*(k==="eyes"?40:9));
    d.p.tongue=0;g={tail:treat?1:(t-lastTalk<6?.6:.3),wag:treat?1:.35,nod:0,shake:0,body:0,run:0,pawOsc:0};
    if(d.x){const m=Math.sign(-d.x)*Math.min(Math.abs(d.x),dt*26);d.x+=m;if(Math.abs(d.x)<.5)d.x=0;else{d.face=Math.sign(m);g.run=.8;d.p.look=0;d.p.sit=0}}}
  if(still&&!P){g.wag=0;g.tail=treat?.8:.3}d.live=g;const f=d.ph,v=g.wag||0;
  f.tail+=still&&!P?0:dt*(4+Math.max(0,v)*20);f.body+=dt*34*(g.body>.12?1:0);f.breath+=still?0:dt*2.4;f.run+=dt*(13+8*Math.max(0,g.run||0));f.paw+=dt*11;f.nod+=dt*13;f.shake+=dt*30;f.lick+=dt*13;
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
const lick=(why)=>{const to=hand.on&&!treat?(hand.x-8*R.face-R.base)/span():0;start(R,{g:G({tail:1,wag:1,heart:.35,hold:.3,run:Math.abs(to)>.2?.8:0}),keys:[{dt:.3,look:1,ears:.4},{dt:.5,x:Math.max(-1,Math.min(1,to*R.face)),look:0,mouth:.4},{dt:.3,look:1,mouth:.5,x:Math.max(-1,Math.min(1,to*R.face))},{dt:1.5,look:1,mouth:.5,tongue:1,ears:-.3,x:Math.max(-1,Math.min(1,to*R.face)),at(){smear(Math.round(R.px+R.f*19),Math.round(R.py-16));letters().forEach((e,i)=>{if(Math.random()<.45)e.classList.add("wet")})}},{dt:.4,look:1,mouth:.4,ears:.4}]});cap(R,why||pick(["Ignored that. Licked the screen.","Heard you. Chose licking.","Would like to lick you about it."]))};
const kissWelby=()=>{const gap=(B.px-R.base-35)/span();start(R,{g:G({tail:1,wag:.9,heart:.5,run:.9,hold:.2}),keys:[{dt:.2,ears:.6},{dt:.7,x:gap,ears:-.4,mouth:.4},{dt:1.5,x:gap,mouth:.5,tongue:1,ears:-.2},{dt:.3,x:gap,look:1,mouth:.4}]});if(!B.play)start(B,{g:G({tail:.4}),keys:[{dt:.9,ears:.2},{dt:.4,ears:-.8,eyes:1,tilt:-.4},{dt:1.2,ears:-.8,eyes:1},{dt:.4,look:1,ears:-.3}]});cap(R,"Ignored that. Licked Welby.")};
const span=()=>Math.min(34,W*.17);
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
const speak=raw=>{const s=raw.trim();if(!s||!Brain.ready)return;lastTalk=t;words(s);const low=s.toLowerCase(),r=/\brosie\b/.test(low),w=/\bwelb(y|ie)\b/.test(low),all=r===w,cmd=s.replace(/\b(rosie|welby|welbie)\b/gi," ").replace(/^[\s,]+|[\s,]+$/g,"")||"come here";
  if(SKATE.test(low)){if(all||w)setTimeout(()=>kickflip(B),140);else cap(B,"Watching. Taking notes.");if(all||r)setTimeout(()=>kickflip(R),all?520:140);else cap(R,"Watching. Unimpressed.");return}
  if(POTTY.test(low)){if(all||w)setTimeout(()=>potty(B,PEE.test(low)),140);else cap(B,"Looking away, politely.");if(all||r)setTimeout(()=>potty(R),all?420:140);else cap(R,"Looking away, politely.");return}
  if(all||w){sinceBite++;const sc=Brain.think(cmd),grumpy=(sc.g.tail<.12&&sc.keys.some(k=>k.ears<-.7))||/\bbit(e|es|ing)\b/.test(low),risk=told<2?0:treat?.05:sinceBite>7?.6:grumpy?.3:.13;told++;
    setTimeout(()=>{if(Math.random()<risk)bite();else{start(B,sc);cap(B,pick(["Did it. No questions asked.","Obeyed, more or less.","His own take on that.","Happy to help.","Nailed it, he thinks."]),describe(B,sc))}},140)}
  else cap(B,"Not his problem.");
  if(all||r){const food=/\b(treats?|cookies?|biscuits?|cheese|bacon|food|dinner|snacks?|chicken)\b/.test(low);setTimeout(()=>{
    if(treat){const sc=Brain.think(cmd+"!",.05);start(R,sc);cap(R,pick(["Suddenly an excellent listener.","Did it for the treat.","Amazing what a biscuit can do."]),describe(R,sc))}
    else if(food){start(R,Brain.think("treat"));cap(R,"Heard that word. Would like to see it.")}
    else{const n=Math.random();n<.56?lick():n<.76&&!R.x&&all?kissWelby():(start(R,Brain.think(pick(["lie down","sniff","what","yawn"]))),cap(R,pick(["Busy. Do you have a treat?","Pretending not to hear you.","Not without a treat."])))}},all?420:140)}
  else cap(R,"Not listening. Wasn’t going to anyway.")};
const setTreat=v=>{treat=v;const b=$("#treat");b.classList.toggle("is-on",v);$("#br").setAttribute("aria-label",v?"Give Rosie the treat":"Pet Rosie");$("#bw").setAttribute("aria-label",v?"Give Welby the treat":"Pet Welby");b.lastElementChild.textContent=v?"Put it back":"Grab a treat";say.placeholder=v?"Now tell them what to do":"Say something to the dogs";if(v){if(hand.y<0||hand.x<0){hand.x=W/2;hand.y=floor-34}cap(R,"You have her full attention.");cap(B,"Has also noticed the treat.")}else{cap(R,"Back to not listening.");cap(B,"Listening.")}};
const give=d=>{setTreat(false);const o=d===R?B:R;start(d,{g:G({tail:1,wag:1,heart:.7,hold:.3}),keys:[{dt:.18,look:1,mouth:1,head:.6,ears:.6},{dt:.1,look:1,at(){for(let k=0;k<8;k++)fx.push({s:"crumb",c:COL.T,x:d.px+d.f*9+rnd(5,-5),y:d.py-16,vx:rnd(20,-20),vy:rnd(-12),g:70,t:0,life:.9})}},...[1,0,1,0,1,0].map(m=>({dt:.15,look:1,mouth:m*.7,ears:.3})),{dt:.5,look:1,tilt:.4,mouth:.5,ears:.5}]});cap(d,d===R?"Got the treat. Loves you. Won’t listen now.":"Got the treat. Didn’t take any fingers.");cap(o,d===R?"Saw that.":"Will remember this.")};
/* Welby bolts from your hand, waits a moment to see if you mean it, then trots home */
const flee=()=>{if(B.play){B.x=B.nx||0;B.p.x=0}let way=hand.x<=B.px?1:-1;if(way*B.x>30)way=-way;const far=56/span();B.face=way;B.loose=true;
  start(B,{g:G({tail:.1,wag:.1,run:1,hold:.4}),keys:[{dt:.14,crouch:.7,ears:-.9},{dt:.16,y:.14,x:far*.1,ears:-.9},{dt:.95,x:far,ears:-.9},{dt:.35,x:far,ears:-.5,look:1},{dt:1.1,x:far,look:1,tilt:.35,ears:.4}]});cap(B,pick(["Ran away from your hand.","Not a fan of hands.","Saw the hand. Left."]))};
const pet=d=>{if(d===R){lick("Licked your hand instead.")}else if(Math.random()<.35){start(B,{g:G({tail:.2,hold:.4}),keys:[{dt:.15,ears:-.8,head:.3},{dt:.12,mouth:1,head:.6,look:1},{dt:.1,mouth:0,head:.4,look:1,at(){hand.hurt=t+3.5;puff(B,"bang")}},{dt:.5,look:1,ears:.4},{dt:.4,look:1,tilt:.5,ears:.4}]});cap(B,"Bit you. He does that.")}else flee()};

/* ---- drawing ---- */
const dot=(x,y,c)=>{cx.fillStyle=c;cx.fillRect(Math.round(x),Math.round(y),1,1)},spr=(rows,x,y,over)=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=="."&&(COL[c]||over))dot(x+i,y+j,over||COL[c])}));
const paint=()=>{cx.clearRect(0,0,W,H);$("#line").style.top=(floor+1)*S+"px";
  for(const d of dogs){const p=d.p,a=Math.cos((p.spin||0)*Math.PI*2),sq=d.play&&Math.abs((d.p.spin*2)%1)>.04?Math.max(.4,Math.abs(a)):1,f=(a<-.02?-1:1)*d.face;const o=drawDog(d.name,p,d.ph);
    const sx=d.play?d.x0+p.x*span()*d.face0:d.x;d.nx=sx;if(d.loose&&!d.play&&!d.x)d.loose=false;const X=d.loose?Math.round(d.base+sx):Math.max(20,Math.min(W-20,Math.round(d.base+sx))),Y=floor-Math.round(Math.min(p.y,1.7)/1.7*Math.max(12,floor-33))-Math.round((p.ride||0)*3);if(d.play&&d.play.o.board){d.f=f;board(d,X,p)}d.px=X;d.py=Y;d.f=f;d.m=[X+o.mouth[0]*f,Y+o.mouth[1]];
    if(p.y>.08){cx.fillStyle="#d9d9d9";const w=Math.round(20-p.y*7);cx.fillRect(X-w/2|0,floor+2,w,1)}
    {const q=(d===R?$("#br"):$("#bw")).style;q.width=40*S+"px";q.height=36*S+"px";q.transform=`translate(${(X-20)*S}px,${(Y-34)*S}px)`}
    const pal=PAL[d.name];for(const[x,y,c]of o.px)dot(X+(sq<1?Math.round(x*sq):x)*f,Y+y,pal[c]||"#f0f")}
  for(const s of slob){cx.globalAlpha=Math.max(0,.75*(1-s.t/5));cx.fillStyle="#b9e0fb";cx.fillRect(s.x-2,Math.round(s.y+s.t*s.t*.35),s.w,1)}cx.globalAlpha=1;
  for(const f of fx){if(f.t>f.life-.3&&Math.floor(f.t*16)%2)continue;f.s==="crumb"?dot(f.x,f.y,f.c):f.s==="bone"?spr(SPR.bone,f.x-3,f.y-2,"#c98440"):spr(SPR[f.s],f.x-2,f.y-2)}
  if(treat){const b=still?0:Math.round(Math.sin(t*3));spr(TREAT,Math.round(hand.x)-4,Math.round(hand.y)-2+(hand.on?0:b))}
  else if(hand.on){const h=t<hand.hurt;spr(h?OUCH:HAND,Math.round(hand.x)-4+(h&&hand.hurt-t>3?Math.round(rnd(2,-2)):0),Math.round(hand.y)-2)}
};
/* the score, as rows of blocks: darker means more of it */
const draw=(d,keys,g)=>{const c=d===R?$("#sr"):$("#sw");c.setAttribute("aria-label",`${d===R?"Rosie":"Welby"} ${describe(d,{keys,g})}`);const w=c.width=360,h=c.height=160,k=c.getContext("2d"),rows=[["jump","y"],["sit","sit"],["lie","lie"],["paw","paw"],["ears","ears"],["mouth","mouth"],["eyes shut","eyes"],["tail"]],T=keys.reduce((s,q)=>s+q.dt,0),n=34;k.font="12px Plex, sans-serif";k.textBaseline="middle";
  rows.forEach(([l,ch],r)=>{k.fillStyle="#4d4d4d";k.fillText(l,0,r*20+10);for(let i=0;i<n;i++){let s=i/n*T,j=0,prev=REST;while(j<keys.length-1&&s>keys[j].dt){s-=keys[j].dt;prev=keys[j];j++}const v=ch?mix(prev[ch]||0,keys[j][ch]||0,Math.min(1,s/keys[j].dt)):(g.tail||0)*(.6+.4*Math.sin(i*(.6+g.wag)));k.globalAlpha=.07+.93*Math.min(1,Math.abs(v));k.fillStyle=d===R?"#6b4230":"#c9822f";k.fillRect(66+i*8.6,r*20+3,7,14);k.globalAlpha=1}})};
const begin=start;
let prev=0,acc=0,typing=false;
const frame=n=>{const dt=Math.min(.1,(n-prev)/1000||0);prev=n;acc+=dt;if(acc>1/15){const s=acc;acc=0;t+=s;typing=document.activeElement===say&&say.value.length>0;
  for(const d of dogs){const was=d.play;if(was&&was.x0===undefined){was.x0=d.x;d.x0=d.x;d.face0=d.face}step(d,s);if(was&&!d.play){d.x=d.nx}
    if(!d.play&&!still&&!treat&&Brain.ready){d.next-=s;if(d.next<0){start(d,Brain.think(pick(d===R?["sniff","yawn","lie down","scratch","roll over","stretch"]:["sniff","sit","yawn","scratch","what","dig"]),.05))}}}
  fx=fx.filter(f=>(f.t+=s)<f.life);fx.forEach(f=>{f.vy+=f.g*s;f.x+=f.vx*s;f.y+=f.vy*s});slob=slob.filter(q=>(q.t+=s)<5);paint()}requestAnimationFrame(frame)};
requestAnimationFrame(frame);

/* ---- tips and drawer ---- */
{const h=$("#hold"),set=()=>{h.classList.toggle("is-on",still);h.lastElementChild.textContent=still?"Play motion":"Pause motion"};set();h.addEventListener("click",()=>{still=!still;set()})}
for(const[d,s]of[[R,"#br"],[B,"#bw"]])$(s).addEventListener("click",()=>{if(!Brain.ready)return;hand.on=false;if(treat)give(d);else{hand.x=hand.y=-99;pet(d)}});
{const w=$(".tips"),b=$("#tipb"),tip=$("#tip");let pinned=false,timer;
const place=()=>{tip.style.left="0px";const over=tip.getBoundingClientRect().right-(document.documentElement.clientWidth-16),s=Math.max(0,over);tip.style.left=-s+"px";tip.style.setProperty("--ax",14+s-(s?4:0)+"px")};
const show=v=>{clearTimeout(timer);tip.hidden=!v;b.setAttribute("aria-expanded",v);if(v)place();else pinned=false};
b.addEventListener("click",()=>{if(pinned)show(false);else{show(true);pinned=true}});
w.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")show(true)});w.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&!pinned)timer=setTimeout(()=>show(false),220)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!tip.hidden)show(false)});document.addEventListener("pointerdown",e=>{if(!w.contains(e.target))show(false)});w.addEventListener("focusout",e=>{if(e.relatedTarget&&!w.contains(e.relatedTarget))show(false)});addEventListener("resize",()=>{if(!tip.hidden)place()});
const how=$(".how");how.addEventListener("toggle",()=>{if(how.open)setTimeout(()=>how.scrollIntoView({behavior:still?"auto":"smooth",block:"start"}),still?0:470)})}

/* ---- hands and keys ---- */
const at=e=>{const r=stage.getBoundingClientRect();return[(e.clientX-r.left)/S,(e.clientY-r.top)/S]};
stage.addEventListener("pointermove",e=>{[hand.x,hand.y]=at(e);hand.on=e.pointerType==="mouse"});
stage.addEventListener("pointerleave",()=>{hand.on=false});
stage.addEventListener("pointerdown",e=>{[hand.x,hand.y]=at(e);const d=dogs.find(d=>Math.abs(hand.x-d.px)<17&&hand.y>d.py-34&&hand.y<floor+4);if(d&&treat)give(d);else if(d&&Brain.ready)pet(d)});
$("#treat").addEventListener("click",()=>{setTreat(!treat);if(matchMedia("(hover:hover)").matches)say.focus({preventScroll:true})});
say.addEventListener("input",()=>{lastTalk=t});
$(".dogs form").addEventListener("submit",e=>{e.preventDefault();speak(say.value);say.value=""});
document.querySelectorAll("[data-t]").forEach(b=>b.addEventListener("click",()=>speak(b.dataset.t)));
if(matchMedia("(hover:hover)").matches)say.focus({preventScroll:true});
fetch(new URL("model.json",HERE)).then(r=>r.json()).then(m=>{Brain.load(m);say.placeholder="Say something to the dogs"}).catch(()=>{cap(B,"Can’t hear you. Try reloading the page.");cap(R,"Can’t hear you either. Wouldn’t matter.")});
}
