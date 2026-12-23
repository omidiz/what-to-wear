# The children's wardrobe: shorter and wider shapes, and pictures printed on them.
from kit import *
import legs,small,math
from tops import fair
from scipy.ndimage import affine_transform
D={}
def d(f): D[f.__name__.strip('_')]=f; return f
def ell(x,y,a,b=None,r=0):
    b=b or a; q=np.linspace(0,2*np.pi,48); c,s=np.cos(np.deg2rad(r)),np.sin(np.deg2rad(r)); return "M"+"L".join(f"{x+a*np.cos(t)*c-b*np.sin(t)*s:.2f} {y+a*np.cos(t)*s+b*np.sin(t)*c:.2f}" for t in q)+"Z"
def star(x,y,r,k=.45,t0=0): return "M"+"L".join(f"{x+q*math.sin(i*math.pi/5+t0):.2f} {y-q*math.cos(i*math.pi/5+t0):.2f}" for i in range(10) for q in [r if i%2==0 else r*k])+"Z"
def scat(c,shapes,dx,dy,seed=0,turn_=0,y0=4):      # a small picture repeated all over: [(path around 0 0, color)]
    g=np.random.default_rng(seed); r=full(c) if isinstance(c,str) else c; im=[Image.new('L',(W*2,H*2)) for _ in shapes]; dr=[ImageDraw.Draw(i) for i in im]; P=[[np.asarray(s) for s in pts(p)] for p,_ in shapes]; j=0
    for y in np.arange(y0,126,dy):
        for x in np.arange(2+(j%2)*dx/2,102,dx):
            t=g.uniform(-turn_,turn_); R=np.array([[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]])
            for q,L in zip(dr,P):
                for s in L: q.polygon([tuple(v) for v in ((s@R.T)+(x,y))*2*K],fill=255)
        j+=1
    for i,(_,k) in zip(im,shapes): r=mix(r,np.asarray(i.resize((W,H),Image.BOX),np.float32)/255,k)
    return r
def over(g,h,sy=1,sx=1,dy=0,cut=None):             # lays another garment on this one, made smaller
    a=h.a.copy(); c=h.c.copy()
    if cut: q=int(cut*K); a[:q]=0; c[:q]=0
    f=lambda m: affine_transform(m,(1/sy,1/sx),(-dy*K/sy,W/2-W/2/sx),order=1); a=f(a); c=np.dstack([f(c[...,i]) for i in range(3)]); g.c=g.c*(1-a[...,None])+c; g.a=g.a+a*(1-g.a); return g
def new(hue,fb='cotton',hang=True): g=Gar(); g.hue=hue; g.fb=fb; (g.hanger() if hang else g.hook(12)) if hang is not None else None; return g
def size(g,hy=80,hw=26,sw=25.4,ww=25.4,mid=54,**q): return g.dim(nw=11.5,sw=sw,hw=hw,hy=hy,ww=ww,mid=mid,nd=25,**q)
WY=75; CW=13.6
def ears(g,c,inn,y=0,kind='round'):
    def one(m,s):
        if kind=='round': g.p(ell(35.4,9+y,6),c,None,R=6,h=5,mirror=m,shadow=None); g.p(ell(35.8,9.6+y,3.3),inn,None,R=3,h=.6,mirror=m,shadow=None)
    g.both(one)
def eyes(g,y=6,c=None):                            # a frog's eyes on the hood
    def one(m,s): g.p(ell(38,y+1,6.2),c,None,R=6,h=6,mirror=m,shadow=(1.4,.4,1,.4)); g.p(ell(38,y,3.7),"#F6F3EA",'nylon',R=3,h=1.2,mirror=m,shadow=None); g.disc(38.4 if not m else 61.6,y+.5,1.8,"#26302C",R=1.4,h=.6,spec=.5,gloss=20,shadow=None)
    g.both(one)
# ---------- coats
@d
def bearcoat():
    c="#B98C5E"; g=new(c,'fleece',False); ears(g,c,"#EBD3B4"); g.hood(inn="#7A5636"); size(g,86,27); g.sleeve(WY+1,14.4,1,k=.8); g.cuff(WY,14,5,"#EBD3B4",'fleece',h=3); g.fronts(36,4,k=.8); g.hoodfront(); [g.patch(30,64,13,13,mi=m,col="#EBD3B4") for m in (False,True)]; [g.btn(50,y,1.9,"#6B452A") for y in (45,57,69,80)]; return g
@d
def colorpuffer():
    from tops import rows,rowsA
    a,b,c="#E2B23E","#3F7E9C","#D4604A"; g=new(b,'nylon',False); g.hood(a,inn="#8A6A1C"); size(g,78,27,26); f=lambda q:g.p(g.sleeved(WY,14.6,1.8),bands(b,[(0,42,a)]),a=7*q,R=8,h=7,noise=rowsA(3,8.4,1.4,7*q),mirror=q<0); f(1); f(-1); g.cuff(WY-1,13.6,4,c,'nylon'); L=bands(b,[(0,45,a),(66,120,c)]); g.p(g.bodyd(46,34),L,mirror=True,R=16,h=5,noise=rows(29,9,1.6)); g.p(g.bodyd(47,34),L,R=16,h=5,noise=rows(29,9,1.6),shadow=(2,-1,.6,.4)); g.hoodfront(a); g.zip("M50 37L50 81","#F1EDE2",None); return g
