from ex_a import *
from ex_a import _s
EX={}
import ex_a
def ex(i,az=40,el=10,**k):
    def d(f): EX[i]=(f,dict(az=az,el=el,**k));return f
    return d
def two(e,h,th=None):
    th=np.asarray(h['thumb'] if th is None else th);e.halter(h['grip'],th);e.halter(h['grip']*[-1,1,1],th*[-1,1,1])
def perp(f,pref): p=np.asarray(pref,float);f=nz(f);return nz(p-p@f*f)
def sentado(g,h=.46,lean=-4,flex=0,z=0,**k): return Bd(g,(0,h+.10,z),ax(X,lean),flex=flex,**k)
def assento(e,h=.46,z=.06,enc=None,b=None,w=.38):
    e.box([0,h-.035,z],(w,.07,.40));e.box([0,h-.09,z-.08],(.07,.05,.42),m='quadro',r=.01);e.perna([0,h-.09,z+.08],.38);e.perna([0,h-.09,z-.24],.38)
    if enc: p=e.pad(b,*enc,w=.32);e.cyl(p,[0,h-.09,z-.26],.022,'quadro')
SENT=lambda x=.2,z=.42,out=12:sym(pe(x,z,out))
def poste(e,x,z,h,m='quadro'): e.box([x,h/2,z],(.055,h,.055),m=m,r=.01);e.box([x,.025,z],(.07,.05,.45),m=m,r=.01)
# ---- peito em máquina/polia
@ex('supino-maquina',50,12)
def _(g,t):
    e=Eq();b=sentado(g,.50);assento(e,.50,.04,(1.0,1.62),b);y=b.S()[1]-.09;c=V3(.30,y,L(.20,.555,1-t))
    piv=V3(.42,.55,-.40+.0);
    for s in(-1,1):
        q=V3(s*.46,y,c[2]);e.cyl(c*[s,1,1]+[-s*.06,0,0],q,.016,'borracha');e.tube([q,V3(s*.46,y-.10,c[2]-.34),V3(s*.40,y-.12,-.42)],.022,'quadro')
    e.torre([0,0,-.55],1.75,Z,w=.42);e.box([0,y-.12,-.45],(.86,.06,.06),m='quadro',r=.01)
    return b.out(sym(G(c,[-1,0,0],b.cd(1,-.3,-.6))),SENT(.2,.44)),e
@ex('supino-inclinado-maquina',50,12)
def _(g,t):
    e=Eq();b=sentado(g,.44,-30);assento(e,.44,.04,(1.0,1.70),b);S=b.S();d=nz([0,.72,.62]);c=V3(.30,S[1]-.06,S[2]+.02)+d*L(.20,.52,1-t)
    for s in(-1,1):
        q=c*[s,1,1]+[s*.17,0,0];e.cyl(c*[s,1,1]+[-s*.06,0,0],q,.016,'borracha');e.tube([q,q+[0,-.22,-.22],V3(s*.42,.62,-.62)],.022,'quadro')
    e.torre([0,0,-.80],1.6,Z,w=.42);e.box([0,.62,-.70],(.9,.06,.06),m='quadro',r=.01)
    return b.out(sym(G(c,[-1,0,0],b.cd(1,-.45,-.6))),SENT(.2,.44)),e
@ex('peck-deck',28,14)
def _(g,t):
    e=Eq();b=sentado(g,.50);assento(e,.50,.04,(1.0,1.62),b);S=b.S();a=np.radians(L(92,14,t));u=nz(V3(np.sin(a),-.05,np.cos(a)));h,E,f=b.arm(u,28,plane=V3(-np.cos(a),0,np.sin(a)));h['thumb']=Y
    for s in(-1,1):
        q=h['grip']*[s,1,1];e.cyl(q-Y*.10,q+Y*.12,.016,'borracha');p=V3(s*.24,1.72,-.10);e.tube([q+Y*.12,q+Y*.28,p],.02,'quadro')
    e.box([0,1.74,-.24],(.56,.07,.42),m='quadro',r=.012);e.torre([0,0,-.52],1.8,Z,w=.42);h['elbow']=V3(np.cos(a)*.7,-.4,-np.sin(a)-.3)
    return b.out(sym(h),SENT(.2,.44)),e
