from kit import *
D={}
def d(f): D[f.__name__.strip('_')]=f; return f
def new(hue,fb): g=Gar(); g.hue=hue; g.fb=fb; g.bar(23,17.6,1.5); return g
def grips(g,w=18): [g.clip(50+s*(w-2.6),15.4,9) for s in (-1,1)]
def leg(hw,hip,kn,hem,y1,gap,w0=18,crotch=55,flare=0):   # the right leg seen from the front, waist at y 23
    return f"M{50+w0} 23.4C{50+w0+1.8} 32 {50+hip} 42 {50+hip+.4} 54C{50+hip+.6} {54+(y1-54)*.25} {50+kn} {54+(y1-54)*.45} {50+gap+hem} {y1}C{50+gap+hem*.7} {y1+1.6} {50+gap+hem*.3} {y1+1.6} {50+gap} {y1+.6}C{50+gap*.6} {y1-(y1-crotch)*.4} {49.6} {crotch+16} 49 {crotch+2}L49.6 25.4C55 25.4 62 25 {50+w0} 23.4Z"
def pants(c,fb='cotton',hip=22,kn=20.4,hem=17.6,y1=119,gap=2.2,col=None,k=1,fade=False,jean=False,crease=False,o=None,w0=18,crotch=55,wb=True,elastic=False,cuff=None,back=True,flare=0,ck=False):
    g=new(c,fb); co=col if col is not None else full(c)
    if back: g.p(f"M{50-w0+.4} 22C{50-w0*.4} 19.6 {50+w0*.4} 19.6 {50+w0-.4} 22L{50+w0-1} 29L{50-w0+1} 29Z",rgb(c)*.6,R=20,h=1,gain=.85)
    def one(mi,s):
        cx=50-s*11.5; f=None
        if fade: q=np.exp(-((X/K-cx)/5.4)**2)*(np.exp(-((Y/K-52)/19)**2)*.40+np.exp(-((Y/K-86)/13)**2)*.28); f=np.clip(q*(1+.16*nz(18,3,60)),0,.55)
        L=y1-crotch; fo=[(f"M69 {crotch+L*.36}C65 {crotch+L*.4} 60 {crotch+L*.41} 55 {crotch+L*.385}",2,-.5*k),(f"M69 {crotch+L*.46}C64 {crotch+L*.5} 59 {crotch+L*.49} 54 {crotch+L*.45}",1.8,.45*k),(f"M67 {y1-10}C63 {y1-7.6} 58 {y1-8} 55 {y1-10}",1.6,-.5*k),(f"M51 {crotch+1}C56 {crotch+3} 61 {crotch+7} 64 {crotch+12}",1.8,.6*k),(f"M51 {crotch-2}C56 {crotch-1.4} 60 {crotch+.6} 63.4 {crotch+3.6}",1.4,-.5*k)] if not crease else [(f"M{50+gap+hem*.52} 32C{50+hip*.55} 56 {50+gap+hem*.55} 84 {50+gap+hem*.5} {y1-1}",1.5,1.1)]
        g.p(leg(0,hip,kn,hem,y1,gap,w0,crotch),co,None,-1.5*s,R=9.5,h=8,mirror=not mi,fade=f,folds=fo,noise=k*(3.2*nz(46,11,61+mi)+1.1*nz(14,14,63+mi)),shadow=(1.8,-.6 if not mi else .6,.6,.42))
        m=not mi
        if o: g.sew(f"M{50+hip-1} 40C{50+hip-.6} 60 {50+(hip+hem+gap)/2} 84 {50+gap+hem-1} {y1-1.6}",o,.2,mirror=m)
        if not cuff: g.line(f"M{50+gap} {y1-3.2}C{50+gap+hem*.3} {y1-1.6} {50+gap+hem*.7} {y1-1.8} {50+gap+hem} {y1-3.4}",.28,.32,m)
        if o and not cuff: g.sew(f"M{50+gap} {y1-3.8}C{50+gap+hem*.3} {y1-2.2} {50+gap+hem*.7} {y1-2.4} {50+gap+hem} {y1-4}",o,.2,mirror=m)
        if cuff: g.p(f"M{50+gap-.6} {y1-1}C{50+gap+hem*.3} {y1+1} {50+gap+hem*.7} {y1+1} {50+gap+hem+.6} {y1-1.4}L{50+gap+hem-.4} {y1+cuff[0]}C{50+gap+hem*.7} {y1+cuff[0]+1.8} {50+gap+hem*.3} {y1+cuff[0]+1.8} {50+gap+.4} {y1+cuff[0]+.4}Z",cuff[1],cuff[2],mirror=m,R=4,h=3,eh=1.3,shadow=(1,0,-.4,.3))
        if jean: g.line("M55.6 28.6C56 35 61 39 69.6 39.4",.4,.55,m); g.sew("M56.6 28.8C57 34.2 61.6 38 69.4 38.4",o,.2,mirror=m); g.sew("M54.6 28.8C55 36 60.4 40.2 69.6 40.5",o,.2,mirror=m)
        elif not elastic: g.line(f"M{50+w0-6} 29L{50+hip-1} 41",.36,.5,m)
    g.both(one)
    if not elastic:
        g.line(f"M50.4 28L50.6 {crotch}",.36,.5)
        g.line("M54.8 28.6C55.2 38 54.6 44 50.8 48.4",.24,.25)
        if o: g.sew("M54.8 28.6C55.2 38 54.6 44 50.8 48.4",o,.2)
    if wb:
        g.p(f"M{50-w0+.2} 22C44 24.4 56 24.4 {50+w0-.2} 22L{50+w0+.8} 28.2C57 30.6 43 30.6 {50-w0-.8} 28.2Z",co,'rib' if elastic=='rib' else None,90 if elastic!='rib' else 0,R=2.6,h=1.4 if not elastic else 2.2,shadow=(1.2,.2,.9,.42),folds=[(f"M{50+t} 22.4L{50+t*1.02} 30",.8,.5*(-1)**i) for i,t in enumerate(np.linspace(-w0+2,w0-2,15))] if elastic is True else ())
        if o: g.sew(f"M{50-w0+.6} 23.2C44 25.4 56 25.4 {50+w0-.6} 23.2",o,.2); g.sew(f"M{50-w0-.2} 27.3C43 29.6 57 29.6 {50+w0+.2} 27.3",o,.2)
        if not elastic:
            for x in (50-w0*.72,50+w0*.72): g.p(f"M{x-1} 21.9L{x+1} 22.1L{x+1} 30.2L{x-1} 30Z",co,R=.9,h=.8,shadow=(.9,.4,.6,.45))
    return g
