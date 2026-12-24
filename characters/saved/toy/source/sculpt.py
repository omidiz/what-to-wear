# Heads, hair, hands and shoes, sculpted from smooth distance fields. python sculpt.py -> web/parts.json + web/parts.bin
import numpy as np, json, sys
from multiprocessing import Pool
from skimage.measure import marching_cubes
import fast_simplification as fs
V=lambda *a: np.array(a,np.float32)
def ell(p,c,r,rot=None):
    q=p-V(*c)
    if rot is not None: q=q@rot
    r=V(*r); k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(p,a,b,r0,r1=None):
    a,b=V(*a),V(*b); r1=r0 if r1 is None else r1; d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(r0+(r1-r0)*t)
def box(p,c,h,r): q=np.abs(p-V(*c))-V(*h)+r; return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def su(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ss(a,b,k): return -su(-a,b,k)          # b taken out of a
def si(a,b,k): return -su(-a,-b,k)
def Rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]],np.float32)
def Rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]],np.float32)
def mesh(f,lo,hi,step=.55,faces=6000):
    ax=[np.arange(l,h+step,step,dtype=np.float32) for l,h in zip(lo,hi)]; P=np.stack(np.meshgrid(*ax,indexing='ij'),-1); F=f(P).astype(np.float32)
    v,t,_,_=marching_cubes(F,0,spacing=(step,)*3); v=v+V(*lo); t=t[:,::-1]
    if len(t)>faces: v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_count=faces)
    e=.35; n=np.stack([f(v+V(*(e*np.eye(3)[i])))-f(v-V(*(e*np.eye(3)[i]))) for i in range(3)],-1); n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-6)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; 
    if (np.einsum('ij,ij->i',np.cross(b-a,c-a),n[t[:,0]])).mean()<0: t=t[:,::-1]
    return v,n,t
ab=lambda p: np.concatenate([np.abs(p[...,:1]),p[...,1:]],-1)
# ---------------------------------------------------------------- heads: centre 0, about 28 half high
def skull(p,k):
    if k=="toy": return su(ell(p,(0,3,0),(27,25,25)),ell(p,(0,-8,2),(26,18.5,22.5)),9)
    if k=="story": return su(ell(p,(0,5,0),(22.5,23.5,23)),su(ell(p,(0,-9,3.5),(17.5,17,17)),ell(p,(0,-20,8),(9,7,8)),8),9)
    return su(ell(p,(0,6,0),(24,22,24)),ell(p,(0,-9,3),(21.5,18,20)),9)
def head(k):
    def f(p):
        q=ab(p); d=skull(p,k); X={"toy":26.4,"story":21.4,"clay":23.4}[k]
        ear=ss(ell(q,(X,-5,-1),(3.6,6.2,4.4),Rz(-.12)),ell(q,(X+3,-5,2.4),(2.4,4,3)),1.6); d=su(d,ear,2)
        z={"toy":24.6,"story":21.6,"clay":22.6}[k]; n={"toy":(2.7,2.2,2.4),"story":(2.5,3.0,3.4),"clay":(4.4,4.1,4.4)}[k]; d=su(d,ell(p,(0,-7.4 if k!="story" else -6.4,z),n),{"toy":1.8,"story":3.4,"clay":2.2}[k])
        r={"toy":9.2,"story":8,"clay":8.8}[k]; d=su(d,cap(p,(0,-16,-3),(0,-44,-3.5),r,r+1),5); return d
    return mesh(f,(-34,-44,-32),(34,34,32),.7,9000)
# ---------------------------------------------------------------- hair, on the skull of its style
def cover(p,k,t,oy=0): return skull(p-V(0,oy,-.6),k)-t
def face(p,k,top=8,w=1.,low=-60,r=None):  # the opening in front: below the hairline "top", between the temples
    W={"toy":23.6,"story":19.4,"clay":21.2}[k]*w; q=np.stack([p[...,0]/W,np.where(p[...,1]>top-16,(p[...,1]-(top-16))/16,0)],-1); d=(np.linalg.norm(q,axis=-1)-1)*13; return np.maximum(d,2.5-p[...,2])
