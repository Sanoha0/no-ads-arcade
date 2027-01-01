/* Art: the ink and watercolor paint box, and every drawing the games share. Drawn by code, no image files. */
const Art=(()=>{
const INK='#33293f',PAPER='#f4f4ef',PENCIL='#8d899b',TAU=Math.PI*2;
const CROPS=[ /* order is saved in people's gardens: only add to the end */
 {name:'Tomato',many:'tomatoes',cost:1,secs:4,sells:3,lv:1,col:'#d9402d'},
 {name:'Carrot',many:'carrots',cost:6,secs:12,sells:16,lv:1,col:'#ee8420'},
 {name:'Strawberry',many:'strawberries',cost:25,secs:30,sells:70,lv:3,col:'#d62f58'},
 {name:'Pumpkin',many:'pumpkins',cost:90,secs:75,sells:260,lv:6,col:'#e8781c'},
 {name:'Moonflower',many:'moonflowers',cost:300,secs:150,sells:950,lv:8,col:'#8a83dc'},
 {name:'Potato',many:'potatoes',cost:14,secs:20,sells:38,lv:2,col:'#c6924f'},
 {name:'Corn',many:'corn cobs',cost:50,secs:48,sells:145,lv:5,col:'#f0c12f'},
 {name:'Sunflower',many:'sunflowers',cost:700,secs:200,sells:2300,lv:11,col:'#f2b01e'}];
const TREES=[
 {name:'Apple',many:'apples',cost:150,secs:45,sells:14,col:'#d63a34',leaf:'#6fa63c'},
 {name:'Cherry',many:'cherries',cost:900,secs:60,sells:40,col:'#b81f45',leaf:'#e59ab4'},
 {name:'Lemon',many:'lemons',cost:4000,secs:90,sells:110,col:'#f4d02f',leaf:'#4b8a4a'},
 {name:'Peach',many:'peaches',cost:12000,secs:120,sells:280,col:'#f29a6b',leaf:'#98ba3f'},
 {name:'Plum',many:'plums',cost:35000,secs:160,sells:650,col:'#6b4aa0',leaf:'#a0607f'},
 {name:'Starfruit',many:'starfruit',cost:100000,secs:240,sells:1800,col:'#e9d436',leaf:'#3f9a94'}];
const ITEM=id=>id<20?CROPS[id]:TREES[id-20];
const UPS={
 land:['New plot',n=>Math.round(30*1.32**n),21,'Paint in one more patch of soil'],
 brush:['Wider brush',n=>[250,2500][n],2,'Reach the plots beside your finger'],
 grow:['Rich soil',n=>Math.round(80*2.4**n),6,'Crops grow 12% faster'],
 price:['Market stall',n=>Math.round(120*2.3**n),8,'Sell everything for 15% more'],
 sap:['Tree food',n=>Math.round(500*2.6**n),6,'Fruit ripens 12% faster']};
const TOWN={well:['Fountain',600,'Golden crops twice as often'],cafe:['Tea house',5000,'Shopping lists pay double'],light:['Lighthouse',40000,'Everything sells for double']};
/* The bee skill tree. p is the skill it grows from, x and y are places on the page. */
const SKILLS={
 first:{x:.5,y:.93,cost:2,name:'Wake the hive',text:'Your first helper bee. She picks ripe crops and plants them again.'},
 two:{p:'first',x:.15,y:.76,cost:3,name:'Second bee',text:'Two bees work side by side.'},
 three:{p:'two',x:.1,y:.5,cost:8,name:'Third bee',text:'Three bees. The garden starts to hum.'},
 four:{p:'three',x:.14,y:.22,cost:18,name:'Fourth bee',text:'A full team of four.'},
 quick:{p:'first',x:.33,y:.6,cost:5,name:'Quick wings',text:'Bees rest less and work 50% more often.'},
 tour:{p:'quick',x:.33,y:.32,cost:14,name:'Round trip',text:'Each trip visits up to three ripe plots in a row.'},
 pollen:{p:'first',x:.53,y:.65,cost:4,name:'Pollen dust',text:'Crops that bees plant start a quarter of the way grown.'},
 gold:{p:'pollen',x:.54,y:.38,cost:10,name:'Golden pollen',text:'Golden crops show up twice as often.'},
 bloom:{p:'gold',x:.5,y:.1,cost:16,name:'Royal bloom',text:'Everything bees pick sells for 50% more.'},
 shake:{p:'first',x:.81,y:.79,cost:6,name:'Tree tickler',text:'Bees visit the orchard and tickle ripe fruit loose.'},
 basket:{p:'shake',x:.72,y:.54,cost:9,name:'Little baskets',text:'Bees pick up fruit from the grass for you.'},
 bumper:{p:'basket',x:.72,y:.27,cost:15,name:'Bumper crop',text:'Every tree holds nine fruit instead of six.'},
 reader:{p:'shake',x:.91,y:.57,cost:7,name:'List readers',text:'Bees pick what your shopping lists need first.'},
 planner:{p:'reader',x:.9,y:.3,cost:12,name:'Little planners',text:'Bees plant whatever your shopping lists still need.'}};
const PALS={Mochi:["It's a surprise party. Don't tell anyone!","I ate the last of everything. Oops."],Clover:["Soup night, and the store has nothing left!","My cousins are visiting. All twelve of them."],Ember:["Picnic by the sea, and the store is sold out.","I promised to cook. I forgot to shop."],
 Biscuit:["I'm baking all night and the store ran out.","One pie turned into five pies."],Pip:["Pond party! The store shelves are empty.","The band needs snacks before the show."],Juniper:["Midnight tea needs a midnight feast.","I read about a stew. Now I need the stew."]};

/* ---------- paint box ---------- */
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const fade=(h,a)=>`rgba(${hex(h).join()},${a})`;
function curve(p,closed,n=7){
 const o=[],L=p.length,at=i=>closed?p[(i+L)%L]:p[Math.max(0,Math.min(L-1,i))];
 for(let i=0;i<(closed?L:L-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
  for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v)))}}
 if(!closed)o.push(p[L-1]);return o}
const edges=(p,n=6)=>p.flatMap((a,i)=>{const b=p[(i+1)%p.length];return Array.from({length:n},(_,k)=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])});
const oval=(x,y,rx,ry=rx,n=12)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*TAU)*rx,y+Math.sin(i/n*TAU)*ry]);
const leafPts=(x,y,len,w,a)=>[[0,0],[.3,-.5],[.65,-.42],[1,0],[1,0],[.65,.42],[.3,.5]].map(([u,v])=>[x+Math.cos(a)*u*len-Math.sin(a)*v*w,y+Math.sin(a)*u*len+Math.cos(a)*v*w]);
function kit(c,seed,pencil){
 const r=rng(seed),j=a=>(r()-.5)*2*a;
 const trace=(q,close)=>{c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(close)c.closePath()};
 const rough=(q,a)=>{const n=q.length,u=r()*6,v=r()*6;return q.map((p,i)=>{const t=i/n*TAU;return[p[0]+a*(Math.sin(t*3+u)+.6*Math.sin(t*7+v)),p[1]+a*(Math.cos(t*4+v)+.6*Math.sin(t*6+u))]})};
 function line(q,w=1.3,close){
  c.save();c.lineCap=c.lineJoin='round';if(close)q=[...q,q[0],q[1]];
  if(pencil){for(let k=0;k<2;k++){c.strokeStyle=fade(PENCIL,k?.35:.7);c.lineWidth=.9;trace(rough(q,.5+k*.5));c.stroke()}c.restore();return}
  c.strokeStyle=INK;const s=rough(q,w*(close?.22:.09)),u=r()*6;
  for(let i=0;i<s.length-1;i+=2){c.lineWidth=w*(.72+.38*Math.sin(i*.21+u));trace(s.slice(i,i+3));c.stroke()}
  c.restore()}
 function body(q,col,w=1.3,o={}){
  if(pencil){if(!w)return;c.save();trace(q,true);c.fillStyle=PAPER;c.fill();c.restore();line(q,w,true);return}
  const xs=q.map(p=>p[0]),ys=q.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),W=Math.max(...xs)-x0,H=Math.max(...ys)-y0,m=Math.min(W,H);
  c.save();trace(q,true);c.fillStyle=mix(col,PAPER,.38);c.fill();c.clip();
  for(let k=0;k<4;k++){c.fillStyle=fade(col,.26);trace(rough(q.map(p=>[p[0]+W*.05*k,p[1]+H*.05*k]),m*.05),true);c.fill()}
  const dark=mix(col,'#3a2a63',.5);
  if(o.shade!==0){c.fillStyle=fade(dark,o.shade||.34);c.beginPath();for(const z of[q,rough(q.map(p=>[p[0]-W*.16,p[1]-H*.17]),m*.03)]){z.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()}c.fill('evenodd')}
  c.fillStyle=fade('#ffffff',o.light??.34);trace(curve(oval(x0+W*.32,y0+H*.27,W*.15,H*.11,8).map(p=>[p[0]+j(m*.02),p[1]+j(m*.02)]),true),true);c.fill();
  c.strokeStyle=fade(dark,.4);c.lineWidth=Math.min(3,m*.12);trace(q,true);c.stroke();c.restore();
  if(w)line(q.map(p=>[p[0]+.5,p[1]-.3]),w,true)}
 const k={r,j,line,c,pencil,
  soft:(p,col,w,o)=>body(curve(p,true),col,w,o),
  hard:(p,col,w,o)=>body(edges(p),col,w,o),raw:(p,col,w,o)=>body(p,col,w,o),
  ball:(x,y,rx,ry,col,w,o)=>body(curve(oval(x,y,rx,ry),true,4),col,w,o),
  leaf(x,y,len,w,a,col='#6b9a35',lw=1){body(curve(leafPts(x,y,len,w,a),true,5),col,lw,{light:.18});line([[x,y],[x+Math.cos(a)*len*.75,y+Math.sin(a)*len*.75]],.6)},
  stem(p,w,col='#567f3a'){const q=curve(p,false);if(pencil)return line(q,1);c.save();c.lineCap=c.lineJoin='round';for(const[a,b]of[[INK,w+1.7],[mix(col,PAPER,.15),w]]){c.strokeStyle=a;c.lineWidth=b;trace(q);c.stroke()}c.restore()},
  dab(p,col,w,a=1){if(pencil)return;c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=fade(col,a);c.lineWidth=w;trace(curve(p,false));c.stroke();c.restore()},
  dot(x,y,rad,col){c.fillStyle=pencil?fade(PENCIL,.6):col;c.beginPath();c.arc(x,y,rad,0,TAU);c.fill()},
  pen:(p,w=1)=>line(p.length>2?curve(p,false):p,w),
  wash(q,col,a,layers=7,spread=6){if(pencil)return;c.save();for(let i=0;i<layers;i++){c.fillStyle=fade(col,a/layers*1.5);trace(rough(q,spread*(.4+r()*.9)),true);c.fill()}c.strokeStyle=fade(mix(col,'#3a2a63',.35),a*.28);c.lineWidth=1.6;trace(rough(q,spread*.5),true);c.stroke();c.restore()}};
 return k}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};

/* ---------- drawings ---------- */
function tomato(b,x,y,r,green){b.ball(x,y,r,r*.9,green?'#a3bf4c':CROPS[0].col,1.1);for(let i=0;i<5;i++)b.leaf(x,y-r*.72,r*.62,r*.24,-Math.PI/2+(i-2)*.72,'#4f7f36',.7)}
function berry(b,x,y,r,green){b.soft([[x-r*.85,y-r*.6],[x,y-r*.85],[x+r*.85,y-r*.6],[x+r*.75,y+r*.2],[x,y+r*1.15],[x-r*.75,y+r*.2]],green?'#d5dc9a':CROPS[2].col,1.1);
 for(const[u,v]of[[-.4,-.25],[.05,-.35],[.45,-.2],[-.2,.15],[.25,.2],[0,.6]])b.dab([[x+u*r,y+v*r],[x+u*r,y+v*r+r*.12]],'#ffe3a0',Math.max(.9,r*.1));
 for(let i=0;i<5;i++)b.leaf(x,y-r*.75,r*.6,r*.3,-Math.PI/2+(i-2)*.75,'#5d8f35',.7)}
function gourd(b,x,y,rx,ry,col=CROPS[3].col){for(const[d,s]of[[-.62,.42],[.62,.42],[-.34,.46],[.34,.46],[0,.44]])b.ball(x+d*rx,y,rx*s,ry*(1-Math.abs(d)*.14),col,1.1,{light:.24,shade:.22});b.stem([[x,y-ry*.9],[x+rx*.05,y-ry*1.2],[x+rx*.22,y-ry*1.35]],Math.max(2,rx*.15),'#6d7f3a')}
function moon(b,x,y,r){for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5;b.ball(x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,r*.52,r*.52,'#a49dec',.9,{light:.5,shade:.2})}
 for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5;b.dab([[x,y],[x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62]],'#fdf8ff',r*.17,.9)}b.ball(x,y,r*.2,r*.2,'#f4c53c',.8)}
function carrotTop(b,x,y,n,len){for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*(1.5/Math.max(1,n-1)),L=len*(1-Math.abs(i-(n-1)/2)*.1),ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L,mx=(x+ex)/2-Math.cos(a)*L*.12,my=(y+ey)/2-L*.05;
  b.stem([[x,y],[mx,my],[ex,ey]],1.3,'#6b9a35');for(let t=.35;t<1.02;t+=.13){const px=x+(ex-x)*t-Math.cos(a)*L*.12*(1-t)*2*t,py=y+(ey-y)*t;for(const s of[-1,1])b.leaf(px,py,len*.24*(1.25-t*.5),len*.1,a+s*.95,'#7fa93c',.6)}}}
function produce(b,c){
 if(c==0)tomato(b,0,2,14);
 if(c==1){carrotTop(b,6,-8,3,15);b.soft([[1,-11],[9,-9],[11,-2],[2,9],[-13,19],[-14,17],[-5,2]],CROPS[1].col,1.2);b.pen([[4,-2],[9,1]],.9);b.pen([[-3,4],[1,8]],.9);b.pen([[-8,11],[-5,13]],.8)}
 if(c==2)berry(b,0,0,14);
 if(c==3)gourd(b,0,3,17,13);
 if(c==4)moon(b,0,0,16);
 if(c==5){spud(b,-5,3,10);spud(b,7,-3,9)}
 if(c==6)cob(b,0,0,17,.35);
 if(c==7)sun(b,0,0,17);
 if(c>=20)fruit(b,c-20,0,0,14)}
function spud(b,x,y,r,tilt=.3){b.soft(oval(0,0,r*1.15,r*.82,8).map(([u,v])=>[x+u*Math.cos(tilt)-v*Math.sin(tilt)+b.j(r*.08),y+u*Math.sin(tilt)+v*Math.cos(tilt)+b.j(r*.08)]),CROPS[5].col,1.1);for(const[u,v]of[[-.45,-.1],[.15,-.3],[.4,.25],[-.1,.35]])b.pen([[x+u*r-1.2,y+v*r],[x+u*r+1.2,y+v*r+.5]],.8)}
function cob(b,x,y,r,a=0){const at=(u,v)=>[x+(u*Math.cos(a)-v*Math.sin(a))*r,y+(u*Math.sin(a)+v*Math.cos(a))*r];b.soft([at(0,-1.05),at(.36,-.7),at(.42,.1),at(.25,.7),at(-.25,.7),at(-.42,.1),at(-.36,-.7)],CROPS[6].col,1.1);
 for(let i=-4;i<4;i++)for(const u of[-.2,0,.2])b.dab([at(u,i*.17),at(u+.02,i*.17+.04)],'#c98a16',Math.max(.8,r*.07),.8);
 for(const d of[-1,1])b.soft([at(0,.95),at(d*.5,.55),at(d*.56,-.15),at(d*.56,-.15),at(d*.22,.2)],'#7aa83e',1)}
function sun(b,x,y,r){for(let k=0;k<2;k++)for(let i=0;i<11;i++){const a=(i+k*.5)*TAU/11;b.leaf(x+Math.cos(a)*r*.38,y+Math.sin(a)*r*.38,r*(k?.6:.68),r*.3,a,k?'#f7c433':'#eda31a',.8)}b.ball(x,y,r*.46,r*.46,'#7a4a2c',1.1);for(let i=0;i<9;i++){const a=i*2.4;b.dot(x+Math.cos(a)*r*.036*i,y+Math.sin(a)*r*.036*i,Math.max(.7,r*.045),'#e0a34e')}}
function fruit(b,n,x,y,r,green){const col=green?'#a9c25a':TREES[n].col,o={light:.4};
 if(n==0){b.soft([[x,y-r*.62],[x+r*.55,y-r*.88],[x+r,y-r*.2],[x+r*.62,y+r*.8],[x,y+r*.72],[x-r*.62,y+r*.8],[x-r,y-r*.2],[x-r*.55,y-r*.88]],col,1.1,o);b.stem([[x,y-r*.6],[x+r*.08,y-r*1.1]],r*.13,'#8a5f48');b.leaf(x+r*.1,y-r*.95,r*.75,r*.4,-.35,'#6b9a35',.8)}
 if(n==1){b.pen([[x-r*.42,y],[x-r*.05,y-r*.7],[x+r*.25,y-r*1.15]],1);b.pen([[x+r*.5,y+r*.1],[x+r*.42,y-r*.6],[x+r*.25,y-r*1.15]],1);b.ball(x-r*.45,y+r*.3,r*.52,r*.52,col,1.1,o);b.ball(x+r*.5,y+r*.42,r*.52,r*.52,col,1.1,o);b.leaf(x+r*.25,y-r*1.1,r*.75,r*.38,.3,'#6b9a35',.8)}
 if(n==2){b.soft([[x-r*1.1,y+r*.15],[x-r*.7,y-r*.5],[x,y-r*.72],[x+r*.7,y-r*.5],[x+r*1.12,y-r*.12],[x+r*.75,y+r*.5],[x,y+r*.72],[x-r*.72,y+r*.55]],col,1.1,o);b.leaf(x-r*.9,y-r*.1,r*.7,r*.38,-1.1,'#5d8f35',.8)}
 if(n==3){b.ball(x,y,r*.95,r*.9,col,1.1,o);if(!green)b.dab([[x+r*.35,y-r*.4],[x+r*.55,y+.1*r],[x+r*.3,y+r*.45]],'#d8453f',r*.4,.35);b.pen([[x+r*.05,y-r*.85],[x-r*.28,y-r*.1],[x-r*.1,y+r*.75]],.9);b.leaf(x,y-r*.8,r*.85,r*.42,-.3,'#6b9a35',.8)}
 if(n==4){b.soft([[x,y-r*.95],[x+r*.72,y-r*.5],[x+r*.75,y+r*.35],[x,y+r*.95],[x-r*.75,y+r*.35],[x-r*.72,y-r*.5]],col,1.1,o);b.pen([[x,y-r*.9],[x-r*.25,y],[x-r*.05,y+r*.8]],.9);b.stem([[x,y-r*.85],[x+r*.1,y-r*1.25]],r*.12,'#8a5f48')}
 if(n==5)b.soft(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.55:r*1.05;return[x+Math.cos(a)*q,y+Math.sin(a)*q]}),col,1.1,{light:.5})}
