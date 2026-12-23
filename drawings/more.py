# Modest clothes, and pieces for work, sport and going out. Also the empty hangers for the visitor's own clothes.
from kit import *
import legs,small
import tops
from kids import scat,ell,star
D={}
def d(f): D[f.__name__.strip('_')]=f; return f
new=tops.new
# ---------- headscarves
def square(c,col=None,fb='silk',edge=None,frill=None,k=1):      # a square, folded over the hanger
    g=new(c,fb); co=col if col is not None else full(c); back="M27 21C38 15 62 15 73 21C78 42 85 64 90 84C80 90 66 96 54 101C40 97 22 92 10 85C15 64 22 42 27 21Z"; front="M29 20C40 14.6 60 14.6 71 20C74 38 77 54 79 68C70 80 60 92 50 103C40 92 30 80 21 68C23 54 26 38 29 20Z"
    fo=[(f"M{50+x*.55} 19C{50+x*.75} 40 {50+x*.95} 60 {50+x*1.05} {92-abs(x)*.7}",2.8,s*k) for x,s in ((-27,.9),(-18,-1.1),(-9,1.1),(2,-1),(12,1.1),(20,-1),(28,.9))]
    g.p(back,co*.9,R=14,h=5,noise=4*nz(80,12,201),folds=fo); 
    if edge: g.p(front,edge,R=14,h=6,noise=4*nz(80,12,202)*k,folds=fo,shadow=(2.4,1,1.8,.5)); inner=T(front,0,0,.90,50,20); g.p(inner,co,R=30,h=.3,noise=4*nz(80,12,202)*k,folds=fo,shadow=None)
    else: g.p(front,co,R=14,h=6,noise=4*nz(80,12,202)*k,folds=fo,shadow=(2.4,1,1.8,.5))
    return g
def shawl_(c,col=None,fb='linen',end='fringe',pleat=0,k=1):      # a long shawl
    g=new(c,fb); co=col if col is not None else full(c)
    for d_,x0,x1,y,s in (("M49 16.6C58 15 69 17 73.4 21C75 44 76.4 70 77.6 94C68 96.4 57 96.6 48 95.6Z",48.6,77,94.6,1),("M26.6 21C31 16.6 42 14.6 52 16C57 17 59 19.6 59 23C58.6 50 57.6 80 56.6 109C46 110.6 33 110.4 22.4 108.6C23.6 80 25 50 26.6 21Z",23,56,108.4,2)):
        if end=='fringe': g.p(None,c,'wool',R=.5,h=.9,m=small.fringe(x0,x1,y,s,5,1.1,.6),shadow=(1.4,.6,1,.3))
        ns=k*(4.6*nz(90,9,210+s)); n=6
        if pleat: u=((X/K-x0)/(x1-x0)*pleat)%1; ns=ns*.3+5*(1-u)*np.clip(u*10,0,1)
        g.p(d_,co,R=9,h=4.6,eh=1.4,noise=ns,folds=() if pleat else [(f"M{x0+(x1-x0)*t+2*(1-t)} 21C{x0+(x1-x0)*t} 46 {x0+(x1-x0)*t} 74 {x0+(x1-x0)*t} {y-3}",2.4,.9*k*(-1)**i) for i,t in enumerate(np.linspace(.12,.88,n))],shadow=(2.6,1.2,1.2,.48))
    return g
@d
def silkscarf(): c="#B9566A"; return square(c,flowers(c,"#F5E6DA","#E0B048",13,3.4,4,leaf="#7E9A78"),edge="#7A2F45")
@d
def bordersquare():
    c="#2F6A6C"; t="M0 -4C2.6 -2 3.4 .6 2 3C.6 4.6 -2 4.2 -2.6 2.2C-3 .4 -1.4 -.6 -.4 .4C-1 -1.4 -.8 -3 0 -4Z"; return square(c,scat(c,[(t,"#E6C98C"),(ell(0,1.4,.9),"#B5473F")],11,10.4,5,.3),edge="#C99A4A")
