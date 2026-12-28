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
        g.goto(URL);g.wait_for_timeout(1500);return g
    def ready(g):
        g.evaluate("document.querySelector('.card.pass').click()");g.wait_for_function("HighPass.t.mode=='menu'&&!HighPass.t.job&&HighPass.t.W",timeout=180000)
        g.evaluate("(()=>{const D=HighPass.t.sc.draw;window.SHOW=0;HighPass.t.sc.draw=function(...a){if(SHOW)return D.apply(this,a);this.bn=0}})()")
    a=new(ch,'Pixel 7','android');i=new(wk,'iPhone 15','iphone');i.screenshot(path='iphone-home.png')
    print(a.evaluate("document.querySelector('.ver').textContent"),'|',i.evaluate("document.querySelector('.ver').textContent"))
    for k in ('blast','stack','forge','diner','bay','farm'):step('iphone opens '+k,lambda:(i.evaluate("k=>{App.home();document.querySelector('.card.'+k).click()}",k),i.wait_for_timeout(1500),i.screenshot(path=f'iphone-{k}.png'),None)[-1])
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
        a.evaluate("(()=>{const P=Wild.dbg.G.P;Wild.dbg.setBlock((P.x|0)+4,60,P.z|0,21)})()");i.wait_for_timeout(1500);r=i.evaluate("(()=>{const G=Wild.dbg.G,p=[...G.peers.values()][0];return[G.L.word,G.mobs.size,G.L.get((p.x|0)+4,60,p.z|0),Math.round(p.x)]})()");x=a.evaluate("[Math.round(Wild.dbg.G.P.x),Wild.dbg.wire.how()]");i.evaluate("Wild.dbg.G.P.yaw=3.1;SHW=1");i.wait_for_timeout(8000);i.screenshot(path='iphone-wild-friend.png');i.evaluate("SHW=0");assert r[0]=='river' and r[2]==21,(r,x);return f'joined in {w:.1f}s, link {x[1]}, sees {r}, host at {x[0]}'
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
        g.evaluate("HighPass.t.S.opt.gfx=0;HighPass.t.sc.level=1");press(g,g='menu');g.wait_for_timeout(500);return out
    if iok:step('iphone graphics',lambda:looks(i,'iphone'))
    step('android graphics',lambda:looks(a,'android'))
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
    # is each message board alive by itself, and does it carry a race with no direct link at all?
    for u in('wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'):
        def one():
            h=new(ch,'Pixel 7','h',[u]);j=new(ch,'Pixel 7','j',[u]);j.evaluate("window.RTCPeerConnection=undefined");ready(h);ready(j);r=race(h,j,u.split('/')[2]);h.context.close();j.context.close();return r
        step('board '+u.split('/')[2],one)
    print('page errors',err[:6]);print('FAILED' if bad or err else 'ALL GOOD',bad)
# last tried with 2.0, emberwood