@ex('crucifixo-inverso-maquina',150,14)
def _(g,t):
    e=Eq();b=sentado(g,.50,4);e.box([0,.465,0],(.36,.07,.36));e.perna([0,.45,0],.4);e.box([0,1.12,.17],(.26,.48,.07));e.cyl([0,1.05,.2],[0,1.0,.5],.025,'quadro')
    a=np.radians(L(8,88,t));u=nz(V3(np.sin(a),-.02,np.cos(a)));h,E,f=b.arm(u,14,plane=V3(-np.cos(a),0,np.sin(a)));h['thumb']=Y;h['elbow']=V3(np.cos(a),-.3,-np.sin(a))
    for s in(-1,1):
        q=h['grip']*[s,1,1];e.cyl(q-Y*.10,q+Y*.12,.016,'borracha');e.tube([q+Y*.12,q+Y*.26,V3(s*.10,1.74,.30)],.02,'quadro')
    e.box([0,1.76,.36],(.34,.07,.36),m='quadro',r=.012);e.torre([0,0,.56],1.8,-Z,w=.42);return b.out(sym(h),SENT(.22,.34,18)),e
def cross(g,t,y0,u0,u1,az=0):
    e=Eq();b,ft=pe_firme(g,lean=10,flex=4,x=.10);ft=[pe(.11,.16,6),mir(ponta(.12,-.26,28))]
    b.p['pel']=V3(0,.895,0);u=nz(L(u0,u1,t));h,E,f=b.arm(u,L(24,30,t),plane=nz(V3(-1,.0,.6)));h['thumb']=perp(f,[0,.3,1] if y0>1 else [0,1,.6]);h['elbow']=V3(.6,-.1 if y0<1 else .5,-.8)
    if t>.5: h['grip'][0]=max(h['grip'][0],.10)
    for s in(-1,1):
        q=h['grip']*[s,1,1];p=V3(s*.98,y0,-.14);d=nz(p-q);e.cyl(q-h['thumb']*[s,1,1]*.06,q+h['thumb']*[s,1,1]*.06,.015,'borracha');e.polia(p,q+d*.06)
        e.torre([s*1.03,0,-.14],2.12,X*-s,w=.28)
    e.box([0,2.1,-.14],(2.1,.06,.06),m='quadro',r=.01);return b.out(sym(h),ft,neck=-6),e
ex('crossover',20,10)(lambda g,t:cross(g,t,2.0,[.95,.10,.15],[.05,-.80,.62]))
ex('crossover-polia-baixa',20,10)(lambda g,t:cross(g,t,.12,[.75,-.75,.05],[.0,.12,1]))
# ---- flexões
def flex(g,t,maos=.31,yh=0,yf=0,cot=(.75,.35,-.65),dir=(-.12,0,1),joelho=False,lo=.17,zm=0):
    """yh/yf: altura do apoio das mãos/pés"""
    e=Eq();Lb=g.ll[0]+g.ll[1]
    if joelho:
        K=V3(.09,.075,0);a=L(30,11,t);d=V3(0,np.sin(np.radians(a)),np.cos(np.radians(a)));H=K*[0,1,1]+d*g.ll[0]
        f=dict(ankle=K+V3(0,.20,-.36),toe=nz([0,.5,-1]),up=nz([0,-1,-.5]),knee=[0,-1,.2])
        b=Bd(g,H,ax(X,90-a),neck=-12)
    else:
        y0=.195+yf;sh=L(yh+.56,yh+lo,+.02*0,t) if False else L(yh+.60,yh+lo+.05,t);LL=Lb*.995+g.S0[1]-g.H0[1];a=np.degrees(np.arcsin((sh-y0)/LL));d=V3(0,np.sin(np.radians(a)),np.cos(np.radians(a)))
        b=Bd(g,V3(0,y0,0)+d*Lb*.995,ax(X,90-a),neck=-12);an=V3(.09,y0,0);tt=nz(-Y*1+b.rd(0,-1,0)*.0+V3(0,0,.05));f=dict(ankle=an,toe=nz([0,-1,.10]),up=nz([0,.10,1]),knee=b.rd(0,0,1))
    S0=b.S();return e,b,sym(f)
