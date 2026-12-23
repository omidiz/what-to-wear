from kit import *
D={}
def d(f): D[f.__name__.strip('_')]=f; return f
def new(hue,fb='cotton'): g=Gar(); g.an=1; g.hue=hue; g.fb=fb; return g
# ================= shoes: a pair from the side, the far one behind. y 112 is the floor.
def pair(hue,fb,one,off=(9,-13),base=(-4,6)):
    g=new(hue,fb)
    for k,(dx,dy) in enumerate(((base[0]+off[0],base[1]+off[1]),base)):
        if k: g._sh=1
        one(g,lambda s_,dx=dx,dy=dy: T(s_,dx,dy))
    return g
SH=dict(shadow=(2.6,1.2,1.2,.5)); s1=(1.2,.4,.9,.45)
def laces(g,t,P,Q_,n,c,w=1.35):
    for i in range(n):
        u=i/(n-1); a=[P[0][k]*(1-u)+P[1][k]*u for k in (0,1)]; b=[Q_[0][k]*(1-u)+Q_[1][k]*u for k in (0,1)]; g.cordd(t(f"M{a[0]} {a[1]}C{a[0]+(b[0]-a[0])*.3} {a[1]-1.4} {a[0]+(b[0]-a[0])*.8} {b[1]-1.6} {b[0]} {b[1]}"),c,w)
def trainer(up,sole,acc,toe=None,fb='leather',lace="#F2EFE8",high=False,chunky=False,swoosh=None,cap=False,foxing=None):
    def one(g,t):
        y=50 if high else 74
        sx="M9.6 95C8.6 100 9 104.6 12 106L84 106C88 105.4 88.6 101 87 97L70 96L40 98Z" if not chunky else "M8 92C6 98 7 104 10 106L84 106C90 105.4 91 100 88.6 95L64 94.6L40 97L22 91Z"
        g.p(t("M14 %s C20 %s 34 %s 43 %s L42 %s L16 %s Z"%(y,y-4,y-5,y-3.4,y+10,y+10)),rgb(up)*.5,'cotton',R=10,h=1,shadow=None if not hasattr(g,'_sh') else SH['shadow'])
        g.p(t(f"M37 {y+3}L{43 if not high else 42} {y-4.6 if not high else y-8}C{47} {y-6.4 if not high else y-9.4} {51} {y-5 if not high else y-7.6} {51.6} {y-2.4 if not high else y-5}L54 {y+14}L42 {y+12}Z"),acc if not cap else up,'cotton',R=4,h=2.6,shadow=s1)
        if high: g.p(t("M12.6 51C18 54 25 56.4 31 56C36 55.4 40 53 44 49.4C46 60 50 70 60 81C70 85.6 82 87 85 95L85.4 99L11 99C10 88 13 72 12.6 51Z"),None,None,R=11,h=8,**SH,folds=[(t("M58 82C62 84.6 63.6 90 63.6 96"),1.6,-.5),(t("M16 72C24 76 34 76 44 70"),1.8,-.5)])
        else: g.p(t("M12.6 75C17 73 22 73.4 25 75.6C30 79.4 37 79.4 42 74C46 74.6 53 79 60 82.6C70 86 82 87 85 95L85.4 99L11 99C10 90 11 82 12.6 75Z"),None,None,R=10,h=7.5,**SH,folds=[(t("M57 83C62 85.6 64 90 64 96"),1.6,-.5)])
        if toe: g.p(t("M66 85C75 86.6 83.4 89 85.2 95.4L85.4 99.4L63 99.4C62.4 93 63.4 88 66 85Z"),toe,'leather' if not cap else 'nylon',R=6,h=3.4,shadow=(1,-.3,.4,.4))
        hl="M12.4 %s C16 %s 20 %s 22.6 %s C22 86 24 93 26 99L11 99C10 90 11 82 12.4 %s Z"%(y+1,y,y+.6,y+2.4,y+1)
        g.p(t(hl),acc,None,R=4,h=1.4,shadow=(.9,.4,.4,.4))
        ey=(f"M40.4 {y+2.4}L45.4 {y-.6}L63.6 84.6L59.4 90C52 87.6 45 82 40.4 {y+2.4}Z"); g.p(t(ey),acc if not cap else None,None,R=2.4,h=1.1,shadow=(1,.2,.7,.4))
        if swoosh: g.p(t(swoosh[0]),swoosh[1],'leather',R=1.4,h=.7,shadow=(.8,.2,.5,.4))
        laces(g,t,((43.6,y+4.6),(58.4,86.8)),((50.6,y+.4) if not high else (50.4,y-1.4),(63.4,82.8)),4 if not high else 7,lace)
        g.p(t(sx),sole,'nylon',R=3.4,h=3,spec=.08,shadow=(.8,0,-.4,.3)); g.line(t("M9.4 101.6C30 103 60 103 88 101.4" if not chunky else "M7.4 99C28 103 60 102 90 100"),.4,.3)
        if foxing: g.p(t("M9.6 98.2C34 100.4 60 100.4 87.6 98L87.8 100C60 102.4 34 102.4 9.2 100.2Z"),foxing,'nylon',R=.8,h=.3,shadow=None)
    return one
@d
def sneakers(): return pair("#F1EFEA",'leather',trainer("#F1EFEA","#F6F4EF","#DDE1E3",swoosh=("M28 79.6L32.6 78.4L37 96L32 96.6ZM36 80.4L40.4 81.6L44.6 96L40 96.4Z","#5D7A9A")))
@d
def runners(): return pair("#8FA0AC",'mesh',trainer("#8FA0AC","#F1EEE8","#3F566C",toe="#6C8091",fb='mesh',lace="#F2B25A",chunky=True,swoosh=("M27 95C34 90 44 88 56 90C47 92 38 94.6 33 99Z","#E58A45")))
@d
def hightops(): return pair("#B4473D",'cotton',trainer("#B4473D","#F3EFE6","#B4473D",toe="#F3EFE6",high=True,cap=True,foxing="#B4473D"),base=(-4,6))
@d
def slipons():
    def one(g,t):
        g.p(t("M13 79C20 74 36 73.4 48 79L44 90L16 90Z"),"#3A4350",'cotton',R=10,h=1,shadow=SH['shadow'])
        g.p(t("M12 78.6C18 80.6 24 84 30 85.4C37 86.8 43 83.6 47.6 78.4C57 79.6 68 83.6 77 88C83 90.8 85.6 94 86 99L11 99C10 91 10.6 84 12 78.6Z"),R=10,h=7,**SH); g.p(t("M30.4 85.4C35 86.6 39.6 85 43 82L46 94C41 97 35 97 31 95Z"),"#4C5663",'rib',R=2.4,h=1.2,shadow=s1)
        g.p(t("M9.6 97L87.4 97C88.6 101 88 105 85 106L12 106C9 105 8.8 101 9.6 97Z"),"#F1EDE2",'nylon',R=3,h=2.6,shadow=(.8,0,-.3,.3)); g.line(t("M9.4 100C34 101.6 62 101.6 88 100"),.35,.3)
    return pair("#7488A0",'cotton',one)
def low(c,fb='leather',extra=None,sole="#2B2422",heel=3.4,open_=0,ins="#CDB79A",toe=0):
    def one(g,t):
        g.p(t("M13 79C24 73.6 46 76 58 85.4L46 92L18 90Z"),ins,'leather',R=12,h=-1.4,shadow=SH['shadow'],gain=.8)
        g.p(t("M12.4 78C15.4 77.8 18 79.4 20.6 82C28 89 42 91.4 54 87C59 84.6 64 84.4 69 86.4C78 89.4 86 92 87 97.4L86.6 101L12.4 101C10.6 93 10.8 84 12.4 78Z"),R=8,h=6,**SH)
        if extra: extra(g,t)
        g.p(t(f"M11.8 99.6L87.4 99.6C88.4 101 88 102.8 86.4 103.4L36 103.4L33 {103.4+heel-.6}L12.4 {103.4+heel}C11.2 {101+heel*.6} 11.2 101 11.8 99.6Z"),sole,'leather',R=1.6,h=1.4,shadow=(.8,0,-.3,.35))
    return one
