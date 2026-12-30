/* Cozy Garden: things you do not own yet are pencil sketches, and they get painted in when you buy them. */
const Garden=(()=>{
const{INK,PAPER,TAU,CROPS,TREES,ITEM,UPS,TOWN,SKILLS,PALS,SLOTS,ICONS,rng,mix,fade,curve,oval,kit,canvas,produce,fruit,plant,soil,treeArt,fountain,teahouse,lighthouse,cottage,tree,pal,bee,pic,icon,crop}=Art;
let F,on=false,place='garden',root,cv2,x2,bgs={},D=1,W=0,H=0,scene=0,cell=60,rowH=60,tu=1,spots=[],trunks=[],bend=[],sway=[],sprites={},blooms=[],fly=[],drops=[],words=[],leaves=[],trails=[],bees=[],ground=[];
let fingers=new Map(),streak=0,shownCoins=null,shownHoney=null,lastT=0,beeT=0,bump=0,tipT=0,panel2=null,pick='first',born={};
const fresh=()=>({v:2,coins:12,honey:0,nectar:0,xp:0,seed:0,done:0,plots:Array(30).fill(null),trees:Array(6).fill(null),fell:[],ups:{land:0,brush:0,grow:0,price:0,sap:0},town:{},skills:{},orders:[]});
const has=k=>!!F.skills[k],beeCount=()=>['first','two','three','four'].filter(has).length;
const lvl=()=>1+Math.floor(Math.sqrt(F.xp/40)),lvlPart=()=>{const n=lvl()-1,a=n*n*40,b=(n+1)*(n+1)*40;return(F.xp-a)/(b-a)};
const unlocked=()=>9+F.ups.land,slots=()=>has('bumper')?9:6;
const growMs=c=>CROPS[c].secs*1000*.88**F.ups.grow,fruitMs=n=>TREES[n].secs*1000*.88**F.ups.sap;
const value=id=>Math.round(ITEM(id).sells*(1+.15*F.ups.price)*(F.town.light?2:1));
const ripe=p=>p&&Date.now()-p.t>=growMs(p.c);
const ripeFruit=(n,k)=>F.trees[n]&&Date.now()-F.trees[n][k]>=fruitMs(n);
const ripeOn=n=>F.trees[n]?SLOTS.map((_,k)=>k).filter(k=>k<slots()&&ripeFruit(n,k)):[];
const fmt=n=>n<1e6?Math.floor(n).toLocaleString():(n/1e6).toFixed(2)+'M';
const any=a=>a[Math.random()*a.length|0];
const wants=id=>F.orders.some(o=>o.items.some(i=>i.id==id&&i.have<i.need));
/* a shopping list: several different things the village store ran out of */
function order(){
 const pool=[...CROPS.keys()].filter(i=>CROPS[i].lv<=lvl()).concat(F.trees.map((t,i)=>t?20+i:-1).filter(i=>i>0)),L=lvl(),most=Math.min(pool.length,L<2?2:L<4?3:L<6?4:5),n=most<3?most:most-(Math.random()<.4?1:0);
 const who=any(Object.keys(PALS).filter(n=>!F.orders.some(o=>o&&o.who==n))),items=[];
 while(items.length<n){const id=pool.splice(Math.random()*pool.length|0,1)[0],s=ITEM(id).sells;items.push({id,need:s<20?3+(Math.random()*5|0):s<150?2+(Math.random()*4|0):s<700?1+(Math.random()*3|0):1+(Math.random()*2|0),have:0})}
 return{who,why:Math.random()*2|0,items:items.sort((a,b)=>ITEM(a.id).sells-ITEM(b.id).sells)}}
const reward=o=>({coins:Math.round(o.items.reduce((a,i)=>a+value(i.id)*i.need,0)*.8*(1+.2*(o.items.length-1))*(F.town.cafe?2:1)),honey:1+(o.items.length>>1)});
function load(){
 F=fresh();let old=false;try{const d=store.get('farm',null);if(d&&d.plots){old=!d.v;F={...F,...d,v:2,ups:{...F.ups,...d.ups},town:d.town||{},skills:d.skills||{}}}}catch(e){}
 if(old){['first','two','three','four'].slice(0,F.ups.bee||0).forEach(k=>F.skills[k]=1);delete F.ups.bee;F.honey=4}
 F.orders=F.orders.filter(o=>o&&o.items&&o.items.every(i=>ITEM(i.id)));while(F.orders.length<2)F.orders.push(order());
 ground=(F.fell||[]).map(n=>rest({n}));return old}
const save=()=>{F.fell=ground.map(g=>g.n);store.set('farm',F)};

/* ---------- page ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
#farm{position:fixed;inset:0;display:none;background:#f4f4ef;color:#33293f;font:17px/1.2 'Patrick Hand','Comic Sans MS',cursive;overflow:hidden}
#farm canvas{position:absolute;inset:0}#farm>canvas{touch-action:none}
#farm button{font:inherit;color:inherit;border:0;background:none;padding:0;touch-action:manipulation;cursor:pointer}
#farm button:focus-visible{outline:3px solid #2f8288;outline-offset:2px;border-radius:12px}
#farm img{display:block;pointer-events:none}
#farm .col{position:absolute;inset:0;max-width:540px;margin:auto;pointer-events:none}#farm .col button,#farm .book,#farm .tray{pointer-events:auto}
#farm .top{position:absolute;left:4px;right:6px;top:4px;height:46px;display:flex;align-items:center}
#farm .top button{width:40px;height:44px;flex:none;display:flex;align-items:center;justify-content:center}#farm .top button img{width:31px}
#farm .purse{display:flex;align-items:center;gap:3px;font:26px/1 'Caveat Brush','Patrick Hand',cursive;letter-spacing:.03em;margin-left:1px}#farm .purse img{width:28px;transition:transform .25s}#farm .purse.up img{transform:scale(1.25) rotate(-12deg)}#farm .pot{margin-left:9px;flex:1}
#farm .rank{width:60px;margin-right:2px;font-size:16px;text-align:center;flex:none}#farm .rank i{display:block;height:6px;margin-top:2px;border:1.4px solid #33293f;border-radius:5px 7px 4px 8px;background:#f4f4ef;overflow:hidden}#farm .rank u{display:block;height:100%;background:#7fb03c;transition:width .4s}
#farm .notes{position:absolute;left:8px;right:8px;display:flex;gap:8px}
#farm button.note{flex:1;min-width:0;height:66px;display:flex;align-items:center;padding:0 6px 0 1px;background:#fffefa;border:1.6px solid #33293f;border-radius:14px 5px 12px 6px/6px 13px 5px 14px;box-shadow:2px 3px 0 #33293f2e;transform:rotate(-.7deg);text-align:left}#farm .note+.note{transform:rotate(.8deg)}
#farm .note>img{width:46px;flex:none;margin-top:-4px}#farm .note>div{flex:1;min-width:0}#farm .note b{display:block;font-weight:400;font-size:15px;line-height:1.05;white-space:nowrap}
#farm .note span{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}#farm .note i{font-style:normal;font-size:14px;line-height:1;text-align:center;height:37px}#farm .note i img{width:100%;max-width:25px;margin:0 auto -1px}#farm .note i.ok{color:#4c7f22}
#farm .tip{position:absolute;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);text-align:center;font-size:17px;line-height:1.1;margin:0;padding:4px 12px 5px;background:#fffefa;border:1.5px solid #33293f;border-radius:12px 6px 13px 5px/6px 12px 5px 13px}#farm .tip:empty{display:none}
#farm .tray{position:absolute;left:4px;right:4px;bottom:58px;height:80px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;touch-action:pan-x;overscroll-behavior:contain}#farm .tray::-webkit-scrollbar{display:none}
#farm .wells{display:flex;height:80px;padding:3px 6px 4px;background:center/100% 100%}
#farm .tray button{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:space-between;color:#fff;font-size:16px;position:relative;touch-action:pan-x}
#farm .tray button>img{width:42px;margin-top:4px;transition:transform .2s}#farm .tray button.sel>img{transform:translateY(-3px) scale(1.14)}#farm .tray button>img.need{position:absolute;right:3px;top:-1px;width:23px;margin:0;transform:none}
#farm .tray span{display:flex;align-items:center;gap:2px;height:19px;white-space:nowrap;padding:0 6px}#farm .tray span img{width:15px}#farm .tray .sel span{background:#f4f4ef;color:#33293f;border-radius:9px 5px 10px 6px}
#farm .nav{position:absolute;left:4px;right:4px;bottom:4px;height:50px;display:flex;gap:5px}
#farm .nav button{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;font-size:17px;background:#fffefa;border:1.7px solid #33293f;border-radius:13px 6px 12px 7px/7px 13px 6px 12px;position:relative}#farm .nav button img{width:31px;margin-left:-3px}#farm .nav .here{background:#ffd457}
#farm .nav .dot::after{content:'';position:absolute;right:-1px;top:-4px;width:13px;height:12px;background:#d9402d;border:1.5px solid #33293f;border-radius:52% 48% 55% 45%}
#farm .book{position:absolute;left:8px;right:8px;bottom:60px;max-height:min(74%,600px);display:none;flex-direction:column;background:#fbfbf7;border:2px solid #33293f;border-radius:20px 9px 16px 8px/9px 18px 8px 20px;box-shadow:4px 5px 0 #33293f38;z-index:2}#farm .book.open{display:flex}
#farm .book h2{font:28px/1 'Caveat Brush','Patrick Hand',cursive;margin:0;padding:9px 4px 5px 16px;display:flex;align-items:center;justify-content:space-between}#farm .book h2 button{width:44px;height:40px;display:flex;align-items:center;justify-content:center}#farm .book h2 img{width:26px}
#farm .list{overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:0 12px 10px}#farm .list h3{font:21px/1 'Caveat Brush','Patrick Hand',cursive;margin:12px 0 5px 4px;color:#28607a}#farm .list h3:first-child{margin-top:2px}
#farm .row{width:100%;min-height:62px;display:flex;align-items:center;gap:9px;text-align:left;border-top:1.4px dashed #33293f45!important;touch-action:pan-y!important}#farm .row>img{width:54px;flex:none}#farm .row div{flex:1;min-width:0;font-size:19px;line-height:1.1}#farm .row small{display:block;font-size:15px;color:#625a70;margin-top:1px}#farm .row.thin{min-height:48px}#farm .row.thin>img{width:42px}
#farm em{font-style:normal;display:flex;align-items:center;gap:3px;font-size:18px;padding:4px 9px;border:1.6px solid #33293f;border-radius:12px 6px 10px 7px;background:#ffd457;white-space:nowrap}#farm em img{width:18px}#farm .no em{background:none;border-color:#33293f55;color:#625a70}#farm .done em{background:#cfe3a0}#farm em.plain{border:0;background:none;padding:0}
#farm .say{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:19px;line-height:1.15}#farm .say img{width:78px;margin:-4px 0 0 -6px}
#farm .foot{display:flex;align-items:center;gap:8px;border-top:1.4px dashed #33293f45;padding-top:9px}#farm .foot span{display:flex;align-items:center;gap:4px;font:23px/1 'Caveat Brush','Patrick Hand',cursive;letter-spacing:.07em}#farm .foot span img{width:25px}#farm .foot button{margin-left:auto;padding:0 12px;height:44px;border:1.6px solid #33293f;border-radius:12px 6px 10px 7px;background:#fffefa}
#farm .skill{position:absolute;left:8px;right:8px;bottom:60px;min-height:112px;background:#fffefa;border:1.8px solid #33293f;border-radius:16px 7px 14px 8px/8px 15px 7px 16px;box-shadow:3px 4px 0 #33293f2e;padding:8px 10px 8px 14px;display:flex;align-items:center;gap:10px;pointer-events:auto}#farm .skill div{flex:1;min-width:0;line-height:1.12}#farm .skill b{display:block;font:24px/1 'Caveat Brush','Patrick Hand',cursive;margin-bottom:3px}#farm .skill small{display:block;font-size:15px;color:#625a70;margin-top:4px}#farm .skill>button{min-width:84px;min-height:48px;display:flex;justify-content:center}#farm .skill em{font-size:20px;padding:9px 12px}#farm .skill em img{width:22px}
#farm .buds{position:absolute;inset:0}#farm .buds button{position:absolute;width:56px;height:56px;margin:-28px;display:flex;align-items:center;justify-content:center;background:#f4f4ef;border:1.6px dashed #8d899b;border-radius:52% 48% 55% 45%/48% 55% 45% 52%}#farm .buds img{width:43px}
#farm .buds .can{border:2.2px solid #33293f;background:#fffefa}#farm .buds .own{border:2.2px solid #33293f;background:#ffd457}#farm .buds .sel{box-shadow:0 0 0 4px #28607a}#farm .buds .new{animation:bud .7s cubic-bezier(.3,1.7,.5,1)}@keyframes bud{from{transform:scale(.4)}}
#farm .buds .can::after{content:attr(data-c);position:absolute;right:-7px;bottom:-5px;min-width:22px;height:21px;padding:0 4px;font-size:15px;line-height:19px;text-align:center;background:#f0a41c;border:1.5px solid #33293f;border-radius:9px 6px 10px 7px}
#farm.garden .skill,#farm.garden .buds,#farm.orchard .skill,#farm.orchard .buds,#farm.orchard .tray,#farm.bees .notes,#farm.bees .tray,#farm.bees .tip{display:none}#farm.garden .tip{bottom:142px}#farm.orchard .tip{bottom:62px}
@media(max-width:370px){#farm .purse{font-size:22px}#farm .top button{width:36px}#farm .nav button{font-size:15px}#farm .nav button img{width:27px}}
</style>`);
const q=s=>root.querySelector(s);
function build(){
 if(root)return;root=document.createElement('div');root.id='farm';document.body.appendChild(root);
 root.innerHTML=`<canvas role="img" aria-label="Your painted garden and orchard. Swipe to plant and pick, shake trees to drop fruit."></canvas><div class="col">
 <div class="top"><button data-a="menu" aria-label="Back to game menu">${icon('menu')}</button><div class="purse coins">${icon('coin')}<span></span></div><div class="purse pot">${icon('honey')}<span></span></div><div class="rank"><span></span><i><u></u></i></div><button data-a="motion"></button><button data-a="sound"></button></div>
 <div class="notes"></div><div class="buds"></div><p class="tip" aria-live="polite"></p><div class="tray"><div class="wells"></div></div><div class="skill"></div>
 <section class="book"><h2><span></span><button data-a="shut" aria-label="Close">${icon('close')}</button></h2><div class="list"></div></section>
 <nav class="nav">${[['garden','land','Garden'],['orchard','orchard','Orchard'],['bees','bee','Bees'],['shop','book','Shop']].map(([id,i,t])=>`<button data-go="${id}">${icon(i)}${t}</button>`).join('')}</nav></div>`;
 cv2=q('canvas');x2=cv2.getContext('2d');
 const does={menu:()=>App.home(),shut:()=>openBook(null),sound:()=>{setMuted(!muted);knobs()},motion:()=>{setCalm(!calm);knobs();tip(calm?'Movement is off':'Movement is on')}};
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.a)return does[d.a]();if(d.b)return buy(d.b);if(d.k)return choose(d.k);if(d.learn)return learn(d.learn);if(d.o)return openBook(panel2=='o'+d.o?null:'o'+d.o);
  if(d.swap){F.orders[d.swap]=order();play('rot');save();return paint()}
  if(d.go)return d.go=='shop'?openBook(panel2=='shop'?null:'shop'):go(d.go);
  if(d.s!=null){const i=+d.s,c=CROPS[i];if(c.lv<=lvl()){F.seed=i;play('rot');tip(`${c.name}: ripe in ${Math.max(1,Math.round(growMs(i)/1000))} seconds, sells for ${fmt(value(i))}`);paint()}else{play('bad');tip(`${c.name} unlocks at level ${c.lv}`)}}});
 const at=e=>{if(turned)return[e.clientY,innerWidth-e.clientX];const r=cv2.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 cv2.onpointerdown=e=>{e.stopPropagation();if(panel2){openBook(null);return}
  const p=at(e),f={p,p0:p,far:0,brushed:new Set(),trail:{pts:[],col:'#4fb2d0'}};fingers.set(e.pointerId,f);streak=0;try{cv2.setPointerCapture(e.pointerId)}catch(_){}
  f.town=place!='bees'&&sites().find(s=>!F.town[s.id]&&Math.hypot(p[0]-s.x,p[1]-(s.y-s.h/2))<34);
  if(place=='garden'){const i=spots.findIndex(s=>Math.hypot(p[0]-s.x,(p[1]-s.y)*1.1)<cell*.48);f.locked=i>=unlocked();f.trail.col=CROPS[F.seed].col}
  if(place=='orchard'){const n=treeAt(p);if(n>=0){if(F.trees[n]){f.tree=n;f.turn=p[0];f.dir=0;sway[n].hold=f}else f.sketch=n}}
  if(f.tree==null){trails.push(f.trail);stroke(f,p,p)}};
 cv2.onpointermove=e=>{e.stopPropagation();const f=fingers.get(e.pointerId);if(!f)return;const p=at(e);f.far+=Math.hypot(p[0]-f.p[0],p[1]-f.p[1]);if(f.tree!=null)shakeBy(f,p);else stroke(f,f.p,p);f.p=p};
 cv2.onpointerup=cv2.onpointercancel=e=>{e.stopPropagation();const f=fingers.get(e.pointerId);if(!f)return;fingers.delete(e.pointerId);f.trail.end=1;
  if(f.tree!=null){sway[f.tree].hold=null;if(f.far<8&&e.type=='pointerup')jolt(f.tree,1,f.p[0]<trunks[f.tree].x?1:-1)}
  else if(e.type=='pointerup'&&f.far<8){if(f.sketch!=null)openBook('shop','.trees');else if(f.town)openBook('shop','.village');else if(f.locked)openBook('shop')}
  save()};
 addEventListener('resize',()=>on&&layout());
 for(const ev of['pagehide','visibilitychange'])addEventListener(ev,()=>on&&save(),true)}
function key(k,down,again){if(!down||again)return false;const m=/^Digit([1-9])$/.exec(k),go={KeyG:'garden',KeyO:'orchard',KeyB:'bees',KeyS:'shop'}[k];
 if(go){q(`[data-go=${go}]`).click();return true}if(m&&place=='garden'&&!panel2){root.querySelectorAll('.wells [data-s]')[m[1]-1]?.click();return true}if((k=='Escape'||k=='Backspace')&&panel2){openBook(null);return true}return false}
function openBook(v,at){panel2=v;q('.book').classList.toggle('open',!!v);play('pick');paint();q('.list').scrollTop=0;const el=at&&q('.list '+at);if(el)q('.list').scrollTop=el.offsetTop-q('.list').offsetTop}
function knobs(){q('[data-a=sound]').innerHTML=icon(muted?'mute':'sound');q('[data-a=sound]').setAttribute('aria-label',muted?'Turn sound on':'Turn sound off');q('[data-a=motion]').innerHTML=icon(calm?'still':'motion');q('[data-a=motion]').setAttribute('aria-label',calm?'Turn movement on':'Turn movement off')}
function tip(t,hold=4){if(Pads.on)t=t==HINT.garden?'Hold A and brush over soil to plant. Do the same over ripe crops to pick them.':t==HINT.orchard?'Press A on a tree to drop ripe fruit, then brush over it.':t;q('.tip').textContent=t;tipT=hold}
const HINT={garden:'Swipe over soil to plant. Swipe ripe crops to pick them.',orchard:'Tap or shake a tree to drop ripe fruit, then swipe it up.'};
function go(p){
 if(panel2)openBook(null);if(p==place)return;place=p;dress();blooms=[];fly=[];drops=[];words=[];leaves=[];trails=[];fingers.clear();bees.forEach(b=>b.job=null);ground.forEach(g=>rest(g));sway.forEach(s=>s.hold=null);
 play('pick');tipT=0;q('.tip').textContent='';if(p=='orchard')F.trees.some(Boolean)?F.seenShake||tip(HINT.orchard,8):tip('Tap a sketched tree to plant it',8);if(p=='garden'&&F.xp<30)tip(HINT.garden,30);
 if(p=='bees'){const can=Object.keys(SKILLS).find(k=>state(k)=='can');if(can)pick=can}
 if(!calm)cv2.animate?.([{opacity:.25},{opacity:1}],{duration:260,easing:'ease-out'});paint()}

/* ---------- sideways, and with a controller ---------- */
let lie=false,turned=false,cols=5;const dress=()=>{root.className=place+(lie?' lie'+(H<376?' tiny':''):'')+(turned?' turned':'')};
function seed(d){if(place!='garden')return;const b=[...root.querySelectorAll('.wells [data-s]:not(.no)')],i=b.findIndex(x=>+x.dataset.s==F.seed),n=b[(i+d+b.length)%b.length];if(!n)return;const s=n.dataset.s;n.click();root.querySelector(`.wells [data-s="${s}"]`)?.scrollIntoView({block:'nearest',inline:'center'})}
const PLACES=['garden','orchard','bees'];function turnPage(d){go(PLACES[(PLACES.indexOf(place)+d+3)%3]);const h=Pads.hand;if(h.x>W-10||!h.on){h.x=trunks[1].x;h.y=place=='orchard'?trunks[1].y-95*tu:H*.6}}
function spotsFor(){if(place=='garden')return[...spots.slice(0,unlocked()+1).map(s=>[s.x,s.y]),...sites().filter(s=>!F.town[s.id]).map(s=>[s.x,s.y-s.h/2])];if(place=='orchard')return[...trunks.map(t=>[t.x,t.y-95*tu]),...ground.filter(g=>!g.air).map(g=>{const p=where(g);return[p.x,p.y]})];return[]}
/* one press looks after everything close to the hand */
function sweep(){const h=Pads.hand,p=h.on?[h.x,h.y]:[mid(),H*.6],f={p,p0:p,far:9,brushed:new Set(),trail:{pts:[],col:place=='garden'?CROPS[F.seed].col:'#4fb2d0',end:1}},near=(q,r)=>Math.hypot(q[0]-p[0],q[1]-p[1])<r;streak=0;
 if(place=='garden')for(const s of spots.slice(0,unlocked()))if(near([s.x,s.y],cell*1.75))stroke(f,[s.x,s.y],[s.x,s.y]);
 if(place=='orchard'){let n=treeAt(p);if(n<0)n=trunks.map((t,i)=>[Math.hypot(t.x-p[0],t.y-60*tu-p[1]),i]).sort((a,b)=>a[0]-b[0])[0][1];if(F.trees[n])jolt(n,1,Math.random()<.5?1:-1);for(const g of ground.filter(g=>!g.air)){const q=where(g);if(near([q.x,q.y],110*tu))stroke(f,[q.x,q.y],[q.x,q.y])}}save()}

/* ---------- scenery ---------- */
const mid=()=>W/2,fw=()=>Math.min(W,540);
const sites=()=>{const s=scene/190,x=u=>mid()+(u-.5)*fw();return[{id:'cafe',x:x(.2),y:scene-52*s,k:.86*s,h:46*s,d:teahouse},{id:'well',x:x(.52),y:scene-19*s,k:.8*s,h:34*s,d:fountain},{id:'light',x:x(.86),y:scene-52*s,k:.84*s,h:78*s,d:lighthouse}]};
const homes=()=>{const s=scene/190,x=u=>mid()+(u-.5)*fw();return[{lv:3,x:x(.4),y:scene-47*s,k:.8*s,roof:'#4d7fae'},{lv:5,x:x(.68),y:scene-40*s,k:.85*s,roof:'#8a6fb5'},{lv:7,x:x(.06),y:scene-26*s,k:.95*s,roof:'#e0952a'},{lv:10,x:x(.35),y:scene-21*s,k:.95*s,roof:'#c8485e'}]};
function hill(b,pts,bottom,col){const top=curve(pts,false,10),c=b.c;c.save();c.fillStyle=mix(col,PAPER,.35);c.beginPath();top.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineTo(W+30,bottom);c.lineTo(-30,bottom);c.closePath();c.fill();c.clip();
 for(let i=0;i<5;i++){c.fillStyle=fade(i%2?mix(col,'#f3d35a',.25):mix(col,'#2f5f78',.18),.17);c.beginPath();const u=b.r()*6,o=i*9+b.r()*10;top.forEach((p,k)=>{const y=p[1]+o+Math.sin(k*.33+u)*6;k?c.lineTo(p[0],y):c.moveTo(p[0],y)});c.lineTo(W+30,bottom+40);c.lineTo(-30,bottom+40);c.closePath();c.fill()}
 c.restore();b.line(top,.9)}
function sheet(seed){const g=canvas(W*D,H*D),c=g.getContext('2d');c.scale(D,D);c.fillStyle=PAPER;c.fillRect(0,0,W,H);return[g,c,kit(c,seed)]}
let speck;function grain(c,g){if(!speck){speck=canvas(140,140);const x=speck.getContext('2d'),d=x.createImageData(140,140),r=rng(5);for(let i=0;i<d.data.length;i+=4){const v=r();d.data[i]=d.data[i+1]=d.data[i+2]=v>.5?255:60;d.data[i+3]=v>.5?v*12:(1-v)*12}x.putImageData(d,0,0)}c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=c.createPattern(speck,'repeat');c.fillRect(0,0,g.width,g.height);c.restore()}
function sky(b,h,sx,sy,sr){const c=b.c,k=c.createLinearGradient(0,0,0,h);k.addColorStop(0,'#74bbd6');k.addColorStop(.45,'#bfdfe0');k.addColorStop(.8,'#fbd3a6');k.addColorStop(1,'#f7b08e');c.fillStyle=k;c.fillRect(0,0,W,h);
 for(let i=0;i<9;i++)b.wash(curve(oval(b.r()*W,b.r()*h*.65,60+b.r()*90,8+b.r()*16,9),true),i%2?'#ffffff':'#4f9fc4',i%2?.35:.16,4,7);
 for(const[r,a]of[[2.3,.2],[1.6,.3],[1,1]]){c.fillStyle=`rgba(255,232,150,${a})`;c.beginPath();c.arc(sx,sy,r*sr,0,TAU);c.fill()}}
function village(b,c){
 const s=scene/190,w=W,m=u=>mid()+(u-.5)*fw(),L=-30,R=w+30;sky(b,scene*.8,mid()+fw()*.1,scene-88*s,20*s);
 hill(b,[[L,scene-86*s],[m(.12),scene-104*s],[m(.3),scene-82*s],[m(.5),scene-90*s],[m(.72),scene-76*s],[R,scene-94*s]],scene,'#8f9fd0');
 c.fillStyle='#4aa3b8';c.fillRect(0,scene-68*s,w,40*s);for(let i=0;i<14;i++){const x=b.r()*w,y=scene-(62-b.r()*18)*s;b.dab([[x,y],[x+16+b.r()*20,y-.6]],'#d9f1f0',1.5,.7)}
 hill(b,[[L,scene-66*s],[m(.06),scene-62*s],[m(.2),scene-56*s],[m(.36),scene-51*s],[m(.52),scene-34*s],[m(.62),scene-38*s],[m(.72),scene-44*s],[m(.86),scene-57*s],[m(1),scene-52*s],[R,scene-58*s]],scene+20,'#7fae48');
 for(const[u,y,z,col]of[[.02,54,26,'#4f8a5a'],[.3,49,20,'#6a9a3e'],[.75,40,18,'#4f8a5a'],[.97,48,23,'#6a9a3e'],[.48,34,15,'#4f8a5a']]){c.save();c.translate(m(u),scene-y*s);tree(kit(c,u*99|0),z*s,col);c.restore()}
 hill(b,[[L,scene-24*s],[m(.15),scene-31*s],[m(.35),scene-23*s],[m(.55),scene-27*s],[m(.8),scene-22*s],[R,scene-29*s]],scene+26,'#a9c94c');
 b.dab([[m(.2),scene-50*s],[m(.27),scene-38*s],[m(.38),scene-30*s],[m(.52),scene-14*s],[m(.5),scene+8]],'#f3dfae',9*s,.85);
 /* loose bottom edge, so the painted hill runs out into bare paper */
 const edge=[];for(let i=0;i<=16;i++)edge.push([-20+(w+40)*i/16,scene+8+b.j(7)]);c.fillStyle=PAPER;c.beginPath();curve(edge,false).forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineTo(w+20,H);c.lineTo(-20,H);c.fill();b.dab(edge,'#7f9f3c',1.6,.5);
 for(const h of homes())stamp(c,h,b=>cottage(b,h.roof),lvl()<h.lv);
 for(const t of sites())stamp(c,t,t.d,!F.town[t.id])}
const PAGES={
 garden(){const[g,c,b]=sheet(11);village(b,c);const n=unlocked();for(let i=n;i<30;i++)patch(c,i,true);for(let i=0;i<n;i++)patch(c,i,false);grain(c,g);return g},
 orchard(){const[g,c,b]=sheet(11);village(b,c);trunks.forEach((t,n)=>{lawn(c,n);if(!F.trees[n]){c.save();c.translate(t.x,t.y);c.scale(tu,tu);treeArt(kit(c,60+n,true),n);c.restore()}});grain(c,g);return g},
 bees(){const[g,c,b]=sheet(23),low=H-(lie?26:176);sky(b,low,mid()+fw()*.3,H*.2,24);
  hill(b,[[-30,low-74],[mid()-fw()*.3,low-104],[mid(),low-78],[mid()+fw()*.35,low-98],[W+30,low-70]],H,'#8f9fd0');hill(b,[[-30,low-22],[mid()-fw()*.25,low-46],[mid()+fw()*.1,low-52],[mid()+fw()*.4,low-30],[W+30,low-38]],H,'#a9c94c');
  for(let i=0;i<26;i++){const x=b.r()*W,y=low-14+b.r()*30;b.dab([[x,y],[x+b.j(2),y-8]],'#5f8f35',1.4,.8);if(i%2)b.dot(x,y-9,2.4,any(['#d62f58','#ffffff','#f7c52c','#8a83dc']))}
  const r=bud('first');b.soft([[r.x-30,low+12],[r.x-15,low-16],[r.x-11,r.y],[r.x+11,r.y],[r.x+16,low-14],[r.x+34,low+12],[r.x+4,low+6]],'#96694c',1.7,{shade:.3,light:.1});b.pen([[r.x-4,low-4],[r.x-5,r.y+22]],.9);b.pen([[r.x+5,low-10],[r.x+4,r.y+30]],.9);
  const keys=Object.keys(SKILLS).filter(k=>SKILLS[k].p);
  for(const pass of[0,1])for(const k of keys){if(has(k)!=!!pass)continue;const a=bud(SKILLS[k].p),z=bud(k),dx=z.x-a.x,dy=z.y-a.y,p=[[a.x,a.y],[a.x+dx*.45,a.y+dy*.3],[a.x+dx*.85,a.y+dy*.62],[z.x,z.y]],n=kit(c,k.length*31+z.x|0,!pass);
   if(!pass){n.pen(p.map(p=>[p[0]-3,p[1]]),1);n.pen(p.map(p=>[p[0]+3,p[1]]),1);continue}
   n.stem(p,SKILLS[k].p=='first'?11:8,'#96694c');const q2=curve(p,false,7);for(let i=3;i<q2.length;i+=2){const[x,y]=q2[i],s=i%4==1?1:-1;n.leaf(x,y,17+n.r()*8,10,Math.atan2(dy,dx)+s*(.8+n.r()*.6),i%3?'#7fb03c':'#5f9440',1)}
   for(let i=0;i<7;i++){const t=i*TAU/7+n.r();n.leaf(z.x+Math.cos(t)*22,z.y+Math.sin(t)*22,20,12,t,i%2?'#8dbb45':'#5f9440',1)}}
  grain(c,g);return g}};
const page=()=>bgs[place]||(bgs[place]=PAGES[place]());
const bud=k=>{const top=lie?84:88,low=H-(lie?70:232),s=SKILLS[k];return{x:mid()+(s.x-.5)*Math.min(fw()-14,500),y:top+(low-top)*s.y+(1-s.y)*0}};
function stamp(c,s,draw,pencil){c.save();c.translate(s.x,s.y);c.scale(s.k,s.k);draw(kit(c,Math.round(s.x)+3,pencil));c.restore()}
function turf(b,rx,ry,i){b.wash(curve(oval(0,2,rx,ry,10).map(p=>[p[0]+b.j(4),p[1]+b.j(3)]),true),i%3?'#9cc548':'#7fb552',.72,6,3);for(let k=0;k<4;k++){const a=b.r()*TAU,x=Math.cos(a)*rx*.84,y=Math.sin(a)*ry*.81;b.dab([[x-2,y],[x-3,y-6]],'#5f8f35',1.2,.8);b.dab([[x,y],[x+2,y-7]],'#5f8f35',1.2,.8);if(k==0)b.dot(x+6,y,1.8,['#f7c52c','#ffffff','#e88fa8'][i%3])}}
function patch(c,i,pencil){const s=spots[i];c.save();c.translate(s.x,s.y);const b=kit(c,40+i*7,pencil),rx=cell*.41,ry=Math.min(rowH*.36,rx*.8);if(!pencil)turf(b,rx*1.42,ry*1.5,i);soil(b,rx,ry);c.restore()}
function lawn(c,n){const t=trunks[n];c.save();c.translate(t.x,t.y+3*tu);const b=kit(c,80+n);if(F.trees[n]){turf(b,60*tu,25*tu,n);turf(b,48*tu,17*tu,n+1);b.dab([[-34*tu,6],[0,9*tu],[36*tu,5]],'#4f6f3a',11*tu,.22)}c.restore()}
function layout(){
 turned=padTurn();const w=turned?innerHeight:innerWidth,h=turned?innerWidth:innerHeight;if(!w||!h)return;W=w;H=h;lie=W>H*1.15&&H<560;root.style.width=turned?w+'px':'';root.style.height=turned?h+'px':'';dress();if(lie){W-=Math.round(Math.max(286,Math.min(360,w*.36)));root.style.setProperty('--W',W+'px')}D=Math.min(Smooth.cap('farm'),devicePixelRatio||1);
 cv2.width=W*D;cv2.height=H*D;cv2.style.width=W+'px';cv2.style.height=H+'px';
 scene=lie?Math.round(H*.31):Math.round(Math.max(158,Math.min(250,H*.25)));q('.notes').style.top=lie?'':scene-14+'px';cols=lie?8:5;
 const top=scene+(lie?4:72),bottom=H-(lie?8:140),span=(lie?W:fw())-16;rowH=(bottom-top)/Math.ceil(30/cols);cell=Math.min(span/(cols+.5),92,Math.max(40,rowH*1.35));
 spots=Array.from({length:30},(_,i)=>{const y=i/cols|0,x=i%cols+(lie&&y==3?1:0);return{x:mid()+(x-(cols-.5)/2+(y%2?.5:0))*cell+Math.sin(i*7.3)*cell*.035,y:top+rowH*(y+.6)+Math.cos(i*5.1)*rowH*.05}});
 const oh=(lie?H-scene-4:H-66-scene-56)/2,cw=Math.min((fw()-8)/3,oh*.95);tu=Math.min(cw/128,oh/178);
 trunks=Array.from({length:6},(_,n)=>({x:mid()+(n%3-1)*cw+(n>2?1:-1)*cw*.02,y:scene+(lie?2:56)+oh*((n/3|0)+1)-20*tu+(n%3==1?6:0)}));
 if(bend.length!=30)bend=spots.map(()=>({a:0,v:0,st:-1,pop:0}));if(sway.length!=6)sway=trunks.map(()=>({a:0,v:0,hold:null,next:0}));
 sprites={};blooms=[];bgs={};q('.wells')._n=0;q('.buds')._h='';paint()}
function sprite(key,w,h,ox,oy,draw,seed=1,u=cell/62){if(sprites[key])return sprites[key];const c=canvas(w*u*D,h*u*D),x=c.getContext('2d');x.scale(u*D,u*D);x.translate(ox,oy);draw(kit(x,seed));return sprites[key]={c,w:w*u,h:h*u,ox:ox*u,oy:oy*u}}
const put=(s,x,y,k=1,a=0,skew=0)=>{x2.save();x2.translate(x,y);if(a)x2.rotate(a);if(skew)x2.transform(1,0,skew,1,0,0);if(k!=1)x2.scale(k,k);x2.drawImage(s.c,-s.ox,-s.oy,s.w,s.h);x2.restore()};
const itemSprite=id=>sprite('i'+id,44,44,22,22,b=>produce(b,id),1,1);

/* ---------- play ---------- */
function stroke(f,a,b){
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]);f.trail.pts.push({x:b[0],y:b[1],life:1});
 const seg=(x,y)=>{const t=len?Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/(len*len))):0;return[t,Math.hypot(a[0]+(b[0]-a[0])*t-x,a[1]+(b[1]-a[1])*t-y)]};
 if(place=='garden'){const reach=[.5,1.02,1.5][F.ups.brush]*cell,hit=[];
  spots.forEach((s,i)=>{const[t,d]=seg(s.x,s.y);if(d<cell*.7&&len&&!calm)bend[i].v+=Math.max(-3,Math.min(3,(b[0]-a[0])*.12));if(d<reach)hit.push([t,i])});
  hit.sort((m,n)=>m[0]-n[0]).forEach(h=>touch(h[1],f))}
 if(place=='orchard')for(const g of[...ground]){if(g.air&&g.age<.22)continue;const p=where(g);if(seg(p.x,p.y)[1]<27+F.ups.brush*7){streak++;take(g,g.air);buzz(6)}}}
