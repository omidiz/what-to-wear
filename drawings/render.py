# Draws clothes: OUT=<folder> python render.py <names>. The recipes are in tops.py, legs.py, small.py, kids.py and more.py.
import sys,os,time,traceback
from multiprocessing import Pool
def one(n):
    import importlib; t=time.time()
    try:
        for m in ("tops","legs","small","kids","more"):
            try: mod=importlib.import_module(m)
            except ModuleNotFoundError as e:
                if e.name==m: continue
                raise
            if n in mod.D: mod.D[n]().img().save(f"{os.environ['OUT']}/{n}.png"); return f"{n} {time.time()-t:.1f}"
        return n+" MISSING"
    except Exception: return n+" FAIL "+traceback.format_exc(limit=-3)[-500:]
if __name__=="__main__":
    os.makedirs(os.environ['OUT'],exist_ok=True); t=time.time()
    with Pool(4) as p: r=p.map(one,sys.argv[1:],chunksize=1)
    print([x for x in r if "FAIL" in x or "MISS" in x]); print("slowest",sorted(r,key=lambda x:-float(x.split()[-1]) if x.split()[-1].replace('.','').isdigit() else 0)[:3],"all",round(time.time()-t))
