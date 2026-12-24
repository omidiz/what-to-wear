"""The head, sculpted as a distance field. Units: half the width of the face = 1. Faces -Y, up +Z."""
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
def ell(p,c,r):
    q=(p-np.array(c))/np.array(r); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/np.array(r),axis=-1)+1e-9; return k0*(k0-1)/k1
def cap(p,a,b,ra,rb):
    a,b=np.array(a,float),np.array(b,float); d=b-a; t=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def su(a,b,k): h=np.clip(k-abs(a-b),0,None)/k; return np.minimum(a,b)-h*h*k/4
def sx(a,b,k): return -su(-a,-b,k)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
DEF=dict(top=.98,jaw=.84,chin=-1.02,cheek=.44,eye=.315,ex=.385,ez=.05,open=(1.0,.80),lidz=-.07,nose=(.185,.19,.16),nz=-.30,nlen=0,bridge=.09,mouth=.36,mz=-.70,smile=.10,lip=.026,ear=.42,earz=-.17,earout=.55,neck=.35,long=1.,chinw=.40)
def rot(ax,az): pass
def sdf(p,P):
    x,y,z=p[...,0],p[...,1],p[...,2]; q=np.stack([abs(x),y,z],-1); L=P['long']
    d=ell(p,(0,.12,.42),(1.0*P['top'],1.04,.92)); d=su(d,ell(p,(0,-.06,-.34*L),(P['jaw'],.84,.68*L)),.42)
    d=su(d,ell(q,(.47,-.52,-.42*L),(P['cheek'],.40,.38)),.34); d=su(d,ell(p,(0,-.50,P['chin']+.27),(P['chinw'],.34,.26)),.30)
    # brow ridge and soft eye area
    d=sx(d,-ell(q,(P['ex']+.02,-1.10,P['ez']+.02),(.34,.20,.30)),.24)
    e=q-np.array([P['ex'],-.66,P['ez']]); r=np.linalg.norm(e,axis=-1); R=P['eye']
    d=su(d,r-(R+.055),.10)
    # nose
    nx,ny,nr=P['nose']; tip=(0,-.98-P['nlen'],P['nz']); n=ell(p,tip,(nx,ny,nr)); n=su(n,cap(p,(0,-.86,P['ez']+.02),tip,P['bridge'],P['bridge']*1.25),.16); n=su(n,ell(q,(nx*.78,tip[1]+ny*.55,tip[2]-nr*.12),(nx*.52,ny*.62,nr*.66)),.08)
    d=su(d,n,.10); d=sx(d,-ell(q,(nx*.52,tip[1]+ny*.38,tip[2]-nr*.98),(nx*.22,ny*.26,nr*.20)),.05)
    # lids: open a round window in front of the eyeball
    ax=np.arctan2(e[...,0],-e[...,1]); az=np.arcsin(np.clip(e[...,2]/(r+1e-9),-1,1)); ow,oh=P['open']; lz=P['lidz']; o=np.sqrt((ax/ow)**2+((az-lz)/np.where(az>lz,oh,oh*.92))**2); win=(o-1)*R*.80; win=np.where(e[...,1]<.12,win,1.)
    d=sx(d,-win,.045)
    # mouth: a smile line between two soft lips
    w=P['mouth']; mx=np.clip(abs(x)/w,0,1.3); lz2=P['mz']+P['smile']*mx**2+P.get('skew',0)*x; fr=y<-.2
    front=np.where(fr,1.,0.); band=np.sqrt(1-np.clip(mx,0,1)**2+1e-6)
    up=np.exp(-((z-lz2-.045)/.045)**2)*band*P['lip']; lo=np.exp(-((z-lz2+.060)/.055)**2)*band*P['lip']*1.35
    d=d-(up+lo)*front*np.exp(-np.clip(d,0,1)*6)
    crease=np.exp(-((z-lz2)/.018)**2)*ss(1.08,.9,mx)*.030; corner=np.exp(-(((abs(x)-w)/.05)**2+((z-lz2-.01)/.055)**2))*.045
    d=d+(crease+corner)*front*np.exp(-abs(d)*8)
    # ears: a leaning shell with a rim and a hollow
    E=P['ear']; c=np.array([.96*P['top'],.14,P['earz']]); a=P['earout']; u=q-c; ux=u[...,0]*np.cos(a)-u[...,1]*np.sin(a)*1; uy=u[...,0]*np.sin(a)+u[...,1]*np.cos(a)
    s=np.stack([uy,ux,u[...,2]],-1) # s0: across the ear, s1: thickness
    s=np.stack([s[...,0]-E*.42,s[...,1]-.03,s[...,2]-s[...,0]*.12],-1); w2=1-.22*ss(.1,-1,s[...,2]/E)
    disc=ell(s,(0,0,0),(E*.70,.115,E*.98)); hol=ell(s/np.stack([w2,np.ones_like(w2),np.ones_like(w2)],-1),(-.02,.135,.03),(E*.50,.13,E*.74)); ear=sx(disc,-hol,.06); ear=su(ear,ell(s,(-E*.40,.03,-.03),(E*.17,.09,E*.24)),.07); ear=su(ear,cap(s,(-E*.1,.02,E*.52),(E*.18,.02,-E*.30),.045,.05),.07)
    d=su(d,ear,.07)
    N=P['neck']; d=su(d,cap(p,(0,.18,-.55),(0,.24,-3.0),N*1.0,N*1.12),.16)
    return d
