"""Clothes as grids: posed on the body, then relaxed by the cloth solver so that folds are real. Metres."""
import bpy,numpy as np
from kit import *
from scipy.interpolate import CubicSpline
def path(pts,n,tan0=None):
    p=np.array(pts,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; c=CubicSpline(s,p); t=np.linspace(0,s[-1],400); q=c(t); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; g=np.stack([np.interp(np.linspace(0,L[-1],n),L,q[:,i]) for i in range(3)],-1); return g,L[-1]
def frames(g,side=(0,-1,0)):
    T=np.gradient(g,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); A=np.array(side,float)-T*(T@np.array(side,float))[:,None]; A/=np.linalg.norm(A,axis=1,keepdims=True); return T,A,np.cross(T,A)
def tube(pts,ra,rb,nv,nu):
    """rings round a path; ra: towards the front, rb: sideways. Returns (nv,nu,3), length"""
    g,L=path(pts,nv); T,A,B=frames(g); t=np.linspace(0,1,nv); f=lambda r:np.interp(t,np.linspace(0,1,len(r)),r) if np.ndim(r) else np.full(nv,r); a=np.arange(nu)/nu*2*np.pi; return g[:,None]+A[:,None]*(np.cos(a)[None,:,None]*f(ra)[:,None,None])+B[:,None]*(np.sin(a)[None,:,None]*f(rb)[:,None,None]),L
def rings(rows,nv,nu,p=2.0):
    """horizontal rings: rows of (half width, half depth, z, y offset); superellipse power p"""
    r=np.array(rows,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(r[:,:3],axis=0),axis=1))]; c=CubicSpline(s,r); q=c(np.linspace(0,s[-1],nv)); a=np.arange(nu)/nu*2*np.pi; co,si=np.cos(a),np.sin(a); e=2/p; X=np.sign(si)*abs(si)**e; Y=-np.sign(co)*abs(co)**e
    return np.stack([q[:,0:1]*X,q[:,3:4]+q[:,1:2]*Y,np.repeat(q[:,2:3],nu,1)],-1),s[-1]
def gridfaces(nv,nu,close=True):
    i=np.arange(nv-1)[:,None]*nu; j=np.arange(nu if close else nu-1)[None]; k=(j+1)%nu; return np.stack([i+j,i+nu+j,i+nu+k,i+k],-1).reshape(-1,4)
def collider(o,out=.004,fr=8.):
    m=o.modifiers.new('c','COLLISION'); o.collision.thickness_outer=out; o.collision.thickness_inner=.02; o.collision.cloth_friction=fr; return o
def simulate(name,V,F,pin,rest=None,frames=36,mass=.25,stretch=18,bend=.6,shear=6,gravity=1.,press=0,selfc=True,shrink=0,damp=6,quality=7,gap=.004):
    """V: start position, rest: same mesh in its sewn size, pin: weight 0..1. Returns settled vertices."""
    o=mesh(name,V,F); g=o.vertex_groups.new(name='pin'); 
    for w in np.unique(np.round(pin,2)):
        if w>0: g.add(np.nonzero(np.round(pin,2)==w)[0].tolist(),float(w),'REPLACE')
    c=o.modifiers.new('cloth','CLOTH'); s=c.settings; s.quality=quality; s.mass=mass; s.air_damping=3; s.tension_stiffness=s.compression_stiffness=stretch; s.shear_stiffness=shear; s.bending_stiffness=bend; s.tension_damping=s.compression_damping=damp; s.shear_damping=damp; s.bending_damping=.6; s.vertex_group_mass='pin'; s.pin_stiffness=1; s.effector_weights.gravity=gravity; s.shrink_min=shrink
    if press: s.use_pressure=True; s.uniform_pressure_force=press
    if rest is not None:
        o.shape_key_add(name='Basis'); k=o.shape_key_add(name='rest'); k.data.foreach_set('co',np.asarray(rest,np.float32).ravel()); k.value=0; s.rest_shape_key=k
    q=c.collision_settings; q.collision_quality=3; q.distance_min=gap; q.use_self_collision=selfc; q.self_distance_min=gap*.8; q.self_friction=6
    sc=bpy.context.scene; c.point_cache.frame_start=1; c.point_cache.frame_end=frames; sc.frame_start=1; sc.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    d=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(d).data; out=np.empty(len(e.vertices)*3,np.float32); e.vertices.foreach_get('co',out); m=o.data; bpy.data.objects.remove(o); sc.frame_set(1); return out.reshape(-1,3).astype(float)
def smooth(G,k=1,close=True,w=.5):
    for _ in range(k):
        a=np.concatenate([G[:1],G[:-1]]); b=np.concatenate([G[1:],G[-1:]]); c,d=(np.roll(G,1,1),np.roll(G,-1,1)); M=(a+b+c+d)/4; M[0]=(c[0]+d[0])/2; M[-1]=(c[-1]+d[-1])/2; G=G*(1-w)+M*w
    return G
