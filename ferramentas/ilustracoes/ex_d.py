from ex_c import *
EX={}
def ex(i,az=40,el=10,**k):
    def d(f): EX[i]=(f,dict(az=az,el=el,**k));return f
    return d
def cintura(b,g=1): return dict(wrist=b.r(g*.215,1.00,.05),dir=b.rd(-g*.55,-.35,.75),palm=b.rd(-g*.8,-.1,-.6),elbow=b.rd(g*1,.0,-.7),curl=.2)
def frente(b,g=1,y=1.36,z=.50): return dict(wrist=b.S(g)+V3(-g*.12,-.06,.47),dir=nz([-g*.35,.05,1]),palm=[0,-1,0],elbow=[g*.7,-.7,-.2],curl=.1)
def mix(a,b,k): return {n:np.asarray(a[n],float)*(1-k)+np.asarray(b[n],float)*k for n in a if n in b}
def pp(x,z,pitch,h=0,out=0,**k):
    q=ponta(x,z,pitch,h,out);R=np.stack([np.cross(q['up'],q['toe']),q['up'],q['toe']],1);return dict(ankle=q['ball']-R@V3(0,-.06,.12),toe=q['toe'],up=q['up'],**k)
# ===== agachamentos
@ex('agachamento-frontal',42,9)
def _(g,t):
    e=Eq();b,ft=agacha(g,t,y1=.46,z1=-.22,l1=20,fl=3);b.p['neck']=L(0,-10,t);c=b.c(0,1.425,.155);e.barra(c,x0=.62,half=.88,pl=(.2,));gr=c+V3(.23,0,0)
    return b.out([dict(wrist=b.c(-s*.10,1.43,.24)+b.cd(s*.06,0,0),dir=b.cd(-s*.95,.05,-.35),palm=b.cd(0,-1,0),elbow=b.cd(s*.9,.0,.9),curl=.25) for s in(1,-1)],ft),e
def goblet(g,t,kb=False,x=.17,out=20,y1=.46,z1=-.22,l1=20):
    e=Eq();b,ft=agacha(g,t,y1=y1,z1=z1,l1=l1,fl=3,x=x,out=out);b.p['neck']=L(0,-10,t);c=b.c(0,1.24,.255)
    if kb: a=b.cd(1,0,0);e.kb(c+b.cd(0,.02,0),a,b.cd(0,-1,0));H=[G(c+b.cd(s*.066,-.02,0),b.cd(0,1,0),b.cd(s*.25,-1,-.1),dir=b.cd(-s*.2,.3,1)) for s in(1,-1)]
    else:
        a=b.cd(0,1,0);e.halter(c,a,1.2);H=[dict(wrist=c+b.cd(s*.062,-.03,-.055),dir=b.cd(-s*.12,.75,.65),palm=b.cd(-s*1,0,.1),elbow=b.cd(s*.25,-1,-.1),curl=.25) for s in(1,-1)]
    return b.out(H,ft),e
ex('agachamento-goblet',38,9)(lambda g,t:goblet(g,t));ex('agachamento-kettlebell',38,9)(lambda g,t:goblet(g,t,True))
ex('agachamento-sumo',25,9)(lambda g,t:goblet(g,t,x=.34,out=42,y1=.50,z1=-.12,l1=12))
@ex('agachamento-peso-corpo',48,9)
def _(g,t):
    b,ft=agacha(g,t);A=[solta(b,1),solta(b,-1)];B=[frente(b,1),frente(b,-1)];B=[mix(a,c,t) for a,c in zip(A,B)]
    for h,q in zip(B,A): h['curl']=.15
    return b.out(B,ft),Eq()
@ex('agachamento-smith',55,9)
def _(g,t):
    e=Eq();b,_=agacha(g,t,y1=.48,z1=-.12,l0=0,l1=14,fl=2);c=b.c(0,1.475,-.105);dz=-.105-c[2];b.p['pel']=b.p['pel']+V3(0,0,dz);b=Bd(g,b.p['pel'],b.p['rot'],flex=b.p['flex'],neck=L(0,-10,t));c=b.c(0,1.475,-.105);e.barra(c,x0=.64,half=.88,pl=(.2,));smith(e,c[2])
    return b.out(sym(G(c+[.38,0,0],-X,b.cd(.3,-1,-.5),dir=b.cd(-.1,1,-.1))),sym(pe(.17,.16,16))),e
@ex('hack',62,10)
def _(g,t):
    e=Eq();k=np.radians(35);d=V3(0,np.cos(k),-np.sin(k));n=V3(0,np.sin(k),np.cos(k));P0=V3(0,.30,.48);R=ax(X,-35);H=P0+d*L(.86,.40,t)-n*.10+n*L(.05,-.06,t);b=Bd(g,H,R,neck=6)
    e.pad(b,.92,1.76,w=.36);bk=lambda x,y:b.r(x,y,-.23)
    for s in(-1,1):
        e.cyl(b.r(s*.19,1.50,-.10),b.r(s*.19,1.50,.10),.045,'estofado');a0=P0-n*.42+[s*.27,0,0]-d*.12;e.cyl(a0,a0+d*1.95,.026,'quadro');e.cyl(a0+d*1.90,[s*.27,.03,(a0+d*1.9)[2]-.10],.026,'quadro');e.anilha(b.r(s*.37,1.25,-.27),X,.18);e.box([s*.27,.03,-.25],(.07,.06,1.5),m='quadro',r=.01)
    e.cyl(b.r(-.40,1.25,-.27),b.r(.40,1.25,-.27),.02,'aco');e.box(P0-d*.02+n*.0,(.62,.03,.50),R@ax(X,0),m='quadro');e.cyl(P0-d*.03,[0,.05,.46],.03,'quadro');e.box([0,.03,.46],(.62,.06,.08),m='quadro',r=.01)
    f=dict(ankle=P0+V3(.15,0,0)+d*.071-n*.05,toe=nz(n+[.22,0,0]),up=d,knee=nz(n+V3(.35,0,0)));return b.out([G(b.r(s*.235,1.44,.13),b.rd(-s,.0,.0),b.rd(s*.5,-1,.1),dir=b.rd(0,.9,-.3)) for s in(1,-1)],sym(f)),e
