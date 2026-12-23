from kit import *
D={}
def d(f): D[f.__name__.strip('_')]=f; return f
def new(hue,fb='cotton',hang=True): g=Gar(); g.hue=hue; g.fb=fb; g.hang=hang; (g.hanger() if hang else g.hook()) if hang is not None else None; return g
# ---------- coats
@d
def wrap():
    g=new("#BD9B76",'wool'); g.dim(hw=27,hy=116,ww=21,mid=60); g.back("#7F6447",52); g.sleeve(87.5,13,k=1.2); g.both(lambda m,s:g.line("M11 81.6C15 84 20.4 84.6 24.4 83.4",mirror=m))
    fo=[("M66 68C67.6 82 69.6 98 70.8 114",2.6,.9),("M59.6 69C60.6 84 62 100 63 117",2.3,-.8),("M69 57C69.6 48 70.4 42 70 36",2,.5)]
    g.fronts(44,7,fo=fo,k=1.1); g.welt(y=78); g.lapels(61); g.belt(62); return g
@d
def overcoat():
    g=new("#7D8086",'wool'); g.dim(sw=25,hw=25.5,hy=117,ww=23.4,mid=64); g.back("#3E4147",60); h=herring("#7D8086"); g.sleeve(89,13,pat=lambda a:herring("#7D8086",a)); g.fronts(50,4,h,fo=[("M66 84C67 96 68 106 68.6 115",2.4,.6)]); g.welt(y=80)
    g.p("M58 47L68 45.6L68.3 48.6L58.3 50Z",h,R=1.4,h=.7,shadow=(1,.2,.7,.45)); g.lapels(62,h); [g.btn(52,y,1.5,"#3A3634") for y in (65,77,89)]; return g
@d
def coat():
    g=new("#A9483A",'wool',None); g.hook(12); g.hood(inn="#5E2620"); g.dim(sw=25,hw=26,hy=110,ww=24.4,mid=64); g.sleeve(88,13.4); g.fronts(36,4); g.hoodfront(); 
    for m in (0,1): g.patch(29.5,82,14,17,5,mi=bool(m),sew="#7E3228")
    for y in (47,60,73):
        g.cordd(f"M42 {y}C46 {y-1.6} 52 {y-1.6} 58 {y}","#4C2C22",1.1); g.part(f"M47 {y-.4}L55 {y-.4}","#C9A878",(.3*nz(1,8,20),1+.06*nz(1,9,21)),stroke=2.5,R=1.4,h=2.2,spec=.25,gloss=12,shadow=(1.2,.4,.9,.5)); 
        for x in (41,59): g.p(f"M{x-2} {y-2}L{x+2} {y-2}L{x+2} {y+2}L{x-2} {y+2}Z","#6A4230","leather",R=.8,h=.6,shadow=(.8,.3,.5,.45))
    return g
def quilt(g,col,ys,col2=None,**q):   # rows of down
    pass
def rows(y0,p,amp): u=((Y/K-y0+.10*np.abs(X/K-50)*.35)/p)%1; z=np.sqrt(np.clip(1-(2*u-1)**2,0,1)); return amp*9*(z+.045*nz(9,3,60)*z+.07*nz(6,12,61))
def rowsA(y0,p,amp,a): u,v=rot(a); q=((v/K-y0)/p)%1; z=np.sqrt(np.clip(1-(2*q-1)**2,0,1)); return amp*9*(z+.045*nz(9,3,62)*z+.07*nz(6,12,63))
@d
def puffer():
    c="#6F8CA6"; g=new(c,'nylon',None); g.hook(13); g.hood(); g.dim(sw=26,hw=25.6,hy=98,ww=25,mid=64)
    g.both(lambda m,s: g.p(g.sleeved(87,14,1.6),a=7*s,R=8,h=7,mirror=m,noise=rowsA(3,9.6,1.5,7*s))); g.cuff(86,13,4,fb='nylon')
    g.p(g.bodyd(46,34),mirror=True,R=16,h=5,noise=rows(29,10.4,1.7)); g.p(g.bodyd(47,34),R=16,h=5,noise=rows(29,10.4,1.7),shadow=(2,-1,.6,.4))
    g.p("M39 25C44 31 56 31 61 25L62 33C56 39.6 44 39.6 38 33Z",R=4,h=4.4,noise=rows(26,7,.8)); g.zip("M50 34L50 100.6","#D5DADC",None); g.both(lambda m,s:g.line("M30 80L38 74",.5,.5,m)); return g
@d
def parka():
    c="#78805A"; g=new(c,'cotton',None); g.hook(10); g.p("M31 28C25 14 34 5.4 50 5.2C66 5.4 75 14 69 28C62 36 38 36 31 28Z","#C8B08C",'fur',R=9,h=8,eh=.1,shadow=None,noise=3*nz(5,5,71)); g.p("M38 27C34 17 40 11 50 11C60 11 66 17 62 27C56 32 44 32 38 27Z","#4A4F36",R=8,h=-3,shadow=(2.2,0,0,.5),ao=.4)
    g.dim(sw=25.4,hw=25.6,hy=110,ww=24,mid=66); g.sleeve(88,13.6); g.fronts(37,5,fo=[("M62 71C64 82 65 95 66 108",2.4,.7)]); g.p("M30 27C36 33 43 38 50 40L50 34C44 31 40 27 37.6 22C34 22.6 31 24.6 30 27Z","#C8B08C",'fur',-35,R=4,h=4,eh=.1); g.p("M30 27C36 33 43 38 50 40L50 34C44 31 40 27 37.6 22C34 22.6 31 24.6 30 27Z","#C8B08C",'fur',35,R=4,h=4,eh=.1,mirror=True)
    g.line("M52.6 40L52.8 113",.3,.35); g.line("M26.6 69C40 72 60 72 73.4 69",.5,.55); g.cordd("M46 71C45 75 44.6 78 44.4 82","#C9C2A8",.7); g.cordd("M53 71C54 75 54.4 78 54 82","#C9C2A8",.7)
    for m in (0,1): g.patch(28.6,82,14,16,5.6,mi=bool(m),sew="#A9AE8C"); g.patch(31,48,11.6,12.6,4.6,mi=bool(m),sew="#A9AE8C")
    [g.btn(50,y,1.1,"#5B5140") for y in (47,58,82,94)]; return g
