from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    wk=p.webkit.launch()
    c=wk.new_context(**p.devices['iPhone 15']);c.add_init_script("Object.defineProperty(window,'devicePixelRatio',{get:()=>1})")
    g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.on('console',lambda m:print('LOG',m.text[:400]) if m.type in('error','warning') else None);g.goto('http://localhost:8000/index.html');g.wait_for_timeout(1500)
    g.evaluate("document.querySelector('.card.pass').click()");g.wait_for_function("HighPass.t.mode=='menu'&&!HighPass.t.job&&HighPass.t.W",timeout=180000)
    g.evaluate("(()=>{const D=HighPass.t.sc.draw;window.SHOW=0;window.NF=0;HighPass.t.sc.draw=function(...a){if(SHOW){NF++;window.LV=a[0];window.LD=a[2];return D.apply(this,a)}this.bn=0}})()")
    g.evaluate("()=>{const t=HighPass.t;t.S.opt.taught=1;t.S.opt.gfx=3;t.sc.level=3;t.start({word:'apple',opt:{land:'autumn',hour:'gold'},laps:1,kind:'race'})}");g.wait_for_timeout(300);g.wait_for_function("HighPass.t.mode=='race'&&!HighPass.t.job",timeout=180000)
    R="""()=>{const s=HighPass.t.sc,q=s.gl,P=s.post,o={frames:NF,level:s.level,map:LV.map,dt:LD,near:s.pm[14],p10:s.pm[10],bits:[]};
      for(const n of['a0','a1']){const t=P.T[n];if(!t)continue;const b=new Uint8Array(t.w*t.h*4);q.bindFramebuffer(q.FRAMEBUFFER,t.f);q.readPixels(0,0,t.w,t.h,q.RGBA,q.UNSIGNED_BYTE,b);const x=t.w*.3|0;o[n]=[t.w,t.h];for(let k=0;k<4;k++)o[n+k]=[...Array(28)].map((_,y)=>b[((y+20)*t.w+x+k)*4]);o[n+'d']=[...Array(28)].map((_,y)=>b[((y+20)*t.w+x)*4+1]+b[((y+20)*t.w+x)*4+2]/255)}
      const m=P.main;o.samples=m.n;o.ms=!!m.m;o.e=q.getError();q.bindFramebuffer(q.FRAMEBUFFER,null);return o}"""
    for n in ('a','b','c','d'):
        g.evaluate("()=>{const t=HighPass.t;t.sc.opt.ao=1;t.race.t=.95;t.race.go=true;t.me.place(900,0,14);t.me.last=t.me.s;NF=0}");g.wait_for_timeout(600);g.evaluate("SHOW=1");g.wait_for_timeout(3000);g.screenshot(path=f'ind-{n}.png');g.evaluate("SHOW=0");o=g.evaluate(R)
        for k,v in o.items():print('html',n,k,[round(x,3) for x in v] if isinstance(v,list) else v,flush=True)
#2
#3