const SLOTS=[[-31,-78],[29,-84],[-1,-101],[-20,-117],[21,-119],[3,-72],[-43,-95],[43,-68],[0,-138]];
function treeArt(b,n){const t=TREES[n],g=t.leaf;b.stem([[-2,-38],[-10,-54],[-26,-72]],6,'#96694c');b.stem([[2,-38],[11,-55],[28,-74]],6,'#96694c');b.soft([[-15,5],[-7,-12],[-7,-45],[-6,-78],[6,-78],[7,-45],[7,-12],[16,5],[3,2]],'#96694c',1.4,{shade:.3,light:.1});b.pen([[-2,-8],[-3,-26]],.8);b.pen([[3,-20],[2,-40]],.8);
 for(const[x,y,r,m]of[[-36,-80,24,.24],[36,-80,24,.24],[-21,-116,27,.12],[23,-114,27,.12],[1,-134,25,0],[1,-92,33,0]])b.soft(oval(x,y,r*1.06,r*.88,9).map(p=>[p[0]+b.j(r*.09),p[1]+b.j(r*.09)]),m?mix(g,'#2f5f6a',m):g,1.3,{light:.2});
 for(let i=0;i<(b.pencil?5:20);i++){const a=b.r()*TAU,q=Math.sqrt(b.r())*42;b.leaf(Math.cos(a)*q,-104+Math.sin(a)*q*.86,8+b.r()*4,5,b.r()*TAU,mix(g,i%2?'#fff3a0':'#2f5f3a',.22),.7)}}
function trefoil(b,x,y,s){for(const a of[-2.5,-.64,-1.57])b.leaf(x,y,s,s*.72,a,'#5f9440',.9)}
function heart(b,x,y,s,d){b.soft([[x,y],[x+d*s*.3,y-s*.55],[x+d*s*.85,y-s*.4],[x+d*s*1.15,y+s*.25],[x+d*s*.4,y+s*.42]],'#5c9155',1,{light:.2})}
function plant(b,c,s){
 if(s==0){for(const[x,y]of[[-9,-1],[-3,2],[2,-3],[8,1],[4,4]]){b.ball(x,y,2,1.4,'#e9d8a6',.8,{shade:0})}return}
 if(s==1){b.stem([[0,2],[-.5,-5],[0,-11]],1.8,'#7fae42');b.leaf(0,-10,12,7,-2.6,'#8dbb45');b.leaf(0,-10,12,7,-.55,'#8dbb45');return}
 if(c==0){const H=s==2?25:47;if(s>2)b.stem([[4,3],[5,-54]],2.2,'#c19a62');b.stem([[0,3],[-3,-H*.4],[2,-H*.7],[0,-H]],2.2);
  const n=s==2?4:8;for(let i=0;i<n;i++){const d=i%2?1:-1;b.leaf(0,-H*(.2+.8*i/n),s==2?14:18,s==2?8:10,d>0?-.35-i*.05:Math.PI+.35+i*.05,i%3?'#6b9a35':'#4f8a45')}
  b.leaf(0,-H,11,7,-1.6);
  if(s==3){tomato(b,-10,-20,5,1);tomato(b,10,-29,5,1);tomato(b,8,-10,4.5,1);for(const[x,y]of[[-9,-38],[8,-43]]){for(let i=0;i<5;i++)b.dab([[x,y],[x+Math.cos(i*1.26)*3.4,y+Math.sin(i*1.26)*3.4]],'#f3c52e',2.2);b.dot(x,y,1,INK)}}
  if(s==4){tomato(b,-12,-17,9);tomato(b,12,-26,8.5);tomato(b,-8,-37,7.5);tomato(b,10,-7,8)}}
 if(c==1){if(s==4)b.soft([[-10,-11],[-5,-16],[5,-16],[10,-11],[9,0],[0,4],[-9,0]],CROPS[1].col,1.2);
  carrotTop(b,0,s==4?-14:2,s==2?3:s==3?5:5,s==2?22:s==3?33:34);if(s==4){b.pen([[-6,-8],[0,-7]],.9);b.pen([[1,-3],[6,-3.5]],.9);b.dab([[-11,2],[-3,5],[4,4],[11,2]],'#8a5a45',4)}}
 if(c==2){const e=s==2?[[-9,-10],[9,-11],[0,-17]]:[[-19,-11],[18,-13],[-9,-24],[10,-25],[0,-13]];for(const[x,y]of e)b.stem([[0,2],[x*.5,y*.8],[x,y]],1.5);for(const[x,y]of e)trefoil(b,x,y,s==2?11:14);
  if(s==3)for(const[x,y]of[[-12,-4],[4,-6],[17,-4]]){for(let i=0;i<5;i++)b.ball(x+Math.cos(i*1.26)*3.4,y+Math.sin(i*1.26)*3.4,2.5,2.5,'#fbf5f2',.7,{shade:.08});b.dot(x,y,1.8,'#efb71f')}
  if(s==4){berry(b,-17,-6,8);berry(b,-3,-3,9);berry(b,12,-7,8.5);berry(b,3,-19,7)}}
 if(c==3){const lob=(x,y,q)=>{b.soft([[x-q,y],[x-q*.7,y-q*.7],[x,y-q*.55],[x+q*.7,y-q*.75],[x+q,y],[x+q*.4,y+q*.45],[x-q*.4,y+q*.45]],'#5f8f3c',1.1,{light:.2});b.pen([[x,y+q*.4],[x,y-q*.4]],.6)};
  b.stem([[-20,0],[-8,-9],[4,-6],[18,-12]],2);const e=s==2?[[-13,-10,9],[4,-14,9],[17,-10,8]]:[[-21,-13,11],[21,-16,11],[-4,-28,11],[12,-28,8]];for(const l of e)lob(...l);
  if(s==3){gourd(b,1,-7,9,7,'#9fb648');for(let i=0;i<5;i++)b.leaf(17,-5,8,5,i*1.26,'#f2b625',.7)}
  if(s==4){gourd(b,0,-12,22,15);b.pen([[16,-24],[22,-31],[27,-27],[23,-24],[21,-28]],1.1)}}
 if(c==5){const e=s==2?[[-8,-9],[8,-10],[0,-15]]:[[-17,-13],[17,-14],[-8,-24],[9,-25],[0,-14]];for(const[x,y]of e){b.stem([[0,2],[x*.5,y*.8],[x,y]],1.7);for(const a of[-2.7,-1.57,-.45])b.leaf(x,y,s==2?9:12,s==2?6:8,a,a<-2?'#5b8c42':'#6f9f45',.9)}
  if(s>2)for(const[x,y]of[[-10,-34],[9,-36]]){for(let i=0;i<5;i++)b.ball(x+Math.cos(i*1.26)*3,y+Math.sin(i*1.26)*3,2.3,2.3,'#d9cdf0',.7,{shade:.08});b.dot(x,y,1.6,'#efb71f')}
  if(s==4){spud(b,-14,-1,8);spud(b,13,0,8.5,-.2);spud(b,0,3,8,.1)}}
 if(c==6){const H=s==2?27:55;b.stem([[0,3],[1,-H*.5],[0,-H]],3,'#7aa83e');const n=s==2?4:6;for(let i=0;i<n;i++){const d=i%2?1:-1,y=-H*(.12+.72*i/n);b.soft([[0,y],[d*9,y-9],[d*20,y-6],[d*20,y-6],[d*10,y-3]],i%3?'#7aa83e':'#5d9148',1,{light:.2})}
  if(s>2)for(let i=-2;i<3;i++)b.stem([[0,-H+2],[i*4,-H-9+Math.abs(i)*2]],1.2,'#d9b45a');if(s==3){b.leaf(3,-22,13,6,-1.1,'#8dbb45');b.leaf(-3,-32,13,6,-2.05,'#8dbb45')}if(s==4){cob(b,9,-27,13,.35);cob(b,-9,-37,12,-.35);cob(b,-8,-12,10,-.5)}}
 if(c==7){const H=s==2?27:47;b.stem([[0,3],[-2,-H*.5],[0,-H]],2.8,'#5c8f3f');heart(b,0,-8,s==2?13:16,1);heart(b,0,-12,s==2?13:16,-1);if(s>2){heart(b,-1,-26,12,1);heart(b,-1,-24,12,-1)}
  if(s==3){b.ball(0,-H-3,8,8,'#7aa83e',1.1);for(let i=0;i<6;i++)b.leaf(0,-H-3,11,5,-Math.PI/2+(i-2.5)*.45,i%2?'#f0b81f':'#7aa83e',.8)}if(s==4)sun(b,0,-H-4,18)}
 if(c==4){const st=s==2?[[0,-27]]:[[-14,-34],[13,-38],[0,-50]];for(const[x,y]of st)b.stem([[0,3],[x*.3,y*.45],[x,y]],1.8,'#4c7a55');
  heart(b,0,-7,s==2?13:16,1);heart(b,0,-9,s==2?13:16,-1);if(s>2){heart(b,4,-24,12,1);heart(b,-4,-22,12,-1)}
  if(s==3)for(const[x,y]of st)b.soft([[x-4,y],[x-3,y-9],[x+1,y-16],[x+1,y-16],[x+4,y-8],[x+4,y]],'#a49dec',1);
  if(s==4){moon(b,-14,-34,11);moon(b,13,-37,11.5);moon(b,-1,-51,12)}}}
function soil(b,rx,ry){if(b.pencil){b.soft(oval(0,0,rx,ry,9).map(p=>[p[0]+b.j(2),p[1]+b.j(1.5)]),'#000000',1);for(let i=-2;i<3;i++)b.pen([[i*rx*.28-3,ry*.35],[i*rx*.28+4,-ry*.3]],.7);return}
 b.soft(oval(0,ry*.12,rx,ry,9).map(p=>[p[0]+b.j(2.2),p[1]+b.j(1.6)]),'#9a5f43',1.2,{light:.12,shade:.4});for(const y of[-.35,.05,.45])b.dab([[-rx*.62,y*ry+1],[-rx*.2,y*ry-1.5],[rx*.25,y*ry+1.5],[rx*.62,y*ry]],'#5a3343',1.7,.45);for(let i=0;i<5;i++)b.dot(b.j(rx*.7),b.j(ry*.6),.9,'#e3b58c')}
function fountain(b){b.soft([[-27,-11],[27,-11],[22,1],[0,4],[-22,1]],'#b9b7cb',1.3);b.ball(0,-11,27,5.5,'#4fb2d0',1.2,{shade:.12});b.hard([[-3,-11],[-2.5,-30],[2.5,-30],[3,-11]],'#c9c7d8',1.1);b.ball(0,-30,13,4,'#b9b7cb',1.2);b.ball(0,-31.5,10,2.4,'#4fb2d0',.8,{shade:0});
 for(const s of[-1,1]){b.dab([[0,-42],[s*7,-43],[s*11,-33]],'#6cc6de',1.8,.9);b.dab([[s*12,-30],[s*18,-26],[s*20,-13]],'#6cc6de',1.8,.9)}b.pen([[0,-31],[0,-43]],.8)}
function teahouse(b){b.hard([[17,-46],[17,-62],[25,-62],[25,-44]],'#b98a76',1.1);b.hard([[-30,0],[-30,-29],[30,-29],[30,0]],'#f3cfa3',1.3,{shade:.2});b.hard([[-38,-27],[-26,-53],[27,-53],[38,-27]],'#d3524c',1.4,{light:.2});
 for(const y of[-34,-41,-47])b.pen([[-32-(y+34)*.45,y],[-10,y+1],[12,y-1],[33+(y+34)*.45,y]],.6);b.soft([[-7,0],[-7,-15],[0,-21],[7,-15],[7,0]],'#2f8288',1.1);b.dot(4,-9,1.1,INK);for(const x of[-19,19]){b.ball(x,-14,6,6.5,'#ffd457',1.1,{shade:.1});b.pen([[x,-20],[x,-8]],.7);b.pen([[x-6,-14],[x+6,-14]],.7)}
 b.pen([[-30,-27],[-15,-22],[0,-26],[15,-22],[30,-27]],.7);['#f2b625','#4fb2d0','#8a83dc','#6b9a35'].forEach((c,i)=>b.hard([[-23+i*14,-24.5],[-17+i*14,-24.5],[-20+i*14,-18.5]],c,.7,{shade:0}));for(const x of[-13,13,-27,27])b.leaf(x,1,9,5,-1.4)}
function lighthouse(b){b.soft([[-19,3],[-13,-6],[0,-8],[14,-6],[20,3],[0,7]],'#9a93a8',1.2);const at=y=>11+(y/66)*4.2;b.hard([[-11,-3],[-6.8,-66],[6.8,-66],[11,-3]],'#fbfaf5',1.3,{shade:.22});
 for(const y of[-15,-39])b.hard([[-at(y),y],[-at(y-12),y-12],[at(y-12),y-12],[at(y),y]],'#d9402d',.9,{light:.15});b.hard([[-10,-66],[-10,-70],[10,-70],[10,-66]],'#4d5673',1.1);b.hard([[-6,-70],[-6,-81],[6,-81],[6,-70]],'#ffd457',1.1,{shade:.05});b.pen([[0,-70],[0,-81]],.8);b.soft([[-9,-81],[-5,-88],[0,-93],[5,-88],[9,-81]],'#d9402d',1.2);b.dot(0,-95,1.6,INK);b.soft([[-3.4,-3],[-3.4,-10],[0,-13],[3.4,-10],[3.4,-3]],'#2f8288',.9)}
function cottage(b,roof){b.hard([[-15,0],[-15,-14],[15,-14],[15,0]],'#f8ead0',1.1,{shade:.2});b.hard([[-19,-12],[-9,-26],[11,-26],[19,-12]],roof,1.2,{light:.2});b.hard([[-9,0],[-9,-9],[-3,-9],[-3,0]],'#6a5a86',.9);b.hard([[3,-4],[3,-10],[10,-10],[10,-4]],'#ffd457',.9,{shade:0})}
function tree(b,s,col){b.stem([[0,2],[0,-s*.6]],s*.12,'#8a5f48');b.soft([[-s*.45,-s*.5],[-s*.5,-s*.95],[-s*.1,-s*1.4],[s*.4,-s*1.15],[s*.5,-s*.65],[s*.1,-s*.42]],col,1.1,{light:.2})}
function pal(b,n){
 const eye=(x,y,q=2)=>{b.dot(x,y,q,INK);b.dot(x-.6,y-.7,q*.35,'#fff')},scarf=c=>b.soft([[-15,17],[0,21],[15,17],[17,25],[0,29],[-17,25]],c,1.2);
 if(n=='Mochi'){scarf('#2f8288');for(const s of[-1,1])b.hard([[s*17,-4],[s*16,-21],[s*4,-14]],'#ee9d43',1.3);b.ball(0,2,19,16,'#f2a64c',1.4);b.ball(0,8,9,6.5,'#fdf2df',0,{shade:0});for(const x of[-5,0,5])b.dab([[x,-13],[x,-7]],'#a85a2a',2.2,.8);eye(-7,1);eye(7,1);b.dot(0,6,1.7,'#c8455a');b.pen([[-5,8],[-2.5,10.5],[0,8.6],[2.5,10.5],[5,8]],.9);for(const s of[-1,1]){b.pen([[s*10,7],[s*21,5]],.6);b.pen([[s*10,9],[s*21,11]],.6)}}
 if(n=='Clover'){scarf('#d62f58');for(const s of[-1,1]){b.soft([[s*3,-8],[s*4,-26],[s*10,-31],[s*14,-24],[s*11,-8]],'#e9e4f0',1.3);b.dab([[s*7,-12],[s*9,-25]],'#ee9bb0',3.4,.8)}b.ball(0,3,17,15,'#efeaf4',1.4);eye(-7,2);eye(7,2);b.dot(0,7,1.8,'#d9607a');b.pen([[-4.5,9.5],[-2,11.5],[0,9.8],[2,11.5],[4.5,9.5]],.9);b.dot(-11,8,3,'#ee9bb088');b.dot(11,8,3,'#ee9bb088')}
 if(n=='Ember'){scarf('#4d5fae');for(const s of[-1,1])b.hard([[s*19,-3],[s*17,-24],[s*4,-12]],'#dd5a22',1.3);b.soft([[-20,-4],[0,-13],[20,-4],[12,10],[0,19],[-12,10]],'#e8682a',1.4);for(const s of[-1,1])b.soft([[s*18,0],[s*7,4],[s*2,16],[s*10,10]],'#fdf5ea',0,{shade:0});eye(-7,1);eye(7,1);b.ball(0,16,2.6,2,'#33293f',0,{shade:0})}
 if(n=='Biscuit'){scarf('#e8b01f');for(const s of[-1,1]){b.ball(s*14,-12,7,7,'#9a6340',1.3);b.ball(s*14,-12,3.4,3.4,'#e0a988',0,{shade:0})}b.ball(0,2,19,17,'#a76d45',1.4);b.ball(0,8,8.5,6.8,'#f0d3ac',1);eye(-7,-1);eye(7,-1);b.ball(0,5,3,2.1,'#33293f',0,{shade:0});b.pen([[-4,9.3],[0,11.6],[4,9.3]],.9)}
 if(n=='Pip'){scarf('#ee8420');for(const s of[-1,1]){b.ball(s*10,-11,7,7,'#79b13f',1.3);b.ball(s*10,-11,4.4,4.4,'#fdfdf6',.8,{shade:0});eye(s*10,-10.5,2.2)}b.ball(0,4,20,14,'#86bd45',1.4);b.pen([[-11,6],[0,11.5],[11,6]],1.3);b.dot(-13,3,2.6,'#e88f7a99');b.dot(13,3,2.6,'#e88f7a99')}
 if(n=='Juniper'){scarf('#6b9a35');for(const s of[-1,1])b.hard([[s*17,-6],[s*16,-22],[s*5,-13]],'#6d5a90',1.3);b.ball(0,2,19,17,'#7f6aa6',1.4);for(const s of[-1,1]){b.ball(s*7.5,0,7.4,7.4,'#f6ead2',1.1,{shade:.05});eye(s*7.5,0,3)}b.hard([[-3,5],[3,5],[0,11]],'#efa62a',1);for(const x of[-6,0,6])b.pen([[x-2,14],[x,16],[x+2,14]],.8)}}