@d
def starcoat():
    from tops import rows,rowsA
    c="#39476E"; f=scat(c,[(star(0,0,2.3),"#EBCB6E")],13,10,3,.6); g=new(c,'nylon',False); g.hood(inn="#EBCB6E"); size(g,86,27.4,25.6); g.both(lambda m,s:g.p(g.sleeved(WY+1,14.4,1.4),f,a=7*s,R=8,h=7,mirror=m,noise=rowsA(3,10,1.0,7*s))); g.cuff(WY,13.6,4.6,"#EBCB6E"); g.p(g.bodyd(46,34),f,mirror=True,R=16,h=5,noise=rows(29,10.6,1.1)); g.p(g.bodyd(47,34),f,R=16,h=5,noise=rows(29,10.6,1.1),shadow=(2,-1,.6,.4)); g.hoodfront(); g.zip("M50 37L50 89.6","#EBCB6E",None); return g
@d
def rosecoat():
    c="#CF7F8E"; g=new(c,'wool'); g.dim(nw=11,sw=23.6,ww=20.4,mid=50,hw=31,hy=88,nd=26); g.back(y=40); g.sleeve(WY,12.8); fo=[(f"M{50+x} 53C{50+x*1.25} 64 {50+x*1.6} 76 {50+x*1.95} 87",2.6,1.1*(1 if i%2 else -1)) for i,x in enumerate((3,7,11,15))]; g.fronts(27,3,fo=fo,k=.7); g.both(lambda m,s:g.p("M41 16.6C35 18 30.6 23 30.6 29.6C35 35 43.6 36 50 30.6C46 27 42.4 23 41 16.6Z","#F3E4D8",'fleece',-20*s,R=5,h=2.6,eh=1.2,mirror=m,shadow=(2,1,1.6,.45))); g.p("M29.6 50.4C40 53.6 60 53.6 70.4 50.4L70.6 54.6C60 57.6 40 57.6 29.4 54.6Z",None,None,90,R=2,h=1.2,shadow=(1.2,.2,.9,.4)); [g.btn(50,y,1.7,"#8E4456") for y in (38,46,62,72)]; return g
# ---------- jackets
@d
def patchjacket():
    c="#6F93B8"; o="#E0A857"; g=new(c,'denim'); size(g,70,24,mid=50); g.back("#3F5A78",44); g.sleeve(WY-3,13); g.cuff(WY-4,13,5.4,None,'denim',h=2); g.fronts(26,3); g.hemrib(5.6,fb='denim'); g.collar(k=1.1,sew=o); g.both(lambda m,s:(g.line("M50 40C42 41 34 41 26.6 40",.4,.5,m),g.sew("M48 41C42 42 34 42 26.8 41",o,.22,mirror=m))); g.p(star(36.6,52,6.2,.5),"#E8C24E",'fleece',R=1.6,h=1.2,shadow=(1,.3,.7,.45)); g.p("M63 58C57.4 53.4 57 48.4 60 47.6C61.8 47.2 63 48.6 63 50C63 48.6 64.2 47.2 66 47.6C69 48.4 68.6 53.4 63 58Z","#D2584C",'fleece',R=1.6,h=1.2,shadow=(1,.3,.7,.45)); [g.btn(50.4,y,1.1,"#C08E5C",False) for y in (36,46,56,66,74)]; return g
@d
def stripebomber():
    c="#4F6FA0"; L=["#D4604A","#E2B23E","#6FA078"]; g=new(c,'nylon'); size(g,70,25,26); g.back("#2B3E5E",40); g.sleeve(WY-2,14,1.4,k=1.5); g.cuff(WY-3,13.6,7,bands(L[0],[(WY+.6,WY+2.4,L[1])])); g.fronts(27,2,bands(c,[(40,44,L[0]),(44,48,L[1]),(48,52,L[2])]),k=1.4); g.hemrib(7,bands(L[0],[(73,75,L[1])])); g.ribneck(L[0],w=3.8); g.zip("M50 28.6L50 78","#F1EDE2",None); return g
@d
def dinofleece():
    c="#7FA66A"; q="#E08A4E"; g=new(c,'fleece',None); g.p("M50 1.4L56.4 9L43.6 9Z",q,'fleece',R=3,h=2.4,shadow=None); g.p("M37.6 5L44 6.4L38 14L33.6 12Z",q,'fleece',R=3,h=2.4,shadow=None); g.p("M62.4 5L56 6.4L62 14L66.4 12Z",q,'fleece',R=3,h=2.4,shadow=None); g.hook(12); g.hood(inn="#4E6B3E"); size(g,74,25.6,26); g.sleeve(WY-1,14,1,k=.8); g.cuff(WY-2,13.4,5,q,'cotton',h=2.4); g.fronts(36,2,k=.7); g.hemrib(4.6,q,'cotton'); g.hoodfront(); g.zip("M50 38L50 79",'#F1EDE2',None); [g.p("M46 54L35 54L30.6 66L30.6 71L46 71Z",mirror=m,R=3,h=1,shadow=(1.2,.3,.9,.4)) for m in (False,True)]; return g