function touch(i,f){
 if(i>=unlocked()||f.brushed.has(i))return;const p=F.plots[i];
 if(!p){const c=F.seed;if(F.coins<CROPS[c].cost){f.brushed.add(i);if(streak==0&&f.brushed.size==1){tip(`You need ${CROPS[c].cost} coins for each ${CROPS[c].name.toLowerCase()}`);play('bad')}return}F.coins-=CROPS[c].cost;F.plots[i]={c,t:Date.now()};play('move',1+Math.min(streak,12)*.25)}
 else if(ripe(p))harvest(i);else return;
 f.brushed.add(i);streak++;buzz(6);bend[i].pop=1;paint()}
/* everything picked goes through here: coins, level, honey and shopping lists. at is null when it happens off the page */
function gain(id,at,mult=1,tag=''){
 const was=lvl(),v=Math.round(value(id)*mult);F.coins+=v;F.xp+=Math.max(1,Math.round(ITEM(id).sells/8));F.nectar++;
 let to=-1;for(let k=0;k<F.orders.length&&to<0;k++){const it=F.orders[k].items.find(i=>i.id==id&&i.have<i.need);if(it){it.have++;to=k}}
 if(at){words.push({t:(tag?tag+' ':'')+'+'+fmt(v),x:Math.max(46,Math.min(W-46,at.x)),y:at.y-cell*.35,life:1.1,gold:!!tag});
  if(!calm){const r=(to<0?q('.coins img'):root.querySelectorAll('.note')[to]).getBoundingClientRect();fly.push({id,x:at.x,y:at.y,tx:r.left+Math.min(24,r.width/2),ty:r.top+r.height/2,t:0,to});
   for(let k=0;k<7;k++){const a=Math.random()*TAU,d=cell*(.25+Math.random()*.45);drops.push({x:at.x,y:at.y+4,dx:Math.cos(a)*d,dy:Math.sin(a)*d*.8,r:1.5+Math.random()*3.6,c:tag?'#f3b61f':ITEM(id).col,t:0})}}}
 while(F.nectar>=20){F.nectar-=20;F.honey++}
 const o=F.orders[to];if(o&&o.items.every(i=>i.have>=i.need)){const r=reward(o);F.coins+=r.coins;F.honey+=r.honey;F.xp+=o.items.reduce((a,i)=>a+i.need*2,0);F.done++;tip(`${o.who} has everything! +${fmt(r.coins)} coins and ${r.honey} honey`,6);F.orders[to]=null;F.orders[to]=order();if(panel2=='o'+to)openBook(null);play('combo');buzz(30)}
 if(lvl()>was){const c=CROPS.find(c=>c.lv==lvl()),h=homes().find(h=>h.lv==lvl());tip(c?`Level ${lvl()}! You can grow ${c.many} now`:h?`Level ${lvl()}! A new cottage joined the village`:`Level ${lvl()}!`,6);play('clear');if(h)bloom(h,b=>cottage(b,h.roof))}}
