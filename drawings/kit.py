from core import *
import re
C=functools.lru_cache(60)
def T(d,dx=0,dy=0,k=1,cx=50,cy=100):
    i=[0]
    def f(m): i[0]+=1; v=float(m[0]); return f"{(cx+(v-cx)*k+dx if i[0]%2 else cy+(v-cy)*k+dy):.2f}"
    return re.sub(r'-?\d*\.?\d+',f,d)
# more fabrics
@C
def nylon(a=0,s=1): return .05*nz(1.4,1.4,101)*s,1+.012*nz(9,9,102)
@C
def silk(a=0,s=1): return .03*nz(1,1,103)*s,1+.01*nz(6,6,104)
@C
def linen(a=0,s=1): f=turn(nz(9,.8,105),a)+turn(nz(.8,9,106),a); return .13*f*s,1+.03*f
@C
def fleece(a=0,s=1): f=nz(2.6,2.6,107); g=np.abs(nz(3.4,3.4,108)); return (1.5*f+1.3*g)*s,.93+.06*f+.05*g
@C
def fur(a=0,s=1): f=turn(nz(7,1.1,109),a)+turn(nz(6,1.2,110),a+24)+turn(nz(6,1.2,111),a-24); return 1.15*f*s,.94+.075*f
@C
def suede(a=0,s=1): return .1*nz(1.1,1.1,112)*s,1+.03*nz(5,5,113)+.012*nz(.8,.8,114)
@C
def cord(a=0,p=1.3,s=1): u,v=rot(a); c=np.cos(u*2*np.pi/(p*K)); return s*(1.3*np.sqrt(np.clip(c*.5+.5,0,1))+.1*nz(1,1,115)),.86+.15*(c*.5+.5)
@C
def straw(kind=0,cx=50,cy=60,s=1):       # plaited rings
    if kind: r=np.hypot((X/K-cx),(Y/K-cy)*2.5); t=np.arctan2((Y/K-cy)*2.5,X/K-cx)*26
    else: r=Y/K; t=X/K*1.9
    ring=np.abs(np.sin(r*np.pi/1.9)); br=np.sin(t+np.where((r/1.9)%2<1,0,np.pi/2)*1.0+r*2.4); return s*(1.7*np.sqrt(ring)+.6*br*ring+.2*nz(1,1,116)),.82+.17*ring+.05*br+.02*nz(6,6,117)
@C
def mesh(a=0,s=1): c=np.cos(X*2*np.pi/(1.3*K))*np.cos(Y*2*np.pi/(1.3*K)); return s*.9*c,.9+.12*c
FAB=dict(wool=wool,cotton=cotton,leather=leather,denim=denim,rib=rib,stitch=stitch,nylon=nylon,silk=silk,linen=linen,fleece=fleece,fur=fur,suede=suede,cord=cord,mesh=mesh)
F=lambda n,a=0: FAB[n](a)
SPEC=dict(leather=dict(spec=.34,gloss=16),nylon=dict(spec=.20,gloss=12),silk=dict(spec=.16,gloss=9))
rgb=lambda c: hexc(c) if isinstance(c,str) else np.asarray(c,np.float32)
full=lambda c: np.zeros((H,W,3),np.float32)+rgb(c)
def mix(base,m,c): m=m[...,None]; return base*(1-m)+rgb(c)*m
def stripes(c,c2,p,w,a=0,o=0): u,v=rot(a); return mix(full(c),gf((((v/K-o)%p)<w).astype(np.float32),.5),c2)
def bands(c,L,a=0): 
    u,v=rot(a); r=full(c)
    for y0,y1,k in L: r=mix(r,gf(((v/K>=y0)&(v/K<y1)).astype(np.float32),.5),k)
    return r
def stamp(c,shapes,c2=None):         # printed shapes: [(path,color)]
    r=full(c)
    for d,k in shapes: r=mix(r,mask(d),k)
    return r
