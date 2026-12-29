/* Block Blast: glossy blocks on a dark 8 by 8 board. Six themes, each with its own block material. */
const Blast=(()=>{
const N=8,BOMB=1,GEM=2,STAR=3;
const THEMES=[
 {name:'Midnight',bg:['#1a2050','#14172b','#0a0c1a'],edge:['#2cc7f0','#9b5de5','#ff3f6c'],glow:'#6a5cff',cols:['#ff3f6c','#ff8a3c','#ffcb33','#16d68a','#27c4f2','#3d78ff','#a259ff']},
 {name:'Sunset',bg:['#3a1050','#7a2358','#2b1028'],edge:['#ffc15e','#ff5d73','#a04dff'],glow:'#ff5d8a',cols:['#ff4a5a','#ff7f32','#ffc145','#ff86c0','#d13fd6','#7a52ff','#2fd0c8']},
 {name:'Forest',bg:['#0f3a2a','#0f2018','#08130e'],edge:['#d4e157','#2fc98f','#4dd0e1'],glow:'#4fd08a',cols:['#f0644c','#f5a33a','#e3e24a','#74d64a','#26c096','#38b4d6','#c68b59']},
 {name:'Ocean',bg:['#0b4a78','#07284a','#041426'],edge:['#80ffdb','#00b4d8','#5e60ce'],glow:'#1fb6e8',cols:['#ff7087','#ffab70','#ffe06e','#54e6ae','#22d2ea','#2a88f2','#8078ff']},
 {name:'Candy',bg:['#6a3a90','#3f2b69','#231538'],edge:['#ff99c8','#fcf6bd','#a9def9'],glow:'#ff8fcf',cols:['#ff6a9c','#ffa15f','#ffe066','#86e694','#6bd9f2','#86b0ff','#cf94ff']},
 {name:'Royal',bg:['#3a1420','#1c0f22','#0c0710'],edge:['#ffe9a0','#e0a52c','#fff3c4'],glow:'#ffc23d',cols:['#ea3f58','#f28c34','#f7c93e','#37c884','#2fb9d4','#547af2','#a864ec']}];
/* shape, how often it turns up, color */
const SHAPES=[[[[1]],.4,2],[[[1,1]],1,4],[[[1,1,1]],1.3,4],[[[1,1,1,1]],1.1,4],[[[1,1,1,1,1]],.7,4],[[[1,1],[1,0]],1.4,6],[[[1,1],[1,1]],1.4,2],[[[1,1,1],[1,1,1]],1.1,1],[[[1,1,1],[1,1,1],[1,1,1]],.55,0],
 [[[1,1,1],[1,0,0]],1,1],[[[1,1,1],[0,0,1]],1,5],[[[1,1,1],[0,1,0]],1,6],[[[0,1,1],[1,1,0]],.7,3],[[[1,1,0],[0,1,1]],.7,0],[[[1,0,0],[1,0,0],[1,1,1]],.65,3]];

/* ---------- block materials ---------- */
function shine(c,x,y,w,h,a,rot=-.5){c.save();c.translate(x,y);c.rotate(rot);c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();c.ellipse(0,0,w,h,0,0,TAU);c.fill();c.restore()}
const MATERIAL=[
 /* jewel */(c,s,q)=>{const b=s*.17;rr(c,0,0,s,s,s*.22);c.save();c.clip();c.fillStyle=q;c.fillRect(0,0,s,s);for(const[p,f]of[[[[0,0],[s,0],[s-b,b],[b,b]],lite(q,.6)],[[[0,0],[b,b],[b,s-b],[0,s]],lite(q,.26)],[[[s,0],[s,s],[s-b,s-b],[s-b,b]],dark(q,.24)],[[[0,s],[b,s-b],[s-b,s-b],[s,s]],dark(q,.46)]]){c.fillStyle=f;c.beginPath();p.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill()}c.restore();
  rr(c,b,b,s-2*b,s-2*b,s*.1);c.fillStyle=ramp(c,b,b,s-b,s-b,[lite(q,.34),q,dark(q,.16)]);c.fill();c.save();c.clip();orb(c,s*.56,s*.82,s*.42,lite(q,.6),.75);c.fillStyle='rgba(255,255,255,.17)';c.beginPath();c.moveTo(b,s*.62);c.lineTo(s*.62,b);c.lineTo(s*.8,b);c.lineTo(b,s*.8);c.fill();c.restore();shine(c,s*.33,s*.31,s*.085,s*.045,.95)},
 /* hot glass */(c,s,q)=>{rr(c,0,0,s,s,s*.26);c.fillStyle=ramp(c,0,0,0,s,[dark(q,.3),q,blend(q,'#ffe6a0',.55)]);c.fill();c.save();c.clip();orb(c,s*.5,s*.86,s*.55,'#fff2c0',.85);orb(c,s*.5,0,s*.6,dark(q,.5),.4);c.restore();rr(c,s*.035,s*.035,s*.93,s*.93,s*.23);c.strokeStyle=ramp(c,0,0,0,s,[lite(q,.75),glass(lite(q,.4),.5),lite(q,.7)]);c.lineWidth=s*.045;c.stroke();rr(c,s*.12,s*.1,s*.76,s*.32,s*.15);c.fillStyle=ramp(c,0,s*.1,0,s*.42,['rgba(255,255,255,.72)','rgba(255,255,255,.08)']);c.fill()},
 /* cut stone */(c,s,q)=>{const oct=(i,k)=>[[i+k,i],[s-i-k,i],[s-i,i+k],[s-i,s-i-k],[s-i-k,s-i],[i+k,s-i],[i,s-i-k],[i,i+k]],o=oct(0,s*.22),n=oct(s*.22,s*.12),L=[.62,.3,-.08,-.34,-.5,-.36,.06,.4];for(let i=0;i<8;i++){const j=(i+1)%8;c.fillStyle=L[i]>0?lite(q,L[i]):dark(q,-L[i]);c.strokeStyle=c.fillStyle;c.lineWidth=.6;c.beginPath();c.moveTo(...o[i]);c.lineTo(...o[j]);c.lineTo(...n[j]);c.lineTo(...n[i]);c.closePath();c.fill();c.stroke()}c.beginPath();n.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=ramp(c,s*.2,s*.2,s*.8,s*.8,[lite(q,.42),q,dark(q,.2)]);c.fill();c.save();c.clip();c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.moveTo(s*.2,s*.6);c.lineTo(s*.6,s*.2);c.lineTo(s*.72,s*.2);c.lineTo(s*.2,s*.72);c.fill();orb(c,s*.68,s*.72,s*.26,lite(q,.7),.6);c.restore();shine(c,s*.3,s*.16,s*.09,s*.03,.9,0)},
 /* bubble */(c,s,q)=>{rr(c,0,0,s,s,s*.4);const g=c.createRadialGradient(s*.4,s*.34,0,s*.5,s*.5,s*.68);g.addColorStop(0,lite(q,.62));g.addColorStop(.5,q);g.addColorStop(1,dark(q,.45));c.fillStyle=g;c.fill();c.save();c.clip();orb(c,s*.64,s*.9,s*.4,lite(q,.7),.8);c.restore();c.strokeStyle=glass(lite(q,.7),.85);c.lineWidth=s*.05;c.lineCap='round';c.beginPath();c.arc(s*.5,s*.5,s*.4,.25,1.35);c.stroke();shine(c,s*.32,s*.25,s*.15,s*.085,.9);shine(c,s*.18,s*.45,s*.04,s*.03,.8);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=s*.022;for(const[x,y,r]of[[.62,.46,.05],[.52,.62,.035],[.7,.6,.03]]){c.beginPath();c.arc(s*x,s*y,s*r,0,TAU);c.stroke()}},
 /* candy */(c,s,q)=>{rr(c,0,s*.05,s,s*.95,s*.3);c.fillStyle=dark(q,.36);c.fill();rr(c,0,0,s,s*.9,s*.3);c.fillStyle=lite(q,.08);c.fill();c.save();c.clip();c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=s*.13;for(let i=-1;i<4;i++){c.beginPath();c.moveTo(s*(i*.36-.1),s);c.lineTo(s*(i*.36+.42),-s*.1);c.stroke()}orb(c,s*.5,s*.95,s*.5,q,.7);rr(c,s*.12,s*.07,s*.76,s*.26,s*.13);c.fillStyle=ramp(c,0,s*.07,0,s*.33,['rgba(255,255,255,.85)','rgba(255,255,255,.12)']);c.fill();c.restore();rr(c,s*.03,s*.03,s*.94,s*.84,s*.27);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=s*.03;c.stroke()},
 /* metal */(c,s,q)=>{rr(c,0,0,s,s,s*.15);c.fillStyle=ramp(c,0,0,s,s,[lite(q,.78),q,dark(q,.45),lite(q,.22),dark(q,.55)]);c.fill();rr(c,s*.11,s*.11,s*.78,s*.78,s*.09);c.fillStyle=ramp(c,0,s*.11,0,s*.89,[lite(q,.5),lite(q,.12),dark(q,.3),q,lite(q,.42)]);c.fill();c.strokeStyle=glass(dark(q,.6),.7);c.lineWidth=s*.025;c.stroke();c.save();c.translate(s/2,s/2);c.rotate(Math.PI/4);const d=s*.17;c.fillStyle=ramp(c,-d,-d,d,d,[lite(q,.92),lite(q,.3),dark(q,.35)]);c.fillRect(-d,-d,2*d,2*d);c.strokeStyle=dark(q,.55);c.lineWidth=s*.02;c.strokeRect(-d,-d,2*d,2*d);c.restore();shine(c,s*.24,s*.08,s*.12,s*.022,.95,0)}];
function gem(c,x,y,r){c.save();c.translate(x,y);const p=[[-r,-r*.25],[-r*.55,-r*.8],[r*.55,-r*.8],[r,-r*.25],[0,r]];c.beginPath();p.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.lineWidth=r*.34;c.lineJoin='round';c.strokeStyle='#0b1430';c.stroke();c.fillStyle='#8df3ff';c.fill();for(const[q,f]of[[[[-r,-r*.25],[-r*.4,-r*.25],[0,r]],'#35b9f0'],[[[-r*.4,-r*.25],[r*.4,-r*.25],[0,r]],'#c9fbff'],[[[r*.4,-r*.25],[r,-r*.25],[0,r]],'#1f8fe0'],[[[-r*.55,-r*.8],[r*.55,-r*.8],[r*.4,-r*.25],[-r*.4,-r*.25]],'#f2ffff']]){c.fillStyle=f;c.beginPath();q.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill()}c.restore()}
function starAt(c,x,y,r){c.save();c.translate(x,y);c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.lineJoin='round';c.lineWidth=r*.36;c.strokeStyle='#4a2300';c.stroke();c.fillStyle=ramp(c,0,-r,0,r,['#fffbd0','#ffd42e','#ff9d1c']);c.fill();c.restore()}
function bombAt(c,x,y,r){c.save();c.translate(x,y);c.strokeStyle='#f3d9a0';c.lineWidth=r*.2;c.lineCap='round';c.beginPath();c.moveTo(r*.45,-r*.5);c.quadraticCurveTo(r*.7,-r*1.05,r*1.02,-r*.82);c.stroke();orb(c,r*1.02,-r*.82,r*.6,'#ffb52e',1);c.fillStyle='#fff6c8';c.beginPath();c.arc(r*1.02,-r*.82,r*.16,0,TAU);c.fill();const g=c.createRadialGradient(-r*.3,-r*.25,0,0,r*.1,r);g.addColorStop(0,'#7d86a8');g.addColorStop(.4,'#272c44');g.addColorStop(1,'#0b0d18');c.fillStyle=g;c.beginPath();c.arc(0,r*.12,r*.82,0,TAU);c.fill();c.lineWidth=r*.12;c.strokeStyle='rgba(255,255,255,.75)';c.stroke();shine(c,-r*.32,-r*.24,r*.2,r*.12,.95);c.restore()}
/* one finished block: v is the color, plus ten for each kind of extra */
function block(c,x,y,s,v,th){c.save();c.translate(x,y);MATERIAL[th](c,s,THEMES[th].cols[v%10]);const k=v/10|0;if(k==BOMB)bombAt(c,s*.47,s*.52,s*.27);if(k==GEM)gem(c,s*.5,s*.5,s*.27);if(k==STAR)starAt(c,s*.5,s*.52,s*.27);c.restore()}

/* ---------- rules ---------- */
const turn=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse()),cellsOf=m=>m.flatMap((r,y)=>r.flatMap((v,x)=>v?[[x,y,v]]:[]));
const turnsOf=m=>{const o=[m];for(let i=0;i<3;i++)o.push(turn(o[i]));const seen=new Set();return o.filter(m=>{const k=JSON.stringify(m.map(r=>r.map(v=>v?1:0)));return!seen.has(k)&&seen.add(k)})};
const fits=(g,m,x,y)=>m.every((r,j)=>r.every((v,i)=>!v||(x+i>=0&&x+i<N&&y+j>=0&&y+j<N&&!g[y+j][x+i])));
const roomFor=(g,m)=>{for(let y=0;y<=N-m.length;y++)for(let x=0;x<=N-m[0].length;x++)if(fits(g,m,x,y))return true;return false};
const anyRoom=(g,m)=>turnsOf(m).some(t=>roomFor(g,t));
const fullLines=g=>{const rows=[],cols=[];for(let i=0;i<N;i++){if(g[i].every(Boolean))rows.push(i);if(g.every(r=>r[i]))cols.push(i)}return{rows,cols,n:rows.length+cols.length}};
/* cells hold 0 when empty, or the block number plus one */
const put=(g,m,x,y,c)=>{const h=g.map(r=>r.slice());cellsOf(m).forEach(([i,j,v])=>h[y+j][x+i]=c+(v-1)*10+1);return h};
const wipe=(g,l)=>g.map((r,y)=>r.map((v,x)=>l.rows.includes(y)||l.cols.includes(x)?0:v));
/* can all three pieces be placed, in some order? keeps every hand fair */
function solvable(g,ps){let tries=0;const go=(g,left)=>{if(!left.length)return true;for(let i=0;i<left.length;i++){const rest=left.filter((_,k)=>k!=i);for(const m of turnsOf(left[i].m))for(let y=0;y<=N-m.length;y++)for(let x=0;x<=N-m[0].length;x++){if(!fits(g,m,x,y))continue;if(++tries>2500)return false;const h=put(g,m,x,y,0),l=fullLines(h);if(go(l.n?wipe(h,l):h,rest))return true}}return false};return go(g,ps)}
let pg,R,mode='classic',S=40,bx=0,by=0,trayY=0,trayH=100,bgs={},th=0,morph=null,anim=[],gone=[],flying=[],drag=null,hover=null,shown=0,heat=0,kick={v:0,y:0,z:0,zv:0},dying=null,back=null,motes=[];
const fx=Fx({font:s=>`${s}px "Lilita One","Arial Black",sans-serif`,stroke:.24,ink:'#0b0d1c',tilt:-.05});
function deal(){
 const used=R.grid.flat().filter(Boolean).length/64,make=()=>{const w=SHAPES.map(s=>s[1]*(used>.5&&cellsOf(s[0]).length>4?.45:1)*(used>.5&&cellsOf(s[0]).length<4?1.5:1));let t=Math.random()*w.reduce((a,b)=>a+b),i=0;while((t-=w[i])>0)i++;let m=SHAPES[i][0].map(r=>r.slice());for(let k=Math.random()*4|0;k--;)m=turn(m);return{m,c:SHAPES[i][2]}};
 let t;for(let i=0;i<14;i++){t=[make(),make(),make()];if(solvable(R.grid,t))break}
 const mark=v=>{const p=pickOne(t),q=pickOne(cellsOf(p.m));if(q[2]==1)p.m[q[1]][q[0]]=v};
 if(++R.hands%4==0)mark(1+BOMB);
 if(R.goals)[GEM,STAR].forEach((k,i)=>{const out=R.grid.flat().filter(v=>v&&((v-1)/10|0)==k).length;if(R.goals[i]>out)mark(1+k)});
 R.tray=t;t.forEach((p,i)=>p.born=-.09*i);play('deal')}
const fresh=()=>({grid:Array.from({length:N},()=>Array(N).fill(0)),tray:[],score:0,combo:0,miss:0,hands:0,undo:2,swap:1,over:false,lines:0,theme:0,goals:null,level:0});
const best=()=>+store.get('blast',0)||0,questAt=()=>+store.get('blast-quest',1)||1;
const save=()=>{store.set('blast-run-'+mode,R.over?null:R);if(mode=='classic'&&R.score>best())store.set('blast',R.score)};
/* quest boards are mirrored patterns with gems and stars buried in them */
function questBoard(n){const g=fresh().grid,want=Math.min(12+n,30);let c=0,t=0;while(c<want&&++t<400){const x=Math.random()*4|0,y=1+(Math.random()*7|0),v=1+(Math.random()*7|0);if(g[y][x]||g[y].filter(Boolean).length>4||g.filter(r=>r[x]).length>5)continue;g[y][x]=v;g[y][7-x]=v;c+=2}
 const spots=[];g.forEach((r,y)=>r.forEach((v,x)=>v&&spots.push([x,y])));spots.sort(()=>Math.random()-.5);const need=Math.min(5+n,16),goals=n<3?[need,0]:n%3==0?[0,need]:[Math.ceil(need/2)+1,need>>1];[GEM,STAR].forEach((k,i)=>{for(let j=0;j<Math.min(goals[i],Math.ceil(spots.length*.24))&&spots.length;j++){const[x,y]=spots.pop();g[y][x]+=k*10}});return{g,goals}}

/* ---------- page ---------- */
function build(){
 pg=Page('blast');pg.auto=1;pg.col.innerHTML=`<div class="bar"><button data-a="menu" aria-label="Pause">${GLYPH.pause}</button><div class="mid"></div><div class="knobs"></div></div><div class="scores"><span class="best"></span><span class="score">0</span><span class="combo"></span></div>
 <div class="tools"><button data-t="undo">${GLYPH.undo}Undo<em></em></button><button data-t="swap">${GLYPH.swap}New pieces<em></em></button></div>`;
 pg.root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.a=='menu')return pause();if(d.a=='sound'){setMuted(!muted);return paint()}if(d.a=='motion'){setCalm(!calm);return paint()}if(d.t)return tool(d.t);
  if(d.g){play('pick');({resume:()=>pg.sheet(''),home:()=>App.home(),saves:()=>App.saves('blast'),again:()=>begin(mode),classic:()=>enter('classic'),quest:()=>enter('quest'),modes:choose})[d.g]()}});
 const at=pg.at;
 pg.cv.onpointerdown=e=>{if(drag&&drag.kb)putBack();if(drag||dying||pg.sheeted||R.won)return;const p=at(e);const i=slotOf2(p);if(i<0)return;const t=R.tray[i];if(!t)return;try{pg.cv.setPointerCapture(e.pointerId)}catch(_){}
  drag={i,t,id:e.pointerId,p,p0:p,touch:e.pointerType!='mouse',x:slotAt(i)[0],y:slotAt(i)[1],k:trayCell(t.m)/S,far:0};play('pick');buzz(8)};
 pg.cv.onpointermove=e=>{if(!drag||e.pointerId!=drag.id)return;const p=at(e);drag.far=Math.max(drag.far,Math.hypot(p[0]-drag.p0[0],p[1]-drag.p0[1]));drag.p=p};
 pg.cv.onpointerup=e=>{if(!drag||e.pointerId!=drag.id)return;drag.p=at(e);const d=drag,h=d.far>9?snap():null;drag=null;hover=null;
  if(d.far<=9){if(turnsOf(d.t.m).length>1){d.t.m=turn(d.t.m);d.t.spin=-1;play('rot',1,.7);buzz(8);save()}else{d.t.hop=1;play('tick')}return}
  if(h)drop(d,h.x,h.y);else{d.t.from={x:d.x,y:d.y,k:d.k,t:0};play('bad',1,.4)}};
 pg.cv.onpointercancel=()=>putBack();
 addEventListener('resize',()=>pg.on&&layout())}
