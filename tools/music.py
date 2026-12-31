# The game's own music, written here as notes and played by small instruments made of arithmetic. Nothing is sampled from a recording.
# python tools/music.py [menu calm beat intro]  ->  dist/m/n-*.mp3   (needs numpy, scipy and ffmpeg)
import numpy as np, scipy.signal as sg, subprocess, sys, os, io, wave
SR=44100; rng=np.random.default_rng(7); TAU=2*np.pi
OUT=os.path.join(os.path.dirname(__file__),'..','dist','m')
def hz(n): return 440*2**((n-69)/12)
N={'C':0,'Cs':1,'D':2,'Eb':3,'E':4,'F':5,'Fs':6,'G':7,'Gs':8,'A':9,'Bb':10,'B':11}
def nn(s): return 12*(int(s[-1])+1)+N[s[:-1]]
class Tape:
    # time runs in a ring: what rings on past the end is heard at the start, so the loop has no seam
    def __init__(s,sec): s.n=int(round(sec*SR)); s.d=np.zeros((s.n,2)); s.w=np.zeros((s.n,2))
    def put(s,t,x,g=1,pan=0,wet=.3):
        a=int(round(t*SR)); m=len(x); L=np.cos((pan+1)*np.pi/4)*g; R=np.sin((pan+1)*np.pi/4)*g; i=(np.arange(m)+a)%s.n
        y=np.stack([x*L,x*R],1)
        if m<=s.n: s.d[i]+=y; s.w[i]+=y*wet
        else: np.add.at(s.d,i,y); np.add.at(s.w,i,y*wet)
    def mix(s,sec=4.2,bright=5200,dry=1):
        m=int(sec*SR); t=np.arange(m)/SR; out=s.d*dry
        for c in (0,1):
            ir=rng.standard_normal(m)*np.exp(-t*6.9/sec); k=np.exp(-t*3.2)
            lo=sg.lfilter(*sg.butter(1,1500/(SR/2)),ir); hi=sg.lfilter(*sg.butter(1,bright/(SR/2)),ir); ir=lo*(1-k)+hi*k
            ir=sg.lfilter(*sg.butter(1,170/(SR/2),'high'),ir); ir[:int(.028*SR)]*=np.linspace(0,1,int(.028*SR))**2; ir/=np.sqrt((ir**2).sum())
            y=sg.oaconvolve(s.w[:,c],ir); k=0
            while k<len(y): z=y[k:k+s.n]; out[:len(z),c]+=z; k+=s.n
        return out
def env(m,a,r,p=1.5):
    e=np.ones(m); A=min(m,int(a*SR)); R=min(m,int(r*SR)); e[:A]=np.sin(np.linspace(0,np.pi/2,A))**2; e[m-R:]*=np.linspace(1,0,R)**p; return e
def pluck(f,sec,b=.5,soft=.35):   # a gut or metal string
    m=int(sec*SR); d=SR/f; L=int(d); fr=d-L-.5
    while fr<0: L-=1; fr+=1
    x=np.zeros(m); q=rng.uniform(-1,1,L); q=sg.lfilter([1-soft],[1,-soft],q); pk=int(L*.18)+1; q=q-np.roll(q,pk); x[:L]=q
    rho=.5**(1/(f*(.55+2.6*(1-b))*sec/2)); rho=min(rho,.9993); h=b*.5
    # y[n]=x[n]+rho*((1-h)*y[n-L]+h*y[n-L-1]) with a small fraction of a sample for the pitch
    c0=(1-h)*(1-fr); c1=(1-h)*fr+h*(1-fr); c2=h*fr; a=np.zeros(L+3); a[0]=1; a[L]=-rho*c0; a[L+1]=-rho*c1; a[L+2]=-rho*c2
    y=np.zeros(m+L+3); O=L+3
    for i in range(0,m,L): e=min(m,i+L); j=np.arange(i,e)+O; y[j]=x[i:e]+rho*(c0*y[j-L]+c1*y[j-L-1]+c2*y[j-L-2])
    y=y[O:]; y*=np.minimum(1,(m-np.arange(m))/(SR*.08)); return y/np.abs(y).max()
def memo(fn,ways=1):
    # the same note is worked out once (or a few ways, so it does not sound like a machine) and played again
    C={}
    def g(*a,**k):
        q=(repr(a),repr(sorted(k.items())),rng.integers(ways))
        if q not in C: C[q]=fn(*a,**k)
        return C[q]
    return g
def harp(f,s=3.4): return pluck(f,s,.42,.55)
def lute(f,s=2.0):
    y=pluck(f,s,.55,.22); y+=.35*pluck(f*2.003,s,.6,.2); b,a=sg.iirpeak(620/(SR/2),1.2); return (y+.6*sg.lfilter(b,a,y))*.6
def glide(notes,sec,port=.09):    # notes: (start, midi)
    m=int(sec*SR); f=np.zeros(m); t=np.arange(m)/SR; cur=notes[0][1]; p=np.full(m,float(cur))
    for a,n in notes[1:]:
        u=np.clip((t-a+port*.4)/port,0,1); u=u*u*(3-2*u); p=p+(n-cur)*u; cur=n
    return p
