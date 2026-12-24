import sys,time,os; t0=time.time()
from person import *; from wear import *
who,view=sys.argv[1],sys.argv[2]; W,Hh,spp=[int(x) for x in(sys.argv[3:6] or (460,760,24))]; out=sys.argv[6] if len(sys.argv)>6 else f'o_{who}_{view}.png'; reset()
def place(F,H,neck,P,look): 
    ch=F.sh+.045+neck; Z=ch+1.0*H*(P.get('long',1.)*.55+.45); return Person(P,(0,-.012,Z),H,look),Z
def boy():
    F=Frame(hip=.455,waist=.53,sh=.86,shw=.104,stance=.034); H=.122; p,Z=place(F,H,.058,dict(smile=.11,neck=.31,earout=.75),dict(skin='#E9B596',haircol='#17120F',hair=1,eye='#4A220C',freckles=.6,gaze=(.06,.10),brow=(.29,.075,.43,.05,.06),line=hairline(.55),tilt=(0,.05,.04))); p.messy()
    c='#6C98BC'; T=torso(F,w=.146,d=.102,length=.37,amount=.55); g=.0098; m=yarnmat(c); knit('t',T,c,g,mat=m,fuzz=14000,skip=.03); knit('h',band(T,h=.030,out=.05,taper=.97),c,g*.8,rib=1,mat=m,fuzz=2000); knit('c',collar(T,h=.022),c,g*.72,rib=1,mat=m,fuzz=1500)
    for sd in(1,-1): S=sleeve(F,sd,seed=2 if sd>0 else 7,r=.058,bal=1.2); knit('s',S,c,g,mat=m,fuzz=7000,seed=sd+3); knit('f',band(S,h=.026,taper=.82),c,g*.75,rib=1,mat=m,fuzz=1200)
    hands(F,p.skin); trousers(F,denim('#2C405A',fade=.7),leg=(.056,.050,.052),hem=.092,cuff=.034); sneakers(F,upper='#B5834F'); return '#CDB294',Z,F
def girl():   # round glasses, low bun, chunky open cardigan
    F=Frame(hip=.51,waist=.60,sh=.915,shw=.094,stance=.022,arm=.021,legr=.030,chest=(.088,.060),hipw=(.088,.066)); H=.118; p,Z=place(F,H,.075,dict(jaw=.60,chinw=.22,cheek=.27,top=.93,eye=.300,ex=.405,open=(1.0,.80),lidz=-.05,nose=(.13,.15,.12),bridge=.07,mouth=.21,smile=.03,lip=.055,mz=-.70,neck=.26,ear=.34,earout=.6),dict(skin='#EDBFA4',haircol='#7A4E2C',hair=1,eye='#3B2212',lip='#C4605A',blush=.62,freckles=.35,lash=.11,browlen=.7,gaze=(-.05,.06),brow=(.25,.030,.45,-.10,.05),brown=600,browcol='#7A5636',line=hairline(.50),tilt=(.02,-.06,-.05))); p.tied(K=(0,.42,1.36),bun=.38); p.glasses(r=.375,col='#C9A46A',th=.017,metal=True)
    tee=torso(F,w=.110,d=.080,length=.33,neck=(.044,.044),amount=.3); plain('tee',tee,weave('#F3EFE6','plain')); knit('tc',collar(tee,h=.016,n=14),'#F3EFE6',.004,rib=1); c='#B79BC9'; g=.0125; m=yarnmat(c); T=torso(F,w=.150,d=.106,length=.50,neck=(.066,.056),slope=.036,amount=.8,hem=1.0,seed=5); gp=.085; knit('t',T,c,g,mat=m,fuzz=16000,gap=gp,skip=.02,ply=4); knit('h',band(T,h=.040,taper=.98),c,g*.72,rib=1,mat=m,fuzz=3000,gap=gp)
    TT=np.concatenate([T,band(T,h=.040,taper=.98)[1:]])
    for u in(gp,-gp): knit('b',strip(TT,u,.028,.006),c,g*.62,mat=m,fuzz=2500,ply=2)
    bm=solid('#8A6B4C',.35,coat=.5); S0=Surf(TT)
    for v in(.52,.68,.84): q,_=S0(np.array([gp]),np.array([v]),np.array([.013])); ball(q[0],.0085,bm,.35)
    for sd in(1,-1): S=sleeve(F,sd,seed=2 if sd>0 else 9,r=.064,bal=1.45,cuff=.032); knit('s',S,c,g,mat=m,fuzz=9000,seed=sd+3,ply=4); knit('f',band(S,h=.034,taper=.80),c,g*.62,rib=1,mat=m,fuzz=1800)
    hands(F,p.skin,size=.0060); trousers(F,denim('#8F7D66',fade=.3),leg=(.058,.064,.072),hem=.105,folds_=.55,stitch='#C8B79A'); sneakers(F,upper='#EFE9DC',line='#3A3A3A',tongue='#EFE9DC',size=.92); return '#9FAE98',Z,F