const putBack=()=>{if(drag){drag.t.from={x:drag.x,y:drag.y,k:drag.k,t:0};drag=null;hover=null}};
function spin(){if(!drag||turnsOf(drag.t.m).length<2)return;drag.t.m=turn(drag.t.m);if(drag.kb)seat();play('rot',1,.7);save()}
/* keys: a piece in hand sits over a square of the board, and the arrows walk it about */
let at0=[3,3];
function seat(){const m=drag.t.m,w=m[0].length,h=m.length;at0=[clampN(at0[0],N-w),clampN(at0[1],N-h)];drag.p=[bx+(at0[0]+w/2)*S,by+(at0[1]+h/2)*S+S*.2]}
const clampN=(v,m)=>Math.max(0,Math.min(m,v));
function grab(i){if(dying||R.won||!R.tray[i])return;if(drag){const was=drag.i;putBack();if(was==i)return}const t=R.tray[i];drag={i,t,id:'kb',kb:1,p:[0,0],p0:[0,0],touch:false,x:slotAt(i)[0],y:slotAt(i)[1],k:trayCell(t.m)/S,far:99};seat();play('pick')}
function key(k,down,again){if(!down)return false;const m=/^Digit([123])$/.exec(k),kb=drag&&drag.kb,d={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[k];
 if(m){if(!again)grab(m[1]-1);return true}if(d){if(!drag)grab(R.tray.findIndex(Boolean));else if(kb){at0=[at0[0]+d[0],at0[1]+d[1]];seat()}return true}if(/^Key[REXQZ]$/.test(k)){if(!again)spin();return true}
 if(k=='Space'||k=='Enter'){if(again)return true;if(!drag){grab(R.tray.findIndex(Boolean));return true}if(kb){const h=snap(),q=drag;if(h){drag=null;hover=null;at0=[h.x,h.y];drop(q,h.x,h.y)}else play('bad',1,.4)}return true}
 if((k=='Escape'||k=='Backspace')&&kb){putBack();return true}if(k=='KeyU'||k=='KeyN'){if(!again){putBack();tool(k=='KeyU'?'undo':'swap')}return true}return false}
/* the three pieces lie in a row under the board, or stand in a column beside it when the phone is sideways */
const slotAt=i=>pg.lie?[pg.x0+pg.cw/2,trayY+trayH/3*(i+.5)]:[pg.x0+pg.cw/3*(i+.5),trayY+trayH/2],slotOf2=p=>{if(pg.lie)return p[0]<pg.x0-12||p[1]<trayY-6?-1:Math.max(0,Math.min(2,(p[1]-trayY)/(trayH/3)|0));return p[1]<trayY-14?-1:Math.max(0,Math.min(2,(p[0]-pg.x0)/(pg.cw/3)|0))};
const trayCell=m=>pg.lie?Math.min(S*.7,(pg.cw-20)/Math.max(3.2,m[0].length),(trayH/3-12)/Math.max(3.2,m.length)):Math.min(S*.64,(pg.cw/3-14)/Math.max(3.2,m[0].length),(trayH-18)/Math.max(3.2,m.length));
/* a controller goes round the pieces that are left */
function cycle(d){if(dying||R.won||!R.tray.some(Boolean))return;let i=drag?drag.i:d>0?-1:3;for(let n=0;n<3;n++){i=(i+d+3)%3;if(R.tray[i]&&(!drag||drag.i!=i))return grab(i)}}
function layoutLie(){const{W,H}=pg;S=Math.floor(Math.min((H-36)/8,(W-300)/8,60));bx=Math.round((W-S*8)/2);by=Math.round((H-S*8)/2);const room=W-bx-S*8;pg.cw=Math.min(210,room-34);pg.x0=Math.round(bx+S*8+(room-pg.cw)/2);trayY=54;trayH=H-trayY-14;pg.root.style.setProperty('--lw',Math.min(230,bx-30)+'px');bgs={}}
function layout(){
 pg.fit();if(pg.lie){layoutLie();motes=Array.from({length:18},(_,i)=>({x:Math.random()*pg.W,y:Math.random()*pg.H,r:1+Math.random()*3.2,v:5+Math.random()*13,s:i}));if(drag&&drag.kb)seat();return}const{W,H}=pg,cw=pg.cw=Math.min(W,540);pg.x0=(W-cw)/2;const top=122,tools=62;S=Math.floor(Math.min((cw-32)/8,(H-top-tools-126)/8,60));trayH=Math.max(100,Math.min(160,H-top-tools-S*8-28));const spare=Math.max(0,H-top-tools-S*8-28-trayH);
 bx=Math.round((W-S*8)/2);by=Math.round(top+spare*.4);trayY=Math.round(by+S*8+20+spare*.25);pg.root.style.setProperty('--sy',by-70+'px');bgs={};
 motes=Array.from({length:18},(_,i)=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*3.2,v:5+Math.random()*13,s:i}))}