@d
def trackjacket():
    c="#C75B4C"; w="#F2ECDF"; g=new(c,'nylon'); size(g,72,25,25.6); g.back("#7A2F26",40); g.sleeve(WY-2,13.8,1,k=1.4); g.both(lambda m,s:[g.p(T("M24 27C18 32 15 42 13.6 52C12 60 11 66 10.6 71.4L13 72C13.6 66 14.6 60 16 52C17.6 43 20.4 33 26 28.4Z",k_,0),w,'nylon',mirror=m,R=1,h=.3,shadow=None) for k_ in (0,4)]); g.cuff(WY-3,13.4,5,w); g.fronts(26,2,k=1.4); g.hemrib(6,w); g.p("M38.4 15.4C44 19 56 19 61.6 15.4L63 26C57 31.6 43 31.6 37 26Z",w,'rib',R=4,h=4); g.zip("M50 18L50 78","#8E9AA4",None); return g
# ---------- raincoats
def rain(c,inn,hy=84,k=1.4,col=None,**q): g=new(c,'nylon',False); g.hood(inn=inn); size(g,hy,28,25.6); g.sleeve(WY,14.4,.8,k=k,col=col); g.fronts(36,5,col,k=k,**q); return g
@d
def frogcoat():
    c="#79AE5E"; g=new(c,'nylon',False); eyes(g,6); h=rain(c,"#466E34"); over(g,h); [g.patch(29,62,14.6,13,5,mi=m) for m in (False,True)]; g.hoodfront(); [g.btn(48.4,y,1.7,"#F1C94E",False) for y in (45,57,69,80)]; return g
@d
def ladybird():
    c="#CB473D"; f=scat(c,[(ell(0,0,2.9),"#2E2A2C")],14,12,2); g=rain(c,"#2E2A2C",col=f); g.hoodfront("#2E2A2C"); [g.btn(48.4,y,1.5,"#F4EDE0",False) for y in (45,57,69,80)]; g.cuff(WY-1,14,4,"#2E2A2C",'nylon',h=2.4); return g
@d
def fishcoat():
    c="#5E9FB4"; f=scat(c,[("M-4 0C-2 -2.8 1.6 -2.8 3.6 -.6L6.2 -2.6L6.2 2.6L3.6 .6C1.6 2.8 -2 2.8 -4 0Z","#F2E6CC"),(ell(-2,-.6,.5),"#2C4A58")],17,11,4,.25); g=rain(c,"#2F5E70",col=f); g.hoodfront(); g.zip("M50 39L50 87","#F2B25A",None); g.welt(y=64,h=4,col=f); return g