class Surf:
    """a settled grid that can be read at any (u,v) with its normal"""
    def __init__(s,G,close=True,face=None):
        from scipy.ndimage import spline_filter1d
        s.G=G; s.nv,s.nu=G.shape[:2]; a=np.roll(G,-1,1)-np.roll(G,1,1); b=np.gradient(G,axis=0); n=np.cross(b,a); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; c=G.mean(1,keepdims=True); 
        if face is not None: w=n[:,:G.shape[1]//2]; n=n if (w@np.array(face,float)).mean()>0 else -n
        elif ((G-c)*n).sum()<0: n=-n
        s.n=n
    def __call__(s,u,v,h=0):
        from scipy.ndimage import map_coordinates
        c=np.stack([np.clip(v,0,1)*(s.nv-1),(u%1)*s.nu]); f=lambda A:np.stack([map_coordinates(np.concatenate([A[...,i],A[:,:3,i]],1),c,order=1,mode='nearest') for i in range(3)],-1)
        n=f(s.n); n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9; return f(s.G)+n*np.asarray(h)[...,None],n
def yarn(name,S,cols,rows,mat,r=None,v0=0.,v1=1.,rib=0,ply=3,fuzz=0,rng=None,gap=0.,per=14,depth=1.,amp=.20):
    """real stitches: one yarn per row, looped through the row below"""
    rng=rng or np.random.default_rng(1); c=cols; s=np.linspace(0,2*np.pi*c,c*per+1); C,T=[],[]; G=S.G; circ=np.linalg.norm(np.roll(G,-1,1)-G,axis=-1).sum(1).mean(); w=circ*(1-2*gap)/c; r=r or w*.27; vv=(v1-v0)/rows; P=[]
    for j in range(rows):
        u=(s/(2*np.pi)+amp*np.sin(2*s))/c; col=np.floor(s/(2*np.pi)); v=v0+(j+.5)*vv+vv*.86*np.cos(s); h=(-np.cos(2*s)*.42+.25)*w*.42*depth
        if rib: h=h+np.where((col%(rib*2))<rib,.32*w,-.30*w)
        p,n=S(gap+(1-2*gap)*u if gap else u+.5,v,h); 
        if ply==1: P.append(p); continue
        t=np.gradient(p,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9; b=np.cross(t,n)
        for k in range(ply): a=s*1.0*3+k*2*np.pi/ply+j; P.append(p+(np.cos(a)[:,None]*n+np.sin(a)[:,None]*b)*r*.50)
    P=np.array(P); rad=r*(1. if ply==1 else .60); tone=np.repeat(rng.normal(.5,.03,rows),max(ply,1))+rng.normal(size=len(P))*.05; o=strands(name,P,np.full(P.shape[1],rad),mat,tone)
    if fuzz:
        f=P.reshape(-1,3); i=rng.integers(0,len(f)-3,fuzz); a=f[i]; d=rng.normal(size=(fuzz,3)); d/=np.linalg.norm(d,axis=1,keepdims=True); L=w*rng.uniform(.5,1.7,fuzz); c2=rng.normal(size=(fuzz,3)); t=np.linspace(0,1,6)[None,:,None]; q=a[:,None]+d[:,None]*L[:,None,None]*t+c2[:,None]*(L*.35)[:,None,None]*t**2; strands(name+'_fuzz',q,np.linspace(.00022,.00006,6),mat,rng.normal(.65,.15,fuzz))
    return o
def yarnmat(col,rough=.85,var=.28):
    k=N('yarn'); c=np.array(srgb(col)); t=k.attr('tone'); a=tuple(np.clip(c[:3]*(1-var),0,1))+(1.,); b=tuple(np.clip(c[:3]*(1+var),0,1))+(1.,); k.pbr(Base_Color=k.ramp(t,[(0,a),(1,b)]),Roughness=rough,Sheen_Weight=.5,Sheen_Roughness=.4,Sheen_Tint=b,Specular_IOR_Level=.2,Normal=k.bump(k.noise(900,3),.35,.0006)); return k.m
def weave(col,kind='twill',scale=1.,rough=.85,col2=None,sheen=.25):
    """woven cloth; UV in metres"""
    k=N('cloth_'+kind); c=np.array(srgb(col)); t=k.n('ShaderNodeTexCoord'); m=k.n('ShaderNodeSeparateXYZ'); k.l(t.outputs['UV'],m.inputs[0]); u,v=m.outputs[0],m.outputs[1]; f=2*np.pi/(.0021*scale)
    if kind=='twill': h=k.math('SINE',k.math('MULTIPLY',k.math('ADD',u,k.math('MULTIPLY',v,.6)),f))
    else: h=k.math('MULTIPLY',k.math('SINE',k.math('MULTIPLY',u,f*1.2)),k.math('SINE',k.math('MULTIPLY',v,f*1.2)))
    h=k.math('MULTIPLY_ADD',h,.5,.5); n=k.noise(260,3); n2=k.noise(14,4); d=tuple(c[:3]*.72)+(1.,); b=k.mix(k.math('MULTIPLY',h,.55),d,tuple(srgb(col2)) if col2 else tuple(np.clip(c[:3]*1.12,0,1))+(1.,)); b=k.mix(k.math('MULTIPLY',n,.35),b,tuple(np.clip(c[:3]*1.35+.01,0,1))+(1.,)); b=k.mix(k.math('MULTIPLY',k.math('SUBTRACT',n2,.35),.6),b,d)
    k.pbr(Base_Color=b,Roughness=rough,Sheen_Weight=sheen,Sheen_Roughness=.5,Specular_IOR_Level=.2,Normal=k.bump(k.math('ADD',h,n),.35,.0007)); return k.m