FORM={'a':[(850,110,1),(1220,120,.55),(2850,170,.25),(3700,220,.16)],'o':[(480,90,1),(860,100,.42),(2750,170,.10),(3500,220,.07)],'u':[(360,80,1),(760,90,.22),(2650,170,.05),(3400,220,.04)]}
MALE={'a':[(650,90,1),(1080,100,.55),(2450,150,.22),(3200,200,.12)],'o':[(420,80,1),(760,90,.42),(2400,150,.08),(3100,200,.05)]}
def sing(notes,sec,vow='a',to=None,male=0,vib=5.3,depth=.26,breath=.02,a=.22,r=.7,seed=0):
    g=np.random.default_rng(seed); m=int(sec*SR); t=np.arange(m)/SR; p=glide(notes,sec,.14)
    on=np.clip((t-.45)/.8,0,1); wob=np.interp(t,np.arange(0,sec+1,.23),g.normal(0,.05,len(np.arange(0,sec+1,.23))))
    vr=vib*(1+.05*np.sin(TAU*.37*t+seed)); p=p+depth*on*np.sin(TAU*np.cumsum(vr)/SR+seed)+wob-.55*np.exp(-t*16)
    f=440*2**((p-69)/12); ph=TAU*np.cumsum(f)/SR; F=(MALE if male else FORM); A=F[vow]; B=F[to or vow]; y=np.zeros(m); top=int(min(26,9000/f.min()))
    co=np.arange(0,m+256,256); fc0=f[np.minimum(co,m-1)]; u=np.clip(co/m,0,1); ti=np.arange(m)  # the throat moves slowly: work it out every 256 samples
    for k in range(1,top+1):
        fk=fc0*k; amp=0
        for (fa,ba,ga),(fb,bb,gb) in zip(A,B):
            fc=fa+(fb-fa)*u; bw=(ba+(bb-ba)*u)*1.25; gg=ga+(gb-ga)*u; amp=amp+gg/(1+((fk-fc)/bw)**2)
        amp=(amp+.03)*k**-.75; amp=amp+(.75 if k==1 else .12 if k==2 else 0)*(1 if not male else .3); y+=np.interp(ti,co,amp)*np.sin(k*ph+g.uniform(0,6))
    n=g.standard_normal(m); bb,aa=sg.butter(2,[1200/(SR/2),6500/(SR/2)],'band'); y+=breath*8*sg.lfilter(bb,aa,n)*(1+.4*np.sin(ph))
    y*=env(m,a,r)*(1+.08*on*np.sin(TAU*vib*t)); return y/np.abs(y).max()
def choir(n,sec,vow='o',male=1,k=6,a=.9,r=1.4):
    y=0
    for i in range(k): y=y+sing([(0,n+rng.normal(0,.09))],sec,vow,male=male,vib=4.6+rng.random()*1.2,depth=.16,a=a*(1+rng.random()*.4),r=r,seed=100+i+n)
    return y/np.abs(y).max()
def bowed(n,sec,a=.5,r=.9,cut=2400,k=7,dig=0):
    m=int(sec*SR); t=np.arange(m)/SR; y=np.zeros(m)
    for i in range(k):
        f=hz(n+rng.normal(0,.055))*2**(.10/12*np.sin(TAU*(4.7+rng.random())*t+rng.random()*6)*np.clip(t/.6,0,1)); q=(np.cumsum(f)/SR+rng.random())%1; dt=f/SR; s=2*q-1; b=np.zeros(m); l=q<dt; u=q[l]/dt[l]; b[l]=u+u-u*u-1; h=q>1-dt; u=(q[h]-1)/dt[h]; b[h]=u*u+u+u+1; y+=s-b
    b1,a1=sg.butter(2,min(cut,18000)/(SR/2)); y=sg.lfilter(b1,a1,y)
    for fr,qf,g in ((280,2.2,.5),(480,2.5,.35),(1150,2,.25)):
        bb,aa=sg.iirpeak(fr/(SR/2),qf); y+=g*sg.lfilter(bb,aa,y)
    y*=env(m,a,r)*(1+dig*np.exp(-t*14)); return y/np.abs(y).max()
def flute(notes,sec,a=.09,r=.35,seed=3):
    g=np.random.default_rng(seed); m=int(sec*SR); t=np.arange(m)/SR; p=glide(notes,sec,.07); on=np.clip((t-.35)/.7,0,1); p=p+.20*on*np.sin(TAU*4.9*t)-.5*np.exp(-t*30); f=440*2**((p-69)/12); ph=TAU*np.cumsum(f)/SR
    y=np.sin(ph)+.32*np.sin(2*ph+.4)+.13*np.sin(3*ph+1)+.05*np.sin(4*ph); n=g.standard_normal(m); bb,aa=sg.butter(2,[700/(SR/2),5200/(SR/2)],'band'); n=sg.lfilter(bb,aa,n); y+=n*(.22+.8*np.exp(-t*22)); y*=env(m,a,r)*(1-.12*on*np.cos(TAU*4.9*t)); return y/np.abs(y).max()