def done(g,w=18): grips(g,w); return g
def jean_btn(g): g.btn(50.6,26.3,1.2,"#B07A45",False); [g.disc(x,38.4,.4,"#B98A5A",R=.4,h=.5,spec=.4,shadow=None) for x in (32,68)]
@d
def jeans(): g=pants("#4C6588",'denim',fade=True,jean=True,o="#C98A3E"); jean_btn(g); return done(g)
@d
def flared(): g=pants("#5A7CA8",'denim',hip=20.6,kn=13.4,hem=24,gap=1.2,fade=True,jean=True,o="#D09A50"); jean_btn(g); return done(g)
@d
def chinos(): g=pants("#BFA27A",kn=19.6,hem=16.6); g.btn(50.6,26.3,1,"#6B5236"); return done(g)
@d
def wide(): g=pants("#A7603C",'wool',hip=23,kn=25,hem=26,gap=.6,crease=True,k=1.2); g.btn(50.6,26.3,1,"#5E3420"); return done(g)
@d
def slim(): g=pants("#6A4A63",'cotton',hip=20.4,kn=16.8,hem=12.6,gap=3.6,y1=117,crease=True,k=.8); g.btn(50.6,26.3,1,"#3C2838"); return done(g)
@d
def joggers(): g=pants("#8F929C",'cotton',hip=23,kn=22,hem=14.6,y1=111,gap=3.6,elastic='rib',cuff=(7,"#8F929C",'rib'),k=1.6); g.both(lambda m,s:g.line("M63 30.4L71.6 44",.4,.5,m)); g.cordd("M48 28C46.6 36 47 41 46 46","#EFEDE6",.8); g.cordd("M52 28C53.4 36 52.6 42 53.6 48","#EFEDE6",.8); return done(g)
@d
def cargo():
    g=pants("#7E8360",hip=23,kn=22.4,hem=18.6,o="#A3A883",k=1.3); [g.patch(57.6,64,13,17,5,mi=m,sew="#A3A883") for m in (True,False)]; g.btn(50.6,26.3,1.1,"#4B4E38"); return done(g)
@d
def checked():
    P=["#8E939C","#4E545F","#E6E3DB","#A2685A"]; m=[(11,0,4,1,.42),(11,5.4,.7,2,.5),(11,8.4,.6,3,.55)]; g=pants(P[0],'wool',col=plaid(P,m),kn=19.6,hem=16.4,crease=True); g.btn(50.6,26.3,1,"#3A3E46"); return done(g)
