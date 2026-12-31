/* Stacker: a sharp, dark, fast falling block game in the spirit of handheld stackers. */
const Stack=(()=>{
const COLS=10,ROWS=22,HID=2,GOLD=9;
const KICK={'01':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'10':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'12':[[0,0],[1,0],[1,-1],[0,2],[1,2]],'21':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],'23':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],'32':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'30':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],'03':[[0,0],[1,0],[1,1],[0,-2],[1,-2]]};
const IKICK={'01':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'10':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'12':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]],'21':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'23':[[0,0],[2,0],[-1,0],[2,1],[-1,-2]],'32':[[0,0],[-2,0],[1,0],[-2,-1],[1,2]],'30':[[0,0],[1,0],[-2,0],[1,-2],[-2,1]],'03':[[0,0],[-1,0],[2,0],[-1,2],[2,-1]]};
const FLIP=[[[0,0],[0,1],[1,1],[-1,1],[1,0],[-1,0]],[[0,0],[1,0],[1,2],[1,1],[0,2],[0,1]],[[0,0],[0,-1],[-1,-1],[1,-1],[-1,0],[1,0]],[[0,0],[-1,0],[-1,2],[-1,1],[0,2],[0,1]]];
/* I O T S Z J L */
const SHP=['0000111100000000','1111','010111000','011110000','110011000','100111000','001111000'].map(t=>{const n=Math.sqrt(t.length);return Array.from({length:n},(_,j)=>[...t.slice(j*n,j*n+n)].map(Number))});
const HUE=['#19d3f3','#ffd21f','#b04dff','#3ddc5b','#ff3b57','#3f74ff','#ff8f1f'],GOLDC='#ffe9a3';
const MODES={climb:['Marathon','Endless. Faster every 10 lines.'],sprint:['Sprint','40 lines, as fast as you can.'],blitz:['Blitz','2 minutes. Biggest score wins.'],zen:['Zen','No speed up. No game over.']};
/* the border color changes as you level up */
const GLOW=[['#19d3f3','#3f74ff'],['#3ddc5b','#19d3f3'],['#ffd21f','#3ddc5b'],['#ff8f1f','#ffd21f'],['#ff3b57','#ff8f1f'],['#ff4fc3','#ff3b57'],['#b04dff','#ff4fc3'],['#3f74ff','#b04dff']];
/* ---------- block skins ---------- */
const PIX=['33333332','32222221','32442221','32422221','32222221','32222221','32222221','21111110'];
const SKINS={
 Classic(c,s,q){c.fillStyle=q;c.fillRect(0,0,s,s);const b=s*.13;for(const[p,f]of[[[[0,0],[s,0],[s-b,b],[b,b]],lite(q,.62)],[[[0,0],[b,b],[b,s-b],[0,s]],lite(q,.3)],[[[s,0],[s,s],[s-b,s-b],[s-b,b]],dark(q,.3)],[[[0,s],[b,s-b],[s-b,s-b],[s,s]],dark(q,.52)]]){c.fillStyle=f;c.beginPath();p.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill()}c.fillStyle=ramp(c,b,b,s-b,s-b,[lite(q,.16),q,dark(q,.14)]);c.fillRect(b,b,s-2*b,s-2*b);c.fillStyle='rgba(255,255,255,.75)';c.fillRect(b*1.6,b*1.6,s*.16,s*.07);c.fillRect(b*1.6,b*1.6,s*.07,s*.16)},
 Neon(c,s,q){c.fillStyle=dark(q,.78);c.fillRect(0,0,s,s);orb(c,s/2,s/2,s*.62,q,.55);c.strokeStyle=q;c.lineWidth=s*.11;c.strokeRect(s*.09,s*.09,s*.82,s*.82);c.strokeStyle=lite(q,.72);c.lineWidth=s*.035;c.strokeRect(s*.09,s*.09,s*.82,s*.82)},
 Pixel(c,s,q){const u=s/8,sh=[dark(q,.62),dark(q,.32),q,lite(q,.42),'#ffffff'];PIX.forEach((r,y)=>[...r].forEach((v,x)=>{c.fillStyle=sh[v];c.fillRect(Math.floor(x*u*pg.D)/pg.D,Math.floor(y*u*pg.D)/pg.D,Math.ceil(u*pg.D)/pg.D+.2,Math.ceil(u*pg.D)/pg.D+.2)}))},
 Gloss(c,s,q){const b=s*.14;rr(c,0,0,s,s,s*.2);c.fillStyle=q;c.fill();rr(c,0,s*.6,s,s*.4,s*.18);c.fillStyle='rgba(0,0,0,.4)';c.fill();rr(c,0,0,s,s*.34,s*.18);c.fillStyle='rgba(255,255,255,.4)';c.fill();rr(c,b,b,s-2*b,s-2*b,s*.12);c.fillStyle=q;c.fill();c.fillStyle=ramp(c,0,0,s,s,['rgba(255,255,255,.44)','rgba(255,255,255,0)','rgba(0,0,0,.33)']);c.fill();rr(c,s*.24,s*.22,s*.16,s*.09,s*.04);c.fillStyle='rgba(255,255,255,.85)';c.fill()},
 Flat(c,s,q){c.fillStyle=q;c.fillRect(0,0,s,s);c.fillStyle=lite(q,.35);c.fillRect(0,0,s,s*.14)}};
