# All surface pictures of the game, made from noise and drawing. python tools/tex.py [names]
import numpy as np, sys, math, random
from PIL import Image, ImageDraw, ImageFilter
from concurrent.futures import ProcessPoolExecutor
O='dist/t/'
def fbm(n,beta=2.0,seed=0,lo=1,hi=None,ax=1,ay=1):
    r=np.random.default_rng(seed); f=np.fft.fft2(r.standard_normal((n,n))); fx=np.fft.fftfreq(n)*n; X,Y=np.meshgrid(fx*ax,fx*ay); k=np.hypot(X,Y); k[0,0]=1
    a=k**(-beta/2); a[k<lo]=0
    if hi: a*=np.exp(-(k/hi)**2)
    a[0,0]=0; v=np.fft.ifft2(f*a).real; v-=v.mean(); return v/v.std()
def n01(v): lo,hi=np.percentile(v,1),np.percentile(v,99); return np.clip((v-lo)/(hi-lo),0,1)
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): t=np.asarray(t)[...,None] if np.ndim(t)==2 else t; return np.asarray(a)*(1-t)+np.asarray(b)*t
def nrm(h,s): # tileable normal map from height
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s; z=np.ones_like(h); l=np.sqrt(dx*dx+dy*dy+1); return np.stack([-dx/l,dy/l,z/l],-1)*.5+.5
def save(n,a,q=88):
    a=np.clip(a,0,1)*255; Image.fromarray(a.astype(np.uint8)).save(O+n+'.webp',quality=q,method=4)
def worley(n,cells,seed,p=2):
    r=np.random.default_rng(seed); g=r.random((cells,cells,2)); y,x=np.mgrid[0:n,0:n]/n*cells; d1=np.full((n,n),9.); d2=np.full((n,n),9.); ident=np.zeros((n,n)); cx=np.floor(x).astype(int); cy=np.floor(y).astype(int); rid=r.random((cells,cells))
    for j in(-1,0,1):
        for i in(-1,0,1):
            a=(cx+i)%cells; b=(cy+j)%cells; px=cx+i+g[b,a,0]; py=cy+j+g[b,a,1]; d=np.hypot(px-x,py-y); m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); ident=np.where(m,rid[b,a],ident); d1=np.where(m,d,d1)
    return d1,d2,ident
def rock():
    n=1024; a=fbm(n,2.4,1); b=fbm(n,1.7,2,6); w=fbm(n,2.2,3)*18; d1,d2,_=worley(n,7,4)
    wy=(np.mgrid[0:n,0:n][0]+w.astype(int))%n; wx=(np.mgrid[0:n,0:n][1]+(fbm(n,2.2,5)*18).astype(int))%n; cr=(d2-d1)[wy,wx]; crack=1-sm(0,.05,cr); c2=worley(n,17,6); cr2=1-sm(0,.05,(c2[1]-c2[0])[wy,wx])
    h=n01(a)*.6+n01(b)*.28-crack*.16-cr2*.05*n01(a); t=n01(b*.6+a)
    col=mix([.36,.30,.25],[.62,.53,.44],t); col=mix(col,[.60,.42,.28],n01(fbm(n,2.3,7))*.45); col=mix(col,[.20,.18,.165],sm(.62,.95,n01(fbm(n,2.1,8)))*.6)
    sp=n01(fbm(n,.4,9)); col*=(.86+.26*sp)[...,None]; col*=(1-crack*.5-cr2*.18)[...,None]; li=sm(.80,.95,n01(fbm(n,1.8,10,8))); col=mix(col,[.66,.66,.56],li*.4)
    save('rock',col); save('rock-n',nrm(h,16),90)