function harvest(i,byBee){
 const p=F.plots[i],s=spots[i],gold=Math.random()<.05*(F.town.well?2:1)*(has('gold')?2:1),seen=place=='garden';F.plots[i]=null;
 if(seen){play('place',1+Math.min(streak,12)*.25,byBee?.35:.8);if(gold)play('start',1.5)}
 gain(p.c,seen?{x:s.x,y:s.y-cell*.3}:null,(gold?5:1)*(byBee?has('bloom')?1.5:1:1+Math.min(streak,20)*.02),gold?'Golden':'')}

/* ---------- orchard ---------- */
const treeAt=p=>{let hit=-1;trunks.forEach((t,n)=>{const x=(p[0]-t.x)/tu,y=(p[1]-t.y)/tu;if(Math.hypot(x/62,(y+102)/60)<1||Math.abs(x)<17&&y>-60&&y<2)hit=n});return hit};
const where=g=>{const t=trunks[g.n];return{x:t.x+g.x*tu,y:t.y+(g.y-g.z)*tu}};
function rest(g){g.air=false;g.age=9;g.z=0;g.x??=(Math.random()-.5)*96;g.y??=6+Math.random()*17;if(!g.y||g.y<2)g.y=8+Math.random()*14;g.a??=Math.random()*2-1;return g}
function letGo(n,k){
 F.trees[n][k]=Date.now();const[x,y]=SLOTS[k],land=5+Math.random()*19;
 const g={n,x,y:land,z:land-y,vx:(Math.random()-.5)*46,vz:20+Math.random()*30,a:0,va:(Math.random()-.5)*5,air:true,age:0,hops:0};ground.push(place=='orchard'&&!calm?g:rest(g))}