@d
def ballet(): 
    def x(g,t):
        g.part(t("M12.8 78C15.4 78 18 79.6 20.6 82C28 89 42 91.4 54 87C58 85 61 84.6 64 85"),"#A8717E",cotton(),stroke=1.2,R=.6,h=.7,shadow=(.6,.1,.4,.35)); k=t("M61 86"); a,b=map(float,re.findall(r'[\d.]+',k)); g.bow(a,b+.4,.55,"#B77E8B",'silk',6)
    return pair("#D3A2AC",'leather',low("#D3A2AC",extra=x,heel=1.6,sole="#6B4A48"))
@d
def maryjanes():
    def x(g,t): g.p(t("M33.6 90.6C36 84.6 40 79.4 44.6 76.8C46.6 76 49.4 76.8 50.4 78.6C45.6 81.6 42 86.4 40.6 92Z"),None,None,R=2,h=1.4,shadow=s1); k=re.findall(r'[\d.]+',t("M37.6 87")); g.btn(float(k[0]),float(k[1]),1.4,"#D3B06A",False)
    return pair("#7A2F38",'leather',low("#7A2F38",extra=x,heel=7,ins="#D8C2A6"))
@d
def loafers():
    def x(g,t): g.p(t("M52 88C58 83.6 66 83.6 74 88.6C68 91.6 60 92.8 54.6 92Z"),rgb("#7B4A2E")*1.08,None,R=4,h=1.6,shadow=(.9,.1,.6,.45)); g.line(t("M52 91C60 94 70 92.6 78 89"),.4,.45); g.p(t("M40 90.4C44 84 50 80 56 80.4L62 97.4L52 99Z"),None,None,R=2.4,h=1.6,shadow=s1); g.p(t("M48 89L55 87L55.8 89.4L49 91.4Z"),"#2E1B10",'cotton',R=.8,h=-.4,shadow=None)
    return pair("#7B4A2E",'leather',low("#7B4A2E",extra=x,heel=4.4))
@d
def brogues():
    def one(g,t):
        g.p(t("M14 74C22 70 34 69.6 44 73L42 84L16 84Z"),"#2A1A12",'cotton',R=10,h=1,shadow=SH['shadow']); g.p(t("M38 78L45 68C48.6 67.6 51 69 51.6 71.4L54 86L43 86Z"),None,None,R=4,h=2.4,shadow=s1)
        g.p(t("M12.6 75C17 74.6 22 76 26 78.6C31 81.4 37 80.4 42 75.4C50 78 58 83 66 85.6C77 88 86.4 90.6 88 97L87.4 101L12 101C10.4 91 11 82 12.6 75Z"),R=10,h=7.6,**SH)
        g.p(t("M66 85.6C77 88 86.4 90.6 88 97L87.4 101L57 101C58 97 62 96 65 93C64.6 90 65 87.6 66 85.6Z"),None,None,R=6,h=2.4,shadow=(1,-.4,.4,.45)); g.p(t("M40 78L45 74.6L62 85L58 91C51 88.6 44 84 40 78Z"),None,None,R=2.4,h=1.1,shadow=(1,.2,.7,.42)); g.p(t("M12.6 76C16 76 20 77 23 79C23 88 25 95 28 101L12 101C10.4 91 11 82 12.6 76Z"),None,None,R=4,h=1.2,shadow=(.9,.4,.4,.4))
        for q,(a,b) in enumerate((((58.6,100),(66,93.4)),((66,92),(67.4,87)))):
            for u in np.linspace(0,1,7 if not q else 4): k=re.findall(r'[\d.]+',t(f"M{a[0]*(1-u)+b[0]*u+1.8} {a[1]*(1-u)+b[1]*u}")); g.disc(float(k[0]),float(k[1]),.42,"#22130B",R=.4,h=-.3,shadow=None)
        laces(g,t,((42.6,77.4),(56.6,87.6)),((50.6,73.6),(61.4,83.2)),4,"#2A1A12",1.05)
        g.p(t("M11.4 99.4L88.4 99.4C89.6 101 89 103 87.4 103.8L36 103.8L33 107.4L12 107.4C10.6 104.4 10.8 101 11.4 99.4Z"),"#2B1D15",'leather',R=1.6,h=1.4,shadow=(.8,0,-.3,.35)); g.sew(t("M12.4 100.6L88 100.6"),"#B08A5C",.2,.8,.5)
    return pair("#8A5532",'leather',one)
# ---------- sandals: a pair from above
FOOT="M66.4 27C74 23 85.6 27 87.4 41C89 53 85.6 64 84.8 76C84.2 90 86.4 112.6 73 112.6C60.4 112.6 60.6 93 60.6 79C60.6 63 54 54 55.6 41.6C56.8 33.6 60.6 29.6 66.4 27Z"
def top(c,sole,ins,straps_,fb='leather',ifb='leather',edge=1.6):
    g=new(c,fb)
    for mi in (True,False):
        g.p(T(FOOT,.9,1.4,1.045,71,70),sole,'nylon',R=2,h=2,mirror=mi,shadow=(2.6,1,1.6,.5)); g.p(FOOT,ins,ifb,R=2,h=.8,mirror=mi,shadow=None,noise=-3.5*np.exp(-(((X/K-(73 if not mi else 27))/8)**2+((Y/K-98)/9)**2))-3*np.exp(-(((X/K-(71 if not mi else 29))/11)**2+((Y/K-46)/12)**2)),ao=.28); straps_(g,mi)
    return g
def band(g,mi,y0,y1,w,c=None,fb=None,sl=2,R=5,h=5,l=55.4,r=88.4,**q): g.p(f"M{l} {y0+sl}C{l+8} {y0-3} {r-9} {y0-3.6} {r} {y0-sl*.4}L{r} {y1}C{r-9} {y1-2.6} {l+9} {y1-2} {l} {y1+sl}Z",c,fb,90,R=R,h=h,eh=1.3,mirror=mi,shadow=(2.2,.7,1.7,.55),**q)
@d
def slides(): return top("#46536A","#2E3848","#5B677A",lambda g,m:(band(g,m,43,66,0,l=54.4,r=89.4,R=9,h=7),band(g,m,52,56,0,"#E9E4D8",l=54.4,r=89.4,R=2,h=.6)),'nylon','nylon')
@d
def flipflops():
    def s(g,m):
        for p in ("M66.8 44C62 50 58.6 58 58.8 71","M66.8 44C76 49 84.6 58 85.8 71"): g.part(p,"#2F6E78",nylon(),stroke=3.6,R=1.8,h=3.4,mirror=m,shadow=(2,.8,1.6,.5),spec=.2,gloss=12)
        g.part("M66.8 41.6L66.8 46",'#2F6E78',nylon(),stroke=3,R=1.5,h=3,mirror=m,shadow=(1,.4,.7,.5))
    return top("#2F6E78","#2F6E78","#D9C49A",s,'nylon','suede')
@d
def straps():
    c="#8E5B38"
    def s(g,m): band(g,m,38,45,0,l=55,r=88.6,R=3,h=3); band(g,m,56,63,0,l=57,r=87.6,R=3,h=3); g.part("M60.4 90C63 80 82 79 85.4 88",c,leather(),stroke=4.4,R=2,h=2.6,mirror=m,shadow=(2,.7,1.6,.5),spec=.3,gloss=14); [g.part(f"M{x} {y}L{x+4.6} {y}L{x+4.6} {y+7.4}L{x} {y+7.4}Z","#C9A45C",stroke=.95,R=.5,h=.8,mirror=m,spec=.5,gloss=18,shadow=(.8,.3,.5,.5)) for x,y in ((79,35.4),(78,53.8))]
    return top(c,"#5C3A24","#C9A47C",s)