let pg,G,S=30,bx=0,by=0,sx=0,sw=70,bgs,boards={},skin='Classic',ghost=true,speedy=1,pop=[],lands=[],rowOff=[],bob={x:0,y:0,vx:0,vy:0},later=null,over=null,shown=0,paused=true,trail=[],timer=0,stars=[],flow=1,glowT=0,glowFrom=0,glowTo=0;
/* the same keys Apotris starts with, and any of them can be changed */
const keys=Binds('stack',[['L','Move left',['ArrowLeft']],['R','Move right',['ArrowRight']],['T','Rotate right',['ArrowUp','KeyX']],['Z','Rotate left',['KeyZ']],['2','Rotate all the way round',['KeyA']],['S','Fall fast',['ArrowDown']],['D','Slam',['Space']],['H','Hold',['KeyC','Shift']],['zone','Zone',['KeyS']]]),DAS=11/60,ARR=2/60;let run={d:0,t:0},locked=0;
/* every finger counts by itself, so one thumb can rest while the other one plays. sideways there are buttons under both thumbs, and they work the moment they're touched */
const F=new Map,TP={L:'<path d="M15 5l-7 7 7 7"/>',R:'<path d="M9 5l7 7-7 7"/>',S:'<path d="M5 9l7 7 7-7"/>',H:'<path d="M20 8H8a4 4 0 0 0-4 4M16 4l4 4-4 4M4 16h12a4 4 0 0 0 4-4M8 20l-4-4 4-4"/>',D:'<path d="M6 4l6 6 6-6M6 10.500l6 6 6-6M5 20.500h14"/>',Z:'<path d="M4 4v6h6M4.600 10a8 8 0 1 1-.4 4.500"/>',T:'<path d="M20 4v6h-6M19.400 10a8 8 0 1 0 .4 4.500"/>'},TN={L:'Left',R:'Right',S:'Fall',H:'Hold',D:'Slam',Z:'Turn left',T:'Turn right'};
let thumbs=true,tpOn=false,tpBox=[];
const softly=p=>keys.held('S')||[...F.values()].some(f=>f.soft&&(f.z||f.cur==p)),lit=(z,v)=>pg.q(`.tp [data-k=${z}]`)?.classList.toggle('on',v),onPad=(x,y)=>tpOn&&tpBox.find(b=>x>=b[1]&&x<b[3]&&y>=b[2]&&y<b[4])?.[0]||'';
const wants=()=>pg.lie&&thumbs&&!Pads.on&&!Keys.desk();
function push(f,z){f.z=z;f.did=true;lit(z,true);if(z=='L'||z=='R'){run={d:z=='L'?-1:1,t:DAS};act(z)}else if(z=='S'){f.soft=true;act('S')}else if(z!='D'||performance.now()-locked>133)act(z)}
function unpush(f){const z=f.z;f.z='';f.soft=false;if(!z)return;if(![...F.values()].some(q=>q!=f&&q.z==z))lit(z,false);if((z=='L'||z=='R')&&run.d==(z=='L'?-1:1)){const o=z=='L'?'R':'L';run=[...F.values()].some(q=>q!=f&&q.z==o)?{d:-run.d,t:DAS}:{d:0,t:0}}}
const allUp=()=>{for(const f of F.values())unpush(f);F.clear()};
const fx=Fx({font:s=>`800 ${s}px "Oxanium","Arial Narrow",sans-serif`,stroke:.22,ink:'#04050a',tilt:0,square:true});
const blank=()=>Array(COLS).fill(0),bestKey=m=>m=='climb'?'stack':'stack-'+m,best=m=>+store.get(bestKey(m),0)||0;
const fresh=m=>({mode:m,grid:Array.from({length:ROWS},blank),bag:[],held:null,used:false,score:0,lines:0,level:1,combo:-1,b2b:0,time:0,power:0,zone:0,gold:0,cur:null,clr:null,pieces:0});
const fits=(m,x,y)=>m.every((r,j)=>r.every((v,i)=>!v||(x+i>=0&&x+i<COLS&&y+j<ROWS&&(y+j<0||!G.grid[y+j][x+i]))));
const speed=()=>G.mode=='zen'?.9:Math.max(.045,.85*Math.pow(.84,(G.mode=='climb'?G.level:G.mode=='blitz'?1+G.lines/6:1)-1));

/* ---------- page ---------- */
function build(){
 pg=Page('stack');pg.auto=1;skin=store.get('stack-skin','Classic');if(!SKINS[skin])skin='Classic';ghost=store.get('stack-ghost',1)==1;thumbs=store.get('stack-thumbs',1)==1;speedy=+store.get('stack-swipe',1);
 pg.col.innerHTML=`<div class="bar"><button data-a="menu" aria-label="Pause">${GLYPH.pause}</button><b class="name"></b><div class="knobs"></div></div><div class="stats"></div><button class="stop" data-t="stop" aria-label="Stop time"><i></i>${GLYPH.bolt}<span></span></button><div class="tp l">${['L','R','S'].map(k=>`<i data-k="${k}" aria-label="${TN[k]}">${svg(TP[k])}</i>`).join('')}</div><div class="tp r">${['H','D','Z','T'].map(k=>`<i data-k="${k}" aria-label="${TN[k]}">${svg(TP[k])}<small>${{H:'Hold',D:'Slam'}[k]||''}</small></i>`).join('')}</div>`;
 pg.root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;b.blur();
  if(d.a=='menu')return pause();if(d.a=='sound'){setMuted(!muted);return knob()}if(d.a=='motion'){setCalm(!calm);return knob()}if(d.t=='stop')return stopTime();
  if(d.m){play('pick');return begin(d.m)}if(d.skin){skin=d.skin;store.set('stack-skin',skin);pg.sp={};play('rot');return options()}if(d.key){keysPage(d.key);return Keys.wait(k=>{if(k&&k!='Enter'&&k!='KeyP')keys.set(d.key,k);keysPage()})}if(d.ghost!=null){ghost=!ghost;store.set('stack-ghost',ghost?1:0);play('rot');return options()}if(d.thumbs!=null){thumbs=!thumbs;store.set('stack-thumbs',thumbs?1:0);play('rot');layout();return options()}if(d.swipe){speedy=+d.swipe;store.set('stack-swipe',speedy);play('rot');return options()}
  if(d.g){play('pick');({resume:()=>resume(),home:()=>App.home(),saves:()=>App.saves('stack'),again:()=>begin(G.mode),modes:choose,options,keys:()=>keysPage(),keysback:()=>{keys.reset();keysPage()},back:()=>pauseSheet()})[d.g]()}});
 const root=pg.root;
 root.onpointerdown=e=>{if(e.target.closest('button,.sheet')||paused||over)return;const[X,Y]=pg.at(e),f={x:X,y:Y,sx:X,sy:Y,t0:e.timeStamp,did:false,moved:false,soft:false,z:'',trail:[[e.timeStamp,Y]],cur:G.cur},z=onPad(X,Y);F.set(e.pointerId,f);if(z){f.pad=1;push(f,z)}try{root.setPointerCapture(e.pointerId)}catch(_){}};
 root.onpointermove=e=>{const f=F.get(e.pointerId);if(!f)return;const[x,y]=pg.at(e),step=Math.max(18,S*.82)*speedy;if(f.pad){/* a thumb can slide from left to right without letting go */const z=onPad(x,y);if(z!=f.z&&'LRS'.includes(f.z||'L')&&(!z||'LRS'.includes(z))){unpush(f);if(z)push(f,z)}return}f.trail.push([e.timeStamp,y]);while(f.trail.length>2&&e.timeStamp-f.trail[0][0]>90)f.trail.shift();
  if(Math.hypot(x-f.sx,y-f.sy)>10)f.moved=true;if(!G.cur){f.x=x;f.y=y;return}if(f.cur!=G.cur){f.cur=G.cur;f.soft=false;f.y=y;f.sy=y;f.sx=x;f.x=x}
  while(x-f.x>step){act('R');f.x+=step;f.y=y;f.did=true}while(f.x-x>step){act('L');f.x-=step;f.y=y;f.did=true}
  if(y-f.y>S*.75&&Math.abs(y-f.sy)>Math.abs(x-f.sx)*.8)f.soft=f.did=true;if(y<f.last-3)f.soft=false;f.last=y};
 root.onpointerup=e=>{const f=F.get(e.pointerId);if(!f)return;F.delete(e.pointerId);if(f.pad)return unpush(f);if(paused||over)return;const[EX,EY]=pg.at(e),dx=EX-f.sx,dy=EY-f.sy,far=Math.hypot(dx,dy),side=pg.lie?.5:.42,[t0,y0]=f.trail[0],v=(EY-y0)/Math.max(16,e.timeStamp-t0);
  if(f.cur!=G.cur&&f.moved)return;if(v>.75&&dy>Math.max(26,S*.8)&&dy>Math.abs(dx))act('D');else if(dy<-Math.max(30,S*1.3)&&-dy>Math.abs(dx))act('H');/* a thumb rolls a little when it taps. a thumb that was only resting doesn't turn anything */else if(!f.did&&far<24&&e.timeStamp-f.t0<450)act(EX>pg.W*side?'T':'Z')};
 root.onpointercancel=e=>{const f=F.get(e.pointerId);if(f){F.delete(e.pointerId);unpush(f)}};
 addEventListener('resize',()=>pg.on&&layout());document.addEventListener('visibilitychange',()=>{if(document.hidden&&pg.on&&!paused&&!over)pause()})}