@d
def princess():
    c="#C98494"; g=new(c,'wool'); g.dim(nw=10,sw=23,ww=17.6,mid=56,hw=30,hy=112,nd=26); g.back(y=40); g.sleeve(84,11.6)
    fo=[(f"M{50+x} 60C{50+x*1.25} 76 {50+x*1.6} 94 {50+x*1.95} 111",2.6,1.2*(1 if i%2 else -1)) for i,x in enumerate((3,6.6,10,13.4))]
    g.fronts(27,5,fo=fo,k=.7); g.both(lambda m,s:(g.line("M40 30C38.6 42 37 50 37 58C36 76 32.6 96 30.4 113",.35,.4,m)))
    g.both(lambda m,s: g.p("M41 17C36.4 18 32.6 22 32 28C35.6 33.6 43.6 35.4 50 31.4C46 27.6 42.4 23 41 17Z","#B06C7C",None,-20*s,R=5,h=2,eh=1.2,mirror=m,shadow=(2,1,1.6,.45)))
    g.belt(58,18,"#B06C7C",tails=False,ht=4.6)
    for y in (38,47,68,79):
        for x in (46,55): g.btn(x,y,1.5,"#6E3A48")
    return g
@d
def cape():
    c="#7E6589"; g=new(c,'wool'); g.dim(); g.back("#4A3852",40)
    dr=8*nz(130,13,72)*np.clip((Y/K-30)/40,0,1); fo=[(f"M{50+x*.45} 30C{50+x*.75} 55 {50+x*.95} 80 {50+x} 104",3,s) for x,s in ((-31,1),(-22,-1.2),(-12,1.1),(13,-1.1),(23,1.2),(32,-.9))]
    L_="M39 20C30 22 23 27 19.6 37C14 56 9.6 80 8.6 102C22 110 38 112.6 53 112.6L53 30Z"; g.p(L_,R=20,h=9,noise=dr,folds=fo); g.p("M61 20C70 22 77 27 80.4 37C86 56 90.4 80 91.4 102C78 110 62 112.6 47 112.6L47 30L50 27Z",R=20,h=9,noise=dr,folds=fo,shadow=(2.6,-1.6,.6,.5))
    g.both(lambda m,s: g.p("M31 60L34.6 59.6L35.6 80L32 80.4Z",rgb(c)*.55,R=1.4,h=1.2,mirror=m,shadow=(1,.2,.4,.4)))
    g.both(lambda m,s: g.p("M41 15.6C37 18 34.6 22.6 34.4 27.6L43 35.6L50 27C46 24 42.6 20 41 15.6Z",None,None,-28*s,R=4,h=2.4,eh=1.3,mirror=m,shadow=(2.2,1,1.6,.48))); [g.btn(50,y,1.6,"#3D2C44") for y in (40,54,68)]; return g
@d
def peacoat():
    c="#46557A"; g=new(c,'wool'); g.dim(sw=26,hw=24.6,hy=99,ww=23.6,mid=62); g.back("#232B40",50); g.sleeve(88,13.4); g.fronts(42,9); g.line("M41.6 60L42 101",.25,.2); g.welt(x=30,y=78,w=9,h=8,sl=1); g.lapels(54,wide=1.35,peak=True)
    for y in (57,69,81):
        for x in (44.4,57.4): g.btn(x,y,1.7,"#1F2434")
    return g
# ---------- jackets
def denimy(g,o="#C98A3E"): return dict(sew=o)
@d
def jacket():
    c="#5B7698"; o="#C99347"; g=new(c,'denim'); g.dim(sw=26,hw=22.4,hy=84,ww=23,mid=60,nd=25); g.back("#33465F",44)
    fd=.30*np.exp(-((X/K-50)/22)**2)*(1+.3*nz(16,4,75)); fd=np.clip(fd,0,.5); g.sleeve(83,12.6,fade=fd*.8); g.cuff(82,12.6,6,None,'denim',h=2); g.fronts(26,3,fade=fd)
    g.both(lambda m,s:(g.line("M50 41C42 42 34 42 26.6 41",.4,.55,m),g.sew("M48 42C42 43 34 43 26.8 42",o,.22,mirror=m),g.line("M41 42C40.6 56 39.4 70 38 85",.35,.45,m),g.sew("M42 42C41.6 56 40.4 70 39 85",o,.22,mirror=m),g.sew("M33.4 57C33 66 32.6 76 32.6 85",o,.22,mirror=m)))
    for m in (0,1): g.patch(31,44.6,11.4,11,4.4,mi=bool(m),sew=o,pt=2.4); 
    g.hemrib(6.6,fb='denim'); g.sew("M29 84C42 87.6 58 87.6 71 84",o,.22); g.sew("M48 30L48 92",o,.22); g.collar(k=1.1,sew=o)
    [g.btn(50.4,y,1.05,"#B98A5A",False) for y in (37,46.6,57,67.4,78,88)]; [g.btn(x,50.4,.8,"#B98A5A",False) for x in (36.7,63.3)]; return g
@d
def bomber():
    c="#A58E6C"; g=new(c,'nylon'); g.dim(sw=26,hw=23,hy=86,ww=24.6,mid=62,nd=25); g.back("#5C4C36",40); g.sleeve(84,13.6,1.4,k=1.7); g.cuff(83,13.4,8,"#6E5C42"); g.fronts(27,2,k=1.7,fo=[("M60 82C62 76 62 70 60 64",2.6,.9),("M68 83C69 78 69 72 68 66",2.4,-.8)]); g.hemrib(8,"#6E5C42"); g.ribneck("#6E5C42",w=3.8); g.zip("M50 28.6L50 95","#D9C79A","#6E5C42"); g.both(lambda m,s:g.p("M31 76L38 62L40.4 63.2L33.4 77.2Z",mirror=m,R=1.2,h=.6,shadow=(1,.3,.8,.5))); return g
@d
def blazer():
    c="#8C8573"; g=new(c,'wool'); g.dim(sw=25.4,hw=24,hy=97,ww=21.4,mid=60); g.p("M38 20L62 20L60 62L40 62Z","#D9D4C8",'silk',R=20,h=1,gain=.8,shadow=None); g.sleeve(87,12); [g.both(lambda m,s,y=y:g.btn(22.4 if not m else 77.6,y,.75,"#4A4336",False)) for y in (80,83.4)]
    g.fronts(48,3,fo=[("M61 63C64 58 67 55 70.6 53",1.8,.6),("M61 66C65 66 69 65 72 63",1.6,-.5)]); g.both(lambda m,s:g.line("M37.4 48C37.6 60 36.6 74 35.6 84",.28,.3,m)); g.both(lambda m,s:g.p("M29.6 78L42 76.6L42.4 81.4L30 82.6Z",mirror=m,R=1.4,h=.7,shadow=(1,.3,.9,.5))); g.p("M58.6 45L67 43.8L67.3 46.4L58.9 47.8Z",R=1.2,h=.6,shadow=(1,.2,.7,.45)); g.lapels(64,wide=.92); [g.btn(52,y,1.35,"#4A4336") for y in (66,77)]; return g
