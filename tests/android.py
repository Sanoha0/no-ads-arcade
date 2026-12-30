"""Puts the real app on a real Android system: old version first, then this one over it. Saves must stay, every game and sound must open,
and a link from the website must bring its saves in."""
import subprocess as S,sys,time,json,re,urllib.request,websocket
sh=lambda *a:S.run(['adb',*a],capture_output=True,text=True,timeout=60).stdout.strip()
A='com.dropblast.app';bad=[]
class Page:
    def __init__(s):
        for _ in range(60):
            pid=sh('shell','pidof',A)
            if pid:
                s.pid=pid
                sh('forward','tcp:9333',f'localabstract:webview_devtools_remote_{pid}')
                try:
                    t=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json',timeout=5)) if 'dropblast' in x['url']]
                    if t:s.w=websocket.create_connection(t[0]['webSocketDebuggerUrl'],suppress_origin=True,timeout=120);s.n=0;return
                except Exception as e:s.why=e
            time.sleep(2)
        raise SystemExit(f'FAIL could not look inside the app: {getattr(s,"why","not running")}')
    def ev(s,x):
        try:return s.ev1(x)
        except (websocket.WebSocketException,OSError) as e:
            time.sleep(5);was=s.pid;print('lost the page:',e,'| app was',was,'now',sh('shell','pidof',A));log(was);s.__init__();bad.append('the app restarted' if s.pid!=was else 'the page dropped');return s.ev1(x)
    def ev1(s,x):
        s.n+=1;s.w.send(json.dumps(dict(id=s.n,method='Runtime.evaluate',params=dict(expression=x,awaitPromise=True,returnByValue=True))))
        while 1:
            m=json.loads(s.w.recv())
            if m.get('id')==s.n:
                r=m['result']
                if 'exceptionDetails' in r:raise SystemExit('FAIL '+json.dumps(r['exceptionDetails'])[:600])
                return r['result'].get('value')
def log(pid=''):
    t=sh('logcat','-d','-b','main,system,crash,events').splitlines();pid=str(pid)
    K=('FATAL','AndroidRuntime','am_crash','am_kill','am_proc_died','am_anr','Fatal signal','DEBUG   :','lowmemory','has died','crashpad','tombstone','Force stop','Zygote  : Process')
    print('\n'.join(l[:300] for l in [l for l in t if any(k in l for k in K)][-60:]));print('---- the last of the app');print('\n'.join(l[:300] for l in [l for l in t if pid and f' {pid} ' in l][-50:]))
def shot(n):open(n,'wb').write(S.run(['adb','exec-out','screencap','-p'],capture_output=True).stdout)
def start():
    sh('shell','am','start','-W','-n',A+'/.Main');time.sleep(6);p=Page()
    for _ in range(40):
        if p.ev("!!document.querySelector('.ver')&&document.readyState=='complete'"):return p
        time.sleep(1.5)
    raise SystemExit('FAIL the front page never came')
def ok(w,t,x=''):print('OK  ' if t else 'FAIL',w,x);t or bad.append(w)
old,new=sys.argv[1:];sh('logcat','-G','16M');
# no internet from here on: the app must not need it, and Google's own updates would restart apps in the middle of the test
sh('shell','svc','wifi','disable');sh('shell','svc','data','disable');sh('shell','cmd','connectivity','airplane-mode','enable');sh('shell','pm','disable-user','--user','0','com.android.vending');time.sleep(20)
sh('shell','wm','size','720x1600');sh('shell','wm','density','280');sh('shell','settings','put','secure','immersive_mode_confirmations','confirmed')
print(sh('install',old));p=start();was=p.ev("document.querySelector('.ver').textContent")
p.ev("localStorage.setItem('dropblast-blast-best','4200');localStorage.setItem('dropblast-wild-s',JSON.stringify({v:1,word:'fox',day:9,lit:[1,1,0,0,0],P:{met:{a:1}}}))");time.sleep(3);sh('shell','am','force-stop',A);time.sleep(1)
print(sh('install','-r',new));p=start();now=p.ev("document.querySelector('.ver').textContent");ok('new version over the old one',True,f'{was} to {now}')
ok('saves stayed',p.ev("localStorage.getItem('dropblast-blast-best')")=='4200' and '"fox"' in p.ev("localStorage.getItem('dropblast-wild-s')"));shot('a_home.png')
code=p.ev("(async()=>await App.pack())()");ok('packs its saves',code.startswith('DROP'),len(code))
p.ev("localStorage.setItem('dropblast-blast-best','7')");sh('shell','am','start','-W','-a','android.intent.action.VIEW','-d','noadsarcade://saves/'+code);time.sleep(4)
t=p.ev("document.querySelector('.sheet.open')?.innerText||''");ok('a link from the website opens the app with the saves','Block Blast' in t,t.replace('\n',' | ')[:200]);shot('a_link.png')
# deleted, then installed again: Android takes the app's own saves away. the copy in Downloads has to be there, be offered, and work
ls=lambda:sh('shell','ls -la "/sdcard/Download/No Ads Arcade/"')
p.ev("document.querySelector('.sheet.open [data-s=mput]')?.click()");time.sleep(2);p.ev("Auto.stale()");time.sleep(4);l=ls();print(l);w=p.ev("DropPad.spare()");ok('the spare copy was read back',w.startswith('Downloads|'),w);ok('and one for today',len(re.findall(r'saves \d{4}-\d\d-\d\d\.txt',l))==1);print(sh('uninstall',A));print(sh('install',new));p=start();time.sleep(4)
t=p.ev("document.querySelector('.sheet.open')?.innerText||''");ok('a fresh install asks if you played before','Played before' in t,t[:60]);shot('a_again.png');print(ls())
import re
def tap(w):
    for _ in range(8):
        sh('shell','uiautomator','dump','/sdcard/u.xml');x=sh('shell','cat','/sdcard/u.xml');m=[q for q in re.findall(r'<node[^>]*>',x) if re.search(w,q)]
        if m:
            b=list(map(int,re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',m[0]).groups()));sh('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2));return True
        time.sleep(1.5)
    return False