def flexao(g,t,**k):
    # mãos fixas: posição sob os ombros no topo
    _,b0,_=flex(g,0,**k);zh=b0.S()[2]-.02;e,b,ft=flex(g,t,**k);w=V3(k.get('maos',.31),.078+k.get('yh',0),zh-.05+k.get('zm',0))
    return b,ft,e,plano(w,k.get('dir',(-.12,0,1)),[0,-1,0],k.get('cot',(.75,.35,-.65)))
@ex('flexao',62,14)
def _(g,t): b,ft,e,h=flexao(g,t);return b.out(sym(h),ft),e
@ex('flexao-diamante',50,18)
def _(g,t): b,ft,e,h=flexao(g,t,maos=.075,dir=(-.35,0,1),cot=(.5,.3,-.9),zm=-.10);return b.out(sym(h),ft),e
@ex('flexao-joelhos',62,14)
def _(g,t): b,ft,e,h=flexao(g,t,joelho=True);return b.out(sym(h),ft),e
@ex('flexao-inclinada',62,12)
def _(g,t):
    b,ft,e,h=flexao(g,t,yh=.44);z=h['wrist'][2]+.06;e.box([0,.405,z],(1.0,.07,.28));[e.perna([s*.36,.37,z],.06) for s in(-1,1)];[e.box([s*.36,.025,z],(.06,.05,.36),m='quadro',r=.012) for s in(-1,1)];return b.out(sym(h),ft),e
@ex('flexao-declinada',62,12)
def _(g,t):
    b,ft,e,h=flexao(g,t,yf=.36,lo=.18);e.box([0,.325,-.02],(.7,.07,.30));[e.box([s*.26,.025,-.02],(.06,.05,.36),m='quadro',r=.012) for s in(-1,1)];[e.cyl([s*.26,.03,-.02],[s*.26,.30,-.02],.024,'quadro') for s in(-1,1)]
    return b.out(sym(h),ft),e
@ex('flexao-pike',70,10)
def _(g,t):
    e=Eq();H=V3(0,L(.87,.76,t),L(.42,.46,t));b=Bd(g,H,ax(X,L(140,153,t)),neck=L(-5,-25,t));w=V3(.27,.078,1.0)
    return b.out(sym(plano(w,[-.1,0,1],[0,-1,0],[.7,.3,-.7])),sym(ponta(.10,-.0,L(48,52,t),h=.01))),e
@ex('escalador',72,12)
def _(g,t):
    b,ft,e,h=flexao(g,0);a=b.leg(8,4,g=1);H=[];c=[b.leg(L(10,122,t),L(6,146,t),g=1,foot=10),ft[1]]
    if t<.02: c[0]=ft[0]
    f=ft[0];
    if t>=.02:
        k=min(1,t*4);c[0]={q:(np.asarray(f[q])*(1-k)+np.asarray(c[0][q])*k) for q in f}
    return b.out(sym(h),c),e
# ---- paralelas / barra fixa
@ex('paralelas',52,10)
def _(g,t):
    e=Eq();y=1.12;S=L(y+.575,y+.24,t);S+=g.la[0]+g.la[1]-.521;b=Bd(g,(0,S-(g.S0[1]-g.H0[1])*L(1,.92,t),L(-.0,-.12,t)),ax(X,L(6,26,t)),neck=-8);
    for s in(-1,1): e.cyl([s*.30,y,-.42],[s*.30,y,.42],.02,'aco');[e.cyl([s*.30,.03,z],[s*.30,y,z],.024,'quadro') for z in(-.40,.40)];e.box([s*.30,.025,0],(.07,.05,1.0),m='quadro',r=.01)
    return b.out(sym(G([.30,y+.0,.02],Z,b.cd(.35,.2,-1),dir=[0,-1,.12])),sym(b.leg(4,72,foot=40))),e