def flow(p,n,a): return a*np.sin(n*np.arctan2(p[...,0],-p[...,2]+.01))
def hair(k,s):
    sc={"toy":1.,"story":.86,"clay":.92}[k]
    def f(p):
        q=ab(p); y=p[...,1]; x=p[...,0]; z=p[...,2]
        if s=="short":
            d=cover(p,k,2.6)-.35*np.sin(x*1.1+y*.25); d=ss(d,face(p,k,13),2.4); d=si(d,-(y+3.4-np.clip(z,-30,0)*.5),2.4)
            for i,(cx,cy,cz,rx) in enumerate([(-9,25,13,.35),(-1,27.5,14.5,.1),(8,27,13,-.2),(15,23,10,-.5)]): d=su(d,ell(p,(cx*sc,cy*sc,cz*sc),(8.6*sc,5.4*sc,10.5*sc),Rz(rx)),3)
            return d
        if s=="crop": d=cover(p,k,1.5); d=ss(d,face(p,k,14.5,1.02),1.6); return si(d,-(y+2-np.clip(z,-30,0)*.5),1.8)
        if s in("bob","long","fringe"):
            L={"bob":-23,"long":-52,"fringe":-23}[s]*sc; d=cover(p,k,3.4); body=np.maximum(np.abs(y-(L+6)/2)-(6-L)/2-0,0); r=np.sqrt((q[...,0]/(28.6*sc+(1.6 if s!="long" else np.clip(-y-20,0,30)*.03)))**2+((z+3)/(24.5*sc))**2); dr=(r-1)*24*sc; sk=np.sqrt(np.maximum(dr,0)**2+body**2)+np.minimum(np.maximum(dr,body-99),0); sk=np.maximum(sk,np.where(body>0,-99,-99)); sk=si(dr,np.maximum(y-6,L-y),4)
            d=su(d,sk,5)-.45*np.sin(np.arctan2(x,z-.01)*26+y*.05)*np.clip((14-y)/14,.25,1); d=ss(d,face(p,k,14.5 if s!="fringe" else 6.4,.93)-0,2.2); d=ss(d,cap(p,(0,-20,-1),(0,-70,-1),13*sc,16*sc),2) if s!="long" else ss(d,ell(p,(0,-42,4),(24,24,15)),3)
            if s!="fringe":
                part=ell(p,(-6*sc,22*sc,15*sc),(15*sc,7*sc,12*sc),Rz(.42)); d=su(d,part,2.5); d=su(d,ell(p,(13*sc,21*sc,14.5*sc),(10*sc,6*sc,11.5*sc),Rz(-.75)),2.5)
            return d
        if s in("bun","pony"):
            d=cover(p,k,2.1)-.3*np.sin(np.arctan2(x,y-6)*30); d=ss(d,face(p,k,15,1.0),2); d=si(d,-(y+5-np.clip(z,-30,0)*.5),2.4)
            if s=="bun": b=ell(p,(0,33*sc,-5*sc),(11.5*sc,10*sc,11*sc)); return su(d,b-.5*np.sin(np.arctan2(p[...,1]-33*sc,x)*3+np.linalg.norm(p-V(0,33*sc,-5*sc),axis=-1)*1.2),2)
            t=cap(p,(0,19*sc,-24*sc),(0,21*sc,-31*sc),4.4*sc); t=su(t,cap(p,(0,20*sc,-33*sc),(0,-6*sc,-38*sc),8.4*sc,8*sc),4); t=su(t,cap(p,(0,-6*sc,-38*sc),(0,-24*sc,-32*sc),8*sc,2.4*sc),4); return su(d,t-.4*np.sin(x*1.5),2)
        if s=="curls":
            d=cover(p,k,3.0); g=np.random.default_rng(4); n=150; i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=np.pi*(1+5**.5)*i; C=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],-1); hl={"toy":13,"story":13,"clay":13}[k]
            for c in C:
                P=c*V(30.5,29.5,28.5)*sc+V(0,3.5,-1.5)
                if P[2]>3 and P[1]<hl+3 and abs(P[0])<23*sc: continue
                if P[1]<-13*sc: continue
                d=su(d,np.linalg.norm(p-P,axis=-1)-g.uniform(6.2,7.8)*sc,1.3)
            return ss(si(d,-(y+15),3),face(p,k,12.5,.95),2)
        if s=="beard":
            d=cover(p,k,2.3)-.35*np.sin(x*1.6)*1; d=si(d,-(-10.8-y+ (np.clip(q[...,0]-12*sc,0,20))*1.1),2.4); d=si(d,-( -(z)+2)*-1*-1 if 0 else (4-z),2); return ss(d,ell(p,(0,-12.5*sc,30*sc),(7*sc,3.6*sc,14*sc)),1.6)
    hi=48 if s=="bun" else 42; lo=-60 if s=="long" else -34
    return mesh(f,(-44*1,lo,-48),(44,hi,40),.8,9000)