function bee(b){b.ball(-3,-8,5,6.5,'#d8ecf5',.9,{shade:.05});b.ball(4,-8,5,6.5,'#d8ecf5',.9,{shade:.05});b.ball(0,0,10,7,'#f4bd22',1.2);b.dab([[-2,-6],[-3,6]],INK,2.6);b.dab([[3.5,-5.5],[3,5.5]],INK,2.6);b.dot(-6.5,-1,1.2,INK);b.pen([[-8,-4],[-12,-9]],.8)}
const coin=b=>{b.ball(0,0,13,13,'#f3b61f',1.4);b.ball(0,0,9,9,'#f8cf55',.7,{shade:.12});b.leaf(-1,4,10,6,-1.1,'#a5710f',.8);b.leaf(-1,4,8,5,-2.4,'#a5710f',.8)};
const star=(b,s=10)=>b.soft(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?s*.5:s;return[Math.cos(a)*q,Math.sin(a)*q]}),'#f7c52c',1.1);
const ICONS={
 menu:b=>{for(const y of[-7,0,7])b.pen([[-10,y],[-3,y-1.2],[4,y+1],[10,y-.4]],2.4)},
 sound:b=>{b.soft([[-10,-4],[-4,-5],[3,-11],[4,0],[3,11],[-4,5],[-10,4]],'#f7c52c',1.6);b.pen([[8,-5],[10.5,0],[8,5]],1.8);b.pen([[12,-9],[16,0],[12,9]],1.8)},
 mute:b=>{b.soft([[-10,-4],[-4,-5],[3,-11],[4,0],[3,11],[-4,5],[-10,4]],'#c9c7d2',1.6);b.pen([[8,-4],[15,4]],1.8);b.pen([[15,-4],[8,4]],1.8)},
 motion:b=>{b.leaf(-6,6,18,10,-.75,'#7fb03c',1.5);b.pen([[-14,-3],[-8,-6],[-3,-4]],1.6);b.pen([[-15,3],[-11,1]],1.6)},
 still:b=>{b.leaf(-6,6,18,10,-.75,'#c9c7d2',1.5)},
 book:b=>{b.hard([[-12,-10],[8,-12],[10,10],[-11,12]],'#d9402d',1.6);b.hard([[-8,-5],[4,-6],[5,2],[-7,3]],PAPER,1);b.stem([[0,14],[13,-9]],2.6,'#e0a34e');b.leaf(12,-7,9,5,-1.05,'#4fb2d0',1.2)},
 close:b=>{b.pen([[-8,-8],[1,1],[8,8]],2.6);b.pen([[8,-8],[-1,1],[-8,8]],2.6)},
 coin,star,bee:b=>{b.c.scale(1.35,1.35);b.c.translate(1,3);bee(b)},
 honey:b=>{b.soft([[-10,-7],[10,-7],[13,3],[9,13],[-9,13],[-13,3]],'#f0a41c',1.5,{light:.45});b.hard([[-11,-7],[-10,-12],[10,-12],[11,-7]],'#c98a4f',1.3);b.soft([[-5,0],[5,0],[6,7],[-6,7]],'#fdf6df',.9,{shade:.05})},
 orchard:b=>{b.c.translate(0,17);b.c.scale(.24,.24);b.c.lineWidth=3;b.soft([[-14,5],[-8,-54],[8,-54],[15,5]],'#96694c',5);b.soft([[-55,-85],[-40,-130],[0,-155],[42,-130],[55,-85],[25,-55],[-25,-55]],'#6fa63c',6);for(const[x,y]of[[-25,-90],[22,-80],[4,-122]])b.ball(x,y,12,12,'#d63a34',4)},
 sap:b=>{b.soft([[-14,-8],[13,-8],[10,18],[-11,18]],'#4d8fa8',1.4);b.pen([[-14,-8],[-10,-20],[9,-20],[13,-8]],1.4);b.stem([[12,2],[21,-7],[24,-7]],3.2,'#4d8fa8');b.leaf(-7,10,13,9,-.7,'#a9c94c',1)},
 swarm:(b,n)=>{const at=[[[-9,2],[9,-4]],[[-10,6],[10,6],[0,-10]],[[-10,9],[10,9],[-10,-7],[10,-7]]][n-2];for(const[x,y]of at){b.c.save();b.c.translate(x,y);b.c.scale(n==2?.95:.82,n==2?.95:.82);bee(b);b.c.restore()}},
 first:b=>ICONS.bee(b),two:b=>ICONS.swarm(b,2),three:b=>ICONS.swarm(b,3),four:b=>ICONS.swarm(b,4),
 quick:b=>{b.ball(3,-5,8,12,'#d8ecf5',1.2,{shade:.08});b.ball(9,4,9,7,'#d8ecf5',1.2,{shade:.08});b.pen([[-17,-7],[-6,-8]],1.5);b.pen([[-19,0],[-4,0]],1.5);b.pen([[-15,7],[-4,7]],1.5)},
 tour:b=>{for(const[x,y]of[[-11,9],[11,7],[1,-9]]){b.ball(x,y,6.5,4.5,'#9a5f43',1.1);b.leaf(x,y-2,7,4,-1.1,'#7fb03c',.8)}b.pen([[-11,2],[-9,-7],[-5,-10]],1.1);b.pen([[7,-9],[13,-5],[13,1]],1.1)},
 pollen:b=>{for(let i=0;i<5;i++){const a=i*TAU/5-1.57;b.ball(Math.cos(a)*7,Math.sin(a)*7,6,6,'#f3a6bd',1,{shade:.15})}b.ball(0,0,4.5,4.5,'#f4c53c',1);for(const[x,y]of[[14,-10],[17,-3],[-15,11],[12,13]])b.dot(x,y,1.9,'#e8a91c')},
 gold:b=>star(b,16),bloom:b=>{b.hard([[-13,8],[-15,-9],[-6,-1],[0,-13],[6,-1],[15,-9],[13,8]],'#f7c52c',1.4);for(const x of[-7,0,7])b.ball(x,3,2.2,2.2,'#d62f58',.7);b.pen([[-13,12],[13,12]],1.4)},
 shake:b=>{b.c.save();b.c.scale(.85,.85);ICONS.orchard(b);b.c.restore();b.pen([[-18,-12],[-21,-4],[-18,3]],1.4);b.pen([[18,-12],[21,-4],[18,3]],1.4)},
 basket:b=>{b.pen([[-12,0],[-7,-15],[7,-15],[12,0]],1.7);fruit(b,0,-5,-2,6);fruit(b,2,6,-2,6);b.soft([[-15,0],[15,0],[11,14],[-11,14]],'#c98d58',1.4);b.pen([[-13,5],[13,5]],.9);b.pen([[-12,10],[12,10]],.9)},
 bumper:b=>{fruit(b,0,-7,6,8);fruit(b,0,8,6,8);fruit(b,0,0,-6,8)},
 reader:b=>{b.hard([[-11,-15],[10,-16],[12,14],[-10,15]],'#fdfaf0',1.4,{shade:.1});for(const y of[-8,-1,6]){b.pen([[-6,y],[-4,y+2.5],[-1,y-3]],1.4);b.pen([[2,y],[8,y]],1.2)}},
 planner:b=>{b.hard([[-13,-14],[7,-15],[9,13],[-12,14]],'#fdfaf0',1.4,{shade:.1});b.pen([[-8,-8],[3,-8]],1.2);b.pen([[-8,-2],[1,-2]],1.2);b.stem([[8,16],[8,4]],2.2);b.leaf(8,5,12,7,-2.5,'#8dbb45');b.leaf(8,5,12,7,-.6,'#8dbb45')},
 land:b=>{b.wash(curve(oval(0,2,21,17,10),true),'#9cc14a',.7,6,2);soil(b,16,11);b.stem([[0,2],[0,-10]],1.8);b.leaf(0,-9,10,6,-2.6);b.leaf(0,-9,10,6,-.5)},
 brush:b=>{b.wash(curve([[-20,12],[-8,6],[8,12],[20,8],[18,16],[-16,20]],true),'#4fb2d0',.9,6,2);b.stem([[14,-20],[0,1]],4,'#e0a34e');b.hard([[-3,-1],[2,3],[-3,10],[-8,6]],'#b9b7cb',1.1);b.leaf(-4,7,12,9,2.2,'#4fb2d0',1.1)},
 grow:b=>{b.soft([[0,-20],[8,-6],[12,5],[0,15],[-12,5],[-8,-6]],'#3f9fc4',1.4);b.leaf(6,17,16,8,-.6,'#7fb03c')},
 price:b=>{b.hard([[-15,17],[-15,-4],[15,-4],[15,17]],'#c98d58',1.2);b.hard([[-15,17],[-15,6],[15,6],[15,17]],'#a76d45',1.2);for(let i=0;i<4;i++)b.soft([[-20+i*10,-16],[-10+i*10,-16],[-9.5+i*10,-3],[-15+i*10,0],[-20.5+i*10,-3]],i%2?'#fbfaf5':'#d9402d',1.1);tomato(b,-7,3,4.5);b.ball(4,3,4.5,4.5,'#ee8420',.9)},
 well:b=>{b.c.translate(0,18);b.c.scale(.82,.82);fountain(b)},cafe:b=>{b.c.translate(0,20);b.c.scale(.62,.62);teahouse(b)},light:b=>{b.c.translate(0,20);b.c.scale(.45,.45);lighthouse(b)}};
const urls={};
function url(key,draw,size=48,seed=7,pencil){if(urls[key])return urls[key];const z=3,c=canvas(size*z,size*z),x=c.getContext('2d');x.scale(z,z);x.translate(size/2,size/2);draw(kit(x,seed,pencil));return urls[key]=c.toDataURL()}
const pic=(key,draw,size,cls='',sketch)=>`<img class="${cls}" alt="" draggable="false" src="${url(key+(sketch?'~':''),draw,size,7,sketch)}">`;
const icon=(n,cls,sketch)=>pic(n,ICONS[n],n in UPS||n in TOWN?52:n in SKILLS?46:36,cls,sketch);
const crop=(c,cls,sketch)=>pic('crop'+c,b=>produce(b,c),44,cls,sketch);


/* for the garden's picture on the home page */
const at=(b,x,y,k,draw)=>{b.c.save();b.c.translate(x,y);b.c.scale(k,k);draw(b);b.c.restore()};
function gardenArt(c,w,h){const b=kit(c,9),k=c.createLinearGradient(0,0,0,h*.7);['#74bbd6','#d8e6d8','#fbd3a6'].forEach((s,i)=>k.addColorStop(i/2,s));c.fillStyle=k;c.fillRect(0,0,w,h);for(let i=0;i<7;i++)b.wash(curve(oval(b.r()*w,b.r()*h*.4,w*.16,10,9),true),'#ffffff',.4,4,6);
 const land=(top,col)=>{const q=[...curve(top,false,9),[w+14,h+20],[-14,h+20]];b.raw(q,col,1.2,{shade:0,light:0})};land([[-14,h*.5],[w*.3,h*.38],[w*.65,h*.5],[w+14,h*.36]],'#8f9fd0');land([[-14,h*.66],[w*.4,h*.56],[w+14,h*.64]],'#8fb84a');
 at(b,w*.6,h*.7,h/110,teahouse);at(b,w*.87,h*.8,h/200,b=>{treeArt(b,0);for(const[x,y]of SLOTS)fruit(b,0,x,y,11)});land([[-14,h*.82],[w*.5,h*.76],[w+14,h*.83]],'#a3c84c');[[.44,0],[.6,1],[.76,3]].forEach(([x,n])=>at(b,w*x,h*.98,h/115,b=>{soil(b,24,11);plant(b,n,4)}));at(b,w*.74,h*.3,h/95,bee)}
return{INK,PAPER,TAU,CROPS,TREES,ITEM,UPS,TOWN,SKILLS,PALS,SLOTS,ICONS,rng,mix,fade,curve,oval,kit,canvas,produce,fruit,plant,soil,treeArt,fountain,teahouse,lighthouse,cottage,tree,pal,bee,pic,icon,crop,gardenArt}})();
/* Shell: sound, settings, the home page, and the one loop that draws whichever game is open. Each game brings its own look. */
const $=id=>document.getElementById(id),TAU=Math.PI*2;
/* three saves for every game. save 1 keeps the names saves have always had, 2 and 3 get a tail.
   only the game being played may write, so a closed game can never spill into another save */
let playing=null,peek=null,slots={},theirs=null;
const PRE='dropblast-',ownerOf=k=>/^stack-(skin|ghost|swipe)$/.test(k)?null:(/^(blast|stack|forge|diner|bay|farm|pass|wild)(-|$)/.exec(k)||[])[1]||null,slotOf=g=>peek&&peek[0]==g?peek[1]:slots[g]||1,keyOf=k=>{const n=ownerOf(k)?slotOf(ownerOf(k)):1;return PRE+k+(n>1?'@'+n:'')};
const store={get(k,d){try{const q=keyOf(k),v=theirs?theirs[q]??null:localStorage.getItem(q);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){const g=ownerOf(k);if(theirs||g&&g!=playing)return;try{const s=JSON.stringify(v),q=keyOf(k);if(g&&v!=null&&localStorage.getItem(q)!==s)Auto.changed(k);localStorage.setItem(q,s);Auto.full=0}catch(e){Auto.trouble()}}};
/* saves by itself: every few seconds while you play, when you leave, and when the phone locks. a second copy is kept outside the game */
const Auto=(()=>{let el,hide,last=0,dirty=0,copied='',at=0,ready=false;const stale=()=>{dirty=1;copied='';at=0;setTimeout(copy,80)};
 const NATIVE=()=>window.DropPad&&DropPad.keep?t=>DropPad.keep(t):window.webkit?.messageHandlers?.keep?t=>window.webkit.messageHandlers.keep.postMessage(t):null;
 const say=(t,ms=1500,snd)=>{if(!document.body)return;if(!el){el=document.createElement('div');el.id='saved';el.setAttribute('role','status');document.body.appendChild(el)}el.innerHTML=(snd?muted?GLYPH.mute||GLYPH.sound:GLYPH.sound:GLYPH.disk)+t;el.classList.toggle('still',!!calm);el.classList.add('on');clearTimeout(hide);hide=setTimeout(()=>el.classList.remove('on'),ms)};
 const db=()=>new Promise((f,x)=>{const r=indexedDB.open('no-ads-arcade',1);r.onupgradeneeded=()=>r.result.createObjectStore('kept');r.onsuccess=()=>f(r.result);r.onerror=x});
 const put=async(k,v)=>{const d=await db();return new Promise((f,x)=>{const t=d.transaction('kept','readwrite');t.objectStore('kept').put(v,k);t.oncomplete=f;t.onerror=x})},read=async k=>{const d=await db();return new Promise((f,x)=>{const t=d.transaction('kept').objectStore('kept').get(k);t.onsuccess=()=>f(t.result);t.onerror=x})};
 async function copy(){if(!dirty||!ready)return;dirty=0;at=performance.now();try{const t=await App.pack();if(t==copied)return;copied=t;const n=NATIVE();if(n)n(t);if(window.DropPad&&DropPad.spare&&DropPad.spare()===''&&Date.now()-(store.get('nospare',0)||0)>2592e5){store.set('nospare',Date.now());setTimeout(()=>say('No spare copy of your saves yet. Look in Saves',6000),2500)}const day=new Date().toISOString().slice(0,10),was=await read('now').catch(()=>null);if(was&&was.d!=day)await put('before',was);await put('now',{d:day,t})}catch(e){}}
 function tick(){const c=App.cur;if(c&&c.keep&&!document.hidden)try{c.keep()}catch(e){}if(performance.now()-at>45000)copy()}
 return{full:0,when:{},put,read,stale,say,changed(k){dirty=1;const g=ownerOf(k);if(g&&Date.now()-(Auto.when[g]||0)>4000){Auto.when[g]=Date.now();const w=store.get('when',{})||{};w[g+slotOf(g)]=Date.now();store.set('when',w)}if(!playing)return;const n=performance.now();if(!last||n-last>40000){last=n;say('Saved')}},trouble(){if(!Auto.full){Auto.full=1;say('This phone has no room to save',6000)}},
  leave(){const c=App.cur;if(c&&c.keep)try{c.keep()}catch(e){}copy()},left(){if(dirty)say('Saved');last=0;setTimeout(copy,60)},
  /* a brand new install with an old copy lying around: put everything back */async start(){try{navigator.storage?.persist?.()}catch(e){}let fresh=false;try{fresh=!Object.keys(localStorage).some(k=>k.startsWith(PRE)&&!/-(mute|nospare|calm|switch|snd31|here|when|slots|hands-wild|keys|me|moved)$/.test(k));localStorage.setItem(PRE+'here','1')}catch(e){}if(fresh){let t='';try{t=window.DropPad&&DropPad.kept?DropPad.kept():window.KEPT||''}catch(e){}if(!/DROP/.test(t))t=(await read('now').catch(()=>null))?.t||'';if(/DROP/.test(t)&&await App.unpack(t)){copied=t;say('Your saves are back',5000)}else if(window.DropPad&&DropPad.keep)Auto.lone=1}ready=true;setInterval(tick,12000);addEventListener('pagehide',Auto.leave);document.addEventListener('visibilitychange',()=>document.hidden&&Auto.leave());addEventListener('blur',Auto.leave)}}})();
slots=store.get('slots',{})||{};
const Saves={use(g,n){slots[g]=n;store.set('slots',slots)},
 keys(g,n){const o=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith(PRE))continue;const[b,t]=k.slice(PRE.length).split('@');if(ownerOf(b)==g&&(+t||1)==n)o.push(k)}}catch(e){}return o},
 has(g,n){return Saves.keys(g,n).some(k=>!/-mode(@|$)/.test(k)&&localStorage.getItem(k)!='null')},
 /* the last one you erased from each game can be brought back until you start something new there */
 wipe(g,n){const d={};for(const k of Saves.keys(g,n))d[k]=localStorage.getItem(k);const e=store.get('erased',{})||{};e[g]={n,d};store.set('erased',e);for(const k in d)localStorage.removeItem(k)},
 lost(g,n){const e=(store.get('erased',{})||{})[g];return!!e&&e.n==n&&!Saves.has(g,n)},
 undo(g){const e=store.get('erased',{})||{};if(!e[g])return;try{for(const k in e[g].d)localStorage.setItem(k,e[g].d[k])}catch(x){return}delete e[g];store.set('erased',e)}};