def spots(c,c2,p,r,seed=0,jit=0):
    g=np.random.default_rng(seed); im=Image.new('L',(W*2,H*2)); dr=ImageDraw.Draw(im); j=0
    for y in np.arange(0,124,p*.87):
        for x in np.arange(-(j%2)*p/2,100,p): a,b=x+g.uniform(-jit,jit),y+g.uniform(-jit,jit); dr.ellipse([(a-r)*2*K,(b-r)*2*K,(a+r)*2*K,(b+r)*2*K],fill=255)
        j+=1
    return mix(full(c),np.asarray(im.resize((W,H),Image.BOX),np.float32)/255,c2)
def flowers(c,pet,mid,p,r,seed=0,leaf=None,n=5):
    g=np.random.default_rng(seed); P=Image.new('L',(W*2,H*2)); M=P.copy(); Lf=P.copy(); dp,dm,dl=[ImageDraw.Draw(i) for i in (P,M,Lf)]; j=0; s=2*K
    for y in np.arange(2,124,p*.87):
        for x in np.arange(-(j%2)*p/2,102,p):
            a,b=x+g.uniform(-.2,.2)*p,y+g.uniform(-.2,.2)*p; q=r*g.uniform(.75,1.15); t0=g.uniform(0,6)
            if leaf:
                for t in (t0+.5,t0+2.6): u,v=a+np.cos(t)*q*1.5,b+np.sin(t)*q*1.5; dl.ellipse([(u-q*.5)*s,(v-q*.5)*s,(u+q*.5)*s,(v+q*.5)*s],fill=255)
            for k in range(n): t=t0+k*2*np.pi/n; u,v=a+np.cos(t)*q*.62,b+np.sin(t)*q*.62; e=q*(.46 if n==5 else .3); dp.ellipse([(u-e)*s,(v-e)*s,(u+e)*s,(v+e)*s],fill=255)
            e=q*.36; dm.ellipse([(a-e)*s,(b-e)*s,(a+e)*s,(b+e)*s],fill=255)
        j+=1
    f=lambda i: np.asarray(i.resize((W,H),Image.BOX),np.float32)/255; r_=full(c)
    if leaf: r_=mix(r_,f(Lf),leaf)
    return mix(mix(r_,f(P),pet),f(M),mid)
def plaid(cols,m,a=0,x0=0): return check(m,[rgb(c) for c in cols],a,x0)
def tweed(c,flecks,a=0):
    r=full(c)
    for i,k in enumerate(flecks): r=mix(r,np.clip((turn(nz(1.5,1.5,130+i),a)-1.0)*1.6,0,1)*.85,k)
    b=np.sin(X*2*np.pi/(1.7*K))*np.sin(Y*2*np.pi/(1.7*K)); return r*(1+.10*b)[...,None]