def dad():    # big nose, moustache, thick zip jacket, thin legs, boots
    F=Frame(hip=.50,waist=.585,sh=.96,shw=.118,stance=.022,legr=.030); H=.108; p,Z=place(F,H,.030,dict(long=1.38,jaw=.72,cheek=.30,chin=-1.36,chinw=.46,top=.80,eye=.235,ex=.29,ez=.12,open=(1.,.86),nose=(.21,.27,.20),nz=-.30,nlen=.16,bridge=.12,mouth=.26,mz=-.86,smile=.02,ear=.40,earz=-.18,earout=.9,neck=.44),dict(skin='#E3A283',haircol='#4A3527',hair=1,eye='#3A2414',gaze=(-.12,.02),pupil=.52,brow=(.22,.055,.36,.02,.05),line=hairline(.62,.10,-.45),blush=.6,tilt=(0,0,-.16))); p.quiff(L=.72,side=.17); p.whiskers('moustache',n=5000,L=.22,rad=.0060)
    s='#3B3A3F'; U=torso(F,w=.122,d=.088,length=.36,neck=(.056,.055),amount=.4); knit('u',U,s,.0085,fuzz=4000); knit('uc',collar(U,h=.020),s,.0062,rib=1); c='#B4432F'; g=.0135; m=yarnmat(c); T=torso(F,w=.166,d=.120,length=.40,neck=(.074,.066),slope=.044,amount=.6,hem=.97,seed=8); gp=.075; knit('t',T,c,g,mat=m,fuzz=12000,gap=gp,ply=4); knit('h',band(T,h=.034,out=.04,taper=.95),c,g*.75,rib=1,mat=m,fuzz=2000,gap=gp); C=collar(T,h=.060,lean=1.06,roll=.16); knit('c',C,c,g*.8,rib=1,mat=m,fuzz=2500,gap=gp)
    z=solid('#8B7B66',.45,coat=.3); A=np.concatenate([C[:-1],T,band(T,h=.034,out=.04,taper=.95)[1:]]); S0=Surf(A)
    for u in(gp,-gp): v=np.linspace(.0,1,170); q,_=S0(np.full(170,u),v,np.full(170,.003)); strands('zip',q[None],.0042,solid('#6E6153',.8)); strands('teeth',np.stack([q+[(-.003 if u>0 else .003),-.003,0],q+[(-.008 if u>0 else .008),-.004,0]],1),.0011,z)
    for sd in(1,-1): S=sleeve(F,sd,seed=4 if sd>0 else 6,r=.070,bal=1.25,cuff=.037); knit('s',S,c,g,mat=m,fuzz=7000,seed=sd+3,ply=4); knit('f',band(S,h=.030,taper=.82),c,g*.7,rib=1,mat=m,fuzz=1500)
    hands(F,p.skin,size=.0070); trousers(F,denim('#23415F',fade=.5),leg=(.042,.036,.036),hem=.130,cuff=.030,folds_=.5); sneakers(F,upper='#7A4A2A',sole='#D9C7A6',lace='#D8C39A',toe='#7A4A2A',line='#4A3020',high=.028,size=1.06,sock='#7A4A2A'); return '#4F7466',Z,F