const knob=()=>{pg.q('.knobs').innerHTML=knobs()};
/* sideways: hold and score on the left, what's next on the right */
function layoutLie(){const{W,H}=pg;S=Math.floor(Math.min((H-26)/20.6,(W-300)/10,42)*2)/2;bx=Math.round((W-S*10)/2);by=Math.round((H-S*20)/2+S*.2);const l=pg.q('.tp.l'),r=pg.q('.tp.r'),pad=wants();let edge=10,bw=0;tpOn=pad;l.style.display=r.style.display=pad?'':'none';if(pad){edge=Math.max(parseFloat(getComputedStyle(l).left)||10,parseFloat(getComputedStyle(r).right)||10);sw=Math.round(Math.max(86,Math.min(150,bx-26-edge-188)));bw=Math.min(94,Math.floor((bx-14-sw-14-edge-8)/2))}else sw=Math.round(Math.min(150,bx-26));pg.root.classList.toggle('thin',sw<118);sx=bx+S*10+14;lx=bx-14-sw;boards={};bgs=null;const st=pg.root.style;st.setProperty('--sx',lx+'px');st.setProperty('--sw',sw+'px');hyWas='';if(pad){st.setProperty('--tw',bw+'px');st.setProperty('--th',Math.round(Math.min(88,Math.max(60,H*.215)))+'px');tpBox=[...pg.root.querySelectorAll('.tp i')].map(e=>{const q=e.getBoundingClientRect(),[a,b]=pg.at({clientX:q.left,clientY:q.top}),[c,d]=pg.at({clientX:q.right,clientY:q.bottom}),k=e.dataset.k,g=5;/* the outside ones reach all the way to the edge of the screen */let x0=Math.min(a,c)-g,x1=Math.max(a,c)+g,y0=Math.min(b,d)-g,y1=Math.max(b,d)+g;if('LS'.includes(k))x0=-9;if('DT'.includes(k))x1=W+9;if('SZT'.includes(k))y1=H+9;return[k,x0,y0,x1,y1]})}}
let lx=0,hyWas='';
function layout(){
 pg.fit();stars=Array.from({length:44},()=>({x:Math.random()*pg.W,y:Math.random()*pg.H,l:18+Math.random()*90,v:.35+Math.random(),a:.1+Math.random()*.24}));allUp();if(pg.lie)return layoutLie();tpOn=false;pg.root.querySelectorAll('.tp').forEach(e=>e.style.display='none');const{W,H}=pg,top=96,cw=Math.min(W,620);S=Math.floor(Math.min((cw-88)/10,(H-top-16)/20,42));sw=Math.min(112,cw-S*10-26);const total=S*10+12+sw;bx=Math.round((W-total)/2);sx=bx+S*10+12;by=Math.round(top+4+Math.max(0,(H-top-16-S*20)*.3));boards={};bgs=null;
 const st=pg.root.style,ox=(W-Math.min(W,620))/2;st.setProperty('--bx',bx-ox-4+'px');st.setProperty('--bw',total+8+'px');st.setProperty('--sx',sx-ox+'px');st.setProperty('--sw',sw+'px');st.setProperty('--by',by+S*20+4+'px');
}
function backdrop(){if(bgs)return bgs;const{W,H}=pg,[g,c]=pg.layer();c.fillStyle=ramp(c,0,0,0,H,['#0a0c16','#05060b','#030408']);c.fillRect(0,0,W,H);return bgs=g}
function board(i){if(boards[i])return boards[i];const m=30,w=S*10+m*2,h=S*20+m*2,[g,c]=pg.layer(w,h),col=GLOW[i];c.save();c.shadowColor=col[0];c.shadowBlur=22*pg.D*.6;c.fillStyle='#04050a';c.fillRect(m-3,m-3,S*10+6,S*20+6);c.restore();c.fillStyle='#070911';c.fillRect(m,m,S*10,S*20);
 c.fillStyle='rgba(255,255,255,.022)';for(let x=0;x<10;x+=2)c.fillRect(m+x*S,m,S,S*20);c.strokeStyle='rgba(255,255,255,.075)';c.lineWidth=1;c.beginPath();for(let x=1;x<10;x++){c.moveTo(m+x*S,m);c.lineTo(m+x*S,m+S*20)}for(let y=1;y<20;y++){c.moveTo(m,m+y*S);c.lineTo(m+S*10,m+y*S)}c.stroke();
 c.strokeStyle=ramp(c,0,m,0,h-m,[col[0],col[1],col[0]]);c.lineWidth=2.5;c.strokeRect(m-2.5,m-2.5,S*10+5,S*20+5);return boards[i]={g,w,h,m}}
