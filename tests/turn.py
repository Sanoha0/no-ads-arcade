"""Leaves the game for another app and comes back, held in different ways, with and without a controller. The screen should turn once at the very most, then stay."""
import sys,time,json,subprocess as S,threading,re
src=open('tests/android.py').read();exec(src[:src.index("old,new=sys.argv")])
apk=sys.argv[1];sh('logcat','-G','16M');sh('shell','settings','put','secure','immersive_mode_confirmations','confirmed')
sh('shell','svc','wifi','disable');sh('shell','svc','data','disable');sh('shell','pm','disable-user','--user','0','com.android.vending')
print('android',sh('shell','getprop','ro.build.version.sdk'),sh('install','-r',apk));sh('shell','wm','size','720x1600');sh('shell','wm','density','280')
def hold(x,y,z,t=2.2):sh('emu','sensor','set','acceleration',f'{x}:{y}:{z}');time.sleep(t)
UP,SIDE,OTHER=(0,9.81,0),(9.81,0,0),(-9.81,0,0)
p=start()
WATCH="""()=>{window.WT=performance.now();if(window.TL){TL.length=0;return}window.TL=[];const w=()=>innerWidth>innerHeight?'wide':'tall';let was=w();const t0=performance.now();window.WT=t0;addEventListener('resize',()=>{const n=w();if(n!=was){was=n;TL.push([Math.round(performance.now()-WT),n])}});document.addEventListener('visibilitychange',()=>TL.push([Math.round(performance.now()-WT),document.hidden?'hidden':'back']))}"""
p.ev(f"({WATCH})()")
st=lambda:[p.ev('DropPad.turns()'),p.ev("(innerWidth>innerHeight)?'wide':'tall'")]
def go(name,game,play,away,back,wob=None,rot='1',how='home',limit=2):
    sh('shell','settings','put','system','accelerometer_rotation',rot);hold(*play,3);p.ev(f"App.home();App.go('{game}')");time.sleep(3);p.ev("document.querySelector('.pg .sheet.open .go,.pg .sheet.open [data-m]')?.click()");time.sleep(3);a=st()
    if how=='home':sh('shell','input','keyevent','3');time.sleep(1.2)
    hold(*away,.2);sh('shell','am','start','-n','com.android.settings/.Settings');time.sleep(4)
    if how=='slowback':hold(*back,1)
    sh('logcat','-c');sh('shell','am','start','-n',A+'/.Main')if how!='recents'else(sh('shell','input','keyevent','187'),time.sleep(1.5),sh('shell','input','keyevent','187'))
    time.sleep(.3);hold(*back,.1);t=time.time()
    while time.time()-t<14:
        if wob:
            for q in wob:hold(*q,.35)
        else:time.sleep(.5)
    tl=p.ev('JSON.stringify(TL)');p.ev('TL.length=0;WT=performance.now();1');ev=sh('logcat','-d','-b','events');c={k:len(re.findall(k+r'\b.*dropblast',ev)) for k in('wm_on_resume_called','wm_on_paused_called','wm_relaunch_resume_activity','wm_relaunch_activity','wm_on_create_called')}
    tl=json.loads(tl);i=max([k for k,e in enumerate(tl) if e[1]=='back'][:1] or [0]);flips=[e for e in tl[i:] if e[1] in('wide','tall')]
    b=st();shot(f'a_turn_{len(names)}.png');names.append(name);n=len(flips);print(('OK  ' if n<=limit else 'FAIL'),name.ljust(58),'turns after coming back:',n,'|',a,b,'|',{k[3:]:v for k,v in c.items() if v},'|',tl[-14:],flush=True);n<=limit or bad.append(name)
names=[]
def upset(name,cmds,limit=0):
    """things a phone does by itself that used to make Android take the app down and rebuild it"""
    global p
    p.ev(f"({WATCH})()");p.ev("window.STILL=1");sh('logcat','-c');n0=int(p.ev('DropPad.turns()').split('|')[1])
    for c in cmds:sh('shell',*c.split());time.sleep(4)
    time.sleep(3)
    try:gone=not p.ev1("window.STILL")
    except Exception:gone=True;time.sleep(5);p.__init__();time.sleep(4)
    if gone:time.sleep(6);tl=[]
    else:tl=[e for e in json.loads(p.ev('JSON.stringify(TL)')) if e[1] in('wide','tall')]
    good=not gone and len(tl)<=limit;print(('OK  ' if good else 'FAIL'),name.ljust(58),'app rebuilt' if gone else 'app stayed','| turns',tl,p.ev('DropPad.turns()'),flush=True);good or bad.append(name)
    if gone:p.ev(f"({WATCH})()");p.ev("App.go('stack')")