@d
def plainshawl(): return shawl_("#C9B59C",fb='linen',k=1.2)
@d
def pleatshawl(): return shawl_("#7C86A6",fb='silk',end=None,pleat=9)
@d
def leafshawl(): c="#E4DCCB"; leaf="M0 -4.4C2.4 -2.4 2.6 1.4 0 4.4C-2.6 1.4 -2.4 -2.4 0 -4.4Z"; return shawl_(c,scat(c,[(leaf,"#8FA58A"),("M-.18 -4L.18 -4L.18 6L-.18 6Z","#6C8468")],10,10,6,1.2),fb='silk',end=None)
# ---------- tunics and long dresses for warm days
@d
def linentunic():
    c="#A9BBA4"; g=new(c,'linen'); g.dim(sw=25,hw=28.4,hy=109,ww=23.4,mid=60,nd=27); g.back(y=40); g.sleeve(83,14.4,1.4,k=1.6); g.both(lambda m,s:g.line("M10.4 78C15 80.6 21 81.4 25.6 80",.3,.35,m)); g.body(k=1.6,fo=tops.skirtfolds(50,62,108,14,25,6,.8)); g.ribneck(None,'linen',w=2.4); g.p("M47.2 29L52.8 29L53 54L47 54Z",R=1.6,h=.7,shadow=(1,.3,.7,.42)); [g.btn(50,y,.95,"#F1EADB") for y in (34,40.6,47.2)]; g.hemline(); return g
@d
def manteau():
    c="#C98F6B"; g=new(c,'linen'); g.dim(sw=25.6,hw=27,hy=113,ww=23.6,mid=62); g.p("M38 20L62 20L64 108L36 108Z",rgb(c)*.55,'linen',R=20,h=1,gain=.85,shadow=None); g.sleeve(85,14.6,1.2,k=1.5); g.p("M10.6 80C15 82.4 21 83 25.6 82L25 86C20 87 14 86.4 9.8 84Z",mirror=False,R=2,h=1.2); g.p("M10.6 80C15 82.4 21 83 25.6 82L25 86C20 87 14 86.4 9.8 84Z",mirror=True,R=2,h=1.2)
    fr=lambda m,s:g.p("M61 20C65.6 22.4 71.6 23.6 75.6 26.5C75.6 40 73.4 48 73.6 62C74 78 76 96 77 113C69 116 61 116.8 54.4 116.4C54 90 53.6 60 57 40C58.6 32 60 26 61 20Z",mirror=m,R=14,h=6,noise=5*nz(110,11,205)*np.clip((Y/K-40)/40,0,1),folds=[("M66 60C67 78 68 96 69 113",2.6,.9),("M60 58C60.4 78 61 96 61.6 114",2.3,-.8)],shadow=(2,-.6,1,.45)); fr(True,-1); fr(False,1); g.both(lambda m,s:g.sew("M58.6 40C55.6 60 55.8 90 56.2 114","#F0D6C0",.22,mirror=m)); g.welt(x=26.6,y=79,w=10,h=4); return g
@d
def maxidress():
    c="#6F7FB0"; f=flowers(c,"#F4EEE2","#E0B048",9.6,2.1,11,leaf="#A9BBA4"); g=new(c,'silk'); g.dim(nw=11,sw=23.4,ww=17.6,mid=56,hw=17.6,hy=58,nd=26); g.back(y=40); g.sleeve(82,12.6,2,col=f,k=1.5); g.cuff(81,11.6,5,f,'silk',h=2); g.p("M32.4 57C29 78 23 100 19 117C38 123 62 123 81 117C77 100 71 78 67.6 57Z",f,R=18,h=7,noise=4*nz(100,11,206)*np.clip((Y/K-58)/30,0,1),folds=tops.skirtfolds(50,60,118,14,29,9,1.4)); g.body(f,k=.5,R=12); g.p("M32.2 55.6C44 58.4 56 58.4 67.8 55.6L68 59.6C56 62.4 44 62.4 32 59.6Z","#4E5C88",R=1.8,h=1.1); g.p("M38.6 17.6C43 21.6 57 21.6 61.4 17.6L62 22.6C57 28 43 28 38 22.6Z",f,R=2.6,h=2); return g