const tint=()=>(G.mode=='climb'?G.level-1:G.mode=='sprint'?1:G.mode=='blitz'?4:6)%8;
function hud(){
 const box=(l,v)=>`<div><small>${l}</small><b>${v}</b></div>`,m=G.mode;pg.q('.name').textContent=MODES[m][0];
 const h=(m=='sprint'?box('Lines left',Math.max(0,40-G.lines))+box('Time',clock(G.time))+box('Best',best(m)?clock(best(m)):'None'):box('Score',fmtN(shown))+box('Lines',G.lines)+(m=='blitz'?box('Time left',clock(Math.max(0,120-G.time))):m=='zen'?box('Time',clock(G.time).split('.')[0]):box('Level',G.level)));const el=pg.q('.stats');if(el._h!=h){el._h=h;el.innerHTML=h}
 const s=pg.q('.stop'),k=G.zone>0?G.zone/12:G.power/8;const kk=Math.min(1,k).toFixed(3);if(s._k!=kk){s._k=kk;s.style.setProperty('--k',kk)}s.classList.toggle('ready',G.power>=8&&!G.zone);s.classList.toggle('live',G.zone>0);const t=G.zone>0?Math.ceil(G.zone)+'s':G.power>=8?'ZONE':`${Math.floor(G.power)} / 8`,sp=s.querySelector('span');if(sp.textContent!=t)sp.textContent=t}
const accent=()=>{const g=GLOW[glowTo];pg.root.style.setProperty('--a',g[0]);pg.root.style.setProperty('--b',g[1])};
function setGlow(i){if(i==glowTo)return;glowFrom=glowTo;glowTo=i;glowT=0;accent()}

/* sideways: once straight away, a short wait, then a steady run. the newest direction wins */
function key(k,down,again){if(k=='Escape'||k=='KeyP')return false;const j=keys.job(k);if(!down){if(j=='L'||j=='R'){const o=j=='L'?'R':'L';if(run.d==(j=='L'?-1:1)&&!keys.held(j))run=keys.held(o)?{d:-run.d,t:DAS}:{d:0,t:0}}return false}
 if(paused||over)return false;if(!j)return false;if(again)return true;if(j=='zone'){stopTime();return true}if(j=='L'||j=='R'){run={d:j=='L'?-1:1,t:DAS};act(j)}else if(j=='D'){/* a piece that just landed by itself doesn't take the next one with it */if(performance.now()-locked>133)act('D')}else if(j!='S')act(j);else act('S');return true}
function runStep(dt){if(!run.d)return;run.t-=dt;if(!G.cur){run.t=Math.max(0,run.t);return}while(run.t<=0){act(run.d<0?'L':'R');run.t+=ARR}}

/* ---------- play ---------- */
function fill(){while(G.bag.length<7){const b=[0,1,2,3,4,5,6];while(b.length)G.bag.push(b.splice(Math.random()*b.length|0,1)[0])}}
function spawn(k){const m=SHP[k];G.pieces++;G.cur={k,m,r:0,x:(COLS-m.length)>>1,y:0,fall:0,lock:0,resets:0,spun:false,ox:0,oy:0,a:0};if(!fits(m,G.cur.x,0))return topOut();if(fits(m,G.cur.x,1))G.cur.y=1}
function next(){fill();G.used=false;spawn(G.bag.shift());fill();/* pressed while the lines were clearing: it counts for the new piece */if(later&&G.cur&&!over){const a=later;later=null;act(a)}later=null}
function topOut(){
 if(G.zone>0){G.cur=null;return endStop()}
 if(G.mode=='zen'){for(let y=0;y<ROWS-8;y++)G.grid[y].forEach((v,x)=>{if(v)pop.push({x,y,c:v-1,t:-(ROWS-8-y)*.02})});G.grid=G.grid.map((r,y)=>y<ROWS-8?blank():r);say('CLEANED UP',30,'#3ddc5b');play('big');G.cur=null;return next()}
 finish()}
function act(a){
 const p=G.cur;if(!p&&G.clr&&!paused&&!over&&'TZ2H'.includes(a)){later=a;return}if(!p||paused||over||timer>0&&a!='L'&&a!='R'&&a!='T'&&a!='Z'&&a!='2')return;
 if(a=='L'||a=='R'){const d=a=='L'?-1:1;if(fits(p.m,p.x+d,p.y)){p.x+=d;p.ox-=d;p.spun=false;nudge(p);play('move',1,.45)}else bob.vx+=d*34}
 if(a=='T'||a=='Z')rotate(p,a=='T'?1:-1);if(a=='2')rotate(p,2);
 if(a=='S'&&fits(p.m,p.x,p.y+1)){p.y++;p.oy-=1;p.fall=0;G.score++;p.spun=false;play('tick',.7,.5)}
 if(a=='D'){const y0=p.y;while(fits(p.m,p.x,p.y+1)){p.y++;G.score+=2;p.spun=false}if(!calm&&p.y>y0+1)p.m[0].forEach((_,i)=>{const j=p.m.findIndex(r=>r[i]);if(j>=0)trail.push({x:p.x+i,y0:y0+j,y1:p.y+j,c:p.k,t:1})});bob.vy+=190;p.ox=p.oy=p.a=0;play('slam',.8,1);buzz(22);lock(true)}
 if(a=='H'){if(G.used)return play('bad',1,.4);const h=G.held;G.held=p.k;play('pick');if(h==null)next();else spawn(h);G.used=true}}
function nudge(p){if(p.resets<15){p.lock=0;p.resets++}}
function rotate(p,d){if(p.k==1)return play('tick');const n=p.m.length,m=p.m.map((r,y)=>r.map((_,x)=>d==2?p.m[n-1-y][n-1-x]:d>0?p.m[n-1-x][y]:p.m[x][n-1-y])),to=(p.r+d+4)%4;
 for(const[dx,dy]of(d==2?FLIP[p.r]:(p.k==0?IKICK:KICK)[''+p.r+to]))if(fits(m,p.x+dx,p.y-dy)){p.m=m;p.r=to;p.x+=dx;p.y-=dy;p.a=-d;p.spun=true;nudge(p);play('rot',1,.6);buzz(6);return}play('tick',.6)}