let muted=store.get('mute',0)==1,calm=store.get('calm',null),deck=store.get('switch','cream');
if(calm==null){calm=false;try{calm=matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}}else calm=calm==1;
const setMuted=v=>{muted=v;store.set('mute',v?1:0);Auto.say(v?'Sound off':'Sound on',1400,1);if(!v)play('rot')},setCalm=v=>{calm=v;store.set('calm',v?1:0)};
if(!SFX[deck])deck='cream';
/* sound: real recordings of mechanical keyboard switches */
let ac;const buf={};
/* the files this is made of. each game is fetched the first time it's wanted, or quietly once the front page is up. packed into one page, everything is here already */
const Files=(()=>{const P=window.PARTS||{},st={};let told=()=>{};
 return{has:g=>!P[g]||st[g]===1,on(f){told=f},all(){return Promise.all(Object.keys(P).map(g=>this.need(g)))},
  need(g){if(this.has(g))return Promise.resolve();return st[g]=st[g]||new Promise((ok,no)=>{const s=document.createElement('script');s.src=P[g];s.onload=()=>{st[g]=1;ok();told(g)};s.onerror=()=>{s.remove();st[g]=0;no(Error('no '+g))};document.head.appendChild(s)})}}})();
/* a sound, straight from its own file, or unpacked from the page */
const rawSound=d=>d.startsWith('sounds/')?fetch(d).then(r=>{if(!r.ok)throw Error(d);return r.arrayBuffer()}):new Promise(f=>f(Uint8Array.from(atob(d),c=>c.charCodeAt(0)).buffer)),
 unpack=(ac,d,ok,no=()=>{})=>rawSound(d).then(b=>ac.decodeAudioData(b,ok,no)).catch(no);
function loadDeck(d){if(!ac||buf[d])return;buf[d]={};for(const k in SFX[d])unpack(ac,SFX[d][k],b=>buf[d][k]=b)}
/* if the phone's speaker goes quiet on us (a controller plugged in, a call), start the sound again */
let acAt=0,acStuck=0;setInterval(()=>{if(!ac||document.hidden)return;if(ac.state!='running'){try{ac.resume()}catch(e){}return}if(ac.currentTime===acAt){if(++acStuck>2){acStuck=0;try{ac.close()}catch(e){}ac=null;unlock()}}else acStuck=0;acAt=ac.currentTime},900);
function unlock(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A()}loadDeck(deck);if(ac.state!='running')ac.resume()}
for(const ev of['pointerdown','pointerup','keydown'])addEventListener(ev,unlock,true);
const KEYS=['k0','k1','k2','k3','k4'],typing=(n,gap,at=0,v=1)=>Array.from({length:n},(_,i)=>[KEYS,at+i*gap,v]);
const SOUND={pick:[['up',0,1]],tick:[['up',0,.5]],move:[[KEYS,0,.7]],rot:[[KEYS,0,1],['up',.05,.6]],place:[['space',0,1],['spaceup',.09,.5]],slam:[['space',0,1],['enter',.02,1]],bad:[['back',0,.6]],
 clear:[...typing(6,.055),['space',.34,1]],wave:[...typing(8,.034),['space',.3,1],['spaceup',.38,.6]],big:[...typing(12,.036),['enter',.46,1],['space',.5,1],['spaceup',.62,.7]],combo:[...typing(5,.045,.4),['enter',.64,1]],
 deal:[['up',0,.8],['up',.07,.8],['up',.14,.9]],start:[['enter',0,.8]],lock:[[KEYS,0,1],['spaceup',.05,.5]],over:[['back',0,1],['back',.18,.8],['back',.4,.7],['space',.7,1]]};
function play(name,rate=1,vol=.8,delay=0){const set=buf[deck];if(muted||!ac||!set)return;
 for(const[k,at,v]of SOUND[name]){const b=set[Array.isArray(k)?k[Math.random()*k.length|0]:k];if(!b)continue;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=(.9+rate*.1)*(.97+Math.random()*.06);g.gain.value=Math.min(1,vol*v*1.2);s.connect(g).connect(ac.destination);s.start(ac.currentTime+delay+at)}}