@ex('agachamento-pistola',55,8)
def _(g,t):
    b=Bd(g,(L(.0,.03,t),L(ST-.01,.36,t),L(0,-.20,t)),ax(X,L(0,34,t)),flex=L(0,14,t),neck=L(0,-24,t));B=[mix(solta(b,s),frente(b,s),min(1,t*1.6)) for s in(1,-1)];[h.update(curl=.12) for h in B]
    return b.out(B,[pe(.09,0,8),b.leg(L(14,116,t**.6),L(10,6,t),g=-1,abd=3,foot=4)]),Eq()
@ex('cadeira-parede',62,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,L(.80,.50,t),0),neck=0);e.box([0,1.0,-.20],(1.0,2.0,.06),m='quadro',r=.01);return b.out([solta(b,1,.0),solta(b,-1,.0)],sym(pe(.14,.42,8))),e
# ===== afundos
def afundo(g,t,tipo='halter',zf=.34,zr=-.50,rec=False,y0=.80,y1=.47):
    """perna esquerda à frente"""
    e=Eq()
    if rec: # sai em pé e dá o passo
        k=t;y=L(ST-.005,y1,t);z=L(0,(-.06 if rec=='tras' else .30),t);F=pe(.10,0,6);R=pp(.11,-.12,0) ;R=dict(ankle=V3(.10,.071,0),toe=Z,up=Y)
        lift=V3(0,.10*np.sin(np.pi*t),0)
        if rec=='tras': b=Bd(g,(0,y,L(0,-.26,t)),ax(X,L(0,8,t)));tgt=pp(.11,-.72,42);q=mix(R,tgt,t);q['ankle']=q['ankle']+lift;f=[F,mir(q)]
        else: b=Bd(g,(0,y,L(0,.36,t)),ax(X,L(0,4,t)));q=mix(dict(F,up=Y),dict(ankle=V3(.10,.071,.70),toe=V3(.1,0,1),up=Y),t);q['ankle']=q['ankle']+lift;f=[q,mir(mix(R,pp(.11,.02,48),t))]
        for a in f: a['knee']=V3(.08*(1 if a is f[0] else -1),0,1)
    else: b=Bd(g,(0,L(y0,y1,t),L(-.05,-.05,t)),ax(X,5));f=[pe(.11,zf,5),mir(dict(pp(.11,zr,L(38,48,t))))];f[1]['knee']=V3(0,-.2,1)
    S=b.S()
    if tipo=='halter': q=G(S+V3(.075,-.60,.02),Z,(.3,0,-1));two(e,q);H=sym(q)
    elif tipo=='barra': c=b.c(0,1.475,-.105);e.barra(c,x0=.60,half=.84,pl=(.17,));H=sym(G(c+[.38,0,0],-X,b.cd(.3,-1,-.5),dir=b.cd(-.1,1,-.1)))
    else: H=[cintura(b,1),cintura(b,-1)]
    return b,H,f,e
def _af(i,az=58,**k):
    def f(g,t): b,H,f_,e=afundo(g,t,**k);return b.out(H,f_),e
    ex(i,az,9)(f)
_af('afundo',rec='frente');_af('afundo-reverso',rec='tras',tipo='livre');_af('afundo-barra',tipo='barra');_af('agachamento-dividido',tipo='livre')
@ex('agachamento-bulgaro',62,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,L(.83,.50,t),L(-.04,-.10,t)),ax(X,L(8,18,t)),neck=-8);S=b.S();q=G(S+V3(.075,-.60,.0),Z,(.3,0,-1));two(e,q);e.box([-.12,.385,-.72],(.7,.07,.28));[(e.cyl([s,.03,-.72],[s,.36,-.72],.024,'quadro'),e.box([s,.025,-.72],(.06,.05,.34),m='quadro',r=.012)) for s in(-.36,.12)]
    return b.out(sym(q),[pe(.11,.22,5),dict(ankle=V3(-.11,.49,-.66),toe=nz([0,-.25,-1]),up=nz([0,-1,.25]),knee=[0,-1,.5])]),e
@ex('subida-banco',60,9)
def _(g,t):
    e=Eq();hh=.40;e.box([0,hh/2,.40],(.62,hh,.42),m='quadro',r=.02);e.box([0,hh-.01,.40],(.64,.04,.44));y=L(.90,ST+hh,t);z=L(.02,.40,t);b=Bd(g,(0,y,z),ax(X,L(20,0,t)),neck=L(-10,0,t));S=b.S();q=G(S+V3(.075,-.60,.0),Z,(.3,0,-1));two(e,q)
    A=dict(ankle=V3(.11,.071,0),toe=Z,up=Y);B=dict(ankle=V3(.11,hh+.071,.38),toe=Z,up=Y);r_=mix(A,B,t);r_['ankle']=r_['ankle']+V3(0,.16*np.sin(np.pi*t),-.10*np.sin(np.pi*t));r_['toe']=nz(r_['toe']-V3(0,.8*np.sin(np.pi*t),0));r_['up']=np.cross(r_['toe'],X)
    return b.out(sym(q),[dict(B,ankle=V3(.11,hh+.071,.38)),mir(r_)]),e
# ===== máquinas de perna
@ex('leg-press',72,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,.42,0),ax(X,-52),flex=8,neck=14);d=nz([0,1,1]);q=np.array([0,1,-1])/2**.5;P=V3(0,.42,0)+d*L(.845,.50,t)+q*-.02
    e.pad(b,.98,1.82,w=.46);e.box(b.r(0,.90,-.17)+[0,-.02,.0],(.46,.07,.30),ax(X,-10));e.box(P+d*.10,(.62,.52,.04),ax(X,45),m='quadro',r=.012)
    for s in(-1,1):
        a0=V3(s*.42,.06,.12);e.cyl(a0,a0+d*1.62,.026,'quadro');e.anilha(P+d*.22+[s*.40,0,0],X,.19);e.box([s*.42,.03,.55],(.08,.06,1.5),m='quadro',r=.01);e.cyl(a0+d*1.6,[s*.42,.03,1.27],.024,'quadro');e.cyl([s*.25,.36,.05],[s*.25,.52,.06],.014)
    e.box([0,.03,-.3],(.5,.06,.9),m='quadro',r=.01);e.cyl([-.42,.06,.2],[.42,.06,.2],.022,'quadro');e.cyl([0,.05,-.25],b.r(0,1.3,-.2),.026,'quadro');e.cyl(P+d*.22+V3(-.4,0,0),P+d*.22+V3(.4,0,0),.02,'aco')
    f=dict(ankle=P+V3(.16,0,0)-q*.06,toe=nz(q+V3(.18,0,0)),up=-d,knee=nz(q+V3(.35,0,0)));return b.out(sym(G([.25,.48,.055],Y,(.6,-.3,-1))),sym(f)),e
