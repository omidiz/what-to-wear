# The clothes as they are worn, without hanger, lining or hood: the body and the sleeves apart, colours spread past the edges. python worn.py <names>
import sys,os; os.environ.setdefault('K','7'); sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../drawings'))
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
class Arm(str): pass
def one(n):
    import kit,core,importlib; G=kit.Gar; nop=lambda s,*a,**k:None
    if not hasattr(G,'done'):
        G.done=1
        for m in "hook hanger bar clip single back hood hoodfront".split(): setattr(G,m,nop)
        G.now=0; G.want=0; G.arms=0
        def wrap(name):
            f=getattr(G,name)
            def h(s,*a,**k): o=s.now; s.now=1; f(s,*a,**k); s.now=o
            setattr(G,name,h)
        for m in ("sleeve","cuff","short"): wrap(m)
        sl=G.sleeved; G.sleeved=lambda s,*a,**k: Arm(sl(s,*a,**k)); p=G.p
        def pp(s,d,*a,**k):
            o=s.now; s.now=1 if isinstance(d,Arm) else o
            if s.now and isinstance(d,str) and hasattr(s,'D'):      # the hidden top of the sleeve, in full
                x=50-s.D['sw']; y=s.D['sy']
                if d.startswith(f"M{x+3} {y-1.2}C") and d.endswith("Z"): d=d[:-1]+f"L{x+9} {y+10}L{x+10} {y+3}L{x+7} {y-1.2}Z"
            p(s,d,*a,**k); s.now=o
        G.p=pp; G.rear=False; G.deep=0
        def flat(name,g):             # what the back does not have
            f=getattr(G,name)
            def h(s,*a,**k):
                if not s.rear: return f(s,*a,**k)
                s.deep+=1; r=g(s,f,*a,**k); s.deep-=1; return r
            setattr(G,name,h)
        for q in "patch btn zip lapels welt cordd pom bow disc sew".split(): flat(q,lambda s,f,*a,**k:None)
        flat('fronts',lambda s,f,v=44,ov=3,col=None,fb=None,**k: s.body(col,fb)); flat('belt',lambda s,f,*a,**k: f(s,*a,**{**k,'tails':False}))
        flat('dim',lambda s,f,*a,**k: f(s,*a,**{**k,'nd':19})); [flat(q,lambda s,f,*a,**k:f(s,*a,**k)) for q in ('ribneck','hemrib','sleeve','cuff','short','hemline','collar')]
        flat('body',lambda s,f,col=None,fb=None,v=None,**k: f(s,col,fb,**{**k,'fo':()}))
        for mm in (kit,importlib.import_module('tops'),importlib.import_module('kids'),importlib.import_module('more')):
            if hasattr(mm,'stamp'):
                mm.stamp=(lambda o: lambda c,sh,c2=None: core_full(c) if G.rear else o(c,sh,c2))(mm.stamp)
        core_full=kit.full; pt=core.G.part
        def small(s,d,*a,**k):
            if s.rear and not s.deep and not isinstance(d,Arm):
                M=k.get('m') if k.get('m') is not None else core.mask(d,k.get('stroke',0),k.get('mirror',False)); xs=np.flatnonzero((M>.5).any(0))
                if len(xs)<core.W*.36: return s
            return pt(s,d,*a,**k)
        core.G.part=small
        for name in ("part","line","sew"):
            f=getattr(core.G,name)
            def h(s,*a,_f=f,**k):
                o=s.now; s.now=1 if a and isinstance(a[0],Arm) else o; ok=s.now==G.want
                if s.now: G.arms=1
                s.now=o; return _f(s,*a,**k) if ok else s
            setattr(core.G,name,h)
    for m in ("tops","legs","small","kids","more"):
        mod=importlib.import_module(m)
        if n not in mod.D: continue
        out=[]
        for w in (0,1)+((2,) if m in('tops','kids','more') else ()):
            G.rear=w==2; G.want=w%2; G.arms=0; im=np.asarray(mod.D[n]().img()).copy()
            if w==1 and not G.arms: continue
            a=im[...,3]; i=edt(a<200,return_distances=False,return_indices=True); im[...,:3]=im[...,:3][i[0],i[1]]
            f=f"web/{n}{['','_s','_b'][w]}.webp"; Image.fromarray(im).save(f,quality=84,exact=True); out.append((f,os.path.getsize(f)>>10))
        return n,m,out
    return n,"missing"
if __name__=="__main__":
    with Pool(4) as p: [print(r) for r in p.imap(one,sys.argv[1:])]