const spinning=p=>p.spun&&p.k==2&&[[0,0],[2,0],[0,2],[2,2]].filter(([a,b])=>{const x=p.x+a,y=p.y+b;return x<0||x>=COLS||y>=ROWS||(y>=0&&G.grid[y][x])}).length>=3;
function lock(hard){
 const p=G.cur,t=spinning(p);if(!hard){locked=performance.now();play('lock',.9);bob.vy+=45}p.m.forEach((r,j)=>r.forEach((v,i)=>{if(!v)return;const x=p.x+i,y=p.y+j;if(y>=0)G.grid[y][x]=p.k+1;lands.push({x,y,t:0});if(hard&&(y+1>=ROWS||G.grid[y+1]?.[x]))fx.burst(bx+(x+.5)*S,by+(y+1-HID)*S,HUE[p.k],2,.4,3)}));G.cur=null;for(const f of F.values())if(!f.z)f.soft=false;
 const rows=[];G.grid.forEach((r,y)=>{if(r.every(Boolean)&&r[0]!=GOLD)rows.push(y)});
 if(!rows.length){G.combo=-1;if(t){G.score+=400*G.level;say('T-SPIN',30,HUE[2])}return next()}
 if(G.zone>0){for(const y of rows){G.grid.splice(y,1);G.grid.push(Array(COLS).fill(GOLD));G.gold++}G.score+=rows.length*50;play('wave',1+G.gold*.14);buzz(20);bob.vy-=60;say(G.gold+(G.gold==1?' LINE':' LINES'),34,GOLDC);return next()}
 G.combo++;const n=rows.length,big=n==4||t,b2b=big&&G.b2b>0;G.b2b=big?G.b2b+1:0;const pts=Math.round(((t?[0,800,1200,1600]:[0,100,300,500,800])[n]*(b2b?1.5:1)+50*Math.max(0,G.combo))*G.level);G.score+=pts;G.clr={rows,t:0,n};
 rows.forEach(y=>{fx.bar(bx,by+(y-HID)*S,S*10,S,big?GOLDC:GLOW[glowTo][0],.5);G.grid[y].forEach((v,x)=>pop.push({x,y,c:v-1,t:-Math.abs(x-4.5)*.024}))});
 const word=t?`T-SPIN ${['','SINGLE','DOUBLE','TRIPLE'][n]}`:['','SINGLE','DOUBLE','TRIPLE','QUAD!'][n];say(word,n==4?56:t?34:30+n*3,n==4?GOLDC:t?HUE[2]:'#ffffff');let k=1;const sub=(t,c)=>{const y=S*1.15*k++;setTimeout(()=>say(t,22,c,y),50)};sub('+'+fmtN(pts),'#ffffff');if(b2b)sub('BACK TO BACK','#ff4fc3');if(G.combo>0)sub(G.combo+' COMBO','#3ddc5b');
 play(n==4||t?'big':'wave',1+Math.min(8,G.combo)*.2);if(n==4)play('slam',.7,.9,.06);buzz(n==4?[30,30,70]:25);bob.vy+=n*32;if(big)fx.ring(bx+S*5,by+(rows[0]-HID+n/2)*S,S*8,t?HUE[2]:GOLDC,9);G.power=Math.min(8,G.power+n);addLines(n)}
function addLines(n){const was=G.level;G.lines+=n;if(G.mode=='climb'){G.level=1+(G.lines/10|0);if(G.level>was)setTimeout(()=>{if(G&&pg.on&&!over){say('LEVEL '+G.level,40,GLOW[(G.level-1)%8][0],-S*3);setGlow(tint());play('combo',1,.8)}},380)}}
const say=(t,size,col='#ffffff',dy=0)=>fx.word(t,bx+S*5,by+S*7+dy,Math.min(size,S*1.9),col,1.15);
function applyClear(){const rows=G.clr.rows;rows.forEach(y=>{G.grid.splice(y,1);G.grid.unshift(blank());rowOff.splice(y,1);rowOff.unshift({o:0,v:0});for(let j=0;j<=y;j++)rowOff[j].o-=1});G.clr=null;if(G.grid.every(r=>r.every(v=>!v))){G.score+=2000*G.level;say('ALL CLEAR',44,'#3ddc5b',-S*2);play('big',2.2)}if(G.mode=='sprint'&&G.lines>=40)return finish(true);save();next()}
function stopTime(){if(paused||over||G.zone>0||G.clr)return;if(G.power<8){play('bad');return say(`${8-G.power} MORE LINE${G.power==7?'':'S'}`,22)}G.power=0;G.zone=12;G.gold=0;play('big',.6);buzz([40,40,40]);say('ZONE',58,GOLDC);fx.ring(bx+S*5,by+S*10,S*12,GOLDC,10)}
/* when time starts again, every line you saved goes at once */
function endStop(){G.zone=0;const n=G.gold;G.gold=0;if(!n){say('ZONE OVER',26);if(!G.cur&&!G.clr)next();return}
 const rows=[];for(let y=ROWS-n;y<ROWS;y++){rows.push(y);fx.bar(bx,by+(y-HID)*S,S*10,S,GOLDC,.5);G.grid[y].forEach((v,x)=>pop.push({x,y,c:GOLD-1,t:-(ROWS-1-y)*.05-Math.abs(x-4.5)*.02}))}const pts=n*n*60*G.level;G.score+=pts;G.back=G.cur;G.cur=null;G.clr={rows,t:-n*.05,n};say(`${n} LINE${n>1?'S':''}!`,n>5?60:44,GOLDC);setTimeout(()=>say('+'+fmtN(pts),30,'#ffffff',S*1.7),80);play('big',1.6);if(n>5)play('big',2.4,.7,.4);buzz([30,30,30,30,90]);bob.vy+=120;fx.ring(bx+S*5,by+S*(20-n/2),S*13,GOLDC,12);addLines(n)}