def brick():
    n=1024; R=16; C=8; y,x=np.mgrid[0:n,0:n]; j=fbm(n,2,1)*1.6; yy=(y+j)/n*R; r=np.floor(yy)%R; xx=(x+fbm(n,2,2)*1.6)/n*C+(r%2)*.5; c=np.floor(xx)%C; fy=yy-np.floor(yy); fx=xx-np.floor(xx); e=np.minimum(np.minimum(fx,1-fx)*n/C,np.minimum(fy,1-fy)*n/R); m=sm(2,7,e+fbm(n,1.4,3)*1.3)
    rng=np.random.default_rng(5); v=rng.random((R,C)); v2=rng.random((R,C)); vv=v[r.astype(int),c.astype(int)]; w=v2[r.astype(int),c.astype(int)]; g=n01(fbm(n,1.2,4))
    col=mix([.42,.20,.12],[.66,.36,.21],vv); col=mix(col,[.52,.30,.20],w*.5); col*=(.74+.42*g)[...,None]; col=mix([.42,.35,.27],col,m); st=sm(.55,.95,n01(fbm(n,2.4,6))); col=mix(col,[.25,.21,.15],st*.5); ms=sm(.74,.95,n01(fbm(n,2.0,7))); col=mix(col,[.24,.29,.13],ms*.55)
    save('brick',col); save('brick-n',nrm(m*(.8+.2*vv)+g*.16,7),90)
def stone():
    n=1024; R=4; C=3; y,x=np.mgrid[0:n,0:n]; yy=y/n*R; r=np.floor(yy); xx=x/n*C+(r%2)*.5; c=np.floor(xx)%C; fy=yy-r; fx=xx-np.floor(xx); e=np.minimum(np.minimum(fx,1-fx)*n/C,np.minimum(fy,1-fy)*n/R); m=sm(1,8,e+fbm(n,1.6,3)*1.5); v=np.random.default_rng(3).random((R,C))[r.astype(int),c.astype(int)]
    a=n01(fbm(n,1.5,1,4)); b=n01(fbm(n,2.4,2)); col=mix([.54,.46,.37],[.74,.65,.53],a*.6+v*.4); col=mix(col,[.44,.36,.27],sm(.55,1,b)*.55); col*=(.55+.45*m)[...,None]; col=mix(col,[.33,.34,.20],sm(.78,.97,n01(fbm(n,2,8)))*.4); save('stone',col); save('stone-n',nrm(m*.9+a*.28+b*.2,7),90)
def plaster():
    n=512; a=n01(fbm(n,2.2,1)); b=n01(fbm(n,1.2,2)); s=n01(fbm(n,2,3,1,None,3,.35)); col=mix([.80,.71,.57],[.95,.89,.77],a); col=mix(col,[.60,.47,.33],sm(.6,1,s)*.4); col*=(.93+.1*b)[...,None]; save('plaster',col); save('plaster-n',nrm(a*.6+b*.12,4),88)
def grass():
    n=1024; r=random.Random(4); S=n; im=Image.new('RGB',(n,n),(58,62,28)); d=ImageDraw.Draw(im)
    for k in range(26000):
        x,y=r.random()*n,r.random()*n; a=r.random()*6.28; l=8+r.random()*20; t=k/26000; g=r.random(); c=(int(48+t*70+g*36),int(62+t*72+g*24),int(20+t*24+g*12)); 
        for ox in(-n,0,n) if x<40 or x>n-40 else (0,):
            for oy in(-n,0,n) if y<40 or y>n-40 else (0,): d.line([x+ox,y+oy,x+ox+math.cos(a)*l,y+oy+math.sin(a)*l],fill=c,width=2)
    A=np.asarray(im)/255.; b=n01(fbm(n,2.4,2)); A=A*(.78+.4*b)[...,None]; A=mix(A,[.45,.36,.20],sm(.7,1,n01(fbm(n,2.2,3)))*.45); save('grass',A); save('grass-n',nrm(A.mean(-1),4),84)
def dirt():
    n=1024; a=n01(fbm(n,2,1)); b=n01(fbm(n,1,2)); d1,d2,i=worley(n,34,3); p=sm(.34,.22,d1)*(i>.55); col=mix([.50,.37,.24],[.68,.53,.36],a); col*=(.82+.3*b)[...,None]; col=mix(col,mix([.48,.42,.35],[.68,.61,.51],i),p*.9); save('dirt',col); save('dirt-n',nrm(a*.4+b*.1+p*.3*(1-d1),7),86)