def fixa(g,t,gw,th,el,ax_=None,ass=False,az=0):
    e=Eq();y=2.18;S=L(y-.595,y-.26,t);b=Bd(g,(0,S-.445,L(-.02,-.10,t)),ax(X,L(0,-14,t)),neck=L(-10,-6,t))
    for s in(-1,1): poste(e,s*.72,0,y)
    if ax_ is None: e.cyl([-.74,y,0],[.74,y,0],.0165,'aco')
    else: e.cyl([-.74,y,-.13],[.74,y,-.13],.0165,'aco');[e.tube([[s*gw,y,-.13],[s*gw,y,.12]],.0165) for s in(-1,1)]
    f=b.leg(6,L(50,62,t),foot=40);
    if ass:
        k=b.leg(0,0);f=b.leg(L(28,40,t),L(98,108,t),foot=40);yk=(b.r(.108,.957,0)[1]);kn=b.Tr[0]@(g.H0)+b.Tr[1]+b.rd(*(ax(X,-L(28,40,t))@V3(0,-1,0)))*g.ll[0]
        e.box([0,kn[1]-.085,kn[2]-.10],(.42,.07,.34));e.tube([[0,kn[1]-.12,kn[2]-.05],[0,kn[1]-.16,.45],[0,1.0,.62]],.022,'quadro');e.torre([0,0,.66],1.9,-Z)
    return b.out(sym(G([gw,y,0],th,el)),sym(f)),e
ex('barra-fixa',155,4)(lambda g,t:fixa(g,t,.38,-X,(.8,-1,.05)))
ex('barra-fixa-supinada',150,4)(lambda g,t:fixa(g,t,.20,X,(.25,-1,.6)))
ex('barra-fixa-neutra',140,4)(lambda g,t:fixa(g,t,.22,-Z,(.35,-1,.35),ax_=1))
ex('barra-fixa-assistida',145,6)(lambda g,t:fixa(g,t,.36,-X,(.8,-1,.05),ass=True))
@ex('elevacao-pernas-barra',60,5)
def _(g,t):
    e=Eq();y=2.18;b=Bd(g,(0,y-.60-.445,-.02+.10*t),ax(X,L(0,-16,t)),flex=L(0,22,t));[poste(e,s*.72,0,y) for s in(-1,1)];e.cyl([-.74,y,0],[.74,y,0],.0165,'aco')
    return b.out(sym(G([.26,y,0],-X,(.7,-.3,.4))),sym(b.leg(L(2,86,t),L(4,10,t),foot=35))),e
# ---- puxadas
def puxada(g,t,gw,th,el,tipo='reta',y1=1.18):
    e=Eq();h=.52;b=Bd(g,(0,h+.10,0),ax(X,L(-4,-16,t)),neck=L(-14,-4,t));c=V3(0,L(1.70,y1,t),L(.12,.20,t))
    e.box([0,h-.035,0],(.36,.07,.36));e.perna([0,h-.05,0],.4);e.torre([0,0,.62],2.15,-Z);top=V3(0,2.12,.16);e.cyl([0,2.12,.62],top,.022,'quadro')
    e.polia(top-[0,.03,0],c+[0,.05,0]);e.rolo([0,h+.225,.30],w=.46);e.cyl([0,h+.2,.30],[0,h+.2,.62],.02,'quadro')
    if tipo=='reta': e.tube([c+[-.52,-.06,0],c+[-.40,0,0],c+[.40,0,0],c+[.52,-.06,0]],.014);e.cyl(c,c+Y*.06,.012)
    else: 
        for s in(-1,1): e.tube([c+[0,.06,0],c+[s*gw,-.0,-.055],c+[s*gw,-.0,.055],c+[0,.06,0]],.012)
    return b.out(sym(G(c+[gw,0,0],th,b.cd(*el))),SENT(.2,.42)),e