@d
def bows():
    c="#C9788A"
    def s(g,m): band(g,m,42,51,0,l=55,r=88.6,R=4,h=3.6); g.part("M60.4 88C63 79 82 78 85.4 86",c,leather(),stroke=3,R=1.5,h=2,mirror=m,shadow=(2,.7,1.6,.5),spec=.3,gloss=14); g.bow(71 if not m else 29,45.6,.92,c,'leather',5)
    return top(c,"#A07A58","#E3CDB2",s)
@d
def _sport():
    c="#4A5A4C"
    def s(g,m): band(g,m,38,47,0,l=54.8,r=88.8,R=3,h=3); band(g,m,60,69,0,l=57.4,r=87.6,R=3,h=3); g.p("M66.6 44L75.6 43L76.6 64L68 65Z",None,None,mirror=m,R=2.4,h=2.4,shadow=(1.6,.6,1.2,.5)); g.part("M60 92C62 82 83 81 85.6 90",c,cotton(),stroke=5,R=2.4,h=2.8,mirror=m,shadow=(2,.7,1.6,.5)); [g.p(f"M{x} {y}L{x+6} {y-.4}L{x+6} {y+6}L{x} {y+6.4}Z","#D8A24E",'nylon',mirror=m,R=1.2,h=.8,shadow=(.8,.3,.5,.45)) for x,y in ((79,38.6),(78,61))]
    return top(c,"#2C332C","#59645A",s,'cotton','nylon')
@d
def clogs():
    c="#A9906C"
    def s(g,m):
        g.p("M55 66C52.6 54 53.6 42 57 34C62 24.4 82 22.6 87.4 34.6C90.6 44 89 56 86.6 67C78 61.6 64 61 55 66Z",None,None,R=12,h=11,mirror=m,shadow=(2.4,.6,2.2,.6),eh=1.6); g.line("M55 63.4C64 58.6 78 59.2 87.2 64.4",.3,.3,m); g.part("M56 62.4C52.6 72 84 72 88 62",c,suede(),stroke=4.6,R=2.2,h=2.6,mirror=m,shadow=(1.8,.5,1.4,.5)); g.part("M57 63.4L62.4 65.4L61 70L56 68Z","#C9A45C",stroke=1,R=.5,h=.8,mirror=m,spec=.5,gloss=18,shadow=(.8,.3,.5,.5))
    return top(c,"#4A3A2A","#CDB08A",s,'suede','suede')
@d
def espadrilles():
    c="#D9CBAE"
    def s(g,m): g.p("M54.8 60C53 48 54.4 39 58 33C64 24.6 80 23.6 86.4 34C90 43 88.6 52 87 61C78 53 64 52.6 54.8 60Z","#5A7391",'linen',R=11,h=9,mirror=m,shadow=(2.2,.5,1.8,.55)); g.p("M59.4 92C61 80 64 79 66.4 80C64.8 90 66 100 73 101C80 100 81.4 90 80.4 80C83 79 85.4 80 85.6 92C85.8 106 81 113 73 113C64 113 59.6 106 59.4 92Z","#5A7391",'linen',R=4,h=4,mirror=m,shadow=(1.8,.4,1.2,.5)); g.sew("M56.4 57C64 50.4 78 50.6 86.4 58","#E9E2CE",.24,1,.6,mirror=m)
    g=new("#5A7391",'linen')
    for mi in (True,False): g.part(T(FOOT,.6,.8,1.05,71,70),"#C3A574",straw(1,71 if not mi else 29,70),R=3,h=2.4,eh=1.6,mirror=mi,shadow=(2.6,1,1.6,.5)); g.p(FOOT,"#E3D6BC",'linen',R=2,h=.6,mirror=mi,shadow=None,ao=.3); s(g,mi)
    return g
@d
def wedges():
    c="#B5683E"
    def one(g,t):
        g.part(t("M12 82C24 85 40 93 58 97C70 98.6 80 98 87 97C88.6 100 88 104.6 85.6 106L13 106C10.6 98 10.6 90 12 82Z"),"#CDB183",straw(0),R=6,h=4,eh=1.2,shadow=SH['shadow']); g.p(t("M11.6 80C24 82.6 42 91.4 58 95C70 96.6 80 96 87.4 95L87.4 97.6C78 99 68 99 57 97.4C41 94 24 85.4 11.6 83Z"),"#E0C9A6",None,R=1.4,h=1.2,shadow=(.8,.1,.5,.35))
        g.p(t("M54 94.4C54.6 87 60 82.4 66.6 82.6C74 83.2 79.6 88 80.6 95.8C72 97 62 96.4 54 94.4Z"),R=6,h=5,shadow=s1,folds=[(t("M57 92C61 88 67 86 74 87.6"),1.4,-.6)])
        g.p(t("M12 81C11 72 12.6 66 15 62L20.6 63C19.6 70 20.4 78 23 84Z"),R=3,h=2.4,shadow=s1); g.part(t("M16 65C24 58.4 36 59 38.6 64C38 69 26 71.6 17.4 67.6"),c,leather(),stroke=3,R=1.5,h=2,shadow=s1,spec=.3,gloss=14); k=re.findall(r'[\d.]+',t("M33 69")); g.disc(float(k[0]),float(k[1]),1.7,"#C9A45C",R=1.4,h=1.1,spec=.5,gloss=18,shadow=(.8,.3,.5,.5))
    return pair(c,'leather',one)
# ---------- boots
def bootd(ty,sl=35,sr=60,toe=0): return f"M{sl} {ty}C{sl+7} {ty+2.4} {sr-7} {ty+2.4} {sr} {ty}C{sr-.4} {ty+(66-ty)*.4} 58.6 {66-(66-ty)*.28} 60 66.4C62.6 73 69 77.6 {76+toe} 81C{84.6+toe} 85 {89.4+toe} 89.6 {88.8+toe} 98C72 99.2 50 99.2 33 98C31.4 90 32.6 81 34.4 73C36 64 {sl+.4} {ty+(66-ty)*.4} {sl} {ty}Z"
def boot(c,fb,ty,sl=35,sr=60,sole="#2B2422",heel=8,toe=0,extra=None,thick=4.2,inn=None,block=22,off=(-14,-7),base=(4,4),folds=True,under=None,**q):
    g=new(c,fb)
    for dx,dy in ((base[0]+off[0],base[1]+off[1]),base):
        t=lambda s_,dx=dx,dy=dy:T(s_,dx,dy)
        g.p(t(f"M{sl} {ty}C{sl+7} {ty-2.8} {sr-7} {ty-2.8} {sr} {ty}L{sr-1} {ty+8}L{sl+1} {ty+8}Z"),inn or rgb(c)*.42,'cotton',R=9,h=1,shadow=(3,1.2,1.2,.5))
        g.p(t(f"M33.4 97L{88.8+toe} 97C{90+toe} 99 {90+toe} {97+thick*.8} {88.6+toe} {97.6+thick}L{36+block+2} {97.6+thick}L{33+block-2} {97+thick}L{33+block-3.4} {97.6+thick+max(heel-4,0)}L33 {97.6+thick+max(heel-4,0)}C32.2 {97+thick} 32.4 100 33.4 97Z"),sole,'leather',R=2,h=1.8,shadow=None if dx<base[0] else (2.4,1,1,.45))
        g.p(t(bootd(ty,sl,sr,toe)),None,None,R=12,h=10,eh=1.4,noise=1.8*nz(20,20,70),shadow=(3,1.4,1.2,.52),folds=[(t("M59 67C54 70 48 71.6 42 71"),2.2,-.9),(t("M61.6 71C56 75 50 77 43 77"),2.2,.8),(t("M72 80C70.4 85 70.4 89 71.6 94"),2,-.6)] if folds else (),**q)
        if extra: extra(g,t)
        g.line(t(f"M33.2 97.4C50 98.8 74 98.8 {88.8+toe} 97.4"),.45,.5)
    return g