/* backdrop, board and tray for one theme, drawn once */
function scene(i){
 if(bgs[i])return bgs[i];const{W,H}=pg,t=THEMES[i],[g,c]=pg.layer();c.fillStyle=ramp(c,0,0,0,H,t.bg);c.fillRect(0,0,W,H);let s=i*97+5;const r=()=>(s=(s*16807)%2147483647)/2147483647,cx=W/2;
 if(i==0){for(let n=0;n<90;n++){c.fillStyle=`rgba(210,220,255,${.15+r()*.6})`;c.beginPath();c.arc(r()*W,r()*H,.5+r()*1.4,0,TAU);c.fill()}orb(c,W*.1,H*.1,W*.7,'#5a4dff',.5);orb(c,W,H*.3,W*.6,'#ff3f8a',.24);orb(c,W*.2,H,W*.8,'#1fb6e8',.24)}
 if(i==1){orb(c,cx,by+10,W*.75,'#ff8a4d',.6);c.save();c.beginPath();c.arc(cx,by+14,W*.33,0,TAU);c.clip();c.fillStyle=ramp(c,0,by-W*.3,0,by+W*.2,['#ffe27a','#ff7a5c','#ff3f8a']);c.fillRect(0,0,W,H);c.fillStyle='#7a2358';for(let n=0;n<6;n++)c.fillRect(0,by-W*.12+n*W*.055,W,3+n*1.6);c.restore();c.strokeStyle='rgba(255,120,200,.32)';c.lineWidth=1.4;const h0=by+S*8+10;for(let n=-9;n<10;n++){c.beginPath();c.moveTo(cx+n*16,h0);c.lineTo(cx+n*95,H);c.stroke()}for(let n=0;n<9;n++){const y=h0+(H-h0)*Math.pow(n/8,1.7);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}}
 if(i==2){for(let n=0;n<6;n++){const x=W*(.02+n*.2);c.fillStyle=ramp(c,0,0,0,H*.75,['rgba(220,255,170,.17)','rgba(220,255,170,0)']);c.beginPath();c.moveTo(x,-10);c.lineTo(x+34,-10);c.lineTo(x-70+34*2.6,H*.75);c.lineTo(x-90,H*.75);c.fill()}for(let l=0;l<3;l++){c.fillStyle=['#12402c','#0d2f21','#081d14'][l];for(let n=0;n<11;n++){const x=W*n/9+r()*20-20,h=90+r()*70-l*22,b=H-70+l*36;c.beginPath();c.moveTo(x,b-h);c.lineTo(x+30,b+60);c.lineTo(x-30,b+60);c.fill()}c.fillRect(0,H-70+l*36+20,W,90)}}
 if(i==3){for(let n=0;n<7;n++){const x=W*(n/6.2);c.fillStyle=ramp(c,0,0,0,H*.7,['rgba(150,235,255,.2)','rgba(150,235,255,0)']);c.beginPath();c.moveTo(x,-5);c.lineTo(x+16+r()*26,-5);c.lineTo(x+60+r()*50,H*.7);c.lineTo(x-10,H*.7);c.fill()}c.lineCap='round';for(let n=0;n<16;n++){const x=r()*W,h=40+r()*90;c.strokeStyle=['#0b5a6e','#0d6f63','#0a4b66'][n%3];c.lineWidth=5+r()*5;c.beginPath();c.moveTo(x,H+6);c.quadraticCurveTo(x+14,H-h*.5,x-4+r()*10,H-h);c.stroke()}}
 if(i==4){for(let n=0;n<44;n++){c.fillStyle=glass(t.cols[n%7],.1+r()*.12);c.beginPath();c.arc(r()*W,r()*H,8+r()*38,0,TAU);c.fill()}c.lineCap='round';for(let n=0;n<46;n++){const x=r()*W,y=r()*H,a=r()*TAU;c.strokeStyle=glass(t.cols[n%7],.6);c.lineWidth=3.2;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*7,y+Math.sin(a)*7);c.stroke()}}
 if(i==5){c.save();c.translate(cx,by+S*4);for(let n=0;n<28;n++){c.rotate(TAU/28);c.fillStyle=ramp(c,0,0,0,-H,['rgba(255,205,90,.2)','rgba(255,205,90,.02)']);if(n%2){c.beginPath();c.moveTo(0,0);c.lineTo(-H*.1,-H);c.lineTo(H*.1,-H);c.fill()}}c.restore();orb(c,cx,by+S*4,W*.8,'#ffb52e',.22);for(let n=0;n<40;n++){const x=r()*W,y=r()*H,z=1+r()*2.4;c.fillStyle=`rgba(255,224,140,${.25+r()*.5})`;c.save();c.translate(x,y);c.rotate(.785);c.fillRect(-z,-z,2*z,2*z);c.restore()}}
 const panel=(x,y,w,h,q)=>{c.save();c.shadowColor=glass(t.glow,.75);c.shadowBlur=26*pg.D*.6;c.fillStyle=t.bg[2];rr(c,x,y,w,h,q);c.fill();c.restore();rr(c,x,y,w,h,q);c.fillStyle=ramp(c,0,y,0,y+h,['rgba(6,7,16,.93)','rgba(9,10,24,.88)']);c.fill();c.strokeStyle=ramp(c,x,y,x+w,y+h,t.edge);c.lineWidth=3;c.stroke();rr(c,x+3,y+3,w-6,h-6,q-3);c.strokeStyle='rgba(255,255,255,.1)';c.lineWidth=1;c.stroke()};
 panel(bx-10,by-10,S*8+20,S*8+20,18);for(let y=0;y<8;y++)for(let x=0;x<8;x++){rr(c,bx+x*S+1.5,by+y*S+1.5,S-3,S-3,S*.2);c.fillStyle='rgba(255,255,255,.055)';c.fill();rr(c,bx+x*S+2,by+y*S+2,S-4,S-4,S*.18);c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1;c.stroke()}
 if(pg.lie)for(let n=0;n<3;n++)panel(pg.x0,trayY+trayH/3*n+3,pg.cw,trayH/3-8,16);else panel(pg.x0+8,trayY-5,pg.cw-16,trayH,18);return bgs[i]=g}