def horn(n,sec,a=.05,r=.25): # the reed: horanewa
    m=int(sec*SR); t=np.arange(m)/SR; f=hz(n)*2**(.35/12*np.clip(t/.3,0,1)*np.sin(TAU*5.8*t)-.8/12*np.exp(-t*20)); ph=np.cumsum(f)/SR; y=sum(np.sin(TAU*ph*k)*g for k,g in ((1,.5),(2,.8),(3,1),(4,.8),(5,.55),(6,.4),(7,.28),(8,.18),(9,.1))); y*=env(m,a,r); return y/np.abs(y).max()
def skin(f,sec=.6,dec=.18,bend=.35,click=.4,drive=1.4,cf=2500,modes=((1,1),(1.5,.5),(1.98,.35),(2.44,.2))):
    m=int(sec*SR); t=np.arange(m)/SR; b=1+bend*np.exp(-t*34); y=np.zeros(m)
    for i,(k,g) in enumerate(modes): y+=g*np.sin(TAU*np.cumsum(f*k*b)/SR+rng.random())*np.exp(-t/(dec/(1+i*.55)))
    n=sg.lfilter(*sg.butter(1,cf/(SR/2)),rng.standard_normal(m))*np.exp(-t*95)*click*2.4; y=np.tanh((y+n)*drive); y*=np.minimum(1,(m-np.arange(m))/(SR*.03)); return y/np.abs(y).max()
def bronze(sec,dec):
    m=int(sec*SR); t=np.arange(m)/SR; y=sum(np.sin(TAU*f*t+rng.random()*6)*np.exp(-t/(dec/(1+i*.22)))/(1+i*.18) for i,f in enumerate((1870,2310,3170,4120,5230,6410,7790,9100))); y+=sg.lfilter(*sg.butter(1,6000/(SR/2),'high'),rng.standard_normal(m))*np.exp(-t/dec*2.4)*.8; return y/np.abs(y).max()
DR={}
def dr(k):
    if k not in DR:
        DR[k]=[{'B':lambda:skin(52,1.7,.52,.7,.30,1.9,900),'b':lambda:skin(78,1.0,.30,.5,.35,1.7,1300),'D':lambda:skin(112,.6,.2,.35,.35,1.5),'J':lambda:skin(372,.45,.15,.06,.5,1.2,5200,((1,1),(2.01,.55),(3.02,.3),(4.05,.12))),'T':lambda:skin(228,.25,.055,.2,1.1,1.5,6500),'n':lambda:skin(505,.14,.03,.05,.7,1.1,7000),'a':lambda:skin(296,.2,.05,.1,1.2,1.2,8000),'e':lambda:skin(402,.18,.04,.1,1.3,1.2,9000),'c':lambda:bronze(.2,.045),'C':lambda:bronze(1.6,.45)}[k]() for _ in range(3)]
    return DR[k][rng.integers(3)]
def beat(T,t0,step,pat,g,pan=0,wet=.18,acc=None):
    i=0
    for ch in pat:
        if ch in ' |': continue
        if ch!='.': T.put(t0+i*step+rng.normal(0,.0035),dr(ch),g*(rng.uniform(.82,1.05))*(1.15 if i%4==0 else 1),pan,wet)
        i+=1
def fin(x,peak=.89,lift=1.6):
    x=sg.sosfilt(sg.butter(2,32/(SR/2),'high',output='sos'),np.concatenate([x,x]),axis=0)[len(x):]; x=x/np.abs(x).max(); x=np.tanh(x*lift)/np.tanh(lift); return x/np.abs(x).max()*peak
def save(name,x,loop=1,kb=128):
    pad=int(.12*SR)
    if loop: x=np.concatenate([x[-pad:],x,x[:pad]])
    q=(np.clip(x,-1,1)*32767).astype('<i2'); f=os.path.join(OUT,name+'.wav'); w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(q.tobytes()); w.close()
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-c:a','libmp3lame','-b:a',f'{kb}k',os.path.join(OUT,name+'.mp3')],check=True); os.remove(f); print(name,round(len(x)/SR,2),'s',flush=True)
harp,lute,bowed,choir=memo(harp,2),memo(lute,2),memo(bowed),memo(choir)
# ---------------------------------------------------------------- the piece: 62 beats a minute, D minor, with the flat second of the old temple songs
BT=60/62; BAR=4*BT
CH=[('D2',['D3','A3','D4','F4']),('Bb1',['Bb2','F3','D4','F4']),('G1',['G2','D3','Bb3','D4']),('A1',['A2','E3','A3','C4']),('D2',['D3','A3','D4','F4']),('F1',['F2','C3','A3','C4']),('Eb2',['Eb3','Bb3','Eb4','G4']),('A1',['A2','E3','A3','Cs4'])]
def bass(T,bar,ch,g=.30,len_=1.04): T.put(bar*BAR,bowed(nn(ch[0])+12,BAR*len_,.7,1.1,700,6),g,0,.25); T.put(bar*BAR,bowed(nn(ch[0]),BAR*len_,.8,1.1,380,4),g*.8,0,.1)
def pad(T,bar,ch,g=.12,cut=1700):
    for i,n in enumerate(ch[1]): T.put(bar*BAR,bowed(nn(n),BAR*1.14,1.1,1.5,cut,7),g,(-.55,.4,-.2,.6)[i],.55)
