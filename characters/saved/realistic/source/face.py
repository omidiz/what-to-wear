# People sculpted from smooth distance fields, in centimetres; the eyes are at y=0. python face.py [woman man child]
import sys; sys.path.insert(0,'../av')
import numpy as np, json
from multiprocessing import Pool
from skimage.measure import marching_cubes
import fast_simplification as fs
from sculpt import V,ell,cap,su,ss,si,Rz,Rx,ab
def Ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]],np.float32)
WHO={"woman":dict(cw=7.2,jw=4.35,jy=-6.5,cx=.7,cy=-10.3,cz=6.2,cr=1.2,brow=-.05,nose=.88,nw=.93,lip=1.36,eye=1.18,neck=4.35,cheek=1.0,larynx=0,sh=12.9,ear=.94,lash=1),
     "man":dict(cw=7.6,jw=5.25,jy=-7.2,cx=1.55,cy=-11.2,cz=6.3,cr=1.5,brow=.42,nose=1.1,nw=1.12,lip=1.02,eye=.96,neck=5.75,cheek=.75,larynx=1,sh=15.9,ear=1.05,lash=0),
     "child":dict(cw=7.6,jw=4.5,jy=-6.0,cx=.8,cy=-8.9,cz=5.9,cr=1.25,brow=-.1,nose=.74,nw=.86,lip=1.02,eye=1.24,neck=3.9,cheek=1.35,larynx=0,sh=9.6,ear=.95,lash=.6)}
EX,EZ,ER=3.18,6.62,1.24
def lids(x,o):
    u=np.clip((x-EX)/(1.62*(.94+.06*o)),-1,1); b=np.sqrt(np.clip(1-u*u,0,1)); up=-.14+.15*u+.505*o*b*(1-.12*u); lo=-.14+.15*u-.37*o*b**1.2*(1+.14*u); return up,lo