const iconUrl={};const chip=(k)=>iconUrl[k]||(iconUrl[k]=(()=>{const g=mkCanvas(84,84),c=g.getContext('2d');(k==GEM?gem:starAt)(c,42,k==GEM?40:44,30);return g.toDataURL()})());
function paint(){
 const q=pg.q,t=THEMES[R.theme];q('.knobs').innerHTML=knobs();
 q('.mid').innerHTML=R.goals?`<div class="goals"><b>Level ${R.level}</b>${[GEM,STAR].map((k,i)=>R.goals0[i]?`<span class="g${k} ${R.goals[i]<=0?'done':''}"><img alt="${k==GEM?'Gems':'Stars'}" src="${chip(k)}">${Math.max(0,R.goals[i])}</span>`:'').join('')}</div>`:`<div class="next"><span>${t.name}</span><i>${Array.from({length:8},(_,i)=>`<u class="${i<R.lines%8?'on':''}"></u>`).join('')}</i></div>`;
 q('.best').innerHTML=R.goals?'':`<small>Best</small>${fmtN(Math.max(best(),R.score))}`;q('.combo').innerHTML=R.combo>1?`<small>Combo</small>x${R.combo}<i>${[0,1,2].map(i=>`<u class="${i<3-R.miss?'on':''}"></u>`).join('')}</i>`:'';
 for(const k of['undo','swap']){q(`[data-t=${k}] em`).textContent=R[k];q(`[data-t=${k}]`).classList.toggle('no',!R[k]||k=='undo'&&!back)}
 const st=pg.root.style;st.setProperty('--a',t.edge[0]);st.setProperty('--b',t.edge[1]);st.setProperty('--c',t.edge[2])}