def woman():  # long straight hair, oversized jumper, wide trousers
    F=Frame(hip=.56,waist=.65,sh=.965,shw=.092,stance=.030,arm=.020,legr=.030,chest=(.086,.058),hipw=(.088,.066)); H=.104; p,Z=place(F,H,.085,dict(jaw=.60,chinw=.21,cheek=.27,top=.94,eye=.325,ex=.41,open=(1.04,.66),lidz=-.10,nose=(.12,.15,.115),bridge=.07,mouth=.22,smile=-.01,lip=.070,mz=-.71,neck=.25,ear=.32,earout=.5),dict(skin='#D9A079',haircol='#33211A',hair=1,eye='#7A5A22',lip='#B4504E',blush=.55,lash=.13,gaze=(.10,-.02),pupil=.40,brow=(.27,.032,.40,-.10,.06),brown=600,browlen=.7,line=hairline(.52),tilt=(0,-.07,.10))); o=[((0,.10,(F.sh-.05-Z)/H),(1.42,1.16,1.0))]; p.long(L=3.9,obst=o)
    c='#D9785F'; g=.0120; m=yarnmat(c); T=torso(F,w=.154,d=.112,length=.42,neck=(.050,.048),amount=.55,hem=.98,seed=11); knit('t',T,c,g,mat=m,fuzz=26000,ply=4,skip=.03); knit('h',band(T,h=.036,out=.03,taper=.97),c,g*.75,rib=1,mat=m,fuzz=4000); knit('c',collar(T,h=.034),c,g*.68,rib=1,mat=m,fuzz=2500)
    for sd in(1,-1): S=sleeve(F,sd,seed=12 if sd>0 else 5,r=.066,bal=1.35,cuff=.034); knit('s',S,c,g,mat=m,fuzz=13000,seed=sd+3,ply=4); knit('f',band(S,h=.036,taper=.82),c,g*.7,rib=1,mat=m,fuzz=2200)
    hands(F,p.skin,size=.0056); trousers(F,denim('#E2D3B8',fade=.2),leg=(.060,.066,.080),hem=.046,folds_=.75,stitch='#CDBB98'); sneakers(F,upper='#E8DCC6',sole='#EDE3D0',toe='#E8DCC6',lace='#F4EDDF',line='#D8C9AC',tongue='#E8DCC6',size=.98); return '#B98A80',Z,F
def dude():   # curly hair, stubble, fuzzy hoodie
    F=Frame(hip=.47,waist=.555,sh=.915,shw=.112,stance=.032); H=.118; p,Z=place(F,H,.040,dict(long=1.14,jaw=.80,chin=-1.14,chinw=.40,eye=.285,ex=.335,ez=.08,open=(1.,.90),nose=(.23,.24,.19),nz=-.30,nlen=.07,bridge=.10,mouth=.36,mz=-.76,smile=.12,skew=.06,ear=.44,earout=.95,neck=.34),dict(skin='#8F5B3D',haircol='#1C120D',hair=1,eye='#3A1E0E',gaze=(.08,.06),pupil=.48,brow=(.27,.080,.44,-.02,.07),line=hairline(.55,.02,-.55),blush=.45,tilt=(0,.06,-.06))); p.curls(L=.80); p.whiskers('stubble',n=7000,L=.030)
    c='#D9A23A'; T=torso(F,w=.150,d=.110,length=.39,neck=(.058,.054),amount=.75,seed=13); fleece('t',T,c,110000); m=yarnmat(c); knit('h',band(T,h=.040,out=.03,taper=.96),c,.0052,rib=1,mat=m)
    for sd in(1,-1): S=sleeve(F,sd,seed=14 if sd>0 else 3,r=.062,bal=1.28,cuff=.034,amount=1.15); fleece('s',S,c,55000,seed=sd+2); knit('f',band(S,h=.034,taper=.80),c,.0050,rib=1,mat=m)
    fleece('hood',hood(F),c,60000); cm=solid('#F0E4C8',.8,.4,900); S0=Surf(T); 
    from cloth import path
    for sd,l in((1,.33),(-1,.38)): v=np.linspace(.12,l+.1,40); q,_=S0(np.full(40,sd*.036)+.004*np.sin(v*25),v,np.full(40,.010)); cord(q,.0030,cm); cord(q[-3:],.0040,solid('#8C7A55',.4))
    P=patch(T,-.115,.115,.60,.93,None,.004,lambda b:.62+.38*ss(.05,.75,b),puffy=.012); fleece('pocket',np.concatenate([P,(P[:,::-1]+[0,.006,0])],1),c,30000,seed=9,face=(0,-1,0))
    ts=torso(F,w=.100,d=.080,length=.1,neck=(.050,.047)); knit('tc',collar(ts,h=.012,n=12),'#F3EFE6',.0045,rib=1); hands(F,p.skin,size=.0070); trousers(F,denim('#2F4258',fade=.9),leg=(.058,.054,.058),hem=.100,cuff=.036); sneakers(F,upper='#2F6B5B',line='#D9A23A',tongue='#2F6B5B',size=1.05); return '#CFC5B2',Z,F