ARP=[0,1,2,3,2,1,2,3]
def arp(T,bar,ch,inst,g=.22,div=8,pan=-.25,wet=.45,up=12,skip=()):
    for i in range(div):
        if i in skip: continue
        n=nn(ch[1][ARP[i%8]])+up; T.put(bar*BAR+i*BAR/div+rng.normal(0,.006),inst(hz(n)),g*(1.2 if i%4==0 else .85+.2*rng.random()),pan+.12*np.sin(i),wet)
# tunes: (bar, beat, [(beat offset, note)...], length in beats)
V1=[(0,1,[(0,'A4'),(1,'D5'),(3,'C5'),(4,'D5')],6.6),(2,0,[(0,'Bb4'),(1.5,'A4'),(2,'G4')],3.6),(3,0,[(0,'A4')],3.8),(4,1,[(0,'D5'),(1,'F5'),(3,'E5'),(3.5,'D5'),(4,'C5')],6.4),(6,0,[(0,'Bb4'),(2,'G4')],3.7),(7,0,[(0,'A4'),(2.5,'Bb4'),(3,'A4')],4.4)]
V2=[(0,0,[(0,'F5'),(2,'E5'),(2.5,'F5'),(3,'A5')],4.6),(1,1,[(0,'G5'),(1,'F5'),(2,'D5')],3.6),(2,1,[(0,'D5'),(.5,'Eb5'),(1,'D5'),(2,'Bb4')],3.4),(3,0,[(0,'C5'),(2,'A4')],3.9),(4,0,[(0,'D5'),(1,'A5'),(3,'G5'),(3.5,'F5')],4.8),(5,1,[(0,'F5'),(1,'E5'),(1.5,'C5')],3.4),(6,0,[(0,'Eb5'),(1.5,'D5'),(2,'Bb4')],3.9),(7,0,[(0,'A4'),(1,'Cs5'),(2,'D5')],5.0)]
FL=[(1,2,[(0,'D5'),(.5,'F5'),(1,'A5')],2.2),(3,2,[(0,'E5'),(.25,'F5'),(.5,'E5'),(1,'C5')],2.2),(5,2,[(0,'C5'),(.5,'F5'),(1,'G5'),(1.5,'A5')],2.4),(7,1,[(0,'A5'),(.5,'G5'),(.75,'F5'),(1,'E5')],2.8)]
def line(T,L,b0,g,kind='v',up=0,pan=0,wet=.8,vow='a',to='o'):
    for j,(b,bt,ns,ln) in enumerate(L):
        q=[(o*BT,nn(n)+up) for o,n in ns]; t=(b0+b)*BAR+bt*BT; s=ln*BT
        x=sing(q,s,vow,to,seed=j+3) if kind=='v' else flute(q,s,seed=j) ; T.put(t,x,g,pan,wet)
        if kind=='v': T.put(t+.021,sing([(a,n+.07) for a,n in q],s,vow,to,seed=j+40,depth=.2),g*.35,pan+.4,wet); T.put(t+.034,sing([(a,n-12) for a,n in q],s,'o','o',seed=j+70,depth=.18),g*.30,pan-.4,wet)
def heart(T,b0,n,g):
    for b in range(n): T.put((b0+b)*BAR,dr('B'),g,0,.4); T.put((b0+b)*BAR+BT*2.5,dr('b'),g*.45,.1,.4); T.put((b0+b)*BAR+BT*3,dr('B'),g*.55,0,.4)
def menu():
    T=Tape(BAR*24)
    for b in range(24): bass(T,b,CH[b%8],.22 if b<8 else .30)
    for b in range(24): arp(T,b,CH[b%8],harp,.24,8,-.2)
    for b in range(4,24):
        if b%8 in (1,3,5,7) or b>15: arp(T,b,CH[b%8],lute,.11,16 if b>15 else 8,.4,.4,12,(0,2,4) if b<=15 else (1,5,9,13))
    for b in range(8,24): pad(T,b,CH[b%8],.07 if b<16 else .115,1500 if b<16 else 2300)
    line(T,V1,0,.44); line(T,FL,8,.17,'f',0,.35,.7); line(T,V1,8,.30,'v',0,-.1); line(T,V2,16,.50)
    for b in range(16,24):
        for n,p in ((CH[b%8][1][0],-.4),(CH[b%8][1][1],.4)): T.put(b*BAR,choir(nn(n),BAR*1.15),.15,p,.7)
        if b%8 in (0,2,4,6): line(T,[(0,0,[(0,CH[b%8][1][2])],7)],b,.05,'v',12,.5)
    heart(T,8,8,.30); heart(T,16,8,.46)
    for b in range(16,24): beat(T,b*BAR,BT/4,'....n...T...n.n.' if b%2 else 'D.....n.T.n...n.',.13,.3,.3); T.put(b*BAR,dr('C'),.045 if b%4 else .10,-.3,.5)
    save('n-menu',fin(T.mix(4.6,5600)),1,144)