@ex('leg-press-horizontal',68,10)
def _(g,t):
    e=Eq();z=L(-.0,.40,1-t)*-1;b=Bd(g,(0,.56,z),ax(X,-24),neck=8);e.pad(b,.98,1.70,w=.40);e.box(b.r(0,.90,-.10)+[0,-.075,0],(.40,.07,.36),ax(X,-6));bs=V3(0,.30,z-.1);e.box(bs,(.34,.10,.62),m='quadro');e.cyl(b.r(0,1.25,-.22),bs+[0,0,-.24],.026,'quadro');[e.box([s*.12,.20,-.25],(.05,.06,1.5),m='quadro',r=.01) for s in(-1,1)];[e.box([0,.10,zz],(.5,.18,.06),m='quadro',r=.01) for zz in(-.92,.44)]
    P=V3(0,.64,.47);e.box(P+[0,0,.08],(.6,.56,.04),ax(X,-6),m='quadro');e.box([0,.34,.60],(.10,.6,.06),m='quadro',r=.01);e.torre([0,0,-1.12],1.6,Z,w=.42)
    for s in(-1,1): e.cyl(b.r(s*.24,.90,.02)-Y*.07,b.r(s*.24,.90,.02)+Y*.05,.014)
    f=dict(ankle=P+V3(.14,-.03,-.012),toe=nz([.15,1,-.1]),up=nz([0,-.1,-1]),knee=[.3,1,0]);return b.out(sym(G(b.r(.24,.90,.02),Y,(.6,-.3,-1))),sym(f)),e
@ex('cadeira-extensora',60,10)
def _(g,t):
    e=Eq();h=.58;b=Bd(g,(0,h+.10,0),ax(X,-12),neck=4);e.box([0,h-.035,.10],(.42,.08,.50));e.pad(b,1.0,1.60,w=.36);e.cyl(b.r(0,1.25,-.22),[0,h-.1,-.24],.024,'quadro');e.box([0,h-.10,.05],(.07,.06,.66),m='quadro',r=.01);e.perna([0,h-.1,.26],.44);e.perna([0,h-.1,-.24],.44)
    K=V3(0,.655,.40);a=np.radians(L(-8,82,t));f=V3(0,-np.cos(a),np.sin(a));n=V3(0,np.sin(a),np.cos(a));A=K+f*g.ll[1];toe=nz(n*1+f*L(.15,.35,t));leg=dict(ankle=A+V3(.12,0,0),toe=toe,up=nz(-f+toe*(f@toe)),knee=[.1,1,.6])
    r0=A-f*.07+n*.085;e.rolo(r0,w=.44,r=.05);[e.tube([K+[s*.26,-.02,0],K+f*.36+[s*.26,0,0],r0+[s*.24,0,0]],.02,'quadro') for s in(-1,1)];e.cyl(K-X*.29+[0,-.02,0],K+X*.29+[0,-.02,0],.026,'quadro') if False else [e.cyl(K+[s*.24,-.02,0],K+[s*.30,-.02,0],.045,'quadro') for s in(-1,1)];[e.cyl(K+[s*.27,-.02,0],[s*.24,h-.10,.05],.02,'quadro') for s in(-1,1)]
    e.torre([0,0,-.62],1.5,Z,w=.42);[e.cyl([s*.25,h-.05,-.02],[s*.25,h+.10,-.02],.014) for s in(-1,1)];return b.out(sym(G([.25,h+.05,-.02],Y,(.5,.1,-1))),sym(leg)),e
@ex('cadeira-flexora',62,10)
def _(g,t):
    e=Eq();h=.58;b=Bd(g,(0,h+.10,0),ax(X,-14),neck=4);e.box([0,h-.035,.06],(.42,.08,.44));e.pad(b,1.0,1.60,w=.36);e.cyl(b.r(0,1.25,-.22),[0,h-.1,-.24],.024,'quadro');e.box([0,h-.10,.05],(.07,.06,.66),m='quadro',r=.01);e.perna([0,h-.1,.24],.44);e.perna([0,h-.1,-.24],.44)
    K=V3(0,.665,.40);a=np.radians(L(76,-22,t));f=V3(0,-np.cos(a),np.sin(a));n=V3(0,np.sin(a),np.cos(a));A=K+f*g.ll[1];toe=nz(n+f*.15);leg=dict(ankle=A+V3(.12,0,0),toe=toe,up=nz(-f+toe*(f@toe)),knee=[.1,1,.6])
    r0=A-f*.05-n*.095;e.rolo(r0,w=.44,r=.05);[e.tube([K+[s*.26,-.02,0],r0+[s*.24,0,0]],.02,'quadro') for s in(-1,1)];[e.cyl(K+[s*.24,-.02,0],K+[s*.30,-.02,0],.045,'quadro') for s in(-1,1)];[e.cyl(K+[s*.27,-.02,0],[s*.24,h-.10,.05],.02,'quadro') for s in(-1,1)]
    e.rolo([0,.80,.27],w=.44,r=.05);e.torre([0,0,-.62],1.5,Z,w=.42);[e.cyl([s*.25,h-.05,-.02],[s*.25,h+.10,-.02],.014) for s in(-1,1)];return b.out(sym(G([.25,h+.05,-.02],Y,(.5,.1,-1))),sym(leg)),e