def head(p,w):
    o=WHO[w]; tp=np.clip((-3.2-p[...,1])/7,0,1); tp=tp*tp*(3-2*tp)*(p[...,1]>-13.5)*np.clip((p[...,1]+13.5)/2.4,0,1); p=p.copy(); p[...,0]*=1+{'woman':.15,'man':.05,'child':.10}[w]*tp; q=ab(p); x,y,z=q[...,0],q[...,1],q[...,2]; m=o['cheek']; k=o['nose']
    d=su(ell(p,(0,3.5,-1.7),(o['cw'],8.2,9.5)),ell(p,(0,3.2,2.3),(6.35,6.6,5.9)),2.5)
    d=su(d,ell(p,(0,-3.2,1.9),(5.45,7.1,6.1)),2.8)
    d=su(d,cap(q,(o['jw'],o['jy'],-.2),(o['cx'],o['cy']+.35,o['cz']-1.1),1.25,1.3),2.8); d=su(d,cap(q,(o['jw']+.75,-1.2,-1.2),(o['jw'],o['jy'],-.2),1.4,1.25),2.6)
    d=su(d,ell(p,(0,o['cy']+.25,o['cz']),(1.75+o['cx']*.35,1.35,1.5)),1.7)
    d=su(d,ell(q,(4.45,-2.3,4.35),(1.9,1.1,1.9),Ry(.6)),2.6); d=su(d,ell(q,(3.1,-5.0,4.6),(2.1*m**.5,2.7,2.3*m**.3)),2.8)
    d=su(d,ell(p,(0,-6.4,6.0),(2.7,2.5,2.4)),2.0)
    d=ss(d,ell(q,(3.35,-.1,9.0),(2.05,1.25,1.75),Rz(-.08)),1.5)                                                       # sockets
    d=su(d,cap(q,(1.5,1.75,7.55+o['brow']*.35),(4.7,1.95,5.7+o['brow']*.3),.75+o['brow']*.35),1.1)
    # nose
    nb=cap(p,(0,1.0,7.55),(0,-3.0*k**.5,7.6+2.05*k),.58*o['nw'],.72*o['nw']); tip=ell(p,(0,-3.62*k**.4,8.0+1.95*k),(.92*o['nw'],.80,.88)); al=ell(q,(1.12*o['nw'],-3.95*k**.4,7.55+1.25*k),(.62*o['nw'],.66,.95),Ry(-.35))
    n=su(su(nb,tip,.7),al,.5); n=su(n,ell(p,(0,-4.0*k**.4,7.4+1.35*k),(1.05*o['nw'],.55,1.3)),.6); d=su(d,n,1.0)
    d=ss(d,ell(q,(.58*o['nw'],-4.58*k**.4,7.75+1.42*k),(.34*o['nw'],.36,.62),Ry(-.3)),.22)
    # mouth
    L=o['lip']; my=-6.42; d=ss(d,cap(p,(0,-5.05,9.05),(0,-5.65,8.95),.16,.22),.45)
    up=np.minimum(cap(q,(.38,my+.42*L,8.42),(1.25,my+.34*L,8.12),.36*L,.31*L),cap(q,(1.25,my+.36*L,8.12),(2.45,my+.24,7.2),.31*L,.08)); up=su(up,ell(p,(0,my+.30*L,8.45),(.5,.34*L,.42)),.3)
    lo=su(cap(q,(0,my-.50*L,8.22),(1.15,my-.46*L,7.98),.47*L,.42*L),cap(q,(1.15,my-.42*L,7.98),(2.4,my+.17,7.16),.42*L,.08),.3)
    d=su(d,up,.35); d=su(d,lo,.38); cr=my+.02-.05*np.cos(x*1.9)+.042*x*x; d=d+.30*np.exp(-((y-cr)/.085)**2)*np.clip((2.62-x)/.5,0,1)*(z>5); d=d+.16*np.exp(-((y-(my-1.35))/.5)**2-(x/1.5)**2)*(z>5)
    d=d+.10*np.exp(-((x-2.72)/.3)**2-((y-my-.28)/.3)**2)*(z>5)
    d=d+(.05 if w!='man' else .10)*np.exp(-(((x-1.9)-(-(y+4.1))*.42)/.38)**2)*np.exp(-((y+5.0)/1.0)**2)*(z>4)                                   # from the nose to the mouth
    # eyes: the lids lie on the ball, open between two curves
    c=V(EX,-.12,EZ); r=np.linalg.norm(q-c,axis=-1); ul,ll=lids(x,o['eye']); lid=r-(ER+.20); d=su(d,np.maximum(lid,-(z-EZ+.2)),.55)
    d=d+.13*np.exp(-((y-(ul+.40+.05*o['eye']))/.11)**2)*np.exp(-((r-ER-.2)/.6)**2)*np.clip((1.75-np.abs(x-EX))/.5,0,1); d=d+.05*np.exp(-((y-(ll-.42))/.16)**2)*np.exp(-((r-ER-.2)/.6)**2)*np.clip((1.6-np.abs(x-EX))/.5,0,1)
    gap=np.maximum(np.maximum(y-ul,ll-y),np.abs(x-EX)-1.62); d=ss(d,np.maximum(np.maximum(gap,EZ-z),r-3),.10); d=np.maximum(d,-(np.maximum(r-ER-.0,0*r-9)))
    d=su(d,ell(q,(EX-1.68,-.29,7.12),(.24,.17,.3)),.12)
    # ears
    e=(q-V(o['cw']+.05,-1.9,-1.3))@(Ry(-.42)@Rz(.10)@Rx(-.22)); e=e/o['ear']; oval=ell(e,(0.3,0,0),(.62,3.05,1.75)); rim=np.abs(np.linalg.norm(np.stack([e[...,1]/3.0,(e[...,2]+.1*e[...,1]*.3)/1.72],-1),axis=-1)-.93)*2.0; R=np.sqrt(rim**2+(e[...,0]-.75)**2)-.27; R=np.where(e[...,1]<-1.7,R+.25*(-1.7-e[...,1]),R)
    E=ss(oval,ell(e,(1.05,-.35,.25),(.95,1.5,1.05)),.3); E=ss(E,ell(e,(1.0,.6,-.1),(.6,2.0,1.35)),.35); E=su(E,R,.22); E=su(E,cap(e,(.72,-1.2,-.62),(.72,1.1,-.7),.26,.2),.25); E=su(E,ell(e,(.7,-.55,1.22),(.36,.5,.3)),.25); E=su(E,ell(e,(.5,-2.35,.35),(.5,.75,.72)),.4); d=su(d,E*o['ear'],.55)
    # neck and shoulders
    N=o['neck']; ny={'woman':-20.6,'man':-21.6,'child':-17.6}[w]; d=su(d,cap(p,(0,-6,-2.9),(0,ny+3,-3.6),N,N*1.04),2.2); d=su(d,cap(q,(5.4,-5.0,-2.6),(1.2,ny+2.2,1.0),.85,.7),1.6)
    if o['larynx']: d=su(d,ell(p,(0,-15.8,2.55),(.9,1.4,.8)),1.3)
    S=o['sh']; T=ell(p,(0,ny-13,-2.6),(S*.86,17,S*.47)); T=su(T,cap(q,(2.0,ny+3.2,-4.4),(S-1.5,ny-4.0,-3.2),2.4,3.4),4.5); d=su(d,T,2.8); d=su(d,cap(q,(1.3,ny-.2,2.2),(S-3.0,ny+.6-2.0,-.8),.55,.65),1.3); d=ss(d,ell(p,(0,ny+.7,3.6),(.95,.9,1.1)),.9)
    ax,ay,ar={"woman":(11.5,-24.1,3.75),"man":(13.4,-23.9,4.6),"child":(9.4,-20.7,2.75)}[w]; d=su(d,cap(q,(ax-1.2,ay+.6,-2.2),(ax+.18*15*ar/3.75,ay-15*ar/3.75,-2.7),ar*.99,ar*.86),2.2)
    if w=="man": d=su(d,ell(q,(6.4,ny-12,2.6),(6.2,5.6,3.4)),3.5)
    return d