function jolt(n,count,dir=1){
 const s=sway[n];if(!calm)s.v+=dir*2.6;play('move',.6+Math.random()*.8,.7);buzz(8);
 if(!calm)for(let i=0;i<3;i++){const t=trunks[n];leaves.push({x:t.x+(Math.random()-.5)*90*tu,y:t.y-(80+Math.random()*50)*tu,a:Math.random()*6,t:0,n,p:Math.random()*6})}
 const ready=ripeOn(n);if(!ready.length){if(performance.now()>s.next){s.next=performance.now()+4000;tip(`No ripe ${TREES[n].many} yet. They need ${Math.round(fruitMs(n)/1000)} seconds`)}return}
 if(ground.length>60)return tip('The grass is full. Pick up some fruit first');
 for(let i=0;i<count&&ready.length;i++)letGo(n,ready.splice(Math.random()*ready.length|0,1)[0]);play('rot',.8);s.next=performance.now()+3000;
 if(!F.seenShake){F.seenShake=1;tip('Swipe fruit off the grass, or catch it in the air for extra',8)}}
function shakeBy(f,p){const s=sway[f.tree],dx=p[0]-f.p[0];if(!dx)return;const d=Math.sign(dx);if(d!=f.dir){const run=Math.abs(f.p[0]-f.turn);if(f.dir&&run>13)jolt(f.tree,run>48?2:1,d);f.dir=d;f.turn=f.p[0]}}
function take(g,caught,byBee){ground.splice(ground.indexOf(g),1);const seen=place=='orchard',p=where(g);if(seen)play('place',1+Math.min(streak,12)*.25,byBee?.35:.8);
 gain(20+g.n,seen?p:null,(caught?1.5:1)*(byBee?has('bloom')?1.5:1:1+Math.min(streak,20)*.02),caught?'Catch!':'');paint()}

