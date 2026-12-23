# Renders garments as lit, textured surfaces. Units: 100 x 124 box, K pixels per unit.
import numpy as np, re, sys
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt, map_coordinates, shift as nshift
import os,functools
K=int(os.environ.get('K','7')); Q=K/9; W,H=100*K,124*K; Y,X=np.mgrid[0:H,0:W].astype(np.float32); rng=np.random.default_rng(7)
def pts(d,mirror=False):
    t=re.findall(r'[MLCZ]|-?\d*\.?\d+',d); i=0; subs=[]; cur=None; p=None; c=None
    while i<len(t):
        if t[i].isalpha(): c=t[i]; i+=1
        if c=='Z': cur.append(cur[0]); continue
        n={'M':1,'L':1,'C':3}[c]; q=[(float(t[i+2*j]),float(t[i+2*j+1])) for j in range(n)]; i+=2*n
        if c=='M': cur=[q[0]]; subs.append(cur); c='L'
        elif c=='L': cur.append(q[0])
        else:
            for s in np.linspace(0,1,26)[1:]: a=1-s; cur.append(tuple(a**3*p[k]+3*a*a*s*q[0][k]+3*a*s*s*q[1][k]+s**3*q[2][k] for k in (0,1)))
        p=q[-1]
    return [[(100-x,y) if mirror else (x,y) for x,y in s] for s in subs]
def mask(d,stroke=0,mirror=False):
    q=3; im=Image.new('L',(W*q,H*q)); dr=ImageDraw.Draw(im)
    for s in pts(d,mirror):
        s=[(x*K*q,y*K*q) for x,y in s]
        if stroke:
            r=stroke*K*q/2; dr.line(s,fill=255,width=int(2*r),joint='curve')
            for x,y in (s[0],s[-1]): dr.ellipse((x-r,y-r,x+r,y+r),fill=255)
        else: dr.polygon(s,fill=255)
    return np.asarray(im.resize((W,H),Image.BOX),np.float32)/255
def ridge(d,w,mirror=False):       # a tapered fold: full in the middle, nothing at the ends
    im=np.zeros((H,W),np.float32)
    for s in pts(d,mirror):
        s=np.array(s)*K; seg=np.r_[0,np.cumsum(np.hypot(*np.diff(s,axis=0).T))]; n=max(8,int(seg[-1]/3)); u=np.linspace(0,seg[-1],n); P=np.c_[np.interp(u,seg,s[:,0]),np.interp(u,seg,s[:,1])]; o=Image.new('L',(W,H)); dr=ImageDraw.Draw(o)
        for (x,y),t in zip(P,np.linspace(0,1,n)):
            r=w*K*.55*(np.sin(np.pi*min(1,t*.9+.12))**.8+.05); v=int(255*np.sin(np.pi*min(1,t*.92+.06))**.6); dr.ellipse((x-r,y-r,x+r,y+r),fill=v)
        im=np.maximum(im,np.asarray(o,np.float32)/255)
    return gf(im,w*K*.45)
@functools.lru_cache(400)
def nz(sy,sx,seed): r=gf(np.random.default_rng(seed).standard_normal((H,W)).astype(np.float32),(sy*Q,sx*Q)); return r/(r.std()+1e-9)
def rot(a): a=np.deg2rad(a); return X*np.cos(a)+Y*np.sin(a),-X*np.sin(a)+Y*np.cos(a)
def turn(f,a,seed=0):               # texture made upright, turned to follow a sleeve
    if not a: return f
    r=np.deg2rad(a); cx,cy=W/2,H/2; u=(X-cx)*np.cos(r)+(Y-cy)*np.sin(r)+cx; v=-(X-cx)*np.sin(r)+(Y-cy)*np.cos(r)+cy; return map_coordinates(f,[v,u],order=1,mode='reflect')
# --- fabrics: (fine height in pixels, brightness of the dye)
@functools.lru_cache(60)
def wool(a=0,s=1): f=turn(nz(3.2,.7,1),a+28)+turn(nz(3.2,.7,2),a-32)+.8*nz(1,1,3); return .062*f*s,1+.03*f+.022*nz(7,7,4)
@functools.lru_cache(60)
def cotton(a=0,s=1): return .1*nz(.8,.8,5)*s,1+.012*nz(1,1,6)
@functools.lru_cache(60)
def leather(a=0,s=1): f=nz(1.3,1.3,8); return .09*f*s,1+.02*nz(10,10,9)
@functools.lru_cache(60)
def denim(a=0,s=1):
    u,v=rot(a); tw=np.sin((u*1.0+v*.62)*2*np.pi/(4.6*Q)+.5*nz(2,2,12)); slub=turn(nz(26,.9,10),a); return .3*tw+.25*nz(.8,.8,11),1+.075*tw+.075*slub+.05*nz(.7,.7,13)