def bake(P,h=.0225):
    P={**DEF,**P}; lo=np.array([-1.75,-1.75,-2.6]); hi=np.array([1.75,1.45,1.55]); n=((hi-lo)/h).astype(int)
    ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]; D=np.empty(n,np.float32)
    # coarse pass first, then only the blocks near the surface in full detail
    k=6; c=[a[::k] for a in ax]; C=sdf(np.stack(np.meshgrid(*c,indexing='ij'),-1),P); idx=[np.clip(np.arange(m)/k,0,len(c[i])-1) for i,m in enumerate(n)]
    from scipy.ndimage import zoom
    g=np.stack(np.meshgrid(*idx,indexing='ij'),0).astype(np.float32); D=map_coordinates(C.astype(np.float32),g,order=1); M=abs(D)<h*4.5+.03; q=np.stack([ax[i][w] for i,w in enumerate(np.nonzero(M))],-1); out=np.empty(len(q),np.float32)
    for i in range(0,len(q),400000): out[i:i+400000]=sdf(q[i:i+400000],P)
    D[M]=out
    v,f,_,_=marching_cubes(D,0,spacing=(h,)*3); v=v+lo
    from scipy.sparse import coo_matrix,diags
    E=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(v),)*2).tocsr(); A=((A+A.T)>0).astype(float); A=diags(1/np.asarray(A.sum(1)).ravel())@A
    for w in(.6,-.62,.6,-.62,.6,-.62): v=v+w*(A@v-v)
    x,y,z=v.T; X=abs(x); g=lambda c,s:np.exp(-(((v*[1,1,1]*np.array([1,1,1])-0)[:,None,:]*0).sum()+(((X-c[0])/s[0])**2+((y-c[1])/s[1])**2+((z-c[2])/s[2])**2)))
    nx,ny,nr=P['nose']; w=P['mouth']; lz=P['mz']+P['smile']*np.clip(X/w,0,1.3)**2+P.get('skew',0)*x
    blush=np.clip(.75*g((.60,-.78,P['ez']-.44),(.27,.45,.20))+.95*g((0,-1.1-P['nlen'],P['nz']-.02),(nx*1.1,.3,nr*1.1))+1.0*ss(1.02,1.22,X)*(z<.4),0,1)
    lip=np.where(y<-.2,ss(1.06,.86,X/w)*np.maximum(ss(.115,.06,z-lz)*(z>=lz),ss(.145,.08,lz-z)*(z<lz)),0)
    line=np.where(y<-.2,ss(1.12,.98,X/w)*np.exp(-((z-lz)/.013)**2),0)
    e=np.stack([X,y,z],-1)-np.array([P['ex'],-.66,P['ez']]); r=np.linalg.norm(e,axis=1); a=np.arctan2(e[:,0],-e[:,1]); b=np.arcsin(np.clip(e[:,2]/r,-1,1)); ow,oh=P['open']; o=np.sqrt((a/ow)**2+((b-P['lidz'])/np.where(b>P['lidz'],oh,oh*.92))**2)
    rim=ss(1.13,1.02,o)*(r<P['eye']+.09)*(e[:,1]<.1)*np.where(b>P['lidz'],1,.35)
    return dict(v=v,f=f[:,::-1],blush=blush,lip=lip,line=line,rim=rim,D=D,lo=lo,h=h,P=P)
class Field:
    def __init__(s,D,lo,h): s.D,s.lo,s.h=D,lo,h
    def __call__(s,p): return map_coordinates(s.D,((np.asarray(p)-s.lo)/s.h).T,order=1,mode='nearest')
    def grad(s,p):
        p=np.asarray(p); e=s.h*1.5; g=np.stack([s(p+np.eye(3)[i]*e)-s(p-np.eye(3)[i]*e) for i in range(3)],-1); return g/(np.linalg.norm(g,axis=-1,keepdims=True)+1e-9)
