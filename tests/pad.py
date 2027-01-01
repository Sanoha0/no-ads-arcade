"""A made up GameSir, plugged into a real Android. Triggers have to stay down for as long as they're held, and let go when they're let go, whatever the sticks are doing."""
import sys,time,json,subprocess as S
src=open('tests/android.py').read();exec(src[:src.index("old,new=sys.argv")])
apk=sys.argv[1];sh('shell','settings','put','secure','immersive_mode_confirmations','confirmed');sh('shell','svc','wifi','disable');sh('shell','svc','data','disable');sh('shell','pm','disable-user','--user','0','com.android.vending')
print('android',sh('shell','getprop','ro.build.version.sdk'),sh('install','-r',apk));sh('root');time.sleep(5)
KEYS=[304,305,307,308,310,311,312,313,314,315,317,318]
def plug(trig=True,name='GameSir-Test'):
    ab=[dict(code=c,info=dict(value=0,minimum=-32768,maximum=32767,fuzz=16,flat=128,resolution=0)) for c in(0,1,2,5)]+([dict(code=c,info=dict(value=0,minimum=0,maximum=255,fuzz=0,flat=0,resolution=0)) for c in(9,10)] if trig else [])+[dict(code=c,info=dict(value=0,minimum=-1,maximum=1,fuzz=0,flat=0,resolution=0)) for c in(16,17)]
    q=S.Popen(['adb','shell','uinput','-'],stdin=S.PIPE,stdout=S.PIPE,stderr=S.STDOUT,text=True);q.stdin.write(json.dumps({"id":1,"command":"register","name":name,"vid":0x3537,"pid":0x1001,"bus":"usb","configuration":[{"type":100,"data":[1,3]},{"type":101,"data":KEYS},{"type":103,"data":[a["code"] for a in ab]}],"abs_info":ab})+'\n');q.stdin.flush();return q
def unplug(q):q.kill();sh('shell','pkill','uinput');time.sleep(12)
class Say:
    def __init__(s,q):s.q=q;s.l=[];s.k=0
    def e(s,*ev):
        o=[]
        for c,a,b in ev:o+=[c,a,b]
        s.l.append(json.dumps({"id":1,"command":"inject","events":o+[0,0,0]}));return s
    def d(s,ms):s.l.append(json.dumps({"id":1,"command":"delay","duration":ms}));return s
    def stir(s,ms,every=4):
        import math
        for _ in range(ms//every):s.k+=1;s.e((3,0,int(30000*math.sin(s.k*.13))),(3,1,int(9000*math.cos(s.k*.31)))).d(every)
        return s
    def go(s):s.q.stdin.write('\n'.join(s.l)+'\n');s.q.stdin.flush();s.l=[]
# the right stick is the flag: pushed right while the trigger is really down, left while it's really up
REC="""()=>{window.PR=[];if(window.PRon)return;window.PRon=1;const f=()=>{const s=DropPad.state();if(s){const[,a,b]=s.split('|'),A=a.split(',').map(Number),B=b.split(',').map(Number);PR.push([performance.now(),A[2],B[6],B[7],B[0],A[0]])}setTimeout(f,25)};f()}"""
def look(i):
    r=p.ev('JSON.stringify(PR)');r=json.loads(r);worst={'stuck':0,'dropped':0};n={'stuck':0,'dropped':0};run=None
    for k,q in enumerate(r):
        kind='dropped' if q[1]>.5 and q[i]<.4 else 'stuck' if q[1]<-.5 and q[i]>.4 else None
        if kind and run and run[0]==kind:worst[kind]=max(worst[kind],q[0]-run[1])
        elif kind:run=[kind,q[0]]
        else:run=None
        if kind:n[kind]+=1
    return len(r),n,{k:round(v) for k,v in worst.items()}
p=start();fails=[]
def check(name,i,limit=60):
    n,c,w=look(i);good=n>40 and w['stuck']<=limit and w['dropped']<=limit;print('OK  ' if good else 'FAIL',name.ljust(52),f"looks {n} | let go too late, worst {w['stuck']} ms ({c['stuck']}) | lost while held, worst {w['dropped']} ms ({c['dropped']})",flush=True);good or fails.append(name)
q=plug();time.sleep(4);s=Say(q);s.e((3,2,-30000)).stir(300).go();time.sleep(1);print('controller:',p.ev('DropPad.state()')[:60])
for name,ax,key,i in(('R2, pulled and let go while steering',9,313,3),('L2, pulled and let go while steering',10,312,2)):
    p.ev(f'({REC})()')
    for _ in range(8):s.e((3,2,30000),(3,ax,235),(1,key,1)).stir(700).e((3,2,-30000),(3,ax,0),(1,key,0)).stir(900)
    s.go();time.sleep(15);check(name,i)
p.ev(f'({REC})()');s.e((3,2,30000),(3,10,235),(1,312,1)).stir(9000).e((3,2,-30000),(3,10,0),(1,312,0)).stir(600).go();time.sleep(11);check('L2, held for nine seconds while steering',2)
p.ev(f'({REC})()');s.e((3,0,0),(3,1,0)).e((3,2,30000),(3,10,235),(1,312,1)).d(6000).e((3,2,-30000),(3,10,0),(1,312,0)).d(800).go();time.sleep(8);check('L2, held for six seconds, nothing else moving',2)
# so far the phone was busy drawing, which is when 6.6 kept the gas on. from here on it's quiet
p.ev("document.body.style.display='none';window.requestAnimationFrame=()=>0;1")
# A, tapped for three thousandths of a second
p.ev(f'({REC})()')
for _ in range(20):s.e((1,304,1)).d(3).e((1,304,0)).stir(220)
s.go();time.sleep(6);r=json.loads(p.ev('JSON.stringify(PR)'));e=sum(1 for a,b in zip(r,r[1:]) if b[4]>.5 and a[4]<.5);good=e>=19;print('OK  ' if good else 'FAIL','A, twenty very quick taps while steering'.ljust(52),f'seen {e} of 20',flush=True);good or fails.append('taps')
# one that only has buttons for triggers, and turns up twice
unplug(q);print('unplugged:',repr(p.ev('DropPad.state()')[:20]));q=plug(False);time.sleep(5);print('back in:',p.ev('DropPad.state()')[:30]);q2=plug(False,'GameSir-Test again');time.sleep(5);print(sh('shell','dumpsys','input')[:1] and [l.strip() for l in sh('shell','dumpsys','input').splitlines() if 'GameSir' in l][:6]);s=Say(q);z=Say(q2);s.e((3,2,-30000)).stir(200).go();time.sleep(1);p.ev(f'({REC})()')
s.e((3,2,30000),(1,312,1)).d(3200).stir(3000).e((3,2,-30000),(1,312,0)).stir(700).go();z.d(3150).stir(3000).go();time.sleep(8);check('L2 is just a button, and the controller shows up twice',2)
try:print(p.ev('DropPad.story()')[-900:])
except SystemExit:pass
print('not right:',fails);sys.exit(1 if fails else 0)