@functools.lru_cache(60)
def rib(a=0,p=2.0,s=1):
    u,v=rot(a); c=np.cos(u*2*np.pi/(p*K)); yarn=np.sin(v*2*np.pi/(.95*K)+2.2*np.abs(np.sin(u*np.pi/(p*K)))); g=np.clip(c*.5+.5,0,1)**.6; return s*(3.3*g+.7*g*yarn+.25*nz(1,1,14)),.80+.22*g+.03*yarn*g
@functools.lru_cache(60)
def stitch(a=0,w=1.55,s=1):
    u,v=rot(a); q=(u/(w*K))%1; m=np.abs(q-.5)*2; ph=v/(1.25*K)+m*.62; b=np.sqrt(np.clip(1-(2*np.abs(m-.5))**2,0,1)); r=.5+.5*np.cos(2*np.pi*ph); return s*(1.5*b*(.55+.6*r)+.2*nz(1,1,15)),.84+.17*b*(.5+.5*r)
@functools.lru_cache(60)
def cable(a=0,cx=50,s=1):           # a wide middle plait, two ropes at each side, ribs between
    u,v=rot(a); u=u-(cx*K if not a else 0); x=u/K; y=v/K; h,al=stitch(a,1.5,.8); h=h.copy(); al=al.copy()
    def rope(c,w,P,n):
        nonlocal h,al
        best=np.full_like(x,-1.); shade=np.zeros_like(x)
        for k in range(n):
            ph=2*np.pi*(y/P+k/n); A=w*(.46 if n==2 else .6); hw=w*(.56 if n==2 else .42); o=c+A*np.sin(ph); sl=A*2*np.pi/P*np.cos(ph); ca=1/np.sqrt(1+sl*sl); d=(x-o)*ca/hw; up=np.cos(ph) if n==2 else np.sin(2*ph)
            along=y/ca+(x-o)*sl*ca; r=np.abs(d); st=.5+.5*np.cos(2*np.pi*(along/1.5+np.abs(d*1.5)*.45)); z=np.sqrt(np.clip(1-d*d,0,1))*.72+.26*up+.07*st*(r<1); on=r<1; z=np.where(on,z,-1); shade=np.where(z>best,.80+.13*st+.10*np.clip(1-r*r,0,1)+.05*up,shade); best=np.maximum(best,z)
        inn=np.abs(x-c)<w*1.25; e=gf(((best>-.9)&inn).astype(np.float32),1.2); gut=gf((np.abs(x-c)<w*1.22).astype(np.float32),3); h=h*(1-gut)-2.5*gut*(1-e)+e*np.maximum(best,0)*11; al=al*(1-e)*(1-.22*gut)+e*np.maximum(shade,.72)
    if a: rope(((cx)),3.4,11,2)
    else:
        rope(0,5.2,13,3)
        for c in (-13.5,13.5): rope(c,3.3,10.5,2)
    return s*(h+.22*nz(1,1,16)),al
def check(m,cols,a=0,x0=0):         # woven check for the scarf
    u,v=rot(a); x=(u/K-x0); y=v/K; f=np.zeros((H,W,3),np.float32)+np.array(cols[0],np.float32)
    def band(t,p,o,w): q=(t-o)%p; return ((q<w)).astype(np.float32)
    for p,o,w,c,k in m:
        for t in (x,y): b=gf(band(t,p,o,w),.6)[...,None]*k; f=f*(1-b)+np.array(cols[c],np.float32)*b
    return f