@d
def fleece():
    c="#C3B49A"; g=new(c,'fleece'); g.dim(sw=26,hw=24.4,hy=91,ww=24.4,mid=62,nd=22); g.back(y=36); g.sleeve(85,13.6,1); g.cuff(84,13.2,4,"#5F6B60",'cotton',h=2.4); g.fronts(24,2,k=.7); g.p("M27 88.6C41 93 59 93 73 88.6L72.6 93.4C60 97.6 40 97.6 27.4 93.4Z","#5F6B60",'cotton',R=2,h=1.4)
    g.p("M57 43L69 43L69 56L57 56Z","#5F6B60",'nylon',R=1.6,h=.8); g.zip("M57.8 45.4L68.2 45.4"); g.p("M38.4 15.4C44 19 56 19 61.6 15.4L63 27C57 32.6 43 32.6 37 27Z",R=4,h=4); g.zip("M50 18L50 95","#6C766C","#5F6B60"); return g
@d
def chore():
    c="#B5864A"; g=new(c,'cotton'); g.dim(sw=26,hw=24.4,hy=96,ww=24.4,mid=62); g.back(y=40); g.sleeve(86,13.4); g.fronts(26,3); g.sew("M48.4 32L48.6 99","#E2C08C",.2)
    g.patch(28.6,70,16,20,sew="#E2C08C"); g.patch(28.6,70,16,20,sew="#E2C08C",mi=True); g.patch(57.4,43,12,14,sew="#E2C08C"); g.collar(k=1.15,sew="#E2C08C"); [g.btn(50.6,y,1.3,"#5A3E22") for y in (38,52,66,80,92)]; return g
@d
def _tweed():
    pal=["#C98C9C","#4E5A78","#E9D9A8"]; c=tweed("#E8E0D2",pal); g=new("#E8E0D2",'wool'); g.dim(sw=24.4,hw=21.6,hy=83,ww=21.4,mid=58,nd=25); g.back("#B7A79A",40); g.sleeve(80,12.4,pat=lambda a:tweed("#E8E0D2",pal,a)); 
    fr=lambda p,m=False: g.part(p,"#3B4560",(.9*np.sin((X+Y)*2*np.pi/(1.1*K))+.4*nz(1,1,76),1+.08*nz(1.4,1.4,77)),stroke=2,R=1,h=1.4,mirror=m,shadow=(1,.3,.7,.45))
    g.fronts(28,1,c); g.both(lambda m,s:(fr("M48.8 30L49 86",m),fr("M39 20.4C41 25 45 28.6 49 30",m),fr("M49 85.8C42 86 34 85 28.4 83",m),fr("M11.6 79.4C15 81.6 19.6 82.6 23.4 81.6",m)))
    for m in (False,True): g.patch(31,64,12,12,col=c,mi=m); fr("M31 64.6L43 64.6",m); g.patch(32,42,10,9,col=c,mi=m); fr("M32 42.6L42 42.6",m)
    [g.btn(46.4,y,1.3,"#C9A45C",False) for y in (36,46,57,68,79)]; return g
@d
def biker():
    c="#8A5636"; g=new(c,'leather'); g.dim(sw=25,hw=21.4,hy=82,ww=21.6,mid=58); g.back("#3C2618",46); g.sleeve(83,12,k=1.8); g.both(lambda m,s:g.line("M13 76C17 78 21 78.6 24 78",.4,.5,m)); g.fronts(40,8,k=1.6,fo=[("M60 60C64 57 68 56 71 55",1.8,.8),("M60 66C64 65 68 64 71 62",1.6,-.7)])
    g.both(lambda m,s:g.line("M27.6 40C34 42 40 42 45 40",.35,.4,m)); g.p("M28 77C42 81 58 81 72 77L72 83.6C58 87.6 42 87.6 28 83.6Z",a=90,R=2,h=1.2); g.zip("M57.4 41C53 55 47 68 43.6 85"); g.zip("M30.4 60L38 56"); g.zip("M69.6 60L62.6 56"); g.lapels(56,wide=1.2,peak=False); [g.btn(x,y,.8,"#C9CDD0",False) for x,y in ((33.6,32.6),(66.4,32.6))]; g.part("M60 78.6L66 78.6L66 84.6L60 84.6Z",STEEL,stroke=1,R=.6,h=.9,shadow=(1,.4,.7,.5),**M); return g
@d
def varsity():
    c="#3F5276"; cr="#E6DDC8"; g=new(c,'wool'); g.dim(sw=26,hw=23,hy=87,ww=24.4,mid=62,nd=25); g.back("#222C42",40); g.sleeve(84,13.4,1,cr,'leather',k=1.3); st=lambda y0:bands(c,[(y0+2,y0+3.4,cr),(y0+5,y0+6.4,cr)]); 
    o=[None]; g.cuff(83,13.2,8,bands(c,[(86,87.2,cr),(88.6,89.8,cr)])); g.fronts(27,2); g.hemrib(8,bands(c,[(89,90.3,cr),(92.4,93.7,cr)])); g.ribneck(c,w=3.8)
    g.both(lambda m,s:g.p("M31 77L36.6 63L39.4 64L34 78.2Z",cr,'leather',mirror=m,R=1.2,h=.6,shadow=(1,.3,.8,.5))); g.p("M58 40L61.4 40L63.6 47L65.8 40L69 40L65.2 51.6L62 51.6Z",cr,'fleece',R=1.2,h=1.4,shadow=(1,.4,.7,.45)); [g.btn(50,y,1.2,"#E6DDC8",False) for y in (34,45,56,67,78,91)]; return g
# ---------- raincoats
def rainhood(c,hy=108,fb='nylon',inn=None,k=1.5,hw=26,**q):
    g=new(c,fb,None); g.hook(12); g.hood(inn=inn); g.dim(sw=25.6,hw=hw,hy=hy,ww=24.4,mid=64); g.sleeve(88,13.6,.6,k=1.4,**q); return g
@d
def raincoat():
    g=rainhood("#E3B43A",inn="#8F6E1E"); g.fronts(36,5,k=1.5); g.hoodfront(); g.line("M52 40L52.4 111",.3,.3); [g.patch(29,80,14.6,15,5.4,mi=m) for m in (False,True)]; [g.btn(48.4,y,1.4,"#F3EBD6",False) for y in (46,60,74,88)]; g.both(lambda m,s:g.line("M10.6 83C15 85.6 19.6 86 24 85",.4,.4,m)); return g
@d
def pinkrain():
    g=rainhood("#D98DA4",inn="#8A4C60",hw=28); g.fronts(36,5,k=1.5,fo=[("M63 66C65 80 67.6 96 69.6 107",2.8,1),("M56 68C57 82 58.6 98 60 109",2.4,-.9)]); g.hoodfront(); g.welt(y=80,h=4); g.belt(62,23,tails=True,ht=5.4); [g.btn(48.4,y,1.3,"#F7E9EC",False) for y in (45,54,76,88,100)]; return g
