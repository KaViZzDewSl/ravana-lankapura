# Roughness maps worked out from the pictures we already have: worn high spots shine a little, pits and grit stay dull. python tools/rough.py
import numpy as np
from PIL import Image, ImageFilter
D='dist/t/real/'
def one(n,base,shine,grit,size=512):
    im=Image.open(D+n+'.webp').convert('RGB').resize((size,size),Image.LANCZOS); a=np.asarray(im,np.float32)/255; l=a@np.array([.3,.59,.11],np.float32)
    # the pictures repeat, so the wide blur has to wrap round the edges too
    F=np.fft.fft2(l); f=np.fft.fftfreq(size)*size; g=np.exp(-(f[:,None]**2+f[None,:]**2)/(2*14**2)); wide=np.real(np.fft.ifft2(F*g)); d=l-wide; d/=d.std()+1e-5
    nm=np.asarray(Image.open(D+n+'-n.webp').convert('RGB').resize((size,size),Image.LANCZOS),np.float32)/127.5-1; steep=np.hypot(nm[...,0],nm[...,1]); steep=np.clip((steep-steep.mean())/(steep.std()+1e-5),-2,3)
    return np.clip(base-shine*np.clip(d,-1.5,2.5)*.5+grit*steep*.5,.25,1)
sv=lambda a,n: Image.fromarray((a*255).astype(np.uint8)).save(D+n+'.webp',quality=78,method=6)
sv(np.dstack([one('grass',.86,.16,.08),one('dirt',.88,.22,.12),one('rock',.84,.24,.12)]),'ground-r')
for n,b,s,g in [('stone',.74,.24,.12),('brick',.86,.14,.10),('plaster',.80,.16,.08),('wood',.66,.20,.14),('roof',.78,.20,.10)]: sv(one(n,b,s,g),n+'-r')