/* ---------- play ---------- */
function reset(){anim=[];gone=[];flying=[];dying=null;drag=null;hover=null;morph=null;back=null;heat=0;fx.clear();pg.sheet('')}
const showScore=()=>pg.q('.score').textContent=fmtN(shown);
function begin(m){mode=m;reset();R=fresh();shown=0;if(m=='quest'){R.level=questAt();const b=questBoard(R.level);R.grid=b.g;R.goals=b.goals;R.goals0=b.goals.slice();R.theme=(R.level-1)%6;R.undo=1;if(!calm)R.grid.forEach((r,y)=>r.forEach((v,x)=>v&&anim.push({x,y,t:0,d:(x+y)*.03,k:.3})))}th=R.theme;deal();save();showScore();paint();fx.word(m=='quest'?'Level '+R.level:'Go!',bx+S*4,by+S*3.6,54,THEMES[th].edge[0])}
function enter(m){mode=m;const d=store.get('blast-run-'+m,null);if(!(d&&d.grid&&d.tray&&d.tray.some(Boolean)))return begin(m);reset();R={...fresh(),...d};shown=R.score;th=R.theme;R.tray.forEach(t=>{if(t){t.from=null;t.spin=0;t.born=1}});showScore();paint();setTimeout(stuck,400)}
const lift=()=>drag.touch?S*1.35+Math.max(0,drag.p0[1]-drag.p[1])*.22:S*.2;
/* the piece snaps to the nearest open spot, so you never have to be exact */
function snap(){
 const m=drag.t.m,w=m[0].length,h=m.length,px=(drag.p[0]-w*S/2-bx)/S,py=(drag.p[1]-lift()-h*S/2-by)/S;if(py<-1.2||py>N-h+1.2||px<-1.5||px>N-w+1.5)return null;
 let o=null,bd=.95;for(let y=Math.floor(py)-1;y<=py+2;y++)for(let x=Math.floor(px)-1;x<=px+2;x++){const d=Math.hypot(x-px,y-py);if(d<bd&&fits(R.grid,m,x,y)){bd=d;o={x,y}}}return o}