def colour(v,n,w):                 # how much lip, blush and shade there is at each point: r lips, g red of the skin, b dark
    o=WHO[w]; q=np.abs(v[:,:1]); x=q[:,0]; y=v[:,1]; z=v[:,2]; L=o['lip']; my=-6.42
    top=my+.035*x*x+np.where(x<.42,.60*L+.10*L*x/.42,.70*L*np.clip((2.6-x)/2.18,0,1)**.8); bot=my+.035*x*x-.92*L*np.sqrt(np.clip(1-(x/2.62)**2,0,1)); lip=np.clip((top-y)/.16+.5,0,1)*np.clip((y-bot)/.2+.5,0,1)*np.clip((2.62-x)/.3,0,1)*(z>5)
    red=.55*np.exp(-((x-4.4)/1.9)**2-((y+3.7)/1.7)**2)*(z>1)+.5*np.exp(-(x/1.1)**2-((y+3.8)/1.0)**2)*(z>8)+.45*(np.abs(x-o['cw']-.7)<1.6)*np.exp(-((y+1.9)/3)**2)*(np.abs(z+1.3)<2.6)+.18*np.exp(-((y-o['cy'])/1.2)**2-(x/1.6)**2)*(z>4)
    ul,ll=lids(x,o['eye']); r=np.linalg.norm(np.c_[x-EX,y+.12,z-EZ],axis=1); near=np.exp(-((r-ER-.15)/.35)**2)*(z>EZ)*np.clip((1.75-np.abs(x-EX))/.3,0,1); line=np.exp(-((y-ul)/.10)**2)*near*(.9 if w!='man' else .6)+np.exp(-((y-ll)/.07)**2)*near*.35; red=red+.55*near*np.exp(-((y-ll+.1)/.3)**2)+.35*near*np.exp(-((y-ul-.35)/.25)**2)
    dark=line+.55*np.exp(-((y-(my+.02-.05*np.cos(x*1.9)+.042*x*x))/.07)**2)*(x<2.6)*(z>5)+.8*np.exp(-((x-.58*o['nw'])/.3)**2-((y+4.5*o['nose']**.4)/.25)**2)*(z>8)
    return np.clip(np.c_[lip,red,dark],0,1)
