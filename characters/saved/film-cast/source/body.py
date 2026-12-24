"""Hidden body used as a collider, plus the visible hands and legs. Metres."""
import numpy as np
from head import ell,cap,su
from skimage.measure import marching_cubes
def march(f,lo,hi,h):
    lo,hi=np.array(lo,float),np.array(hi,float); n=((hi-lo)/h).astype(int); ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]; D=f(np.stack(np.meshgrid(*ax,indexing='ij'),-1)); v,t,_,_=marching_cubes(D,0,spacing=(h,)*3); return v+lo,t[:,::-1]
class Frame:
    """joint positions; k scales the build"""
    def __init__(s,hip=.60,waist=.68,sh=1.0,shw=.118,leg=.062,stance=.02,arm=.024,legr=.034,splay=.045,chest=(.098,.066),hipw=(.092,.070)):
        s.__dict__.update(locals()); s.S=np.array([shw,.005,sh-.012]); s.E=np.array([shw+splay,.012,sh-.012-.205]); s.W=np.array([shw+splay+.012,-.022,sh-.012-.385]); s.K=np.array([leg+stance*.5,-.012,hip*.52]); s.A=np.array([leg+stance,.004,.075]); s.H=np.array([leg*.86,0,hip])
def body(F):
    def f(p):
        q=np.stack([abs(p[...,0]),p[...,1],p[...,2]],-1); d=ell(p,(0,0,(F.sh+F.waist)/2+.02),(F.chest[0],F.chest[1],(F.sh-F.waist)/2+.055)); d=su(d,ell(p,(0,.004,F.hip+.035),(F.hipw[0],F.hipw[1],.085)),.05); d=su(d,cap(q,(.03,0,F.sh+.005),F.S,.030,.030),.03)
        for a,b,r,t in((F.S,F.E,.031,.026),(F.E,F.W,.026,.019),(F.H,F.K,.050,.036),(F.K,F.A,.036,.024)): d=su(d,cap(q,a,b,r*F.arm/.024 if r<.032 else r*F.legr/.034,t*F.arm/.024 if r<.032 else t*F.legr/.034),.015)
        return su(d,cap(p,(0,.012,F.sh),(0,.02,F.sh+.09),.034,.032),.02)
    return march(f,(-.26,-.12,.02),(.26,.13,F.sh+.09),.0065)