ex('puxada-frontal',150,10)(lambda g,t:puxada(g,t,.38,-X,(.7,-1,-.25)))
ex('puxada-supinada',150,10)(lambda g,t:puxada(g,t,.19,X,(.2,-1,-.1)))
ex('puxada-triangulo',140,10)(lambda g,t:puxada(g,t,.055,-Z,(.45,-1,.0),'tri',1.22))
@ex('pulldown',118,10)
def _(g,t):
    e=Eq();b,ft=pe_firme(g,lean=L(24,16,t),y=.885,z=-.10,x=.13);a=np.radians(L(-28,72,t));u=V3(0,-np.sin(a),np.cos(a));S=b.S();c=(S*[0,1,1])+u*.585;c[2]=max(c[2],.10)
    e.torre([0,0,.82],2.15,-Z);p=V3(0,2.02,.74);e.polia(p,c);e.cyl(c-X*.30,c+X*.30,.0145);e.cyl([0,2.05,.82],p,.02,'quadro')
    return b.out(sym(G(c+[.20,0,0],-X,(.9,-.1,-.3))),ft,neck=-10),e
# ---- remadas
def curvada(g,t,th=-X,gw=.27,tipo='barra',el=(.5,0,-1)):
    e=Eq();b=Bd(g,(0,.83,-.16),ax(X,48),flex=4,neck=-26);S=b.S();lo=S*[0,1,1]+V3(0,-.575,.02);hi=b.c(0,1.12,.165);c=L(lo,hi,t)
    if tipo=='barra': e.barra(c,x0=.58,half=.84);H=sym(G(c+[gw,0,0],th,L([.4,0,-1],el,t)))
    elif tipo=='halter': q=G(c+[.24,0,0],nz([-.25,0,1]),(.2,.3,-1));two(e,q);H=sym(q)
    elif tipo=='elastico':
        q=G(c+[.22,0,0],nz([-.2,0,1]),(.2,.3,-1));H=sym(q)
        for s in(-1,1): e.elastico([c+[s*.22,0,-.06],c+[s*.22,0,.06]]);e.elastico([c+[s*.22,0,0],[s*.15,.012,.05]])
        e.elastico([[-.15,.012,.05],[.15,.012,.05]])
    elif tipo=='kb': q=G(c+[.20,0,0],nz([-.2,0,1]),(.2,.3,-1));H=sym(q);[e.kb(q['grip']*[s,1,1],q['thumb']*[s,1,1],-Y) for s in(-1,1)]
    return b.out(H,sym(pe(.15,0,10))),e
ex('remada-curvada',122,16)(lambda g,t:curvada(g,t));ex('remada-curvada-supinada',122,16)(lambda g,t:curvada(g,t,X,.21,el=(.15,.2,-1)))
ex('remada-halteres',122,16)(lambda g,t:curvada(g,t,tipo='halter'));ex('remada-elastico',122,16)(lambda g,t:curvada(g,t,tipo='elastico'));ex('remada-kettlebell',122,16)(lambda g,t:curvada(g,t,tipo='kb'))
@ex('remada-cavalinho',118,16)
def _(g,t):
    e=Eq();b=Bd(g,(0,.83,-.16),ax(X,48),flex=4,neck=-26);S=b.S();lo=S*[0,1,1]+V3(0,-.56,.04);hi=b.c(0,1.14,.19);c=L(lo,hi,t);pv=V3(0,.05,-1.0);d=nz(c+[0,-.06,0]-pv)
    e.cyl(pv,pv+d*1.75,.016);p=pv+d*1.55;e.anilha(p,d,.18);e.anilha(p+d*.05,d,.18);e.cyl(c-X*.16,c+X*.16,.015);e.cyl(c,c-Y*.07,.02);e.box(pv,(.3,.08,.2),m='quadro',r=.012)
    return b.out(sym(G(c+[.10,0,0],-X,L([.4,0,-1],[.45,.2,-1],t))),sym(pe(.24,0,10))),e
@ex('remada-unilateral',112,18)
def _(g,t):
    e=Eq();e.banco(.46,-.62,.58,x=-.20);b=Bd(g,(-.02,.80,-.32),ax(X,72),flex=4,neck=-22,twist=0);S=b.S();lo=S+V3(.02,-.575,.04);hi=b.r(.26,1.09,.09);c=L(lo,hi,t);th=nz(Z+V3(-.1,0,0));e.halter(c,th,1.15)
    k=dict(ankle=V3(-.14,.535,-.50),toe=nz([0,-.12,-1]),up=nz([0,-1,.12]),knee=[0,-.6,1])
    return b.out([G(c,th,(.12,.4,-1)),plano([-.24,.495,.30],[.05,0,1],[0,-1,0],[-.5,0,-.8])],[pe(.20,-.12,14),k]),e