@d
def _boots(): 
    def x(g,t): g.p(t("M34 34C43 37 52 37 61 34L61 40.6C52 43.6 43 43.6 34 40.6Z"),"#3F6248",None,R=2,h=1.4,shadow=(1,.2,.7,.4)); g.p(t("M57.6 43L61.2 43L61 53L57.6 53Z"),"#3F6248",None,R=1.2,h=1,shadow=(1,.4,.6,.5)); g.p(t("M66 78C76 80 88 86 89 98L70 98.6C66.6 92 65 85 66 78Z"),None,None,R=7,h=2,shadow=(.8,-.3,.2,.3))
    return boot("#5F8A62",'nylon',34,34,61,"#3F6248",7,extra=x,spec=.42,gloss=22,thick=5)
@d
def chelsea():
    def x(g,t): g.line(t("M61 68C57 79 52 88 50 98.6"),.32,.4); g.p(t("M42.6 41.4C46 42.4 52 42.4 56 41.2C56 51 55 60 52.6 67.6C51.6 70.4 47.6 70.4 46.4 67.6C44 60 42.8 51 42.6 41.4Z"),"#2F241D",'rib',R=5,h=1.6,shadow=(1,.2,.4,.4)); g.p(t("M35 34L38 34L38.4 43L35.6 43Z"),"#2F241D",'cotton',R=1.4,h=1.1,shadow=(1,.4,.6,.5)); g.sew(t("M33.6 99L89 99"),"#A58A6C",.2,.9,.6)
    return boot("#6B4630",'leather',39,36,60,extra=x,spec=.36,gloss=15)
def lacefront(g,t,ty,n,c,hooks="#C9A45C",tong=None,y1=79):
    g.p(t(f"M52 {ty-3}C56 {ty-4.4} 61 {ty-3} 62.6 {ty}L62 60L66 73L57 73Z"),tong,'cotton',R=3,h=2,shadow=s1)
    pr=[(ty+3+(y1-ty-3)*u) for u in np.linspace(0,1,n)]; ax=lambda y: 54.4 if y<62 else 54.4+(y-62)*.62; bx=lambda y: 61.4 if y<62 else 61.4+(y-62)*.72
    g.p(t(f"M51 {ty+.8}L56 {ty+.8}C56 45 55 58 57 65C60 73 64 78 69 82L65.6 86C58 81 53 73 51.6 65C50.4 58 51 48 51 {ty+.8}Z"),None,None,R=2,h=1,shadow=(.9,.2,.6,.4))
    for y in pr: g.cordd(t(f"M{ax(y)} {y+1.4}C{ax(y)+2} {y-.8} {bx(y)-2} {y-1.6} {bx(y)} {y-.8}"),c,1.3); k=re.findall(r'[\d.]+',t(f"M{ax(y)-.4} {y+1.6}")); g.disc(float(k[0]),float(k[1]),.8,hooks,R=.7,h=.6,spec=.5,gloss=18,shadow=(.6,.2,.4,.5))
@d
def hikers():
    def x(g,t): g.p(t("M34.4 38C42 40 48 40.4 53 40L53 45.6C47 46 41 45.6 34.6 43.8Z"),"#4E3521",'suede',R=2.4,h=2.2,shadow=s1); g.p(t("M66 78C77 81 88 86 89 98L72 98.6C67.6 92 65.4 85 66 78Z"),"#4E3521",'leather',R=6,h=2,shadow=(.9,-.3,.4,.4)); lacefront(g,t,40,7,"#B5473F",tong="#5E432A"); [g.p(t(f"M{x_} 100.4L{x_+4.4} 100.4L{x_+4} 104L{x_+.4} 104Z"),"#15110F",'cotton',R=1,h=-1,shadow=None) for x_ in (60,68,76,83)]
    return boot("#94693F",'suede',39,35.4,60,"#2A2320",9,extra=x,thick=6)
@d
def desert():
    def x(g,t): g.p(t("M52 53L60.6 51.4L66 72L57 74Z"),None,None,R=3,h=2,shadow=s1); g.p(t("M35.6 54C43 56 50 56 56 54.4C57 63 60 72 66 79L61 84C52 80 42 79 34 80C34.6 72 36 64 35.6 54Z"),None,None,R=5,h=1.6,shadow=(1.2,.6,.9,.45)); [g.cordd(t(f"M{a} {b}C{a+2} {b-2.4} {a+6} {b-3} {a+8} {b-2}"),"#5B4630",1.3) for a,b in ((54.6,61),(57,68.6))]
    return boot("#B79C74",'suede',54,36,59.6,"#D9C29A",5,extra=x,thick=5,folds=False,base=(4,2))
@d
def winter():
    def x(g,t): g.p(t("M34.6 73C36 72 44 76 52 77C58 77 61 74 63 73C68 78 76 80 80 83C86.6 87 89.6 92 89 98C70 99.6 50 99.6 33 98.4C31.4 90 32.8 81 34.6 73Z"),"#6A5038",'leather',R=9,h=7,shadow=(1,-.2,.2,.4)); lacefront(g,t,42,5,"#E4DCC8",tong="#46566A",y1=71); g.p(t("M31.4 34C36 30.6 58 30.6 64.4 33.6C66.6 37 66 42 64 44.6C56 47.4 40 47.4 33 45C30 42 29.6 37 31.4 34Z"),"#D8C7A8",'fur',R=5,h=7,eh=.1,shadow=(1.8,.4,1.4,.5))
    return boot("#5D7189",'cotton',40,35,61,"#2A2622",8,extra=x,thick=6)
@d
def snowboots():
    q=lambda: rows(38,9.2,1.4)
    def x(g,t): g.p(t("M34.6 73C36 72 44 76 52 77C58 77 61 74 63 73C68 78 76 80 80 83C86.6 87 89.6 92 89 98C70 99.6 50 99.6 33 98.4C31.4 90 32.8 81 34.6 73Z"),"#5E5478",'nylon',R=9,h=7,shadow=(1,-.2,.2,.4),spec=.25); g.p(t("M31 33C36 29.6 59 29.6 65 32.6C67 36 66.6 41 64.4 43.6C56 46.4 40 46.4 32.6 44C29.6 41 29.2 36 31 33Z"),"#EFEAE0",'fur',R=5,h=7,eh=.1,shadow=(1.8,.4,1.4,.5)); g.p(t("M34.6 58C44 60.6 53 60.6 60.4 58L60.6 61.4C53 64 44 64 34.6 61.4Z"),"#5E5478",'cotton',R=1.4,h=1,shadow=(1,.2,.7,.45)); g.p(t("M54 57L59.6 56.4L59.8 63L54.4 63.4Z"),"#E8B45A",'nylon',R=1.2,h=1.4,shadow=(1,.4,.6,.5))
    return boot("#A79BC0",'nylon',38,34.4,61,"#EDE7DA",8,extra=x,thick=6,folds=False)
def rows(y0,p,amp): u=((Y/K-y0)/p)%1; z=np.sqrt(np.clip(1-(2*u-1)**2,0,1)); return amp*9*z
@d
def ankle():
    def x(g,t): g.zip(t("M44 46C44 56 43 66 42 76"),"#C9CDD0"); g.line(t("M61 69C58 80 54 90 52 98.4"),.3,.35)
    return boot("#4A3A4C",'leather',44,36,59.6,"#2A2029",15,toe=1,extra=x,thick=2.6,block=16,spec=.4,gloss=16,base=(4,-2))