function begin(m){store.set('stack-mode',m);G=fresh(m);pop=[];lands=[];trail=[];rowOff=Array.from({length:ROWS},()=>({o:0,v:0}));over=null;allUp();later=null;run={d:0,t:0};shown=0;fx.clear();store.set('stack-run',null);next();setGlow(tint());resume()}
function resume(){pg.sheet('');G.on=1;paused=false;over=null;timer=1.1;pg.last=performance.now();knob();hud();accent();say('READY',40,GLOW[glowTo][0]);play('rot');setTimeout(()=>{if(pg.on&&!paused){say('GO',54,'#ffffff');play('start')}},700)}
function save(){if(G&&!over&&(G.lines||G.score))store.set('stack-run',{...G,cur:null,clr:null,back:null,zone:0,gold:0,next:G.cur?G.cur.k:null,grid:G.grid.map(r=>r[0]==GOLD?blank():r)})}
function pause(){if(over||paused)return;paused=true;allUp();run={d:0,t:0};save();play('pick');pauseSheet()}
const keyList=()=>`<li><b>${keys.one('L')}</b> and <b>${keys.one('R')}</b> move, <b>${keys.one('S')}</b> falls fast</li><li><b>${keys.one('T')}</b> and <b>${keys.one('Z')}</b> rotate, <b>${keys.one('2')}</b> flips it right round</li><li><b>${keys.one('D')}</b> slams, <b>${keys.one('H')}</b> holds, <b>${keys.one('zone')}</b> starts the Zone</li>`;
function keysPage(w){pg.sheet(`<h2>KEYS</h2><div class="kbs">${keys.defs.map(([id,n])=>`<button data-key="${id}">${n}<b>${w==id?'Press a key':keys.name(id)}</b></button>`).join('')}</div><div class="opts"><button data-g="keysback">Back to the Apotris keys</button><button class="go" data-g="options">Done</button></div>`)}
const pauseSheet=()=>pg.sheet(`<h2>PAUSED</h2><ul class="how">${Pads.on?Pads.how('stack'):Keys.desk()?keyList():'<li><b>Drag</b> to move, <b>tap</b> to rotate</li><li><b>Drag down and hold</b> to fall fast</li><li><b>Flick down</b> to slam</li><li><b>Swipe up</b> to hold</li>'}<li><b>Zone</b> charges with 8 lines. It stops time so you can bank lines, then clears them all at once.</li></ul><div class="opts"><button class="go" data-g="resume">Resume</button><button data-g="options">Options</button><button data-g="again">Restart</button><button data-g="modes">Change mode</button><div class="two"><button data-g="saves">Saves</button><button data-g="home">All games</button></div></div>`);
function options(){if(!pg.sheet)return;const sw=n=>{const g=mkCanvas(132,44),c=g.getContext('2d'),D=pg.D;pg.D=1;[2,0,6].forEach((k,i)=>{c.save();c.translate(i*44+1,1);SKINS[n](c,42,HUE[k]);c.restore()});pg.D=D;return g.toDataURL()};
 pg.sheet(`<h2>OPTIONS</h2><h3>Blocks</h3><div class="skins">${Object.keys(SKINS).map(n=>`<button data-skin="${n}" class="${n==skin?'on':''}" aria-pressed="${n==skin}"><img alt="" src="${sw(n)}">${n}</button>`).join('')}</div><h3>Finger speed</h3><div class="seg">${[['1.25','Slow'],['1','Normal'],['0.72','Fast']].map(([v,n])=>`<button data-swipe="${v}" class="${+v==speedy?'on':''}">${n}</button>`).join('')}</div><div class="opts"><button data-g="keys">Keyboard keys</button><button data-thumbs="1">Buttons when sideways: ${thumbs?'on':'off'}</button><button data-ghost="1">Landing guide: ${ghost?'on':'off'}</button><button class="go" data-g="${paused&&!G.on?'modes':'back'}">Done</button></div>`)}
const bestText=m=>best(m)?m=='sprint'?clock(best(m)):fmtN(best(m)):'';
function choose(){paused=true;const run=store.get('stack-run',null);G.on=0;pg.sheet(`<h2>STACKER</h2>${run&&run.grid&&MODES[run.mode]?`<div class="opts"><button class="go" data-g="resume">Continue ${MODES[run.mode][0]}, ${run.lines} lines</button></div>`:''}<div class="modes">${Object.entries(MODES).map(([k,[n,d]])=>`<button data-m="${k}"><b>${n}</b>${d}<small>${bestText(k)}</small></button>`).join('')}</div><div class="opts"><button data-g="options">Options</button><button data-g="home">Back to games</button></div>`)}
function finish(won){const m=G.mode,v=m=='sprint'?G.time:G.score,top=m=='sprint'?won&&(!best(m)||v<best(m)):v>best(m);if(top)store.set(bestKey(m),m=='sprint'?Math.round(v*100)/100:v);store.set('stack-run',null);G.cur=null;over={t:0,won,top};if(won)play('big',2);else play('over');buzz([40,60,40])}
function results(){const m=G.mode,sp=m=='sprint';pg.sheet(`<h2>${over.top?'NEW BEST':over.won&&sp?'FINISHED':m=='blitz'&&over.won?'TIME UP':'GAME OVER'}</h2><div class="big">${sp?over.won?clock(G.time):`${G.lines} / 40`:fmtN(G.score)}</div><div class="nums"><div><small>Lines</small>${G.lines}</div><div><small>${m=='climb'?'Level':'Time'}</small>${m=='climb'?G.level:clock(G.time)}</div><div><small>Pieces / sec</small>${(G.pieces/Math.max(1,G.time)).toFixed(2)}</div></div>${over.top||!bestText(m)?'':`<p>Best: ${bestText(m)}</p>`}<div class="opts"><button class="go" data-g="again">Play again</button><button data-g="modes">Change mode</button><button data-g="home">Back to games</button></div>`);if(over.top)play('combo')}

/* ---------- each frame ---------- */
function update(dt){
 if(timer>0){timer-=dt;return}G.time+=dt;if(G.mode=='blitz'&&G.time>=120&&!G.clr){if(G.zone>0)endStop();else return finish(true)}
 if(G.clr){G.clr.t+=dt;if(G.clr.t>.3){const b=G.back;G.back=null;applyClear();if(b&&!over&&G.cur){G.bag.unshift(G.cur.k);G.pieces--;spawn(b.k)}}return}
 if(G.zone>0&&(G.zone-=dt)<=0)return endStop();
 const p=G.cur;if(!p)return;const soft=softly(p),every=soft?.032:G.zone>0?1e9:speed();
 if(fits(p.m,p.x,p.y+1)){p.fall+=dt;while(p.fall>=every&&fits(p.m,p.x,p.y+1)){p.fall-=every;p.y++;p.spun=false;if(soft){G.score++;p.oy-=.6;if(p.y%2)play('tick',.7,.4)}}p.lock=0}
 else{p.fall=0;p.lock+=dt;if(p.lock>=(G.zone>0?1.2:.5))lock()}}
