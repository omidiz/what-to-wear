# Draws the clouds of the sky: python clouds.py ../public. Each picture joins itself at its edges, so it can drift for ever.
import sys,os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
W,H=1024,576; out=sys.argv[1]; os.makedirs(out,exist_ok=True)
def noise(seed,power,flat,low=1):
    # Noise made of waves that fit the width and height exactly. "flat" makes the shapes wider than high.
    r=np.random.default_rng(seed); fy=np.fft.fftfreq(H)*H; fx=np.fft.rfftfreq(W)*W; k=np.hypot(fx[None,:]*(H/W)*flat,fy[:,None]); f=np.where(k<low,0,np.maximum(k,1e-9)**-power)
    a=np.fft.irfft2(np.fft.rfft2(r.normal(size=(H,W)))*f,s=(H,W)); return (a-a.mean())/a.std()
soft=lambda a,s:gaussian_filter(a,s,mode="wrap")
smooth=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lit(d,size):
    # Light from above: the upper side of each heap is bright, its underside dark.
    s=0
    for z,w in ((size,.5),(size/2.5,.32),(size/6,.18)): b=soft(d,z); g=b-np.roll(b,int(z*1.2)+1,0); s=s+w*g/(np.abs(g).max()+1e-9)
    return np.clip(.55+.9*s,0,1)
def save(name,rgb,q,a=None):
    p=np.clip(rgb,0,255) if a is None else np.dstack([np.clip(rgb,0,255),np.clip(a,0,1)*255]); Image.fromarray(p.round().astype(np.uint8)).save(f"{out}/sky-{name}.webp",quality=q,alpha_quality=55,method=6); print(name,os.path.getsize(f"{out}/sky-{name}.webp"))
over=lambda rgb,a,under:rgb*a[...,None]+np.asarray(under)*(1-a[...,None])   # a closed sky needs no see-through parts, which keeps the file small
tint=lambda l,dark,light:np.asarray(dark)+(np.asarray(light)-np.asarray(dark))*l[...,None]
n=noise(6,1.85,2.3,3)+.12*noise(9,1.2,1.5,20); d=smooth(.3,2.1,n); save("fair",tint(lit(d,26),(150,180,204),(255,255,255)),48,soft(d,.8))
n=noise(17,1.85,2.2,2)+.09*noise(23,1.2,1.5,18); d=smooth(-1.5,1.7,n); save("cover",over(soft(tint(lit(d,34),(104,120,132),(216,226,233)),(1,1,0)),.3+.7*d,(96,118,132)),76)
n=noise(31,1.9,1.9,2)+.09*noise(35,1.2,1.4,18); d=smooth(-1.4,1.6,n); save("storm",over(soft(tint(lit(d,40),(14,22,30),(118,136,150)),(1,1,0)),.4+.6*d,(44,62,74)),76)