@ex('mesa-flexora',112,16)
def _(g,t):
    e=Eq();h=.60;b=Bd(g,(0,h+.125,0),PRO,neck=-20);S=b.S();e.box([0,h-.035,.36],(.40,.07,.86));e.box([0,h-.05,-.20],(.40,.07,.36),ax(X,-6));e.box([0,h-.10,.15],(.07,.06,1.2),m='quadro',r=.01);[e.perna([0,h-.1,z],.44) for z in(-.24,.62)]
    kf=L(6,108,t);l=b.leg(-4,kf,foot=L(20,0,t));l['ankle'][0]=.12;K=b.r(0,.957,0)+b.rd(*(ax(X,4)@V3(0,-1,0)))*g.ll[0];A=l['ankle']*[0,1,1];f=nz(A-K);n=-nz(np.cross(X,f));n=np.cross(X,f);n=n if (n@b.rd(0,0,-1)*np.cos(np.radians(kf))+n@V3(0,0,1)*np.sin(np.radians(kf)))>0 else -n
    r0=A-f*.05+n*.09;e.rolo(r0,w=.44,r=.05);[e.tube([K+[s*.27,0,0],r0+[s*.24,0,0]],.02,'quadro') for s in(-1,1)];[e.cyl(K+[s*.24,0,0],K+[s*.30,0,0],.045,'quadro') for s in(-1,1)];[e.cyl(K+[s*.27,-.03,0],[s*.05,h-.10,-.2],.02,'quadro') for s in(-1,1)]
    e.torre([0,0,-1.0],1.35,Z,w=.42);[e.cyl([s*.24,h-.12,S[2]+.12],[s*.24,h+.02,S[2]+.12],.014) for s in(-1,1)];return b.out(sym(G([.24,h-.05,S[2]+.12],Y,(1,-.2,-.3))),sym(l)),e
@ex('flexora-em-pe',112,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,ST-.005,0),ax(X,8),neck=-6);e.torre([0,0,.62],1.55,-Z);l=b.leg(L(14,-4,t),L(20,98,t),g=1,foot=0);A=l['ankle'];e.polia([.11,.10,.50],A+[0,0,.03]);e.cyl(A-Y*.02+[0,0,0],A+Y*.03,.062,'borracha')
    e.cyl([-.28,1.12,.46],[.28,1.12,.46],.015);[e.cyl([s*.17,1.12,.46],[s*.17,1.12,.60],.015) for s in(-1,1)];return b.out(sym(G([.22,1.12,.46],-X,(.6,-1,-.2))),[l,mir(pe(.09,0,6))]),e
@ex('flexora-nordica',72,10)
def _(g,t):
    e=Eq();a=L(4,58,t);K=V3(0,.10,0);d=V3(0,np.cos(np.radians(a)),np.sin(np.radians(a)));H=K+d*g.ll[0]*.998;b=Bd(g,H,ax(X,a),neck=-8);f=dict(ankle=V3(.108,.09,-.44),toe=nz([0,-.12,-1]),up=nz([0,-1,.12]),knee=V3(0,-.5,1));e.rolo([0,.20,-.42],w=.5,r=.05);[e.tube([[s*.27,.20,-.42],[s*.27,.02,-.42]],.02,'quadro') for s in(-1,1)];e.box([0,.02,-.05],(.44,.045,.36),r=.012);e.box([0,.015,-.42],(.62,.03,.12),m='quadro',r=.01)
    B=[dict(wrist=b.c(s*.17,1.32,.24),dir=b.cd(-s*.1,.95,.25),palm=b.cd(0,-.2,1),elbow=b.cd(s*.5,-1,-.2),curl=.1) for s in(1,-1)];return b.out(B,sym(f)),e
@ex('stiff-unilateral',115,10)
def _(g,t):
    e=Eq();a=L(2,76,t);b=Bd(g,(0,L(ST-.005,.86,t),L(0,-.12,t)),ax(X,a),flex=3,neck=-a*.3);S=b.S(-1);c=S+V3(-.03,-.60,.03);e.halter(c,nz([1,0,.2]));lg=b.leg(L(10,-4,t),L(20,10,t),g=-1,foot=L(0,12,t))
    return b.out([solta(b,1) if t<.0 else dict(wrist=b.S(1)+V3(.16,-.50,.05),dir=[.1,-1,.1],palm=[-1,0,0],elbow=[.4,0,-1],curl=.3),G(c,nz([1,0,.2]),(-.4,0,-1))],[pe(.07,0,4),lg]),e
@ex('swing-kettlebell',40,8)
def _(g,t):
    e=Eq();b=Bd(g,(0,L(.74,ST,t),L(-.26,.02,t)),ax(X,L(58,-3,t)),flex=3,neck=L(-24,0,t));S=b.S()*[0,1,1];a=np.radians(L(-22,84,t));u=V3(0,-np.cos(a),np.sin(a));c=S+u*.572;e.kb(c,X,u);return b.out([G(c+[s*.035,0,0],V3(-s,0,0),(s*.8,-.2,-.6)) for s in(1,-1)],sym(pe(.20,0,16))),e
# ===== glúteos
def pelvica(g,t,uni=False,barra=False):
    """costas no banco"""
    e=Eq();e.box([0,.385,-.44],(1.1,.07,.30));[(e.cyl([s*.40,.03,-.44],[s*.40,.36,-.44],.024,'quadro'),e.box([s*.40,.025,-.44],(.06,.05,.36),m='quadro',r=.012)) for s in(-1,1)]
    p=V3(0,.50,-.36);a=L(-52,-88,t);R=ax(X,a);H=p-R@V3(0,g.rp(0,1.32,0)[1]-g.H0[1],-.06);b=Bd(g,H,R,neck=L(20,32,t));c=b.r(0,.965,.145)
    if barra: e.barra(c,x0=.62,half=.86);h=sym(G(c+[.36,0,0],-X,(.6,-.8,-.6)))
    return b,h,e
@ex('elevacao-pelvica',68,9)
def _(g,t): b,h,e=pelvica(g,t,barra=True);return b.out(h,sym(pe(.17,.50,12))),e
def ponte(g,t,uni=False):
    a=L(-90,-122,t);R=ax(X,a);y=.114 if g.esc==1 else .13;S=V3(0,y,-.47);d=R@V3(0,g.S0[1]-g.H0[1],0);H=S-d;b=Bd(g,H,R,neck=L(2,42,t));e=Eq();f=pe(.13,.36,6);F=[f,mir(f)]
    if uni: F=[f,b.leg(L(48,4,t),L(90,6,t),g=-1,foot=10)]
    return b.out(sym(plano([.33,.072,-.02],[.1,0,1],[0,-1,0],[1,.1,-.2])),F),e