# ---------- sweaters
def knit(c,col=None,rim=None,pat=None,hang=True,hy=70): g=new(c,'stitch',hang); size(g,hy,25.4); g.back(y=38,fb='rib'); g.sleeve(WY-2,13.2,.8,None,pat=pat or (lambda a:full(c)),k=1); g.cuff(WY-3,12.8,7,rim or c); g.body(col if col is not None else full(c),k=1); g.hemrib(7,rim or c); g.ribneck(rim or c,w=3.6); return g
DINO=lambda k,b,x=0,y=0:[(T("M31 60C35 57 37 50 42 47C48 43 55 44 58 40C59 34 61 31 65 31C70 31 73 34 73 37C73 40 69 41 66 41C65 48 64 54 60 58L60 65L55 65L54.6 60.6C51 61.6 48 61.6 45.6 61L45 65L40 65L39.6 59C36 61 33 61.6 31 60Z",x,y),k),(T("M38 49L38.6 44L43 46.4L45 41L49 44.4L52.6 40L55.4 43C50 44 42 44 38 49Z",x,y),b),(ell(66.4+x,34.6+y,.9),"#26302C")]
@d
def dinosweater(): c="#E3C27C"; return knit(c,stamp(c,DINO("#4F8266","#D4604A",-2,4)),rim="#4F8266")
@d
def rocketsweater(): c="#3E5480"; return knit(c,stamp(scat(c,[(star(0,0,1.2),"#EBD9A0")],15,13,5),[("M43 58L37 66L44 65ZM57 58L63 66L56 65Z","#D4604A"),("M50 34C56 40 58 48 57.4 62L42.6 62C42 48 44 40 50 34Z","#F1ECE0"),("M50 34C53 37 55 40 56 43.6L44 43.6C45 40 47 37 50 34Z","#D4604A"),(ell(50,50,3.6),"#6FA9C4"),("M45.6 63L54.4 63L50 72Z","#EBB04A")]),rim="#D4604A")
@d
def bunnysweater(): c="#D8A4B0"; w="#F7F1E8"; return knit(c,stamp(c,[(ell(44.6,43,3.2,9,-8),w),(ell(55.4,43,3.2,9,8),w),(ell(44.6,43.6,1.5,6,-8),"#E3A3AE"),(ell(55.4,43.6,1.5,6,8),"#E3A3AE"),(ell(50,57,10.4,9),w),(ell(46,56,1.1),"#4A3A3C"),(ell(54,56,1.1),"#4A3A3C"),(ell(50,59.4,1.5,1),"#D9798A"),(ell(43.4,59.6,1.8,1.2),"#F0C6CC"),(ell(56.6,59.6,1.8,1.2),"#F0C6CC")]),rim=w)
RB=["#C4544A","#D98B45","#E2BE55","#6FA078","#5682AE","#7E659C"]
@d
def rainbowknit(): c=RB[2]; f=lambda o=0:bands(c,[(y+o,y+o+6.6,RB[i%6]) for i,y in enumerate(np.arange(18,125,6.6))]); return knit(c,f(),rim=RB[4],pat=lambda a:f())
# ---------- long sleeves
def light(c,col=None,pat=None,rim=None,fb='cotton',k=1.2): g=new(c,fb); size(g,76,24.6,24.6,24); g.back(y=38); g.sleeve(WY-1,12.4,pat=pat or (lambda a:full(c)),k=k); g.body(col if col is not None else full(c),k=k); g.ribneck(rim or c,'cotton',w=2.4); g.hemline(); return g
@d
def redstripe(): c="#F1ECE1"; n="#C9503F"; return light(c,stripes(c,n,6,3,0,1),lambda a:stripes(c,n,6,3,a,1),rim=n)
@d
def foxtop():
    c="#6E98A4"; o="#D9803F"; w="#F7F1E8"; return light(c,stamp(c,[("M36 40L38 54L48 47ZM64 40L62 54L52 47Z",o),("M50 68C42 64 37 57 37.6 50C42 45.6 58 45.6 62.4 50C63 57 58 64 50 68Z",o),("M50 68C43 64.6 38 58.6 37.4 52C43 52 48 57 50 62C52 57 57 52 62.6 52C62 58.6 57 64.6 50 68Z",w),(ell(44.4,54.4,1.1),"#3A2C26"),(ell(55.6,54.4,1.1),"#3A2C26"),(ell(50,67,1.7,1.3),"#3A2C26")]),rim=o)