/* ---------- buying ---------- */
function bloom(s,draw){for(const k in bgs)if(k!=place)delete bgs[k];if(place=='bees')return;const w=100*s.k,c=canvas(w*D,110*s.k*D),x=c.getContext('2d');x.scale(s.k*D,s.k*D);x.translate(50,98);draw(kit(x,Math.round(s.x)+3));blooms.push({c,x:s.x-w/2,y:s.y-98*s.k,w,h:110*s.k,t:0,end:g=>stamp(g,s,draw)})}
const price=id=>id in UPS?F.ups[id]<UPS[id][2]?UPS[id][1](F.ups[id]):null:id in TOWN?F.town[id]?null:TOWN[id][1]:F.trees[id[4]]?null:TREES[id[4]].cost;
function buy(id){
 const cost=price(id);if(cost==null)return;if(F.coins<cost){play('bad');return}F.coins-=cost;play('start');buzz(30);
 if(id in UPS){F.ups[id]++;if(id=='land'){const i=unlocked()-1;if(place!='garden')delete bgs.garden;else{const s=spots[i],w=cell*1.6,c=canvas(w*D,w*D),x=c.getContext('2d');x.scale(D,D);x.translate(w/2-s.x,w/2-s.y);patch(x,i,false);blooms.push({c,x:s.x-w/2,y:s.y-w/2,w,h:w,t:0,end:g=>patch(g,i,false)})}}}
 else if(id in TOWN){F.town[id]=1;if(place=='bees')go('garden');const s=sites().find(s=>s.id==id);bloom(s,s.d);openBook(null);tip(`${TOWN[id][0]} painted! ${TOWN[id][2]}`,6)}
 else{const n=+id[4],now=Date.now();F.trees[n]=SLOTS.map((_,k)=>now-fruitMs(n)*(.55-.07*k));born[n]=performance.now();delete bgs.orchard;if(place!='orchard')go('orchard');else openBook(null);tip(`${TREES[n].name} tree planted! Shake it when the fruit has color`,7)}
 save();paint()}