const tileOf=(c,s=S)=>pg.sprite(skin+c+'_'+Math.round(s*4),s,s,(x,w)=>{x.translate(.5,.5);if(c==GOLD-1){SKINS[skin](x,w-1,'#f5c542');x.fillStyle='rgba(255,255,255,.35)';x.fillRect(w*.3,w*.3,w*.4,w*.4)}else SKINS[skin](x,w-1,HUE[c])});
function mini(k,x,y,s,a=1){const rows=SHP[k].filter(r=>r.some(Boolean)),off=k<2?SHP[k].length/2:1.5;pg.c.globalAlpha=a;rows.forEach((r,j)=>r.forEach((v,i)=>{if(v)pg.put(tileOf(k,s),x+(i-off+.5)*s,y+(j-rows.length/2+.5)*s)}));pg.c.globalAlpha=1}
function frame(){
 const dt=pg.step(),{c,W,H}=pg;if(!G)return;if(pg.lie&&wants()!=tpOn)layout();if(!paused&&!over){runStep(dt);if(!paused&&!over)update(dt)}if(over){over.t+=dt;if(over.t>1.4&&!over.told){over.told=1;results()}}
 c.drawImage(backdrop(),0,0,W,H);glowT=Math.min(1,glowT+dt*1.6);
 /* streaks speed up with your level, and freeze while time is stopped */
 flow+=((G.zone>0||paused?0:1+Math.min(12,1/speed()-1)*.55)-flow)*Math.min(1,dt*3);const col=G.zone>0?GOLDC:GLOW[glowTo][0];if(!calm){for(const s of stars){s.y+=s.v*70*flow*dt;if(s.y>H+s.l){s.y=-s.l;s.x=Math.random()*W}c.globalAlpha=s.a;c.fillStyle=col;c.fillRect(s.x,s.y-s.l,1.5,s.l)}c.globalAlpha=1}
 bob.vy+=(-bob.y*620-bob.vy*28)*dt;bob.y+=bob.vy*dt;bob.vx+=(-bob.x*620-bob.vx*28)*dt;bob.x+=bob.vx*dt;c.save();if(!calm)c.translate(bob.x,bob.y);
 const bd=board(glowTo);if(glowT<1){const o=board(glowFrom);c.drawImage(o.g,bx-o.m,by-o.m,o.w,o.h);c.globalAlpha=glowT}c.drawImage(bd.g,bx-bd.m,by-bd.m,bd.w,bd.h);c.globalAlpha=1;
 if(G.zone>0){c.strokeStyle=GOLDC;c.lineWidth=3;c.strokeRect(bx-2.5,by-2.5,S*10+5,S*20+5);c.fillStyle='rgba(255,226,140,.06)';c.fillRect(bx,by,S*10,S*20);c.fillStyle=GOLDC;c.fillRect(bx,by-2,S*10*Math.max(0,G.zone/12),4)}
 const top=G.grid.findIndex(r=>r.some(v=>v&&v!=GOLD));if(top>=0&&top<HID+4&&!over){c.fillStyle=ramp(c,0,by,0,by+S*5,['rgba(255,59,87,.26)','rgba(255,59,87,0)']);c.fillRect(bx,by,S*10,S*5)}
 c.save();c.beginPath();c.rect(bx-1,by-S*1.02,S*10+2,S*21.02+1);c.clip();
 const X=x=>bx+(x+.5)*S,Y=y=>by+(y-HID+.5)*S,p=G.cur,clearing=G.clr?G.clr.rows:[];
 trail=trail.filter(t=>{t.t-=dt*3.6;if(t.t<=0)return false;c.fillStyle=ramp(c,0,Y(t.y0),0,Y(t.y1),[glass(HUE[t.c],0),glass(HUE[t.c],.6*t.t)]);const k=t.t;c.fillRect(bx+t.x*S+S*(1-k)/2,Y(t.y0),S*k,Y(t.y1)-Y(t.y0));return true});
 rowOff.forEach(r=>{if(r.o<0){if(calm)r.o=0;else{r.v+=120*dt;r.o+=r.v*dt;if(r.o>=0){if(!r.b&&r.v>5){r.b=1;bob.vy+=5}r.o=r.v=0;r.b=0}}}});
 const press={};lands=lands.filter(l=>{l.t+=dt*5;if(l.t>1)return false;press[l.y*10+l.x]=l.t;return true});
 G.grid.forEach((r,y)=>{if(y<HID-1||clearing.includes(y))return;r.forEach((v,x)=>{if(!v)return;const e=press[y*10+x],yy=Y(y+(rowOff[y]?.o||0));if(over&&!over.won&&over.t>(ROWS-y)*.04)c.globalAlpha=.28;pg.put(tileOf(v-1),X(x),yy);c.globalAlpha=1;if(e!=null&&!calm){c.globalAlpha=.38*(1-e);c.fillStyle='#fff';c.fillRect(X(x)-S/2,yy-S/2,S,S);c.globalAlpha=1}})});
 if(p){let gy=p.y;while(fits(p.m,p.x,gy+1))gy++;const col=HUE[p.k];
  if(ghost&&gy>p.y){c.fillStyle=glass(col,.17);c.strokeStyle=glass(lite(col,.35),.9);c.lineWidth=1.6;const has=(i,j)=>p.m[j]&&p.m[j][i];p.m.forEach((r,j)=>r.forEach((v,i)=>{if(!v)return;const x=bx+(p.x+i)*S,y=by+(gy+j-HID)*S;c.fillRect(x,y,S,S);c.beginPath();if(!has(i,j-1)){c.moveTo(x,y+1);c.lineTo(x+S,y+1)}if(!has(i,j+1)){c.moveTo(x,y+S-1);c.lineTo(x+S,y+S-1)}if(!has(i-1,j)){c.moveTo(x+1,y);c.lineTo(x+1,y+S)}if(!has(i+1,j)){c.moveTo(x+S-1,y);c.lineTo(x+S-1,y+S)}c.stroke()}))}
  const f=Math.exp(-dt*70);p.ox*=f;p.oy*=f;p.a*=Math.exp(-dt*48);if(calm)p.ox=p.oy=p.a=0;const n=p.m.length;c.save();c.translate(bx+(p.x+p.ox+n/2)*S,by+(p.y+p.oy-HID+n/2)*S);c.rotate(p.a*Math.PI/2);p.m.forEach((r,j)=>r.forEach((v,i)=>{if(v)pg.put(tileOf(p.k),(i-n/2+.5)*S,(j-n/2+.5)*S)}));c.restore();
  if(!fits(p.m,p.x,p.y+1)&&!calm){c.globalAlpha=.3*Math.min(1,p.lock/.5);c.fillStyle='#000';p.m.forEach((r,j)=>r.forEach((v,i)=>v&&c.fillRect(bx+(p.x+i)*S,by+(p.y+j-HID)*S,S,S)));c.globalAlpha=1}}
 pop=pop.filter(g=>{const was=g.t;g.t+=dt*4.6;const x=X(g.x),y=Y(g.y);if(g.t<=0){pg.put(tileOf(g.c),x,y);return true}if(was<=0){fx.streak(x,y,HUE[g.c]||GOLDC,g.x<5?-1:1,2);fx.burst(x,y,HUE[g.c]||GOLDC,2,.7,S*.16)}const e=Math.min(1,g.t);if(e<1){c.save();c.translate(x,y);c.scale(1+e*.3,1-e);const t=tileOf(g.c);c.drawImage(t.g,-t.w/2,-t.h/2,t.w,t.h);c.restore()}return e<1});
 fx.under(c,dt);c.restore();side(c);c.restore();fx.over(c,dt);
 if(shown!=G.score){const d=G.score-shown;shown+=Math.sign(d)*Math.max(1,Math.ceil(Math.abs(d)*Math.min(1,dt*12)));if(d>0&&shown>G.score||d<0)shown=G.score}hud()}