ex('ponte-gluteos',68,12)(lambda g,t:ponte(g,t));ex('ponte-unilateral',68,12)(lambda g,t:ponte(g,t,True))
@ex('gluteo-polia',112,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,ST-.005,-.02),ax(X,L(14,20,t)),neck=-10);e.torre([0,0,.66],1.55,-Z);l=b.leg(L(26,-24,t),L(26,8,t),g=1,foot=0);A=l['ankle'];e.polia([.11,.10,.54],A);e.cyl(A-Y*.02,A+Y*.03,.062,'borracha');e.cyl([-.28,1.10,.50],[.28,1.10,.50],.015);[e.cyl([s*.17,1.10,.50],[s*.17,1.10,.64],.015) for s in(-1,1)]
    return b.out(sym(G([.22,1.10,.50],-X,(.6,-1,-.2))),[l,mir(pe(.09,0,6))]),e
def quatro(g,t,fire=False):
    b=Bd(g,(0,.51,0),ax(X,84),neck=-14);S=b.S();h=plano(V3(.19,.078,S[2]-.03),[0,0,1],[0,-1,0],[.4,0,-1]);k=dict(ankle=V3(.108,.055,-.44),toe=nz([0,-.12,-1]),up=nz([0,-1,.12]),knee=[0,-.6,1])
    if fire:
        A=ax(Z,L(0,70,t));H=b.Tr[0]@g.H0+b.Tr[1];Kd=A@V3(0,-1,.10);K=H+nz(Kd)*g.ll[0];l=dict(ankle=K+V3(0,L(-.02,.0,t),-g.ll[1]),toe=nz([0,-.12,-1]),up=nz(A@V3(0,-1,.12)),knee=nz(Kd+V3(0,0,.6)))
    else: l=b.leg(L(84,-8,t),92,g=1,foot=L(60,0,t))
    l=mix(k,l,min(1,t*3));return b.out(sym(h),[l,mir(k)]),Eq()
ex('coice-quatro-apoios',100,14)(lambda g,t:quatro(g,t));ex('hidrante',168,12)(lambda g,t:quatro(g,t,True))
@ex('abducao-polia',165,8)
def _(g,t):
    e=Eq();b=Bd(g,(0,ST-.005,0),side=L(0,-4,t));e.torre([-.80,0,.0],1.6,X,w=.28);l=b.leg(9,L(14,6,t),g=1,abd=L(-4,36,t));A=l['ankle'];e.polia([-.70,.10,.06],A);e.cyl(A-Y*.02,A+Y*.03,.062,'borracha');e.cyl([-.66,1.12,.0],[-.66,1.12,.14],.015);e.cyl([-.78,1.12,.14],[-.60,1.12,.14],.015)
    return b.out([cintura(b,1),G([-.62,1.12,.14],V3(0,0,1),(-.3,-1,-.6),dir=[-1,0,0])],[l,mir(pe(.07,0,6))]),e
@ex('abducao-elastico',18,8)
def _(g,t):
    e=Eq();b=Bd(g,(L(0,-.02,t),L(.84,.84,t),-.12),ax(X,22),neck=-10);x=L(.13,.34,t);f=[pe(x,.0,6),mir(pe(.13,0,6))];y=.20;e.elastico([[x+.05,y,.06],[-.18,y,.06]]);e.elastico([[x+.05,y,-.07],[-.18,y,-.07]]);e.elastico([[x+.05,y,.06],[x+.05,y,-.07]]);e.elastico([[-.18,y,.06],[-.18,y,-.07]]);return b.out([cintura(b,1),cintura(b,-1)],f),e
def abd_maq(g,t,ad=False):
    e=Eq();h=.50;b=sentado(g,h,-12);assento(e,h,.04,(1.0,1.62),b);a=L(6,34,t) if not ad else L(36,6,t);an=np.radians(a);H=b.r(.112,.957,0);d=nz([np.sin(an),-.02,np.cos(an)]);K=H+d*g.ll[0]*.99;nn=V3(np.cos(an),0,-np.sin(an));l=dict(ankle=K+V3(0,-g.ll[1]*.985,0)+d*.03,toe=nz([np.sin(an*.8),0,np.cos(an*.8)]),up=Y,knee=d+V3(0,.4,0))
    for s in(-1,1):
        m=V3(s,1,1);p=(K-d*.05+nn*(.085 if not ad else -.075))*m;R=ax(Y,s*a);e.box(p,(.05,.16,.22),R);q=(K-d*.05+nn*(.115 if not ad else -.105))*m;e.tube([q-Y*.05,V3(q[0],.40,q[2]-.04),V3(s*.10,.36,.02)],.02,'quadro');e.box((l['ankle'])*m+[0,-.085,.05],(.12,.025,.26),R,m='quadro',r=.008);e.cyl((l['ankle'])*m+[0,-.09,.03],V3(q[0],.40,q[2]-.04),.016,'quadro')
    e.torre([0,0,-.56],1.55,Z,w=.42);[e.cyl([s*.24,h-.05,-.02],[s*.24,h+.10,-.02],.014) for s in(-1,1)];return b.out(sym(G([.24,h+.05,-.02],Y,(.5,.1,-1))),sym(l)),e
ex('abducao',22,16)(lambda g,t:abd_maq(g,t));ex('aducao',22,16)(lambda g,t:abd_maq(g,t,True))
@ex('aducao-polia',15,8)
def _(g,t):
    e=Eq();b=Bd(g,(0,ST-.005,0));e.torre([.86,0,.0],1.6,-X,w=.28);l=b.leg(L(4,16,t),4,g=1,abd=L(32,-14,t));A=l['ankle'];e.polia([.76,.10,.06],A);e.cyl(A-Y*.02,A+Y*.03,.062,'borracha');return b.out([cintura(b,1),cintura(b,-1)],[l,mir(pe(.07,-.03,6))]),e
@ex('agachamento-cossaco',15,9)
def _(g,t):
    b=Bd(g,(L(0,.27,t),L(.80,.44,t),L(0,-.16,t)),ax(X,L(4,32,t)),flex=6,neck=L(0,-20,t));B=[mix(solta(b,s),frente(b,s),min(1,t*1.5)) for s in(1,-1)];[h.update(curl=.12) for h in B]
    return b.out(B,[dict(pe(.42,0,30),knee=V3(.6,0,1)),dict(ankle=V3(-.44,.071,0),toe=nz([-.25,L(0,.25,t),1]),up=nz([0,1,-L(0,.25,t)]),knee=[-.3,.3,1])]),Eq()