@d
def tall():
    def x(g,t): g.line(t("M47 10C47.6 30 47 52 45 72"),.3,.35); g.p(t("M34 9C43 12 52 12 61 9L60.8 14.6C52 17.6 43 17.6 34.2 14.6Z"),None,None,R=2,h=1.2,shadow=(1,.2,.7,.4)); g.p(t("M35.4 66C44 69.4 54 69 60 65.6L61 69.6C54 73.4 44 73.6 35 70.4Z"),None,None,R=1.6,h=1.2,shadow=(1,.2,.7,.45))
    return boot("#7A3E45",'leather',9,34,61,"#2E1A1C",9,extra=x,thick=2.8,block=18,off=(-15,-6),base=(5,6))
@d
def cowboy():
    c="#A8703F"
    def x(g,t):
        g.p(t("M66 77C77 80 90 86 91.8 98L74 98.6C68 92 65 85 66 77Z"),"#8A5830",None,R=6,h=1.6,shadow=(.9,-.3,.4,.4)); g.p(t("M34.6 73C40 76 44 84 45 98.4L33 98C31.4 90 32.8 81 34.6 73Z"),"#8A5830",None,R=5,h=1.4,shadow=(.9,.3,.3,.4))
        for k,(dx_) in enumerate((0,3.2)): g.sew(t(f"M{39+dx_} 32C{41+dx_} 40 {45.6} {46+dx_} 47.6 {52-dx_}C{49.6} {46+dx_} {54-dx_} 40 {56-dx_} 32"),"#EAD3A8",.24,.9,.4); g.sew(t(f"M{39+dx_} 62C{41+dx_} 56 45 {58-dx_} 47.6 {53+dx_*1.6}C50 {58-dx_} {54-dx_} 56 {56-dx_} 62"),"#EAD3A8",.24,.9,.4)
    g=new(c,'leather'); b=(3,3)
    for dx,dy in ((b[0]-14,b[1]-7),b):
        t=lambda s_,dx=dx,dy=dy:T(s_,dx,dy)
        g.p(t("M33 26C40 20 54 20 62 26L60 36L35 36Z"),"#4A2E18",'cotton',R=9,h=1,shadow=(3,1.2,1.2,.5)); g.p(t("M33.4 97L92 97C93 98.6 92.6 100 91 100.6L58 100.6L54.6 100L49.6 109L36 109C35 104 33 101 33.4 97Z"),"#3A2416",None,R=1.8,h=1.6,shadow=(2.4,1,1,.45))
        g.p(t("M33 26C37 24 40 27.6 47.6 34.6C55 27.6 58 24 62 26C61.4 40 59 56 60.4 66.4C63 73 70 77.6 78 81.4C88 86 92.6 91 91.6 98C72 99.2 50 99.2 33 98C31.4 90 32.6 81 34.4 73C35.6 60 33.4 44 33 26Z"),R=12,h=10,eh=1.4,noise=1.8*nz(20,20,70),shadow=(3,1.4,1.2,.52),folds=[(t("M59 67C54 70 48 71.6 42 71"),2,-.7)]); x(g,t); g.line(t("M33.2 97.4C50 98.8 74 98.8 91.6 97.4"),.45,.5)
    return g
# ================= scarves
def fringe(x0,x1,y,s,l=8,st=1.25,w=.85):
    r=np.random.default_rng(s); M_=np.zeros((H,W),np.float32)
    for x in np.arange(x0+.5,x1,st): j=r.uniform(-.5,.5,3); M_=np.maximum(M_,mask(f"M{x} {y-1}C{x+j[0]} {y+2.5} {x+j[1]} {y+l*.6} {x+j[2]*1.6} {y+l+j[0]}",w))
    return M_
def scarf_(c,col=None,fb='wool',end='fringe',w=1,fc=None,k=1,ends=None):
    g=new(c,fb); g.an=2.4; g.bar(17,18.4,1.9); co=col if col is not None else full(c); L_=((f"M51 15.6C55 14.6 62 14.8 64.4 18C65.6 40 66.4 66 67 88C62 89.4 56.6 89.6 51.4 89Z",52,66.6,88.6,1),("M35.6 18.4C36.6 14.8 44 14 50 14.6C55 15.2 57.4 17 57.6 20.6C57.4 48 56.4 76 55.6 103C49 104.4 40 104.4 33.4 103C34 76 35 46 35.6 18.4Z",34,55.4,102.8,2))
    for d_,x0,x1,y,s in L_:
        if end=='fringe': g.p(None,fc or c,'wool',R=.5,h=.9,m=fringe(x0,x1,y,s),shadow=(1.4,.6,1,.3))
        g.p(d_,co,None,R=7,h=4.6,eh=1.6,noise=k*(4.5*nz(70,10,80+s)+1.4*nz(24,14,82+s)),folds=[(f"M{x0+5} 24C{x0+4} 44 {x0+5} 66 {x0+4} 86",2.4,.8*k),(f"M{x0+10} 22C{x0+10.6} 42 {x0+9.6} 64 {x0+10} 84",2,-.7*k)],shadow=(2.6,1.4,1,.5))
        if end=='pom': [g.pom(x,y+4,3.4,fc or c,int(x)) for x in (x0+2.4,(x0+x1)/2,x1-2.4)]
        if end=='rib': g.p(f"M{x0-.6} {y-6}C{x0+6} {y-5} {x1-6} {y-5} {x1+.4} {y-6}L{x1+.5} {y+1}C{x1-6} {y+2} {x0+6} {y+2} {x0-.7} {y+1}Z",ends or c,'rib',R=3,h=2,shadow=(.8,0,-.3,.3))
    return g
@d
def scarf(): c="#A9576B"; return scarf_(c,bands(c,[(y,y+3.4,"#E9DCC6") for y in range(27,112,14)]+[(y+5.4,y+6.8,"#5E3A58") for y in range(27,112,14)]),'stitch',fc="#E9DCC6")
@d
def tartan(): P=["#5C6B7D","#CDCFCC","#2B3648","#9E4C44"]; return scarf_(P[0],plaid(P,[(15,1.5,5.4,2,.62),(15,9.4,3.2,1,.55),(15,3.9,.8,1,.7),(15,13,.55,3,.85)],0,4))
@d
def flowerscarf(): c="#C7A0A8"; return scarf_(c,flowers(c,"#F6EEE4","#C98E3E",9,2.6,12,leaf="#7F9479"),'silk',end=None,k=1.6)
@d
def heartscarf():
    c="#A84A50"; sh=[]
    im=Image.new('L',(W*2,H*2)); dr=ImageDraw.Draw(im); j=0
    for y in np.arange(16,120,9):
        for x in np.arange(4+(j%2)*4.4,100,8.8): dr.polygon([(a*2*K,b*2*K) for s_ in pts(f"M{x} {y+2.6}C{x-3} {y+.4} {x-3} {y-2.4} {x-1.4} {y-2.4}C{x-.6} {y-2.4} {x} {y-1.6} {x} {y-1}C{x} {y-1.6} {x+.6} {y-2.4} {x+1.4} {y-2.4}C{x+3} {y-2.4} {x+3} {y+.4} {x} {y+2.6}Z") for a,b in s_],fill=255)
        j+=1
    return scarf_(c,mix(full(c),np.asarray(im.resize((W,H),Image.BOX),np.float32)/255,"#F3E6D8"),'stitch',fc="#F3E6D8")
@d
def chunky(): return scarf_("#CDBB9C",None,'stitch',end='pom',fc="#EFE7D6")
@d
def ribbed(): return scarf_("#5B7A63",None,'rib',end='rib')
@d
def twotone(): 
    g=scarf_("#7F9DB8",None,'wool'); g2="#34486A"; g.p("M35.6 18.4C36.6 14.8 44 14 50 14.6C55 15.2 57.4 17 57.6 20.6C57.4 48 56.4 76 55.6 103C49 104.4 40 104.4 33.4 103C34 76 35 46 35.6 18.4Z",g2,'wool',R=7,h=4.6,eh=1.6,noise=4.5*nz(70,10,82)+1.4*nz(24,14,84),folds=[("M39 24C38 44 39 66 38 86",2.4,.8),("M44 22C44.6 42 43.6 64 44 84",2,-.7)],shadow=(2.6,1.4,1,.5)); return g