function drop(d,x,y){
 back=JSON.stringify(R);const m=d.t.m,cs=cellsOf(m),col=THEMES[R.theme].cols[d.t.c];R.grid=put(R.grid,m,x,y,d.t.c);R.tray[d.i]=null;R.score+=cs.length;play('place');buzz(15);kick.v+=80;
 const cx=x+m[0].length/2,cy=y+m.length/2;cs.forEach(([i,j])=>{anim.push({x:x+i,y:y+j,t:0,d:0,k:.24,hot:1});fx.burst(bx+(x+i+.5)*S,by+(y+j+.9)*S,col,2,.45,3)});
 R.grid.forEach((r,j)=>r.forEach((v,i)=>{const q=Math.hypot(i+.5-cx,j+.5-cy);if(v&&q<3.6&&!cs.some(([a,b])=>x+a==i&&y+b==j))anim.push({x:i,y:j,t:0,d:q*.032,k:.08})}));
 const l=fullLines(R.grid);if(l.n)clear(l,cx,cy,col);else if(R.combo&&++R.miss>2){R.combo=0;R.miss=0}
 if(R.goals&&R.goals.every(n=>n<=0))return win();if(R.tray.every(t=>!t))deal();save();paint();setTimeout(stuck,l.n?750:280)}
function clear(l,cx,cy,col){
 const hit=new Map(),add=(i,d)=>hit.has(i)||hit.set(i,d);for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(l.rows.includes(y)||l.cols.includes(x))add(y*8+x,Math.hypot(x+.5-cx,y+.5-cy)*.04);
 const boom=[...hit.keys()].filter(i=>((R.grid[i>>3][i%8]-1)/10|0)==BOMB);for(let n=0;n<boom.length;n++){const i=boom[n],X=i%8,Y=i>>3,t=hit.get(i);fx.ring(bx+(X+.5)*S,by+(Y+.5)*S,S*2.6,'#ffb52e',12);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=X+a,y=Y+b,k=y*8+x;if(x<0||y<0||x>7||y>7)continue;const v=R.grid[y][x];if(v&&((v-1)/10|0)==BOMB&&!boom.includes(k))boom.push(k);add(k,t+.09)}}
 R.combo++;R.miss=0;const before=R.lines;R.lines+=l.n;let picked=0;
 for(const[i,d]of hit){const x=i%8,y=i>>3,v=R.grid[y][x];if(!v)continue;gone.push({x,y,v:v-1,t:-d,a:(Math.random()-.5)*2.4});const k=(v-1)/10|0;if(R.goals&&k>1&&R.goals[k-2]>0){R.goals[k-2]--;picked++;flying.push({k,x:bx+(x+.5)*S,y:by+(y+.5)*S,t:-d-.1})}R.grid[y][x]=0}
 for(const y of l.rows)fx.bar(bx,by+y*S,S*8,S,col,cx/8);for(const x of l.cols)fx.bar(bx+x*S,by,S,S*8,col,cy/8);fx.ring(bx+cx*S,by+cy*S,S*(2.4+l.n),col,7);
 const pts=l.n*l.n*10*R.combo+boom.length*40+picked*15,tier=Math.min(5,l.n-1+(R.combo>>1)),mx=bx+4*S,my=by+Math.max(1.4,Math.min(6.4,cy))*S;R.score+=pts;kick.zv+=.22+l.n*.12;kick.v+=60;
 fx.word(['Nice!','Great!','Awesome!','Amazing!','Unreal!','LEGENDARY!'][tier],mx,my,Math.min(S*1.75,40+tier*6),['#5fe3ff','#7dff9a','#ffd23f','#ff9b3f','#ff5d9e','#d08bff'][tier],1.15);fx.word('+'+fmtN(pts)+(R.combo>1?'   x'+R.combo:''),mx,my+S*1.02,27,'#ffffff');if(boom.length)setTimeout(()=>fx.word('Boom!',mx,my-S*1.05,38,'#ffb52e'),130);
 play(tier>2?'big':'wave',1+Math.min(R.combo-1,8)*.18);if(l.n>1)play('slam',.8,.7,.05);buzz(l.n>1?[25,30,50]:30);anim=anim.filter(a=>R.grid[a.y][a.x]);
 const empty=R.grid.every(r=>r.every(v=>!v));if(empty){R.score+=300;setTimeout(()=>{fx.word('Board clear! +300',mx,by+S*2,36,'#7dff9a',1.5);play('big',2)},460)}
 if(!R.goals&&(empty||(R.lines/8|0)>(before/8|0)))setTimeout(()=>shift(cx,cy),520)}
/* swap theme: every block flips to the new material, in a wave */
function shift(cx,cy){if(!pg.on)return;const from=R.theme;R.theme=(R.theme+1)%6;morph={from,to:R.theme,cx,cy,t:0};th=R.theme;play('big',1.4,.8);play('start',1,.9,.5);buzz([20,30,20,30,50]);fx.word(THEMES[th].name,bx+S*4,by+S*4,58,THEMES[th].edge[0],1.7);fx.ring(bx+cx*S,by+cy*S,S*8,THEMES[th].edge[1],14);save();paint()}
function win(){R.won=1;store.set('blast-quest',R.level+1);store.set('blast-run-quest',null);paint();play('big',2,.8,.35);buzz([30,40,30,40,90]);
 setTimeout(()=>{if(!pg.on)return;fx.word('Level clear!',bx+S*4,by+S*3.6,56,'#7dff9a',1.8);R.grid.forEach((r,y)=>r.forEach((v,x)=>{if(v)gone.push({x,y,v:v-1,t:-(x+y)*.04,a:2})}));R.grid=fresh().grid;play('wave',2)},620);
 setTimeout(()=>pg.on&&pg.sheet(`<h2>Level ${R.level} clear!</h2><div class="big">${fmtN(R.score)}</div><p>Next up: level ${R.level+1}, with a new board to crack.</p><div class="opts"><button class="go" data-g="again">Next level</button><button data-g="home">Back to games</button></div>`),2300)}
function stuck(){
 if(!pg.on||dying||drag||R.over||R.won||pg.sheeted||R.tray.some(t=>t&&anyRoom(R.grid,t.m)))return;save();play('bad');
 if(!R.swap&&!(R.undo&&back))return end();
 pg.sheet(`<h2>No moves left!</h2><p>Nothing fits, even turned around. Want to save it?</p><div class="opts">${R.swap?`<button class="go" data-t="swap">${GLYPH.swap}New pieces (${R.swap})</button>`:''}${R.undo&&back?`<button class="go" data-t="undo">${GLYPH.undo}Undo (${R.undo})</button>`:''}<button data-t="end">End run</button></div>`)}
function tool(t){
 if(dying||R.won)return;if(t=='end'){pg.sheet('');return end()}
 if(t=='undo'){if(!R.undo||!back)return play('bad');const n=R.undo-1;R={...JSON.parse(back),undo:n};back=null;anim=[];gone=[];morph=null;th=R.theme;pg.sheet('');play('rot',.7);R.tray.forEach(t=>t&&(t.born=1))}
 if(t=='swap'){if(!R.swap)return play('bad');R.swap--;back=null;pg.sheet('');deal()}
 save();paint();setTimeout(stuck,400)}