def roof():
    n=512; R=8; C=8; y,x=np.mgrid[0:n,0:n]; yy=y/n*R; r=np.floor(yy); xx=x/n*C+(r%2)*.5; c=np.floor(xx)%C; fy=yy-r; fx=xx-np.floor(xx)-.5; cut=np.sqrt(np.clip(.27-fx*fx,0,1)); h=(fy*.8+.2)*(1-1.4*fx*fx); gap=sm(.5,.46,np.abs(fx)); v=np.random.default_rng(2).random((R,C))[r.astype(int),c.astype(int)]; g=n01(fbm(n,1.4,3)); col=mix([.44,.19,.10],[.72,.36,.19],v*.6+g*.4); col*=(.5+.5*sm(0,.3,fy)*gap)[...,None]*1.05; col=mix(col,[.28,.26,.15],sm(.72,.95,n01(fbm(n,2,6)))*.5); save('roof',col); save('roof-n',nrm(h*gap+g*.05,5),88)
def wood():
    n=512; y,x=np.mgrid[0:n,0:n]; P=5; xx=x/n*P; c=np.floor(xx); fx=xx-c; g=n01(fbm(n,1.7,1,1,None,1,9)); v=np.random.default_rng(7).random(P)[c.astype(int)]; m=sm(0,.035,np.minimum(fx,1-fx)); col=mix([.20,.115,.065],[.45,.28,.165],g*.75+v*.25); col*=(.35+.65*m)[...,None]; save('wood',col); save('wood-n',nrm(m*.7+g*.35,5),88)
def bark():
    n=512; g=n01(fbm(n,1.9,1,1,None,1,4)); b=n01(fbm(n,1.2,2)); h=np.abs(g*2-1); col=mix([.17,.125,.09],[.46,.37,.28],h*.8+b*.2); col=mix(col,[.32,.36,.18],sm(.62,.9,n01(fbm(n,2,5)))*.5); save('bark',col); save('bark-n',nrm(h+b*.15,8),86)
def water():
    n=512; save('water-n',nrm(n01(fbm(n,3.2,1,2,40))+n01(fbm(n,2.4,2,8,70))*.35,16),92)
def noise():
    n=512; save('noise',np.stack([n01(fbm(n,2.6,1)),n01(fbm(n,2.2,2,3)),n01(fbm(n,1.6,3,8)),],-1),92)
def cloud():
    n=512; T=[]
    for k in range(4):
        r=np.random.default_rng(k+3); y,x=np.mgrid[0:n,0:n]/n*2-1; h=np.zeros((n,n))
        for i in range(34):
            a=r.random()*6.28; q=r.random()**.6*.52; cx,cy=math.cos(a)*q,math.sin(a)*q*.55+.12; s=.13+r.random()*.2; h=np.maximum(h,np.clip(1-((x-cx)**2+(y-cy)**2)/s**2,0,1)**.5*s*2.6)
        f=n01(fbm(n,2.1,k+20,3)); f2=n01(fbm(n,1.7,k+40,10)); al=sm(.16,.62,h*1.25+(f-.5)*.62+(f2-.5)*.22)*sm(1,.72,np.hypot(x,y)); H=h+(f-.5)*.35+(f2-.5)*.12; N=nrm(H,26); T.append(np.dstack([N[...,0],N[...,1],np.clip(H,0,1),al]))
    save('cloud',np.vstack([np.hstack(T[:2]),np.hstack(T[2:])]),90)