def rbaixa(g,t,maq=False):
    e=Eq();h=.40 if not maq else .50;b=Bd(g,(0,h+.10,0),ax(X,L(12,-6,t)),flex=L(14,-2,t),neck=L(-10,0,t));S=b.S();c=V3(0,L(.92,.80,t),L(S[2]+.545,.20,t))
    e.box([0,h-.035,-.05],(.36,.07,.60 if not maq else .36));e.torre([0,0,1.18],1.5,-Z);e.polia([0,.62,1.05],c+[0,0,.06])
    for s in(-1,1): e.tube([c+[0,0,.07],c+[s*.055,.055,0],c+[s*.055,-.055,0],c+[0,0,.07]],.012)
    e.perna([0,h-.05,-.2],.4);e.box([0,h-.10,.45],(.07,.05,1.35),m='quadro',r=.01);R=ax(X,-70)
    e.box([0,.28,.86],(.56,.30,.03),ax(X,-14),m='quadro');f=dict(ankle=V3(.14,.26,.755),toe=nz([.12,1,.26]),up=nz([0,.2,-1]),knee=[.25,1,0])
    return b.out(sym(G(c+[.055,0,0],Y,(.22,-.35,-1))),sym(f)),e
ex('remada-baixa',122,14)(lambda g,t:rbaixa(g,t))
@ex('remada-maquina',125,12)
def _(g,t):
    e=Eq();h=.52;b=Bd(g,(0,h+.10,0),ax(X,3),neck=0);S=b.S();e.box([0,h-.035,0],(.36,.07,.36));e.perna([0,h-.05,0],.4);e.box([0,1.05,.19],(.26,.42,.07));e.cyl([0,1.0,.22],[0,.9,.66],.026,'quadro');y=L(1.04,1.0,t);c=V3(.26,y,L(S[2]+.55,.18,t))
    for s in(-1,1): q=c*[s,1,1];e.cyl(q-Y*.08,q+Y*.08,.016,'borracha');e.tube([q-Y*.08,q+[0,-.12,.10],[s*.2,.50,.72]],.02,'quadro')
    e.box([0,.5,.72],(.5,.06,.06),m='quadro',r=.01);e.torre([0,0,.82],1.6,-Z,w=.42);return b.out(sym(G(c,Y,(.35,-.35,-1))),SENT(.22,.40,16)),e
@ex('remada-invertida',118,8)
def _(g,t):
    e=Eq();y=.86;hl=V3(0,.06,1.36);sh=L(y-.565,y-.24,t);Lb=1.32;a=np.arcsin((sh-.12)/Lb);H=V3(0,.12,1.33)+V3(0,np.sin(a),-np.cos(a))*.87
    b=Bd(g,H,ax(X,-90+np.degrees(a)),neck=12);S=b.S();zz=V3(0,.12,1.33)[2]-Lb*np.cos(np.arcsin((y-.565-.12)/Lb))+.05
    for s in(-1,1): poste(e,s*.62,zz,y+.12)
    e.cyl([-.64,y,zz],[.64,y,zz],.0165);f=dict(ankle=V3(.10,.075,1.33),toe=nz([.1,1,.18]),up=nz([0,.18,-1]),knee=[0,1,0]);return b.out(sym(G([.34,y,zz],-X,b.cd(.7,-.4,-1))),sym(f)),e
@ex('remada-apoiada-halteres',118,14)
def _(g,t):
    e=Eq();b=Bd(g,(0,.60,-.30),ax(X,58),neck=-28);e.box(b.r(0,1.20,.19),(.28,.66,.07),b.rot);p=b.r(0,1.35,.22);e.cyl(p,[p[0],.03,p[2]+.08],.026,'quadro');e.box([0,.025,p[2]+.06],(.4,.05,.06),m='quadro',r=.01);e.box([0,.40,-.16],(.28,.07,.26));e.perna([0,.38,-.16],.36);e.box([0,.33,.05],(.06,.05,.55),m='quadro',r=.01)
    S=b.S();lo=S+V3(.02,-.57,.02);hi=b.c(.30,1.13,.09);c=L(lo,hi,t);th=nz([-.2,0,1]);q=G(c,th,(.3,.4,-1));two(e,q);return b.out(sym(q),sym(ponta(.26,-.62,30,h=.03,out=10,knee=[.5,-.6,.6]))),e