# ===== panturrilhas
def pant(g,t,tipo):
    e=Eq();hb=.14 if tipo!='livre' else .12;p=L(-16,34,t);q=pp(.11,.12,p,h=hb);H=V3(0,q['ankle'][1]+ST-.071-.004,q['ankle'][2]+.0);b=Bd(g,H,neck=0);S=b.S();e.box([0,hb/2,.17],(.60,hb,.24),m='quadro',r=.015);ft=sym(dict(q,knee=[0,0,1]))
    if tipo=='maq':
        for s in(-1,1): c=V3(s*.17,S[1]+.105,S[2]-.02);e.box(c,(.12,.07,.24));e.tube([c+[0,.03,.08],V3(s*.17,c[1]+.02,.52)],.022,'quadro')
        y=S[1]+.12;e.box([0,y,.52],(.42,.07,.07),m='quadro',r=.01);e.torre([0,0,.60],1.95,-Z,w=.42);H_=sym(G(V3(.17,S[1]+.03,S[2]+.22),V3(-.4,0,.6)*1,(.4,-1,.2))) ;[e.cyl([s*.17,S[1]+.03,S[2]+.22],[s*.17,S[1]+.13,S[2]+.22],.014) for s in(-1,1)];H_=sym(G(V3(.17,S[1]+.02,S[2]+.22),Y,(.3,-1,.1)))
    elif tipo=='halter': h=G(S+V3(.075,-.60,.01),Z,(.3,0,-1));two(e,h);H_=sym(h)
    elif tipo=='smith': c=b.c(0,1.475,-.105);e.barra(c,x0=.64,half=.88,pl=(.2,));smith(e,c[2]);H_=sym(G(c+[.38,0,0],-X,b.cd(.3,-1,-.5),dir=b.cd(-.1,1,-.1)))
    else: poste(e,-.42,.17,1.12);e.cyl([-.42,1.10,.17],[-.42,1.10,-.12],.018,'aco');H_=[cintura(b,1),G([-.40,1.11,.02],Z,(-.5,-.4,-1))]
    return b.out(H_,ft),e
for i,k in(('panturrilha-pe','maq'),('panturrilha-halteres','halter'),('panturrilha-smith','smith'),('panturrilha-livre','livre')): ex(i,125,9)(lambda g,t,k=k:pant(g,t,k))
@ex('panturrilha-sentado',112,12)
def _(g,t):
    e=Eq();h=.50;hb=.12;b=Bd(g,(0,h+.10,0),ax(X,4),neck=-2);e.box([0,h-.035,-.02],(.38,.07,.34));e.perna([0,h-.05,-.02],.4);p=L(-18,30,t);q=pp(.12,.46,p,h=hb);e.box([0,hb/2,.50],(.5,hb,.20),m='quadro',r=.015);K,A,_=g.ik(b.r(.112,.957,0),q['ankle'],g.ll,V3(0,1,.3),'x');c=V3(0,K[1]+.10,K[2]-.04);e.box(c,(.44,.08,.14));e.tube([c+[0,.03,.0],c+[0,.10,.10],[0,.46,.86]],.024,'quadro');e.cyl([0,.46,.86],[0,.04,.86],.028,'quadro');e.box([0,.03,.45],(.07,.06,.95),m='quadro',r=.01);P=c+[0,.09,.16];e.cyl(P-X*.2,P+X*.2,.016,'aco');[e.anilha(P+X*s*.13,X,.13) for s in(-1,1)]
    G1=c+V3(.12,.07,-.0);e.tube([c+[-.13,.07,0],c+[.13,.07,0]],.013);return b.out(sym(G(G1,-X,(.5,-.8,-.7))),sym(dict(q,knee=[0,1,.3]))),e
@ex('panturrilha-leg-press',72,10)
def _(g,t):
    f0=EX['leg-press'][0];p,e=f0(g,0);d=nz([0,1,1]);k=L(-16,28,t);q=np.array([0,1,-1])/2**.5
    # plataforma empurrada pela ponta do pé
    b=Bd(g,(0,.42,0),ax(X,-52),flex=8,neck=14);A=V3(.14,.42,0)+d*.845-q*.10;e=Eq();R_=ax(X,-k) ;toe=nz(R_@q);up=nz(R_@-d);P=A+(toe*.12-up*.072)*[1,1,1]
    if True:
        c=P*[0,1,1]+q*.16+d*.02;e.pad(b,.98,1.82,w=.46);e.box(b.r(0,.90,-.17)+[0,-.02,.0],(.46,.07,.30),ax(X,-10));e.box(c,(.62,.44,.04),ax(X,45),m='quadro',r=.012)
        for s in(-1,1):
            a0=V3(s*.42,.06,.12);e.cyl(a0,a0+d*1.62,.026,'quadro');e.anilha(c+d*.13+[s*.40,0,0],X,.19);e.box([s*.42,.03,.55],(.08,.06,1.5),m='quadro',r=.01);e.cyl(a0+d*1.6,[s*.42,.03,1.27],.024,'quadro');e.cyl([s*.25,.36,.05],[s*.25,.52,.06],.014)
        e.box([0,.03,-.3],(.5,.06,.9),m='quadro',r=.01);e.cyl([-.42,.06,.2],[.42,.06,.2],.022,'quadro');e.cyl([0,.05,-.25],b.r(0,1.3,-.2),.026,'quadro');e.cyl(c+d*.13-X*.4,c+d*.13+X*.4,.02,'aco')
    return b.out(sym(G([.25,.48,.055],Y,(.6,-.3,-1))),sym(dict(ankle=A,toe=toe,up=up,knee=q))),e
# ===== abdômen
def orelha(b,g=1): return dict(wrist=b.c(g*.17,1.60,.03)+0*X,dir=b.cd(-g*.45,.6,-.55),palm=b.cd(-g*.8,-.2,.4),elbow=b.cd(g*1,.1,.15),curl=.2)
def chao(g,flex,tw=0,rot=0,y=.10,nk=10,z=0): return Bd(g,(0,y,z),ax(X,-90+rot),flex=flex,twist=tw,neck=nk,dist=[.12,.2,.24,.24,.2])
def cab(b,g):
    R=b.p.get('neck',0);return orelha(b,g)
