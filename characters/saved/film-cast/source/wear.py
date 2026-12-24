"""Clothes in the animated-film manner: big soft volumes, few pillowy folds, true yarn. Metres."""
import numpy as np
from cloth import *; from body import *; from head import ss,ell,cap,su,sx
def wrap(a): return (a+np.pi)%(2*np.pi)-np.pi
def folds(nv,nu,cr,L,circ):
    """cr: rows of (v, angle, reach, depth, width, tilt). v and width as a share of the length."""
    v=np.linspace(0,1,nv)[:,None]; a=np.arange(nu)[None]/nu*2*np.pi; D=np.zeros((nv,nu))
    for v0,a0,re,dp,wd,ti in cr:
        q=wrap(a-a0); m=np.exp(-(q/re)**2); d=(v-(v0+ti*q+.012*np.sin(q*3+v0*40)))/wd; D+=m*dp*(-np.exp(-d**2)+.62*np.exp(-((abs(d)-1.9)/1.15)**2))
    return D
def normals(G):
    a=np.roll(G,-1,1)-np.roll(G,1,1); b=np.gradient(G,axis=0); n=np.cross(b,a); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; c=G.mean(1,keepdims=True); return n if ((G-c)*n).sum()>0 else -n
def puff(G,D): return smooth(G+normals(G)*D[...,None],2)
def uvgrid(G):
    nv,nu=G.shape[:2]; du=np.linalg.norm(np.roll(G,-1,1)-G,axis=-1).mean(); dv=np.linalg.norm(np.diff(G,axis=0),axis=-1).mean(); return np.stack(np.meshgrid(np.arange(nu)*du,-np.arange(nv)*dv),-1).reshape(-1,2)