@ex('remada-unilateral-polia',118,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,.80,-.08),ax(X,14),twist=L(14,-14,t),neck=-8,nturn=L(-10,10,t));S=b.S();c=L(S+V3(-.06,-.12,.545),b.c(.25,1.12,.12),t);e.torre([.12,0,1.15],1.9,-Z);p=V3(.12,.92,1.04);e.polia(p,c+[0,0,.05]);e.cyl(c-Y*.06,c+Y*.06,.015,'borracha')
    return b.out([G(c,Y,(.25,-.4,-1)),plano(b.r(-.20,.97,.15),b.rd(.15,-1,.3),[.2,-.2,-1],[-.6,.3,-.6])],[pe(.12,-.34,10),mir(pe(.12,.26,8))]),e
@ex('encolhimento',150,10)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();b.p['shrug']=L(-2,20,t);S=b.S();c=V3(.285,S[1]-.605+.075*t,.02);q=G(c,Z,(.3,0,-1));two(e,q);return b.out(sym(q),ft),e
@ex('encolhimento-barra',150,10)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();b.p['shrug']=L(-2,20,t);S=b.S();c=V3(0,S[1]-.585+.075*t,.135);e.barra(c);return b.out(sym(G(c+[.27,0,0],-X,(.4,0,-1))),ft),e
@ex('remada-alta',32,8)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();S=b.S();c=V3(0,L(S[1]-.58,S[1]-.10,t),L(.14,.175,t));e.barra(c,half=.6,x0=.42,pl=(.115,));b.p['shrug']=8*t;return b.out(sym(G(c+[.15,0,0],-X,L([.6,0,-1],[1,.55,-.1],t))),ft),e
@ex('face-pull',138,10)
def _(g,t):
    b,ft=pe_firme(g,lean=-4,z=-.05);ft=[pe(.13,.12,8),mir(pe(.14,-.24,14))];b.p['pel'][1]=.895;e=Eq();S=b.S();c=L(V3(.05,S[1]+.03,S[2]+.545),V3(.24,S[1]+.16,.13),t);e.torre([0,0,1.10],2.0,-Z);p=V3(0,S[1]+.12,1.0);k=V3(0,c[1],c[2]+L(.10,.26,t));e.polia(p,k)
    for s in(-1,1): e.elastico([k,c*[s,1,1]+[0,0,-.0]])
    return b.out(sym(G(c,L([-.2,.0,-1],[-.5,.5,-.7],t) if False else nz(L([0,1,-.3],[-.1,.6,-1],t)),L([.8,-.3,-.3],[1,.05,-.5],t))),ft),e
# ---- lombar
@ex('hiperextensao',112,14)
def _(g,t):
    e=Eq();d=nz([0,1,.80]);H=V3(0,.90,.0);A=H-d*.85;b=Bd(g,H,ax(X,L(118,40,t)),flex=L(14,-4,t),neck=L(10,-10,t));R=ax(X,40)
    e.box(H+V3(0,-.13,.09)-d*.10,(.40,.26,.08),ax(X,39));p=H+V3(0,-.17,.14)-d*.1;e.tube([p,[0,.05,.30]],.026,'quadro');fp=A+V3(0,-.03,.02);e.box(fp+V3(0,-.075,.09),(.44,.03,.30),ax(X,39-0),m='quadro');e.rolo(A+V3(0,.065,-.082),w=.42,r=.05);e.box([0,.03,-.15],(.5,.06,1.1),m='quadro',r=.012);e.cyl(fp+V3(0,-.08,.05),[0,.05,-.40],.026,'quadro')
    f=dict(ankle=A+V3(.11,0,0),toe=nz([0,-.55,1]),up=nz([0,1,.55]),knee=[0,-.6,1])
    H_=[dict(wrist=b.c(s*.10,1.30,.19),dir=b.cd(-s*.8,.62,0),palm=b.cd(0,0,-1),elbow=b.cd(s*.9,-.7,.2),curl=.1) for s in(1,-1)];H_[0]['wrist']=b.c(.085,1.27,.175);H_[1]['wrist']=b.c(-.085,1.30,.205);return b.out(H_,sym(f)),e