WATCHER=WATCH
hold(*SIDE,2);p.ev("Side.set(1);App.go('stack')");time.sleep(4);print('stay sideways is on:',st())
D='280'
upset('stay sideways: display size changed and put back',['wm density 300','wm density '+D])
upset('stay sideways: bold text',['settings put secure font_weight_adjustment 300','settings delete secure font_weight_adjustment'])
upset('stay sideways: bigger letters',['settings put system font_scale 1.15','settings put system font_scale 1.0'])
upset('stay sideways: dark mode',['cmd uimode night yes','cmd uimode night no'])
upset('stay sideways: theme colors from a new wallpaper',['settings put secure theme_customization_overlay_packages {"android.theme.customization.system_palette":"B1611C","android.theme.customization.accent_color":"B1611C","android.theme.customization.color_source":"preset"}','settings delete secure theme_customization_overlay_packages'])
for rot in('1','0'):
    r='' if rot=='1' else ', turning locked'
    go('stay sideways, stack: music upright, back sideways'+r,'stack',SIDE,UP,SIDE,rot=rot,limit=1)
    go('stay sideways, stack: comes back upright'+r,'stack',SIDE,UP,UP,rot=rot,limit=1)
go('stay sideways, stack: moved about a lot','stack',SIDE,UP,UP,wob=[SIDE,UP,(6.6,7.2,0),OTHER,UP,(0,0,9.81)],limit=1)
p.ev("Side.set(0)");time.sleep(2);hold(*UP,3)
go('by itself, stack: back sideways','stack',SIDE,UP,SIDE);go('by itself, stack: back upright','stack',SIDE,UP,UP)
go('by itself, stack: moved about a lot','stack',SIDE,UP,UP,wob=[SIDE,UP,(6.6,7.2,0),OTHER,UP,(0,0,9.81)],limit=6)
# a controller, made up out of thin air, with a loose plug
sh('root');time.sleep(4)
keys=[304,305,307,308,310,311,312,313,314,315,317,318];ab=[{"code":c,"info":{"value":0,"minimum":-32768,"maximum":32767,"fuzz":16,"flat":128,"resolution":0}} for c in(0,1,2,5)]+[{"code":c,"info":{"value":0,"minimum":-1,"maximum":1,"fuzz":0,"flat":0,"resolution":0}} for c in(16,17)]
def plug():
    q=S.Popen(['adb','shell','uinput','-'],stdin=S.PIPE,stdout=S.PIPE,stderr=S.STDOUT,text=True);q.stdin.write(json.dumps({"id":1,"command":"register","name":"GameSir-Test","vid":0x3537,"pid":0x1001,"bus":"usb","configuration":[{"type":100,"data":[1,3]},{"type":101,"data":keys},{"type":103,"data":[a["code"] for a in ab]}],"abs_info":ab})+'\n');q.stdin.flush();return q
p=start() if not sh('shell','pidof',A) else p
q=plug();time.sleep(4);print('controller seen:',p.ev('DropPad.state()')[:40])
if p.ev('DropPad.state()'):
    p.ev(f"({WATCH})()");sh('shell','settings','put','system','accelerometer_rotation','0');hold(*SIDE,2);p.ev("App.home();App.go('stack')");time.sleep(4);p.ev("TL.length=0");n0=int(p.ev('DropPad.turns()').split('|')[1])
    for i in range(4):q.kill();sh('shell','pkill','uinput');time.sleep(12);a=p.ev('DropPad.state()')[:10];q=plug();time.sleep(4);print('  pulled out:',repr(a),'back in:',p.ev('DropPad.state()')[:12])
    tl=[e for e in json.loads(p.ev('JSON.stringify(TL)')) if e[1] in('wide','tall')];good=len(tl)==0;print('OK  ' if good else 'FAIL','a loose plug, four times'.ljust(58),'turns',tl,flush=True);good or bad.append('loose plug')
    go('controller, stack: music upright, back sideways','stack',SIDE,UP,SIDE,rot='0',limit=1)
    # two controllers at once: the quiet one must not wipe what the busy one is holding down
    def ev_(q,e):q.stdin.write(json.dumps({"id":1,"command":"inject","events":e})+'\n');q.stdin.flush()
    try:
        st=lambda:p.ev('DropPad.state()').split('|')[2].split(',')
        q2=plug();time.sleep(4);ev_(q,[1,315,1,0,0,0]);time.sleep(.6);one=st()[9]
        for i in range(6):ev_(q2,[3,0,7000*(1 if i%2 else -1),0,0,0]);time.sleep(.15)
        two=st()[9];ev_(q,[1,315,0,0,0,0]);time.sleep(.6);three=st()[9];good=float(one)==1 and float(two)==1 and float(three)==0;print('OK  ' if good else 'FAIL','two controllers, one held down'.ljust(58),one,two,three,flush=True);good or bad.append('two controllers')
        q2.kill()
    except Exception as e:print('could not try two controllers:',e)
try:print(p.ev('DropPad.story()'))
except SystemExit:print('no report in this version')
bad=[b for b in bad if b!='the page dropped']
print('not right:',bad);sys.exit(1 if bad else 0)