def calm():
    T=Tape(BAR*16)
    for b in range(16):
        c=CH[b%8]; bass(T,b,c,.16); pad(T,b,c,.055,1200)
        arp(T,b,c,lute if b%4 in (1,2) else harp,.20,8,-.2,.45,12,(1,4,6,7) if b%2 else (2,3,5))
    line(T,[(0,1,[(0,'A4'),(1,'C5'),(2,'D5')],3.6),(2,1,[(0,'D5'),(.5,'C5'),(1,'Bb4'),(2,'G4')],3.4),(5,0,[(0,'F5'),(1,'E5'),(1.5,'C5'),(2,'D5')],4.2),(7,1,[(0,'E5'),(1,'Cs5'),(1.5,'D5'),(2,'A4')],3.4)],0,.24,'f',0,.2,.75)
    line(T,[(1,0,[(0,'D5'),(1.5,'F5'),(2,'E5')],3.4),(4,1,[(0,'A5'),(1,'G5'),(1.5,'F5'),(2,'D5')],3.8),(6,0,[(0,'Eb5'),(1,'D5'),(2,'Bb4')],3.6)],8,.22,'f',0,.25,.75)
    line(T,[(2,0,[(0,'Bb4'),(2,'A4')],6.5),(6,0,[(0,'G4'),(2,'A4')],7)],8,.12,'v',0,-.3,.9,'u','a')
    for b in range(0,16,2): T.put(b*BAR,dr('B'),.10,0,.5); beat(T,b*BAR+2*BT,BT/4,'..n...n.',.05,.4,.4)
    save('n-calm',fin(T.mix(4.4,4800),.80,1.2),1,112)
def fight():
    # same length, same chords, same clock as the calm piece: the game lets it rise under the other when blades come out
    T=Tape(BAR*16); S=BT/4
    P1=['D.nJ.nT.D.nJT.nn','D.nJ.nT.DnJ.TnJn','D.nJ.nT.D.nJT.nn','DnnJnnTnDnJnTTJJ']; P2=['B..b..B.b..B..b.','B..b..B.b..B.bb.','B..b..B.b..B..b.','B.bB.bB.B.b.bbbb']; TM=['a.baa.b.a.baabab','a.baa.b.aaebaeae']; TM=[x.replace('b','e') for x in TM]
    for b in range(16):
        c=CH[b%8]; t=b*BAR; r=nn(c[0])+12; beat(T,t,S,P2[b%4],.62,0,.22); beat(T,t,S,P1[b%4],.27,-.25,.16); beat(T,t,S,TM[b%2],.13 if b<8 else .18,.4,.14); beat(T,t,S,'c...c...c...c...' if b<8 else 'c.c.c.c.c.c.c.cc',.06,.55,.2)
        if b%4==0: T.put(t,dr('C'),.22,-.4,.5)
        q=[0,0,12,0,0,7,0,12,0,0,12,0,10,7,3 if c[0]!='Eb2' else 4,7]
        for i,k in enumerate(q):
            x=bowed(r+k,S*1.05,.012,.06,1500 if i%4 else 2600,4,.9); T.put(t+i*S,x,.21*(1.25 if i%4==0 else .85),-.15,.14)
        for i in (0,6,12) if b%2==0 else (0,6,10,14): T.put(t+i*S,bowed(r-12,S*2,.01,.2,900,3,1),.16,0,.1)
        for i in ((0,) if b%4<2 else (0,6)):
            for n,p in ((c[1][0],-.45),(c[1][1],.45)): T.put(t+i*S,choir(nn(n),S*5 if i==0 and b%4>1 else S*7,'a',1,6,.03,.3),.20,p,.45)
    HL=[(2,['A4','Bb4','A4','G4'],[0,3,4,8]),(6,['Bb4','A4','G4','A4'],[0,4,6,8]),(10,['D5','Eb5','D5','C5','A4'],[0,3,4,8,12]),(14,['Bb4','C5','D5','Cs5'],[0,4,8,12])]
    for b,ns,at in HL:
        for i,(n,a) in enumerate(zip(ns,at)): e=at[i+1] if i+1<len(at) else at[i]+8; T.put(b*BAR+a*S,horn(nn(n),(e-a)*S*.96),.085,.2,.4)
    for b in range(8,16): pad(T,b,CH[b%8],.05,2600)
    save('n-beat',fin(T.mix(2.4,6500),.89,2.0),1,128)