L=np.array([-.46,-.58,.67]); L=L/np.linalg.norm(L); HV=(L+[0,0,1]); HV=HV/np.linalg.norm(HV)
hexc=lambda c: np.array([int(c[i:i+2],16) for i in (1,3,5)],np.float32)/255
class G:
    an=1.25
    def depth(s,m):                  # how far inside; cloth hangs on past its hem, so it does not roll in there
        b=m>.5; ys=np.flatnonzero(b.any(1))
        if s.an>1 and len(ys)>14*K: y=ys[-1]-5*K; b=b.copy(); b[y:]|=b[y:].any(0); b=np.vstack([b,np.repeat(b[-1:],12*K,0)]); return edt(b,sampling=(s.an,1))[:H].astype(np.float32)
        return edt(b).astype(np.float32)
    def __init__(s): s.c=np.zeros((H,W,3),np.float32); s.a=np.zeros((H,W),np.float32)
    def part(s,d,col,fab=None,R=9,h=5,edge=.9,eh=.9,folds=(),noise=None,shadow=(2.2,.9,1.6,.42),spec=0,gloss=30,stroke=0,mirror=False,m=None,amb=.50,ao=.17,fade=None,gain=1):
        m=mask(d,stroke,mirror) if m is None else m; dt=s.depth(m); f,al=fab if fab is not None else (0,1)
        t=np.clip(dt/(R*K),0,1); z=h*K*.5*np.sqrt(np.clip(1-(1-t)**2,0,1)); dt=edt(m>.5).astype(np.float32); t=np.clip(dt/(edge*K),0,1); z=z+eh*K*.24*np.sqrt(np.clip(1-(1-t)**2,0,1)); z=gf(z,1.6*Q)
        for fd in folds: z=z+fd[2]*K*ridge(fd[0],fd[1],mirror)
        if noise is not None: z=z+noise*Q
        z=z+f*Q; gy,gx=np.gradient(z); n=1/np.sqrt(1+gx*gx+gy*gy); dif=np.clip((-gx*L[0]-gy*L[1]+L[2])*n,0,None)/L[2]; sh=amb+(1-amb)*dif; sh=np.where(sh>1,1+(sh-1)*.55,sh)
        occ=1-ao*np.exp(-dt/(2.2*K)); col=np.zeros((H,W,3),np.float32)+(hexc(col) if isinstance(col,str) else col)
        if fade is not None: col=col*(1-fade[...,None])+fade[...,None]*np.array([.80,.86,.93],np.float32)
        lit=(sh*occ*al*gain)[...,None]; out=col*lit; out=out*(1+(1-np.clip(lit,0,1))*np.array([-.05,-.015,.07])) 
        if spec: out=out+spec*(np.clip((-gx*HV[0]-gy*HV[1]+HV[2])*n,0,1)**gloss*occ)[...,None]
        if shadow and s.a.max()>0: b,dx,dy,o=shadow; k=gf(nshift(m,(dy*K,dx*K),order=1),b*K*.5)*o; s.c=s.c*(1-k*(1-m)*(1) )[...,None]
        s.c=s.c*(1-m[...,None])+np.clip(out,0,1)*m[...,None]; s.a=s.a+m*(1-s.a); return s
    def line(s,d,w=.35,k=.45,mirror=False):     # a pressed seam: dark groove, light lip
        g=gf(mask(d,w,mirror),.7); s.c=s.c*(1-k*g)[...,None]; q=nshift(g,(1.6*Q,1.6*Q),order=1); s.c=np.clip(s.c*(1+.22*q)[...,None],0,1)
    def sew(s,d,col,w=.34,on=1.25,off=.7,mirror=False):
        for q in pts(d,mirror):
            q=np.array(q); L_=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]; u=0
            while u<L_[-1]:
                a,b=[(np.interp(t,L_,q[:,0]),np.interp(t,L_,q[:,1])) for t in (u,min(u+on,L_[-1]))]; u+=on+off
                p=f"M{a[0]} {a[1]}L{b[0]} {b[1]}"; s._st=np.maximum(getattr(s,'_st',np.zeros((H,W),np.float32)),0); r=W/100
                x0,x1,y0,y1=[int(v) for v in (min(a[0],b[0])*K-6,max(a[0],b[0])*K+6,min(a[1],b[1])*K-6,max(a[1],b[1])*K+6)]
                P0=np.array(a)*K; D=np.array(b)*K-P0; yy,xx=Y[y0:y1,x0:x1],X[y0:y1,x0:x1]; t=np.clip(((xx-P0[0])*D[0]+(yy-P0[1])*D[1])/(D@D+1e-6),0,1); e=np.hypot(xx-P0[0]-t*D[0],yy-P0[1]-t*D[1])
                dk=np.clip(1-(e-.6)/(w*K*.95),0,1)*.35; lt=np.clip((w*K*.5-e)/1.1+.5,0,1); c=s.c[y0:y1,x0:x1]; c*= (1-dk)[...,None]; c[:]=c*(1-lt[...,None])+hexc(col)*(1.12-.35*e/(w*K))[...,None]*lt[...,None]
    def disc(s,x,y,r,col,**k): d=f"M{x-r} {y}"+"".join(f"L{x-r*np.cos(t)} {y-r*np.sin(t)}" for t in np.linspace(0,2*np.pi,40)); return s.part(d,col,**k)
    def img(s):
        a=s.a[...,None]; c=np.clip(s.c/np.maximum(a,1e-3),0,1); g=(c@np.array([.3,.59,.11],np.float32))[...,None]; c=(g+(c-g)*.80)*.95; s.c=c*np.maximum(a,1e-3); return Image.fromarray((np.dstack([np.clip(s.c/np.maximum(a,1e-3),0,1),s.a])*255).astype(np.uint8))