# ---------- shorts: a little larger, so that they are not lost beside the trousers
def short_(c,fb='cotton',y1=76,hem=22.6,hip=23,gap=1,**q): return pants(c,fb,hip=hip,kn=hip,hem=hem,y1=y1,gap=gap,crotch=54,**q)
@d
def cutoffs():
    c="#6E93BC"; g=short_(c,'denim',68,jean=True,o="#D8A65C",fade=True,cuff=None); r=np.random.default_rng(9); M_=np.zeros((H,W),np.float32)
    for x in np.arange(27,73.4,.62):
        if abs(x-50)<1.2: continue
        y=68.4+1.2*np.sin((abs(x-50)-1)/23*np.pi); M_=np.maximum(M_,mask(f"M{x} {y-1}C{x+r.uniform(-.5,.5)} {y+1} {x+r.uniform(-.7,.7)} {y+2} {x+r.uniform(-1,1)} {y+r.uniform(1.6,4.4)}",.32))
    g.part(None,"#DCE5EC",cotton(),R=.3,h=.4,m=M_,shadow=(.5,.2,.4,.3)); jean_btn(g); return done(g)
@d
def shorts(): c="#D592A6"; f=flowers(c,"#F7EFE6","#D9A441",9.4,2.5,8,leaf="#7C9A78"); return done(short_(c,'cotton',74,24,col=f,elastic=True,k=1.3))
@d
def sporty():
    g=short_("#A8433C",'nylon',74,24,elastic=True,k=1.6); g.both(lambda m,s:g.p("M69.6 29.6L73.8 54L75.4 73.2L71.6 74.4L70.4 54L66.6 30Z","#EFE9DE",'nylon',mirror=m,R=1.6,h=.4,shadow=None)); g.cordd("M48.6 28C47 34 47.6 38 46.6 42","#EFEDE6",.8); g.cordd("M51.4 28C53 34 52.4 39 53.4 44","#EFEDE6",.8); return done(g)
def _linen(): g=short_("#A9B79A",'linen',77,24.4,elastic=True,k=1.7); g.both(lambda m,s:g.line("M62 30L72 44",.36,.5,m)); g.cordd("M48.6 28C47 34 47.6 38 46.6 43","#EFEDE6",.8); g.cordd("M51.4 28C53 34 52.4 39 53.4 45","#EFEDE6",.8); return done(g)
D['linen']=_linen
@d
def cargoshorts(): g=short_("#A89A74",'cotton',82,22.6,o="#C9BD9A",k=1.3); [g.patch(58.4,56,13,16,5,mi=m,sew="#C9BD9A") for m in (True,False)]; g.btn(50.6,26.3,1.1,"#5C5238"); return done(g)
@d
def swim(): c="#4C86A4"; g=short_(c,'nylon',73,24,col=bands(c,[(56,60,"#EFE9DC"),(62,64,"#E0A24E")]),elastic=True,k=1.7); g.cordd("M48.6 28C47 34 47.6 38 46.6 43","#EFEDE6",.8); g.cordd("M51.4 28C53 34 52.4 39 53.4 45","#EFEDE6",.8); return done(g)
@d
def chinoshorts(): g=short_("#4E5F85",'cotton',80,21.6,crease=False); g.btn(50.6,26.3,1,"#2C3550"); g.p("M32 22.6C44 25 56 25 68 22.6L68.6 27.4C57 29.6 43 29.6 31.4 27.4Z","#8A5C38",'leather',90,R=2,h=1.2,shadow=(1,.2,.8,.45)); g.part("M47 23.6L54 23.6L54 29.6L47 29.6Z","#C9A45C",stroke=1,R=.6,h=.9,spec=.5,gloss=18,shadow=(.8,.3,.5,.5)); return done(g)
@d
def paperbag():
    c="#D9A084"; g=short_(c,'linen',74,25,k=1.7,elastic=True,wb=False); g.p("M31 18.6C36 21 40 18.4 45 20.6C50 18.4 55 21 60 18.8C64 20.8 67 18.6 69 19L68.6 29C57 31.4 43 31.4 31.4 29Z",R=3,h=2.4,folds=[(f"M{50+t} 19.6L{50+t*.94} 30",1.2,1*(-1)**i) for i,t in enumerate(np.linspace(-17,17,12))]); g.p("M31 26.4C44 28.8 56 28.8 69 26.4L69.2 31.6C57 34 43 34 30.8 31.6Z","#B8765A",None,90,R=2,h=1.4,shadow=(1.2,.2,.9,.45)); g.bow(50,30.6,.95,"#B8765A",'linen',14); return done(g)