@d
def moontop(): c="#5B5C8C"; f=scat(c,[(star(0,0,1.7),"#EFD98C")],15,12,7,.6); m=[("M55 40C47 41 42 47 42.6 54.6C43.2 62 50 67 57.6 65.4C52 62.6 49 58 49 52.4C49 47 51 43 55 40Z","#F3E3A6")]; return light(c,stamp(f,m) if False else mix(f,mask(m[0][0]),m[0][1]),lambda a:f)
@d
def berrytop(): c="#F3E3DC"; f=scat(c,[("M0 3.4C-2.4 2 -3.2 -.4 -2.6 -2C-1.4 -3 1.4 -3 2.6 -2C3.2 -.4 2.4 2 0 3.4Z","#D2514B"),("M-2.4 -2.4L0 -3.8L2.4 -2.4L1 -1.6L0 -2.4L-1 -1.6Z","#6E9A5A")],12,9.6,6,.4); return light(c,f,lambda a:f,rim="#D2514B")
# ---------- warm-day tops
def teek(c,col=None,rim=None,pat=None): g=new(c); size(g,74,25,25.4,24.6); g.back(y=38); g.short(17,16.8,pat=pat or (lambda a:full(c))); g.body(col if col is not None else full(c),k=1.1); g.ribneck(rim or c,'cotton',w=2.6); g.hemline(); return g
@d
def suntee(): c="#8FC0CE"; s="#F0BE48"; ray=[(f"M{50+11*np.cos(t-.13):.2f} {53+11*np.sin(t-.13):.2f}L{50+16*np.cos(t):.2f} {53+16*np.sin(t):.2f}L{50+11*np.cos(t+.13):.2f} {53+11*np.sin(t+.13):.2f}Z",s) for t in np.arange(12)*np.pi/6]; return teek(c,stamp(c,ray+[(ell(50,53,9),s),(ell(46.8,51.6,1),"#5A4320"),(ell(53.2,51.6,1),"#5A4320"),("M46 55.4C48 58.8 52 58.8 54 55.4L53 55C51.4 57 48.6 57 47 55Z","#5A4320")]),rim="#F4F0E6")
@d
def whaletee(): c="#F0EADC"; b="#4F7FA2"; return teek(c,stamp(c,[("M33 55C33 47 41 44 49 44.6C58 45.4 61 51 64 51C66.6 51 67 47 66 43C69 44 70.4 46 70.6 47.6C72 46 74 45.4 76 46C75 51 72 56 68 59C62 64.4 54 66 46 65C38 64 33 61 33 55Z",b),("M34 58C40 61 48 61 54 59C52 63 48 65.4 44 65C38.6 64.4 35 62 34 58Z","#DCE8EA"),(ell(40.4,53.4,1),"#1F2E3A"),("M45 44C44 40 41 38 39 39L45.6 45Z","#7FB2C8"),("M44.6 43C44.2 39 41 37 38 38.4C41 38.6 42.8 40.4 43.4 43ZM46 43C46.2 39 49.4 37 52.4 38.4C49.4 38.6 47.8 40.4 47.2 43Z","#7FB2C8")]),rim=b)
@d
def icetee(): c="#E9A7A4"; return teek(c,stamp(c,[("M42.6 54L57.4 54L50 72Z","#D9A45C"),(ell(50,50,9.4,8),"#F6EFE0"),("M41 50C41 42 45 39 50 39C55 39 59 42 59 50C57 53 55.6 49 53.4 51.6C51.4 54 49 49.6 47 52.4C45 54.4 43 49.6 41 50Z","#8C5B4A"),(ell(50,37.6,2.3),"#C9403C")]),rim="#F6EFE0")
@d
def berrydress():
    c="#D2574F"; f=scat(c,[("M0 -1.3C.8 -.4 .8 1 0 1.5C-.8 1 -.8 -.4 0 -1.3Z","#F6E3B0")],7,6.4,8); g=new(c); g.dim(nw=12,sw=22.6,ww=18.6,mid=50,hw=18.6,hy=52,nd=30); g.back(y=42); g.short(14,15,1.6,col=full("#6E9A5A")); g.p("M31.6 51C28 64 22 80 18 91C36 98.4 64 98.4 82 91C78 80 72 64 68.4 51Z",f,R=18,h=7,noise=3.4*nz(100,11,85)*np.clip((Y/K-52)/24,0,1),folds=[(f"M{50+15*t} 54C{50+19*t} 64 {50+26*t} 78 {50+31*t} 92",2.6,1.3*(1 if i%2 else -1)) for i,t in enumerate(np.linspace(-.88,.88,8))]); g.body(f,k=.5,R=12); g.p("M31.4 49.6C43 52.6 57 52.6 68.6 49.6L68.8 53.6C57 56.4 43 56.4 31.2 53.6Z","#6E9A5A",R=1.8,h=1.1); g.both(lambda m,s:g.p("M50 26.6C44 26 38 23 36 19C33.6 23 33.6 28 36 32C38.6 29.6 40.4 33 43 34C44.6 31.6 47 34.6 50 34Z","#6E9A5A",mirror=m,R=2.4,h=1.6,shadow=(1.4,.6,1,.42))); return g
# ---------- trousers
P=legs.pants
def kpants(c,fb='cotton',**q): q={**dict(y1=98,crotch=52,hip=22.6,kn=21,hem=17.4,gap=2.4),**q}; return P(c,fb,**q)
@d
def dungarees():
    c="#5F86AE"; o="#E0A857"; g=new(c); h=legs.pants(c,'denim',y1=104,crotch=54,hip=23,kn=21,hem=18.6,o=o,wb=False,back=False,cuff=(6,"#8FB0D0",'denim')); 
    g.both(lambda m,s:g.p("M36 20.6L40.6 19.4C41.6 28 42.4 36 43 43L38.4 43.4C37.6 36 36.8 28 36 20.6Z",None,'denim',mirror=m,R=1.6,h=1,shadow=(1.2,.4,.8,.45))); over(g,h,.72,.98,34,24); g.p("M36.4 40C44 41.6 56 41.6 63.6 40L66.6 55.6C56 58 44 58 33.4 55.6Z",None,'denim',R=6,h=2.4,shadow=(1.4,.2,.9,.4)); g.sew("M37.4 41.4C44 43 56 43 62.6 41.4",o,.22); g.p("M32.4 53.4C44 56.4 56 56.4 67.6 53.4L68 58.4C56 61.4 44 61.4 32 58.4Z",None,'denim',90,R=2,h=1.4,shadow=(1.2,.2,.9,.42)); g.patch(43.4,44.6,13.2,9,sew=o); g.p(star(50,49,2.8,.5),"#E8C24E",'fleece',R=1,h=.8); [g.btn(x,42.4,1.5,"#D0A15A",False) for x in (40.8,59.2)]; return g
