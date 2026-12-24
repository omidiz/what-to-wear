"""Builds a head with eyes, brows, lashes and hair. All in head units (face half-width = 1), placed with H and origin O."""
import numpy as np,hashlib,os,pickle
from head import bake,Field,DEF,ss
from kit import *
from mathutils import Euler,Matrix
def cached(P,h=float(os.environ.get('HH','.0165'))):
    k='cache/'+hashlib.md5((repr(sorted(P.items()))+str(h)+open('head.py').read()).encode()).hexdigest()+'.pkl'; os.makedirs('cache',exist_ok=True)
    if os.path.exists(k): return pickle.load(open(k,'rb'))
    b=bake(P,h); pickle.dump(b,open(k,'wb')); return b
def eyemat(iris,size=.60,pupil=.27):
    k=N('eye'); t=k.n('ShaderNodeTexCoord'); s=k.n('ShaderNodeSeparateXYZ'); k.l(t.outputs['Object'],s.inputs[0]); x,y,z=s.outputs; r=k.math('SQRT',k.math('ADD',k.math('MULTIPLY',x,x),k.math('MULTIPLY',z,z))); a=k.math('ARCTAN2',r,k.math('MULTIPLY',y,-1)); a=k.math('MULTIPLY',a,1/size)
    ang=k.math('ARCTAN2',x,z); c=k.n('ShaderNodeCombineXYZ'); k.l(ang,c.inputs[0]); k.l(k.math('MULTIPLY',a,.35),c.inputs[1]); f=k.n('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=9; f.inputs['Detail'].default_value=4; k.l(c.outputs[0],f.inputs['Vector'])
    col=np.array(srgb(iris)[:3]); D=lambda q:tuple(np.clip(col*q,0,1))+(1.,); base=k.ramp(a,[(0,(.004,.003,.003,1)),(pupil,(.004,.003,.003,1)),(pupil+.05,D(.45)),(.72,D(.95)),(.87,D(.50)),(.94,D(.05)),(1.,(.80,.77,.75,1))]); fib=k.ramp(f.outputs[0],[(.3,(.35,.35,.35,1)),(.7,(1.5,1.5,1.5,1))]); m=k.math('MULTIPLY',k.math('LESS_THAN',a,.92),.55); base=k.mix(m,base,fib,'MULTIPLY')
    low=k.math('MULTIPLY',k.math('LESS_THAN',a,.9),k.math('MULTIPLY',k.math('MAXIMUM',k.math('MULTIPLY',z,-3.2),0),.7)); base=k.mix(low,base,D(1.5),'ADD')
    k.pbr(Base_Color=base,Roughness=.35,Coat_Weight=1.,Coat_Roughness=.015,Coat_IOR=1.5,Subsurface_Weight=.12,Subsurface_Scale=.01); return k.m
def sphere(name,c,r,mat,rot=(0,0,0)):
    import bpy; bpy.ops.mesh.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1); o=bpy.context.object; o.name=name; o.location=c; o.scale=(r,)*3; o.rotation_euler=rot; o.data.materials.append(mat); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool)); return o