@d
def college(): c="#33456B"; return scarf_(c,mix(mix(full(c),gf(((np.abs(X/K-44.6)<1.7)|(np.abs(X/K-59.4)<1.7)).astype(np.float32),.6),"#D9B25C"),gf(((np.abs(X/K-39.6)<.6)|(np.abs(X/K-49.6)<.6)|(np.abs(X/K-55)<.6)|(np.abs(X/K-63.8)<.6)).astype(np.float32),.5),"#EFE8D8"),'wool',fc="#D9B25C")
@d
def snood():
    c="#B58F4C"; g=new(c,'rib'); g.bar(17,18.4,1.9)
    for d_,k,cx in (("M55 21C40 20 34 40 33 64C33 88 44 104 56 103C68 102 75 86 74 62C73 40 68 21 55 21Z",.86,0),("M47 21C34 22 27 42 26 62C26 84 36 98 48 97C60 96 68 80 67 60C66 40 60 20 47 21Z",1,1)): g.p(d_,rgb(c)*k,None,stroke=13.4,R=6.7,h=9,eh=1.4,noise=2*nz(20,12,96+cx),shadow=(2.8,1,1.6,.5) if cx else None)
    return g
# ================= hats, held by one clip
def hatclip(g,y=26): g.hook(y); return lambda: g.clip(50,y-2,9)
DOME="M20 82C17 46 32 27 50 27C68 27 83 46 80 82C64 88 36 88 20 82Z"
def beanie_(c,cuff=None,fb='rib',ht=17,pom=None,col=None,top_=27,cfb='rib',cy=80):
    g=new(c,fb); f=None if pom else hatclip(g,top_-1)
    if pom: g.hook(top_-9)
    a=F(fb); t=X/K-50; u=(t/np.clip(1-np.clip((cy-Y/K)/(cy-top_+3),0,1)**2.2,.06,1)**.55); 
    if fb=='rib': cs=np.cos(u*2*np.pi/3.1); gr=np.clip(cs*.5+.5,0,1)**.6; yarn=np.sin(Y*2*np.pi/(1.1*K)+2*np.abs(np.sin(u*np.pi/3.1))); a=(3.4*gr+.8*gr*yarn,.80+.22*gr+.03*yarn)
    g.p(T(DOME,0,cy-82),col,a,R=20,h=15,noise=2*nz(18,18,97)); 
    if cuff is not False: g.p(f"M18.6 {cy-2}C36 {cy+4} 64 {cy+4} 81.4 {cy-2}C82.4 {cy+4} 82.4 {cy+ht-6} 81 {cy+ht-2}C64 {cy+ht+4.4} 36 {cy+ht+4.4} 19 {cy+ht-2}C17.6 {cy+ht-6} 17.6 {cy+4} 18.6 {cy-2}Z",cuff or c,cfb,R=7,h=6,eh=2,shadow=(2,.2,-1.2,.45))
    if pom: g.pom(50,top_-1,9,pom,3)
    else: f()
    return g
@d
def beanie(): return beanie_("#B8614A")
@d
def docker(): return beanie_("#4C5F7C",ht=15,top_=37,cy=78)
@d
def woolhat(): c="#7A5F96"; return beanie_(c,"#EFE6D4",'stitch',pom="#EFE6D4",col=fair(c,[(50,"dia","#EFE6D4"),(58,"dot","#D9A84E"),(62,"zig","#EFE6D4"),(68,"dot","#D9A84E")]),top_=30)
from tops import fair
@d
def cat():
    c="#C08A5E"; g=new(c,'rib'); g.hook(26); [g.p("M22 50C20 36 21 28 25 25C32 27 39 32 43 38Z",None,None,-14*s,R=6,h=5,mirror=m,shadow=None) for m,s in ((False,1),(True,-1))]; [g.p("M25 45C24 37 24.6 32 26.4 30C31 32 35 35 37.6 38.6Z","#E8C6B0",'fleece',R=4,h=1.6,mirror=m,shadow=None) for m in (False,True)]
    h=beanie_(c,top_=29); g.c=g.c*(1-h.a[...,None])+h.c; g.a=g.a+h.a*(1-g.a); return g
@d
def trapper():
    c="#7C5A40"; w="#D9C7A6"; g=new(c,'suede'); f=hatclip(g,25); g.both(lambda m,s:(g.p("M19 66C15 78 16 94 23 106C31 108 37 104 38 96L37 74Z",w,'fur',6*s,R=7,h=6,eh=.1,mirror=m,shadow=(1.8,.6,1.2,.4)),0)); [g.cordd(q_,c,1.1) for q_ in ("M27 104C26 110 28 115 27 121","M73 104C74 110 72 115 73 121")]
    g.p(DOME,R=18,h=14,noise=2*nz(18,18,98)); g.line("M50 27L50 70",.36,.4); g.both(lambda m,s:g.line("M50 27C38 34 31 50 30 72",.36,.35,m)); g.p("M21 56C32 48 68 48 79 56C83 64 82.6 76 78 83C64 88 36 88 22 83C17.4 76 17 64 21 56Z",w,'fur',R=9,h=9,eh=.1,shadow=(2,.2,-1,.4),noise=2*nz(6,6,99)); f(); return g
@d
def beret():
    c="#9E3F42"; g=new(c,'wool'); f=hatclip(g,40); g.p("M27 82C40 89 60 89 72 82L71 90C60 95 40 95 28 90Z",rgb(c)*.72,None,R=4,h=3); g.p("M11 70C8 52 30 41 54 41C80 41 95 55 91 71C88 84 66 90 48 88.6C30 88 13.6 82 11 70Z",R=22,h=15,noise=3*nz(26,34,100),folds=[("M20 78C34 85 58 86 78 79",2.4,-.7),("M30 82C44 87.6 62 87 74 82",1.8,.5)],shadow=(1.8,0,.8,.4)); g.p("M52.6 43L52 36.6C53 35.4 55 35.4 55.6 36.8L56 43Z",R=1.4,h=1.6,shadow=(1,.4,.8,.45)); f(); return g
@d
def earwarmer():
    c="#A5647A"; g=new(c,'stitch'); f=hatclip(g,46); g.p("M20 62C30 72 70 72 80 62L78 80C66 86 34 86 22 80Z",rgb(c)*.55,'rib',R=8,h=2); g.p("M15.6 58C22 46.6 78 46.6 84.4 58C87 66 86 78 82 85C64 94 36 94 18 85C14 78 13 66 15.6 58Z",R=13,h=11,eh=1.8,noise=2.4*nz(12,24,103),shadow=None,folds=[(f"M50 70C{50+s*8} {66+q} {50+s*20} {60+q} {50+s*31} {62+q*1.6}",2,.9*(-1)**i) for s in (-1,1) for i,q in enumerate((-8,-2,4,10))]); g.p("M43 48.6C47 46.6 53 46.6 57 48.6C59 60 59 80 57 91C53 92.6 47 92.6 43 91C41 80 41 60 43 48.6Z",None,'rib',R=6,h=6,eh=1.6,shadow=(2.2,.6,.8,.55)); f(); return g
@d
def cloche():
    c="#7F4458"; g=new(c,'suede'); f=hatclip(g,29); g.p("M10 86C22 74 78 74 90 86C92 93 88 97 80 96C60 90 40 90 20 96C12 97 8 93 10 86Z",R=6,h=5,noise=2*nz(10,26,104)); g.p("M20 84C17 48 32 30 50 30C68 30 83 48 80 84C64 90 36 90 20 84Z",R=20,h=16,shadow=(2,.2,1,.45)); g.p("M19.6 72C36 78 64 78 80.4 72L80.4 82C64 88.6 36 88.6 19.8 82Z","#D9B7B4",'silk',R=4,h=2.4,shadow=(1,.1,.8,.42),folds=[("M22 76.6C38 82 62 82 78 76.6",1,.4)]); g.bow(68,79,.8,"#D9B7B4",'silk',5); f(); return g