@d
def patchjeans(): g=kpants("#6F93B8",'denim',jean=True,o="#E0A857",cuff=(6,"#A9C2DA",'denim'),y1=92); legs.jean_btn(g); g.p("M57 66L68 65L68.6 76L57.6 77Z","#D4604A",'fleece',R=1.4,h=.8,shadow=(1,.3,.7,.42)); g.p(star(36.6,71,5.4,.5),"#E8C24E",'fleece',R=1.4,h=1,shadow=(1,.3,.7,.42)); return legs.done(g)
@d
def starleggings(): c="#6D5A86"; return legs.done(kpants(c,'cotton',hip=20,kn=16.4,hem=12.4,gap=4,y1=100,elastic=True,col=scat(c,[(star(0,0,1.7),"#F0D889")],11,9,9,.6),k=.8))
@d
def stripejoggers():
    c="#5A6470"; g=kpants(c,hem=14.6,y1=92,elastic='rib',cuff=(6,"#E2B23E",'rib'),k=1.4); g.both(lambda m,s:g.p("M69.4 30L72.6 52C72 66 69.6 80 67.6 90.4L64.6 90.4C66.8 80 69 66 69.6 52L66.4 30Z","#E2B23E",mirror=m,R=1.4,h=.4,shadow=None)); g.cordd("M48 28C46.6 34 47 39 46 43","#EFEDE6",.8); g.cordd("M52 28C53.4 34 52.6 40 53.6 45","#EFEDE6",.8); return legs.done(g)
@d
def cordpants(): g=kpants("#C98F3E",'cord',y1=98); g.btn(50.6,26.3,1.1,"#6B4720"); [g.patch(57,68,11.6,12,mi=m,col="#A8703A",fb='suede') for m in (True,False)]; return legs.done(g)
# ---------- shorts and skirts
def kshort(c,fb='cotton',y1=66,**q): q={**dict(hip=23,kn=23,hem=22.4,gap=1,crotch=50),**q}; return P(c,fb,y1=y1,**q)
@d
def dungashorts():
    c="#D9A441"; o="#F3DCA0"; g=new(c); h=legs.pants(c,'cotton',y1=80,crotch=50,hip=23,kn=23,hem=22,gap=1,o=o,wb=False,back=False,cuff=(6,"#EBC574",'cotton')); g.both(lambda m,s:g.p("M36 20.6L40.6 19.4C41.6 28 42.4 36 43 43L38.4 43.4C37.6 36 36.8 28 36 20.6Z",None,None,mirror=m,R=1.6,h=1,shadow=(1.2,.4,.8,.45))); over(g,h,.7,.98,34,24); g.p("M36.4 40C44 41.6 56 41.6 63.6 40L66.6 55.6C56 58 44 58 33.4 55.6Z",R=6,h=2.4,shadow=(1.4,.2,.9,.4)); g.sew("M37.4 41.4C44 43 56 43 62.6 41.4",o,.22); g.p("M32.4 53.4C44 56.4 56 56.4 67.6 53.4L68 58.4C56 61.4 44 61.4 32 58.4Z",None,None,90,R=2,h=1.4,shadow=(1.2,.2,.9,.42)); g.patch(43.4,44.6,13.2,9,sew=o); [g.btn(x,42.4,1.5,"#7A4E30",False) for x in (40.8,59.2)]; return g
@d
def tutu():
    c="#D99BB4"; g=legs.new(c,'silk')
    for i,(y,w,k) in enumerate(((72,34,.86),(66,33,.95),(59,31,1.03))):
        n=15; g.p(f"M33 26C28 34 {52-w} {y-16} {50-w} {y}"+"".join(f"Q{50-w+2*w*(j+.5)/n:.1f} {y+(4.4 if j%2 else 3)+3*(1-(2*(j+.5)/n-1)**2):.1f} {50-w+2*w*(j+1)/n:.1f} {y+3*(1-(2*(j+1)/n-1)**2):.1f}" for j in range(n))+f"C{48+w} {y-16} 72 34 67 26Z",rgb(c)*k,R=8,h=4,noise=.5*nz(40,6,91+i),folds=[(f"M{50+16*t} 29C{50+20*t} 38 {50+w*.9*t} {y-14} {50+w*t} {y}",1.7,1*(-1)**j) for j,t in enumerate(np.linspace(-.94,.94,15))],shadow=(1.4,.2,.9,.32))
    g.p("M33.2 22C44 24.4 56 24.4 66.8 22L67.4 29C57 31.4 43 31.4 32.6 29Z","#B86F8E",None,90,R=2.6,h=1.8,shadow=(1.2,.2,.9,.42),folds=[(f"M{50+t} 22.4L{50+t*1.02} 30",.8,.5*(-1)**i) for i,t in enumerate(np.linspace(-15,15,13))]); return legs.done(g,17)