@d
def trench():
    c="#C2AC86"; g=new(c,'cotton'); g.dim(sw=25.6,hw=27.6,hy=114,ww=21.4,mid=60); g.back("#7D6B4C",50); g.sleeve(88,13.4); g.fronts(42,10,fo=[("M66 68C68 82 70 98 71.4 112",2.6,1),("M58 69C59 84 60.4 100 61.4 116",2.2,-.8)])
    g.p("M59 27C66 28 71 28.6 74 27.4C74.4 36 73.4 42 72 46C66 47.6 60 45 56.6 41Z",R=5,h=1.2,shadow=(1.4,.3,1.2,.45)); g.both(lambda m,s:g.p("M12.6 76L25.8 78L25.4 81.4L12 79.4Z",a=80,mirror=m,R=1.4,h=.9,shadow=(1,.3,.7,.45)))
    g.welt(x=30,y=82,w=9,h=7,sl=2); g.lapels(54,wide=1.25); g.both(lambda m,s:g.p("M27 24.6L38 21.6L38.6 24.6L27.4 27.8Z",mirror=m,R=1.2,h=.8,shadow=(1,.3,.7,.45))); g.belt(62,buckle="#7A5A34",tails=True)
    for y in (52,72,84):
        for x in (43.6,57.6): g.btn(x,y,1.4,"#6B5030")
    return g
@d
def dropcoat():
    c="#8DB2C6"; r=full(c); g0=np.random.default_rng(5); sh=[]
    for j,y in enumerate(np.arange(8,124,9)):
        for x in np.arange(4+(j%2)*5.5,100,11): sh.append((f"M{x} {y-2.6}C{x+1.2} {y-.6} {x+1.7} {y+.4} {x+1.7} {y+1.2}C{x+1.7} {y+2.4} {x+.8} {y+3} {x} {y+3}C{x-.8} {y+3} {x-1.7} {y+2.4} {x-1.7} {y+1.2}C{x-1.7} {y+.4} {x-1.2} {y-.6} {x} {y-2.6}Z","#F2F7F8"))
    m=np.zeros((H,W),np.float32)
    im=Image.new('L',(W*2,H*2)); dr=ImageDraw.Draw(im)
    for dd,_ in sh:
        for s_ in pts(dd): dr.polygon([(a*2*K,b*2*K) for a,b in s_],fill=255)
    m=np.asarray(im.resize((W,H),Image.BOX),np.float32)/255; pr=mix(r,m,"#F2F7F8"); g=rainhood(c,inn="#4F7389",hw=28,col=pr); g.fronts(36,5,pr,k=1.4); g.hoodfront(); g.zip("M50 39L50 111","#F2F7F8",None); g.welt(y=82,h=4,col=pr); return g
@d
def poncho():
    c="#B94B3E"; g=new(c,'nylon',None); g.hook(12); g.hood(inn="#5F2119"); dr=9*nz(120,14,78)*np.clip((Y/K-34)/40,0,1); fo=[(f"M{50+x*.4} 34C{50+x*.7} 58 {50+x*.9} 80 {50+x} 100",3,s) for x,s in ((-36,1.2),(-25,-1.3),(-13,1.2),(12,-1.2),(24,1.3),(36,-1))]
    g.p("M36 24C26 27 18 34 14 46C9 64 6 82 5 96C24 110 76 110 95 96C94 82 91 64 86 46C82 34 74 27 64 24C58 33 42 33 36 24Z",R=24,h=11,noise=dr,folds=fo); g.hoodfront(); g.zip("M50 38L50 60","#E9D9D4",None); g.line("M6 91C26 104 74 104 94 91",.3,.35); g.patch(38,70,24,15,5); [g.btn(x,75,1,"#E9D9D4",False) for x in (42,58)]; return g
@d
def anorak():
    c="#4E74A0"; c2="#2F4A6C"; g=rainhood(c,94,inn=c2,hw=25); g.cuff(86,13,4,c2,'nylon',h=2.4); g.body(k=1.6); g.p("M25.6 27L36 23C42 33 58 33 64 23L74.4 27L74 48C58 51 42 51 26 48Z",c2,R=10,h=3,shadow=(1,0,.8,.4),noise=2*nz(20,20,79)); g.hoodfront(c2); g.zip("M50 37L50 62"); g.p("M33 66L67 66L70 86L30 86Z",R=3,h=1.2,shadow=(1.4,.3,1,.45)); g.line("M34 69L31.6 85",.35,.45); g.line("M66 69L68.4 85",.35,.45); g.cordd("M46 38C45 44 45 48 45.6 52","#E9EDEF",.7); g.cordd("M54 38C55 44 55 48 54.4 52","#E9EDEF",.7); g.hemline(); return g
@d
def storm():
    c="#D27C3E"; g=rainhood(c,108,inn="#7A401A"); g.fronts(36,6,k=1.4); g.hoodfront(); g.p("M46 40L55 40L55.4 110L46 110Z",R=2,h=.8,shadow=(1.4,.4,.8,.42)); [g.patch(28.6,76,14,17,6,mi=m) for m in (False,True)]; [g.btn(50.4,y,1.05,"#CDD1D3",False) for y in (46,58,70,82,94,104)]; g.part("M27 65.6C40 68.6 60 68.6 73 65.6","#E9E4D6",cotton(90),stroke=1.6,R=.8,h=.4,shadow=None); return g
@d
def mac():
    c="#6E7F95"; g=new(c,'cotton'); g.dim(sw=25,hw=26,hy=113,ww=23.4,mid=64); g.back("#3B4757",40); g.sleeve(88,13.2); g.fronts(28,5,fo=[("M64 76C65.4 88 67 100 68 111",2.4,.8)]); g.line("M51.4 34L52 116",.28,.3); g.welt(y=80,h=4.4); g.collar(k=1.2); g.btn(48.6,36,1.2,"#2E3846"); return g
# ---------- sweaters
def knit(c,neck='crew',fb='stitch',col=None,k=1,hy=95,rim=None,pat=None,sw=25,v=None,hang=False):
    g=new(c,fb,hang); rim=rim or c; g.dim(sw=sw,hw=23.6,hy=hy,ww=23.4,mid=62,nd=25); g.back(y=38,fb='rib'); g.sleeve(86,12.6,.6,None,pat=pat or (lambda a:full(c)),k=1.1); g.cuff(85,12.2,8.6,rim); g.body(col if col is not None else full(c),v=v,k=1.1); g.hemrib(8,rim)
    if neck=='crew': g.ribneck(rim,w=3.6)
    return g