# ---------------------------------------------------------------- right hand (at x<0 it is mirrored): the wrist at 0, fingers down
def hand(_):
    def f(p):
        d=su(cap(p,(0,3,0),(0,-2,0),3.7,4.3),ell(p,(0,-7,.3),(3.9,6.4,5.6)),3)
        for z,l,y in ((-3.5,2.6,-9.6),(-1.1,4.2,-10.4),(1.5,4.1,-10.4),(3.9,2.9,-9.7)): d=su(d,cap(p,(0,y,z),(1.5,y-l,z*.95),2.1,1.95),1.3)
        return su(d,cap(p,(.8,-3.5,4.2),(2.4,-8.4,7.2),2.1,1.95),1.8)
    return mesh(f,(-9,-20,-9),(9,8,13),.38,2600)
# ---------------------------------------------------------------- shoes, right foot: heel at z=-9, toe at z=17, floor at y=0
def shoe(n):
    kind,part=n.split("."); foot=lambda p,g=0: su(ell(p,(0,4.5,-3),(6.6+g,6+g,8.6+g)),ell(p,(.3,3.8,8),(7.1+g,5.2+g,9.6+g)),7)
    def slab(p,h0,h1,g=0,k=1.): q=np.stack([p[...,0]/(7.8+g),(p[...,2]-3.2)/(14.8+g)],-1); r=(np.abs(q[...,0])**2.6+np.abs(q[...,1])**2.6)**(1/2.6); d=(r-1)*8; return si(d,np.maximum(h0-p[...,1],p[...,1]-h1),k)
    shaft=lambda p,h,r,fl=0: si(cap(p,(0,4,-3.4),(0,h+20,-3.6),r,r+fl),p[...,1]-h,1.2)
    hollow=lambda p,r,fl=0: cap(p,(0,8,-3.4),(0,60,-3.6),r,r+fl)
    T={"sneaker.sole":lambda p: slab(p,0,3.6,.7,1.4)-.12*np.sin(np.arctan2(p[...,0],p[...,2]-3)*60)*(p[...,1]>.9)*(p[...,1]<2.4),
       "sneaker.upper":lambda p: ss(si(su(foot(p),shaft(p,10.8,6.0),4),2.4-p[...,1],.8),hollow(p,4.9),1.2),
       "sneaker.trim":lambda p: su(su(ell(p,(0,9.6,5.4),(3.3,2.2,5.4),Rx(.62)),cap(ab(p),(0,8.8,8.6),(3.9,7.9,8.0),.75),.4),np.minimum(cap(ab(p),(0,10.3,6.0),(4.1,9.3,5.4),.75),cap(ab(p),(0,11.5,3.4),(4.1,10.4,2.9),.75)),.4),
       "sneaker.mark":lambda p: np.minimum(cap(ab(p),(6.9,3.6,3.4),(5.9,8.6,-.4),.95),cap(ab(p),(6.8,3.6,-.6),(6.2,8.6,-4),.95)),
       "boot.sole":lambda p: su(slab(p,0,2.2,.4),slab(p,0,3.4,.2)+np.maximum(p[...,2]+2.6,0)*.9,.5),
       "boot.upper":lambda p: ss(si(su(foot(p,.3),shaft(p,25,6.4,1.1),5),2-p[...,1],.8),hollow(p,5.7,1.1),.9),
       "boot.trim":lambda p: ss(si(cap(p,(0,4,-3.4),(0,45,-3.6),7,8.4),np.abs(p[...,1]-23.6)-1.5,.7),hollow(p,5.7,1.1),.5),
       "ankle.sole":lambda p: su(slab(p,0,2.4,.4),slab(p,0,3.8,.2)+np.maximum(p[...,2]+2.6,0)*.9,.5),
       "ankle.upper":lambda p: ss(si(su(foot(p,.2),shaft(p,17,6.4,.5),5),2-p[...,1],.8),hollow(p,5.6,.4),.9),
       "ankle.trim":lambda p: si(cap(ab(p),(3,17,-3.2),(6.6,7,-2.6),3.3,1.6),np.abs(np.linalg.norm(p[...,[0,2]]-np.array([0,-3.45]),axis=-1)-6.2)-.75,.4),
       "sandal.sole":lambda p: slab(p,0,2.8,.3,1.2),
       "sandal.trim":lambda p: np.minimum(np.minimum(si(np.abs(foot(p,.55))-.55,np.abs(p[...,2]-9.4)-2,.5),si(np.abs(su(foot(p,.55),shaft(p,30,5.4),4))-.55,np.abs(p[...,1]-9.4-p[...,2]*.12)-1.6,.5)),1e3)+np.maximum(1.6-p[...,1],0)*2,
       "sandal.foot":lambda p: si(su(su(ell(p,(0,4.6,-3),(5.4,4.6,7.2)),ell(p,(.2,3.4,7),(6,3.4,8)),6),cap(p,(0,5,-3.4),(0,22,-3.6),4.5,4.3),4),2.4-p[...,1],.6),
       "flat.sole":lambda p: slab(p,0,1.3,-.6,.6),
       "flat.upper":lambda p: ss(si(foot(p,-.4),1-p[...,1],.6),su(ell(p,(0,10,-1.6),(5.2,6.2,9.6)),ell(p,(0,11,4),(4.6,4.4,6)),2),.7),
       "flat.trim":lambda p: np.minimum(ell(ab(p),(1.9,7.2,11.8),(2.1,1.2,1.3),Rz(.3)),ell(p,(0,7.3,12),(.9,1,1)))}
    return mesh(T[n],(-10,-1,-14),(10,27,20),.42,2600)