b=p.ev("(()=>{const r=document.querySelector('.sheet.open [data-s=mfile]').getBoundingClientRect(),d=devicePixelRatio;return[(r.x+r.width/2)*d,(r.y+r.height/2)*d+Math.max(0,1600-innerHeight*d)]})()")
sh('shell','input','tap',str(int(b[0])),str(int(b[1])));time.sleep(4);shot('a_pick.png');ok('the file list opens on the right folder',tap('text="saves.txt"'));time.sleep(4);t=p.ev("document.querySelector('.sheet.open')?.innerText||''");shot('a_back.png');ok('the saves are in it','Emberwood' in t and 'Block Blast' in t,t.replace('\n',' | ')[:160])
p.ev("document.querySelector('.sheet.open [data-s=mput]').click()");time.sleep(2);ok('and they come back',p.ev("localStorage.getItem('dropblast-blast-best')")=='4200' and '"fox"' in (p.ev("localStorage.getItem('dropblast-wild-s')") or ''));print(ls())
# the screen: a phone held at a slant, or lying down, must not keep turning. a real turn must still work
def hold(x,y,z,t=2.2):sh('emu','sensor','set','acceleration',f'{x}:{y}:{z}');time.sleep(t)
wide=lambda:p.ev('innerWidth>innerHeight')
turns=lambda:int(p.ev('DropPad.turns()').split('|')[1])
sh('shell','settings','put','system','accelerometer_rotation','1');hold(0,9.81,0,5);n=turns();a=wide()
for i in range(8):hold(6.6,7.2,0,.5);hold(0,9.81,0,.5)
for i in range(8):hold(7,1,6.8,.35);hold(1,7,6.8,.35)
hold(0,9.81,0,3);b=wide();ok('shaking and tilting does not turn the screen',not a and not b and turns()<=n+1,f'{turns()-n} turns')
hold(9.81,0,0,5);c=wide();n=turns();hold(0,0,9.81,3);hold(2,2,9.4,2);d=wide();ok('turning it sideways does, and it stays that way lying down',c and d and turns()==n,p.ev('DropPad.turns()'));shot('a_side.png')
p.ev('Side.set(2)');time.sleep(3);e=wide();hold(9.81,0,0,4);ok('stay upright stays upright',not e and not wide());p.ev('Side.set(1)');time.sleep(3);hold(0,9.81,0,4);ok('stay sideways stays sideways',wide());p.ev('Side.set(0)');time.sleep(3);ok('and by itself follows the phone again',not wide(),p.ev('DropPad.turns()'))
J='/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z';r=p.ev(f"DropPad.photo('test-1.jpg','{J}')");time.sleep(1);l=sh('shell','ls "/sdcard/Pictures/No Ads Arcade/"');ok('photo mode saves to the gallery',r is True and 'test-1.jpg' in l,l)
sh('shell','am','force-stop',A);time.sleep(1);p=start()
p.ev(open('tests/probe.js').read().replace("addEventListener('load',()=>","(f=>f())(()=>").replace("console.log(t)","window.PROBED=t"))
t=''
for i in range(90):
    time.sleep(4);u=p.ev('window.PROBED||""')
    if u!=t:t=u;print(i*4,'s',t[-150:],flush=True)
    if i==9:shot('a_game.png')
    if '"done":1' in t or 'stopped' in t:break
shot('a_wild.png');print(t);r=json.loads(t[6:]);a,b=r['sounds'].split(' of ')
ok('every game opens',r['games']==8 and len(r['open'])==8 and not any('?' in x for x in r['open']));ok('every sound opens',a==b,r['sounds']);ok('no errors',not r['err'],r['err'])
print(p.ev("navigator.userAgent"));print('not right:',bad) if bad else print('OK   all of it');bad and log(p.pid);sys.exit(1 if bad else 0)