@d
def cable():
    from core import cable as cb
    c="#EFEBE2"; g=new(c,'stitch',None); g.p("M37 13C42 9.6 58 9.6 63 13L62 24L38 24Z","#A8A398",rib(0,2,.6),R=12,h=2,gain=.8,shadow=None); g.hook(); g.dim(sw=24.6,hw=23,hy=97,ww=23,mid=62,nd=24)
    for mi,s in ((False,1),(True,-1)): g.part(g.sleeved(89,12.4,.4),c,cb(7*s,-24.5 if s>0 else 24.5),R=8,h=8,eh=2,mirror=mi,noise=3*turn(nz(40,14,50+mi),7*s))
    g.cuff(88,12.2,9.4); g.part(g.bodyd(),c,cb(0),R=16,h=8,eh=2,noise=5*nz(60,20,52)+2*nz(26,26,53)); g.hemrib(8.6)
    g.part("M37 12.6C43 16.2 57 16.2 63 12.6C64.6 16 65 20 64.6 23.4C57 29 43 29 35.4 23.4C35 20 35.4 16 37 12.6Z",c,rib(0,1.9),R=6.5,h=6,eh=2.2,shadow=(2.2,.5,1.8,.5)); return g
def fair(c,rows_):      # small knitted figures in rows
    r=full(c); q=1.5; ix=np.floor(X/K/q).astype(int); 
    for y0,kind,k in rows_:
        jy=np.floor((Y/K-y0)/1.45).astype(int); P={"dia":["..#..",".###.","#####",".###.","..#.."],"zig":["#...#",".#.#.","..#.."],"dot":["#.#.#"],"line":["#####"]}[kind]; n=len(P); w=len(P[0])
        A=np.array([[ch=='#' for ch in row] for row in P]); on=(jy>=0)&(jy<n); m=np.where(on,A[np.clip(jy,0,n-1),(ix%(w+1)).clip(0,w-1)]&((ix%(w+1))<w),False); r=mix(r,gf(m.astype(np.float32),.5),k)
    return r
@d
def sweater():
    c="#C79A4E"; t="#2F5E60"; w="#F1E8D4"; L=[(33,"line",w),(36,"dia",t),(44.6,"dot",w),(47.6,"zig",w),(53.6,"line",t),(80,"zig",t),(86,"dot",w)]; return knit(c,col=fair(c,L),pat=lambda a:fair(c,[(36,"dia",t),(44.6,"dot",w),(47.6,"zig",w),(53.6,"line",t)]))
@d
def heart():
    c="#E9DCCB"; return knit(c,col=stamp(c,[("M50 72C40 64 34.6 58 35 51C35.4 45 42.6 42.6 50 50C57.4 42.6 64.6 45 65 51C65.4 58 60 64 50 72Z","#B0413E")]))
@d
def bowknit(): g=knit("#B3A2CC"); g.bow(50,34,1.25,None,'rib',15); return g
@d
def cardigan():
    c="#A05A72"; g=new(c,'stitch'); g.dim(sw=25,hw=23.6,hy=94,ww=23.4,mid=62); g.back("#5A2E3E",52,'rib'); g.sleeve(86,12.6,.6); g.cuff(85,12.2,8.6); g.fronts(54,3); g.hemrib(8)
    g.p("M39.4 18.6C39 32 43 46 47.6 55L48 105L52 105L51.4 54C47 44 43.4 32 43.4 17.4Z",None,'rib',R=2,h=1.4,shadow=(1,.3,.6,.4)); g.p("M60.6 18.6C61 32 57 46 52.4 54L52.4 105L47.6 105L47.4 54C52.6 45 56.6 32 56.6 17.4Z",None,'rib',R=2,h=1.4,shadow=(1.4,-.4,.6,.5)); [g.btn(50,y,1.35,"#EADDCB") for y in (57,67,77,87,98)]; [g.patch(30,72,11.6,13,mi=m) for m in (False,True)]; return g
@d
def hoodie():
    c="#9A93B8"; g=new(c,'cotton',None); g.hook(12); g.hood(); g.dim(sw=25.6,hw=24,hy=92,ww=24.4,mid=62); g.sleeve(85,13.4,1,k=1.4); g.cuff(84,12.8,8); 
    import math; st="M"+"L".join(f"{50+r*math.sin(i*math.pi/5):.2f} {52-r*math.cos(i*math.pi/5):.2f}" for i in range(10) for r in [6.4 if i%2==0 else 2.8])+"Z"; g.body(stamp(c,[(st,"#F0E3B4")]),k=1.4); g.hemrib(8); g.p("M35 67L65 67L71 84L71 90L29 90L29 84Z",R=3,h=1.4,shadow=(1.4,.3,1,.45)); g.line("M36 69L30.4 84",.35,.4); g.line("M64 69L69.6 84",.35,.4); g.hoodfront(); g.cordd("M45.6 34C44.6 42 44.8 47 45.4 52","#F0EDE4"); g.cordd("M54.4 34C55.4 42 55.2 48 54.6 54","#F0EDE4"); return g
@d
def gymhoodie():
    c="#4A6796"; n="#2C3F60"; g=new(c,'cotton',None); g.hook(12); g.hood(n,inn="#1C2A42"); g.dim(sw=25.6,hw=24,hy=92,ww=24.4,mid=62); g.sleeve(85,13.4,1,k=1.4,col=c); g.cuff(84,12.8,8,n); g.fronts(37,2,k=1.4); g.hemrib(8,n); g.zip("M50 38L50 102","#D5DADC",n); [g.p("M46 68L35 68L29.6 82L29.6 90L46 90Z",mirror=m,R=3,h=1.2,shadow=(1.4,.3,1,.45)) for m in (False,True)]; g.hoodfront(n); g.cordd("M44.6 34C43.4 42 43.4 48 44 54","#F0EDE4"); g.cordd("M55.4 34C56.6 42 56.6 48 56 55","#F0EDE4"); return g
@d
def shawl():
    from core import cable as cb
    c="#7C604A"; g=new(c,'rib'); g.dim(sw=25.4,hw=24,hy=96,ww=23.8,mid=62); g.back("#3E2E22",52,'rib'); g.sleeve(86,13,.6); g.cuff(85,12.6,8.6); g.fronts(50,3); g.hemrib(8)
    g.both(lambda m,s:g.p("M41 14.6C34.6 18 31.4 26 32 34C35 45 41 54 47.6 60C49.6 55 50.4 51 50 46C45.6 38 43 26 43.6 15.6Z",None,'rib',18*s,R=5,h=4.4,eh=1.6,mirror=m,shadow=(2.4,1 if s>0 else -.4,1.6,.5))); [g.btn(51,y,1.6,"#2E2018") for y in (64,76,88)]; [g.patch(30,74,12,13,mi=m) for m in (False,True)]; return g