@ex('abdominal-supra',68,12)
def _(g,t): b=chao(g,L(0,44,t),nk=L(6,14,t));return b.out([orelha(b,1),orelha(b,-1)],sym(pe(.13,.42,6))),Eq()
@ex('abdominal-obliquo',42,16)
def _(g,t): b=chao(g,L(0,38,t),tw=L(0,-34,t),nk=L(6,12,t));return b.out([orelha(b,1),orelha(b,-1)],sym(pe(.13,.42,6))),Eq()
@ex('abdominal-infra',68,12)
def _(g,t):
    b=chao(g,L(0,4,t),rot=0,nk=4);b=Bd(g,(0,L(.10,.18,t),L(0,-.03,t)),ax(X,L(-90,-124,t)),flex=L(0,34,t),neck=4,dist=[.4,.3,.2,.1,0]);return b.out(sym(plano([.32,.072,-.02],[.1,0,1],[0,-1,0],[1,.1,-.2])),sym(b.leg(L(62,96,t),L(70,92,t),foot=20))),Eq()
@ex('elevacao-pernas-deitado',72,12)
def _(g,t): b=chao(g,0,nk=4);return b.out(sym(plano([.30,.072,-.02],[.05,0,1],[0,-1,0],[1,.1,-.2])),sym(b.leg(L(7,86,t),L(3,6,t),foot=35))),Eq()
@ex('abdominal-bicicleta',52,16)
def _(g,t): tw=L(-36,36,t);b=chao(g,36,tw=tw,nk=12);return b.out([orelha(b,1),orelha(b,-1)],[b.leg(L(22,104,1-t),L(10,104,1-t),g=1,foot=25),b.leg(L(22,104,t),L(10,104,t),g=-1,foot=25)]),Eq()
@ex('abdominal-canivete',72,10)
def _(g,t):
    b=Bd(g,(0,.11,0),ax(X,L(-90,-52,t)),flex=L(0,30,t),neck=L(0,6,t),dist=[.2,.25,.2,.2,.15]);S=b.S();u=nz(L([0,-.02,-1],[0,.55,.83],t));w=S+(u+V3(.05,0,0))*.53;w[1]=max(w[1],.06);return b.out(sym(plano(w,u,nz(np.cross(u,[1,0,0])*(-1)) if False else nz(L([0,1,0],[0,-1,.6],t)+V3(-.8,0,0)),[1,0,.1])),sym(b.leg(L(3,82,t),L(3,6,t),foot=45))),Eq()
@ex('inseto-morto',72,14)
def _(g,t):
    b=chao(g,0,nk=4);S=b.S();S2=b.S(-1);u=nz(L([0,1,0],[0,.10,-1],t));H=[plano(S+u*.53,u,[-1,0,0],[.6,0,.3]),plano(S2+Y*.53,Y,[1,0,0],[-.6,0,.3])];return b.out(H,[b.leg(90,90,g=1),b.leg(L(90,10,t),L(90,6,t),g=-1,foot=15)]),Eq()
@ex('toque-calcanhar',28,30)
def _(g,t):
    s=L(-24,24,t);b=Bd(g,(0,.10,0),ax(X,-90),flex=24,side=s,neck=10,dist=[.12,.2,.24,.24,.2]);
    H=[plano(b.S(k)+V3(k*.10,-.06-.0,.50)*[1,1,1],[0,-.05,1],[-k,0,0],[k,-.2,-.2]) for k in(1,-1)]
    for h in H: h['wrist'][1]=max(h['wrist'][1],.07)
    return b.out(H,sym(pe(.13,.42,6))),Eq()
@ex('russian-twist',32,14)
def _(g,t):
    e=Eq();tw=L(-52,52,t);b=Bd(g,(0,.13,0),ax(X,-38),flex=18,twist=tw,neck=4,dist=[.12,.2,.24,.24,.2]);c=b.c(0,1.17,.36);a=b.cd(1,0,0);e.anilha(c,b.cd(0,.25,1),.12);return b.out([dict(grip=c+a*s*.13,thumb=b.cd(0,1,-.25),elbow=b.cd(s*.8,-.7,-.3)) for s in(1,-1)],sym(b.leg(86,76,foot=8))),e
@ex('prancha',72,12)
def _(g,t):
    Lb=(g.ll[0]+g.ll[1])*.995;y0=.195;y1=.29;LL=Lb+g.S0[1]-g.H0[1];a=np.degrees(np.arcsin((y1-y0)/LL))+.6*np.sin(np.pi*t);d=V3(0,np.sin(np.radians(a)),np.cos(np.radians(a)));b=Bd(g,V3(0,y0,0)+d*Lb,ax(X,90-a),neck=-10);S=b.S();f=dict(ankle=V3(.09,y0,0),toe=nz([0,-1,.10]),up=nz([0,.10,1]),knee=b.rd(0,0,1));w=V3(.13,.07,S[2]+.27);return b.out(sym(dict(wrist=w,dir=nz([-.15,0,1]),palm=[-1,0,0],elbow=[.15,-1,-.1],curl=1)),sym(f)),Eq()
@ex('prancha-lateral',18,10)
def _(g,t):
    # corpo de lado, apoio no antebraço esquerdo (+X vira para baixo)
    Lb=(g.ll[0]+g.ll[1])*.995;dy=L(-.09,.02,t);A0=V3(0,.10,0);R0=ax(Z,-90)  # Y->+X ; +X->-Y
    S0=V3(1.30,.345+g.S0[0],0);H=V3(.85,.375+dy*1.1,0);v=nz(S0-H);ang=np.degrees(np.arctan2(v[1],v[0]));R=ax(Z,-90+ang);b=Bd(g,H,R,side=0,neck=0);S=b.S(1);w=V3(S[0]-.0,.05,.26);f=dict(ankle=V3(.055,.07,.02),toe=[0,0,1],up=nz([1,.1,0])*1,knee=Z);f2=dict(ankle=V3(.045,.16,-.03),toe=[0,0,1],up=nz([1,.1,0]),knee=Z)
    h1=dict(wrist=V3(S[0],.05,S[2]+.265),dir=[0,0,1],palm=[-.2,-1,0],elbow=[0,-1,-.2],curl=.1);h2=dict(wrist=b.r(-.215,1.0,.05),dir=b.rd(.55,-.35,.75),palm=b.rd(.8,-.1,-.6),elbow=b.rd(-1,0,-.7),curl=.2);return b.out([h1,h2],[f,f2]),Eq()