const buzz=p=>{if(Kit.pad.on&&!muted){const a=[].concat(p),m=Math.max(...a.filter((_,i)=>i%2==0));Kit.rumble(Math.min(.9,m/70),Math.min(.8,m/45+.1),Math.min(220,30+m*2.4))}if(!muted&&navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(p)};
const pickOne=a=>a[Math.random()*a.length|0],fmtN=n=>Math.floor(n).toLocaleString(),clock=t=>`${t/60|0}:${(t%60).toFixed(1).padStart(4,'0')}`;

/* drawing helpers for the arcade games */
const hexOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,t)=>{const x=hexOf(a),y=hexOf(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')},glass=(h,a)=>`rgba(${hexOf(h).join()},${a})`,lite=(c,t)=>blend(c,'#ffffff',t),dark=(c,t)=>blend(c,'#000000',t);
const rr=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
const ramp=(c,x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g};
const orb=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,glass(col,a));g.addColorStop(1,glass(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const svg=p=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const GLYPH={pause:svg('<path d="M8 5v14M16 5v14"/>'),sound:svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11"/>'),mute:svg('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),motion:svg('<path d="M12 3l1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8z" fill="currentColor"/><path d="M19 3v4M17 5h4M5 17v4M3 19h4"/>'),turn:svg('<rect x="2.500" y="7" width="19" height="10.500" rx="2.600"/><path d="M18.300 10.800v2.900"/>'),still:svg('<path d="M12 3l1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8z"/>'),undo:svg('<path d="M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-4"/>'),x:svg('<path d="M6 6l12 12M18 6L6 18"/>'),bin:svg('<path d="M4.5 7h15M9.500 7V4.500h5V7M6.500 7l1 12.500h9l1-12.500M10.300 11v5M13.700 11v5"/>'),plus:svg('<path d="M12 5v14M5 12h14"/>'),disk:svg('<path d="M7 4h10v16l-5-4-5 4z"/>'),swap:svg('<path d="M20 7H7a3 3 0 0 0-3 3M17 4l3 3-3 3M4 17h13a3 3 0 0 0 3-3M7 20l-3-3 3-3"/>'),bolt:svg('<path d="M13 2L5 13.5h6L10 22l9-12.5h-6.5z" fill="currentColor"/>')};
const knobs=()=>`<button data-a="motion" aria-label="${calm?'Turn effects on':'Turn effects off'}" class="${calm?'off':''}">${calm?GLYPH.still:GLYPH.motion}</button><button data-a="sound" aria-label="${muted?'Turn sound on':'Turn sound off'}" class="${muted?'off':''}">${muted?GLYPH.mute:GLYPH.sound}</button>`;

/* flying bits, rings, light bars and words. o sets each game's own shapes and lettering */
function Fx(o){
 let bits=[],rings=[],bars=[],words=[];
 return{clear(){bits=[];rings=[];bars=[];words=[]},
  burst(x,y,col,n,force=1,size=6){if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(60+Math.random()*230)*force;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90*force,a:a*2,va:(Math.random()-.5)*16,r:size*(.5+Math.random()),c:i%3==0?lite(col,.55):i%3==1?col:dark(col,.25),t:0,l:.5+Math.random()*.5,k:i%4})}if(bits.length>420)bits.splice(0,bits.length-420)},
  streak(x,y,col,dir,n=2){if(calm)return;for(let i=0;i<n;i++)bits.push({x,y:y+(Math.random()-.5)*16,vx:dir*(180+Math.random()*420),vy:(Math.random()-.5)*50,a:0,va:0,r:2+Math.random()*2.5,c:i%2?lite(col,.5):col,t:0,l:.28+Math.random()*.3,k:9})},
  ring(x,y,r,col,w=5){if(!calm)rings.push({x,y,r,col,w,t:0})},bar(x,y,w,h,col,ox){bars.push({x,y,w,h,col,ox,t:0})},
  word(s,x,y,size=34,col='#ffd23f',life=1.05){words=words.filter(w=>Math.abs(w.y-y)>Math.max(size,w.size)*.72);words.push({s,x,y,size,col,life,t:0})},
  under(c,dt){c.save();c.globalCompositeOperation='lighter';bars=bars.filter(b=>{b.t+=dt*(calm?3:2.5);const e=Math.min(1,b.t),q=1-(1-e)**3,hz=b.w>b.h,a=.5*(1-e);const L=hz?b.w:b.h,th=(hz?b.h:b.w)*(1-e*.75),m=b.ox;c.globalAlpha=a;const lo=m*(1-q),hi=m+(1-m)*q;if(hz){c.fillStyle=ramp(c,b.x+lo*L,0,b.x+hi*L,0,[glass(b.col,.1),b.col,lite(b.col,.6),b.col,glass(b.col,.1)]);c.fillRect(b.x+lo*L,b.y+(b.h-th)/2,(hi-lo)*L,th)}else{c.fillStyle=ramp(c,0,b.y+lo*L,0,b.y+hi*L,[glass(b.col,.1),b.col,lite(b.col,.6),b.col,glass(b.col,.1)]);c.fillRect(b.x+(b.w-th)/2,b.y+lo*L,th,(hi-lo)*L)}return e<1});
   rings=rings.filter(r=>{r.t+=dt*1.9;const e=Math.min(1,r.t),q=1-(1-e)**2;c.globalAlpha=.55*(1-e);c.strokeStyle=r.col;c.lineWidth=r.w*(1-e)+1;c.beginPath();if(o.square){const z=r.r*q;c.rect(r.x-z,r.y-z,z*2,z*2)}else c.arc(r.x,r.y,r.r*q+4,0,TAU);c.stroke();return e<1});c.restore()},
  over(c,dt){bits=bits.filter(b=>{b.t+=dt;if(b.k!=9)b.vy+=760*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;const e=b.t/b.l;if(e>=1)return false;c.globalAlpha=1-e*e;c.fillStyle=b.c;const z=b.r*(1-e*.35);if(b.k==9){c.fillRect(b.x,b.y,z*4*(1-e)+2,z*.7);return true}c.save();c.translate(b.x,b.y);c.rotate(b.a);if(o.square)c.fillRect(-z/2,-z/2,z,z);else{c.beginPath();if(b.k==0){c.moveTo(0,-z);c.lineTo(z*.9,z*.6);c.lineTo(-z*.7,z*.8)}else if(b.k==1){c.moveTo(-z*.7,-z*.6);c.lineTo(z*.6,-z*.8);c.lineTo(z*.8,z*.5);c.lineTo(-z*.5,z*.8)}else c.arc(0,0,z*.55,0,TAU);c.closePath();c.fill()}c.restore();return true});
   c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';words=words.filter(w=>{w.t+=dt;const e=w.t/w.life;if(e>=1)return false;const k=calm?1:w.t<.16?.4+w.t/.16*.78:1+.18*Math.max(0,1-(w.t-.16)/.12);c.globalAlpha=Math.min(1,(1-e)*4);c.save();c.translate(w.x,w.y-(calm?0:e*e*26));c.scale(k,k);if(!calm&&o.tilt)c.rotate(o.tilt);c.font=o.font(w.size);c.lineWidth=w.size*o.stroke;c.strokeStyle=o.ink;c.strokeText(w.s,0,0);c.fillStyle=ramp(c,0,-w.size*.45,0,w.size*.45,[lite(w.col,.75),w.col,dark(w.col,.12)]);c.fillText(w.s,0,0);c.restore();return true});c.globalAlpha=1;c.textBaseline='alphabetic'}}}
/* which way the screen goes. one place decides, for every game, and it doesn't change its mind over a hiccup.
   mode: 0 by itself, 1 sideways, 2 upright. a clip on controller holds the phone sideways, and still counts for a while after it drops out, in case it's only a loose plug */
const Side=(()=>{let last=null,till=0,also=0;const mode=()=>+store.get('side',0)|0,wide=()=>{const n=performance.now();/* a loose plug, or a quick look at another app, doesn't count as putting it away */if(Kit.pad.seen||n<till&&playing)till=n+(playing?60000:12000);const m=mode()||also;return m==1||!m&&n<till};
 return{mode,get wide(){return wide()},/* if the page can't turn by itself, turn it */get turned(){return wide()&&!window.DropPad&&innerWidth<innerHeight},
  set(m){store.set('side',m);this.step()},/* a game can have its own wish while it's open: 1 sideways, 3 however you hold it */game(v){also=v|0;this.step()},
  step(){const w=wide()?1:mode()==2?2:0;if(w===last)return;last=w;const D=window.DropPad;if(D)D.face?D.face(w):D.turn(w==1);dispatchEvent(new Event('resize'))}}})();
const padTurn=()=>Side.turned;
/* a full page canvas, sized for the screen, plus cached sprites */
/* every dropped frame makes the controls feel late. so each game starts as sharp as it can, and if the phone can't keep up it gives up a little sharpness, once, and keeps the smoothness */
const Smooth=(()=>{const mem=store.get('smooth',null),D=mem&&mem.v==VERSION?mem.d:{},heavy={};let last=0,n=0,sum=0,who='',rest=0,was=null;
 return{cap:id=>D[id]||2.5,/* it wasn't the number of dots. draw less often instead */heavy:id=>!!heavy[id],
  step(id){const t=performance.now(),dt=t-last;last=t;if(id!=who){who=id;n=sum=0;rest=t+2500;was=null;return}if(!id||dt>120||t<rest)return;n++;sum+=dt;if(sum<1500)return;const avg=sum/n;n=sum=0;if(avg<19.5){was=null;return}
   const now=Math.min(D[id]||2.5,devicePixelRatio||1);if(was){/* did that help? if not, put it back */if(avg>was.avg*.92){D[id]=was.d;heavy[id]=1;rest=1e15;keep();return}was=null}if(heavy[id]||now<=1.45){heavy[id]=1;rest=1e15;return}
   was={avg,d:now};D[id]=Math.max(1.4,Math.min(now-.25,now*Math.sqrt(15.5/avg)));rest=t+1200;keep()}};
 function keep(){store.set('smooth',{v:VERSION,d:D});dispatchEvent(new Event('resize'))}})();
/* if the screen ever keeps turning by itself, say what happened, so it can be fixed. the app remembers, even if Android takes it down in between */
const Told=(()=>{const D=window.DropPad,on=!!(D&&D.story);let el=null,t=0;const all=()=>{const[a,...l]=D.story().split('\n');return[a,...l.reverse()]},sec=l=>{const m=/^(\d+):(\d+):(\d+)/.exec(l);return m?m[1]*3600+m[2]*60+ +m[3]:-1};
 const look=()=>{if(el||document.hidden)return;const l=all(),d=new Date(),n=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();if(l.filter(q=>/ now (wide|tall)$/.test(q)&&n-sec(q)>=0&&n-sec(q)<40).length<4)return;el=document.createElement('div');el.id='told';el.innerHTML=`<b>The screen keeps turning by itself.</b><p>Take a picture of this and send it to Claude.</p><div class="told">${l.slice(0,15).map(q=>`<div>${q.replace(/[<>&]/g,'')}</div>`).join('')}</div><button>Close</button>`;const off=()=>{el&&el.remove();setTimeout(()=>el=null,60000)};el.querySelector('button').onclick=off;document.body.appendChild(el);setTimeout(off,45000)};
 if(on){const soon=()=>{clearTimeout(t);t=setTimeout(()=>{try{look()}catch(e){}},700)};addEventListener('resize',soon);document.addEventListener('visibilitychange',soon);setTimeout(soon,1500)}return{all}})();
/* loading screens. the work comes in lumps, and nothing drawn by hand can move during a lump. so the parts that move are handed to the phone's own animator, which carries on by itself */
const Wait={start(pg,kind,back){this.stop(pg);const b=document.createElement('div'),r=document.createElement('div');b.className='wt '+kind+(calm?' calm':'');r.className='wtb '+kind;if(back)b.appendChild(back);r.innerHTML='<i></i>';pg.root.insertBefore(b,pg.cv);pg.cv.after(r);pg.wait={b,r,i:r.firstChild,m:kind=='door'?back:null,k:'',p:-1}},
 at(pg,p,x,bottom,w,h){const q=pg.wait;if(!q)return;const k=[x,bottom,w,h].map(v=>Math.round(v*10)/10).join();if(k!=q.k){q.k=k;q.r.style.cssText=`left:${x}px;bottom:${bottom}px;width:${w}px;height:${h}px`}p=Math.max(q.p,Math.min(1,p));if(p-q.p>.004){q.p=p;q.i.style.transform=`scaleX(${p.toFixed(3)})`;if(q.m)q.m.style.transform=`translateY(${(-80*p*p*(3-2*p)).toFixed(1)}%)`}},
 /* the first picture of the game takes a moment too. stay until it's there */soon(pg,ok){Promise.resolve().then(()=>{if(ok())this.stop(pg)})},
 stop(pg){const q=pg.wait;if(q){q.b.remove();q.r.remove();pg.wait=null}}};
/* a thumb that's only resting on the edge of the phone doesn't stop the other one from playing */
const resting=(p0,moved,t0,W)=>(p0[0]<W*.13||p0[0]>W*.87)&&moved<9&&performance.now()-t0>280;
function Page(id){
 const root=document.createElement('div');root.id=id;root.className='pg';root.innerHTML='<canvas></canvas><div class="col"></div><div class="sheet" role="dialog"></div>';document.body.appendChild(root);
 const cv=root.querySelector('canvas'),c=cv.getContext('2d'),p={root,cv,c,col:root.querySelector('.col'),W:0,H:0,D:1,on:false,sp:{},last:0,q:s=>root.querySelector(s),
  turned:false,/* the page can lie on its side while the phone's own rotation is locked */
  turn(v){p.turned=v;root.classList.toggle('turned',v);root.style.width=v?innerHeight+'px':'';root.style.height=v?innerWidth+'px':''},
  at(e){if(p.turned)return[e.clientY,innerWidth-e.clientX];const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},
  fit(){if(p.auto)p.turn(padTurn());p.W=p.turned?innerHeight:innerWidth;p.H=p.turned?innerWidth:innerHeight;p.FW=p.W;p.lie=p.W>p.H*1.15&&p.H<560;root.classList.toggle('lie',p.lie);root.classList.toggle('tiny',p.lie&&p.H<376);if(p.lie&&p.strip){p.strip2=Math.round(p.strip(p.W));p.W-=p.strip2;root.style.setProperty('--strip',p.strip2+'px')}root.style.setProperty('--W',p.W+'px');p.D=Math.min(Smooth.cap(id),devicePixelRatio||1);cv.width=p.W*p.D;cv.height=p.H*p.D;cv.style.width=p.W+'px';cv.style.height=p.H+'px';p.sp={}},
  layer(w=p.W,h=p.H){const g=mkCanvas(w*p.D,h*p.D),x=g.getContext('2d');x.scale(p.D,p.D);return[g,x]},
  /* draw() works in a w by h box with 0,0 at the top left */
  sprite(key,w,h,draw){if(p.sp[key])return p.sp[key];const[g,x]=p.layer(w,h);draw(x,w,h);return p.sp[key]={g,w,h}},
  put(s,x,y,k=1,a=0,kx=1){c.save();c.translate(x,y);if(a)c.rotate(a);if(k!=1||kx!=1)c.scale(k*kx,k);c.drawImage(s.g,-s.w/2,-s.h/2,s.w,s.h);c.restore()},
  step(){const t=performance.now(),dt=Math.min(.05,(t-p.last)/1000||0);p.last=t;c.setTransform(p.D,0,0,p.D,0,0);return dt},
  sheet(html){const s=root.querySelector('.sheet');s.innerHTML=html?`<div>${html}</div>`:'';s.classList.remove('tall');s.classList.toggle('open',!!html)},get sheeted(){return root.querySelector('.sheet').classList.contains('open')},
  show(v){p.on=v;root.style.display=v?'block':'none';p.last=performance.now()}};
 return p}

const DECKS={cream:'Cream',holypanda:'Holy Panda',alpaca:'Alpaca',blackink:'Black Ink',topre:'Topre'};
const App=(()=>{
 let page,cur=null,bg,bits=[];/* each game comes in its own file. undefined until it's here */const games={get blast(){return Blast},get stack(){return Stack},get forge(){return Forge},get diner(){return Diner},get bay(){return Bay},get farm(){return Garden},get pass(){return HighPass},get wild(){return Wild}},COVER={blast:(...a)=>Blast.card(...a),stack:(...a)=>Stack.card(...a),forge:(...a)=>Forge.card(...a),diner:(...a)=>Diner.card(...a),bay:(...a)=>Bay.card(...a),farm:(...a)=>Art.gardenArt(...a),pass:(...a)=>HighPass.card(...a),wild:(...a)=>Wild.card(...a)};
 /* Safari clears a website's saves after a week away, but not once it sits on the Home Screen */
 const WEB=(location.protocol=='https:'||location.hostname=='127.0.0.1')&&!window.DropPad&&!window.claude&&!/claude/.test(location.hostname),TIP=WEB&&/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone?'<p class="tip">Playing on iPhone? In Safari tap <b>Share</b>, then <b>Add to Home Screen</b>. It opens like an app and keeps your saves safe.</p>':'';
 const CREDIT=[["Recordings, CC BY 3.0", "From freesound.org by BoilingSand, Corsica_S, dobroide, ducksingel, everythingsounds, lonemonk, pgonsilva, reinsamba, rvinyard, soundmary, soundscalpel.com, TimPryor, urupin, wikusv. Footsteps, digging and chests from Minetest Game by sofar, sonictechtonic, Benboncan, Erdie, dheming, AGFX, HerbertBoland, Ryding. Fire by dobroide. Cut, cleaned up, looped and mixed."], ["Recordings, CC BY-SA 3.0", "Grass, dirt, gravel and wood footsteps by Mito551, from Minetest Game."], ["Recordings, public domain", "From freesound.org by adneonlux, AlaskaRobotics, BitsyMcNics, felix.blume, FreethinkerAnon, genel, guitarguy1985, ideiasemvideo, JarredGibb, kd_jack, krissyeliot, LittleBigSounds, lolamadeus, lovretta, MentalSanityOff, morosopher, Mydo1, nigelcoop, Pingel, raoul_slayer, RutgerMuller, soundmary, stijnjobse, urupin, Zabuhailo. Also Kenney, Landeplage, rubberduck, Ben Burnes, Sheyvan, lolamadeus, worthahep88, Yuval, and the instruments of the Versilian Community Sample Library."], ["Footsteps and water", "Essentials Series by Nox Sound, CC0. Every step, splash, river and shore in Emberwood is cut from it."], ["Ducks, owls, frogs and small birds", "From the sounds mod for Luanti put together by AntumMT. Public domain: DrMaysta, kayceemixer, Anthousai, Jc Guan, MediaCollege.com. CC BY 3.0: bmccoy2 (squirrels), dobroide and qubodup (a duck). Cleaned up and evened out."], ["Key switches", "tplai/kbsim by Thomas Lai, MIT License."], ["Letters", "Fonts under the SIL Open Font License 1.1 and Apache License 2.0."]];
 const CARDS=[['blast','Block Blast'],['stack','Stacker'],['forge','Forge'],['diner','Night Diner'],['bay','Lantern Bay'],['farm','Cozy Garden'],['pass','High Pass'],['wild','Emberwood']];
 function build(){
  page=Page('home');page.col.innerHTML=`<h1>No Ads <br>Arcade</h1>${TIP}<div class="cards">${CARDS.map(([k,n])=>`<div class="spot"><button class="card ${k}" data-m="${k}"><canvas></canvas><span><b>${n}</b><small></small></span></button><button class="pick t-${k}" data-v="${k}"></button></div>`).join('')}</div><div class="foot"><p>Keyboard sound</p><div class="decks"></div><div class="knobs"></div><p>Turn the screen</p><div class="decks turns"></div><button class="mv" data-s="move">My saves</button><button class="mv" data-s="pads">Controller</button><button class="mv" data-s="keys">Keyboard and mouse</button><button class="mv" data-s="credit">Sounds and credits</button>${window.DropPad&&DropPad.story?'<button class="mv" data-s="story">Screen report</button>':''}<p class="ver">Version ${VERSION}${WEB&&/Android/.test(navigator.userAgent)?'. <a href="downloads/NoAdsArcade.apk">Get the Android app</a>':''}</p></div>`;
  page.root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.m)return go(d.m);if(d.v){play('pick');return saves(d.v)}if(d.s)return slot(d.s,d.k,+d.n);
   if(d.d){deck=d.d;store.set('switch',deck);loadDeck(deck);setTimeout(()=>play('clear'),buf[deck]&&buf[deck].space?0:160)}if(d.t){play('pick');Side.set(+d.t)}if(d.a=='sound')setMuted(!muted);if(d.a=='motion')setCalm(!calm);paint()})}
 function paint(){page.q('.knobs').innerHTML=knobs();page.q('.decks').innerHTML=Object.entries(DECKS).map(([k,n])=>`<button data-d="${k}" class="${k==deck?'on':''}" aria-pressed="${k==deck}">${n}</button>`).join('');page.q('.turns').innerHTML=[[0,'By itself'],...(window.DropPad?[[2,'Stay upright']]:[]),[1,'Stay sideways']].map(([k,n])=>`<button data-t="${k}" class="${k==Side.mode()?'on':''}" aria-pressed="${k==Side.mode()}">${n}</button>`).join('');
  page.root.querySelectorAll('.card').forEach(el=>{const g=el.dataset.m;if(Files.has(g))el.querySelector('small').textContent=games[g].note()});
  page.root.querySelectorAll('.pick').forEach(el=>{el.innerHTML=GLYPH.disk+'Save '+slotOf(el.dataset.v);el.setAttribute('aria-label',`Save ${slotOf(el.dataset.v)}. Change save`)})}
 /* the saves of one game, dressed like that game */
 const noteOf=(g,n)=>{const ask=n=>{peek=[g,n];try{return games[g].note()}finally{peek=null}},t=ask(n);return t==ask(99)?'Just started':t};
 function saves(g){if(!Files.has(g)){Files.need(g).then(()=>saves(g),()=>{});return}if(cur)home();const n0=slotOf(g);page.sheet(`<div class="saves t-${g}"><h2>${CARDS.find(c=>c[0]==g)[1]}<button data-s="shut" aria-label="Close">${GLYPH.x}</button></h2>${[1,2,3].map(n=>{const has=Saves.has(g,n),on=n==n0&&has,lost=Saves.lost(g,n);
  return`<div class="sv${on?' on':''}${has?'':' no'}"><button data-s="play" data-k="${g}" data-n="${n}"><i>${has?n:GLYPH.plus}</i><span><b>Save ${n}</b><small>${has?noteOf(g,n):lost?'Erased. Tap to start fresh':'Start a new game'}</small></span>${on?'<em>Playing</em>':''}</button>${has?`<button class="sd" data-s="ask" data-k="${g}" data-n="${n}" aria-label="Erase save ${n}">${GLYPH.bin}</button>`:lost?`<button class="sd un" data-s="undo" data-k="${g}" data-n="${n}" aria-label="Bring save ${n} back">${GLYPH.undo}<u>Undo</u></button>`:''}</div>`}).join('')}</div>`)}
 /* ---- your saves, somewhere else ----
    everything travels as one long code. between the app and the website on one phone it goes inside the link that opens the other one.
    between two devices it goes straight across, after they've met with a six letter code */
 const SITE='https://sanoha0.github.io/no-ads-arcade/',APP=!!window.DropPad,IOS=!APP&&!!window.webkit?.messageHandlers?.keep,PHONE=WEB?/Android/.test(navigator.userAgent)?'android':/iPhone|iPad/.test(navigator.userAgent)||navigator.maxTouchPoints>2&&/Mac/.test(navigator.platform)?'ios':'':'',HERE=APP||IOS?'app':WEB?'website':'page',LINK=APP||IOS||WEB;
 const Move={async pack(all,lean){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PRE)&&!(all?/erased|here$|-gfx$|-m(e|ates)$/:/pass-g|here$|erased|-gfx$|-m(e|ates)$/).test(k)&&!(lean&&/^dropblast-wild-k/.test(k)))o[k]=localStorage.getItem(k)}let b=new TextEncoder().encode(JSON.stringify(o)),v=0;if(window.CompressionStream){b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());v=1}let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return`DROP${v}.${btoa(s)}.`},
  async open(t){const m=/DROP([01])\.([A-Za-z0-9+/=_-]+)\./.exec(String(t).replace(/\s/g,''));if(!m)throw 0;let b=Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));if(m[1]=='1')b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());const o=JSON.parse(new TextDecoder().decode(b)),k=Object.keys(o);if(!k.length||k.some(q=>!q.startsWith(PRE)||typeof o[q]!='string'))throw 0;return o},
  /* everything, exactly as it was: for a new install, and for undo */
  put(o){for(const k in o)localStorage.setItem(k,o[k]);slots=store.get('slots',{})||{};muted=store.get('mute',0)==1;calm=store.get('calm',0)==1;deck=store.get('switch','cream');if(!SFX[deck])deck='cream'},
  /* safe inside a link */link:t=>t.replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''),
  /* short enough to fit in one. the extra Emberwood copies stay behind if they have to */async small(){let t=await Move.pack(1);if(t.length>300000)t=await Move.pack(1,1);return t.length>300000?'':Move.link(t)}};
 const DAY=864e5,ago=t=>{if(!t)return'';const m=(Date.now()-t)/6e4,d=Math.floor((new Date().setHours(0,0,0,0)-new Date(t).setHours(0,0,0,0))/DAY);return m<2?'just now':m<60?Math.round(m)+' min ago':d<1?'today':d<2?'yesterday':d<14?d+' days ago':Math.round(d/7)+' weeks ago'};
 const sheetS=(t,b,back)=>page.sheet(`<div class="saves t-blast sv2"><h2>${t}<button data-s="${back||'shut'}" aria-label="${back?'Back':'Close'}">${GLYPH.x}</button></h2>${b}</div>`),msg=t=>{const e=page.q('.mvm');if(e)e.textContent=t};
 let dl=null;try{window.claude?.use?.('downloads').then(d=>dl=d,()=>{})}catch(e){}
 /* ---- what came over, next to what's here ---- */
 let inc=null;const slotKeys=(o,g,n)=>Object.keys(o).filter(q=>{const[b,t]=q.slice(PRE.length).split('@');return ownerOf(b)==g&&(+t||1)==n}),real=(o,g,n)=>slotKeys(o,g,n).some(k=>!/-mode(@|$)|pass-g/.test(k)&&o[k]!='null');
 const saysOf=(o,g,n)=>{theirs=o;try{return noteOf(g,n)}catch(e){return'A save'}finally{theirs=null}};
 function compare(o,tag){const mine={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PRE))mine[k]=localStorage.getItem(k)}let w0={},w1={};try{w0=JSON.parse(mine[PRE+'when']||'{}')||{};w1=JSON.parse(o[PRE+'when']||'{}')||{}}catch(e){}const L=[];let same=0,only=0;for(const[g,name]of CARDS)for(const n of[1,2,3]){const a=real(mine,g,n),b=real(o,g,n);if(!b){if(a)only++;continue}const K=new Set([...slotKeys(mine,g,n),...slotKeys(o,g,n)].filter(k=>!/-mode(@|$)|pass-g/.test(k)));if(a&&[...K].every(k=>mine[k]===o[k])){same++;continue}const x=w0[g+n]||0,y=w1[g+n]||0;L.push({g,n,name,a:a?saysOf(mine,g,n):'',b:saysOf(o,g,n),x,y,take:!a||!(x>y)})}inc={o,tag,L,same,only,fresh:!Object.keys(mine).some(k=>{const g=ownerOf(k.slice(PRE.length).split('@')[0]);return g&&!/-mode(@|$)|pass-g/.test(k)&&mine[k]!='null'})};showInc()}
 function showInc(){const{L,same,only}=inc,n=L.filter(q=>q.take).length;if(!L.length)return sheetS('Already the same',`<p>${same?`All ${same} saves match. Nothing to do.`:'There weren\u2019t any saves in there.'}</p><div class="opts"><button class="go" data-s="shut">Good</button></div>`);
  sheetS(inc.fresh?'Here are your saves':'Which ones to keep?',`<div class="list">${inc.fresh?'':'<p class="sm">Tap the one you want for each game. The newer one is picked already.</p>'}${L.map((q,i)=>`<div class="cm t-${q.g}"><b>${q.name}${q.n>1||L.some(r=>r.g==q.g&&r!=q)?', save '+q.n:''}</b><div><button data-s="cm" data-k="${i}" data-n="0" class="${q.take?'':'on'}"><i>${q.a?'This '+HERE:'Leave it out'}</i><span>${q.a||'Nothing here yet'}</span><small>${q.a?ago(q.x):''}</small></button><button data-s="cm" data-k="${i}" data-n="1" class="${q.take?'on':''}"><i>Coming in</i><span>${q.b}</span><small>${ago(q.y)}</small></button></div></div>`).join('')}${same||only?`<p class="sm">${[same?same+(same==1?' save is':' saves are')+' already the same':'',only?only+(only==1?' save is only here, and it stays':' saves are only here, and they stay'):''].filter(Boolean).join('. ')}.</p>`:''}</div><div class="opts"><button class="go" data-s="mput" ${n?'':'disabled'}>${n?`Bring in ${n} ${n==1?'save':'saves'}`:'Keep everything as it is'}</button><button data-s="shut">Not now</button></div>`)}
 async function putInc(){if(!inc)return;const{o,L,tag,fresh}=inc,T=L.filter(q=>q.take);try{await Auto.put('undo',{at:Date.now(),t:await Move.pack(1)})}catch(e){}
  try{const w=store.get('when',{})||{};for(const q of T){for(const k of slotKeys(localStorage,q.g,q.n))if(!/pass-g/.test(k))localStorage.removeItem(k);for(const k of slotKeys(o,q.g,q.n))if(!/pass-g/.test(k))localStorage.setItem(k,o[k]);w[q.g+q.n]=q.y||Date.now()}store.set('when',w);if(fresh)for(const k of['slots','mute','calm','switch','keys'])if(o[PRE+k]!=null&&o[PRE+k]!='null')localStorage.setItem(PRE+k,o[PRE+k]);slots=store.get('slots',{})||{}}catch(e){Auto.trouble();return undoMove()}
  if(tag)store.set('moved',tag);inc=null;Auto.stale();paint();scenery();sheetS('All in',`<p>${T.length} ${T.length==1?'save is':'saves are'} here now, right where you left off.</p><div class="opts"><button class="go" data-s="shut">Play</button><button data-s="mundo">Undo that</button></div>`)}
 async function undoMove(){const u=await Auto.read('undo').catch(()=>null);if(!u)return msg('There\u2019s nothing to undo.');const o=await Move.open(u.t).catch(()=>null);if(!o)return msg('There\u2019s nothing to undo.');const keep=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith(PRE)&&ownerOf(k.slice(PRE.length).split('@')[0]))keep.push(k)}for(const k of keep)localStorage.removeItem(k);Move.put(o);await Auto.put('undo',null).catch(()=>{});Auto.stale();paint();sheetS('Put back','<p>Your saves are how they were before.</p><div class="opts"><button class="go" data-s="shut">Good</button></div>')}
 async function take(t){try{await Files.all();compare(await Move.open(t),t.slice(0,60))}catch(e){if(!page.q('.mvm'))mine();msg('That isn\u2019t a whole save. Try sending it again.')}}
 /* ---- the front page of it ---- */
 async function mine(){await Files.all().catch(()=>{});const u=await Auto.read('undo').catch(()=>null);let n=0;for(const[g]of CARDS)for(const i of[1,2,3])if(Saves.has(g,i))n++;const row=(s,t,d,c='')=>`<button class="mvb ${c}" data-s="${s}"><b>${t}</b><small>${d}</small></button>`;
  sheetS('My saves',`<p class="sm">${n?`${n} ${n==1?'save':'saves'} ${HERE=='app'?'in':'on'} this ${HERE}. Every game saves by itself.`:`Nothing saved ${HERE=='app'?'in':'on'} this ${HERE} yet.`}${APP||IOS?' New versions install right on top of this one, so there\u2019s no need to delete it first.':''}</p>${APP||IOS?row('mweb','Send to the website','Opens the website on this phone, with your saves in it','go'):PHONE?row('mapp','Send to the app','Opens the app on this phone, with your saves in it','go'):''}${LINK?row('mcode','Another phone or computer','Both get a look at each other\u2019s saves. All it takes is a code',PHONE||APP||IOS?'':'go'):''}${row('mfiles','Backup file','Save everything to a file, or load one')}${u?row('mundo','Undo the last move',`Put things back how they were ${ago(u.at)=='just now'?'a moment ago':ago(u.at)}`):''}<p class="mvm" role="status"></p>`)}
 /* only ever say there's a copy when the phone has read it back */const spareSays=()=>{const s=DropPad.spare?DropPad.spare():'?';if(s=='?')return'One file with every save from every game.';if(!s)return'<b>There is no spare copy yet.</b> This phone wouldn\u2019t let the app make one by itself. Tap Save a file and put it somewhere safe, or your saves go if the app is deleted.';const[w,t]=s.split('|'),m=Math.max(0,Math.round((Date.now()-t)/6e4));return`A spare copy is in <b>${w}, No Ads Arcade</b>. Checked ${m<2?'just now':m<90?m+' minutes ago':m<2880?Math.round(m/60)+' hours ago':Math.round(m/1440)+' days ago'}. It stays there even if you delete the app.`};
 function files(){sheetS('Backup file',`<p class="sm">${APP&&DropPad.keep?spareSays():'One file with every save from every game.'}</p><textarea rows="3" readonly hidden aria-label="Save code"></textarea><input type="file" hidden><div class="opts"><button class="go" data-s="mdown">Save a file</button><button data-s="mfile">Load a file</button><button data-s="mcopy">Copy as text</button><button data-s="mpaste">Paste text</button></div><p class="mvm" role="status"></p>`,'move');page.q('.saves input').onchange=async e=>{const f=e.target.files[0];if(f)take(await f.text())}}
 /* a new install with nothing in it. deleting the app takes its saves along, but the copy in Downloads stays behind. a new install isn't allowed to look there by itself, so ask */
 function again(){sheetS('Played before?',`<p>If you deleted the app, its saves went too. There\u2019s still a copy on your phone, in <b>Downloads</b>, in the <b>No Ads Arcade</b> folder.</p><p class="sm">Tap the button, then tap <b>saves.txt</b>. If there\u2019s more than one, pick the biggest.</p><input type="file" hidden><div class="opts"><button class="go" data-s="mfile">Get my saves back</button><button data-s="shut">I\u2019m new here</button></div><p class="mvm" role="status"></p>`);page.q('.saves input').onchange=async e=>{const f=e.target.files[0];if(f)take(await f.text())}}
 /* ---- straight across, with a code ---- */
 let wire=null,wt=0,Wq=null;const CH=7000;
 function wireStop(){clearInterval(wt);wt=0;if(wire){try{wire.stop()}catch(e){}wire=null}Wq=null}
 async function wireOn(join){wireStop();const t=await Move.pack(1),O=wire=new Kit.Online('no ads arcade saves 1 ');Wq={out:Array.from({length:Math.ceil(t.length/CH)},(_,i)=>t.slice(i*CH,i*CH+CH)),ack:new Set,sent:new Map,got:[],n:0,to:-1,on:0,done:0};if(join)O.join(join);else O.host();wt=setInterval(()=>wireTick(O),90)}
 function wireTick(O){if(O!==wire)return;const q=Wq,p=O.poll();for(const l of p?p.split('\n'):[]){if(l[0]=='@'){const[,k,v]=/^@(\w+) ?(.*)$/.exec(l)||[];if(k=='up'){const e=page.q('.ccode');if(e)e.textContent=v}else if(k=='in'||k=='joined'){if(q.on&&k=='in')continue;q.on=1;q.to=k=='in'?+v:0;const e=page.q('.cwrap');if(e)e.classList.add('on');msg('Connected. Swapping saves\u2026')}else if(k=='fail'){wireStop();msg({code:'A code is 6 letters, like KRTBMS.',nobody:'Nobody answered that code. Check the letters, and keep this open on the other one.',full:'Somebody else is already using that code.',net:'Couldn\u2019t get online. Check your internet.'}[v]||'That didn\u2019t work. Try again.');return}else if((k=='out'||k=='closed')&&!q.done){wireStop();msg('The other one left before it finished. Try again.');return}continue}
   const i=l.indexOf(':'),from=+l.slice(0,i),m=l.slice(i+1);if(q.to>=0&&from!=q.to)continue;if(m[0]=='A')q.ack.add(+m.slice(1));else if(m[0]=='S'){const c=/^S(\d+)\/(\d+)\|/.exec(m);if(!c)continue;const k=+c[1],n=+c[2];if(!(n>0&&n<2000&&k<n))continue;if(q.got[k]==null){q.got[k]=m.slice(c[0].length);q.n++}q.tot=n;O.send(from,'A'+k)}}
  if(!q.on)return;const now=performance.now();let fly=0;for(let i=0;i<q.out.length&&fly<5;i++){if(q.ack.has(i))continue;fly++;if(now-(q.sent.get(i)||-1e9)>2600){q.sent.set(i,now);O.send(q.to,`S${i}/${q.out.length}|${q.out[i]}`)}}
  const all=q.out.length+(q.tot||q.out.length),b=page.q('.cbar i');if(b)b.style.width=Math.round((q.ack.size+q.n)/all*100)+'%';if(!q.shown&&q.tot&&q.n==q.tot){q.shown=q.got.join('')}if(q.shown&&q.ack.size==q.out.length&&!q.done){q.done=1;setTimeout(()=>{const t=q.shown;if(O===wire)wireStop();take(t)},700)}}
 function codePage(){sheetS('Another device',`<div class="cwrap"><p class="sm">Open <b>My saves</b> on the other one too, then <b>Another phone or computer</b>. Type this code there:</p><p class="ccode">\u2026</p><p class="sm">Or type the code it shows here:</p><div class="code"><input maxlength="6" placeholder="KRTBMS" aria-label="Code from the other one" autocomplete="off" autocapitalize="characters" spellcheck="false"><button data-s="mjoin">Connect</button></div><div class="cbar"><i></i></div></div><p class="mvm" role="status"></p>`,'move');wireOn()}
 async function move(s){if(s=='move'){wireStop();return mine()}if(s=='mfiles')return files();if(s=='mundo')return undoMove();if(s=='mput')return putInc();if(s=='mcode')return codePage();
  if(s=='mjoin'){const c=Kit.okCode(page.q('.code input').value);if(!c)return msg('A code is 6 letters, like KRTBMS.');msg('Looking for it\u2026');const e=page.q('.ccode');if(e)e.textContent='\u2026';return wireOn(c)}
  if(s=='mweb'||s=='mapp'){msg('Packing\u2026');const t=await Move.small();if(!t)return msg('You have too much to fit in one go. Use a code or a file instead.');if(s=='mweb'){if(APP){if(!DropPad.web||!DropPad.web(SITE+'#saves='+t))msg('No browser would open. Use a code or a file instead.')}else window.webkit.messageHandlers.web.postMessage(SITE+'#saves='+t);return}
   if(PHONE=='android')location.href=`intent://saves/${t}#Intent;scheme=noadsarcade;package=com.dropblast.app;S.browser_fallback_url=${encodeURIComponent(SITE+'#noapp')};end`;else location.href='noadsarcade://saves/'+t;setTimeout(()=>{if(!document.hidden)msg('If the app didn\u2019t open, get version 3.4 or newer first, then try again.')},2500);return}
  const box=page.q('.saves textarea');if(s=='mfile')page.q('.saves input').click();
  if(s=='mdown'){const t=await Move.pack(1),name='no-ads-arcade-saves.txt';if(APP)return DropPad.export(name,t);
   if(dl){try{await dl.save({filename:name,data:t});msg('Saved as '+name+'.')}catch(e){msg(e&&e.code=='declined'?'Nothing was downloaded.':e&&e.code=='rate_limited'?'Give it a few seconds, then try again.':'This app can\u2019t save files. Use Copy as text.')}return}
   try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();a.remove();msg('Look for '+name+' in your downloads. If it isn\u2019t there, use Copy as text.')}catch(e){msg('Downloads are blocked here. Use Copy as text.')}}
  if(s=='mcopy'){const t=await Move.pack();let ok=false;if(APP){DropPad.copy(t);ok=true}else{box.value=t;try{await navigator.clipboard.writeText(t);ok=true}catch(e){}if(!ok){box.hidden=false;box.focus();box.select();try{ok=document.execCommand('copy')}catch(e){}}}msg(ok?'Copied.':'Hold your finger on the text and copy all of it.')}
  if(s=='mpaste'){let t='';try{t=APP?DropPad.paste()||'':await navigator.clipboard.readText()}catch(e){box.hidden=false;box.readOnly=false;box.value='';box.focus();box.oninput=()=>/DROP[01]\..+\./.test(box.value)&&take(box.value);return msg('Paste it in the box.')}/DROP/.test(t)?take(t):msg('Nothing copied yet.')}}
 /* something arrived: a link that opened the app, a link that opened the website, or a file */
 let ready2=0;async function wake(){if(!page||!ready2)return;let f='';if(APP)f=DropPad.incoming();else if(window.INCOMING){f=window.INCOMING;window.INCOMING=''}if(!f&&/^#(saves=|noapp)/.test(location.hash)){f=location.hash;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){location.hash=''}if(f=='#noapp'){if(cur)home();await mine();return msg('The app isn\u2019t on this phone yet, or it\u2019s older than 3.4.')}}if(!f)return;if(cur)home();wireStop();return take(f)}addEventListener('hashchange',()=>wake());
 window.dropWake=wake;window.dropBack=()=>{if(cur){if(cur.solid&&cur.backKey())return 1;home();return 1}if(page.sheeted){wireStop();page.sheet('');return 1}return 0};
 function slot(s,g,n){play('pick');if(s=='cm'){inc.L[+g].take=n==1;const l=page.q('.saves .list'),y=l.scrollTop;showInc();page.q('.saves .list').scrollTop=y;return}if(/^m(ove|copy|paste|files?|down|put|web|app|code|join|undo)$/.test(s))return move(s);if(s=='shut'){wireStop();return page.sheet('')}if(s=='story'||s=='storycopy'){const t=Told.all();if(s=='storycopy'){DropPad.copy(t.join('\n'));page.q('.told+p').textContent='Copied. Paste it in the chat.';return}return page.sheet(`<div class="saves t-blast"><h2>Screen report<button data-s="shut" aria-label="Close">${GLYPH.x}</button></h2><p>What the screen did lately, newest first. It stays on your phone unless you copy it.</p><div class="told">${t.map(l=>`<div>${l.replace(/[<>&]/g,'')}</div>`).join('')}</div><p></p><div class="opts"><button data-s="storycopy" class="go">Copy it</button></div></div>`)}if(s=='credit')return page.sheet(`<div class="saves t-blast"><h2>Credits<button data-s="shut" aria-label="Close">${GLYPH.x}</button></h2><p>Thank you to everyone who recorded these and let other people use them.</p><div class="kh">${CREDIT.map(([a,b])=>`<h3>${a}</h3><p>${b}</p>`).join('')}</div></div>`);if(s=='pads')return page.sheet(`<div class="saves t-blast"><h2>Controller<button data-s="shut" aria-label="Close">${GLYPH.x}</button></h2><p>GameSir, Xbox, PlayStation and most others. Letters are where they sit on an Xbox pad.</p><div class="kh">${Pads.help()}</div></div>`);if(s=='keys')return page.sheet(`<div class="saves t-blast"><h2>Keyboard and mouse<button data-s="shut" aria-label="Close">${GLYPH.x}</button></h2><div class="kh">${KEYHELP.map(([n,l])=>`<h3>${n}</h3><dl>${l.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`).join('')}</div></div>`);if(s=='play'){Saves.use(g,n);page.sheet('');return go(g,1)}
  if(s=='ask')return page.sheet(`<div class="saves t-${g}"><h2>Erase save ${n}?</h2><p>${noteOf(g,n)}.<br>It goes back to the very beginning. Your other saves stay.</p><div class="opts"><button class="go" data-s="keep" data-k="${g}">Keep it</button><button data-s="wipe" data-k="${g}" data-n="${n}">Erase it</button></div></div>`);
  if(s=='wipe')Saves.wipe(g,n);if(s=='undo')Saves.undo(g);paint();saves(g)}
 function scenery(){page.fit();const{W,H,D}=page,[g,c]=page.layer();c.fillStyle=ramp(c,0,0,0,H,['#1b1f45','#14172b','#0d0f1e']);c.fillRect(0,0,W,H);orb(c,W*.15,H*.08,W*.7,'#6a4dff',.34);orb(c,W*.95,H*.2,W*.6,'#ff4d8d',.2);orb(c,W*.5,H*1.02,W*.8,'#1f9bd1',.2);bg=g;
  bits=Array.from({length:9},(_,i)=>({i:i%7,x:W*((i*.37+.06)%1),y:H*((i*.23)%1)*.24,s:i*1.3,z:.55+(i*.31%1)*.5}));
  page.root.querySelectorAll('.card').forEach(cover)}
 function cover(el){if(!Files.has(el.dataset.m))return;const cv=el.querySelector('canvas'),D=page.D,w=el.clientWidth,h=el.clientHeight;if(!w)return;cv.width=w*D;cv.height=h*D;const x=cv.getContext('2d');x.scale(D,D);COVER[el.dataset.m](x,w,h);el.classList.add('in')}
 Files.on(g=>{if(!page||cur)return;paint();const el=page.q('.card.'+g);if(el)cover(el)});
 /* one at a time, so the page never stutters while they come in */
 async function fetchAll(){for(const[g]of CARDS){while(cur)await new Promise(f=>setTimeout(f,900));await Files.need(g).catch(()=>{});await new Promise(f=>setTimeout(f,16))}}
 function frame(){page.step();Kit.home(page.root,page,scenery);if(Kit.pad.on&&!ac)unlock();if(cur)return;const{c,W,H}=page,T=calm?0:performance.now()/1000;c.drawImage(bg,0,0,W,H);if(Files.has('blast'))for(const b of bits)page.put(page.sprite('b'+b.i,40,40,(x,w)=>Blast.block(x,2,2,w-4,b.i,0)),b.x+Math.sin(T*.3+b.s)*10,b.y+14+Math.sin(T*.6+b.s)*9,b.z,Math.sin(T*.4+b.s)*.35)}
 function go(k,q){if(!Files.has(k)){const el=page.q('.card.'+k);el?.classList.add('wait');Files.need(k).then(()=>{el?.classList.remove('wait');if(!cur)go(k,q)},()=>{el?.classList.remove('wait');Auto.say('Couldn\u2019t load it. Check your internet',3200)});return}if(muted)setTimeout(()=>muted&&Auto.say('Sound is off',2600,1),900);if(!q)play('pick');page.show(false);cur=games[k];if(cur.solid)for(const o of['pass','wild'])if(o!=k&&Files.has(o))games[o].rest();playing=k;cur.open()}
 function home(){if(cur){cur.close();cur=null;Side.game(0);Auto.left()}if(window.NEWER){window.NEWER=0;setTimeout(()=>{if(!cur)location.reload()},400)}playing=null;if(!page)build();page.sheet('');page.show(true);paint();scenery()}
 /* some of the games need a tall screen. held sideways they wait, with a note, instead of squashing */
 let turn;const squashed=()=>!!playing&&innerHeight<({blast:250,forge:250,farm:250,diner:250,pass:270,wild:250}[playing]||0)&&innerWidth>innerHeight&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||'');
 function upright(){const v=squashed();if(!turn){if(!v)return v;turn=document.createElement('div');turn.id='turn';turn.innerHTML=`<svg viewBox="0 0 80 80" width="92" height="92" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><rect x="25" y="11" width="30" height="58" rx="6"/><path d="M36 61h8"/></g></svg><p>Turn your phone upright</p><button>All games</button>`;turn.querySelector('button').onclick=()=>home();document.body.appendChild(turn)}
  if(turn.on!==v){turn.on=v;turn.style.display=v?'flex':'none'}turn.classList.toggle('calm',calm);return v}
 let edges=null;
 function loop(){requestAnimationFrame(loop);if(document.hidden)return;Side.step();if(upright())return;Pads.frame();Keys.frame();const busy=!!cur&&!document.querySelector('.pg .sheet.open');if(busy!==edges){/* while you're playing, a swipe in from the edge is part of the game and not "go back" */edges=busy;try{window.DropPad?.edges?.(busy)}catch(e){}}Smooth.step(busy&&!cur.solid?playing:'');if(cur)cur.frame();else if(page)frame()}
 addEventListener('resize',()=>{if(!cur&&page){if(page.turned)page.turn(innerWidth<innerHeight);scenery()}});
 return{pack:()=>Move.pack(1),async unpack(t){try{Move.put(await Move.open(t));if(page)paint();return true}catch(e){return false}},home,go,saves,start(){/* a controller button used to switch the sound off without saying so. put it back, once */if(store.get('snd31',0)!=1){store.set('snd31',1);if(muted){muted=false;store.set('mute',0)}}home();Auto.start().then(async()=>{ready2=1;await wake();if(Auto.lone&&!cur&&!page.sheeted)again()});requestAnimationFrame(loop);requestAnimationFrame(()=>setTimeout(fetchAll,30));for(const f of['Lilita One','Patrick Hand','Caveat Brush','Germania One','Yellowtail','Londrina Solid','Fugaz One','Grenze Gotisch'])document.fonts?.load?.(`20px "${f}"`);document.fonts?.load?.('800 20px "Oxanium"');document.fonts?.load?.('700 20px "Oxanium"')},get cur(){return cur}}})();