@d
def palmshorts(): c="#5FA0A0"; leaf="M0 0C-2.6 -2.4 -4.6 -2.4 -6 -.6C-4 -1.2 -2 -.6 0 .6C2 -.6 4 -1.2 6 -.6C4.6 -2.4 2.6 -2.4 0 0ZM0 .2C-2 .4 -3.6 2 -3.8 4C-2.4 2.6 -1 1.6 0 1.2C1 1.6 2.4 2.6 3.8 4C3.6 2 2 .4 0 .2Z"; f=scat(c,[("M-.5 .6L.5 .6L.9 7L-.3 7Z","#8A5F3E"),(leaf,"#F2D98A")],15,12,3,.3); return legs.done(kshort(c,'nylon',66,col=f,elastic=True,k=1.4))
@d
def stripeshorts(): c="#EFE8DA"; f=stripes(c,"#5E86B0",5.4,2.7,90); g=kshort(c,'linen',66,col=f,elastic=True,k=1.3); g.cordd("M48.6 28C47 33 47.6 37 46.6 41","#C9503F",.8); g.cordd("M51.4 28C53 33 52.4 38 53.4 43","#C9503F",.8); return legs.done(g)
# ---------- shoes
s1=small.s1
@d
def velcros():
    b=small.trainer("#4F7FB0","#F6F2E8","#E2B23E",fb='nylon',lace="#4F7FB0",chunky=True,toe="#E2B23E")
    def one(g,t):
        b(g,t); [g.p(t(q),"#E2B23E",'nylon',R=1.8,h=1.4,shadow=(1.2,.4,.9,.45)) for q in ("M41 80.4C45 76.6 50 75 55.4 75.6L58.4 80C53 80 48 82 44.6 85.6Z","M47.6 87.4C52 83 57 81.6 62.6 82L66 86.4C60 86.6 55 88.6 51.6 92.4Z")]
    return small.pair("#4F7FB0",'nylon',one)
@d
def startrainers():
    b=small.trainer("#D9839A","#F7F3EA","#F3EDE0",fb='leather',lace="#F7F3EA",high=True,cap=True,toe="#F7F3EA")
    def one(g,t): b(g,t); g.p(t(star(30,74,6.2,.46)),"#F0CC62",'leather',R=1.2,h=.8,shadow=(.8,.2,.5,.4))
    return small.pair("#D9839A",'leather',one)
# ---------- sandals
def clog_(c,strap,dots=None):
    def s(g,m):
        g.p("M55 66C52.6 54 53.6 42 57 34C62 24.4 82 22.6 87.4 34.6C90.6 44 89 56 86.6 67C78 61.6 64 61 55 66Z",None,None,R=12,h=11,mirror=m,shadow=(2.4,.6,2.2,.6),eh=1.6); [g.p(ell(x,y,1.7),rgb(c)*.42,None,mirror=m,R=1.4,h=-1.6,shadow=None) for x,y in ((64,38),(71.4,35),(79,38),(67.6,46),(75.6,46),(63,54),(71.6,55.4),(80,54))]; g.part("M56 62.4C52.6 76 60 94 72 94C84 94 91.4 76 88 62",strap,nylon(),stroke=4.6,R=2.2,h=2.6,mirror=m,shadow=(1.8,.5,1.4,.5)); g.p(star(71.4,46,3,.5),"#F0CC62",'nylon',mirror=m,R=1,h=1.4,shadow=(.8,.3,.5,.45))
    return small.top(c,c,rgb(c)*.86,s,'nylon','nylon')
@d
def kidclogs(): return clog_("#6FAE84","#D9803F")
@d
def jellies():
    c="#D787B4"
    def s(g,m):
        for p in ("M56 50C62 40 80 38 88 46","M56 60C64 50 80 49 87.6 57","M60 38C66 46 80 56 86.6 62","M84 36C78 46 64 56 57 64"): g.part(p,c,nylon(),stroke=2.8,R=1.4,h=2.6,mirror=m,shadow=(1.8,.6,1.4,.45),spec=.4,gloss=20)
        g.part("M60 88C63 79 82 78 85.4 86",c,nylon(),stroke=3,R=1.5,h=2.4,mirror=m,shadow=(1.8,.6,1.4,.45),spec=.4,gloss=20)
    return small.top(c,rgb(c)*.8,"#E9B3CE",s,'nylon','nylon')
# ---------- boots
def welly(c,rim,sole,x2=None,fb='nylon'):
    def x(g,t): g.p(t("M33.6 42C43 45 52 45 61.4 42L61.4 48.6C52 51.6 43 51.6 33.6 48.6Z"),rim,None,R=2,h=1.6,shadow=(1,.2,.7,.4)); x2 and x2(g,t)
    return small.boot(c,fb,42,33.4,61.6,sole,6,extra=x,spec=.42,gloss=22,thick=5.4)
@d
def frogboots():
    def e(g,t):
        g.p(t("M66 78C76 80 88 86 89 98L70 98.6C66.6 92 65 85 66 78Z"),"#8DBE6E",None,R=7,h=2,shadow=(.8,-.3,.2,.3)); 
        for x,y in ((68,77),(77,80)): k=list(map(float,re.findall(r'-?[\d.]+',t(f"M{x} {y}")))); g.p(ell(k[0],k[1],4.6),"#8DBE6E",'nylon',R=4,h=4,shadow=(1.2,.4,.8,.4)); g.p(ell(k[0]+.4,k[1]-.4,2.8),"#F6F3EA",'nylon',R=2,h=1,shadow=None); g.disc(k[0]+1,k[1]-.2,1.4,"#26302C",R=1,h=.5,spec=.5,gloss=20,shadow=None)
        g.line(t("M74 91C78 93.6 84 93.6 88 90.6"),.5,.6)
    return welly("#6FA552","#4B7A38","#4B7A38",e)