@d
def flatcap():
    P=["#8D7C66","#5C4E3E","#C9B89A"]; cl=plaid(P,[(8,0,3,1,.35),(8,5,.5,2,.4)],0); g=new(P[0],'wool'); f=hatclip(g,41); g.p("M66 80C78 78 91 83 94 91C92 95.6 80 96 64 92Z",cl,None,R=5,h=4); g.p("M10 80C9 60 26 44 48 43C70 42 88 60 92 82C90 88 78 84.6 66 87C48 91.6 24 92 14 88C11 86 10 83 10 80Z",cl,None,R=18,h=14,noise=2.4*nz(20,28,105),shadow=(2,.4,1.4,.5),folds=[("M66 86C74 78 78 68 76 56",2,-.6),("M20 86C38 88 56 87 68 82",1.8,.4)]); g.line("M50 43C40 54 34 70 34 90",.34,.35); g.disc(49,44,1.7,P[0],R=1.6,h=1.4); f(); return g
def brim(g,c,rx,ry,cy,fb,crown,band=None,bfb='cotton',by=None,wave=0,rim=None):
    q=np.linspace(0,2*np.pi,90); w=lambda k,a=0:"M"+"L".join(f"{50+(rx-k)*np.cos(t):.2f} {cy+(ry-k*.5)*np.sin(t)+wave*np.sin(3*t+.6)+a:.2f}" for t in q)+"Z"; g.p(w(0,2.2),rgb(c)*.66,fb,R=6,h=2); g.p(w(0),c,fb,R=9,h=4.6,shadow=None,ao=.12,noise=2*nz(14,26,106)+(3.6*np.sin(np.arctan2(Y/K-cy,(X/K-50)*ry/rx)*3+.6) if wave else 0))
    if rim: g.part(w(.4),rim,cotton(),stroke=1.5,R=.7,h=.8,shadow=None)
    g.p(crown,c,fb,R=17,h=14,shadow=(3,1.4,2,.55))
    if band is not None: g.p(by,band,bfb,R=4,h=1.8,shadow=(1,.1,.8,.42))
CR="M27 78C25 54 31 39 41 37.6C46 36.8 48 40 50 40C52 40 54 36.8 59 37.6C69 39 75 54 73 78C62 84.6 38 84.6 27 78Z"; CB="M26.6 67C38 73.4 62 73.4 73.4 67L73.2 77.6C62 84.4 38 84.4 26.8 77.6Z"; RC="M27 78C25 50 34 36 50 36C66 36 75 50 73 78C62 84.6 38 84.6 27 78Z"
ST=lambda c: c
def strawhat(c,rx,ry,crown,band,by=CB,wave=0,bow=None,cy=80):
    g=new(c,None); g.fb='cotton'; f=hatclip(g,36); FAB['str_b']=lambda a=0: straw(1,50,cy*1.0); FAB['str_c']=lambda a=0: straw(0); q=np.linspace(0,2*np.pi,90); w="M"+"L".join(f"{50+rx*np.cos(t):.2f} {cy+ry*np.sin(t)+wave*np.sin(3*t+.6):.2f}" for t in q)+"Z"
    g.part(T(w,0,2),rgb(c)*.62,straw(1,50,cy),R=6,h=2,shadow=None); g.part(w,c,straw(1,50,cy),R=8,h=4,shadow=None,ao=.12,noise=2.4*nz(14,26,106)+(4.4*np.sin(np.arctan2(Y/K-cy,(X/K-50)*ry/rx)*3+.6) if wave else 0)); g.part(crown,c,straw(0),R=17,h=14,shadow=(3,1.4,2.2,.55)); g.p(by,band,'cotton',R=4,h=1.6,shadow=(1,.1,.8,.42))
    if bow: g.bow(*bow,band,'silk',6)
    f(); return g
@d
def sunhat(): return strawhat("#DDBE86",44,15,RC,"#A8493E",bow=(70,76,.75))
@d
def panama(): return strawhat("#EDE4CF",40,12,CR,"#2E3440")
@d
def floppy(): return strawhat("#C08A5C",47,18,RC,"#EADFC8",wave=2.6,bow=(31,77,.85))
@d
def safari():
    g=new("#B79F74",'cotton'); f=hatclip(g,36); brim(g,"#B79F74",42,13,80,'cotton',RC,"#6B4A2E",'leather',CB); [g.sew("M"+"L".join(f"{50+(42-k)*np.cos(t):.2f} {80+(13-k*.42)*np.sin(t):.2f}" for t in np.linspace(.12,np.pi-.12,60)),"#DCCBA2",.22) for k in (2,5,8)]; [g.disc(x,60,.9,"#8A6A3A",R=.8,h=.6,spec=.4,shadow=(.6,.2,.4,.5)) for x in (30.6,33.8)]; g.cordd("M22 88C24 102 40 112 50 114C60 112 76 102 78 88","#6B4A2E",1); g.disc(50,113,1.7,"#4A321E",R=1.6,h=1.4,spec=.2); f(); return g
def bucket_(c,col=None,fb='cotton',sew=None):
    g=new(c,fb); f=hatclip(g,37); co=col if col is not None else full(c); g.p("M27 68C38 74 62 74 73 68L90 91C66 103 34 103 10 91Z",co,R=12,h=8,noise=2*nz(16,22,107)); [g.sew(f"M{27-k*4.2} {70+k*5.4}C{40-k*1.6} {77+k*6.4} {60+k*1.6} {77+k*6.4} {73+k*4.2} {70+k*5.4}",sew or "#FFFFFF",.2,.9,.6) for k in (1,2,3,3.8)]; g.p("M29 70C28 54 31 44 34 40.6C42 37 58 37 66 40.6C69 44 72 54 71 70C60 76 40 76 29 70Z",co,R=12,h=9,shadow=(1.8,0,1.4,.42)); g.line("M34 41.4C43 45 57 45 66 41.4",.36,.4); g.line("M29 69.6C40 75.6 60 75.6 71 69.6",.36,.45); f(); return g
@d
def bucket(): c="#8FB09A"; return bucket_(c,flowers(c,"#F8F4EA","#E0B048",12,3.1,8,n=8),sew="#6F927B")
@d
def khaki(): return bucket_("#9A9270",sew="#C4BC98")
def cap_(c,bill=None,back=None,logo=None,fb='cotton'):
    g=new(c,fb); f=hatclip(g,35); g.p("M60 78C76 72 95 78 97 88C95 93.6 86 91.4 78 90.4C70 89.4 64 90 58 90Z",bill or c,None,30,R=6,h=6,shadow=None); g.sew("M66 78.6C80 75 92 80 94.6 87","#EDE8DA" if bill or c!="#EDE8DA" else c,.22) if False else None
    g.p("M14 86C10 54 26 36 46 36C68 36 80 56 80 80C70 86 58 88 46 89C34 90 22 90 14 86Z",R=19,h=16,shadow=(2,.8,1.4,.5),noise=1.6*nz(18,18,108))
    if back: g.p("M14 86C10 54 26 36 46 36C38 46 34 66 35 89.6C26 90 19 89 14 86Z",back,'mesh',R=16,h=12,shadow=None)
    g.p("M60.4 82C74 76.4 94 80 97 88C95 93.8 85 91 77 90C70 89 64 90 57.6 90.4Z",bill or c,None,60,R=5,h=4,shadow=(1.8,-.2,-.8,.4)); [g.sew(f"M{62+k} {84.4+k*.4}C{74} {79.4+k*.9} {88} {82+k*.8} {94-k} {88}","#E9E4D4",.2,.9,.6) for k in (0,2)]
    g.line("M46 36C54 48 58.6 66 58.6 88",.34,.4); g.line("M46 36C38 46 34 66 35 89.6",.34,.4); g.disc(46,37,1.9,bill or c,R=1.8,h=1.5)
    if logo: g.p("M60.6 58C65 55 71 56 73.4 60C74 66 72 72 68.6 74C64 74 61 70 60.4 66Z",logo,'cotton',R=2,h=1,shadow=(.8,.2,.6,.4))
    f(); return g
