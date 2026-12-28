from playwright.sync_api import sync_playwright
V=[('all',''),('noao','ao'),('noshadow','shadow'),('nonoise','noise'),('norays','rays'),('noblur','blur')]
with sync_playwright() as p:
    wk=p.webkit.launch()
    for page,vs in (('old.html',V),('index.html',V[:3])):
        c=wk.new_context(**p.devices['iPhone 15'],service_workers='block') if 0 else wk.new_context(**p.devices['iPhone 15']);c.add_init_script("Object.defineProperty(window,'devicePixelRatio',{get:()=>1})")
        g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:300]));g.on('console',lambda m:print('LOG',m.text[:400]) if m.type in('error','warning') else None);g.goto('http://localhost:8000/'+page);g.wait_for_timeout(1500)
        g.evaluate("document.querySelector('.card.pass').click()");g.wait_for_function("HighPass.t.mode=='menu'&&!HighPass.t.job&&HighPass.t.W",timeout=180000)
        g.evaluate("(()=>{const D=HighPass.t.sc.draw;window.SHOW=0;HighPass.t.sc.draw=function(...a){if(SHOW)return D.apply(this,a);this.bn=0}})()")
        g.evaluate("()=>{const t=HighPass.t;t.S.opt.taught=1;t.S.opt.gfx=3;t.sc.level=3;t.start({word:'apple',opt:{land:'autumn',hour:'gold'},laps:1,kind:'race'})}");g.wait_for_timeout(300);g.wait_for_function("HighPass.t.mode=='race'&&!HighPass.t.job",timeout=180000)
        print(page,g.evaluate("(()=>{const s=HighPass.t.sc,q=s.gl;const x=q.getExtension('WEBGL_debug_renderer_info');return[q.drawingBufferWidth,q.drawingBufferHeight,q.getParameter(x?x.UNMASKED_RENDERER_WEBGL:q.RENDERER),q.getParameter(q.DEPTH_BITS)]})()"),flush=True)
        for n,k in vs:
            g.evaluate("k=>{const t=HighPass.t,o=t.sc.opt;for(const q in o)o[q]=1;if(k)o[k]=0;t.race.t=.95;t.race.go=true;t.me.place(900,0,14);t.me.last=t.me.s}",k);g.wait_for_timeout(600);g.evaluate("SHOW=1");g.wait_for_timeout(3000);g.screenshot(path=f'{page[:3]}-{n}.png');g.evaluate("SHOW=0");print(page,n,flush=True)