def plain(name,G,mat,thick=.0025,gap=0.):
    nv,nu=G.shape[:2]; G=G if gap else np.roll(G,nu//2,1); E=np.concatenate([G,G[:,:1]],1)
    if gap: k=int(round(gap*nu)); E=E[:,k:nu+1-k]; nu=E.shape[1]-1
    d=uvgrid(E); o=mesh(name,E.reshape(-1,3),gridfaces(nv,nu+1,False),mat,uv=d); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=thick; m.offset=0; return o
def torso(F,w=.156,d=.108,length=.37,neck=(.050,.050),slope=.045,hem=.93,nv=120,nu=200,seed=1,amount=1.,open_=0):
    s=F.sh; G,L=rings([(neck[0],neck[1],s+slope,.010),(neck[0]*1.25,neck[1]*1.18,s+slope-.012,.008),(w*.56,d*.72,s+slope*.28,.004),(w*.79,d*.88,s-.036,.002),(w*.93,d*.97,s-.095,0),(w,d,s-.17,0),(w,d*1.02,s-length*.78,0),(w*hem*1.03,d*hem*1.04,s-length*.95,0),(w*hem*.95,d*hem*.96,s-length,0)],nv,nu,2.25)
    r=np.random.default_rng(seed); cr=[(.36,1.05,.5,.006,.045,-.10),(.36,-1.05,.5,.006,.045,.10),(.52,1.3,.6,.005,.05,-.07),(.55,-1.25,.6,.005,.05,.08),(.86,.5,.9,.005,.03,.03),(.87,-.9,.8,.006,.028,-.03),(.80,1.7,.7,.006,.035,.05),(.80,-1.8,.7,.006,.035,-.05),(.84,3.0,1.,.006,.03,.02),(.45,3.1,.9,.004,.05,.03)]
    a=np.arange(nu)[None]/nu*2*np.pi; v=np.linspace(0,1,nv)[:,None]; D=folds(nv,nu,[(q[0]+r.normal()*.015,)+q[1:3]+(q[3]*amount,)+q[4:] for q in cr],L,0)+.0035*amount*ss(.5,.85,v)*np.sin(a*5+seed)*np.sin(a*2+1); return puff(G,D)
def sleeve(F,sd=1,r=.066,cuff=.034,bal=1.12,nv=120,nu=120,seed=2,amount=1.,end=None,top=.050,bunch=1.):
    W=F.W if end is None else F.S+(F.W-F.S)*end; s=F.sh; pts=[(F.shw-.040,.004,s-.062),(F.shw+.004,.006,s-.078),tuple(F.E+[.010,.006,.02]),tuple(W+[.002,0,.0])]
    if end is not None and end<.62: pts=[pts[0],pts[1],tuple(F.S+(F.E-F.S)*(end/.52)+[.014,0,0])]
    G,L=tube(pts,[top,r*.90,r*.98,r*1.0,r*bal,r*bal*.93,cuff*1.12],[top,r*.86,r*.92,r*.95,r*bal*.96,r*bal*.9,cuff*1.08],nv,nu); q=np.random.default_rng(seed); cr=[]
    if end is None or end>.62:
        cr=[(.50,.3,.8,.0085,.030,.02),(.565,-.5,.9,.008,.026,-.03),(.44,3.3,.7,.005,.04,.04)]
        for i,vv in enumerate(np.linspace(.66,.93,int(5*bunch)+1)): cr.append((vv+q.normal()*.012,q.uniform(-3,3),q.uniform(.8,1.5),.0105*(.75+.4*q.random()),.021,q.uniform(-.035,.035)))
        for i in range(int(4*bunch)): cr.append((q.uniform(.68,.95),q.uniform(-3,3),q.uniform(.5,.9),.007,.018,q.uniform(-.05,.05)))
    else: cr=[(.62,.4,.8,.004,.05,.05),(.75,-1.2,.8,.004,.05,-.05)]
    D=folds(nv,nu,[(c[0],c[1],c[2],c[3]*amount)+c[4:] for c in cr],L,0); G=puff(G,D); return G*[sd,1,1] if sd>0 else (G*[-1,1,1])[:,::-1]
def band(G0,pts=None,h=.03,n=26,out=.0,r=None,taper=1.):
    """a straight rib that goes on from the last ring of a grid"""
    a=G0[-1]; c=a.mean(0); t=(G0[-1]-G0[-6]).mean(0); t/=np.linalg.norm(t); v=np.linspace(0,1,n)[:,None,None]; R=(a-c)[None]*(1+(taper-1)*v+out*np.sin(v*np.pi)); return c+R+t*h*v
def collar(G,h=.026,n=26,lean=1.02,roll=.10):
    a=G[2]; c=a.mean(0); v=np.linspace(0,1,n)[:,None,None]; k=(c+(a-c)[None]*(lean*(1-.10*v)+roll*np.sin(v*np.pi)))+np.array([0,.0,1.])*h*v+np.array([0,.004,0])*v; return k[::-1]
def knit(name,G,col,gauge,rib=0,gap=0.,mat=None,fuzz=0,ply=3,rng=None,seed=1,skip=0.,depth=1.,vmax=1.):
    """gauge: size of a stitch in metres"""
    m=mat or yarnmat(col); S=Surf(G); circ=np.linalg.norm(np.roll(G,-1,1)-G,axis=-1).sum(1)[len(G)//2]; L=np.linalg.norm(np.diff(G,axis=0),axis=-1).sum(0).mean(); c=max(12,int(circ/gauge)); 
    if rib: c=int(round(c/(2*rib)))*2*rib
    rows=max(2,int(L*(vmax-skip)/(gauge*.80))); yarn(name,S,c,rows,m,rib=rib,ply=ply,fuzz=fuzz,rng=np.random.default_rng(seed),v0=skip,v1=vmax,depth=depth,gap=gap); inn=G-normals(G)*gauge*.42; k=N('under'); q=np.array(srgb(col)); k.pbr(Base_Color=tuple(q[:3]*.42)+(1.,),Roughness=1.); plain(name+'_u',inn,k.m,.001,gap=gap); return m
def hand(p,g=.25):
    Rx=lambda q:q
    d=su(ell(p,(0,1.5,0),(1.9,5,2.5)),ell(p,(.1,-4.4,.1),(1.75,4.7,3.9)),1.8); F=[(-2.9,-7.9,[2.9,2.0,1.7],.86),(-1.0,-8.5,[3.6,2.5,1.9],.96),(.95,-8.6,[3.9,2.7,2.0],.98),(2.85,-8.2,[3.5,2.4,1.9],.95)]; f=None
    for i,(z,y,L,r) in enumerate(F):
        a=np.array([0.05,y+1.2,z*.93]); an=.16+.05*(3-i)+g*.95; c=None
        for j,l in enumerate(L): b=a+l*np.array([np.sin(an),-np.cos(an),-.03*z*.4]); s=cap(p,a,b,r*(1-.05*j),r*(1-.05*(j+1))); c=s if c is None else su(c,s,.3); an+=.30+.05*(3-i)+g*(1.05 if j==0 else .75); a=b
        f=c if f is None else su(f,c,.12)
    d=su(d,f,.8); a=np.array([.7,-1.9,2.6]); t=None
    for l,an,r,k in((3.4,.55,1.15,.36),(2.7,.32-g*.3,1.05,.36),(2.2,.12-g*.3,.95,.36)): b=a+l*np.array([k,-np.cos(an),np.sin(an)]); s=cap(p,a,b,r,r*.92); t=s if t is None else su(t,s,.3); a=b
    return su(d,t,1.)
_h=None
def hands(F,mat,size=.0068,turn=.35):
    global _h
    if _h is None: _h=march(hand,(-4,-20,-6),(10,6,9),.28)
    v,f=_h; d=F.W-F.E; d/=np.linalg.norm(d)
    for sd in(1,-1):
        # palm to the thigh (-x for the right side of the picture), thumb to the front (-y)
        q=np.stack([-v[:,0],-v[:,2],v[:,1]],-1)*size; c,s=np.cos(turn),np.sin(turn); q=np.stack([q[:,0]*c-q[:,1]*s,q[:,0]*s+q[:,1]*c,q[:,2]],-1); p=F.W+q+np.array([d[0],d[1],0])*(-q[:,2:3]); p=p*[sd,1,1]; g=f if sd<0 else f[:,::-1]; k=np.zeros(len(p)); tip=ss(-9,-14,v[:,1]); mesh('hand',p,g[:,::-1],mat,dict(blush=.35+.65*tip,lip=k,line=k,rim=k,scalp=k,freck=k))
def trousers(F,mat,leg=(.066,.058,.056),hem=.085,wide=1.,cuff=0,folds_=1.,waist=None,seed=3,flare=0,low=None,stitch='#C48A4A',rough=None,pockets=True):
    """leg: radii at thigh, knee, hem"""
    top=waist or F.waist; H=F.H; K=F.K; A=F.A; r=np.random.default_rng(seed); hemz=hem; cx0,cx1=H[0],A[0]; cyc=[(q,r.uniform(-3,3),r.uniform(.7,1.3)) for q in np.linspace(.02,.17,5)]+[(F.K[2]-hem+q,s,.8) for q,s in((.03,2.9),(-.005,.3),(-.04,3.3))]+[(H[2]-hem-.075,-.2,.7),(H[2]-hem-.11,.3,.6)]
    def axis(z): t=np.clip((H[2]-z)/(H[2]-A[2]),0,1.1); return cx0+(cx1-cx0)*t, -.010*np.sin(np.clip(t,0,1)*np.pi)+.004
    def f(p,o=0.):
        sg=np.where(p[...,0]>0,1.,-1.); x,y,z=abs(p[...,0]),p[...,1],p[...,2]; ax,ay=axis(z); R=np.interp(z,[hemz,F.K[2],H[2]-.05,H[2]+.02],[leg[2]+flare,leg[1],leg[0],leg[0]*.98]); a=np.arctan2(x-ax,-(y-ay)); D=np.zeros_like(x); h=z-hemz
        for i,(q,a0,re) in enumerate(cyc):
            dp=(.0062 if i<5 else .0055 if i<8 else .0035)*folds_; w=.0105 if i<5 else .013; a0=a0+sg*(.9+.5*np.sin(i*2.1)); u=(h-q-sg*.004*np.sin(i*3.)-.012*sg*np.sin(wrap(a-a0)*1.0)-.004*np.sin(a*3+i))/w; D+=np.exp(-(wrap(a-a0)/re)**2)*dp*(-np.exp(-u**2)+.62*np.exp(-((abs(u)-1.9)/1.15)**2))
        q=np.sqrt(((x-ax)/1.0)**2+((y-ay)/1.0)**2)-R-D; d=np.maximum(q*.95,np.maximum(hemz-z,z-H[2]-.03)); u=np.clip((z-H[2]+.07)/(top-H[2]+.07),0,1); px=(cx0+leg[0]*.99)*(1-u)+F.hipw[0]*1.05*wide*u+.006*np.sin(u*np.pi); py=leg[0]*1.02*(1-u)+F.hipw[1]*1.08*wide*u+.004*np.sin(u*np.pi); pe=(((abs(p[...,0])/px)**2.3+(abs(y-.004)/py)**2.3)**(1/2.3)-1)*np.minimum(px,py)-D*.5; pe=np.maximum(pe,z-top); pe=sx(pe,H[2]-.018+.9*abs(p[...,0])**1.3*0-z,.03); taper=0.
        d=su(d,pe,.022)
        if cuff: cd=np.maximum(abs(q+D*.7-.0045)-.0045,np.maximum(hemz-.002-z,z-hemz-cuff)); d=np.minimum(d,cd-.0015)
        return d-o
    bx=max(F.hipw[0]*wide*1.35+.02,A[0]+max(leg)+.03)+flare; v,t=march(f,(-bx,-.125-flare,hem-.012),(bx,.125+flare,top+.012),.0028)
    e=.0015; g=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9; v=v-g*f(v)[:,None]*.9
    ax,ay=axis(v[:,2]); a=np.arctan2(abs(v[:,0])-ax,-(v[:,1]-ay)); inC=(v[:,2]<hemz+cuff)&(cuff>0); o=mesh('trousers',v,t,mat,dict(ang=a*.06,hgt=v[:,2],cuffed=inC.astype(float))); 
    # seams with real stitches
    def proj(p):
        for _ in range(12):
            g=np.stack([f(p+np.eye(3)[i]*e)-f(p-np.eye(3)[i]*e) for i in range(3)],-1); g/=np.linalg.norm(g,axis=1,keepdims=True)+1e-9; p=p-g*f(p)[:,None]*.8
        return p,g
    if stitch:
        L=[]; zz=np.linspace(H[2]+.045,hemz+cuff+.004,150)
        for sd in(1,-1):
            x,y=axis(zz); L.append(np.stack([(x+.09)*sd,y+.004+0*zz,zz],-1))
        for zf in([hemz+.012] if not cuff else []):
            for sd in(1,-1): q=np.linspace(-np.pi,np.pi,150); x,y=axis(np.full(150,zf)); L.append(np.stack([(x+np.sin(q)*.09)*sd,y-np.cos(q)*.09,np.full(150,zf)],-1))
        z2=np.linspace(top-.022,H[2]-.0,60); L.append(np.stack([.010*np.ones(60)*np.clip((z2-H[2]+.01)/.03,0,1),np.full(60,-.12),z2],-1))
        for sd in(1,-1): q=np.linspace(0,1,60); L.append(np.stack([sd*(.052+.040*q),np.full(60,-.115)+.05*q,top-.022-.050*q**2.2],-1))
        for q in(-1,1): u=np.linspace(-1.5,1.5,150); L.append(np.stack([np.sin(u)*.12,-np.cos(u)*.12*np.ones(150),np.full(150,top-.022)],-1))
        S=[]
        for l in L:
            p,g=proj(l); c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; n=int(c[-1]/.0052)
            for i in range(n):
                s=np.array([i+.12,i+.45,i+.80])*.0052; j=np.stack([np.interp(s,c,p[:,k]) for k in range(3)],-1); m=np.stack([np.interp(s,c,g[:,k]) for k in range(3)],-1)
                if abs(f(j)).max()>.0015 or np.linalg.norm(j[2]-j[0])>.005: continue
                S.append(j+m*np.array([[-.0002],[.0007],[-.0002]]))
        k=N('thread'); k.pbr(Base_Color=srgb(stitch),Roughness=.6); strands('stitch',np.array(S),.00055,k.m)
    return f
def denim(col,rough=.85,fade=.5):
    k=N('denim'); c=np.array(srgb(col)); t=k.n('ShaderNodeTexCoord'); m=k.n('ShaderNodeSeparateXYZ'); k.l(t.outputs['Object'],m.inputs[0]); a,h=k.attr('ang'),k.attr('hgt'); f=2*np.pi/.0036; tw=k.math('MULTIPLY_ADD',k.math('SINE',k.math('MULTIPLY',k.math('ADD',a,k.math('MULTIPLY',h,.7)),f)),.5,.5); w=k.n('ShaderNodeCombineXYZ'); k.l(k.math('MULTIPLY',a,900),w.inputs[0]); k.l(k.math('MULTIPLY',h,40),w.inputs[1]); sl=k.n('ShaderNodeTexNoise'); sl.inputs['Scale'].default_value=1.; k.l(w.outputs[0],sl.inputs['Vector']); big=k.noise(11,4); li=tuple(np.clip(c[:3]*1.9+.05,0,1))+(1.,)
    b=k.mix(k.math('MULTIPLY',tw,.42),tuple(c[:3]*.8)+(1.,),li); b=k.mix(k.ramp(sl.outputs[0],[(.35,(0,0,0,1)),(.75,(.75,.75,.75,1))]),b,tuple(c[:3]*.45)+(1.,)); b=k.mix(k.math('MULTIPLY',k.math('SUBTRACT',big,.40),fade*2.2),b,li); b=k.mix(k.math('MULTIPLY',k.attr('cuffed'),.42),b,li); k.pbr(Base_Color=b,Roughness=rough,Sheen_Weight=.2,Specular_IOR_Level=.2,Normal=k.bump(k.math('ADD',tw,sl.outputs[0]),.7,.0009)); return k.m
def solid(col,rough=.6,bump=0,scale=300,coat=0,spec=.4,sheen=0):
    k=N('solid'); q=dict(Base_Color=srgb(col),Roughness=rough,Coat_Weight=coat,Coat_Roughness=.15,Specular_IOR_Level=spec,Sheen_Weight=sheen)
    if bump: n=k.noise(scale,3); q['Normal']=k.bump(n,bump,.001); c=np.array(srgb(col)); q['Base_Color']=k.mix(k.math('MULTIPLY',n,.5),tuple(c[:3]*.78)+(1.,),tuple(np.clip(c[:3]*1.12,0,1))+(1.,))
    k.pbr(**q); return k.m
def sneakers(F,upper='#B5834F',sole='#EDE6D8',lace='#F1EADC',toe='#EFE8DA',line='#2B3444',high=0,size=1.,out=.30,tongue=None,sock='#EDE7DA'):
    """a plump canvas shoe. local: toe to -y, origin under the ankle"""
    ML=dict(upper=solid(upper,.85,.5,700,sheen=.3),sole=solid(sole,.6,.15,200),lace=solid(lace,.8,.4,1500),toe=solid(toe,.5,.1,200),line=solid(line,.6),sock=solid(sock,.95,.5,600,sheen=.4),tongue=solid(tongue or upper,.9,.5,700))
    foot=lambda p,g=0.: su(ell(p,(0,-.062,.030),(.050+g,.072+g,.040+g)),su(ell(p,(0,.022,.034),(.038+g,.046+g,.044+g)),cap(p,(0,.018,.045),(0,.024,.075+high),.034+g,.032+g),.03),.035)
    outl=lambda p:su(np.sqrt((p[...,0]/.056)**2+((p[...,1]+.062)/.080)**2)-1,np.sqrt((p[...,0]/.044)**2+((p[...,1]-.020)/.056)**2)-1,.55)*.05
    so=lambda p: np.maximum(outl(p),abs(p[...,2]-.012)-.013+.004*ss(-.10,-.14,p[...,1]))-.0025
    ln=lambda p: np.maximum(abs(outl(p)-.0034)-.0012,abs(p[...,2]-.0165)-.0016)
    thr=lambda y,z: (z-.040)-1.05*(y+.050)          # the slanting opening
    up=lambda p: np.maximum(np.maximum(foot(p),.018-p[...,2]),np.maximum(p[...,2]-(.070+high),-foot(p,-.0045)))
    slit=lambda p: np.maximum(abs(p[...,0])-(.010+.10*np.clip(p[...,2]-.05,0,.05)),np.maximum(-(p[...,1]+.072),p[...,1]-.012))
    U=lambda p: sx(up(p),-np.maximum(slit(p),.045-p[...,2]),.004)
    cp=lambda p: np.maximum(foot(p,.0028),np.maximum(p[...,1]+.112-.012*np.clip(1-(p[...,0]/.05)**2,0,1),.018-p[...,2]))-.0012
    tg=lambda p: np.maximum(abs(foot(p,-.004))-.0028,np.maximum(abs(p[...,0])-.022,np.maximum(np.maximum(p[...,1]-.0,-.086-p[...,1]),p[...,2]-(.084+high))))-.001
    sk=lambda p: np.maximum(cap(p,(0,.022,.05),(0,.022,.112+high),.029,.027),0*p[...,0]-1)
    lo,hi=(-.075,-.16,-.006),(.075,.10,.135+high); P={}
    for n,f,h in(('sole',so,.0024),('line',ln,.0014),('upper',U,.0019),('toe',cp,.0022),('tongue',tg,.0019),('sock',sk,.003)): P[n]=march(f,lo,hi,h)
    # laces: rows across the slit and a bow
    La=[]; rows=5+int(high/.012); 
    def top_(x,y):
        z=np.full_like(x,.13+high)
        for _ in range(60): z=z-np.clip(foot(np.stack([x,y,z],-1),.0015),-.01,.01)*.8
        return z
    ys=np.linspace(-.070,-.012,rows)
    for i,y in enumerate(ys):
        t=np.linspace(-1,1,16); hw=.021
        for k in((1,-1) if i<rows-1 else (0,)): x=t*hw; yy=y+k*t*.0065; z=top_(x,yy)+.0014+.0022*np.cos(t*1.5); La.append(np.stack([x,yy,z],-1))
    c=np.array([0,ys[-1]-.004,float(top_(np.zeros(1),np.array([ys[-1]-.004]))[0])+.006])
    for sd in(1,-1):
        t=np.linspace(0,1,16); La.append(c+np.stack([sd*(.034*np.sin(t*np.pi*.94)**.8+.010*t),-.012*np.sin(t*2*np.pi)-.004*t,.010*np.sin(t*np.pi)-.012*t],-1)); La.append(c+np.stack([sd*(.030*t),-.016*t-.006*np.sin(t*3),.004*np.sin(t*3)-.026*t**1.6],-1))
    La=np.array(La)*size
    for sd in(1,-1):
        w=lambda v:(lambda q:np.stack([q[...,0]*np.cos(out)+q[...,1]*np.sin(out)*-1,q[...,0]*np.sin(out)+q[...,1]*np.cos(out),q[...,2]],-1)*[sd,1,1]+[sd*F.A[0],F.A[1]-.006,0])(np.asarray(v)*1.)
        for n,(v,f) in P.items(): mesh(n,w(v*size),f if sd>0 else f[:,::-1],ML[n])
        strands('lace',w(La),.0021*size,ML['lace'])

def fleece(name,G,col,n=60000,L=.0055,gap=0.,seed=1,rad=.00030,curl=.5,var=.25,thick=.003,face=None):
    """a soft brushed cloth: the shape plus a dense short pile"""
    m=yarnmat(col,.9,var); q=np.array(srgb(col)); k=N('base'); k.pbr(Base_Color=tuple(q[:3]*.92)+(1.,),Roughness=1.,Sheen_Weight=.4); plain(name,G,k.m,thick,gap); n=int(n*1.9); r=np.random.default_rng(seed); S=Surf(G,face=face); u=gap+(1-2*gap)*r.random(n); v=r.random(n); p,g=S(u,v,np.zeros(n)); d=g+r.normal(size=(n,3))*.55+np.array([0,0,-.35]); d/=np.linalg.norm(d,axis=1,keepdims=True); c=r.normal(size=(n,3))*curl; t=np.linspace(0,1,5)[None,:,None]; l=(L*r.uniform(.6,1.25,n))[:,None,None]; return strands(name+'_pile',p[:,None]+d[:,None]*l*t+c[:,None]*l*.5*t**2,np.linspace(rad,rad*.35,5),m,np.clip(r.normal(.5,.2,n),0,1))
def strip(G,u,width,out=.004,nu=14,v0=0.,v1=1.,nv=None):
    """an upright band along an open edge, as a flat closed tube"""
    S=Surf(G); nv=nv or len(G); v=np.linspace(v0,v1,nv); circ=np.linalg.norm(np.roll(G,-1,1)-G,axis=-1).sum(1); a=np.arange(nu*2)/(nu*2)*2*np.pi; R=np.zeros((nv,nu*2,3)); cc=np.interp(v,np.linspace(0,1,len(circ)),circ)
    for j,q in enumerate(a): R[:,j]=S(u+np.sign(np.cos(q))*abs(np.cos(q))**.5*width/2/cc,v,out+np.sin(q)*.0035*np.ones(nv))[0]
    return R
def patch(G,u0,u1,v0,v1,mat,out=.004,shape=None,nu=50,nv=40,name='patch',puffy=.004,thick=.003):
    S=Surf(G); a,b=np.meshgrid(np.linspace(-1,1,nu),np.linspace(0,1,nv)); w=shape(b) if shape else 1.; u=(u0+u1)/2+(u1-u0)/2*a*w; P=S(u.ravel(),(v0+(v1-v0)*b).ravel(),(out+puffy*(1-a**2)**.5*np.sin(np.clip(b,.02,.98)*np.pi)**.5).ravel())[0].reshape(nv,nu,3); 
    if mat is None: return P
    d=uvgrid(P); o=mesh(name,P.reshape(-1,3),gridfaces(nv,nu,False),mat,uv=d); m=o.modifiers.new('t','SOLIDIFY'); m.thickness=thick; m.offset=0; return P
def hood(F,z=.0,r=.033,w=.088,d=.080,drop=.050,nv=130,nu=60):
    """the hood lying on the shoulders: a soft roll, high at the back, meeting low in front"""
    t=np.linspace(0,1,nv)*2*np.pi; c=np.stack([np.sin(t)*w,.016-np.cos(t)*d,F.sh+.050+z-drop*(np.cos(t)*.5+.5)**1.6+.012*(np.cos(t)*-.5+.5)],-1); out=np.stack([np.sin(t),-np.cos(t),0*t],-1); rr=r*(.72+.42*(.5-.5*np.cos(t))**.8); a=np.arange(nu)/nu*2*np.pi; G=c[:,None]+out[:,None]*(np.cos(a)[None,:,None]*rr[:,None,None]*.95)+np.array([0,0,1.])*(np.sin(a)[None,:,None]*rr[:,None,None]*1.25); n=(G-c[:,None]); f=.10*np.sin(t*5)[:,None]*np.sin(a)[None]+.08*np.sin(t*9+1)[:,None]*np.cos(a*2)[None]; return G+n*f[...,None]
def cord(P,r,mat,name='cord'): strands(name,np.array(P)[None] if np.ndim(P)==2 else np.array(P),r,mat)
def ball(c,r,mat,flat=1.):
    a=np.linspace(0,np.pi,14)[:,None]; b=np.arange(24)[None]/24*2*np.pi; v=np.stack([np.sin(a)*np.cos(b),np.cos(a)*flat+0*b,np.sin(a)*np.sin(b)],-1)*r+c; return mesh('b',v.reshape(-1,3),gridfaces(14,24),mat)
def beanie(p,col,gauge=.0078,h=1.02,fuzz=4000,cuff=.40,y=.12,tilt=-.10,seed=1):
    H=p.H; Rz=np.array([(1.10,1.12,.36),(1.14,1.17,.55),(1.10,1.14,.92),(.96,1.02,1.22),(.66,.74,1.42),(.32,.38,1.53),(.05,.06,1.56)]); a=np.arange(160)/160*2*np.pi; t=np.linspace(0,1,90); q=np.stack([np.interp(t,np.linspace(0,1,7),Rz[:,i]) for i in range(3)],-1)
    from scipy.ndimage import gaussian_filter1d
    q=gaussian_filter1d(q,4,axis=0,mode='nearest'); G=np.stack([np.sin(a)[None]*q[:,:1],y-np.cos(a)[None]*q[:,1:2],np.repeat(q[:,2:],160,1)*h],-1); c,s=np.cos(tilt),np.sin(tilt); T=lambda G:p.w(np.stack([G[...,0],G[...,1]*c-(G[...,2]-.4)*s,G[...,1]*s+(G[...,2]-.4)*c+.4],-1)); m=yarnmat(col); knit('cap',T(G)[::-1],col,gauge,rib=1,mat=m,fuzz=fuzz,vmax=.96); v=np.linspace(0,1,30)[:,None]; C=np.stack([np.sin(a)[None]*(1.17+.05*np.sin(v*np.pi)),y-np.cos(a)[None]*(1.20+.05*np.sin(v*np.pi)),np.repeat(.30+cuff*v,160,1)],-1); knit('turn',T(C)[::-1],col,gauge,rib=1,mat=m,fuzz=fuzz//2)

def coatmat(col,rough=.32):
    k=N('coat'); q=np.array(srgb(col)); n=k.noise(16,3); k.pbr(Base_Color=k.mix(k.math('MULTIPLY',n,.35),tuple(q),tuple(q[:3]*.78)+(1.,)),Roughness=rough,Coat_Weight=.35,Coat_Roughness=.2,Sheen_Weight=.1,Normal=k.bump(k.noise(700,2),.12,.0005)); return k.m
def headscarf(p,F,mat,front=.0,seed=1):
    """a light shawl: over the crown, loose round the neck, one end over the shoulder. Sculpted in head units."""
    s=p.P; sh=(F.sh-p.O[2])/p.H
    def base(q):
        d=ell(q,(0,.17,.36),(1.20,1.24,1.10)); d=su(d,ell(q,(0,.10,-.62),(1.02,.98,.80)),.35); d=su(d,ell(q,(0,.02,sh+.42),(1.12,.98,.44)),.30); return d
    def f(q):
        x,y,z=q[...,0],q[...,1],q[...,2]; a=np.arctan2(x,-y); low=ss(-.35,-1.0,z); up=1-low
        fo=.050*low*np.sin((z*1.0+.42*np.sin(a*.5+.6)+.10*np.sin(a*2))*13)+.022*low*np.sin((z+.6*np.sin(a*.5+1))*27)+.020*up*np.sin((y*.9+z*.5+.2*np.sin(x*2))*9)*ss(-.6,.2,y)
        b=base(q)-fo; sh1=np.maximum(b,-(b+.055)); hole=ell(q,(0,-1.05,-.10+front),(.90,.98,1.20)); hole=np.maximum(hole,y-(.02+.20*ss(.3,1.2,z))); return sx(sh1,-hole,.05)
    v,t=march(f,(-1.6,-1.45,sh-.35),(1.6,1.75,1.75),.026); o=mesh('scarf',p.w(v),t,mat,dict(ang=v[:,0],hgt=v[:,2])); return o

def weave_obj(col,col2):
    """thin scarf cloth with soft stripes"""
    k=N('scarf'); a,b=np.array(srgb(col)),np.array(srgb(col2)); n=k.noise(500,3); t=k.n('ShaderNodeTexCoord'); w=k.attr('hgt'); m=k.mix(k.math('MULTIPLY',n,.4),tuple(a),tuple(a[:3]*.7)+(1.,)); k.pbr(Base_Color=m,Roughness=.8,Sheen_Weight=.5,Sheen_Roughness=.35,Specular_IOR_Level=.2,Normal=k.bump(n,.25,.0006)); return k.m