function side(c){
 if(pg.lie){const s=Math.min(S*.9,(sw-20)/4.2),slot=s*2.6,box=(x,y,h,t)=>{c.fillStyle='rgba(7,9,17,.92)';c.fillRect(x,y,sw,h);c.strokeStyle='rgba(255,255,255,.17)';c.lineWidth=1.2;c.strokeRect(x+.5,y+.5,sw-1,h-1);c.fillStyle='#aab3cc';c.textAlign='center';c.font='700 14px "Oxanium",sans-serif';c.fillText(t,x+sw/2,y+17)},ty=54,n=Math.max(3,Math.min(5,Math.floor((pg.H-ty-38)/slot)));
  box(lx,ty,slot+26,'HOLD');box(sx,ty,slot*n+28,'NEXT');if(G.held!=null)mini(G.held,lx+sw/2,ty+21+slot/2,s,G.used?.35:1);G.bag.slice(0,n).forEach((k,i)=>mini(k,sx+sw/2,ty+24+slot*(i+.5),i?s*.86:s));const hy=ty+slot+34+'px';if(hy!=hyWas){hyWas=hy;pg.root.style.setProperty('--hy',hy)}return}
 const s=Math.min(S*.62,(sw-12)/4.1),mx=sx+sw/2,slot=s*2.75,h1=slot+22,room=S*20-96-h1-8,n=Math.max(3,Math.min(5,Math.floor((room-24)/slot))),h2=slot*n+24,box=(y,h)=>{c.fillStyle='rgba(7,9,17,.92)';c.fillRect(sx,y,sw,h);c.strokeStyle='rgba(255,255,255,.17)';c.lineWidth=1.2;c.strokeRect(sx+.5,y+.5,sw-1,h-1)};
 box(by-3,h1);box(by+h1+5,h2);c.fillStyle='#aab3cc';c.textAlign='center';c.font='700 13px "Oxanium",sans-serif';c.fillText('HOLD',mx,by+13);c.fillText('NEXT',mx,by+h1+21);if(G.held!=null)mini(G.held,mx,by+17+slot/2,s,G.used?.35:1);G.bag.slice(0,n).forEach((k,i)=>mini(k,mx,by+h1+26+slot*(i+.5),i?s*.86:s))}
function open(){if(!pg)build();pg.show(true);over=null;fx.clear();const run=store.get('stack-run',null);if(run&&run.grid&&MODES[run.mode])G={...fresh(run.mode),...run,cur:null,clr:null};else G=fresh(store.get('stack-mode','climb'));if(!MODES[G.mode])G.mode='climb';shown=G.score;rowOff=Array.from({length:ROWS},()=>({o:0,v:0}));pop=[];lands=[];trail=[];glowTo=glowFrom=tint();glowT=1;layout();fill();spawn(G.next??G.bag.shift());G.next=null;fill();knob();hud();accent();choose()}
/* picture for the home page */
function card(c,w,h){c.fillStyle='#05060b';c.fillRect(0,0,w,h);const s=h/6.2,ox=w-s*7.7;c.strokeStyle='rgba(255,255,255,.1)';c.lineWidth=1;for(let x=0;x<9;x++){c.beginPath();c.moveTo(ox+x*s,0);c.lineTo(ox+x*s,h);c.stroke()}for(let y=0;y<7;y++){c.beginPath();c.moveTo(ox,y*s+s*.2);c.lineTo(w,y*s+s*.2);c.stroke()}for(let i=0;i<26;i++){c.fillStyle=glass(HUE[i%2?0:5],.12+(i%5)*.06);c.fillRect((i*97)%w,(i*53)%h,1.5,14+(i*31)%40)}
 ['........','...2....','..222...','........','66..0334','6110.443'].forEach((r,y)=>[...r].forEach((v,x)=>{if(v=='.')return;c.save();c.translate(ox+x*s+.5,y*s+s*.2+.5);SKINS.Classic(c,s-1,HUE[+v]);c.restore()}));c.fillStyle=ramp(c,0,0,w*.74,0,['rgba(5,6,11,.95)','rgba(5,6,11,.7)','rgba(5,6,11,0)']);c.fillRect(0,0,w,h)}
return{key,wheel(d){act(d>0?'T':'Z')},alt(){act('H')},keys,open,keep(){if(!over)save()},close(){run={d:0,t:0};if(!over)save();pg.sheet('');pg.show(false);paused=true},frame,card,note(){const m=Object.keys(MODES).find(best);return m=='climb'?'Best '+fmtN(best(m)):m?`${MODES[m][0]} best ${bestText(m)}`:'Four fast modes'},act,begin,stopTime,get G(){return G},get geo(){return{S,bx,by,sx,sw}},get paused(){return paused},get over(){return over},get timer(){return timer},setSkin(k){skin=k;pg.sp={}}}})();