def lock(rng,G,n,width,spread,tip=.12,noise=.012,k=None,flat=.55,root=.55):
    """strands (n, pts, 3) round a guide line, joined at the tip like a real lock"""
    m=len(G); T=np.gradient(G,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; A=np.zeros_like(T); a=np.cross(T[0],rng.normal(size=3)); 
    if k is not None: a=np.cross(k,T[0])
    for i in range(m): a=a-T[i]*(a@T[i]); a/=np.linalg.norm(a)+1e-9; A[i]=a
    B=np.cross(T,A); q=rng.random(n)*2*np.pi; r=np.sqrt(rng.random(n)); u,v=r*np.cos(q),r*np.sin(q)*flat; t=np.linspace(0,1,m); prof=width*(np.minimum(1,root+t*2.2)*(1-ss(.35,1.,t)*(1-tip))); prof=prof[None]*(1+spread*rng.normal(size=(n,1))*t**2)
    P=G[None]+(u[:,None]*prof)[...,None]*A[None]+(v[:,None]*prof)[...,None]*B[None]; ph=rng.random((n,3))*6.3; fr=rng.random((n,1))*3+3; w=noise*t[None]*np.sin(fr*t[None]*3+ph[:,:1]); w2=noise*t[None]*np.sin(fr*t[None]*2.6+ph[:,1:2]); P=P+w[...,None]*A[None]+w2[...,None]*B[None]
    s=1-rng.random(n)**3*.22; idx=t[None]*s[:,None]*(m-1); i0=np.clip(idx.astype(int),0,m-2); f=(idx-i0)[...,None]; j=np.arange(n)[:,None]; return P[j,i0]*(1-f)+P[j,i0+1]*f
def grow(p,d,L,F,rng,step,m=18):
    """one guide line: leaves the scalp along d, then follows step(point, direction, t) and never enters the head"""
    G=[p]; s=L/(m-1); v=d/np.linalg.norm(d)
    for i in range(1,m):
        t=i/(m-1); v=step(G[-1],v,t); v=v/np.linalg.norm(v); q=G[-1]+v*s; e=float(F(q[None])[0]); need=.05+.05*t
        if e<need: g=F.grad(q[None])[0]; q=q+g*(need-e); v=v-g*min(0,v@g)
        G.append(q)
    return np.array(G)
def scalp(F,n,line,rng):
    """evenly spread roots on the skull, only where the hairline allows"""
    i=np.arange(n)+.5; z=1-1.75*i/n; a=i*np.pi*(3-np.sqrt(5)); r=np.sqrt(1-z*z); d=np.stack([r*np.sin(a),-r*np.cos(a),z],-1)+rng.normal(size=(n,3))*.02; d/=np.linalg.norm(d,axis=1,keepdims=True); d=d[line(d)>0]; c=np.array([0,.12,.30]); t=np.full(len(d),1.3)
    for _ in range(40): t=t-F(c+d*t[:,None])*.8
    return c+d*t[:,None],d
def hairline(front=.50,side=-.08,back=-.62,temple=.25):
    def f(d):
        az=abs(np.arctan2(d[:,0],-d[:,1])); h=np.interp(az,[0,.45,.85,1.15,1.45,1.75,2.3,3.2],[front,front-.02,front-temple*.6,side+.12,side+.10,side-.12,back,back]); return d[:,2]-h
    return f
class Person:
    def __init__(s,P,O,H,look):
        s.P={**DEF,**P}; s.O=np.array(O,float); s.H=H; s.look=look; b=cached(P); s.b=b; s.F=Field(b['D'],b['lo'],b['h']); tl=look.get('tilt',(0,0,0)); s.R=np.array(Euler(tl).to_matrix()); s.w=lambda v:((np.asarray(v)-[0,.15,-1.1])@s.R.T+[0,.15,-1.1])*H+s.O; v=b['v']; att={k:b[k] for k in('blush','lip','line','rim')}
        att['freck']=np.exp(-((abs(v[:,0])-.42)/.38)**2-((v[:,2]-(s.P['ez']-.42))/.17)**2)*(v[:,1]<-.4); s.skin=skin(look['skin'],look.get('lip'),look.get('blush',.5),look.get('freckles',0),H); line=look.get('line') or hairline(); d=v-np.array([0,.12,.30]); d/=np.linalg.norm(d,axis=1,keepdims=True); s.line=line
        s.scalpmask=ss(-.03,.05,line(d))*(abs(v[:,0])<1.02) if look.get('hair') else 0*v[:,0]; att['scalp']=s.scalpmask
        k=s.skin.node_tree; pb=[n for n in k.nodes if n.type=='BSDF_PRINCIPLED'][0]; q=N.__new__(N); q.t=k; old=pb.inputs['Base Color'].links[0].from_socket; hc=np.array(srgb(look['haircol'])[:3])*.5; q.l(q.mix(q.math('MULTIPLY',q.attr('scalp'),.92),old,tuple(hc)+(1.,)),pb.inputs['Base Color'])
        s.head=mesh('head',s.w(v),b['f'],s.skin,att); s.eyes(); s.brows(); s.hm=hairmat(look['haircol'],look.get('gloss',.30))
    def eyes(s):
        P,l=s.P,s.look; g=l.get('gaze',(0,0)); m=eyemat(l.get('eye','#6B3F1D'),l.get('iris',.66),l.get('pupil',.46))
        for sg in(-1,1): sphere('eye',s.w((sg*P['ex'],-.66,P['ez'])),P['eye']*s.H*1.0,m,(Matrix(s.R.tolist())@Euler((-g[1],0,g[0]+sg*l.get('cross',-.035))).to_matrix()).to_euler())
        if l.get('lash'):
            rng=np.random.default_rng(3); S=[]; R=P['eye']+.03; ow,oh=P['open']
            for sg in(-1,1):
                for t in np.linspace(.16,.90,46):
                    a=np.pi*(1-t); x,z=np.cos(a)*ow*1.0,np.sin(a)*oh*1.0+P['lidz']; e=np.array([np.sin(x)*np.cos(z),-np.cos(x)*np.cos(z),np.sin(z)]); c=np.array([P['ex'],-.66,P['ez']])+e*R; L=l['lash']*(.45+.62*t)*(1+.2*rng.normal()); out=np.array([.35+(t-.4)*1.3,-.50,.30]); out/=np.linalg.norm(out); u=np.linspace(0,1,8)[:,None]; q=c+out*L*u+np.array([0,.12,1.])*L*.55*u**2
                    S.append(q*np.array([sg,1,1]))
            k=N('lash'); k.pbr(Base_Color=(.008,.005,.004,1),Roughness=.5); strands('lash',s.w(np.array(S)),np.linspace(.011,.0015,8)*s.H,k.m)
    def surf(s,p):
        p=np.array(p,float)
        for _ in range(25): e=s.F(p); p=p-s.F.grad(p)*e[:,None]*.8
        return p
    def brows(s):
        P,l=s.P,s.look; rng=np.random.default_rng(5); w,h,z,tilt,arch=l.get('brow',(.30,.075,.50,.10,.07)); S=[]; asym=l.get('browasym',0); n=int(l.get('brown',900))
        for sg in(-1,1):
            u=rng.random(n); v=(rng.random(n)-.5)*2; th=h*(1-.55*u**2)*np.minimum(1,.5+u*5); x=P['ex']+(u-.45)*2*w; zz=P['ez']+z+tilt*(u-.5)*-2*.5+arch*np.sin(u*np.pi*.95)+v*th+(asym if sg>0 else 0); p=s.surf(np.stack([x*sg,np.full(n,-.95),zz],-1)); g=s.F.grad(p); d=np.stack([(.75+.25*u)*sg,np.zeros(n),.55-1.1*u-v*.45],-1)+rng.normal(size=(n,3))*.12; d-=g*(d*g).sum(1,keepdims=True); d/=np.linalg.norm(d,axis=1,keepdims=True); L=(.11+.05*rng.random(n))*l.get('browlen',1); t=np.linspace(0,1,6)[None,:,None]; S.append(p[:,None]+d[:,None]*L[:,None,None]*t+g[:,None]*(.012+.05*np.sin(t*2.4)))
        strands('brow',s.w(np.concatenate(S)),np.linspace(.0085,.0025,6)*s.H,hairmat(l.get('browcol',l['haircol']),.45,.2))
    def add_hair(s,S,rad=.0052,tone=None): S=np.concatenate(S) if isinstance(S,list) else S; m=S.shape[1]; return strands('hair',s.w(S),(np.linspace(1,.0,m)**.45*rad+.0004)*s.H,s.hm,tone)
    def messy(s,locks=420,per=100,length=(.80,1.25),lift=.46,curl=.95,front=.58,seed=1,part=.25,width=.165,wild=.16,side=.50,ups=.0,ears=True):
        rng=np.random.default_rng(seed); R,D=scalp(s.F,int(locks*2.3),s.line,rng); S=[]; T=[]; whorl=np.array([part*.5,.42,.95]); whorl/=np.linalg.norm(whorl); sweep=1 if part<0 else -1
        for p,d in zip(R,D):
            fr=ss(.0,.7,-d[1])*ss(.1,.5,d[2]); fl=d-whorl+np.array([sweep*.55*fr,0,0]); fl-=d*(fl@d); fl/=np.linalg.norm(fl)+1e-9; L=rng.uniform(*length)*(1-(1-side)*ss(.35,-.05,d[2])*ss(.75,.35,d[1]))*(1-.25*ss(.1,-.6,d[2]))*(1-(1-front)*fr); d0=d*lift+fl*(1-lift*.5)+rng.normal(size=3)*wild*.5; c=np.array([np.sin(p[1]*3.1+p[2]*2.3+seed),np.cos(p[0]*2.7+p[2]*1.9+seed*2),np.sin(p[0]*2.9-p[1]*2.1+seed*3)])+rng.normal(size=3)*.45; c-=d*(c@d); c/=np.linalg.norm(c); up=rng.random()<ups; k=curl*(.5+rng.random())
            def step(q,v,t,c=c,k=k,up=up): return v+np.array([0,0,-.17*(1.-.9*up)])+fl*.05+c*k*.17*np.sin(t*4.6+.3)+d*(.13*np.sin(t*4.4)*k)+np.array([0,0,.07*t*up])
            G=grow(p,d0,L*(1.1 if up else 1),s.F,rng,step)
            if ears and not s.ear_free(G): continue
            S.append(lock(rng,G,per,width*(.75+.5*rng.random()),.22,tip=.22,noise=.040,k=d,flat=.50)); T.append(np.clip(rng.normal(.5,.16)+rng.normal(size=per)*.13,0,1))
        n=900; R2,D2=scalp(s.F,int(n*1.5),s.line,rng); fly=[]
        for p,d in zip(R2[::3],D2[::3]): c=rng.normal(size=3); fly.append(grow(p,d+rng.normal(size=3)*.5,rng.uniform(.6,1.05),s.F,rng,lambda q,v,t:v+np.array([0,0,-.12])+c*.10*np.sin(t*5)))
        s.add_hair(S,.0040,np.concatenate(T)); s.add_hair(np.array(fly),.0030)

    def smooth_field(s,p,seed,j,rng): c=np.array([np.sin(p[1]*3.1+p[2]*2.3+seed),np.cos(p[0]*2.7+p[2]*1.9+seed*2),np.sin(p[0]*2.9-p[1]*2.1+seed*3)])+rng.normal(size=3)*j; return c/np.linalg.norm(c)
    def ear_free(s,G):
        """lets the ears show: false for locks that cross them"""
        e=np.array([s.P['top']*1.05,.10,s.P['earz']]); q=np.abs(G[:,0])-e[0]; return not np.any((q>-.12)&(np.hypot(G[:,1]-e[1],G[:,2]-e[2])<s.P['ear']*.75))
    def long(s,L=3.4,locks=620,per=48,part=-.15,seed=2,obst=None,wave=.05,width=.12,front=1.,back=.25,tuck=True):
        rng=np.random.default_rng(seed); F=Multi(s.F,obst); R,D=scalp(s.F,int(locks*2.3),s.line,rng); S=[]; T=[]
        for p,d in zip(R,D):
            sd=np.sign(p[0]-part+rng.normal()*.015) or 1; top=ss(.2,.9,d[2]); d0=np.array([sd*1.0,.22 if p[1]<.2 else .5,.25*top])-0; d0=d0-d*(d0@d)*.9+d*.10; c=s.smooth_field(p,seed,.35,rng); ln=L*rng.uniform(.88,1.04)
            def step(q,v,t):
                g=np.array([0,back*ss(.3,-.5,q[2])*(1 if q[1]>-.55 else .2),-.55]); 
                if q[1]<-.30 and q[2]>-.55 and abs(q[0])<1.12: g[0]+=sd*.75*ss(-.55,.0,q[2])+sd*.25; g[2]*=.7
                if tuck and abs(q[0])>.7 and -.6<q[2]<.35 and q[1]<.45: g[1]+=.55
                if q[2]>-.35: w=float(s.F(q[None])[0]); g=g-s.F.grad(q[None])[0]*1.5*ss(.10,.30,w)
                if q[2]<-.35: v=v*np.array([.72,.72,1.])
                return v*1.0+g+c*wave*np.sin(t*9)
            G=grow(p,d0,ln,F,rng,step,34); S.append(lock(rng,G,per,width*(.8+.4*rng.random()),.12,tip=.35,noise=.018,k=d,flat=.40,root=.15)); T.append(np.clip(rng.normal(.5,.15)+rng.normal(size=per)*.15,0,1))
        s.add_hair(S,.0042,np.concatenate(T))
    def tied(s,K=(0,1.05,-.35),bun=.42,locks=760,per=42,part=.12,seed=3,wisps=26,wl=1.5,spread=.45):
        rng=np.random.default_rng(seed); K=np.array(K); R,D=scalp(s.F,int(locks*2.3),s.line,rng); S=[]; T=[]
        for p,d in zip(R,D):
            sd=np.sign(p[0]-part) or 1; fr=ss(.1,.8,-d[1]); d0=np.array([sd*spread*fr,.8,.1*fr]); d0=d0-d*(d0@d)*.85; dist=np.linalg.norm(K-p)*1.18+.1
            def step(q,v,t): w=K-q; w/=np.linalg.norm(w)+1e-6; return v*(1-t*.6)+w*(.18+.9*t)+np.array([0,0,-.10*(1-t)])
            G=grow(p,d0,dist,s.F,rng,step,22); n=np.linalg.norm(G-K,axis=1); e=max(6,int(np.argmin(n))); G=G[:e+1]; q=np.linspace(0,1,22); G=np.stack([np.interp(q,np.linspace(0,1,len(G)),G[:,i]) for i in range(3)],-1); S.append(lock(rng,G,per,.105*(.8+.4*rng.random()),.05,tip=.55,noise=.012,k=d,flat=.34,root=.42)); T.append(np.clip(rng.normal(.5,.15)+rng.normal(size=per)*.15,0,1))
        s.add_hair(S,.0042,np.concatenate(T)); S=[]
        if not bun: return
        for i in range(int(130*bun/.42)):
            ax=np.array([rng.normal()*.5,1.,rng.normal()*.5+.2]); ax/=np.linalg.norm(ax); a=np.cross(ax,[1,.1,0]); a/=np.linalg.norm(a); b=np.cross(ax,a); u=rng.random()*6.3; z=rng.uniform(-.75,.75); t=np.linspace(0,2.6,22)[:,None]; rr=bun*np.sqrt(1-z*z)*(1+.06*rng.normal()); G=K+np.array([0,bun*.55,0])+ax*z*bun*.85+(a*np.cos(t+u)+b*np.sin(t+u))*rr; S.append(lock(rng,G,50,.085,.1,tip=.4,noise=.010,flat=.6))
        s.add_hair(S,.0042); S=[]
        for i in range(wisps):
            sd=1 if i%2 else -1; a=rng.uniform(.62,1.25) if i<wisps*.7 else rng.uniform(2.,2.9); p=np.array([sd*np.sin(a),-np.cos(a)+.12,.55-.45*a if a<1.5 else -.5]); p=s.surf(p[None])[0]; d=s.F.grad(p[None])[0]; c=rng.normal(size=3)*.6+np.array([sd*.4,-.2,0]); ln=wl*rng.uniform(.6,1.1)
            G=grow(p,d*.8+np.array([sd*.3,-.2,-.3]),ln,s.F,rng,lambda q,v,t:v+np.array([0,-.02,-.22])+c*.20*np.sin(t*7+i),24); S.append(lock(rng,G,16,.035,.3,tip=.5,noise=.03))
        s.add_hair(S,.0036)
    def quiff(s,locks=330,per=95,L=1.05,seed=4,side=.26,lean=0.):
        rng=np.random.default_rng(seed); R,D=scalp(s.F,int(locks*2.4),s.line,rng); S=[]; T=[]
        for p,d in zip(R,D):
            t0=ss(.30,.62,d[2]); fr=ss(-.5,.7,-d[1]); c=s.smooth_field(p,seed,.4,rng); ln=side*(1-t0)+t0*(L*(.45+.6*fr))*rng.uniform(.8,1.15); d0=d*(.35+.5*t0)+np.array([lean*t0,.15-.35*fr*t0,-.55*(1-t0)+.8*t0])
            def step(q,v,t): return v+np.array([.03*lean,.17*t0*t*2,-.10*t0*t-.16*(1-t0)])+c*.09*np.sin(t*4)
            G=grow(p,d0,ln,s.F,rng,step,16); S.append(lock(rng,G,per,(.075+.045*t0)*(.8+.4*rng.random()),.25,tip=.16,noise=.018,k=d,flat=.5)); T.append(np.clip(rng.normal(.5,.16)+rng.normal(size=per)*.13,0,1))
        s.add_hair(S,.0048,np.concatenate(T))
    def curls(s,locks=1500,per=12,L=.75,seed=5,cr=.065,turns=4.5):
        rng=np.random.default_rng(seed); R,D=scalp(s.F,int(locks*2.2),s.line,rng); S=[]; T=[]
        for p,d in zip(R,D):
            ln=L*rng.uniform(.55,1.1)*(.6+.4*ss(-.5,.4,d[2])); t=np.linspace(0,1,30)[:,None]; w=d+rng.normal(size=3)*.28; w/=np.linalg.norm(w); a=np.cross(w,rng.normal(size=3)); a/=np.linalg.norm(a); b=np.cross(w,a); ph=rng.random()*6.3; q=turns*2*np.pi*t*rng.uniform(.8,1.2)+ph; G=p+w*ln*t+np.array([0,0,-.12])*t**2+(a*np.cos(q)+b*np.sin(q))*cr*np.minimum(1,t*4)*rng.uniform(.8,1.3); S.append(lock(rng,G,per,.024,.1,tip=.6,noise=.006)); T.append(np.clip(rng.normal(.5,.2)+rng.normal(size=per)*.1,0,1))
        s.add_hair(S,.0046,np.concatenate(T))
    def whiskers(s,kind='stubble',n=9000,L=.035,col=None,rad=.0032,seed=6):
        rng=np.random.default_rng(seed); P=s.P; v=s.b['v']; f=s.b['f']; i=rng.integers(0,len(f),n*14); w=rng.dirichlet((1,1,1),len(i)); p=(v[f[i]]*w[...,None]).sum(1); x,y,z=np.abs(p[:,0]),p[:,1],p[:,2]; lz=P['mz']+P['smile']*np.clip(x/P['mouth'],0,1.3)**2
        if kind=='stubble': jaw=ss(P['mz']+.18+.55*0,P['mz']-.10,z-.62*ss(.35,.95,x))*ss(.45,.1,y)*(z>P['chin']*P['long']-.35)*(1-np.exp(-((z-lz)/.09)**2)*(x<P['mouth']*1.05)); top=np.exp(-((z-lz-.14)/.06)**2)*ss(P['mouth']*1.2,P['mouth']*.8,x)*(y<-.5); k=np.clip(jaw+top,0,1)*(x<.90*P['top']+.06)*(~((z>P['mz']+.13)&(x<.30)&(np.abs(z-lz-.14)>.09)))
        else:
            W=P['mouth']*1.45; u=rng.uniform(-1,1,n); p=s.surf(np.stack([u*W,np.full(n,-1.1),P['mz']+.17-.09*abs(u)**1.7+rng.uniform(-.055,.055,n)*(1-.5*abs(u))],-1)); k=None
        p=p[rng.random(len(p))<k][:n] if k is not None else p; g=s.F.grad(p); d=np.stack([np.sign(p[:,0])*(.35+1.3*abs(p[:,0])/P['mouth']*.6 if kind!='stubble' else .1),np.full(len(p),-.15),np.full(len(p),-.9)],-1)+rng.normal(size=(len(p),3))*.18; d-=g*(d*g).sum(1,keepdims=True)*.9; d+=g*(.35 if kind=='stubble' else .5); d/=np.linalg.norm(d,axis=1,keepdims=True); t=np.linspace(0,1,6)[None,:,None]; l=L*rng.uniform(.6,1.2,len(p))[:,None,None]; q=p[:,None]+d[:,None]*l*t+np.array([0,0,-.3])*l*t**2; strands('beard',s.w(q),np.linspace(rad,rad*.25,6)*s.H,hairmat(col or s.look['haircol'],.45,.25))
    def glasses(s,r=.42,col='#1B1715',th=.026,drop=0,metal=False,wide=1.):
        P=s.P; c=np.array([P['ex']+.02,-1.115-P.get('nlen',0)*.2,P['ez']-.03+drop]); t=np.linspace(0,2*np.pi,65); k=N('frame'); k.pbr(Base_Color=srgb(col),Roughness=.18 if not metal else .22,Metallic=1. if metal else 0.,Coat_Weight=.6); S=[]
        for sd in(1,-1): S.append(np.stack([sd*(c[0]+np.cos(t)*r*wide),c[1]+.10*(np.cos(t)*.5+.5)**2+0*t,c[2]+np.sin(t)*r],-1))
        u=np.linspace(-1,1,65); g=c[0]-r*wide; S.append(np.stack([u*g,c[1]-.03*(1-u*u),c[2]+.10+.05*(1-u*u)],-1))
        for sd in(1,-1): v=np.linspace(0,1,65); a=np.array([c[0]+r*wide,c[1]+.10,c[2]+.10]); b=np.array([P['top']*1.05,.22,P['earz']+.33]); S.append((a+(b-a)*v[:,None]+np.array([.05,0,0])*np.sin(v*np.pi)[:,None])*[sd,1,1])
        strands('frame',s.w(np.array(S)),th*s.H,k.m)
        gl=N('lens'); g1=gl.n('ShaderNodeBsdfGlossy'); g1.inputs['Roughness'].default_value=.02; tr=gl.n('ShaderNodeBsdfTransparent'); mx=gl.n('ShaderNodeMixShader'); mx.inputs[0].default_value=.055; gl.l(tr.outputs[0],mx.inputs[1]); gl.l(g1.outputs[0],mx.inputs[2]); gl.l(mx.outputs[0],gl.out.inputs[0])
        for sd in(1,-1):
            rr=np.linspace(.01,1,8)[:,None]; V=np.stack([sd*(c[0]+np.cos(t)[None,:-1]*r*wide*rr),c[1]+.10*(np.cos(t)[None,:-1]*rr*.5+.5)**2-.03*(1-rr**2)+0*t[None,:-1],c[2]+np.sin(t)[None,:-1]*r*rr],-1); mesh('lens',s.w(V.reshape(-1,3)),np.stack([np.arange(7)[:,None]*64+np.arange(64)[None],np.arange(7)[:,None]*64+(np.arange(64)[None]+1)%64,(np.arange(7)[:,None]+1)*64+(np.arange(64)[None]+1)%64,(np.arange(7)[:,None]+1)*64+np.arange(64)[None]],-1).reshape(-1,4),gl.m)
class Multi:
    """the head together with whatever the hair has to fall over: ellipsoids (centre, radii) in head units"""
    def __init__(s,F,obst): s.F=F; s.o=obst or []
    def __call__(s,p):
        from head import ell
        p=np.asarray(p,float); d=np.where(p[...,2]>-2.4,s.F(p),9.)
        for c,r in s.o: d=np.minimum(d,ell(p,c,r))
        return d
    def grad(s,p):
        p=np.asarray(p,float); e=.02; g=np.stack([s(p+np.eye(3)[i]*e)-s(p-np.eye(3)[i]*e) for i in range(3)],-1); return g/(np.linalg.norm(g,axis=-1,keepdims=True)+1e-9)