def intro():
    # 24 seconds for the golden film: a low breath, blows that fall on the cuts, one voice, and the seal
    sec=26; T=Tape(sec+6); D=nn('D2')
    for a,n,l in ((0,'D2',9),(8.0,'Bb1',4.3),(12,'G1',4.3),(16,'D2',10)): T.put(a,bowed(nn(n)+12,l,1.2,1.4,600,6),.30,0,.3); T.put(a,bowed(nn(n),l,1.2,1.4,300,4),.3)
    for a in (4,8,12,16,20): T.put(a,dr('B'),.95,0,.8); T.put(a,dr('b'),.5,0,.6); T.put(a,dr('C'),.16,-.3,.7)
    for a in (6,10,14,18,18.5,19,19.25,19.5,19.75): T.put(a,dr('B'),.5+.02*a,0,.6)
    for i in range(16): T.put(16+i*.25,dr('ae'[i%2]),.05+.018*i,.3,.4)
    T.put(1.2,sing([(0,nn('A4')),(1.4,nn('D5')),(3.2,nn('C5')),(4,nn('D5'))],6.4,'u','a',seed=3),.40,0,1); T.put(8,sing([(0,nn('F5')),(2,nn('E5')),(3,nn('D5'))],4.2,'a','o',seed=5),.42,.1,1); T.put(12,sing([(0,nn('G5')),(1.5,nn('F5')),(2,nn('D5')),(3,nn('Eb5')),(3.4,nn('D5'))],4.4,'a','a',seed=8),.46,-.1,1); T.put(16.2,sing([(0,nn('A5')),(2,nn('G5')),(2.5,nn('F5')),(3.8,nn('D5'))],7.5,'a','o',seed=9),.5,0,1)
    for a,ch in ((8,CH[1]),(12,CH[2]),(16,CH[0]),(20,CH[0])):
        for i,n in enumerate(ch[1]): T.put(a,bowed(nn(n),4.8 if a<20 else 6,.5 if a<20 else .05,1.4,2000,7),.10,(-.5,.4,-.2,.6)[i],.6)
        for n in ch[1][:2]: T.put(a,choir(nn(n),4.6 if a<20 else 6,'o' if a<16 else 'a',1,6,.4 if a<20 else .05,1.4),.15,0,.8)
    for i in range(32): T.put(8+i*.375,harp(hz(nn(CH[1 if i<11 else 2 if i<21 else 0][1][ARP[i%8]])+12)),.13,-.3,.5)
    T.put(20,bronze(6,1.8),.10,0,.8); x=T.mix(5,5600)[:int(sec*SR)]; x[-int(2.5*SR):]*=np.linspace(1,0,int(2.5*SR))[:,None]**1.5; save('n-intro',fin(x),0,144)