@d
def kaftan():
    c="#3F8C92"; o="#E8CE94"; g=new(c,'silk'); g.back(y=40) if hasattr(g,'D') else None; g.dim(sw=25,hw=30,hy=115,ww=26,mid=62,nd=27); g.back(y=40)
    g.p("M39 20C28 22 18 30 12 44C8.6 54 6.6 66 6 76C13 80 22 81.6 29 80.6C27.4 92 25 104 23 114C40 119.6 60 119.6 77 114C75 104 72.6 92 71 80.6C78 81.6 87 80 94 76C93.4 66 91.4 54 88 44C82 30 72 22 61 20C57 27.6 43 27.6 39 20Z",R=20,h=8,noise=6*nz(110,11,207)*np.clip((Y/K-36)/40,0,1),folds=[("M30 80C31 66 33 54 37 44",2.4,-1),("M70 80C69 66 67 54 63 44",2.4,-1),("M42 60C41 80 39 100 37 116",2.6,.9),("M58 60C59 80 61 100 63 116",2.6,-.9),("M16 50C15 60 14.6 68 14 76",2,.8),("M84 50C85 60 85.4 68 86 76",2,-.8)])
    g.part("M39.4 20.6C43 28.4 57 28.4 60.6 20.6",o,cotton(),stroke=2,R=.9,h=.8,shadow=(.8,.2,.5,.4)); g.part("M50 26.4L50 56",o,cotton(),stroke=3.2,R=1.4,h=.9,shadow=(1,.3,.6,.4)); [g.disc(50,y,.9,"#B5473F",R=.8,h=.7,shadow=(.6,.2,.4,.4)) for y in (32,38,44,50)]; g.both(lambda m,s:g.part("M6.4 73.6C13 77.4 22 79 28.6 78",o,cotton(),stroke=1.6,R=.7,h=.6,mirror=m,shadow=(.6,.1,.3,.3))); g.part("M23.6 111C40 116.6 60 116.6 76.4 111",o,cotton(),stroke=1.6,R=.7,h=.6,shadow=(.6,.1,.3,.3)); return g
@d
def shirtdress(): c="#D8C6A0"; g=tops.shirt(c,'linen',hy=112,ww=23.6,k=1.5,pocket=False,btn="#7A5A34"); g.both(lambda m,s:g.p("M29.6 44L41.6 44L41.6 56L35.6 57.6L29.6 56Z",mirror=m,R=2,h=.8,shadow=(1,.3,.7,.42))); [g.btn(50.4,y,.95,"#7A5A34") for y in (98,106)]; g.belt(64,23,tails=True,ht=4.6); return g
@d
def bandshirt():
    c="#E9E3D4"; g=new(c,'linen'); g.dim(sw=25,hw=24,hy=99,ww=23,mid=62); g.back(y=38); g.sleeve(84,12.8,.8,k=1.5); g.cuff(83,12,6,None,'linen',h=2); g.fronts(26,3,k=1.4); g.p("M39.6 15.6C44 18.6 56 18.6 60.4 15.6L61.4 22C56.6 27.6 43.4 27.6 38.6 22Z",R=2.6,h=2.4,shadow=(1.4,.4,1,.42)); g.line("M53 28L53.4 102",.26,.3); [g.btn(50.4,y,.95,"#8A7350") for y in (31,41,52,63,74,85,95)]; g.hemline(1.6,.25); return g