@ex('abdominal-polia',62,10)
def _(g,t):
    e=Eq();K=V3(0,.075,0);b=Bd(g,(0,L(.47,.44,t),L(-.10,-.20,t)),ax(X,L(14,34,t)),flex=L(4,66,t),neck=L(6,20,t),dist=[.15,.22,.23,.22,.18]);hd=b.c(0,1.60,.14);e.torre([0,0,.86],2.1,-Z);p=V3(0,2.0,.74);e.cyl([0,2.03,.86],p,.02,'quadro');kn=hd+nz(p-hd)*.22+b.cd(0,0,.02);e.polia(p,kn);H=[]
    for s in(1,-1): c=b.c(s*.09,1.56,.17);th=nz(kn-c);e.tube([kn,c,c-th*.08],.012,'borracha');H.append(G(c,th,b.cd(s*.5,-1,.5)))
    f=dict(ankle=V3(.108,.06,-.44),toe=nz([0,-.12,-1]),up=nz([0,-1,.12]),knee=[0,-.6,1]);return b.out(H,sym(f)),e
@ex('abdominal-maquina',62,12)
def _(g,t):
    e=Eq();h=.50;b=Bd(g,(0,h+.10,0),ax(X,L(-10,0,t)),flex=L(-4,54,t),neck=L(0,14,t),dist=[.15,.22,.23,.22,.18]);e.box([0,h-.035,.05],(.38,.07,.38));e.box([0,h-.1,-.05],(.07,.05,.5),m='quadro',r=.01);e.perna([0,h-.1,.12],.4);e.perna([0,h-.1,-.24],.4);e.box([0,.86,-.20],(.30,.40,.07),ax(X,-8));e.cyl([0,.8,-.24],[0,h-.1,-.26],.022,'quadro')
    c=b.c(0,1.36,.20);e.box(c,(.40,.13,.07),b.Rc);piv=V3(0,.78,-.0);[e.tube([c+[s*.20,0,0],b.c(s*.31,1.30,.02),V3(s*.31,.80,-.10)],.02,'quadro') for s in(-1,1)];[e.tube([V3(s*.31,.80,-.10),V3(s*.20,.80,-.50)],.02,'quadro') for s in(-1,1)];e.torre([0,0,-.56],1.65,Z,w=.42)
    return b.out([G(c+b.cd(s*.13,.09,.02),b.cd(-s,0,0),b.cd(s*.6,-1,.2),dir=b.cd(0,.5,.6)) for s in(1,-1)],SENT(.18,.40)),e
@ex('abdominal-declinado',72,12)
def _(g,t):
    e=Eq();b=Bd(g,(0,.62,0),ax(X,L(-108,-62,t)),flex=L(0,40,t),neck=L(4,10,t),dist=[.15,.22,.23,.22,.18]);r0=Bd(g,(0,.62,0),ax(X,-108));e.pad(r0,.80,1.78);p=r0.r(0,.95,-.19);q=r0.r(0,1.65,-.19);e.perna(p,.36);e.perna(q,.36);l=r0.leg(62,98,abd=0);a=np.asarray(l['ankle'])*[0,1,1]+r0.rd(0,-.02,.10);e.rolo(a,w=.5);e.cyl(a,r0.r(0,.80,-.20),.022,'quadro')
    B=[orelha(b,1),orelha(b,-1)];return b.out(B,sym(r0.leg(62,98,abd=8))),e
def lenhador(g,t,pal=False):
    e=Eq();e.torre([-1.05,0,.10],2.1,X,w=.28)
    if pal:
        b=Bd(g,(0,.87,-.03),ax(X,4));S=b.S()*[0,1,1];c=S+V3(0,-.12,L(.20,.50,t));p=V3(-.95,S[1]-.12,.16)
    else:
        tw=L(-46,44,t);b=Bd(g,(0,L(.88,.82,t),-.03),ax(Y,tw*.25)@ax(X,L(2,14,t)),twist=tw*.75,flex=L(0,8,t),neck=0);c=b.c(0,L(1.60,1.05,t),.41);p=V3(-.95,2.0,.16)
    e.polia(p,c);a=nz(c-p);e.cyl(c-Y*.05,c+Y*.05,.016,'borracha');return b.out([G(c+Y*(.02 if s>0 else -.02)+b.cd(s*.012,0,0),Y,b.cd(s*.6,-.8,-.2)) for s in(1,-1)],sym(pe(.22,0,14))),e
ex('rotacao-polia',28,10)(lambda g,t:lenhador(g,t));ex('pallof-press',35,10)(lambda g,t:lenhador(g,t,True))
@ex('flexao-lateral',10,8)
def _(g,t):
    e=Eq();b=Bd(g,(0,ST,0),side=L(-26,16,t)*-1);S=b.S(-1);c=S+V3(-.05,-.60,.01);c=b.S(-1)+nz(V3(-.05,-1,.02)+b.cd(-.08,-.6,0))*.60;e.halter(c,Z,1.1);return b.out([orelha(b,1),G(c,Z,(-.4,0,-1))],sym(pe(.13,0,12))),e
# ===== câmera por exercício, para o agonista aparecer
CAMERA={'abdominal-declinado':(96,26),'triceps-polia':(118,10),'triceps-corda':(118,10),'triceps-banco':(118,14),'mergulho-maquina':(98,14),'abducao':(108,16),'abducao-elastico':(158,10),'swing-kettlebell':(118,10),
 'flexao':(38,3),'flexao-joelhos':(38,3),'flexao-inclinada':(38,0),'flexao-declinada':(38,3),'flexao-diamante':(98,16),'prancha':(62,-20),'escalador':(62,-20),'superman':(112,32),'perdigueiro':(115,30),'hiperextensao':(125,24),
 'pallof-press':(62,12),'rosca-maquina':(82,14),'hidrante':(150,24)}