@d
def quarterzip():
    c="#7F93AE"; g=knit(c,neck=None); g.p("M37.4 14.6C43 18 57 18 62.6 14.6C64.2 18 64.6 21.6 64.2 24.6C57 30.6 43 30.6 35.8 24.6C35.4 21.6 35.8 18 37.4 14.6Z",None,'rib',R=5,h=4.6,eh=1.6); g.zip("M50 17.4L50 48",STEEL,"#5E718C"); g.part("M50 47L50 51",STEEL,stroke=1.6,R=.8,h=1,shadow=(.8,.3,.6,.5),**M); return g
@d
def block():
    a,b,c="#C7624F","#EDE4D2","#76506E"; L=[(0,47,a),(47,70,b),(70,200,c)]; g=knit(c,col=bands(c,L),pat=lambda q:bands(c,[(0,50,a),(50,72,b),(72,200,c)],0)); g.ribneck(a,w=3.6); return g
# ---------- long sleeves
def light(c,fb='cotton',neck='crew',pat=None,col=None,wy=86,cw=11,k=1.25,hy=93,v=None,full=0,rim=None,**q):
    g=new(c,fb); g.dim(sw=24,hw=22.4,hy=hy,ww=21.8,mid=60,nd=25); g.back(y=38); g.sleeve(wy,cw,full,pat=pat or (lambda a:full_(c)),k=k); g.body(col if col is not None else full_(c),v=v,k=k,**q)
    if neck=='crew': g.ribneck(rim or c,'cotton',w=2.2)
    return g
full_=full
@d
def longtee():
    c="#F2EFE8"; n="#33466E"; f=lambda a=0,o=0:mix(stripes(c,n,4.4,1.7,a,1),np.clip(1-(Y/K-31)*1.2,0,1)*np.clip((Y/K)/1,0,1),c); g=light(c,pat=lambda a:stripes(c,n,4.4,1.7,a,1),col=f()); g.hemline(); g.both(lambda m,s:g.line("M11.6 83.4C15 85.6 19 86.2 22 85.4",.26,.3,m)); return g
@d
def rollneck():
    c="#8C5B7E"; g=light(c,'cord',None); g.p("M39 13C44 16 56 16 61 13C62.4 16.6 62.8 20.6 62.6 24C56 29 44 29 37.4 24C37.2 20.6 37.6 16.6 39 13Z",None,'cord',R=5,h=5,eh=1.4); return g
def shirt(c,fb='cotton',pat=None,col=None,short=False,cold=None,hy=96,pocket=True,sew=None,k=1.25,btn="#F4F1E8",sw=25,ww=23):
    g=new(c,fb); g.dim(sw=sw,hw=ww+.8,hy=hy,ww=ww,mid=62); g.back(y=38)
    if short: g.short(22,16.4,pat=pat or (lambda a:full(c)))
    else: g.sleeve(84,12.6,.6,pat=pat or (lambda a:full(c)),k=k); g.cuff(83,12,7,cold if cold is not None else c,fb,h=2)
    co=col if col is not None else full(c); g.fronts(26,3,co,k=k); g.line("M53 32L53.4 99.6",.26,.3); g.collar(cold if cold is not None else co,k=1.02,sew=sew)
    if pocket: g.patch(57.4,42,11,12.4,col=co,sew=sew,pt=2,depth=.5)
    [g.btn(50.4,y,.95,btn) for y in (34,45,56,67,78,89)]; g.hemline(1.6,.25); return g
@d
def oxford(): return shirt("#B4CBE2",sew="#D9E6F2")
@d
def flannel():
    P=["#A8443A","#33302F","#E7DCC8"]; m=[(12,0,5,1,.55),(12,8,.8,2,.7)]; return shirt(P[0],'suede',pat=lambda a:plaid(P,m,a),col=plaid(P,m),cold=plaid(P,m,45),btn="#2F2A28")
@d
def blouse():
    c="#E6C0A8"; g=light(c,'silk',None,wy=84,cw=11.4,k=2,full=2.4,v=None); g.cuff(83,10.6,7,None,'silk',h=2); g.line("M50 29L50 96",.26,.3); g.p("M38.6 17.6C43 21.6 57 21.6 61.4 17.6L62.6 24C57 30 43 30 37.4 24Z",R=3,h=2.8); g.bow(50,31,1.35,None,'silk',20); [g.btn(50,y,.8,"#F6E6DA") for y in (62,72,82)]; return g
@d
def wraptop():
    c="#B0593F"; g=new(c,'silk'); g.dim(sw=24,hw=20.4,hy=90,ww=18.6,mid=62); g.back(y=52); g.sleeve(84,11.4,.8,k=1.6); L_=g.bodyd(v=52); g.p("M39 20C34 22 29 23.6 26 26.5C26 40 30 50 31 62C31 72 30 82 29.6 90C40 94 60 94 70.4 90C70 82 69 72 69 62L66 56C56 50 46 38 41.6 19Z",R=16,h=6,noise=g.drape(1.4)); fo=[(f"M{66-i*5} {30+i*5}C{58-i*4} {42+i*4} {44-i*2} {54+i*2} {33} {60+i*1.6}",1.7,.8*(-1)**i) for i in range(5)]
    g.p("M61 20C66 22 71 23.6 74 26.5C74 40 70 50 69 62C69 66 50 70 31 66L31 58C42 52 54 40 58.4 19Z",R=12,h=5,noise=g.drape(1),folds=fo,shadow=(2.2,-.8,1.4,.5)); g.p("M31 58.6C44 61.6 57 61.6 69 58.6L69.4 64.6C57 68 44 68 30.6 64.6Z",a=90,R=2.4,h=1.6,folds=[("M34 61C44 63.4 56 63.4 66 61.4",1,.5)]); g.bow(33,64,.8,None,'silk',22); return g
@d
def dotblouse():
    c="#3D4A6C"; f=spots(c,"#F1ECE0",5.4,.85); g=light(c,'silk',None,col=f,pat=lambda a:f,k=1.7,full=1.6,wy=84); g.cuff(83,10.8,6,f,'silk',h=2); g.both(lambda m,s:g.p("M41 17C37 18 33.6 22 33.4 27.4C37 32.6 44 34.4 50 30.6C46 27 42.4 22.6 41 17Z","#F1ECE0",'cotton',-20*s,R=4,h=1.6,eh=1.2,mirror=m,shadow=(1.8,.8,1.4,.45))); g.line("M50 33L50 96",.26,.3); [g.btn(50,y,.85,"#F1ECE0") for y in (38,49,60,71,82)]; return g