const state=k=>has(k)?'own':!SKILLS[k].p||has(SKILLS[k].p)?'can':'not';
function choose(k){pick=k;play('move');paint()}
function learn(k){if(state(k)!='can')return;if(F.honey<SKILLS[k].cost){play('bad');return}F.honey-=SKILLS[k].cost;F.skills[k]=1;born[k]=1;play('clear',1.3);buzz(30);delete bgs.bees;save();paint();delete born[k];if(!calm){const p=bud(k);for(let i=0;i<14;i++){const a=i*TAU/14;drops.push({x:p.x,y:p.y,dx:Math.cos(a)*(40+Math.random()*22),dy:Math.sin(a)*(40+Math.random()*22),r:2+Math.random()*4,c:any(['#f3b61f','#d62f58','#7fb03c','#8a83dc']),t:0})}}}

/* ---------- bees ---------- */
const stillGood=j=>j.k=='plot'?ripe(F.plots[j.i]):j.k=='drop'?ripeFruit(j.n,j.i):ground.includes(j.g);
const busy=(k,i,n)=>bees.some(b=>b.job&&b.job.k==k&&(k=='pick'?b.job.g==i:b.job.i==i&&b.job.n==n));
function nextJob(only){
 const jobs=[];F.plots.forEach((p,i)=>{if(i<unlocked()&&ripe(p)&&!busy('plot',i))jobs.push({k:'plot',i,id:p.c,at:'garden'})});
 if(!only){if(has('shake')&&ground.length<24)F.trees.forEach((t,n)=>ripeOn(n).forEach(i=>{if(!busy('drop',i,n))jobs.push({k:'drop',n,i,id:20+n,at:'orchard'})}));
  if(has('basket'))ground.forEach(g=>{if(!g.air&&!busy('pick',g))jobs.push({k:'pick',g,id:20+g.n,at:'orchard'})})}
 if(!jobs.length)return null;const urgent=has('reader')?jobs.filter(j=>wants(j.id)):[];if(urgent.length)return any(urgent);
 const kinds=[...new Set(jobs.map(j=>j.at))],w=any(kinds);return any(jobs.filter(j=>j.at==w))}
function doJob(j){
 if(!stillGood(j))return;const keep=streak;streak=0;
 if(j.k=='plot'){let c=F.plots[j.i].c;harvest(j.i,true);F.nectar++;
  if(has('planner')){const need=[...new Set(F.orders.flatMap(o=>o.items.filter(i=>i.id<20&&i.have<i.need&&F.plots.filter(p=>p&&p.c==i.id).length<i.need-i.have).map(i=>i.id)))].filter(i=>F.coins>=CROPS[i].cost);if(need.length)c=any(need)}
  if(F.coins>=CROPS[c].cost){F.coins-=CROPS[c].cost;F.plots[j.i]={c,t:Date.now()-(has('pollen')?growMs(c)*.25:0)}}}
 if(j.k=='drop'){letGo(j.n,j.i);if(place=='orchard'&&!calm)sway[j.n].v+=.8}
 if(j.k=='pick')take(j.g,false,true);
 streak=keep;save();paint()}
function work(){const n=beeCount();if(!n)return;beeT+=.25;if(beeT<(has('quick')?2.67:4)/n)return;const b=bees.find(b=>!b.job),j=nextJob();if(!j)return;
 if(j.at==place){if(!b)return;b.job=j;b.more=has('tour')&&j.k=='plot'?2:0}else{doJob(j);if(has('tour')&&j.k=='plot')for(let i=0;i<2;i++){const m=nextJob(true);if(m)doJob(m)}}beeT=0}
function helpers(c,T,dt){
 while(bees.length<beeCount())bees.push({x:mid(),y:scene+80,job:null,o:Math.random()*9});
 bees.forEach((b,n)=>{let tx,ty;if(b.job&&!stillGood(b.job))b.job=null;
  if(b.job){const j=b.job;if(j.k=='plot'){tx=spots[j.i].x;ty=spots[j.i].y-cell*.4}else if(j.k=='drop'){tx=trunks[j.n].x+SLOTS[j.i][0]*tu;ty=trunks[j.n].y+(SLOTS[j.i][1]-12)*tu}else{const p=where(j.g);tx=p.x;ty=p.y-14}}
  else{const lo=place=='bees'?90:scene+90,hi=place=='bees'?H-250:H-(place=='garden'?180:110);tx=mid()+Math.sin(T*.35+b.o+n*2)*fw()*.38;ty=(lo+hi)/2+Math.cos(T*.28+b.o*2)*(hi-lo)*.42}
  const k=Math.min(1,dt*(b.job?5:.9)),ox=b.x;b.x+=(tx-b.x)*k;b.y+=(ty-b.y)*k;b.f=Math.abs(b.x-ox)>.15?(b.x>ox?-1:1):b.f||1;
  if(b.job&&Math.hypot(tx-b.x,ty-b.y)<8){const j=b.job;b.job=null;doJob(j);if(b.more-->0){const m=nextJob(true);if(m)b.job=m}}
  c.save();c.translate(b.x,b.y+(calm?0:Math.sin(T*2.6+b.o)*3));c.scale(b.f,1);const s=sprite('bee',36,32,18,20,bee,1,1.05);c.drawImage(s.c,-s.ox,-s.oy,s.w,s.h);c.restore()})}