def trailer():
    # 47.6 seconds for the trailer, 133.5 beats a minute: slow breath, a rise of drums, silence, and then everything at once
    global BT,BAR
    keep=BT,BAR; BT=60/133.5; BAR=4*BT; S=BT/4; O=.855; sec=47.6; T=Tape(sec+8); C2=[CH[0],CH[1],CH[2],CH[3]]; at=lambda b:O+b*BAR
    for i,(b,n,l) in enumerate(((0,'D2',4),(4,'Bb1',4),(8,'G1',4),(12,'A1',3.6))):
        t=0 if b==0 else at(b); L=l*BAR+(O if b==0 else 0); T.put(t,bowed(nn(n)+12,L,1.0,1.2,650,6),.30,0,.3); T.put(t,bowed(nn(n),L,1.0,1.2,320,4),.3)
        for k,m in enumerate(C2[i][1]): T.put(t,bowed(nn(m),L,1.4,1.4,1500,7),.08,(-.55,.4,-.2,.6)[k],.6)
    T.put(at(4),sing([(0,nn('A4')),(1.8,nn('D5')),(4.2,nn('C5')),(5.2,nn('D5'))],7.0,'u','a',seed=3),.24,0,1); T.put(at(10),sing([(0,nn('F5')),(1.8,nn('E5')),(2.7,nn('D5'))],3.8,'a','o',seed=5),.26,.1,1)
    for b in range(16):
        c=C2[b//4]
        if b<14:
            T.put(at(b),dr('B'),.62+.02*b,0,.7)
            if b%4==0: T.put(at(b),dr('C'),.13,-.3,.7)
        for i in range(8 if b<8 else 16 if b<14 else 0):
            st=8 if b<8 else 16; T.put(at(b)+i*BAR/st,harp(hz(nn(c[1][ARP[i%8]])+12)),.11+.006*b,-.3+.04*i,.5)
        if 6<=b<14: beat(T,at(b),S,'a...e...a...e.e.' if b<10 else 'a.eaa.e.a.eaaeae',.05+.012*(b-6),.4,.2)
        if 10<=b<14: beat(T,at(b),S,'B.....B.b.....b.' if b<13 else 'B..B..B.B.B.BBBB',.42,0,.3)
    for i in range(24): T.put(at(14)+i*BAR/16,dr('Db'[i%2]),.10+.021*i,-.2,.3)            # the roll, then half a bar of nothing
    m=int(BAR*1.5*SR); x=sg.lfilter(*sg.butter(2,[900/(SR/2),5200/(SR/2)],'band'),rng.standard_normal(m))*np.linspace(0,1,m)**3; T.put(at(14),x,.30,0,.3)
    P1=['D.nJ.nT.D.nJT.nn','D.nJ.nT.DnJ.TnJn','D.nJ.nT.D.nJT.nn','DnnJnnTnDnJnTTJJ']; P2=['B..B..B.B..B..b.','B..B..B.B..B.bb.','B..B..B.B..B..b.','B.BB.BB.B.b.bbbb']
    D=[CH[0],CH[0],CH[1],CH[3],CH[0],CH[0],CH[2],CH[3]]
    for j in range(8):
        b=16+j; c=D[j]; t=at(b); r=nn(c[0])+12; beat(T,t,S,P2[j%4],.80,0,.22); beat(T,t,S,P1[j%4],.32,-.25,.16); beat(T,t,S,'aeaaaeaaaeaaaeae',.17,.4,.14); beat(T,t,S,'c.c.c.c.c.c.c.cc',.07,.55,.2)
        for q in (1,3): T.put(t+q*BT,dr('T'),.42,.1,.3); T.put(t+q*BT,dr('D'),.40,-.1,.3)
        if j%2==0: T.put(t,dr('C'),.24,-.4,.5)
        for i,k in enumerate([0,0,12,0,0,7,0,12,0,0,12,0,10,7,3 if c[0] not in('Bb1','G1') else 4,7]): T.put(t+i*S,bowed(r+k,S*1.05,.008,.05,1700 if i%4 else 3000,4,.9),.25*(1.25 if i%4==0 else .85),-.15,.12)
        for i in (0,6): 
            for n,p in ((c[1][1],-.45),(c[1][2],.45)): T.put(t+i*S,choir(nn(n),S*5,'a',1,6,.02,.25),.24,p,.45)
    for b,ns,a in ((16,['D5','F5','E5','D5'],[0,6,10,12]),(18,['Bb4','D5','Cs5','E5'],[0,6,16,24]),(20,['A5','G5','F5','D5'],[0,6,10,12]),(22,['G5','F5','E5','Cs5'],[0,6,16,24])):
        for i,(n,k) in enumerate(zip(ns,a)): e=a[i+1] if i+1<len(a) else a[i]+(8 if i<3 or a[3]>12 else 20); T.put(at(b)+k*S,horn(nn(n),(e-k)*S*.96),.13,.2,.4); T.put(at(b)+k*S,sing([(0,nn(n))],(e-k)*S,'a','a',seed=b+i),.20,-.2,.7)
    for t0,g in ((at(23),1.0),(at(24),1.1)):                                       # the title, and the last word
        for k in 'BBb': T.put(t0,dr(k),.95*g,0,.8)
        T.put(t0,dr('C'),.30,-.3,.8); T.put(t0,bronze(5,1.6),.10,0,.8)
        for n in ('D3','A3','D4','F4','A4'): T.put(t0,choir(nn(n),1.7 if t0<at(24) else 3.2,'a',1,6,.03,1.2),.17,0,.7); T.put(t0,bowed(nn(n),1.7 if t0<at(24) else 3.3,.03,1.2,2600,7),.10,0,.6)
        T.put(t0,bowed(nn('D2'),1.7 if t0<at(24) else 3.4,.02,1.2,500,4),.5,0,.3)
    x=T.mix(3.4,6200)[:int(sec*SR)]; x[-int(1.1*SR):]*=np.linspace(1,0,int(1.1*SR))[:,None]**1.4; BT,BAR=keep
    q=(np.clip(fin(x,.89,1.9),-1,1)*32767).astype('<i2'); f=os.environ['TRAILER_WAV']; w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(q.tobytes()); w.close(); print('trailer',sec)
def trailer2():
    # the long trailer (69.6 s): a breath, the painted story, the rise, silence, 14 bars of everything, the title. 133.5 beats a minute: slow breath, a rise of drums, silence, and then everything at once
    global BT,BAR
    keep=BT,BAR; BT=60/133.5; BAR=4*BT; S=BT/4; O=.855; sec=69.7; T=Tape(sec+8); C2=[CH[0],CH[1],CH[0],CH[2],CH[3],CH[3]]; at=lambda b:O+b*BAR
    for i,(b,n,l) in enumerate(((0,'D2',4),(4,'Bb1',4),(8,'D2',4),(12,'G1',4),(16,'A1',4.6))):
        t=0 if b==0 else at(b); L=l*BAR+(O if b==0 else 0); T.put(t,bowed(nn(n)+12,L,1.0,1.2,650,6),.30,0,.3); T.put(t,bowed(nn(n),L,1.0,1.2,320,4),.3)
        for k,m in enumerate(C2[i][1]): T.put(t,bowed(nn(m),L,1.4,1.4,1500,7),.08,(-.55,.4,-.2,.6)[k],.6)
    T.put(at(4),sing([(0,nn('A4')),(1.8,nn('D5')),(4.2,nn('C5')),(5.2,nn('D5'))],7.0,'u','a',seed=3),.24,0,1); T.put(at(12),sing([(0,nn('A4')),(1.8,nn('Bb4')),(2.7,nn('D5'))],3.8,'a','o',seed=9),.24,-.1,1); T.put(at(16),sing([(0,nn('F5')),(1.8,nn('E5')),(2.7,nn('D5'))],3.8,'a','o',seed=5),.26,.1,1)
    for b in range(21):
        c=C2[b//4]
        if b<19:
            T.put(at(b),dr('B'),.60+.017*b,0,.7)
            if b%4==0: T.put(at(b),dr('C'),.13,-.3,.7)
        for i in range(8 if b<8 else 16 if b<19 else 0):
            st=8 if b<8 else 16; T.put(at(b)+i*BAR/st,harp(hz(nn(c[1][ARP[i%8]])+12)),.11+.0045*b,-.3+.04*i,.5)
        if 6<=b<19: beat(T,at(b),S,'a...e...a...e.e.' if b<13 else 'a.eaa.e.a.eaaeae',.05+.008*(b-6),.4,.2)
        if 8<=b<19: beat(T,at(b),S,'B.......b.......' if b<13 else 'B.....B.b.....b.' if b<18 else 'B..B..B.B.B.BBBB',.42,0,.3)
    for i in range(24): T.put(at(19)+i*BAR/16,dr('Db'[i%2]),.10+.021*i,-.2,.3)            # the roll, then half a bar of nothing
    m=int(BAR*1.5*SR); x=sg.lfilter(*sg.butter(2,[900/(SR/2),5200/(SR/2)],'band'),rng.standard_normal(m))*np.linspace(0,1,m)**3; T.put(at(19),x,.30,0,.3)
    P1=['D.nJ.nT.D.nJT.nn','D.nJ.nT.DnJ.TnJn','D.nJ.nT.D.nJT.nn','DnnJnnTnDnJnTTJJ']; P2=['B..B..B.B..B..b.','B..B..B.B..B.bb.','B..B..B.B..B..b.','B.BB.BB.B.b.bbbb']
    D=[CH[0],CH[0],CH[1],CH[3],CH[0],CH[0],CH[2],CH[3],CH[1],CH[1],CH[2],CH[3],CH[2],CH[3]]
    for j in range(14):
        b=21+j; c=D[j]; t=at(b); r=nn(c[0])+12; beat(T,t,S,P2[j%4],.80,0,.22); beat(T,t,S,P1[j%4],.32,-.25,.16); beat(T,t,S,'aeaaaeaaaeaaaeae',.17,.4,.14); beat(T,t,S,'c.c.c.c.c.c.c.cc',.07,.55,.2)
        for q in (1,3): T.put(t+q*BT,dr('T'),.42,.1,.3); T.put(t+q*BT,dr('D'),.40,-.1,.3)
        if j%2==0: T.put(t,dr('C'),.24,-.4,.5)
        for i,k in enumerate([0,0,12,0,0,7,0,12,0,0,12,0,10,7,3 if c[0] not in('Bb1','G1') else 4,7]): T.put(t+i*S,bowed(r+k,S*1.05,.008,.05,1700 if i%4 else 3000,4,.9),.25*(1.25 if i%4==0 else .85),-.15,.12)
        for i in (0,6): 
            for n,p in ((c[1][1],-.45),(c[1][2],.45)): T.put(t+i*S,choir(nn(n),S*5,'a',1,6,.02,.25),.24,p,.45)
    for b,ns,a in ((21,['D5','F5','E5','D5'],[0,6,10,12]),(23,['Bb4','D5','Cs5','E5'],[0,6,16,24]),(25,['A5','G5','F5','D5'],[0,6,10,12]),(27,['G5','F5','E5','Cs5'],[0,6,16,24]),(29,['F5','G5','A5','F5'],[0,6,16,24]),(31,['G5','A5','Bb5','A5'],[0,6,16,24]),(33,['D5','E5','F5','E5'],[0,6,16,24])):
        for i,(n,k) in enumerate(zip(ns,a)): e=a[i+1] if i+1<len(a) else a[i]+(8 if i<3 or a[3]>12 else 20); T.put(at(b)+k*S,horn(nn(n),(e-k)*S*.96),.13,.2,.4); T.put(at(b)+k*S,sing([(0,nn(n))],(e-k)*S,'a','a',seed=b+i),.20,-.2,.7)
    for t0,g in ((at(35),1.0),(at(36),1.1)):                                       # the title, and the last word
        for k in 'BBb': T.put(t0,dr(k),.95*g,0,.8)
        T.put(t0,dr('C'),.30,-.3,.8); T.put(t0,bronze(5,1.6),.10,0,.8)
        for n in ('D3','A3','D4','F4','A4'): T.put(t0,choir(nn(n),1.7 if t0<at(36) else 3.2,'a',1,6,.03,1.2),.17,0,.7); T.put(t0,bowed(nn(n),1.7 if t0<at(36) else 3.3,.03,1.2,2600,7),.10,0,.6)
        T.put(t0,bowed(nn('D2'),1.7 if t0<at(36) else 3.4,.02,1.2,500,4),.5,0,.3)
    x=T.mix(3.4,6200)[:int(sec*SR)]; x[-int(1.1*SR):]*=np.linspace(1,0,int(1.1*SR))[:,None]**1.4; BT,BAR=keep
    q=(np.clip(fin(x,.89,1.9),-1,1)*32767).astype('<i2'); f=os.environ['TRAILER_WAV']; w=wave.open(f,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(q.tobytes()); w.close(); print('trailer2',sec)
if __name__=='__main__':
    for k in sys.argv[1:] or ['menu','calm','beat','intro']: {'menu':menu,'calm':calm,'beat':fight,'intro':intro,'trailer':trailer,'trailer2':trailer2}[k]()