@d
def henley(): c="#B79A78"; g=light(c,'cord','crew',rim="#8E7455"); g.p("M47.4 28.6L52.6 28.6L52.8 48L47.2 48Z","#A88B69",R=1.6,h=.7,shadow=(1,.3,.7,.42)); [g.btn(50,y,.9,"#5B4630") for y in (33,38.6,44.2)]; g.cuff(84,11,6,"#8E7455",h=2.4); return g
@d
def rugby():
    c="#3C6B53"; w="#F0ECE0"; f=lambda a=0:stripes(c,w,17,8.5,a,2); g=light(c,'cotton',None,pat=f,col=f()); g.cuff(84,11,6,w,h=2.4); g.p("M46.4 27L53.6 27L53.4 47L46.6 47Z",w,R=1.6,h=.7); g.collar(w,k=1,dark=rgb(w)*.6); [g.btn(50,y,.8,"#D9D2C0") for y in (37,43)]; return g
# ---------- warm-day tops
def teeb(c,fb='cotton',col=None,pat=None,neck='crew',hy=93,L=19,cw=16.6,rim=None,k=1.3,ww=22.4,sw=25):
    g=new(c,fb); g.dim(sw=sw,hw=ww+.6,hy=hy,ww=ww,mid=62,nd=25.4); g.back(y=38); g.short(L,cw,pat=pat or (lambda a:full(c))); g.body(col if col is not None else full(c),k=k)
    if neck=='crew': g.ribneck(rim or c,'cotton',w=2.4)
    g.hemline(); return g
@d
def pocket(): c="#8FA3AD"; g=teeb(c); g.patch(57,43,11,12.4,sew="#B9C7CE",pt=2,depth=.5); return g
@d
def tee():
    c="#F1EADB"; g0=np.random.default_rng(3); r=full(c); im={k:Image.new('L',(W*2,H*2)) for k in "abc"}; j=0
    for y in np.arange(6,124,12):
        for x in np.arange(3+(j%2)*7,100,14):
            t=g0.uniform(-.6,.6); f=lambda pp:[((x+a*np.cos(t)-b*np.sin(t))*2*K,(y+a*np.sin(t)+b*np.cos(t))*2*K) for a,b in pp]; q=np.linspace(0,2*np.pi,30); ImageDraw.Draw(im["a"]).polygon(f([(3.1*np.cos(u)*(1+.12*abs(np.cos(u))**9),2.2*np.sin(u)) for u in q]),fill=255); ImageDraw.Draw(im["b"]).polygon(f([(-3+2.2*np.cos(u)-.8,-2+1*np.sin(u)) for u in q]),fill=255); ImageDraw.Draw(im["c"]).polygon(f([(.7+1.5*np.cos(u),-.7+.6*np.sin(u)) for u in q]),fill=255)
        j+=1
    M_={k:np.asarray(v.resize((W,H),Image.BOX),np.float32)/255 for k,v in im.items()}; r=mix(mix(mix(r,M_["b"],"#6E8F5A"),M_["a"],"#EBC148"),M_["c"]*.6,"#F8E08C"); return teeb(c,col=r,pat=lambda a:r)
@d
def leaf():
    c="#54789A"; g0=np.random.default_rng(4); a=Image.new('L',(W*2,H*2)); b=a.copy(); da,db=ImageDraw.Draw(a),ImageDraw.Draw(b); j=0
    for y in np.arange(4,124,14):
        for x in np.arange(2+(j%2)*8,104,16):
            t=g0.uniform(0,6.28); q=np.linspace(0,1,14); im_=(da if j%2 else db)
            def blade(px,py,u,L_,w): im_.polygon([(p*2*K,r*2*K) for p,r in [(px+np.cos(u)*L_*s-np.sin(u)*w*np.sin(np.pi*s**.7),py+np.sin(u)*L_*s+np.cos(u)*w*np.sin(np.pi*s**.7)) for s in q]+[(px+np.cos(u)*L_*s+np.sin(u)*w*np.sin(np.pi*s**.7),py+np.sin(u)*L_*s-np.cos(u)*w*np.sin(np.pi*s**.7)) for s in q[::-1]]],fill=255)
            for k in range(7):
                a_=t+k*.05; px,py=x+np.cos(a_)*(k*1.75-5),y+np.sin(a_)*(k*1.75-5)
                for sd in (-1,1): blade(px,py,a_+sd*.85,6.2-abs(k-2)*.75,.62)
            blade(x-np.cos(t)*7,y-np.sin(t)*7,t+.1,15,.35)
        j+=1
    f=lambda i:np.asarray(i.resize((W,H),Image.BOX),np.float32)/255; r=mix(mix(full(c),f(a)*.9,"#C5D6D2"),f(b)*.85,"#2F5470"); return shirt(c,'linen',pat=lambda a:r,col=r,short=True,pocket=False,btn="#E9E2D0",cold=r)
@d
def jersey():
    c="#3B4F7E"; w="#F0EDE4"; g=teeb(c,'mesh',rim=w); g.both(lambda m,s:g.p("M74.4 27C78 29 81 33 83.4 38.6L81.4 39.6C79 34.6 76.4 31 73.6 29Z",w,mirror=m,R=1,h=.3,shadow=None)); g.p("M46.6 45L53 45L53 68L48.4 68L48.4 50L45.4 51.4L45.4 47.4Z",w,'nylon',R=1,h=.4,shadow=(.6,.2,.3,.3)); return g
@d
def polo():
    c="#4E7A60"; g=teeb(c,'mesh',neck=None,rim=c); g.both(lambda m,s:g.p("M13 44.6C17 48.4 22 50.4 27.4 50.8L28.4 47.6C23.4 47 18.4 45 14.6 41.6Z","#4E7A60",'rib',26*s,mirror=m,R=1.6,h=1.2,shadow=(.8,0,-.3,.3))); g.p("M46.8 27L53.2 27L53 46L47 46Z",R=1.6,h=.7,shadow=(1,.3,.7,.42)); g.collar(None,'cord',k=.95); [g.btn(50,y,.85,"#EDE9DC") for y in (36,42)]; return g