/* ---------- drawing each frame ---------- */
const STEP=[.1,.34,.68,1];
function frame(){
 const now=performance.now(),dt=Math.min(.05,(now-lastT)/1000||0),T=calm?0:now/1000,c=x2;lastT=now;if(!W)return;
 c.setTransform(D,0,0,D,0,0);c.drawImage(page(),0,0,W,H);
 blooms=blooms.filter(o=>{o.t+=dt/1.4;c.globalAlpha=Math.min(1,o.t);c.drawImage(o.c,o.x,o.y,o.w,o.h);c.globalAlpha=1;if(o.t<1)return true;const g=page().getContext('2d');g.setTransform(D,0,0,D,0,0);o.end(g);return false});
 if(!calm&&place!='bees')ambience(c,T,scene/190);
 for(const t of trails){const w=t.col=='#4fb2d0'?34:[24,40,58][F.ups.brush]*cell/62;c.lineCap='round';c.strokeStyle=t.col;for(let i=1;i<t.pts.length;i++){const a=t.pts[i-1],b=t.pts[i];c.globalAlpha=.2*b.life;c.lineWidth=w*(.4+.6*b.life);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}t.pts.forEach(p=>p.life-=dt*2.4);t.pts=t.pts.filter(p=>p.life>0)}c.globalAlpha=1;trails=trails.filter(t=>t.pts.length||!t.end);
 if(place=='garden')drawGarden(c,T,dt);if(place=='orchard')drawOrchard(c,T,dt,now);helpers(c,T,dt);
 drops=drops.filter(d=>{d.t+=dt;const e=Math.min(1,d.t*4),f=1-(1-e)*(1-e);c.globalAlpha=Math.max(0,Math.min(.8,1.5-d.t*1.1));c.fillStyle=d.c;c.beginPath();c.ellipse(d.x+d.dx*f,d.y+d.dy*f,d.r,d.r*.85,0,0,TAU);c.fill();return d.t<1.4});c.globalAlpha=1;
 fly=fly.filter(f=>{f.t+=dt*1.7;const e=Math.min(1,f.t),v=e*e*(3-2*e);put(itemSprite(f.id),f.x+(f.tx-f.x)*v,f.y+(f.ty-f.y)*v-Math.sin(e*Math.PI)*46,1-.45*v,e*2.2);if(e<1)return true;if(f.to<0)bump=.25;return false});
 c.textAlign='center';c.lineJoin='round';words=words.filter(w=>{w.life-=dt;const e=1.1-w.life;c.globalAlpha=Math.max(0,Math.min(1,w.life*2.4));c.font=`${w.gold?27:23}px "Caveat Brush","Patrick Hand",cursive`;const y=w.y-(calm?0:e*24);c.lineWidth=5;c.strokeStyle='#fffefa';c.strokeText(w.t,w.x,y);c.fillStyle=w.gold?'#a8620a':INK;c.fillText(w.t,w.x,y);return w.life>0});c.globalAlpha=1;
 if(shownCoins!=F.coins){const d=F.coins-(shownCoins??F.coins);shownCoins=Math.abs(d)<1||shownCoins==null?F.coins:shownCoins+Math.sign(d)*Math.max(1,Math.ceil(Math.abs(d)*Math.min(1,dt*9)));if((d>0&&shownCoins>F.coins)||(d<0&&shownCoins<F.coins))shownCoins=F.coins;const el=q('.coins span');el.textContent=fmt(shownCoins);el.style.fontSize=shownCoins>=1e5&&shownCoins<1e6?'20px':shownCoins>=1e4?'23px':''}
 if(shownHoney!=F.honey){shownHoney=F.honey;q('.pot span').textContent=F.honey}
 bump=Math.max(0,bump-dt);q('.coins').classList.toggle('up',bump>0&&!calm);if(tipT>0&&(tipT-=dt)<=0)q('.tip').textContent=''}
function drawGarden(c,T,dt){
 const u=cell/62,t0=Date.now();
 spots.forEach((s,i)=>{const p=F.plots[i],m=bend[i];m.v+=(-m.a*60-m.v*7)*dt;m.a+=m.v*dt;m.pop=Math.max(0,m.pop-dt*3.2);if(!p){m.st=-1;return}
  const k=Math.min(1,(t0-p.t)/growMs(p.c));let st=STEP.findIndex(v=>k<v);if(st<0)st=4;if(st!=m.st){if(m.st>=0)m.pop=1;m.st=st}
  const lo=st?STEP[st-1]:0,hi=STEP[st]||1,part=st==4?1:(k-lo)/(hi-lo),full=st==4;
  if(full)put(sprite('glow',80,80,40,40,b=>{const g=b.c.createRadialGradient(0,0,4,0,0,38);g.addColorStop(0,'rgba(255,226,110,.85)');g.addColorStop(1,'rgba(255,226,110,0)');b.c.fillStyle=g;b.c.fillRect(-40,-40,80,80)}),s.x,s.y+rowH*.05-14*u);
  else{c.strokeStyle=fade(INK,.6);c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.ellipse(s.x,s.y+2,cell*.45,Math.min(rowH*.36,cell*.33)*1.1,0,-Math.PI/2,-Math.PI/2+TAU*Math.max(.01,k));c.stroke()}
  put(sprite(`p${p.c}${st}${i%2}`,84,90,42,78,b=>plant(b,p.c,st),i%2+p.c*9+st*3+1),s.x,s.y+rowH*.05+4*u,Math.min(1,rowH/54)*(.86+.14*part)*(1+(calm?0:.16*Math.sin(m.pop*Math.PI))),0,-(m.a*.25+(calm?0:Math.sin(T*1.15+s.x*.02+i)*(full?.055:.035))))})}
function drawOrchard(c,T,dt,now){
 const t0=Date.now(),blossom=(n)=>sprite('bl'+n,14,14,7,7,b=>{for(let i=0;i<5;i++)b.ball(Math.cos(i*1.26)*3,Math.sin(i*1.26)*3,2.4,2.4,n==5?'#fff0a8':n==1?'#ffffff':'#fbd9e2',.7,{shade:.08});b.dot(0,0,1.4,'#efb71f')},n+1,tu);
 trunks.forEach((t,n)=>{if(!F.trees[n])return;const s=sway[n],h=s.hold;
  if(h){const want=Math.max(-.26,Math.min(.26,-(h.p[0]-h.p0[0])/170));s.v+=((want-s.a)*220-s.v*16)*dt;s.a+=s.v*dt}else{s.v+=(-s.a*75-s.v*4.2)*dt;s.a+=s.v*dt}s.a=Math.max(-.34,Math.min(.34,s.a));
  const lean=s.a+(calm?0:Math.sin(T*.8+n*1.7)*.014),show=born[n]?Math.min(1,(now-born[n])/1400):1;c.save();c.globalAlpha=show;c.translate(t.x,t.y);c.transform(1,0,lean,1,0,0);
  const a=sprite('tree'+n,144,180,72,168,b=>treeArt(b,n),60+n,tu);c.drawImage(a.c,-a.ox,-a.oy,a.w,a.h);
  for(let k=0;k<slots();k++){const e=Math.min(1,(t0-F.trees[n][k])/fruitMs(n)),[x,y]=SLOTS[k];if(e<.12)continue;const X=x*tu,Y=y*tu;
   const f=e<.4?blossom(n):e<1?sprite('fg'+n,34,34,17,17,b=>fruit(b,n,0,0,11,true),n+1,tu):sprite('fr'+n,34,34,17,17,b=>fruit(b,n,0,0,11),n+1,tu),z=e<.4?.5+e:e<1?.4+(e-.4)*.9:1;
   c.save();c.translate(X,Y);if(z!=1)c.scale(z,z);if(e>=1&&!calm)c.rotate(Math.sin(T*1.6+k*2+n)*.07-lean);c.drawImage(f.c,-f.ox,-f.oy,f.w,f.h);c.restore()}
  c.restore()});
 for(const g of ground){if(g.air){g.age+=dt;g.vz-=430*dt;g.z+=g.vz*dt;g.x+=g.vx*dt;g.a+=g.va*dt;if(Math.abs(g.x)>58){g.x=Math.sign(g.x)*58;g.vx*=-.5}if(g.z<=0){g.z=0;if(++g.hops>2)g.air=false;else{g.vz=Math.abs(g.vz)*.36;g.vx*=.6;g.va*=.6;if(g.hops==1)play('move',.4,.45)}}}}
 for(const g of[...ground].sort((a,b)=>trunks[a.n].y+a.y*tu-trunks[b.n].y-b.y*tu)){const t=trunks[g.n],p=where(g),f=sprite('fr'+g.n,34,34,17,17,b=>fruit(b,g.n,0,0,11),g.n+1,tu);c.fillStyle='rgba(51,41,63,.22)';c.beginPath();c.ellipse(p.x+1,t.y+(g.y+9)*tu,10*tu,3.6*tu,0,0,TAU);c.fill();put(f,p.x,p.y,1.12,g.a)}
 leaves=leaves.filter(l=>{l.t+=dt;const e=l.t/2.4;c.globalAlpha=Math.max(0,Math.min(1,3*(1-e)));put(sprite('lf'+l.n,20,14,3,7,b=>b.leaf(0,0,14,8,0,TREES[l.n].leaf,1),l.n+1,tu),l.x+Math.sin(l.t*3+l.p)*13,l.y+l.t*56*tu,1,l.a+Math.sin(l.t*2.4)*.9);return e<1});c.globalAlpha=1}
function ambience(c,T,s){
 const cl=sprite('cloud',120,50,60,30,b=>{for(const[x,y,r]of[[-28,2,15],[-8,-6,20],[16,-2,17],[34,4,12]]){b.c.fillStyle='rgba(255,255,255,.78)';b.c.beginPath();b.c.ellipse(x,y,r*1.2,r*.75,0,0,TAU);b.c.fill()}b.pen([[-42,10],[-20,13],[6,11],[42,12]],.7)},1,1);
 for(const[o,y,k,v]of[[0,70,.8,3.2],[.55,92,.55,2.2]]){const span=W+160;put(cl,(o*span+T*v)%span-80,y*s,k)}
 const S=sites();
 if(F.town.cafe){const t=S[0];for(let i=0;i<3;i++){const e=(T*.16+i/3)%1;c.globalAlpha=.55*Math.sin(e*Math.PI);c.fillStyle='#fdfdfb';c.beginPath();c.arc(t.x+(21+Math.sin(e*5+i)*4)*t.k,t.y-(64+e*24)*t.k,(3+e*5)*t.k,0,TAU);c.fill()}}
 if(F.town.well){const t=S[1];c.fillStyle='#e9fbff';for(let i=0;i<8;i++){const e=(T*.4+i/8)%1,d=i%2?1:-1;c.globalAlpha=.9;c.beginPath();c.arc(t.x+d*(12+8*e)*t.k,t.y-(31-20*e*e)*t.k,1.3*t.k,0,TAU);c.fill()}}
 if(F.town.light){const t=S[2],y=t.y-75*t.k,g=c.createRadialGradient(t.x,y,2,t.x,y,34*t.k);g.addColorStop(0,'rgba(255,226,120,.75)');g.addColorStop(1,'rgba(255,226,120,0)');c.globalAlpha=.8+.12*Math.sin(T*.8);c.fillStyle=g;c.beginPath();c.arc(t.x,y,34*t.k,0,TAU);c.fill()}
 c.globalAlpha=1}