def herring(c,a=0): u,v=rot(a); u=u/K; z=np.abs((u%5)-2.5); s=np.sin((v/K+z)*2*np.pi/1.15); return full(c)*(1+.13*s)[...,None]
STEEL="#CDD1D3"; M=dict(spec=.75,gloss=26,amb=.32)
class Gar(G):
    hue=None; fb='cotton'
    def hook(s,y=17): s.part(f"M50 {y}L50 11.5C50 8.5 54.6 8.6 54.6 4.8C54.6 .8 46 .6 45.6 4.6",STEEL,stroke=1.25,R=.6,h=1.2,shadow=None,**M)
    def hanger(s): s.hook(); s.part("M50 15.2C54 15.2 57 17.2 61 19L70 23.4C72 24.8 71.6 28 69 27.8L52 23.6C50.6 23.3 49.4 23.3 48 23.6L31 27.8C28.4 28 28 24.8 30 23.4L39 19C43 17.2 46 15.2 50 15.2Z","#B98A5C",(nz(1,30,20)*.12,1+.07*nz(1.4,40,21)),R=2.6,h=2.2,spec=.14,gloss=18)
    def bar(s,w=16,y=18.4,t=1.7): s.hook(y); s.part(f"M{50-w} {y}L{50+w} {y}",STEEL,stroke=t,R=1,h=1.5,shadow=None,**M)
    def clip(s,x,y,h=9): s.part(f"M{x-2} {y}L{x+2} {y}L{x+2.2} {y+h}L{x-2.2} {y+h}Z","#B4BABD",R=1,h=1,spec=.6,gloss=22,shadow=(1.1,.4,.8,.5))
    def single(s,y): s.hook(y); s.clip(50,y-1,8)
    def p(s,d,col=None,fb=None,a=0,**k):
        fb=fb or s.fb; q=dict(SPEC.get(fb,{}) if isinstance(fb,str) else {}); q.update(k); return s.part(d,s.hue if col is None else col,F(fb,a) if isinstance(fb,str) else fb,**q)
    def both(s,f): f(False,1); f(True,-1)
    def btn(s,x,y,r=1.15,c="#4A3A2C",holes=True):
        s.disc(x,y,r,c,R=r,h=.9,eh=.8,spec=.3,gloss=14,shadow=(.8,.3,.5,.5))
        if holes and K>5:
            for q in (-.3,.3): s.c[int((y)*K-1):int(y*K+1),int((x+q*r)*K-1):int((x+q*r)*K+1)]*=.45
    def zip(s,d,c="#B9BFC2",tape=None):
        if tape is not None: s.part(d,tape,cotton(),stroke=2.4,R=1,h=.5,shadow=(.8,.2,.4,.35))
        s.part(d,c,(1.6*np.sign(np.sin(Y*2*np.pi/(.9*K))),1),stroke=1.05,R=.6,h=.8,spec=.45,gloss=14,shadow=(.6,.1,.3,.4))
    def cordd(s,d,c,w=.9): s.part(d,c,(.5*np.sin((X+Y)*2*np.pi/(.8*K)),1),stroke=w,R=.5,h=.9,shadow=(1,.5,.7,.5))
    # --- the body of a top
    def dim(s,nw=11,ny=20,sw=24.5,sy=26.5,ww=22,mid=62,hw=23,hy=100,nd=24): s.D=dict(nw=nw,ny=ny,sw=sw,sy=sy,ww=ww,mid=mid,hw=hw,hy=hy,nd=nd); return s
    def bodyd(s,x0=None,v=None):       # x0: only the part right of x0 (mirror for the left)
        D=s.D; nw,ny,sw,sy,ww,mid,hw,hy,nd=[D[k] for k in ('nw','ny','sw','sy','ww','mid','hw','hy','nd')]
        side=f"M{50+nw} {ny}C{50+nw+4.5} {ny+2.2} {50+sw-4} {sy-2.8} {50+sw} {sy}C{50+sw} {sy+12} {50+ww-.4} {mid-14} {50+ww} {mid}C{50+ww+.4} {mid+13} {50+hw-.6} {hy-13} {50+hw} {hy}"
        if x0 is not None: return side+f"C{50+hw*.6} {hy+2.6} {50+hw*.3} {hy+3.2} {x0} {hy+3.3}L{x0} {v if v else nd+4}L{50 if v else x0} {v if v else nd+3}Z"
        return side+f"C{50+hw*.5} {hy+4.2} {50-hw*.5} {hy+4.2} {50-hw} {hy}C{50-hw+.6} {hy-13} {50-ww-.4} {mid+13} {50-ww} {mid}C{50-ww+.4} {mid-14} {50-sw} {sy+12} {50-sw} {sy}C{50-sw+4} {sy-2.8} {50-nw-4.5} {ny+2.2} {50-nw} {ny}"+(f"L50 {v}Z" if v else f"C{50-nw*.62} {nd+3.4} {50+nw*.62} {nd+3.4} {50+nw} {ny}Z")
    def sleeved(s,wy=88,cw=12.6,full=0,out=14):
        o=50-s.D['sw']; y=s.D['sy']; return f"M{o+3} {y-1.2}C{o-5} {y+1.4} {o-7.6-full*.4} {y+11} {o-9-full} {y+22}C{o-11-full} {y+36} {o-out+1-full} {wy-13} {o-out} {wy}C{o-out+3.6} {wy+2.6} {o-out+8.6} {wy+3.2} {o-out+cw} {wy+1.8}C{o-out+cw+2.4+full*.6} {wy-11} {o+3.6+full*.4} {y+38} {o+7.6} {y+24}Z"
    def drape(s,k=1,seed=33,f=0): return k*(5*nz(110,11,seed)*np.clip((Y/K-(s.D['sy']+18-f))/40,0,1)+1.3*nz(30,18,seed+1))
    def sleeve(s,wy=88,cw=12.6,full=0,col=None,fb=None,out=14,R=8,h=7.5,k=1,pat=None,**q):
        o=50-s.D['sw']; y=s.D['sy']
        def f(mi,g):
            a=7*g; c=pat(a) if pat else col
            s.p(s.sleeved(wy,cw,full,out),c,fb,a,R=R,h=h,mirror=mi,noise=k*2.8*turn(nz(36,11,31+mi),a),folds=[(f"M{o-8.6} {y+25.5}C{o-4} {y+29} {o} {y+29.4} {o+5} {y+27}",1.8,-.75*k),(f"M{o-9.4} {y+31.5}C{o-6} {y+35} {o-2} {y+35.6} {o+3} {y+34}",1.6,-.62*k),(f"M{o-10.4} {y+39}C{o-7} {y+42} {o-4} {y+42.6} {o} {y+41.6}",1.4,-.45*k),(f"M{o-2} {y+5}C{o-5} {y+12} {o-5} {y+18} {o-4} {y+24}",2.6,.7*k)],**q)
        s.both(f)
    def cuff(s,wy,cw,ht=9,col=None,fb='rib',out=14,R=5,h=4,**q):
        o=50-s.D['sw']-out; s.both(lambda mi,g: s.p(f"M{o+.4} {wy-1}C{o+4} {wy+1.4} {o+cw-4} {wy+2} {o+cw+.2} {wy+1}L{o+cw-.6} {wy+ht+.8}C{o+cw-4} {wy+ht+2} {o+3} {wy+ht+1.6} {o-.6} {wy+ht-.2}Z",col,fb,7*g,mirror=mi,R=R,h=h,eh=1.5,**q))
    def short(s,L=20,cw=15,full=0,col=None,fb=None,pat=None,k=1,**q):
        o=50-s.D['sw']; y=s.D['sy']
        def f(mi,g):
            a=26*g; s.p(f"M{o+3} {y-1.2}C{o-4-full} {y+1} {o-9-full} {y+L*.5} {o-11.6-full} {y+L}C{o-8} {y+L+3.4} {o-3} {y+L+5} {o+cw-11.6} {y+L+5.2}C{o+5} {y+L} {o+6.6} {y+16} {o+7} {y+12}Z",pat(a) if pat else col,fb,a,R=7,h=6,mirror=mi,noise=k*2.4*turn(nz(26,10,35+mi),a),folds=[(f"M{o+6} {y+9}C{o+1} {y+11} {o-4} {y+15} {o-7} {y+20}",1.7,-.6*k),(f"M{o+5} {y+15}C{o+2} {y+17} {o-1} {y+20} {o-2.6} {y+23}",1.4,.5*k)],**q)
            s.line(f"M{o-10.6-full} {y+L-2.2}C{o-7} {y+L+1} {o-2} {y+L+2.6} {o+cw-11.2} {y+L+2.9}",.26,.3,mi)
        s.both(f)
    def back(s,c=None,y=None,fb='cotton',w=0): D=s.D; n=D['nw']+w; s.p(f"M{50-n} {D['ny']+.4}C{50-n*.5} {D['ny']-3.6} {50+n*.5} {D['ny']-3.6} {50+n} {D['ny']+.4}L{50+n-1} {(y or D['nd']+8)}L{50-n+1} {(y or D['nd']+8)}Z",c if c is not None else rgb(s.hue)*.55,fb,R=20,h=1,gain=.85,shadow=None)
    def body(s,col=None,fb=None,v=None,k=1,seed=33,R=16,h=6.5,fo=(),**q):
        D=s.D; y=D['sy']; ww=D['ww']; s.p(s.bodyd(v=v),col,fb,R=R,h=h,noise=s.drape(k,seed),folds=[(f"M{50-ww+3} {y+8}C{50-ww+7} {y+15} {50-ww+11} {y+20} {50-ww+16} {y+23}",2.4,-.5*k),(f"M{50+ww-3} {y+8}C{50+ww-7} {y+15} {50+ww-11} {y+20} {50+ww-16} {y+23}",2.4,-.5*k),*fo],**q); return s
    def fronts(s,v=44,ov=3,col=None,fb=None,k=1,seed=33,R=16,h=6.5,fo=(),**q):     # two fronts, the right one over the left
        s.p(s.bodyd(50-ov-1,v),col,fb,mirror=True,R=R,h=h,noise=s.drape(k,seed),folds=fo,**q)
        s.p(s.bodyd(50-ov,v),col,fb,R=R,h=h,noise=s.drape(k,seed+2),folds=fo,shadow=(2.4,-1.3,.6,.5),**q)
    def ribneck(s,col=None,fb='rib',w=2.6,**q):
        D=s.D; n=D['nw']; y=D['ny']; d=D['nd']; s.p(f"M{50-n-.8} {y+.6}C{50-n*.62} {d+4.6} {50+n*.62} {d+4.6} {50+n+.8} {y+.6}L{50+n-1.6} {y-1.4}C{50+n*.5} {d+4-w*1.4} {50-n*.5} {d+4-w*1.4} {50-n+1.6} {y-1.4}Z",col,fb,R=1.6,h=1.2,shadow=(1,.3,.7,.35),**q)
    def hemrib(s,ht=8,col=None,fb='rib',**q):
        D=s.D; w=D['hw']; y=D['hy']; s.p(f"M{50-w-.2} {y-2}C{50-w*.5} {y+2} {50+w*.5} {y+2} {50+w+.2} {y-2}L{50+w-1.6} {y+ht}C{50+w*.5} {y+ht+3.4} {50-w*.5} {y+ht+3.4} {50-w+1.6} {y+ht}Z",col,fb,R=5,h=3.4,eh=1.5,shadow=(1.2,0,-.5,.25),**q)
    def hemline(s,d=2.4,k=.3): D=s.D; w=D['hw']; y=D['hy']-d; s.line(f"M{50-w} {y}C{50-w*.5} {y+4} {50+w*.5} {y+4} {50+w} {y}",.26,k)
    def lapels(s,vy=60,col=None,fb=None,wide=1,peak=False,collar=None,cfb=None):
        f=9*(wide-1); m=30+(vy-30)*.55
        def one(mi,g):
            sh=(2.4,1.2 if not mi else -.4,1.6,.48); n=f"L{29.4-f} {34 if not peak else 28.6}L{34-f*.6} {36.6}" 
            s.p(f"M39.6 18.6C36 21.4 {34-f*.3} 25.6 {33.2-f*.4} 29.6{n}C{37-f*.5} {m} 42 {vy-7} 47.8 {vy}C49.4 {vy-5} 50.2 {vy-9} 50 {vy-13}C45.6 {vy-20} 42.6 28 41.8 20Z",col,fb,20*g,R=5,h=2.2,eh=1.4,mirror=mi,shadow=sh,folds=[(f"M36.6 27C38.4 {m-4} 43 {vy-14} 47.6 {vy-6}",2.4,.4)])
        s.both(one)
        s.both(lambda mi,g: s.p(f"M42 15.6C37.4 17.4 33.6 23 {32-f*.2} 30.4L38.4 33.4C39.6 29 41.4 24 44 20.4Z",collar if collar is not None else col,cfb or fb,-30*g,R=4,h=2.6,eh=1.4,mirror=mi,shadow=(2.4,1.2 if not mi else -.4,1.6,.48)))
    def collar(s,col=None,fb=None,k=1,dark=None,y=0,sew=None):  # a shirt collar
        s.p(T(f"M41.4 16.4C45 13.6 55 13.6 58.6 16.4L56 25L50 27L44 25Z",0,y),dark if dark is not None else rgb(s.hue if not hasattr(col,'ndim') and col is None else s.hue)*.6,fb,R=9,h=1.5,shadow=None)
        def one(mi,g):
            d=T(f"M41.6 15.6C38.4 17.6 36 21 35 {25.6}L{42.6} {25.6+7*k}L50 24.4C46.6 22.4 43 19.4 41.6 15.6Z",0,y); s.p(d,col,fb,-32*g,R=4,h=1.9,eh=1.2,mirror=mi,shadow=(1.8,.8,1.4,.45))
            if sew: s.sew(T(f"M36.2 {25.2}L{42.6} {24.4+7*k}L49 24.6",0,y),sew,.2,.9,.5,mirror=mi)
        s.both(one)
    def hood(s,col=None,fb=None,inn=None,seed=44):
        c=s.hue if col is None else col
        s.p("M35 27C29.6 18 34 8 50 7.6C66 8 70.4 18 65 27C60 33 40 33 35 27Z",c,fb,R=8,h=6,noise=2*nz(16,16,seed),shadow=None,folds=[("M37 13C34.6 18 35.4 22 38 27",2.2,.7),("M63 13C65.4 18 64.6 22 62 27",2.2,.7)])
        s.p("M40.4 27C37 19 41 12.6 50 12.4C59 12.6 63 19 59.6 27C55 31 45 31 40.4 27Z",inn if inn is not None else rgb(c)*.55,fb,R=8,h=-3,noise=1.5*nz(14,14,seed+1),shadow=None,ao=.4)
    def hoodfront(s,col=None,fb=None):
        s.both(lambda mi,g: s.p("M35 25.4C38 31 44 36 50 38.6L50 33.6C45.6 31 41.6 27 39.6 21.4C37 22 35.4 23.4 35 25.4Z",col,fb,-40*g,R=3,h=2.4,eh=1.2,mirror=mi,shadow=(1.8,.6,1.4,.45),folds=[("M37 26C41 31 45 34 49 36",1.2,.5)]))
    def patch(s,x,y,w,h,flap=0,col=None,fb=None,sew=None,mi=False,a=0,pt=0,depth=.8):
        s.p(f"M{x} {y}L{x+w} {y}L{x+w} {y+h-1.4}L{x+w-1.4 if not pt else x+w} {y+h}L{x+w/2} {y+h+pt}L{x+1.4 if not pt else x} {y+h}L{x} {y+h-1.4}Z",col,fb,a,R=2,h=depth,eh=.8,mirror=mi,shadow=(1,.4,.8,.42))
        if sew: s.sew(f"M{x+.8} {y+.6}L{x+.8} {y+h-1}L{x+w/2} {y+h+pt-.9}L{x+w-.8} {y+h-1}L{x+w-.8} {y+.6}",sew,.2,.9,.55,mirror=mi)
        if flap: s.p(f"M{x-.5} {y-1}L{x+w+.5} {y-1}L{x+w+.5} {y+flap-1}L{x+w/2} {y+flap+pt*.6}L{x-.5} {y+flap-1}Z",col,fb,a,R=1.6,h=.9,eh=.9,mirror=mi,shadow=(1.2,.4,1,.5))
    def welt(s,x=31.6,y=76.6,w=10.6,h=3.4,sl=2,**q): s.both(lambda mi,g: s.p(f"M{x} {y}L{x+w} {y-sl}L{x+w+.4} {y-sl+h}L{x+.4} {y+h}Z",mirror=mi,R=1.6,h=.8,shadow=(1,.3,.9,.5),**q))
    def belt(s,y=62,w=21.4,col=None,fb=None,buckle=None,ht=6.4,tails=True):
        a=90
        if tails and not buckle:
            s.p(f"M52 {y+5}C55 {y+13} 57.6 {y+21} 59.4 {y+28.6}L64.6 {y+26.8}C62.2 {y+18} 59 {y+10} 55.4 {y+3.6}Z",col,fb,-14,R=2.6,h=1.7,shadow=(1.8,.8,1.2,.5)); s.p(f"M47.6 {y+5}C46 {y+15} 44 {y+25} 42.4 {y+34}L48 {y+35.6}C50 {y+26} 51.6 {y+16} 52.6 {y+5.6}Z",col,fb,10,R=2.6,h=1.7,shadow=(1.8,.8,1.2,.5))
        s.p(f"M{50-w} {y-3.2}C40 {y-.4} 60 {y-.4} {50+w} {y-3.2}L{50+w+.5} {y-3.2+ht}C60 {y+ht} 40 {y+ht} {50-w-.5} {y-3.2+ht}Z",col,fb,a,R=3.2,h=1.8,shadow=(2,.4,1.6,.55))
        if buckle: s.part(f"M46 {y-3}L54 {y-3}L54 {y+ht}L46 {y+ht}Z",buckle,stroke=1.3,R=.7,h=1.1,spec=.4,gloss=16,shadow=(1,.4,.7,.5))
        elif tails: s.p(f"M46 {y-2.4}C49 {y-3.4} 53 {y-3.2} 55.4 {y-2}C56.4 {y+1} 56.2 {y+5} 55 {y+7.6}C52 {y+8.8} 48.6 {y+8.6} 46.2 {y+7.2}C45 {y+4} 45 {y+.6} 46 {y-2.4}Z",col,fb,60,R=4,h=3.4,shadow=(1.8,.6,1.2,.6),folds=[(f"M48.4 {y-2}C50 {y+1} 50.4 {y+4} 49.6 {y+7.6}",1,-.4)])
    def pom(s,x,y,r,col,seed=1):
        n=nz(3.4,3.4,150+seed)*.55+nz(1.3,1.3,160+seed)*.35; d=np.hypot(X/K-x,Y/K-y); m=np.clip((r-d+n*.7)*K*.5+.5,0,1); s.part(None,col,fur(0,1.5),R=r,h=r*1.5,eh=.1,m=m.astype(np.float32),shadow=(1.8,.6,1.4,.45),noise=2.6*nz(4,4,170+seed))
    def bow(s,x,y,k=1,col=None,fb=None,tail=9):
        t=lambda d: T(d,x-50,y-50,k,50,50)
        for d,a in (("M49 51C46 55 44.6 58 43.4 %s L47.4 %s C48.6 58 49.8 55 51 51Z"%(50+tail+1,50+tail+2),12),("M51 51C54 55 55.4 58 56.6 %s L52.6 %s C51.4 58 50.2 55 49 51Z"%(50+tail,50+tail+1.4),-12)): s.p(t(d),col,fb,a,R=2,h=1.4,shadow=(1.4,.5,1,.45))
        s.both_at=None
        for d,a in (("M50 50C46 44.6 40 43.6 38.4 46C37.6 49 38 52.6 39.4 54.6C43 56 47 53.6 50 50Z",70),("M50 50C54 44.6 60 43.6 61.6 46C62.4 49 62 52.6 60.6 54.6C57 56 53 53.6 50 50Z",-70)): s.p(t(d),col,fb,a,R=4,h=3.4,shadow=(1.6,.5,1.2,.5),folds=[(t("M48 50C45 49.6 42.6 49.4 40.6 50"),1.2*k,-.6*k)])
        s.p(t("M48 47.6C49.4 47 50.8 47 52 47.6L52.2 52.4C51 53.2 49 53.2 47.8 52.4Z"),col,fb,R=2,h=2.2,shadow=(1,.3,.8,.5))