def leaves():
    S=2; n=1024*S; im=Image.new('RGBA',(n,n),(0,0,0,0)); h=n//2; r=random.Random(9)
    def leaf(d,x,y,a,l,w,c,vein=1):
        ca,sa=math.cos(a),math.sin(a); L=[];Rr=[]
        for i in range(9):
            u=i/8; q=w*math.sin(math.pi*u**.8)*(1-.15*u); px,py=x+ca*l*u,y+sa*l*u; L.append((px-sa*q,py+ca*q)); Rr.append((px+sa*q,py-ca*q))
        k=.80; d.polygon(L+[(x+ca*l,y+sa*l)],fill=tuple(int(v*k) for v in c)+(255,)); d.polygon(Rr+[(x+ca*l,y+sa*l),(x,y)],fill=c+(255,))
        if vein: d.line([x,y,x+ca*l*.92,y+sa*l*.92],fill=tuple(min(255,int(v*1.35)) for v in c)+(255,),width=S)
    def tile(ix,iy,f):
        t=Image.new('RGBA',(h,h),(0,0,0,0)); f(ImageDraw.Draw(t)); im.paste(t,(ix*h,iy*h))
    def broad(d):
        for k in range(300):
            t=k/300; a=r.random()*6.28; q=(1-t*.55)*h*.42*math.sqrt(r.random()); x,y=h/2+math.cos(a)*q,h/2+math.sin(a)*q; g=r.random(); c=(int(26+t*58+g*24),int(48+t*70+g*24),int(14+t*18+g*8)); leaf(d,x,y,a+(r.random()-.5)*1.8,h*(.075+r.random()*.05),h*(.018+r.random()*.010),c)
    def palm(d):
        x0,y0,x1,y1=h*.03,h*.62,h*.97,h*.50; pts=[]
        for i in range(61):
            u=i/60; pts.append((x0+(x1-x0)*u,y0+(y1-y0)*u-math.sin(u*2.6)*h*.10))
        for i in range(3,60):
            u=i/60; x,y=pts[i]; l=h*.36*math.sin(min(1,u*1.5+.18)*1.57)*(1-u**4*.75)
            for s in(1,-1):
                g=r.random(); c=(int(52+g*40),int(78+g*46),int(24+g*16)); leaf(d,x,y,s*(1.05-u*.5)+(r.random()-.5)*.16+.12,l*(.86+r.random()*.2),h*.0085,c,0)
        d.line(pts,fill=(128,124,62,255),width=5*S)
    def bougain(d):
        for k in range(330):
            t=k/330; a=r.random()*6.28; q=h*.43*math.sqrt(r.random()); x,y=h/2+math.cos(a)*q,h/2+math.sin(a)*q
            if t<.35: g=r.random(); leaf(d,x,y,r.random()*6.28,h*.07,h*.02,(int(34+g*30),int(62+g*36),int(18+g*10)))
            else:
                g=r.random(); b=r.random()*6.28; c=(int(176+t*66),int(18+g*34),int(78+g*52)); 
                for j in range(3): leaf(d,x,y,b+j*2.09,h*.040,h*.017,tuple(int(v*(.8+.2*j/2)) for v in c))
                d.ellipse([x-2*S,y-2*S,x+2*S,y+2*S],fill=(255,236,190,255))
    def fern(d):
        for f in range(13):
            a=-1.57+(f-6)*.21+(r.random()-.5)*.1; L=h*(.52+.38*math.cos((f-6)*.22)); px,py=h/2,h*.985
            for i in range(26):
                u=i/26; aa=a+(f-6)*.045*u*u*2; px+=math.cos(aa)*L/26; py+=math.sin(aa)*L/26; l=h*.085*(1-u)*(.4+min(1,u*6)); g=r.random(); c=(int(44+u*40+g*16),int(74+u*54+g*20),int(22+g*14))
                for s in(1,-1): leaf(d,px,py,aa+s*1.1,l,h*.0075,c,0)
    tile(0,0,broad); tile(1,0,palm); tile(0,1,bougain); tile(1,1,fern); im=im.resize((n//S,n//S),Image.LANCZOS)
    A=np.asarray(im).astype(float)/255; rgb=A[...,:3]; al=A[...,3]; B=rgb*al[...,None]; W=al.copy() # spread colour under the cut-out
    for q in(2,6,18,50):
        b=np.asarray(Image.fromarray((np.clip(B,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(q)))/255.; w=np.asarray(Image.fromarray((np.clip(W,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(q)))/255.; e=(b/(w[...,None]+1e-3)); m=(W<.5)[...,None]&(w>.03)[...,None]; B=np.where(m,e,B); W=np.where(m[...,0],1,W)
    save('leaves',np.dstack([np.where(al[...,None]>.9,rgb,B),al]),92)
def frieze(): # carved band: lotus petals, rolling vine, beads. White is high.
    W,H=2048,512; im=Image.new('L',(W,H),60); d=ImageDraw.Draw(im)
    for y0,y1,v in((0,26,190),(34,44,130),(H-26,H,190),(H-44,H-34,130),(300,318,170)): d.rectangle([0,y0,W,y1],fill=v)
    for i in range(32): x=i*64+32; d.ellipse([x-17,328,x+17,362],fill=215)
    for i in range(16):
        x=i*128+64
        for s,v in((62,150),(48,205),(30,120),(18,225)):
            d.polygon([(x-s,470),(x-s*.95,430),(x-s*.5,390-s*.1),(x,372+(62-s)*.8),(x+s*.5,390-s*.1),(x+s*.95,430),(x+s,470)],fill=v)
    p=[(x,172+math.sin(x/W*2*math.pi*4)*66) for x in range(0,W+1,8)]; d.line(p,fill=210,width=16)
    for i in range(8):
        x=i*256+(128 if i%2 else 0)*0+64+0; s=1 if i%2==0 else -1; cx=i*256+192-128*(0); cy=172-s*14*0; x=i*256+128; top=172+math.sin(x/W*2*math.pi*4)*66
        c=(i*256+(64 if 1 else 0)+0, 172-(66 if i%2 else -66)*0)
        cx=i*256+128; cy=172
        for k in range(12):
            a=k/12*6.283; d.ellipse([cx+math.cos(a)*44-17,cy+math.sin(a)*44-17,cx+math.cos(a)*44+17,cy+math.sin(a)*44+17],fill=195)
        d.ellipse([cx-34,cy-34,cx+34,cy+34],fill=140); d.ellipse([cx-20,cy-20,cx+20,cy+20],fill=235)
        for s in(1,-1):
            for k in range(4):
                a=s*(1.0+k*.38)+(0 if i%2 else 3.1416); lx,ly=cx+math.cos(a)*78,cy+math.sin(a)*78; d.ellipse([lx-22,ly-12,lx+22,ly+12],fill=165)
    h=np.asarray(im.filter(ImageFilter.GaussianBlur(3.2)))/255.; h=h*.8+np.asarray(im.filter(ImageFilter.GaussianBlur(9)))/255.*.2; g=np.random.default_rng(1).random((H,W))*.02
    ao=np.clip(h-np.asarray(Image.fromarray((h*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(16)))/255.+.55,0,1); n=nrm(h+g,9); save('frieze',np.dstack([h,ao,n[...,0],n[...,1]])[...,[0,1]].repeat(1,-1)[...,[0,1,1]],92); save('frieze-n',n,92)
def feather(): # one petal-feather of the flying machine: lattice of ribs, stretched skin, gold rim, eye near the tip
    W,H=512,1024; S=2; al=Image.new('L',(W*S,H*S),0); da=ImageDraw.Draw(al); hw=lambda u: W*S*.47*(math.sin(min(1,u*1.32+.10)*math.pi)**.62 if u*1.32+.10<1 else 0)
    f=lambda u: W*S*.46*max(0,math.sin(math.pi*min(1,(u*.90+.10))**.92))**.70; L=[(W*S/2-f(i/200),H*S*(1-i/200)) for i in range(201)]; R=[(W*S/2+f(i/200),H*S*(1-i/200)) for i in range(201)]; da.polygon(L+R[::-1],fill=255)
    gd=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(gd); d.line(L,fill=255,width=15*S); d.line(R,fill=255,width=15*S); d.line([W*S/2,H*S,W*S/2,H*S*.02],fill=255,width=13*S)
    for i in range(16):
        u=.05+i*.055
        for s in(1,-1):
            p=[]; 
            for k in range(12):
                t=k/11; uu=min(.995,u+t*t*.10+t*.05); p.append((W*S/2+s*f(uu)*t,H*S*(1-uu)))
            d.line(p,fill=235,width=int((6 if i%2 else 4)*S))
    for k in range(5):
        t=(k+1)/6; 
        for s in(1,-1): d.line([(W*S/2+s*f(i/60)*t,H*S*(1-i/60)) for i in range(3,60)],fill=150,width=2*S)
    cx,cy=W*S/2,H*S*.27
    for q,v in((74,255),(62,90),(48,255),(38,60)): d.ellipse([cx-q*S,cy-q*1.25*S,cx+q*S,cy+q*1.25*S],fill=v)
    al=np.asarray(al.resize((W,H),Image.LANCZOS))/255.; g=np.asarray(gd.resize((W,H),Image.LANCZOS))/255.; y,x=np.mgrid[0:H,0:W]; v=n01(np.vstack([fbm(512,2,1)]*2)); u=1-y/H; e=np.hypot((x-W/2),(y-H*.27)/1.25)
    skin=mix([.02,.20,.24],[.05,.42,.40],v); skin=mix(skin,[.10,.34,.13],sm(.2,.0,u)); skin=mix(skin,[.62,.30,.06],sm(.55,.95,np.abs(x/W-.5)*2)*.7); skin=mix(skin,[.03,.07,.34],sm(66,56,e)); skin=mix(skin,[.05,.62,.66],sm(40,34,e)); skin=mix(skin,[.02,.03,.12],sm(20,16,e)); gold=mix([.62,.38,.12],[.96,.72,.32],v)
    save('feather',np.dstack([mix(skin,gold,sm(.3,.7,g)),al]),92); h=np.asarray(Image.fromarray((g*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.4)))/255.; save('feather-n',np.dstack([nrm(h,5)[...,:2],sm(.3,.7,g)]),92)
def dome(): # gilded pattern of the cabin: triangles, medallions, bands. r: gold, g: height, b: colour id
    W,H=1024,1024; S=2; g=Image.new('L',(W*S,H*S),0); d=ImageDraw.Draw(g); c=Image.new('L',(W*S,H*S),0); dc=ImageDraw.Draw(c)
    def bar(y0,y1): d.rectangle([0,y0*S,W*S,y1*S],fill=255)
    for y in(0,150,176,404,430,640,664,860,886,1000): bar(y,y+ (12 if y%2 else 16))
    for i in range(8):
        x=i*128
        for q in range(4): z=q*14; d.line([((x+z)*S,398*S),((x+64)*S,(196+z*1.7)*S),((x+128-z)*S,398*S)],fill=255 if q%2==0 else 150,width=6*S)
        dc.polygon([((x+4)*S,398*S),((x+64)*S,200*S),((x+124)*S,398*S)],fill=255); d.ellipse([(x+52)*S,330*S,(x+76)*S,368*S],fill=255)
        for k in range(16): a=k/16*6.283; cx,cy=(x+64+math.cos(a)*44)*S,(538+math.sin(a)*66)*S; d.ellipse([cx-9*S,cy-13*S,cx+9*S,cy+13*S],fill=235)
        for q,v in((38,255),(31,0),(24,255),(10,0)): d.ellipse([(x+64-q)*S,(538-q*1.45)*S,(x+64+q)*S,(538+q*1.45)*S],fill=v)
        d.polygon([((x)*S,(538-60)*S),((x+16)*S,538*S),((x)*S,(538+60)*S),((x-16)*S,538*S)],fill=255); dc.ellipse([(x+28)*S,486*S,(x+100)*S,590*S],fill=130)
        for q in range(3): z=q*16; d.line([((x+z)*S,680*S),((x+64)*S,(850-z*1.6)*S),((x+128-z)*S,680*S)],fill=255,width=6*S)
        for j in range(4): xx=(x+16+j*32); d.ellipse([(xx-9)*S,(70-26)*S,(xx+9)*S,(70+26)*S],fill=255); d.ellipse([(xx-10)*S,(943-22)*S,(xx+10)*S,(943+22)*S],fill=255)
    G=np.asarray(g.resize((W,H),Image.LANCZOS))/255.; C=np.asarray(c.resize((W,H),Image.LANCZOS))/255.; h=np.asarray(Image.fromarray((G*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)))/255.; save('dome',np.dstack([G,h,C]),92); save('dome-n',nrm(h,5),92)
ALL=dict(rock=rock,brick=brick,stone=stone,plaster=plaster,grass=grass,dirt=dirt,roof=roof,wood=wood,bark=bark,water=water,noise=noise,cloud=cloud,leaves=leaves,frieze=frieze,feather=feather,dome=dome)
def go(k): ALL[k](); return k
if __name__=='__main__':
    with ProcessPoolExecutor(4) as p: print(*p.map(go,sys.argv[1:] or list(ALL)))