# ---------- skirts
def skirt(c,fb='cotton',y1=112,w1=29,w0=17,n=8,amp=1.2,col=None,k=1,pleat=None,wb=True):
    g=new(c,fb); co=col if col is not None else full(c); g.p(f"M{50-w0+.4} 22C{50-w0*.4} 19.6 {50+w0*.4} 19.6 {50+w0-.4} 22L{50+w0-1} 29L{50-w0+1} 29Z",rgb(c)*.6,R=20,h=1,gain=.85)
    ns=k*4*nz(100,11,90)*np.clip((Y/K-30)/40,0,1)
    if pleat: t=(X/K-50)/(w0+(w1-w0)*np.clip((Y/K-26)/(y1-26),0,1)); u=((t+1)*pleat/2)%1; ns=ns*.3+9*(1-u)**1.0*np.clip(u*12,0,1)
    fo=() if pleat else [(f"M{50+w0*t} 30C{50+(w0*.7+w1*.3)*t} {30+(y1-30)*.35} {50+(w0*.3+w1*.7)*t} {30+(y1-30)*.7} {50+w1*t} {y1}",2.8,amp*(1 if i%2 else -1)) for i,t in enumerate(np.linspace(-.86,.86,n))]
    g.p(f"M{50-w0} 26C{50-w0-3} {26+(y1-26)*.3} {50-w1+2} {26+(y1-26)*.72} {50-w1} {y1}C{50-w1*.5} {y1+6} {50+w1*.5} {y1+6} {50+w1} {y1}C{50+w1-2} {26+(y1-26)*.72} {50+w0+3} {26+(y1-26)*.3} {50+w0} 26Z",co,R=18,h=7,noise=ns,folds=fo)
    g.line(f"M{50-w1} {y1-3}C{50-w1*.5} {y1+3} {50+w1*.5} {y1+3} {50+w1} {y1-3}",.28,.3)
    if wb: g.p(f"M{50-w0+.2} 22C44 24.4 56 24.4 {50+w0-.2} 22L{50+w0+.6} 28.2C57 30.6 43 30.6 {50-w0-.6} 28.2Z",co if not pleat else c,None,90,R=2.6,h=1.4,shadow=(1.2,.2,.9,.42))
    return g
@d
def midi(): g=skirt("#5F8064",'silk',113,30,n=9,amp=1.5); return done(g,17)
@d
def tiered():
    c="#D59CAA"; g=skirt(c,'linen',60,21,n=10,amp=1); 
    for y0,y1,w0,w1,n in ((54,86,20.6,26,15),(80,113,25.6,31,19)): g.p(f"M{50-w0} {y0}C{50-w0*.5} {y0+5} {50+w0*.5} {y0+5} {50+w0} {y0}C{50+w0+2} {y0+10} {50+w1} {y1-10} {50+w1} {y1}C{50+w1*.5} {y1+6} {50-w1*.5} {y1+6} {50-w1} {y1}C{50-w1} {y1-10} {50-w0-2} {y0+10} {50-w0} {y0}Z",R=12,h=5,noise=2*nz(60,9,91),folds=[(f"M{50+w0*t} {y0+4*(1-t*t)}C{50+w0*t} {y0+10} {50+w1*t} {y1-16} {50+w1*t} {y1-3}",1.9,1*(-1)**i) for i,t in enumerate(np.linspace(-.92,.92,n))],shadow=(1.6,.2,1,.4)); g.line(f"M{50-w0} {y0+.6}C{50-w0*.5} {y0+5.6} {50+w0*.5} {y0+5.6} {50+w0} {y0+.6}",.4,.4)
    return done(g,17)
@d
def mini(): c="#C08F3E"; g=skirt(c,'suede',74,24,n=4,amp=.6,k=.6); g.line("M53 29L53.6 78",.28,.35); g.sew("M54 30L54.6 77","#E6C583",.2); g.both(lambda m,s:g.line("M63 30L71 42",.36,.5,m)); [g.btn(50,y,1.2,"#6B4A22") for y in (26,35.4,45,54.6,64,73.4)]; return done(g,17)
@d
def tennis(): g=skirt("#ECEAE4",'cotton',70,28,n=0,pleat=17,col=bands("#ECEAE4",[(66.6,68.4,"#5A6E9A")])); return done(g,17)