JOBS=[("head."+k,head,k) for k in ("toy","story","clay")]+[(f"hair.{k}.{s}",None,(k,s)) for k in ("toy","story","clay") for s in ("short","crop","bob","fringe","long","bun","pony","curls","beard")]+[("hand",hand,0)]+[("shoe."+n,shoe,n) for n in "sneaker.sole sneaker.upper sneaker.trim sneaker.mark boot.sole boot.upper boot.trim ankle.sole ankle.upper ankle.trim sandal.sole sandal.trim sandal.foot flat.sole flat.upper flat.trim".split()]
def run(j):
    n,f,a=j
    try: return n,(hair(*a) if f is None else f(a))
    except Exception as e: return n,repr(e)[:200]
if __name__=="__main__":
    want=sys.argv[1:]; idx={}; blob=b""
    with Pool(4) as p:
        for n,r in p.imap(run,[j for j in JOBS if not want or any(j[0].startswith(w) for w in want)]):
            if isinstance(r,str): print(n,"FAIL",r); continue
            v,m,t=r; s=np.abs(v).max(); a=np.round(v/s*32767).astype('<i2'); b=np.round(np.c_[m,np.zeros(len(m))]*127).astype('i1'); c=t.astype('<u2'); assert len(v)<65536
            idx[n]=[len(blob),len(v),len(t),float(s)]; blob+=np.c_[a,np.zeros(len(a),'<i2')].astype('<i2').tobytes()+b.tobytes()+c.tobytes(); blob+=b"\0"*(-len(blob)%4)
    json.dump(idx,open("web/parts.json","w")); open("web/parts.bin","wb").write(blob); print(len(idx),"parts",len(blob)>>10,"KB")