def hand(p,g=0.):                  # a right hand, hanging: wrist at 0, fingers down, palm to +x, thumb to +z
    d=su(ell(p,(0,1.5,0),(1.75,5,2.55)),ell(p,(.1,-4.6,.1),(1.35,4.9,3.9)),1.6); d=su(d,ell(p,(.75,-3.4,2.3),(1.25,2.8,1.35),Rx(.25)),1.0)
    F=[(-2.9,-8.3,[2.9,2.0,1.7],.66),(-1.0,-9.0,[3.9,2.6,1.9],.76),(.95,-9.1,[4.2,2.9,2.0],.78),(2.85,-8.7,[3.8,2.5,1.9],.77)]
    f=None
    for i,(z,y,L,r) in enumerate(F):
        a=np.array([0.05,y+1.2,z*.93]); ang=.16+.05*(3-i)+g*.95; c=None
        for j,l in enumerate(L): b=a+l*np.array([np.sin(ang),-np.cos(ang),-.03*z*.4]); s=cap(p,a,b,r*(1-.09*j),r*(1-.09*(j+1))); c=s if c is None else su(c,s,.16); ang+=.30+.05*(3-i)+g*(1.05 if j==0 else .75); a=b
        c=su(c,ell(p,(-.35*0,y+.9,z*.93),(.95,1.2,.95)),.6); f=c if f is None else np.minimum(f,c)
    d=su(d,f,.55); a=np.array([.7,-1.9,2.6]); t=None
    for l,ang,r,k in ((3.4,.55,.98,.36),(2.7,.32-g*.55,.86,.36+g*.5),(2.2,.12-g*.7,.76,.36+g*.35)): b=a+l*np.array([k,-np.cos(ang),np.sin(ang)]); s=cap(p,a,b,r,r*.9); t=s if t is None else su(t,s,.2); a=b
    return su(d,t,.7)
def mesh(f,lo,hi,step,faces,agg=5):
    ax=[np.arange(l,h+step,step,dtype=np.float32) for l,h in zip(lo,hi)]; F=np.stack([f(np.stack(np.meshgrid(ax[0][i:i+12],ax[1],ax[2],indexing='ij'),-1)).astype(np.float32) for i in range(0,1)]) if 0 else np.concatenate([f(np.stack(np.meshgrid(ax[0][i:i+12],ax[1],ax[2],indexing='ij'),-1)).astype(np.float32) for i in range(0,len(ax[0]),12)])
    v,t,_,_=marching_cubes(F,0,spacing=(step,)*3); v=(v+V(*lo)).astype(np.float32); v,t=(v,t.astype(np.int32)) if len(t)<faces else fs.simplify(v,t.astype(np.int32),target_count=faces,agg=agg)
    e=.05; n=np.stack([f(v+V(*(e*np.eye(3)[i])))-f(v-V(*(e*np.eye(3)[i]))) for i in range(3)],-1); n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-6)
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; 
    if np.einsum('ij,ij->i',np.cross(b-a,c-a),n[t[:,0]]).mean()<0: t=t[:,::-1]
    return v,n,t
def run(j):
    if j in("hand","grip"): v,n,t=mesh(lambda p:hand(p,float(j=="grip")),(-4,-20,-6),(9,5,8),.2,9000); return j,v,n,t,np.zeros((len(v),3))
    w,part=j.split("."); f=lambda p: head(p,w)
    if part=="face": v,n,t=mesh(f,(-9.6,-13.2,-12),(9.6,12.6,11.2),.17,56000,3)
    else: v,n,t=mesh(f,(-24,-48,-14),(24,-11.6,10),.5,12000)
    return j,v,n,t,colour(v,n,w)
if __name__=="__main__":
    W=sys.argv[1:] or list(WHO); jobs=[f"{w}.{p}" for w in W for p in ("face","bust")]+["hand","grip"]; idx={}; blob=b""
    with Pool(4) as pool:
        for j,v,n,t,c in pool.imap_unordered(run,jobs,chunksize=1):
            s=float(np.abs(v).max()); a=np.c_[np.round(v/s*32767),np.zeros(len(v))].astype('<i2'); b=np.c_[np.round(n*127),np.zeros(len(n))].astype('i1'); k=np.c_[np.round(c*255),np.zeros(len(c))].astype('u1'); idx[j]=[len(blob),len(v),len(t),s]; blob+=a.tobytes()+b.tobytes()+k.tobytes()+t.astype('<u4').tobytes(); print(j,len(v),len(t))
    json.dump(idx,open("web/people.json","w")); open("web/people.bin","wb").write(blob); print(len(blob)>>10,"KB")