/* recorded sound packs, for games that bring their own. one shots and seamless loops */
function Pack(src){
 let ready=false;const b={},loops={};
 return{load(){if(ready||!ac)return;ready=true;for(const k in src)unpack(ac,src[k].d,x=>b[k]=x)},
  hit(k,vol=.8,rate=1,delay=0){this.load();if(muted||!ac)return;const x=b[Array.isArray(k)?pickOne(k):k];if(!x)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=x;s.playbackRate.value=rate*(.97+Math.random()*.06);g.gain.value=vol;s.connect(g).connect(ac.destination);s.start(ac.currentTime+delay)},
  loop(k,vol,rate=1){this.load();if(!ac)return;let l=loops[k];if(l&&l.g.context!==ac){delete loops[k];l=null}if(!l){if(!b[k]||vol<.005)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b[k];s.loop=true;s.loopStart=src[k].a;s.loopEnd=src[k].b;g.gain.value=0;s.connect(g).connect(ac.destination);s.start(0,src[k].a);l=loops[k]={s,g}}l.g.gain.setTargetAtTime(muted?0:vol,ac.currentTime,.07);l.s.playbackRate.setTargetAtTime(rate,ac.currentTime,.1)},
  quiet(){for(const k in loops){const l=loops[k];delete loops[k];try{l.g.gain.setTargetAtTime(0,ac.currentTime,.08);l.s.stop(ac.currentTime+.5)}catch(e){}}}}}
