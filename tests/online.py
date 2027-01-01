"""Two different browsers open the real website and race each other over the real internet."""
import json,sys,time
from playwright.sync_api import sync_playwright
import os,subprocess
URL=os.environ.get('PAGE','https://sanoha0.github.io/no-ads-arcade/')
GL=['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
bad=0
def step(n,f):
    global bad
    try:print('OK  ',n,f() or '',flush=True);return True
    except Exception as e:bad+=1;print('FAIL',n,str(e).replace('\n',' ')[:300],flush=True);return False
press=lambda page,**d:page.evaluate("d=>HighPass.t.press({dataset:d})",d)
with sync_playwright() as p:
    ch=p.chromium.launch(args=GL);wk=p.webkit.launch();err=[]
    def new(b,dev,name,boards=None):
        c=b.new_context(**p.devices[dev]);g=c.new_page();g.on('pageerror',lambda e:err.append(name+': '+str(e)[:200]))
        c.add_init_script("Object.defineProperty(window,'devicePixelRatio',{get:()=>1})")
        if boards:c.add_init_script("window.DROP_BOARDS="+json.dumps(boards))
        g.goto(URL);g.wait_for_timeout(1500);g.evaluate("Files.all()");return g
    def ready(g):
        g.evaluate("document.querySelector('.card.pass').click()");g.wait_for_function("HighPass.t.mode=='menu'&&!HighPass.t.job&&HighPass.t.W",timeout=180000)
        g.evaluate("(()=>{const D=HighPass.t.sc.draw;window.SHOW=0;HighPass.t.sc.draw=function(...a){if(SHOW)return D.apply(this,a);this.bn=0}})()")
    a=new(ch,'Pixel 7','android');i=new(wk,'iPhone 15','iphone');i.screenshot(path='iphone-home.png')
    print(a.evaluate("document.querySelector('.ver').textContent"),'|',i.evaluate("document.querySelector('.ver').textContent"))
    for k in ('blast','stack','forge','diner','bay','farm'):step('iphone opens '+k,lambda:(i.evaluate("k=>{App.home();document.querySelector('.card.'+k).click()}",k),i.wait_for_timeout(1500),i.screenshot(path=f'iphone-{k}.png'),None)[-1])
    # a controller in every game, on both kinds of browser. iphone upright, so the page has to lie down by itself
    PAD="""window.PD={id:'GameSir X2s',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[PD];window.BT=(i,v)=>{PD.buttons[i]={pressed:v>.5,value:v}}"""
    FR="()=>new Promise(r=>{let n=0;const f=()=>++n>3?r():requestAnimationFrame(f);f()})"
    def tap(g,b,ms=60):g.evaluate("i=>BT(i,1)",b);g.evaluate(FR);g.wait_for_timeout(ms);g.evaluate("i=>BT(i,0)",b);g.evaluate(FR);g.wait_for_timeout(90)
    def pads(g,name):
        E=g.evaluate;E("App.home()");E(PAD);tap(g,16);g.wait_for_timeout(500);o=[]
        def to(k,ms=1500):E("k=>{App.home();document.querySelector('.card.'+k).click()}",k);g.wait_for_timeout(ms);g.evaluate(FR);g.wait_for_timeout(200)
        to('blast');tap(g,0);g.wait_for_timeout(700);tap(g,5);tap(g,13);tap(g,0);g.wait_for_timeout(400);g.screenshot(path=name+'-pad-blast.png');n=E("Blast.R.score");assert n>0,'blast';o.append(n)
        to('stack');tap(g,0);g.wait_for_timeout(1800);tap(g,14);tap(g,12);g.wait_for_timeout(400);tap(g,3);g.screenshot(path=name+'-pad-stack.png');n=E("Stack.G.grid.flat().filter(Boolean).length");assert n>=4,'stack';o.append(n)
        to('forge');k=0
        while k<14 and not(E("Forge.st")==8 and E("Forge.sml&&Forge.sml.ph!='pick'")):tap(g,0);g.wait_for_timeout(600);k+=1
        g.screenshot(path=name+'-pad-forge.png');n=E("Forge.sml&&Forge.sml.ph");assert n in('melt','pour'),n;o.append([n,k])
        to('diner');tap(g,0);g.wait_for_timeout(3500)
        for k in range(9):
            E("(()=>{const t=Diner.g.trays[0],h=Pads.hand;h.x=t.x+t.w/2;h.y=t.y+t.h/2;h.on=1})()");tap(g,0);g.wait_for_timeout(700)
            if E("Diner.items.length"):break
        g.screenshot(path=name+'-pad-diner.png');n=E("Diner.items.length");assert n>=1,('diner',n,k,E("[Diner.mode,!!Diner.cz,Pads.hand.x,Pads.hand.y,Pads.hand.on]"));o.append([n,k])
        to('bay',2500)
        for _ in range(40):
            if not E("!!Bay.tk"):break
            tap(g,0)
        assert not E("!!Bay.tk"),'bay talk';g.wait_for_timeout(600);g.screenshot(path=name+'-pad-bay.png');E("Bay.sail(0)");g.wait_for_timeout(1500);k=0
        while k<8 and E("Bay.ph")=='idle':tap(g,0,1500);g.wait_for_timeout(1800);k+=1
        n=E("Bay.ph");assert n!='idle',n;o.append([n,k])
        to('farm');k=0
        while k<5 and not E("!!Garden.F.plots[2]"):E("(()=>{const s=Garden.spots[2],h=Pads.hand;h.x=s.x;h.y=s.y;h.on=1})()");tap(g,0);g.wait_for_timeout(300);k+=1
        g.screenshot(path=name+'-pad-farm.png');n=E("!!Garden.F.plots[2]");assert n,'farm';o.append([n,k])
        E("App.home();PD.connected=false;navigator.getGamepads=()=>[]");g.wait_for_timeout(500);return o
    step('iphone controller',lambda:pads(i,'iphone'));step('android controller',lambda:pads(a,'android'))
    # Emberwood: every light level, a night camp, the anvil, then one island for two phones
    WD="Wild.dbg"
    def camp(g,name,word):
        g.evaluate("App.home();document.querySelector('.card.wild').click()");g.wait_for_function("Wild.dbg.mode=='title'",timeout=240000);g.evaluate("(()=>{const x=Wild.dbg.gfx,D=x.draw;window.SHW=0;x.draw=function(...a){if(SHW)return D.apply(this,a);this.vp=this.vp||new Float32Array(16)}})()")
        g.evaluate("document.querySelector('#wild [data-g=play]').click()");g.evaluate("w=>{document.querySelector('#wild .sheet input').value=w;document.querySelector('#wild [data-g=wgo]').click()}",word);g.wait_for_function("Wild.dbg.mode=='play'",timeout=240000)
        out=[g.evaluate("[Wild.dbg.gfx.hdr,Wild.dbg.gfx.level]")]
        for n,(q,t,js) in enumerate(((2,.30,''),(3,.45,'P.pitch=-.1'),(1,.62,''),(2,.93,"const x=Math.floor(P.x),z=Math.floor(P.z);const y=G.L.floor(x+3,z);Wild.dbg.setBlock(x+3,y,z,33);P.yaw=0;P.off={id:'torch',n:1};Wild.dbg.spawn('hollow',P.x+6,G.L.floor(P.x+6,P.z+1),P.z+1);G.host=false"))):
            g.evaluate("([q,t,js])=>{const G=Wild.dbg.G,P=G.P;G.opt.gfx=q;Wild.dbg.gfx.level=q;G.t=t;eval(js);SHW=1}",[q,t,js]);g.wait_for_timeout(9000);e=g.evaluate("Wild.dbg.gfx.gl.getError()");out.append([q,e,g.evaluate("Wild.dbg.gfx.st.mirror"),g.evaluate("Wild.dbg.gfx.frame")]);g.screenshot(path=f'{name}-wild{n}.png');g.evaluate("SHW=0");assert e==0,out
        g.evaluate("Wild.dbg.G.host=true;Wild.dbg.G.mobs.clear()");return out
    step('iphone emberwood',lambda:camp(i,'iphone','fox'));step('android emberwood',lambda:camp(a,'android','river'))
    def island():
        a.evaluate("Wild.dbg.ACT.hostit()");a.wait_for_function("Wild.dbg.N&&Wild.dbg.N.code",timeout=40000);c=a.evaluate("Wild.dbg.N.code");i.evaluate("Wild.dbg.ACT.menu();Wild.dbg.ACT.friends()");t=time.time();i.evaluate("c=>{document.querySelector('#wild .code input').value=c;document.querySelector('#wild [data-g=join]').click()}",c);i.wait_for_function("Wild.dbg.N&&Wild.dbg.N.on&&Wild.dbg.mode=='play'",timeout=240000);w=time.time()-t;i.wait_for_timeout(2500)
        a.evaluate("(()=>{const P=Wild.dbg.G.P;Wild.dbg.setBlock((P.x|0)+4,60,P.z|0,21)})()");i.wait_for_timeout(1500);r=i.evaluate("(()=>{const G=Wild.dbg.G,p=[...G.peers.values()][0];return[G.L.word,G.mobs.size,G.L.get((p.x|0)+4,60,p.z|0),Math.round(p.x)]})()");x=a.evaluate("[Math.round(Wild.dbg.G.P.x),Wild.dbg.wire.how()]");i.evaluate("Wild.dbg.G.P.yaw=3.1;SHW=1");i.wait_for_timeout(8000);i.screenshot(path='iphone-wild-friend.png');i.evaluate("SHW=0");assert r[0]=='river' and r[2]==21,(r,x);a.evaluate("(()=>{const D=Wild.dbg,P=D.G.P,x=(P.x|0)+3,y=61,z=P.z|0,w={id:'pack2',n:1,in:Array(22).fill(null)};w.in[0]={id:'crystal',n:5};w.in[20]={id:'bedroll',n:1};D.setBlock(x,y,z,D.IDS.pack2);D.G.placed(D.IDS.pack2,x,y,z,w);D.setBlock(x,y,z+2,D.IDS.campfire);D.setBlock(x,y+1,z+2,D.IDS.pot);P.bag[0]={id:'tomato',n:5};P.sel=0;D.interact('pot',{x,y:y+1,z:z+2});P.wear.pack={id:'pack3',n:1,in:Array(28).fill(null)};D.openSpread('bag');D.spreadDo('back')})()");i.wait_for_timeout(2500);k=i.evaluate("(()=>{const D=Wild.dbg,G=D.G,L=G.L,p=[...G.peers.values()][0],c=[...L.chests].find(([q])=>L.b[q]==D.IDS.pack2);return[c?c[1].s.length:0,c&&c[1].s[20]&&c[1].s[20].id,G.cooks.size,p.wear.pack,L.halls.length]})()");assert k[:4]==[22,'bedroll',1,'pack3.0.000'] and k[4]==a.evaluate("Wild.dbg.G.L.halls.length"),k
        # 5.9: a chain between two posts, a lantern on it, and things in your arms. both phones have to agree
        a.evaluate("""(()=>{const D=Wild.dbg,G=D.G,P=G.P,K=D.IDS,x=P.x|0,y=64,z=P.z|0;window.Q=[x,y,z];for(const d of[-3,3])D.setBlock(x+2,y,z+d,K.post);P.bag[0]={id:'chain',n:20};P.sel=0;D.chains.useChain({x:x+2,y,z:z-3,n:[-1,0,0]});D.chains.useChain({x:x+2,y,z:z+3,n:[-1,0,0]});P.bag[0]={id:'lantern',n:3};D.chains.hangLantern(null,{l:G.links[0],t:.5});D.setBlock(x+4,y,z,K.chest);G.L.chests.set(D.idx(x+4,y,z),{s:[{id:'iron',n:9},...Array(11).fill(null)]});P.bag[0]=null;D.carry.lift({x:x+4,y,z,id:K.chest})})()""");i.wait_for_timeout(3000)
        q=i.evaluate("""(()=>{const D=Wild.dbg,G=D.G,p=[...G.peers.values()][0];return[G.links.length,[...G.L.lights.keys()].filter(k=>G.L.b[k]==D.IDS.lanternh).length,p.carry,p.hold]})()""");assert q==[1,1,'chest',''],q
        a.evaluate("""(()=>{const D=Wild.dbg,G=D.G,[x,y,z]=Q,K=D.IDS;D.setBlock(x+5,y-1,z,K.planks);D.carry.setDown({x:x+5,y:y-1,z,n:[0,1,0],id:K.planks});G.mobs.clear();const m=D.spawn('hare',G.P.x+1,G.P.y,G.P.z);window.M=m})()""");i.wait_for_timeout(2500)
        q=i.evaluate("""(id=>{const D=Wild.dbg,G=D.G,m=G.mobs.get(id),c=[...G.L.chests].find(([k,c])=>G.L.b[k]==D.IDS.chest&&c.s&&c.s[0]&&c.s[0].id=='iron');if(m)D.carry.scoop(m);return[!!m,c?c[1].s[0].n:0]})""",a.evaluate('M.id'));assert q==[True,9],q
        i.wait_for_timeout(2500);q=a.evaluate("[M.s,M.by!=null&&M.by!=Wild.dbg.G.me,Math.hypot(M.x-[...Wild.dbg.G.peers.values()][0].x,M.z-[...Wild.dbg.G.peers.values()][0].z)<2]");assert q==['held',True,True],q
        i.evaluate("(()=>{const D=Wild.dbg;D.carry.setDown(null);D.chains.unhang(D.G.links[0])})()");i.wait_for_timeout(2500);q=a.evaluate("[M.by,Wild.dbg.G.links.length]");assert q==[None,0],q
        # 6.0: new houses, and the quiet animals
        a.evaluate("""(()=>{const D=Wild.dbg,[x,y,z]=Q,K=D.IDS;let i=0;for(const k of['tilee','slaten','bridgerope','doorcot','shuts','gate','fishtrap'])D.setBlock(x-4,y,z+i++,K[k]);D.G.mobs.clear();window.DK=D.spawn('duck',D.G.P.x+3,D.G.P.y+2,D.G.P.z,{s:'swim'});D.spawn('fox',D.G.P.x+4,D.G.P.y,D.G.P.z)})()""");i.wait_for_timeout(2500)
        q=i.evaluate("""(c=>{const D=Wild.dbg,[x,y,z]=c;const b=[];for(let i=0;i<7;i++)b.push(Object.keys(D.IDS).find(k=>D.IDS[k]==D.G.L.get(x-4,y,z+i)));return[b.join(),[...D.G.mobs.values()].map(m=>m.k).sort().join()]})""",a.evaluate("Q"));assert q[0]=='tilee,slaten,bridgerope,doorcot,shuts,gate,fishtrap' and 'duck' in q[1] and 'fox' in q[1],q
        # 6.2: a bed is two blocks. one phone puts it down, the other breaks one end, and both ends are gone for both. and a visitor can't use the cheats
        a.evaluate("(()=>{const D=Wild.dbg,[x,y,z]=Q,K=D.IDS;D.setBlock(x-5,y,z+1,K.bedh2);D.setBlock(x-5,y,z,K.stonebed)})()");i.wait_for_timeout(2500)
        q=i.evaluate("""(c=>{const D=Wild.dbg,[x,y,z]=c,g=(a,b,d)=>D.G.L.get(a,b,d),b=D.beds.bedAt(g,x-5,y,z),r=[b&&b.k,b&&b.d,b&&b.part];D.beds.dig(x-5,y,z);D.G.opt.ch={food:1,free:1};return[...r,D.G.ch('food'),D.G.ch('free')]})""",a.evaluate("Q"));a.wait_for_timeout(2500)
        s=a.evaluate("(()=>{const D=Wild.dbg,[x,y,z]=Q;return[D.G.L.get(x-5,y,z),D.G.L.get(x-5,y,z+1)]})()");assert q==['stonebed',2,0,False,False] and s==[0,0],(q,s)
        return f'joined in {w:.1f}s, link {x[1]}, sees {r}, host at {x[0]}. chains, a lantern, a chest and a hare carried, new houses, animals and a two block bed: both agree'
    step('one island, two phones',island)
    for g in(a,i):g.evaluate("App.home()")
    i.evaluate("App.home()");step('android high pass',lambda:ready(a));iok=step('iphone high pass',lambda:ready(i))
    def race(h,j,tag):
        press(h,g='friends');h.evaluate("document.querySelector('#pass .word input').value='Host'");t=time.time();press(h,g='nhost',k='web');h.wait_for_function("HighPass.t.N&&HighPass.t.N.code",timeout=40000);code=h.evaluate("HighPass.t.N.code");made=time.time()-t
        t=time.time();press(j,g='friends');j.evaluate("document.querySelector('#pass .word input').value='Joiner'");press(j,g='nfind',k='web');press(j,g='njoin',k=code);j.wait_for_function("HighPass.t.N&&HighPass.t.N.state=='lobby'",timeout=45000);return f"{tag}: code in {made:.1f}s, joined in {time.time()-t:.1f}s, link {h.evaluate('HighPass.t.wire.how()')}"
    # the new graphics, at every level, in the iPhone's kind of browser and the Android one
    LOOK="""([w,l,h,q])=>{const t=HighPass.t;t.S.opt.taught=1;t.S.opt.gfx=q;t.sc.level=q;t.start({word:w,opt:{land:l,hour:h},laps:1,kind:'race'})}"""
    def looks(g,name):
        out=[]
        for n,(w,l,h,q) in enumerate((('apple','autumn','gold',3),('goat','coast','noon',2))):
            g.evaluate(LOOK,[w,l,h,q]);g.wait_for_timeout(300);g.wait_for_function("HighPass.t.mode=='race'&&!HighPass.t.job",timeout=180000);g.evaluate("(()=>{const t=HighPass.t;t.race.t=.95;t.race.go=true;t.me.place(900,0,14);t.me.last=t.me.s})()");g.wait_for_timeout(900);g.evaluate("SHOW=1");g.wait_for_timeout(3000);e=g.evaluate("HighPass.t.sc.gl.getError()");s=g.evaluate("(()=>{const s=HighPass.t.sc;return[s.level,s.post.hdr,s.post.f32,s.st.shadow,s.st.mirror,s.st.draws,!!s.post.main.m]})()");g.screenshot(path=f'{name}-look{n}.png');g.evaluate("SHOW=0");out.append(s+[e]);assert e==0,out
        g.evaluate("HighPass.t.S.opt.gfx=0;HighPass.t.sc.level=1");press(g,g='menu');g.wait_for_timeout(300);g.wait_for_function("HighPass.t.mode=='menu'&&!HighPass.t.job&&HighPass.t.W",timeout=180000);return out
    if iok:step('iphone graphics',lambda:looks(i,'iphone'))
    step('android graphics',lambda:looks(a,'android'))
    # 6.1: the sound sliders. move one, and the channel behind it has to follow, and nothing else
    def desk(g,name):
        g.mouse.click(4,4);press(g,g='set');press(g,g='audset');g.wait_for_timeout(700)
        r=g.evaluate("""async()=>{const A=HighPass.t.au,W=ms=>new Promise(f=>setTimeout(f,ms)),b=document.querySelector('#pass .vol[data-k=eng]'),n=document.querySelectorAll('#pass .vol').length,u=()=>b.querySelector('u').textContent;if(!A)return[n,'no sound here'];
          /* listen right before the speaker. the meter runs beside the sound itself, so a slow picture can't make it miss anything */
          const ac=A.ac,T=ac.currentTime;A.play(false);await ac.audioWorklet.addModule(URL.createObjectURL(new Blob(["registerProcessor('meter',class extends AudioWorkletProcessor{constructor(){super();this.s=0;this.port.onmessage=e=>{if(e.data=='r')this.s=0;else this.port.postMessage(this.s)}}process(I){for(const c of I[0]||[])for(const v of c)this.s=Math.max(this.s,Math.abs(v));return true}})"],{type:'text/javascript'})));const m=new AudioWorkletNode(ac,'meter');A.mas.connect(m);m.connect(ac.destination);
          const hear=async k=>{await W(1800);m.port.postMessage('r');A.taste(k,'pip');await W(1300);return new Promise(r=>{m.port.onmessage=e=>r(+e.data.toFixed(4));m.port.postMessage('g')})};
          const full=await hear('eng');b.click();const w=u(),off=await hear('eng'),other=await hear('crash');b.click();const back=await hear('eng');A.play(true);return[n,w,u(),{full,off,other,back},Math.round(b.querySelector('i').getBoundingClientRect().width)>120,ac.state,+(ac.currentTime-T).toFixed(1)]}""")
        g.screenshot(path=name+'-sound.png');press(g,g='aback');press(g,g='menu');g.wait_for_timeout(400);assert r[0]==13 and r[1]=='Off' and r[2]=='100%' and r[4],r
        s=r[3];assert s['full']>.05 and s['off']<.001 and s['other']>.05 and s['back']>.05,r
        return r
    if iok:step('iphone sound sliders',lambda:desk(i,'iphone'))
    step('android sound sliders',lambda:desk(a,'android'))
    if iok:
        if step('android hosts, iphone joins',lambda:race(a,i,'real boards')):
            def go():
                a.evaluate("document.querySelector('#pass .word input[aria-label=Word]').value='apple'");press(a,g='ngo')
                for g in(a,i):g.wait_for_function("HighPass.t.mode=='race'",timeout=180000)
                a.wait_for_function("HighPass.t.race.go",timeout=90000);i.wait_for_function("HighPass.t.race.go",timeout=30000);i.wait_for_timeout(9000);i.evaluate("SHOW=1");i.wait_for_timeout(4000);i.screenshot(path='iphone-race.png');i.evaluate("SHOW=0");i.wait_for_timeout(1500)
                q="(()=>{const t=HighPass.t;return[[t.me.x,t.me.z],[t.peers[0].car.x,t.peers[0].car.z]].map(p=>p.map(Math.round))})()";A,I=a.evaluate(q),i.evaluate(q);gap=max(abs(A[0][0]-I[1][0]),abs(A[0][1]-I[1][1]),abs(I[0][0]-A[1][0]),abs(I[0][1]-A[1][1]))
                assert gap<25,(A,I);return f'each sees the other in the right place, off by at most {gap} m'
            step('racing',go)
        for g in(a,i):press(g,g='nleave')
        for g in(a,i):g.wait_for_function("HighPass.t.mode=='menu'&&!HighPass.t.job&&HighPass.t.W",timeout=180000)
        if step('free roam: android hosts, iphone joins',lambda:race(a,i,'free roam')):
            def roam():
                press(a,g='nset',k='mode',n='roam');press(a,g='nset',k='traf',n='1');press(a,g='ngo')
                for g in(a,i):g.wait_for_function("HighPass.t.mode=='race'&&HighPass.t.race.kind=='roam'&&HighPass.t.peers.length==1&&!HighPass.t.peers[0].car.hide",timeout=260000)
                i.wait_for_timeout(2500);i.evaluate("()=>{const t=HighPass.t,m=t.me,o=t.peers[0].car;m.x=o.x-Math.cos(o.a)*12;m.z=o.z-Math.sin(o.a)*12;m.a=o.a;m.vx=Math.cos(o.a)*20;m.vz=Math.sin(o.a)*20;m.wf=m.wb=20/m.c.wr}")
                a.wait_for_timeout(5000);q="()=>{const t=HighPass.t;return{bots:t.Free.peek().R.bots.length,me:!!t.me.cg,friend:!!t.peers[0].car.cg,pos:[[t.me.x,t.me.z],[t.peers[0].car.x,t.peers[0].car.z]].map(p=>p.map(Math.round))}}";A,I=a.evaluate(q),i.evaluate(q)
                i.evaluate("SHOW=1");i.wait_for_timeout(4000);i.screenshot(path='iphone-roam.png');i.evaluate("SHOW=0");assert A['bots']>0 and I['bots']>0 and A['me'] and I['me'] and A['friend'] and I['friend'],(A,I);return A,I
            step('crash into each other in free roam',roam)
        for g in(a,i):press(g,g='nleave')
        for g in(a,i):g.wait_for_function("HighPass.t.mode=='menu'&&!HighPass.t.job&&HighPass.t.W",timeout=180000)
    # saves: across by code, both ways, and in through a link
    if iok:
        def saves():
            P="localStorage['dropblast-wild-s']=JSON.stringify({v:1,word:'%s',day:%d,lit:[1,0,0,0,0],P:{met:{a:1}}});localStorage['dropblast-when']=JSON.stringify({wild1:Date.now()-%d})"
            for g,w,d,t in((a,'fox',9,1000),(i,'moss',3,9e8)):
                g.evaluate("App.home()");g.evaluate(P%(w,d,t));g.evaluate("document.querySelector('#home [data-s=move]').click()");g.wait_for_selector('.saves [data-s=mcode]');g.evaluate("document.querySelector('.saves [data-s=mcode]').click()")
            a.wait_for_function("/^[A-Z]{6}$/.test(document.querySelector('.ccode')?.textContent)",timeout=30000);c=a.evaluate("document.querySelector('.ccode').textContent");i.fill('.sv2 .code input',c);i.evaluate("document.querySelector('.saves [data-s=mjoin]').click()")
            for g in(a,i):g.wait_for_selector('.cm.t-wild',timeout=60000)
            i.evaluate("document.querySelector('.saves [data-s=mput]').click()");i.wait_for_function("/fox/.test(localStorage['dropblast-wild-s'])",timeout=15000)
            t=i.evaluate("App.pack()");a.evaluate("t=>{document.querySelector('.saves [data-s=shut]').click();localStorage.removeItem('dropblast-wild-s');location.hash='#saves='+t.replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=/g,'')}",t);a.wait_for_selector('.cm.t-wild',timeout=15000);a.evaluate("document.querySelector('.saves [data-s=mput]').click()");a.wait_for_function("/fox/.test(localStorage['dropblast-wild-s']||'')",timeout=15000);return 'by code both ways, and by link'
        step('saves',saves)
    # is each message board alive by itself, and does it carry a race with no direct link at all?
    was=bad;down=0
    for u in('wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'):
        def one():
            h=new(ch,'Pixel 7','h',[u]);j=new(ch,'Pixel 7','j',[u]);j.evaluate("window.RTCPeerConnection=undefined");ready(h);ready(j);r=race(h,j,u.split('/')[2]);h.context.close();j.context.close();return r
        down+=not step('board '+u.split('/')[2],one)
    if down==1:bad=was;print('NOTE one free board is not answering today. the game asks all three, so it still works')
    print('page errors',err[:6]);print('FAILED' if bad or err else 'ALL GOOD',bad)
sys.exit(1 if bad or err else 0)  # or GitHub shows a green tick whatever happened
# last tried with 6.3, second go
# rerun for Emberwood 6.4 preview build 55