# ---------- work and going out
@d
def suitjacket():
    c="#33415F"; w="#F1EFEA"; g=new(c,'wool'); g.dim(sw=25.4,hw=24,hy=98,ww=21.8,mid=60); g.p("M37 19L63 19L60 64L40 64Z",w,'cotton',R=20,h=1,gain=.92,shadow=None); g.sleeve(87,12); g.p("M47 27L53 27L52 32L54 58L50 64L46 58L48 32Z","#8E3F47",'silk',R=3,h=2,shadow=(1,.3,.7,.45)); g.both(lambda m,s:g.p("M42 15.6L50 27L44.4 33L38.6 21Z",w,'cotton',mirror=m,R=2,h=1.2,shadow=(1.2,.5,.9,.4)))
    g.fronts(48,3); g.both(lambda m,s:g.p("M29.6 79L42 77.6L42.4 82.4L30 83.6Z",mirror=m,R=1.4,h=.7,shadow=(1,.3,.9,.5))); g.p("M58.6 46L67 44.8L67.3 47.2L58.9 48.6Z",R=1.2,h=.6,shadow=(1,.2,.7,.45)); g.lapels(64,wide=1,peak=True); [g.btn(52,y,1.35,"#1E263A") for y in (67,78)]; return g
@d
def suittrousers(): g=legs.pants("#3A4257",'wool',kn=18.6,hem=15.4,crease=True,k=.9); g.btn(50.6,26.3,1,"#1E263A"); return legs.done(g)
@d
def whiteshirt(): return tops.shirt("#F3F1EB",sew="#DAD6CB",pocket=False,k=1.1)
@d
def evening():
    c="#2F6B5C"; g=new(c,'silk'); tops.straps(g,39,36,40,.8); g.p("M33.4 58C31 80 25 101 20 116C38 122.4 62 122.4 80 116C75 101 69 80 66.6 58Z",R=18,h=8,noise=5*nz(110,11,208)*np.clip((Y/K-58)/30,0,1),folds=tops.skirtfolds(50,60,118,13,29,8,1.7),spec=.26); g.p("M34 38.6C40 36.4 46 39 50 44C54 39 60 36.4 66 38.6C67.6 47 67 54 66.6 60C56 62.8 44 62.8 33.4 60C33 54 32.4 47 34 38.6Z",R=10,h=6,noise=1.6*nz(20,16,209),folds=[("M36 58C41 52 46 48 50 45",1.8,.9),("M37 50C42 48 46 46 50 44.6",1.6,-.8),("M64 58C59 52 54 48 50 45",1.8,-.8)],spec=.26); g.bow(62,60,.7,None,'silk',18); return g
@d
def heels():
    c="#A03A48"
    def one(g,t):
        g.p(t("M11 80L15.6 80C16 90 15 100 14.6 111L12.4 111C11.6 100 10.4 90 11 80Z"),rgb(c)*.8,'leather',R=1.4,h=1.6,shadow=(1.4,.6,.8,.45)); g.p(t("M13 73C24 72 44 86 60 95L50 99L18 86Z"),"#D9BFA0",'leather',R=12,h=-1.4,shadow=small.SH['shadow'],gain=.85)
        g.p(t("M11 70C14.6 70 17.6 73 21 77C31 86.6 44 96.4 58 95.6C64 93.4 69 92.6 74 94.4C82 97.6 90 103 91 108.6L90 110.6L62 110.6C48 107 34 98 22 88.6C17 86.6 13 86 11 88C9.6 82 9.8 76 11 70Z"),R=7,h=6,**small.SH); g.p(t("M60 110L90.6 110C91.4 111 91 112.2 89.6 112.2L62 112.2C60.6 112 59.6 111 60 110Z"),"#2B2422",'leather',R=1,h=.8,shadow=None)
    return small.pair(c,'leather',one,base=(-3,0))
# ---------- sport
@d
def leggings(): c="#3B4250"; g=legs.pants(c,'nylon',hip=19.6,kn=15,hem=10.6,gap=4.4,y1=114,elastic=True,k=.7); g.both(lambda m,s:g.p("M67.4 30L70 52C69.6 70 66.6 90 64.4 110L62.2 110C64 90 66.6 70 67 52L64.6 30Z","#5FA0A0",'nylon',mirror=m,R=1,h=.3,shadow=None)); return legs.done(g,17)
# ---------- hangers for the visitor's own clothes
@d
def ownhanger(): return new("#888888",'cotton')
@d
def ownclips(): g=legs.new("#888888",'cotton'); return legs.done(g)
@d
def ownclip(): g=Gar(); g.hue="#888888"; g.fb='cotton'; g.single(17); return g