def rain():   # loose headscarf, yellow raincoat, wellies
    F=Frame(hip=.53,waist=.62,sh=.945,shw=.094,stance=.030,arm=.021,legr=.030,chest=(.088,.060),hipw=(.088,.066)); H=.112; p,Z=place(F,H,.062,dict(jaw=.63,chinw=.24,cheek=.30,top=.96,eye=.315,ex=.40,open=(1.02,.76),lidz=-.07,nose=(.14,.17,.125),nlen=.03,bridge=.08,mouth=.27,smile=.10,lip=.050,mz=-.70,neck=.27,ear=.12,earout=.3),dict(skin='#DBA27C',haircol='#1E1310',hair=1,eye='#3E2411',lip='#B9544E',blush=.55,lash=.15,gaze=(.02,.12),brow=(.28,.050,.43,.06,.06),brown=900,browlen=.8,line=hairline(.50),tilt=(0,.04,-.04))); p.tied(K=(0,.75,-.35),bun=0,part=.2,spread=.9); headscarf(p,F,weave_obj('#2F7F86','#E8D9B8'))
    c=coatmat('#F0B52E'); T=torso(F,w=.146,d=.108,length=.50,neck=(.062,.056),slope=.036,amount=.9,hem=1.06,seed=21); plain('coat',T,c,.004,gap=.012); plain('plkt',strip(T,.0,.040,.005,v0=.02),c,.001); d=solid('#C98E1C',.4,coat=.4); S0=Surf(T)
    for v in(.22,.38,.54,.70): q,_=S0(np.array([.0]),np.array([v]),np.array([.012])); ball(q[0],.0105,d,.35)
    for s in(1,-1): patch(T,s*.135-.065,s*.135+.065,.66,.70+.07,c,.005,None,name='flap'); patch(T,s*.135-.06,s*.135+.06,.72,.90,c,.003,None,name='pk')
    for sd in(1,-1): S=sleeve(F,sd,seed=22 if sd>0 else 25,r=.060,bal=1.06,cuff=.042,amount=1.); plain('s',S,c,.004); plain('sf',band(S,h=.024,out=.06,taper=1.02),c,.007)
    hands(F,p.skin,size=.0058); trousers(F,denim('#26384F',fade=.6),leg=(.052,.046,.043),hem=.135,folds_=.8); sneakers(F,upper='#C8443A',sole='#F0E8D8',toe='#C8443A',lace='#F3EBDC',line='#7E2A24',tongue='#C8443A',high=.030,size=.98,sock='#C8443A'); return '#8FB0BE',Z,F
import bpy
bg,Z,F=globals()[who](); print(who,'built',round(time.time()-t0,1),flush=True)
top=Z+.27
if view=='spin':
    root=bpy.data.objects.new('root',None); link(root)
    for o in list(bpy.context.scene.objects):
        if o is not root and o.parent is None: o.parent=root
    studio(bg,1.,(0,0,.65)); camera((0,0,top/2-.02),4.2,top/2+.10,lens=36*4.2/(top*1.10)); n=int(os.environ.get('N','12')); os.makedirs('spin',exist_ok=True)
    for i in [int(x) for x in os.environ.get('ONLY',','.join(map(str,range(n)))).split(',')]:
        f=os.environ.get('D','spin')+f'/{who}_{i:02d}.png'
        if os.path.exists(f): continue
        root.rotation_euler[2]=-i/n*2*np.pi; render(f,W,Hh,spp); print(who,i,round(time.time()-t0,1),flush=True)
    sys.exit()
if view=='full': studio(bg,1.,(0,0,.65)); camera((0,0,top/2-.02),4.2,top/2+.10,lens=36*4.2/(top*1.10)*(1 if Hh>W else Hh/W))
elif view=='legs': studio(bg,1.,(0,0,.65)); camera((0,0,.25),2.4,.4,lens=36*2.4/.62)
else: studio(bg,.8,(0,0,Z-.1)); camera((0,0,Z-.05),2.4,Z-.02,lens=36*2.4/.62)
render(out,W,Hh,spp); print(who,'done',round(time.time()-t0,1),flush=True)