function end(){R.over=true;const top=mode=='classic'&&R.score>=best()&&R.score>0;save();dying={t:0,top};play('over')}
function over(){pg.sheet(R.goals?`<h2>So close!</h2><div class="goals wide">${[GEM,STAR].map((k,i)=>R.goals[i]>0?`<span><img alt="" src="${chip(k)}">${R.goals[i]} to go</span>`:'').join('')}</div><div class="opts"><button class="go" data-g="again">Try level ${R.level} again</button><button data-g="home">Back to games</button></div>`:
 `<h2>${dying.top?'New best!':'Game over'}</h2><div class="big">${fmtN(R.score)}</div><p>${dying.top?'That is your highest score yet.':'Best: '+fmtN(best())}</p><div class="opts"><button class="go" data-g="again">Play again</button><button data-g="modes">Change mode</button><button data-g="home">Back to games</button></div>`);if(dying.top)play('combo')}
function pause(){play('pick');pg.sheet(`<h2>Paused</h2><ul class="how">${Pads.on?Pads.how('blast'):Keys.desk()?'<li>Drag a piece on. Click it to turn it, or right click while you hold it.</li><li>Keys: 1, 2, 3 pick up, arrows move, R turns, Space puts it down.</li>':'<li>Drag a piece on. Tap it to turn it.</li>'}<li>Fill a row or column to blast it.</li><li>Blast again within 3 moves to grow your combo.</li><li>Bombs take out everything around them.</li>${R.goals?'<li>Blast lines with gems and stars in them to collect them.</li>':'<li>Every 8 lines, or an empty board, brings a new theme.</li>'}</ul><div class="opts"><button class="go" data-g="resume">Keep playing</button><button data-g="again">${R.goals?'Restart level':'New game'}</button><button data-g="modes">Change mode</button><div class="two"><button data-g="saves">Saves</button><button data-g="home">All games</button></div></div>`)}
function choose(){const has=m=>{const d=store.get('blast-run-'+m,null);return d&&d.tray&&d.tray.some(Boolean)};pg.sheet(`<h2>Block Blast</h2><div class="modes"><button data-g="classic"><b>Classic</b>Go for a high score.<small>${has('classic')?'Game in progress':best()?'Best '+fmtN(best()):'Endless'}</small></button><button data-g="quest"><b>Quest</b>Blast out the gems and stars.<small>Level ${questAt()}${has('quest')?', in progress':''}</small></button></div><div class="opts"><button data-g="home">Back to games</button></div>`)}