@ex('superman',72,12)
def _(g,t):
    e=Eq();b=Bd(g,(0,.15,0),ax(X,L(90,84,t)),flex=L(0,-24,t),neck=L(0,-16,t));S=b.S();w=S+V3(.03,L(-.05,.14,t),.53);return b.out(sym(plano(w,nz([-.05,.2*t,1]),[0,-1,0],[1,-.1,0])),sym(b.leg(L(-1,-16,t),2,abd=5,foot=65))),e
@ex('perdigueiro',70,12)
def _(g,t):
    e=Eq();b=Bd(g,(0,.51,0),ax(X,84),neck=-14);S=b.S();w=V3(.19,.078,S[2]-.03);h=plano(w,[0,0,1],[0,-1,0],[.4,0,-1]);k=dict(ankle=V3(.108,.055,-.44),toe=nz([0,-.12,-1]),up=nz([0,-1,.12]),knee=[0,-.6,1])
    tk=min(1,t*1.0);u=L(w,S+V3(.02,.05,.54),tk);u[1]+=.10*np.sin(np.pi*tk);ha=plano(u,nz(L([0,0,1],[0,.05,1],tk)),nz(L([0,-1,0],[-.6,-.8,0],tk)),[.6,-.8,-.3]);ha['curl']=.06
    f2=b.leg(L(84,-4,tk),L(90,4,tk),g=-1,foot=L(60,10,tk));kk=min(1,tk*3);f1=mir(k);f2={q:np.asarray(f1[q])*(1-kk)+np.asarray(f2[q])*kk for q in f1};return b.out([ha,mir(h)],[k,f2]),e
def terra(g,t,y0,z0,l0,x=.13,out=12,gw=.27,bar_y=.215,e_=None,tipo='barra',kfl=0,fl=4):
    e=Eq();b=Bd(g,(0,L(y0,ST if x<.3 else .875,t),L(z0,0,t)),ax(X,L(l0,0,t)),flex=L(fl,0,t),neck=L(-l0*.45,0,t));S=b.S();c=V3(0,max(bar_y,S[1]-L(.58,.585,t)),L(.085,.135,t))
    if tipo=='barra': e.barra(c,x0=.60);H=sym(G(c+[gw,0,0],-X,(.6,0,-1)))
    elif tipo=='halter': q=G(c+[.20,0,.0],nz([-1,0,.35]),(.6,0,-1));two(e,q);H=sym(q)
    return b.out(H,sym(pe(x,0,out))),e
ex('levantamento-terra',128,12)(lambda g,t:terra(g,t,.62,-.27,60));ex('stiff',118,12)(lambda g,t:terra(g,1-t,.84,-.26,76,x=.11,out=8,bar_y=.30))
ex('levantamento-terra-romeno',118,12)(lambda g,t:terra(g,1-t,.78,-.29,64,x=.11,out=8,bar_y=.42));ex('stiff-halteres',118,12)(lambda g,t:terra(g,1-t,.84,-.26,74,x=.11,out=8,bar_y=.28,tipo='halter'))
ex('levantamento-terra-sumo',32,9)(lambda g,t:terra(g,t,.60,-.19,48,x=.40,out=38,gw=.15))
@ex('bom-dia',115,12)
def _(g,t):
    e=Eq();b=Bd(g,(0,L(ST,.86,t),L(0,-.25,t)),ax(X,L(2,68,t)),flex=3,neck=L(0,-25,t));c=b.c(0,1.475,-.105);e.barra(c,half=.84,x0=.62,pl=(.15,));return b.out(sym(G(c+[.38,0,0],-X,b.cd(.3,-1,-.5),dir=b.cd(-.1,1,-.1))),sym(pe(.14,0,10))),e