@d
def cap(): return cap_("#4F6890")
@d
def trucker(): return cap_("#C9763E",back="#EDE6D6",logo="#EDE6D6")
@d
def visor():
    c="#D59AA8"; g=new(c,'cotton'); f=hatclip(g,56); g.p("M22 66C32 74 60 74 78 66L78 76C62 82 34 82 22 76Z",rgb(c)*.6,None,R=6,h=2); g.p("M18 62C24 54 74 54 82 62C84 68 83.6 74 82 79C64 85 36 85 18 79C16.4 74 16 68 18 62Z","#F1ECE0",'cotton',R=8,h=7,shadow=None); g.p("M16 77C36 84 64 84 84 77C93 84 97 94 92 101C74 94 26 94 8 101C3 94 7 84 16 77Z",R=11,h=9,shadow=(2,0,-1,.42)); g.sew("M13.4 98C32 91.4 68 91.4 86.6 98","#F1ECE0",.24,1,.6); f(); return g
@d
def kerchief():
    c="#B5503F"; f=spots(c,"#F4ECDC",7.6,1.15); g=new(c,'silk'); q=hatclip(g,27); g.p("M44 80C40 92 30 104 22 114C30 115 42 108 49 94ZM56 80C60 92 70 104 78 114C70 115 58 108 51 94Z",f,None,R=4,h=3); g.p("M50 28C70 28 86 46 88 70C76 78 62 82 50 86C38 82 24 78 12 70C14 46 30 28 50 28Z",f,R=20,h=14,noise=3*nz(40,14,109),folds=[("M46 84C36 74 28 62 24 48",2.2,.9),("M54 84C64 74 72 62 76 48",2.2,.9),("M50 82C49 66 49 50 50 38",2,-.7),("M44 84C34 80 24 76 16 70",1.8,-.7),("M56 84C66 80 76 76 84 70",1.8,-.7)]); g.p("M44 80C48 78 52 78 56 80C58 84 57 89 55 91C52 92 48 92 45 91C43 89 42 84 44 80Z",f,R=4,h=4.4,shadow=(1.6,.4,1.2,.5)); q(); return g
# ================= umbrellas: closed, hung on the rail by the handle
def brolly(c,col=None,han="#8A5C38",hfb=None,tie=None,ruffle=None,duck=False,panels=None,fb='nylon'):
    g=new(c,fb); wood=(nz(1.2,30,20)*.1,1+.06*nz(1.4,40,21))
    g.part("M50 108L50 121",STEEL,stroke=1.5,R=.7,h=1.2,shadow=None,**M); g.part("M50 40L50 26",STEEL,stroke=1.8,R=.8,h=1.3,shadow=None,**M)
    g.part("M35.6 15C34.6 .6 50.6 -.4 50 13L50 32",han,wood,stroke=4.2,R=2.1,h=4,spec=.3,gloss=16,shadow=None); 
    co=col if col is not None else full(c); n=7
    tips="M50 34L45.6 40.4L44 37.4L41.6 44L39.4 42L38.6 50C37.4 58 40 76 46.6 104L48.4 111L51.6 111L53.4 104C60 76 62.6 58 61.4 50L60.6 42L58.4 44L56 37.4L54.4 40.4Z"
    if ruffle: g.p("M50 32C46 36 40 36 36 41C32 45 34 52 38 54C46 58 54 58 62 54C66 52 68 45 64 41C60 36 54 36 50 32Z",ruffle,None,R=5,h=4,folds=[(f"M{50+t*.3} 36L{50+t} 54",1.4,.9*(-1)**i) for i,t in enumerate(np.linspace(-13,13,9))])
    tips=re.sub(r"(-?[\d.]+) (-?[\d.]+)",lambda m_:f"{50+(float(m_[1])-50)*1.28:.2f} {m_[2]}",tips)
    g.p(tips,co,R=9,h=10,spec=.16,gloss=10,folds=[(f"M{50+t*1.0} 42C{50+t*1.05} 58 {50+t*.62} 82 {50+t*.12} 108",2.2,1.5*(1 if i%2 else -1)) for i,t in enumerate((-12,-8.2,-4.1,0,4.1,8.2,12))],noise=1.4*nz(40,8,110))
    g.p("M35.4 62C44 66.4 56 66.4 64.6 62L63.8 67.6C56 71.6 44 71.6 36.2 67.6Z",tie or rgb(c)*.86,'cotton' if tie else None,R=2,h=1.8,shadow=(1.4,.2,1,.5)); g.disc(55.6,67.6,1.05,STEEL,R=.9,h=.7,spec=.5,gloss=18,shadow=(.6,.2,.4,.5)); return g
@d
def umbrella(): c="#B5533E"; return brolly(c,spots(c,"#F4EADA",5.6,1.05),tie="#E2B04E")
@d
def city(): return brolly("#46587C",han="#7A4E30")
@d
def plain(): return brolly("#8CC0AC",han="#EDE3CC")
@d
def frilled(): return brolly("#D9A3AE",han="#7A4E4A",ruffle="#E9C6CC")
@d
def tartanbrolly(): P=["#8E3F38","#26324A","#E3D7BE"]; return brolly(P[0],plaid(P,[(9,0,3.4,1,.55),(9,5.6,.6,2,.7)],0,2),han="#6E4428")
@d
def duck():
    c="#E2B73E"; g=brolly(c,han="#C9783A"); return g
@d
def rainbow():
    cs=["#C4544A","#D98B45","#E2BE55","#6FA078","#5682AE","#7E659C"]; w=np.clip(1-(Y/K-46)/66,.08,1)*15.6; u=np.clip(((X/K-50)/w+1)/2,0,.999); r=np.zeros((H,W,3),np.float32); i=(u*6).astype(int)
    for k,c in enumerate(cs): r[i==k]=rgb(c)
    return brolly("#7E659C",np.dstack([gf(r[...,q],.7) for q in range(3)]),han="#EDE3CC",tie="#EFE8DA")
@d
def compact():
    c="#7C6A9C"; g=new(c,'nylon'); g.hook(11.6); g.cordd("M50 9C43 20 45 30 49 37M50 9C57 20 55 30 51 37","#4C3F66",1.4); g.p("M44.6 36C46 33.6 54 33.6 55.4 36L56.4 53L43.6 53Z","#33303C",'nylon',R=5,h=6,spec=.35,gloss=16); g.p("M43 51.6L57 51.6L62.4 58L64 82C63.6 96 60 106 57 111L43 111C40 106 36.4 96 36 82L37.6 58Z",R=11,h=12,spec=.16,gloss=10,shadow=(1.2,.2,.8,.4),folds=[(f"M{50+t*.6} 53C{50+t} 66 {50+t} 88 {50+t*.6} 109",2.2,1.5*(1 if i%2 else -1)) for i,t in enumerate((-10.6,-7,-3.4,0,3.4,7,10.6))]); g.p("M36 78C45 82.6 55 82.6 64 78L64 84.6C55 89 45 89 36 84.6Z",rgb(c)*.86,None,R=2,h=1.8,shadow=(1.4,.2,1,.5)); g.disc(55,84.4,1.2,STEEL,R=1,h=.8,spec=.5,gloss=18,shadow=(.6,.2,.4,.5)); g.p("M42.6 109.6L57.4 109.6L56.6 114.4L43.4 114.4Z","#33303C",'nylon',R=2,h=2,spec=.35,gloss=16,shadow=(1,.2,-.4,.4)); return g