/* ---------- drawing ---------- */
const spr=(v,t=th)=>pg.sprite(`${t}/${v}`,S,S,(c,w)=>{c.fillStyle='rgba(0,0,0,.4)';rr(c,2.5,4,w-4,w-4.5,w*.2);c.fill();block(c,1.5,1,w-3.5,v,t)});
const dull=()=>pg.sprite('dull'+th,S,S,(c,w)=>{c.globalAlpha=.5;block(c,1.5,1,w-3.5,5,th);c.globalAlpha=.62;c.fillStyle='#1a1c2c';rr(c,1.5,1,w-3.5,w-3.5,w*.2);c.fill()});
const halo=()=>pg.sprite('halo'+th,S*8+90,S*8+90,(c,w)=>{c.save();c.shadowColor=THEMES[th].edge[1];c.shadowBlur=34*pg.D*.7;c.strokeStyle=THEMES[th].edge[0];c.lineWidth=5;rr(c,35,35,w-70,w-70,18);c.stroke();c.stroke();c.restore()});
function piece(m,col,x,y,s,a=0,grey){const c=pg.c,w=m[0].length,h=m.length;c.save();c.translate(x,y);if(a)c.rotate(a);for(const[i,j,v]of cellsOf(m))pg.put(grey?dull():spr(col+(v-1)*10),(i-w/2+.5)*s,(j-h/2+.5)*s,s/S);c.restore()}
function frame(){
 const dt=pg.step(),{c,W,H}=pg;if(!R)return;
 if(morph){morph.t+=dt;c.drawImage(scene(morph.from),0,0,W,H);c.globalAlpha=Math.min(1,morph.t/.9);c.drawImage(scene(morph.to),0,0,W,H);c.globalAlpha=1;if(morph.t>1.5)morph=null}else c.drawImage(scene(th),0,0,W,H);
 if(!calm){c.fillStyle=THEMES[th].edge[0];for(const m of motes){m.y-=m.v*dt;if(m.y<-8){m.y=H+8;m.x=Math.random()*W}if(m.x>bx-10&&m.x<bx+S*8+10&&m.y>by-10&&m.y<(pg.lie?H:trayY+trayH))continue;c.globalAlpha=.3+.1*Math.sin(m.s+m.y*.02);c.beginPath();c.arc(m.x+Math.sin(m.y*.018+m.s)*9,m.y,m.r,0,TAU);c.fill()}c.globalAlpha=1}
 /* the board glows warmer as a combo builds */
 heat+=((R.combo>1?Math.min(1,(R.combo-1)/5):0)-heat)*Math.min(1,dt*2.5);if(heat>.02){c.globalAlpha=heat*.85;pg.put(halo(),bx+S*4,by+S*4);c.globalAlpha=1}
 kick.v+=(-kick.y*430-kick.v*23)*dt;kick.y+=kick.v*dt;kick.zv+=(-kick.z*300-kick.zv*17)*dt;kick.z+=kick.zv*dt;c.save();if(!calm){c.translate(bx+S*4,by+S*4+kick.y);c.scale(1+kick.z*.13,1+kick.z*.13);c.translate(-bx-S*4,-by-S*4)}
 if(drag&&drag.far>9){const h=snap(),k=h?h.x+','+h.y:'';if(k!=(hover?hover.k:'')){hover=h?{...h,k,lines:fullLines(put(R.grid,drag.t.m,h.x,h.y,drag.t.c))}:null;if(h)play(hover.lines.n?'rot':'tick',1,.3)}}else hover=null;
 const hot=hover&&hover.lines.n,will=(i,j)=>hot&&(hover.lines.rows.includes(j)||hover.lines.cols.includes(i)),col=drag&&THEMES[th].cols[drag.t.c];
 if(hot){c.fillStyle=glass(col,.3);for(const y of hover.lines.rows){rr(c,bx-3,by+y*S,S*8+6,S,S*.2);c.fill()}for(const x of hover.lines.cols){rr(c,bx+x*S,by-3,S,S*8+6,S*.2);c.fill()}}
 if(hover){c.globalAlpha=.46;for(const[i,j,v]of cellsOf(drag.t.m))pg.put(spr(drag.t.c+(v-1)*10),bx+(hover.x+i+.5)*S,by+(hover.y+j+.5)*S);c.globalAlpha=1}
 const push={},glow={};anim=anim.filter(a=>{a.t+=dt;const e=(a.t-a.d)/.36;if(e>1)return false;if(e>0){push[a.y*8+a.x]=-Math.sin(e*Math.PI*2.5)*(1-e)*a.k;if(a.hot)glow[a.y*8+a.x]=1-e}else if(a.k>=.3)push[a.y*8+a.x]=-1;return true});if(dying)dying.t+=dt;
 R.grid.forEach((r,j)=>r.forEach((v,i)=>{if(!v)return;const X=bx+(i+.5)*S,Y=by+(j+.5)*S,k=1+(calm?0:push[j*8+i]||0);if(k<=0)return;if(dying&&dying.t>(i*.02+(7-j)*.11)+.25)return pg.put(dull(),X,Y);
  let t=th,kx=1;if(morph){const e=(morph.t-Math.hypot(i+.5-morph.cx,j+.5-morph.cy)*.075)/.4;if(e<.5)t=morph.from;if(e>0&&e<1&&!calm)kx=Math.max(.04,Math.abs(Math.cos(e*Math.PI)))}
  const w=will(i,j),n=v-1;pg.put(spr(w?drag.t.c+(n/10|0)*10:n,t),X,Y-(w?2:0),k*(w?1.05:1),0,kx);if(glow[j*8+i]&&!calm){c.globalAlpha=.3*glow[j*8+i];c.fillStyle='#fff';rr(c,X-S/2+2,Y-S/2+2,S-4,S-4,S*.2);c.fill();c.globalAlpha=1}}));
 fx.under(c,dt);
 gone=gone.filter(g=>{const was=g.t;g.t+=dt*3.4;const X=bx+(g.x+.5)*S,Y=by+(g.y+.5)*S;if(g.t<=0){pg.put(spr(g.v),X,Y);return true}if(was<=0)fx.burst(X,Y,THEMES[th].cols[g.v%10],8,1,S*.17);const e=Math.min(1,g.t),k=e<.35?1+e*.7:1.245*(1-(e-.35)/.65);if(k>.01)pg.put(spr(g.v),X,Y,k,calm?0:g.a*e*e*.5);return e<1});
 c.restore();
 R.tray.forEach((t,i)=>{if(!t||drag&&drag.i==i)return;t.born=(t.born??1)+dt;const s=trayCell(t.m),[tx,ty0]=slotAt(i),ty=ty0-(pg.lie?1:5),ok=anyRoom(R.grid,t.m);if(t.spin)t.spin=Math.min(0,t.spin+dt*7.5);if(t.hop)t.hop=Math.max(0,t.hop-dt*4);
  const e=calm?1:Math.max(0,Math.min(1,t.born*3.8)),pop=e<1?e*(1+1.9*Math.sin(e*Math.PI)*(1-e)):1;if(pop<=0)return;
  if(t.from){t.from.t+=dt*6.5;const q=Math.min(1,t.from.t),z=1-(1-q)**3;piece(t.m,t.c,t.from.x+(tx-t.from.x)*z,t.from.y+(ty-t.from.y)*z,S*t.from.k+(s-S*t.from.k)*z);if(q>=1)t.from=null;return}
  piece(t.m,t.c,tx,ty-(t.hop?Math.sin(t.hop*Math.PI)*8:0),s*pop,(t.spin||0)*Math.PI/2,!ok||dying&&dying.t>.6)});
 if(drag){const f9=drag.far>9,ex=f9?drag.p[0]:drag.x,ey=f9?drag.p[1]-lift():drag.y,f=Math.min(1,dt*32);drag.x+=(ex-drag.x)*f;drag.y+=(ey-drag.y)*f;drag.k+=((f9?1:trayCell(drag.t.m)/S*1.14)-drag.k)*Math.min(1,dt*20);piece(drag.t.m,drag.t.c,drag.x,drag.y,S*drag.k,calm?0:Math.max(-.1,Math.min(.1,(ex-drag.x)*.006)))}
 flying=flying.filter(f=>{f.t+=dt*1.5;if(f.t<=0)return true;const el=pg.q('.g'+f.k)?.getBoundingClientRect(),e=Math.min(1,f.t),z=e*e*(3-2*e),tx=el?el.left+el.width/2:W/2,ty=el?el.top+el.height/2:30,x=f.x+(tx-f.x)*z+Math.sin(e*Math.PI)*30,y=f.y+(ty-f.y)*z,s=pg.sprite('fly'+f.k,50,50,c=>(f.k==GEM?gem:starAt)(c,25,25,15));pg.put(s,x,y,1.35-.55*e,calm?0:e*5);if(e<1)return true;play('tick',2,.8);return false});
 fx.over(c,dt);
 if(shown!=R.score){const d=R.score-shown;shown+=Math.sign(d)*Math.max(1,Math.ceil(Math.abs(d)*Math.min(1,dt*9)));if(d>0&&shown>R.score||d<0&&shown<R.score)shown=R.score;const el=pg.q('.score');el.textContent=fmtN(shown);el.classList.toggle('up',!calm&&d>9&&shown!=R.score)}
 if(dying&&dying.t>1.6&&!dying.told){dying.told=1;over()}}
function open(){if(!pg)build();pg.show(true);const m=store.get('blast-mode','classic'),d=store.get('blast-run-classic',null);mode='classic';reset();R={...fresh(),...(d&&d.grid?d:{})};R.tray=(R.tray||[]).map(t=>t&&{...t,born:1,from:null,spin:0});shown=R.score;th=R.theme;layout();pg.q('.score').textContent=fmtN(shown);paint();choose()}
/* picture for the home page */
function card(c,w,h){c.fillStyle=ramp(c,0,0,w,h,['#2a2f7a','#3b1f6e','#7a1f5c']);c.fillRect(0,0,w,h);orb(c,w*.85,h*.2,h*1.1,'#ff5d9e',.5);orb(c,w*.55,h*1.1,h,'#27c4f2',.4);const s=h/3.6,g=[[0,0,0,3,3,6],[0,2,2,3,3,6],[1,2,2,5,6,6],[1,1,1,5,5,5]];c.save();c.translate(w-s*5.6,h*.03);c.rotate(-.05);g.forEach((r,y)=>r.forEach((v,x)=>{if(y==0&&x<3||y==1&&x==0)return;c.fillStyle='rgba(0,0,0,.35)';rr(c,x*s+3,y*s+5,s-3,s-3,s*.2);c.fill();block(c,x*s+1,y*s+1,s-3,v+(x==3&&y==2?0:0)+(x==4&&y==1?20:0)+(x==3&&y==3?10:0),0)}));c.restore();c.fillStyle=ramp(c,0,0,w*.72,0,['rgba(30,20,80,.92)','rgba(40,24,96,.66)','rgba(40,24,96,0)']);c.fillRect(0,0,w,h)}
return{key,cycle,wheel(){if(drag)spin()},alt(){if(drag)spin()},open,keep(){if(R&&!R.over&&!R.won&&R.tray.some(Boolean))save()},close(){if(R&&!R.won&&R.tray.some(Boolean))save();pg.sheet('');pg.show(false)},frame,block,card,note(){const q=questAt();return best()?`Best ${fmtN(best())}`+(q>1?`, Quest level ${q}`:''):'Fill lines, build combos'},begin,shift,get R(){return R},get geo(){return{S,bx,by,trayY,trayH,x0:pg.x0,cw:pg.cw}},layout,paint,fits,anyRoom,turnsOf,cellsOf,fullLines,put}})();