/* ---------- words and buttons ---------- */
const same=(el,h)=>{if(el._h!==h){el._h=h;el.innerHTML=h;return true}};
const left=i=>i.need-i.have;
function paintWells(show){
 const el=q('.wells'),w=Math.max(66,(fw()-20)/show.length),tw=w*show.length+12,key=show.join()+W+'/'+lvl();el.style.width=tw+'px';if(el._n==key)return;el._n=key;
 const t=canvas(tw*2,160),c=t.getContext('2d');c.scale(2,2);const b=kit(c,3);b.soft([[14,3],[tw*.3,2],[tw*.7,3],[tw-14,3],[tw-3,14],[tw-3,66],[tw-14,78],[tw*.6,77],[tw*.3,78],[14,78],[3,66],[3,14]],'#28607a',2,{light:.05,shade:.25});
 show.forEach((i,k)=>{const p=CROPS[i];b.ball(6+w*(k+.5),29,Math.min(32,w*.44),22,lvl()>=p.lv?mix(p.col,'#ffffff',.42):'#dfe6e8',1.4,{shade:.18,light:.2})});el.style.backgroundImage=`url(${t.toDataURL()})`}
function paint(){
 if(!on)return;const L=lvl();q('.rank span').textContent='Level '+L;q('.rank u').style.width=lvlPart()*100+'%';
 root.querySelectorAll('.nav button').forEach(b=>{const g=b.dataset.go;b.classList.toggle('here',panel2=='shop'?g=='shop':g==place);b.classList.toggle('dot',g=='bees'?place!='bees'&&Object.keys(SKILLS).some(k=>state(k)=='can'&&F.honey>=SKILLS[k].cost):g=='orchard'&&place!='orchard'&&F.trees.some((t,n)=>t&&ripeOn(n).length==slots()))});
 same(q('.notes'),F.orders.map((o,k)=>`<button class="note" data-o="${k}" aria-label="${o.who}'s shopping list: ${o.items.map(i=>left(i)?left(i)+' more '+ITEM(i.id).many:ITEM(i.id).many+' done').join(', ')}">${pic(o.who,b=>pal(b,o.who),64)}<div><b>${o.who}'s list</b><span>${o.items.map(i=>`<i class="${left(i)?'':'ok'}">${crop(i.id,'',!i.have)}${left(i)||'ok'}</i>`).join('')}</span></div></button>`).join(''));
 if(place=='garden'){const all=[...CROPS.keys()].sort((a,b)=>CROPS[a].lv-CROPS[b].lv||CROPS[a].cost-CROPS[b].cost),n=all.filter(i=>CROPS[i].lv<=L).length,show=all.slice(0,Math.max(5,n+1));paintWells(show);
  same(q('.wells'),show.map(i=>{const c=CROPS[i],open=c.lv<=L;return`<button data-s="${i}" class="${F.seed==i?'sel':''} ${open?'':'no'}" style="flex-basis:${Math.floor(Math.max(66,(fw()-20)/show.length))}px" aria-label="${c.name}${open?', '+c.cost+' coins':', unlocks at level '+c.lv}${wants(i)?', on a shopping list':''}" ${F.seed==i?'aria-current="true"':''}>${crop(i,'',!open)}${wants(i)?icon('reader','need'):''}<span>${open?icon('coin')+c.cost:'Level '+c.lv}</span></button>`}).join(''))}
 if(place=='bees'){
  same(q('.buds'),Object.entries(SKILLS).map(([k,s])=>{const p=bud(k),st=state(k);return`<button data-k="${k}" data-c="${s.cost}" class="${st} ${pick==k?'sel':''} ${born[k]?'new':''}" style="left:${lie?p.x:p.x-(W-fw())/2}px;top:${p.y}px" aria-label="${s.name}, ${st=='own'?'learned':st=='can'?s.cost+' honey':'locked'}">${icon(k,'',st=='not')}</button>`}).join(''));
  const s=SKILLS[pick],st=state(pick),rich=F.honey>=s.cost;
  same(q('.skill'),`<div><b>${s.name}</b>${s.text}<small>${st=='own'?'Your bees know this one.':st=='not'?`Grows from ${SKILLS[s.p].name}. Learn that first.`:rich?'Ready to learn.':`Finish shopping lists for honey. 20 picks also fill a pot: ${F.nectar} of 20.`}</small></div>${st=='own'?'<span class="done"><em>Learned</em></span>':`<button data-learn="${pick}" class="${st=='can'&&rich?'':'no'}" aria-label="Learn ${s.name} for ${s.cost} honey"><em>${icon('honey')}${s.cost}</em></button>`}`)}
 if(!panel2)return;
 if(panel2=='shop'){
  const row=(id,img,name,desc)=>{const cost=price(id);return`<button data-b="${id}" class="row ${cost==null?'done':F.coins>=cost?'':'no'}">${img}<div>${name}<small>${desc}</small></div><em>${cost==null?'Done':icon('coin')+cost.toLocaleString()}</em></button>`};
  same(q('.book h2 span'),'Paint something new');
  same(q('.list'),'<h3>Garden</h3>'+Object.entries(UPS).map(([id,u])=>row(id,icon(id),u[0],u[3])).join('')+'<h3 class="trees">Orchard</h3>'+TREES.map((t,n)=>row('tree'+n,crop(20+n,'',!F.trees[n]),t.name+' tree',`Ripe in ${Math.round(fruitMs(n)/1000)} seconds, each sells for ${fmt(value(20+n))}`)).join('')+'<h3 class="village">Village</h3>'+Object.entries(TOWN).map(([id,t])=>row(id,icon(id,'',!F.town[id]),t[0],t[2])).join(''));return}
 const k=+panel2[1],o=F.orders[k],r=reward(o);same(q('.book h2 span'),`${o.who}'s shopping list`);
 same(q('.list'),`<p class="say">${pic(o.who,b=>pal(b,o.who),64)}<span>${PALS[o.who][o.why||0]}<small style="display:block;font-size:15px;color:#625a70;margin-top:4px">The village store is out of all of this:</small></span></p>`+o.items.map(i=>`<div class="row thin">${crop(i.id,'',!i.have)}<div>${i.need} ${i.need==1?ITEM(i.id).name.toLowerCase():ITEM(i.id).many}<small>${left(i)?i.id<20?'Grow in the garden':'Shake from the orchard':'All packed'}</small></div><em class="plain">${left(i)?i.have+' of '+i.need:'Done'}</em></div>`).join('')+`<div class="foot"><span>${icon('coin')}${fmt(r.coins)}</span><span>${icon('honey')}${r.honey}</span><button data-swap="${k}">Different list</button></div>`)}
setInterval(()=>{if(!on||document.hidden)return;work();if(F.coins<1&&!F.plots.some(Boolean)&&!F.trees.some(Boolean)){F.coins=5;tip('A neighbor left you 5 coins')}paint()},250);
function open(){build();const old=load();on=true;place='garden';dress();shownCoins=shownHoney=null;panel2=null;pick='first';bees=[];fly=[];drops=[];words=[];leaves=[];trails=[];bend=[];sway=[];fingers.clear();lastT=performance.now();root.style.display='block';q('.book').classList.remove('open');q('.tip').textContent='';layout();knobs();paint();
 if(old)tip('New: plant an orchard, and spend honey on the bee tree',9);else if(F.xp<30)tip(HINT.garden,30);document.fonts?.load?.('20px "Caveat Brush"')}
function close(){save();on=false;root.style.display='none';bgs={}}
return{seed,turnPage,sweep,spotsFor,get book(){return!!panel2},note(){const d=store.get('farm',null);return d&&d.plots?'Level '+(1+Math.floor(Math.sqrt((d.xp||0)/40)))+', '+fmtN(d.coins||0)+' coins':'Start your garden'},key,open,close,keep(){if(on)save()},frame,paint,layout,buy,go,learn,work,nextJob,get on(){return on},get F(){return F},get spots(){return spots},get trunks(){return trunks},get ground(){return ground},get place(){return place}}})();