@d
def dotboots():
    def e(g,t):
        for x,y in ((40,58),(50,56),(57,62),(43,69),(53,72),(40,82),(50,86),(62,80),(71,88),(60,93),(81,92)): k=list(map(float,re.findall(r'-?[\d.]+',t(f"M{x} {y}")))); g.p(ell(k[0],k[1],2.1),"#F7F1E4",'nylon',R=1,h=.2,shadow=None)
    return welly("#C94F54","#F7F1E4","#8E3238",e)
# ---------- scarves
@d
def rainbowscarf(): c=RB[2]; return small.scarf_(c,bands(c,[(y,y+7.4,RB[i%6]) for i,y in enumerate(np.arange(13,125,7.4))]),'stitch',fc=RB[4])
@d
def foxscarf():
    c="#D9803F"; w="#F7F1E8"; g=small.scarf_(c,None,'stitch',end=None); g.p("M34 88L34.6 80L41 86C43.6 85.4 46.6 85.4 49 86L55.4 80L55.8 88C56 97 51 104 44.8 109C38.6 104 33.6 97 34 88Z",c,'stitch',R=6,h=5,shadow=(2,.8,1.4,.5)); g.p("M34 91C38.6 91 43 96 44.8 101C46.6 96 51 91 55.8 91C55 98.6 50.4 104.6 44.8 109C39 104.6 34.6 98.6 34 91Z",w,'stitch',R=4,h=2,shadow=None); [g.disc(x,92.6,1.1,"#33261F",R=1,h=.8,shadow=None) for x in (39.8,49.8)]; g.p(ell(44.8,107.4,1.9,1.5),"#33261F",'leather',R=1.4,h=1.4,shadow=None); return g
# ---------- hats
@d
def bearhat():
    c="#8E6A4C"; g=new(c,'fleece',None); g.hook(26); g.both(lambda m,s:(g.p(ell(27,37,8.6),None,None,R=7,h=6,mirror=m,shadow=None),g.p(ell(27.6,38,4.8),"#E3C6A4",None,R=3,h=1,mirror=m,shadow=None))); h=small.beanie_(c,"#E3C6A4",'fleece',top_=30,cfb='fleece',col=stamp(c,[(ell(40,66,1.7),"#2C211B"),(ell(60,66,1.7),"#2C211B"),(ell(50,72,6.4,4.6),"#E3C6A4"),(ell(50,70.4,2.2,1.6),"#2C211B")])); return over(g,h)
@d
def bobblehat(): c="#4F7FB0"; return small.beanie_(c,"#D4604A",'stitch',pom="#E8C24E",col=bands(c,[(40,46,"#F1ECE0"),(52,58,"#E8C24E"),(64,70,"#F1ECE0")]),top_=30)
@d
def dinocap():
    c="#7FA66A"; g=Gar(); g.hue=c; g.fb='cotton'; g.hook(24); [g.p(q,"#E08A4E",'fleece',R=3,h=2.4,shadow=None) for q in ("M40 38L44 24L52 36Z","M52 37L60 26L65 42Z","M63 43L74 37L74 53Z","M26 46L26 32L40 39Z")]; h=small.cap_(c,bill="#E08A4E"); h.a[:int(35.6*K)]=0; return over(g,h)
@d
def frogbucket():
    c="#8CBE74"; h=small.bucket_(c,sew="#5E8E48"); g=Gar(); g.hue=c; g.fb='cotton'; g.hook(33); over(g,h); g.both(lambda m,s:(g.p(ell(38,41,6.6),None,None,R=6,h=6,mirror=m,shadow=(1.4,.6,1,.45)),g.p(ell(38,40,4),"#F6F3EA",'nylon',R=3,h=1.2,mirror=m,shadow=None))); [g.disc(x,40.6,2,"#26302C",R=1.4,h=.6,spec=.5,gloss=20,shadow=None) for x in (38.8,61.2)]; g.line("M42 60C46 64 54 64 58 60",.6,.7); return g
# ---------- umbrellas
@d
def frogbrolly():
    c="#79AE5E"; g=small.brolly(c,han="#E2B23E",tie="#4B7A38"); g.both(lambda m,s:(g.p(ell(41.6,41,5),None,None,R=5,h=5,mirror=m,shadow=(1.4,.6,1,.45)),g.p(ell(41.4,40.4,3),"#F6F3EA",'nylon',R=2,h=1,mirror=m,shadow=None))); [g.disc(x,40.8,1.5,"#26302C",R=1.2,h=.5,spec=.5,gloss=20,shadow=None) for x in (42,58)]; return g
@d
def starbrolly(): c="#46548A"; return small.brolly(c,scat(c,[(star(0,0,1.9),"#F0D27A")],7.6,8,4,.6),han="#D4604A",tie="#F0D27A")