def straps(g,x0=40,x1=33,y=36,w=1.6,c=None): g.both(lambda m,s:g.p(f"M{x0-w} 21.4L{x0+w} 20.8C{x0+w-.6} 27 {x1+w+2} 32 {x1+w+1.6} {y}L{x1-w} {y}C{x1-w} 31 {x0-w-1} 27 {x0-w} 21.4Z",c,mirror=m,R=1.4,h=1,shadow=(1,.3,.6,.4)))
@d
def tank():
    c="#C79A48"; g=new(c); g.p("M37 22C42 32 58 32 63 22L64 40L36 40Z",rgb(c)*.6,R=14,h=1,shadow=None,gain=.9); d_="M35 21.4L41.4 20C42 31 45 37 50 37C55 37 58 31 58.6 20L65 21.4C64.6 32 67 40 73 44C72 58 72 78 72.6 95C60 98.6 40 98.6 27.4 95C28 78 28 58 27 44C33 40 35.4 32 35 21.4Z"
    g.p(d_,'#C79A48','cord',R=16,h=6.5,noise=5*nz(100,12,81)*np.clip((Y/K-48)/40,0,1)+1.2*nz(26,18,82)); [g.part(e,"#E6D3A0",cotton(),stroke=1.5,R=.7,h=.6,mirror=m,shadow=(.6,.1,.3,.3)) for e,m in (("M41.2 20C41.8 31 44.8 37 50 37C55.2 37 58.2 31 58.8 20",False),("M35.2 21.4C35.6 32 33.2 40 27.4 43.8",False),("M35.2 21.4C35.6 32 33.2 40 27.4 43.8",True))]; g.line("M27.4 92C40 95.6 60 95.6 72.6 92",.26,.3); return g
def skirtfolds(cx,y0,y1,w0,w1,n,amp,w=2.6): return [(f"M{cx+w0*t} {y0}C{cx+(w0*.7+w1*.3)*t} {y0+(y1-y0)*.35} {cx+(w0*.3+w1*.7)*t} {y0+(y1-y0)*.7} {cx+w1*t} {y1}",w,amp*(1 if i%2 else -1)) for i,t in enumerate(np.linspace(-.88,.88,n))]
@d
def sundress():
    c="#B5473F"; g=new(c,'linen'); straps(g,39,35,40,1.5); sk=g.p("M34 62C31 80 25 98 21 113C38 120 62 120 79 113C75 98 69 80 66 62Z",R=18,h=7,noise=4*nz(100,11,83)*np.clip((Y/K-62)/30,0,1),folds=skirtfolds(50,65,115,13,27,8,1.3)); g.p("M33 39C39 36.6 45 38 50 42C55 38 61 36.6 67 39C68.6 48 67.6 56 66.4 64C56 66.6 44 66.6 33.6 64C32.4 56 31.4 48 33 39Z",R=10,h=6.4,noise=1.6*nz(20,16,84),folds=[("M41 62C41 55 42 50 43 46",1.6,-.7),("M59 62C59 55 58 50 57 46",1.6,-.7)]); g.p("M33.4 61.6C44 64.2 56 64.2 66.6 61.6L66.8 66C56 68.8 44 68.8 33.2 66Z",a=90,R=2,h=1.2); [g.btn(50,y,.85,"#EAD9C4") for y in (47,52.4,57.8)]; return g
@d
def daisydress():
    c="#7FA3BE"; f=flowers(c,"#F8F4EA","#E0B048",11,2.7,6,n=8); g=new(c); g.dim(nw=12,sw=22,ww=17,mid=60,hw=17,hy=62,nd=30); g.back(y=42); g.short(15,15,1.4,pat=lambda a:f); g.p("M33 61C30 80 24 98 20 112C38 119.4 62 119.4 80 112C76 98 70 80 67 61Z",f,R=18,h=7,noise=4*nz(100,11,85)*np.clip((Y/K-62)/30,0,1),folds=skirtfolds(50,64,114,14,28,8,1.4)); g.body(f,k=.5,R=12); g.p("M32.8 59.6C44 62.4 56 62.4 67.2 59.6L67.4 63.6C56 66.4 44 66.4 32.6 63.6Z","#6B8FAA",R=1.8,h=1.1); return g
@d
def frilltop():
    c="#D98672"; g=new(c); straps(g,39,34,40,2); g.p("M32 38C42 43 58 43 68 38C70 52 71 72 71.6 92C60 96 40 96 28.4 92C29 72 30 52 32 38Z",R=16,h=6.6,noise=4.4*nz(100,11,86)*np.clip((Y/K-46)/30,0,1),folds=skirtfolds(50,54,92,15,19,6,.8)); fr=lambda y,w,h_:g.p(f"M{50-w} {y}C{50-w*.4} {y+5} {50+w*.4} {y+5} {50+w} {y}L{50+w+3} {y+h_}C{50+w*.8} {y+h_+5.6} {50+w*.66} {y+h_+2.4} {50+w*.5} {y+h_+6}C{50+w*.3} {y+h_+7.4} {50+w*.2} {y+h_+4} 50 {y+h_+6.8}C{50-w*.2} {y+h_+4} {50-w*.3} {y+h_+7.4} {50-w*.5} {y+h_+6}C{50-w*.66} {y+h_+2.4} {50-w*.8} {y+h_+5.6} {50-w-3} {y+h_}Z",R=4,h=2.4,folds=[(f"M{50+w*t*.9} {y+4-3*t*t}C{50+w*t} {y+7} {50+w*t*1.05} {y+h_} {50+w*t*1.1} {y+h_+4-2*t*t}",1.5,.9*(-1)**i) for i,t in enumerate(np.linspace(-.92,.92,13))]); fr(37,18.4,9); return g
@d
def offshoulder():
    c="#A897C2"; g=new(c,'linen'); straps(g,40,33,36,.7); g.dim(sw=23,sy=36,ww=21,mid=66,hw=21.6,hy=93,nd=42,ny=35,nw=21); g.both(lambda m,s:g.p("M29 37C20 39 14 47 11.6 60C15 64.4 21 66.6 27 66C28.6 58 30.6 50 33 44Z",mirror=m,a=16*s,R=8,h=8,noise=3*turn(nz(30,9,87),16*s),folds=[("M27 42C22 48 19 54 17 62",1.8,.9),("M30 46C27 52 25 58 23.6 64",1.6,-.8)])); g.p("M29 37C42 42 58 42 71 37C72 52 71.4 74 71.6 92C60 96 40 96 28.4 92C28.6 74 28 52 29 37Z",R=16,h=6.6,noise=5*nz(100,11,88)*np.clip((Y/K-46)/30,0,1)+1.3*nz(26,18,89)); 
    g.p("M27.4 36C41 41.4 59 41.4 72.6 36C76 41 77 46 76.4 50C68 55 60 56.6 50 56.6C40 56.6 32 55 23.6 50C23 46 24 41 27.4 36Z",R=5,h=2.6,folds=[(f"M{50+23*t} {40.4-3.4*t*t}C{50+24*t} {44-3*t*t} {50+25*t} {50-3*t*t} {50+25.6*t} {55-4*t*t}",1.6,.8*(-1)**i) for i,t in enumerate(np.linspace(-.92,.92,15))]); return g