/* Keyboard and mouse. Keys are read by where they sit, so an 80% board, a full size one and any language all work.
   A game may have key(k,down,again) and return true for keys it used. Everything else moves the highlight in menus. */
const Keys=(()=>{
 const held=new Set(),PAD={Numpad8:'ArrowUp',Numpad2:'ArrowDown',Numpad4:'ArrowLeft',Numpad6:'ArrowRight',Numpad5:'Space',Numpad0:'Space',NumpadEnter:'Enter',ShiftLeft:'Shift',ShiftRight:'Shift'};
 let on=false,kind='',foc=null,wait=null,T=0;
 const code=e=>{let k=e.code;if(!k||k=='Unidentified'){const q=e.key||'';k=/^[a-z]$/i.test(q)?'Key'+q.toUpperCase():/^\d$/.test(q)?'Digit'+q:q==' '?'Space':q}return PAD[k]||k};
 const nameOf=k=>({ArrowLeft:'Left',ArrowRight:'Right',ArrowUp:'Up',ArrowDown:'Down',Escape:'Esc',Slash:'/',Period:'.',Comma:',',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`'})[k]||k.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Pad ');
 /* a real mouse, or somebody typing: show the keyboard version of the instructions */
 const desk=()=>{if(on)return true;try{return matchMedia('(hover:hover) and (pointer:fine)').matches}catch(e){return false}};
 const root=()=>[...document.querySelectorAll('.pg,#farm')].find(r=>r.style.display=='block'),sheetOf=r=>r&&r.querySelector('.sheet.open,.book.open'),
  list=r=>[...(sheetOf(r)||r.querySelector('.col')||r).querySelectorAll('button:not(:disabled)')].filter(b=>b.offsetWidth&&!(Kit.pad.on&&b.closest('.bar'))&&!b.classList.contains('pick')&&!(r.id=='home'&&b.closest('.knobs'))),
  box=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
 const mark=b=>{if(foc)foc.classList.remove('pf');foc=b||null;if(foc)foc.classList.add('pf')};
 /* the page may have been drawn again since: find the same button */
 function settle(r){const B=list(r);if(foc&&!B.includes(foc)){const k=foc.dataset;mark(B.find(b=>Object.keys(k).length&&Object.keys(k).every(q=>b.dataset[q]===k[q])))}return B}
 const first=B=>B.find(b=>b.classList.contains('go'))||B.find(b=>!b.closest('.bar,h2'))||B[0];
 const TURN={ArrowUp:'ArrowRight',ArrowRight:'ArrowDown',ArrowDown:'ArrowLeft',ArrowLeft:'ArrowUp'};
 function step(r,d){const d0=d;if(r.classList.contains('turned'))d=TURN[d];const B=settle(r);if(!B.length)return;if(!foc)return mark(first(B));const a=box(foc);let best=null,bs=1e9;
  for(const b of B){if(b===foc)continue;const q=box(b),dx=q.x-a.x,dy=q.y-a.y,W=(q.w+a.w)/2,H=(q.h+a.h)/2,m=(d=='ArrowLeft'?-dx-W:d=='ArrowRight'?dx-W:d=='ArrowUp'?-dy-H:dy-H)+14,o=/Left|Right/.test(d)?Math.max(0,Math.abs(dy)-H*.6):Math.max(0,Math.abs(dx)-W*.8)+Math.abs(dx)*.02;if(m<0)continue;const s=m+o*2.6;if(s<bs){bs=s;best=b}}
  if(best){mark(best);best.scrollIntoView({block:'nearest',inline:'nearest'})}else{const l=(sheetOf(r)||r).querySelector('.list')||sheetOf(r)?.firstElementChild||r.querySelector('.col');if(l&&/Up|Down/.test(d0))l.scrollTop+=d0=='ArrowDown'?90:-90}}
 const click=(r,s)=>{const b=[...r.querySelectorAll(s)].find(b=>b.offsetWidth&&!b.disabled);if(b)b.click();return!!b};
 function back(r){const s=sheetOf(r);if(s)return click(s,'[data-g=resume],[data-g=close],[data-g=back],[data-g=bottle]')||click(s,'h2 button,.tabs .x,[data-s=shut],[data-a=shut]')||click(s,'[data-g=home],[data-g=menu]');return r.id!='home'&&click(r,'.bar [data-a=menu],.bar [data-g=menu],.bar [data-g=home],.bar [data-g=pause],.top [data-a=menu]')}
 const full=()=>{try{const d=document,e=d.documentElement;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else(e.requestFullscreen||e.webkitRequestFullscreen)?.call(e)}catch(e){}};
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const k=code(e),t=e.target,r=root();if(!r)return;
  if(/^(INPUT|TEXTAREA)$/.test(t.tagName)&&t.type!='file'){if(k=='Enter'){e.preventDefault();const s=sheetOf(r)||r;click(s,'.code button')||click(s,'button.go')}else if(k=='Escape'||k=='ArrowDown'||k=='ArrowUp'){e.preventDefault();t.blur();if(k!='Escape')step(r,k)}return}
  if(wait){e.preventDefault();if(e.repeat)return;const f=wait;wait=null;return f(k=='Escape'?null:k)}
  if(/^F\d+$|^(Meta|Control|Alt|CapsLock|PrintScreen|ContextMenu)/.test(k))return;
  on=true;Kit.pad.on=false;held.add(k);if(fire(k,e.repeat,e.shiftKey))e.preventDefault()});
 /* what a key does. a controller sends the same ones */
 function fire(k,again,back2){const r=root();if(!r)return false;const G=App.cur,s=sheetOf(r);
  if(!s&&G&&G.key&&G.key(k,true,again)||s&&G&&G.sheetKey&&G.sheetKey(k,again))return true;
  if(k=='KeyF'&&!again){full();return true}if(k=='KeyM'&&!again){click(r,'[data-a=sound]');return true}
  if(k=='Escape'||k=='KeyP'||k=='Backspace'){if(!again){mark(null);back(r)}return true}
  if(r.id=='home'&&!s&&/^Digit[1-8]$/.test(k)){r.querySelectorAll('.card')[k.slice(5)-1].click();return true}
  const d={KeyW:'ArrowUp',KeyA:'ArrowLeft',KeyS:'ArrowDown',KeyD:'ArrowRight'}[k]||k;if(/^Arrow/.test(d)){step(r,d);return true}
  if(k=='Enter'||k=='Space'){if(again)return true;const B=settle(r),b=foc||(s||k=='Enter'||Kit.pad.on?B.find(b=>b.classList.contains('go')):null);if(b){held.delete(k);b.click()}else if(s||r.id=='home')mark(first(B));return true}
  if(k=='Tab'){const B=settle(r);if(B.length)mark(B[(B.indexOf(foc)+(back2?-1:1)+B.length)%B.length]),foc.scrollIntoView({block:'nearest'});return true}return false}
 addEventListener('keyup',e=>{const k=code(e);held.delete(k);const G=App.cur;if(G&&G.key)G.key(k,false)});
 const drop=()=>{const G=App.cur;for(const k of[...held]){held.delete(k);if(G&&G.key)G.key(k,false)}};addEventListener('blur',drop);document.addEventListener('visibilitychange',()=>document.hidden&&drop());
 addEventListener('pointerdown',e=>{on=false;kind=e.pointerType;mark(null);/* the right button belongs to the games, never to a finger */if(e.pointerType=='mouse'&&e.button)e.stopPropagation()},true);
 addEventListener('mousedown',e=>{if(e.button==2&&App.cur&&App.cur.alt&&!sheetOf(root()))App.cur.alt(e)},true);
 addEventListener('contextmenu',e=>{if(!/^(INPUT|TEXTAREA)$/.test(e.target.tagName))e.preventDefault()});
 addEventListener('wheel',e=>{const G=App.cur;if(!G||!G.wheel||sheetOf(root())||Math.abs(e.deltaY)<4)return;const n=performance.now();if(n-T<110)return;T=n;G.wheel(e.deltaY>0?1:-1)},{passive:true});
 return{root,sheetOf,back:()=>{const r=root();if(r)back(r)},unmark:()=>foc&&mark(null),mark:b=>mark(b),get foc(){return foc&&foc.isConnected&&foc.offsetWidth?foc:null},nav:d=>{const r=root();if(r)step(r,d)},/* from a controller */send(k,down,again){if(down){held.add(k);return fire(k,again)}held.delete(k);const G=App.cur;if(G&&G.key)G.key(k,false)},get on(){return on},/* somebody at a keyboard, even if the last thing they did was click */get board(){return!Kit.pad.on&&(on||kind!='touch'&&kind!='pen'&&desk())},desk,nameOf,has:k=>held.has(k),wait(f){wait=f},get waiting(){return!!wait},
  /* called every frame: while keys are in use, something in an open menu is always lit */
  frame(){if(!on&&!Pads.live)return;const r=root();if(!r)return;const B=settle(r);if(!foc&&(sheetOf(r)||r.id=='home')&&B.length&&!wait)mark(first(B))}}})();
/* keys a player can move. kept once for the whole app, not in a save */
function Binds(game,defs){
 let own=(store.get('keys',{})||{})[game]||{};const put=()=>{const a=store.get('keys',{})||{};a[game]=own;store.set('keys',a)},of=id=>own[id]||defs.find(d=>d[0]==id)[2];
 return{defs,of,job:k=>defs.find(d=>of(d[0]).includes(k))?.[0],held:id=>of(id).some(k=>Keys.has(k)),name:id=>of(id).map(Keys.nameOf).join(' or ')||'None',one:id=>of(id)[0]?Keys.nameOf(of(id)[0]):'None',
  set(id,k){for(const[d]of defs)if(d!=id&&of(d).includes(k))own[d]=of(d).filter(q=>q!=k);own[id]=[k];put()},reset(){own={};put()}}}
/* what every key does, for the list on the home page */
const KEYHELP=[['Everywhere',[['Arrows','Move around menus'],['Enter','Choose'],['Esc or P','Pause, or go back'],['M','Sound on or off'],['F','Full screen']]],
 ['Stacker, same keys as Apotris',[['Left, Right','Move'],['Up','Rotate right'],['Z','Rotate left'],['A','Rotate all the way round'],['Down','Fall fast'],['Space','Slam'],['C','Hold'],['S','Zone']]],
 ['High Pass',[['W, Shift','Gas'],['A, D','Steer'],['S','Brake'],['Space','Slide, or gear up when you shift gears yourself'],['E, Q','Gear up, gear down'],['Tab','2D and 3D'],['C','Camera'],['R','Back on the road']]],
 ['Emberwood',[['W, A, S, D','Walk'],['Mouse','Look around'],['Left click','Hit, or hold to dig'],['Right click','Use, place, block with a shield'],['Space, Shift','Jump, run'],['Q, C','Dodge, sneak'],['1 to 6','What\u2019s in your hand. The wheel works too'],['E, T, Tab','Bag, make things, map'],['J','What to do next'],['G, V, O','Other hand, camera, ocarina']]],
 ['Block Blast',[['Mouse','Drag a piece on. Click it to turn it'],['Right click','Turn the piece in your hand. The wheel works too'],['1, 2, 3','Pick up a piece'],['Arrows','Move it'],['R','Turn it'],['Space','Put it down'],['U, N','Undo, new pieces']]],
 ['Night Diner',[['Mouse','Click and drag, like fingers'],['1 to 0','Trays, in order'],['Space','Flip or plate whatever is ready'],['Q, W, E, R','Board and machines, left to right'],['Enter','Serve, or sit down to talk']]],
 ['Lantern Bay',[['Space','Hold to cast, tap to hook, hold to reel'],['Arrows','Lead the lure, or lean against the fish'],['Shift','Lead it faster'],['R','Reel in'],['T, L, H','Waters, lures, harbor']]],
 ['Forge',[['Space','Bellows, hammer, dip, grind and pour. Hold for a heavy hit'],['Left, Right','Pick a spot, or slide'],['1 to 6','Ores'],['Enter','Next step']]],
 ['Cozy Garden',[['Mouse','Hold and brush, like a finger. Shake the trees'],['1 to 9','Seeds'],['G, O, B, S','Garden, orchard, bees, shop']]]];
/* Controllers, in every game. High Pass and Emberwood drive themselves. Everything else goes through here:
   buttons become the keys each game already knows, and where you'd use a finger there's a hand to steer instead. */
const Pads=(()=>{
 const P=()=>Kit.pad,ARW={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'};
 /* b: what each button does. a string is a key, a function runs once. arrows: the stick and pad are arrow keys. hand: when the stick moves the hand */
 const next=()=>{const r=Keys.root(),b=r.querySelector('.acts .go')||r.querySelector('.acts button');if(b)b.click()};
 const G={
  blast:{brief:[['Stick','Move'],['A','Place'],['X','Turn'],['LB, RB','Choose a piece']],b:{0:'Space',1:'Backspace',2:'KeyR',3:'KeyN',4:()=>Blast.cycle(-1),5:()=>Blast.cycle(1),6:'KeyU',7:'KeyR'},say:[['Stick','Move the piece'],['A','Put it down, or pick one up'],['X','Turn it'],['LB, RB','Choose a piece'],['B','Put it back'],['Y','New pieces'],['LT','Undo']]},
  stack:{jobs:1,brief:[['Up','Slam'],['A, B','Rotate'],['Y','Hold'],['LT','Zone']],b:{0:'T',1:'Z',2:'2',3:'H',4:'H',5:'H',6:'zone',7:'zone',12:'D'},say:[['Left, Right','Move'],['Down','Fall fast'],['Up','Slam'],['A','Rotate right'],['B','Rotate left'],['X','Rotate all the way round'],['Y, LB, RB','Hold'],['LT, RT','Zone']]},
  forge:{start:()=>['.tickets .on','','','','','.picks .want,.picks .on','','','.ores button'][Forge.st]||'',brief:[['A','Use it'],['Stick','Choose, slide'],['X','Next step'],['B','Back']],hand:()=>Forge.st==10,b:{0:'Space',1:()=>Forge.back(),2:next,3:next},say:[['A','Bellows, hammer, dip, grind, pour, slice. Hold for a heavy hit'],['Stick','Pick a spot, slide, or choose'],['X','Next step'],['B','Back a step'],['Right stick, RT','A hand, for drawing your own blades']]},
  bay:{ready:()=>Bay.mode=='sea',brief:[['A','Cast, hook, reel'],['Stick','Steer'],['B','Reel in'],['X','Lures'],['Y','Waters']],hand:()=>Bay.mode=='town'&&!Bay.tk,b:{0:'Space',1:'KeyR',2:'KeyL',3:'KeyT',4:'KeyH',5:'Shift',7:'Shift'},spots:()=>Bay.spotsFor(),say:[['A','Hold to cast, tap to hook, hold to reel'],['Stick','Lead the lure, or lean against the fish'],['RB','Lead it faster'],['B','Reel in'],['X, Y, LB','Lures, waters, harbor'],['In the village','The stick moves the hand, A talks']]},
  diner:{start:()=>'.hub .go',ready:()=>Diner.mode=='cook',brief:[['A','Tap, or hold and drag'],['X','Flip or plate'],['Y','Serve']],hand:()=>Diner.mode=='cook'&&!Diner.cz,b:{0:'Space',2:'Space',3:'Enter'},spots:()=>Diner.spotsFor(),say:[['Stick','Move the hand. It holds on to things'],['Pad','Jump to the next thing'],['A','Tap, or hold and drag'],['X','Flip or plate whatever is ready'],['Y','Serve, or sit down to talk']]},
  farm:{brief:[['A','Hold and brush'],['X','Pick nearby'],['LB, RB','Seeds'],['LT, RT','Places']],hand:()=>!Garden.book,b:{1:()=>Garden.key('Escape',true),3:()=>Garden.key('KeyS',true),4:()=>Garden.seed(-1),5:()=>Garden.seed(1),6:()=>Garden.turnPage(-1),7:()=>Garden.turnPage(1),2:()=>Garden.sweep()},spots:()=>Garden.spotsFor(),say:[['Stick','Move the hand'],['A','Hold and brush over soil to plant, over crops to pick'],['X','Pick everything ripe near the hand, or shake the tree'],['LB, RB','Choose a seed'],['LT, RT','Garden, orchard, bees'],['Y','Shop']]}};
 const held=new Map,arr={},rep={};let vt=0,el=null,h={x:0,y:0,on:0,t:0,dn:null},was='',leg=null,legT=0,sheet=null,last=0,snapT=0,mw=0;
 /* a button still held from a menu, or from the game before, waits to be let go */
 const quiet=()=>{for(let b=0;b<8;b++)rep['b'+b]=val(b)>.45?1:0;for(const d in ARW)rep['h'+d]=arr[d]=0};
 const val=i=>{const g=P().g,b=g&&g.buttons[i];return b?Math.max(b.value||0,b.pressed?1:0):0},ax=i=>{const v=(P().g?.axes[i])||0;return Math.abs(v)<.16?0:Math.sign(v)*(Math.abs(v)-.16)/.84};
 const turned=()=>{const r=Keys.root();return!!r&&r.classList.contains('turned')},toC=(x,y)=>turned()?[innerWidth-y,x]:[x,y],toP=(x,y)=>turned()?[y,innerWidth-x]:[x,y],W=()=>turned()?innerHeight:innerWidth,H=()=>turned()?innerWidth:innerHeight;
 const send=(k,d,a)=>Keys.send(G[was]?.jobs?(Stack.keys.of(k)[0]||''):k,d,a);
 const drop=()=>{for(const[b,k]of[...held]){held.delete(b);send(k,false)}for(const d in arr)if(arr[d]){arr[d]=0;Keys.send(ARW[d],false)}};
 /* ---- the hand ---- */
 function mk(){el=document.createElement('div');el.id='hand';el.innerHTML='<i></i><svg viewBox="0 0 40 46" width="40" height="46"><path d="M13 3.500c2.400 0 3.700 1.700 3.700 4v10.200l1.300.2c.7-1.500 4.600-1.500 5.300.6 1.500-1.200 4.900-.8 5.300 1.400 2.400-.9 5.400.5 5.400 3.400v8.200c0 7-4.300 11.500-11 11.500-6.500 0-9.300-2.600-12.200-7.900L5.200 25.500c-1.100-2.400 1.800-4.800 4-2.800V7.500c0-2.400 1.400-4 3.800-4z" fill="#fffaf0" stroke="#1d1726" stroke-width="2.600" stroke-linejoin="round"/></svg>';document.body.appendChild(el);leg=document.createElement('div');leg.id='legend';document.body.appendChild(leg)}
 const ev=(t,q,b)=>{const[x,y]=toC(h.x,h.y);q.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:77,pointerType:'pen',isPrimary:true,button:t=='pointermove'?-1:0,buttons:b}))};
 const under=()=>{const[x,y]=toC(h.x,h.y);return document.elementFromPoint(x,y)};
 function press(){const q=under();if(!q)return;const b=q.closest('button');h.dn={q,b};if(!b)ev('pointerdown',q,1);else b.classList.add('pd')}
 function lift(){const d=h.dn;h.dn=null;if(!d)return;if(d.b){d.b.classList.remove('pd');const q=under();if(q&&q.closest('button')===d.b)d.b.click()}else ev('pointerup',d.q,0)}
 /* everything on screen worth pointing at */
 function spots(){const r=Keys.root(),o=(G[was]?.spots?.()||[]).map(p=>[p[0],p[1]]);if(r)for(const b of(r.querySelector('.col')||r).querySelectorAll('button')){if(!b.offsetWidth||b.disabled||b.closest('.sheet,.book'))continue;const q=b.getBoundingClientRect(),[x,y]=toP(q.left+q.width/2,q.top+q.height/2);if(x>0&&y>0&&x<W()&&y<H())o.push([x,y])}return o}
 function jump(d){const S=spots(),v={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[d];let b=null,m=1e9;for(const p of S){const dx=p[0]-h.x,dy=p[1]-h.y,a=dx*v[0]+dy*v[1],c=Math.abs(dx*v[1])+Math.abs(dy*v[0]);if(a<12)continue;const s=a+c*2.1;if(s<m){m=s;b=p}}if(b){h.x=b[0];h.y=b[1];h.on=1;h.t=0;play('tick',1,.35)}}
 function hand(dt,mine,now){const p=P();let x=ax(2),y=ax(3);if(mine){const a=ax(0),b=ax(1);if(Math.hypot(a,b)>Math.hypot(x,y)){x=a;y=b}}const m=Math.min(1,Math.hypot(x,y));
  if(!h.on&&(mine||m>.2)){h.on=1;h.t=0;if(!h.x||h.was!=was){h.was=was;h.x=W()/2;h.y=H()/2}}if(!h.on)return;
  if(m>.05){/* small pushes are slow and steady. all the way over, it gets going. and it eases off when it's passing something you might want */h.run=m>.85?Math.min(1,(h.run||0)+dt*4.5):0;let near=1;if(!h.dn&&(h.nt=(h.nt||0)-dt)<=0){h.nt=.05;h.nr=spots().some(q=>Math.hypot(q[0]-h.x,q[1]-h.y)<30)}if(h.nr&&!h.dn)near=.72;const v=(120+520*m*m+520*h.run)*Math.min(1.35,Math.max(.8,W()/800))*(h.dn&&!h.dn.b?.72:1)*near;h.x+=x/Math.max(m,1e-3)*m*v*dt;h.y+=y/Math.max(m,1e-3)*m*v*dt;h.t=0;snapT=.10}else{h.t+=dt;/* let go near something and it settles on it */if(snapT>0&&!h.dn){snapT-=dt;if(snapT<=0){let b=null,d=44;for(const q of spots()){const e=Math.hypot(q[0]-h.x,q[1]-h.y);if(e<d){d=e;b=q}}h.go=b}}}
  if(h.go){if(m>.05||h.dn)h.go=null;else{const k=1-Math.exp(-dt*16);h.x+=(h.go[0]-h.x)*k;h.y+=(h.go[1]-h.y)*k;if(Math.hypot(h.go[0]-h.x,h.go[1]-h.y)<.6)h.go=null}}h.x=Math.max(4,Math.min(W()-16,h.x));h.y=Math.max(4,Math.min(H()-12,h.y));
  if(h.dn&&!h.dn.b&&(Math.abs(h.x-h.lx)>.4||Math.abs(h.y-h.ly)>.4))ev('pointermove',h.dn.q,1);h.lx=h.x;h.ly=h.y;if(!mine&&h.t>3.5&&!h.dn)h.on=0}
 function show(){if(!el)mk();const v=h.on&&live();el.style.display=v?'block':'none';if(v){const[x,y]=toC(h.x,h.y);el.style.transform=`translate(${x}px,${y}px) rotate(${turned()?90:0}deg) scale(${h.dn?.86:1})`;el.classList.toggle('dn',!!h.dn)}
  const L=legT>0&&live()&&!sheet;leg.classList.toggle('on',!!L)}
 const live=()=>{const g=App.cur;return!!g&&!g.solid&&P().on};
 const word=k=>{if(!el)mk();leg.className='t-'+k+(turned()?' tn':'');leg.innerHTML=G[k].brief.map(([a,b])=>`<span><b>${a}</b>${b}</span>`).join('');legT=5.5};
 const SAY={'Drag down to squeeze the bellows, then let it fill again':'Press A to squeeze the bellows, then let it fill again','Pull the bellows down':'A squeezes the bellows','Good heat. Take it to the anvil':'Good heat. X takes it to the anvil',"It's getting cold. Back to the fire":"It's getting cold. X takes it back to the fire",'Tap what sticks out. Hold for a heavy hit':'Tap A on what sticks out. Hold it for a heavy hit','Drag it down into the tank and hold it there':'Hold A to dip it in the tank','Hold the edge on the stone and slide side to side':'Hold A, and slide it side to side with the stick','Hold and slide along the molds to pour':'Hold A to pour, and slide along the molds with the stick','Swipe through them':'Press A to slice them','Hold, pull back, and let go to cast':'Hold A, and let go to cast','Pull back anywhere, then let go':'Hold A to pull back, then let go','It bit! Tap!':'It bit! Press A!','Hold to bring it home':'Hold A to bring it home','Hold to reel':'Hold A to reel','Hold and drag to steer. Let go and it sinks':'Steer with the stick. Let go and it sinks'};
 return{say:t=>P().on?SAY[t]||(/^Slide (left|right), against it/.test(t)?t.replace('Slide','Lean'):t):t,get on(){return P().on},get live(){return live()},how:k=>G[k].say.map(([a,b])=>`<li><b>${a}</b> ${b}.</li>`).join(''),
  help:()=>[['Everywhere',[['Stick or pad','Move around menus'],['A','Choose'],['B','Go back'],['Start','Pause']]],['High Pass',[['RT, LT','Gas, brake'],['Stick','Steer'],['A','Slide'],['X, Y','2D and 3D, camera']]],['Emberwood',[['Sticks','Walk, look'],['RT, LT','Hit or dig, use or place'],['A, B','Jump, dodge'],['Y','Bag'],['Select, Up','What to do, map'],['LB, RB','What\u2019s in your hand']]],...[['blast','Block Blast'],['stack','Stacker'],['forge','Forge'],['diner','Night Diner'],['bay','Lantern Bay'],['farm','Cozy Garden']].map(([k,n])=>[n,G[k].say])].map(([n,l])=>`<h3>${n}</h3><dl>${l.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`).join(''),
  get hand(){return h},spots,
  frame(){const g=App.cur,now=performance.now(),dt=Math.min(.05,(now-last)/1000||0);last=now;vt+=Math.min(34,dt*1000);if(!g||g.solid){if(was){drop();h.on=0;h.dn=null;was='';show()}return}
   const p=P();Kit.poll(now,{});if(p.found||p.lost){const f=p.found;p.found=p.lost=false;if(f)p.on=true;else drop();dispatchEvent(new Event('resize'))}
   const k=playing;if(k!=was){drop();was=k;quiet();h.on=0;h.dn=null;h.x=0;legT=0;h.told=0;Keys.unmark();mw=0}if(!p.on||!p.seen){if(held.size||h.dn){drop();h.dn=null}h.on=0;show();return}
   if(!h.told&&(!G[k].ready||G[k].ready())){h.told=1;if(!Keys.sheetOf(Keys.root()))word(k);else h.told=2}
   const D=G[k],r=Keys.root(),s=Keys.sheetOf(r),H1=p.hit;if(!!s!=sheet){sheet=!!s;drop();quiet();if(h.dn)lift();if(s)Keys.unmark();else if(h.told==2){h.told=1;word(k)}}
   if(legT>0)legT-=dt;
   if(s){h.on=0;if(p.nav)Keys.nav(ARW[p.nav]);const l=s.querySelector('.list')||s.firstElementChild;if(p.scroll&&l)l.scrollTop+=p.scroll*14;p.hit={};if(H1.b0||H1.b2){Keys.send('Enter',true);Keys.send('Enter',false)}else if(H1.b1||H1.b9)Keys.back();show();return}
   if(H1.b9){p.hit={};drop();if(k=='farm')App.home();else Keys.back();show();return}
   const mine=!!D.hand&&D.hand(),say=!mine&&r.querySelectorAll('.talk button');if(mine){Keys.unmark();mw=1}else if(mw){mw=0;h.on=0;if(h.dn)lift()}if(say){const f=Keys.foc;if(say.length&&(!f||!f.closest('.talk')))Keys.mark(say[0]);else if(!say.length&&f&&r.querySelector('.talk')?.firstChild)Keys.unmark()}if(!mine&&D.start&&!Keys.foc){const q=D.start(),e=q&&[...r.querySelectorAll(q)].find(e=>e.offsetWidth);if(e)Keys.mark(e)}const dp={up:val(12)>.5,down:val(13)>.5,left:val(14)>.5,right:val(15)>.5};if(p.g.buttons.length<16){const a=p.g.axes[6]||0,b=p.g.axes[7]||0;dp.left=a<-.5;dp.right=a>.5;dp.up=b<-.5;dp.down=b>.5}
   if(mine)for(const d in arr)if(arr[d]){arr[d]=0;Keys.send(ARW[d],false)}
   hand(dt,mine,now);const x=ax(0),y=ax(1);
   for(const d in ARW){const st=mine?0:{up:-y,down:y,left:-x,right:x}[d];let on=dp[d]||st>.5;/* leaning the stick sideways and a bit up must not slam the piece */if(D.jobs&&on&&!dp[d]&&(d=='up'?-y<Math.abs(x)*1.4||-y<.7:d=='down'&&y<Math.abs(x)*1.1))on=false;if(mine){if(on&&!rep['h'+d]){rep['h'+d]=vt+210;jump(d)}else if(on&&vt>rep['h'+d]){rep['h'+d]=vt+90;jump(d)}else if(!on)rep['h'+d]=0;continue}
    if(D.jobs){/* the falling game listens for the held key itself */if(d=='up'){if(on&&!arr.up){arr.up=1;send('D',true);send('D',false)}else if(!on)arr.up=0;continue}const j={left:'L',right:'R',down:'S'}[d];if(on&&!arr[d]){arr[d]=1;send(j,true)}else if(!on&&arr[d]){arr[d]=0;send(j,false)}continue}
    if(on&&!arr[d]){arr[d]=1;rep[d]=vt+180;Keys.send(ARW[d],true)}else if(on&&vt>rep[d]){rep[d]=vt+58;Keys.send(ARW[d],true,true)}else if(!on&&arr[d]){arr[d]=0;Keys.send(ARW[d],false)}}
   for(let b=0;b<8;b++){const v=val(b)>.45,q=D.b[b],k2='b'+b;const tap=mine&&b==0||b==7&&h.on&&!D.b[7];if(tap){if(v&&!rep[k2]){rep[k2]=1;h.t=0;press()}else if(!v&&rep[k2]){rep[k2]=0;lift()}continue}if(v&&!rep[k2]){rep[k2]=1;if(typeof q=='function'){try{q()}catch(e){}}else if(q&&!(mine&&b==0)){held.set(b,q);send(q,true)}}else if(!v&&rep[k2]){rep[k2]=0;if(held.has(b)){const q2=held.get(b);held.delete(b);if(![...held.values()].includes(q2))send(q2,false)}}}
   show()}}})();
App.start();
