# Adds the shadow on the wall and writes the pictures of the site: python export.py <folder of the renders> <folder of the site>
import sys,os
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, shift
src,out=sys.argv[1:3]; SHOES="sneakers ballet maryjanes hightops slipons brogues loafers runners wedges boots tall cowboy ankle snowboots chelsea hikers desert winter velcros startrainers frogboots dotboots heels".split()
def one(f):
    im=np.asarray(Image.open(f"{src}/{f}"),np.float32)/255; a=im[...,3]; k=im.shape[1]/100
    s=gf(shift(a,(2.6*k,.5*k),order=1),1.9*k)*.46
    if f[:-4] in SHOES:              # they stand: a flat shadow on the floor
        ys=np.flatnonzero(a.max(1)>.5)[-1]; w=a[int(ys-7*k):ys+1].max(0); e=np.zeros_like(a); y0=int(ys-3.2*k); e[y0:ys+int(.6*k)]=w; s=np.maximum(s*.7,np.clip(gf(e,(1.5*k,2.6*k))*.8,0,.7))
    al=a+s*(1-a); rgb=im[...,:3]*a[...,None]/np.maximum(al,1e-4)[...,None]; r=Image.fromarray((np.dstack([rgb,al])*255+.5).clip(0,255).astype(np.uint8)); n=f[:-4]+".webp"
    r.save(f"{out}/{n}",quality=80,alpha_quality=80,method=5); r.resize((r.width//2,r.height//2),Image.LANCZOS).save(f"{out}/small/{n}",quality=80,alpha_quality=80,method=5)
if __name__=="__main__":
    os.makedirs(out+"/small",exist_ok=True)
    with Pool(4) as p: p.map(one,sorted(os.listdir(src)))
