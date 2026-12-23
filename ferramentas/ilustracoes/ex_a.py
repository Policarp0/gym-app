from kit import *
EX={}
def ex(i,az=40,el=10,**k):
    def d(f): EX[i]=(f,dict(az=az,el=el,**k));return f
    return d
SUP=ax(X,-90);PRO=ax(X,90)
# ---------- deitado: supinos e crucifixos ----------
def deitado(g,ang=0,h=.44,pel=None):
    """ang: inclinação do encosto em graus"""
    b=Bd(g,pel or (0,h+.099,0),ax(X,-90+ang),neck=8 if ang<20 else 12);return b
def base_banco(e,b,ang,h=.44):
    if ang==0: e.banco(h)
    elif ang>0:
        e.pad(b,.97,1.80);e.box([0,h-.035,.10],(.30,.07,.36));e.box([0,h-.10,-.12],(.06,.05,.75),m='quadro',r=.01)
        for z in(-.48,.16): e.perna([0,h-.10,z],.36)
        e.cyl(b.r(0,1.45,-.21),[0,h-.1,-.42],.02,'quadro')
    else:
        e.pad(b,.80,1.80,z=-.108);p=b.r(0,.95,-.21);q=b.r(0,1.65,-.21);e.perna(p,.36);e.perna(q,.36)
def pernas_banco(b,ang):
    if ang>=0: return sym(pe(.24,.40+.02*(ang>0),18))
    return sym(b.leg(62,98,abd=8))
def supino(g,t,ang=0,gw=.36,tipo='barra',top=None):
    e=Eq();b=deitado(g,ang,pel=(0,.60,0) if ang<0 else None);S=b.S()
    lo=b.c(gw,1.31 if ang<=0 else 1.36,.175);hi=S+V3(0,.575,0)+V3(gw*.92-.209,-.02,-.0)
    if tipo=='halter': lo=b.c(.36,1.33,.13);hi=V3(.155,S[1]+.565,S[2])
    if gw<.25: lo=b.c(gw,1.25,.175);hi=S+V3(gw-.209,.58,0)
    c=L(hi,lo,t);el=L(b.cd(1,-.3,-.5),b.cd(1,-.55,-.7) if gw>.25 else b.cd(.35,-1,-.4),t)
    base_banco(e,b,ang)
    if ang<0:
        k=b.leg(62,98,abd=0);a=(np.asarray(k['ankle']))*[0,1,1]+b.rd(0,-.02,.10);e.rolo(a,w=.5);e.cyl(a*[0,1,1],b.r(0,.80,-.20),.022,'quadro')
    if tipo in('barra','smith'):
        cc=c*[0,1,1];e.barra(cc,x0=.60)
        if tipo=='smith': smith(e,cc[2])
        elif ang==0:
            for s in(-1,1): e.cyl([s*.50,.03,-.70],[s*.50,1.02,-.70],.024,'quadro');e.box([s*.50,1.04,-.67],(.04,.08,.09),m='quadro',r=.01);e.box([s*.50,.025,-.70],(.07,.05,.42),m='quadro',r=.01)
            e.cyl([-.5,.12,-.70],[.5,.12,-.70],.02,'quadro')
        th=[-1,0,0]
    else: th=nz([-1,0,.25]);e.halter(c,th);e.halter(c*[-1,1,1],th*[-1,1,1])
    return b.out(sym(G(c,th,el)),pernas_banco(b,ang),protr=L(6,-6,t)),e
def smith(e,z,h=2.1,w=.56):
    for s in(-1,1): e.box([s*w,h/2,z],(.05,h,.05),m='quadro',r=.01);e.box([s*w,.03,z],(.07,.06,.8),m='quadro',r=.01)
    e.box([0,h-.02,z],(2*w+.05,.05,.05),m='quadro',r=.01)
def _s(i,az=55,el=16,**k): ex(i,az,el)(lambda g,t:supino(g,t,**k))
_s('supino-reto-barra');_s('supino-reto-halteres',tipo='halter');_s('supino-inclinado-barra',ang=35);_s('supino-inclinado-halteres',ang=35,tipo='halter')
_s('supino-declinado',ang=-18);_s('supino-declinado-halteres',ang=-18,tipo='halter');_s('supino-smith',tipo='smith');_s('supino-fechado',gw=.17)
def crucifixo(g,t,ang=0,pol=False):
    e=Eq();b=deitado(g,ang);S=b.S();base_banco(e,b,ang)
    a=np.radians(L(6,84,t));u=V3(np.sin(a),np.cos(a),0);h,E,f=b.arm(u,L(12,26,t),plane=V3(-np.cos(a),np.sin(a),0))
    th=V3(0,0,-1);e.halter(h['grip'],th);e.halter(h['grip']*[-1,1,1],th)
    h.update(thumb=th);return b.out(sym(h),pernas_banco(b,ang)),e
ex('crucifixo-halteres',35,22)(lambda g,t:crucifixo(g,t));ex('crucifixo-inclinado',35,18)(lambda g,t:crucifixo(g,t,32))
@ex('pullover-halter',90,12)
def _(g,t):
    e=Eq();b=deitado(g);e.banco();a=np.radians(L(0,72,t));u=V3(-.0,np.cos(a),-np.sin(a));c=b.S()*[0,1,1]+u*.58
    e.halter(c+u*.075,u,1.15);return b.out(sym(G(c+[.035,0,0],V3(-.55,.0,0)+u*.0+V3(0,-u[2],u[1])*.6,V3(.7,0,.0)+V3(0,-u[2],u[1])*.8)),pernas_banco(b,0)),e
@ex('triceps-testa',70,14)
def _(g,t):
    e=Eq();b=deitado(g);e.banco();u=nz([-.08,1,-.18]);h,E,f=b.arm(u,L(6,112,t),plane=V3(0,0,-1));h['grip'][0]=.13
    e.barra(h['grip']*[0,1,1],half=.6,x0=.40,pl=(.115,));h.update(thumb=[-1,0,0],elbow=[.3,0,1]);return b.out(sym(h),pernas_banco(b,0)),e
@ex('triceps-testa-halteres',70,14)
def _(g,t):
    e=Eq();b=deitado(g);e.banco();u=nz([0,1,-.15]);h,E,f=b.arm(u,L(6,112,t),plane=V3(0,0,-1));th=np.cross(f,X);th=th*np.sign(th@V3(0,.4,-1)+1e-6)
    th=V3(0,f[2],-f[1]);e.halter(h['grip'],th);e.halter(h['grip']*[-1,1,1],th);h.update(thumb=th,elbow=[.2,0,1]);return b.out(sym(h),pernas_banco(b,0)),e
# ---------- em pé ----------
def pe_firme(g,lean=0,flex=0,y=ST,z=0,x=.13,out=12,**k):
    b=Bd(g,(0,y,z),ax(X,lean),flex=flex,**k);return b,sym(pe(x,0,out))
def rosca(g,t,tipo='barra',th='sup',gw=.20,b=None,ft=None,up=None,a0=12,a1=135):
    e=Eq()
    if b is None: b,ft=pe_firme(g)
    u=b.cd(.10,-1,L(.02,.14,t)) if up is None else up
    h,E,f=b.arm(u,L(a0,a1,t))
    if tipo in('barra','ez','polia'): h['grip'][0]=gw
    TH={'sup':X,'pro':-X}.get(th)
    if TH is None: TH=nz(np.cross(X,f));TH=TH if TH[2]*(1 if t<.5 else -1)>=0 or True else -TH
    h['thumb']=TH;h['grip'][0]=max(h['grip'][0],gw);return b,ft,h,e
@ex('rosca-direta',42,8)
def _(g,t): b,ft,h,e=rosca(g,t,gw=.23);e.barra(h['grip']*[0,1,1],half=.75,x0=.48,pl=(.15,));return b.out(sym(h),ft),e
@ex('rosca-inversa',42,8)
def _(g,t): b,ft,h,e=rosca(g,t,th='pro',gw=.22,a1=125);e.barra(h['grip']*[0,1,1],half=.7,x0=.46,pl=(.115,));return b.out(sym(h),ft),e
def meia(t): return min(1,max(0,t*2)),min(1,max(0,t*2-1))
@ex('rosca-alternada',38,8)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();H=[]
    for s,k in((1,t),(-1,0)):
        h,E,f=b.arm(b.cd(.12*s,-1,.04),L(8,132,k));h['grip'][0]=s*max(abs(h['grip'][0]),.27)
        th=nz(L([0,0,1],[s,0,.0],min(1,k*1.6)));th=nz(th-th@f*f);h['thumb']=th;e.halter(h['grip'],th);H.append(h)
    return b.out(H,ft),e
@ex('rosca-martelo',48,8)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();h,E,f=b.arm(b.cd(.12,-1,.04),L(8,130,t));th=nz(np.cross(X,f))*-1;th=V3(0,-f[2],f[1])*-1 if False else V3(0,f[2]*-1,f[1])*-1
    h['thumb']=th;h['grip'][0]=.27;e.halter(h['grip'],th);e.halter(h['grip']*[-1,1,1],th);return b.out(sym(h),ft),e
@ex('elevacao-lateral',18,8)
def _(g,t):
    b,ft=pe_firme(g,lean=4);e=Eq();a=np.radians(L(10,86,t));u=V3(np.sin(a),-np.cos(a),.16);h,E,f=b.arm(u,14);th=nz(np.cross(f,V3(-np.cos(a),-np.sin(a),0)));th=th*np.sign(th[2])
    h['thumb']=th;e.halter(h['grip'],th);e.halter(h['grip']*[-1,1,1],th*[-1,1,1]);return b.out(sym(h),ft),e
# ---------- agachamentos ----------
def agacha(g,t,y1=.50,z1=-.30,l0=3,l1=36,x=.17,out=20,fl=4,h=0,**k):
    b=Bd(g,(0,L(ST,y1,t)+h,L(-.01,z1,t)),ax(X,L(l0,l1,t)),flex=L(0,fl,t),neck=L(0,-22,t),**k)
    return b,sym(dict(pe(x,0,out,h),knee=V3(np.sin(np.radians(out+6)),0,np.cos(np.radians(out+6)))))
@ex('agachamento-livre',52,9)
def _(g,t):
    e=Eq();b,ft=agacha(g,t);c=b.c(0,1.475,-.105);e.barra(c,x0=.66,half=.9,pl=(.215,.17));gr=c+[.40,0,0]
    return b.out(sym(G(gr,-X,b.cd(.3,-1,-.5),dir=b.cd(-.1,1,-.1))),ft),e
@ex('levantamento-terra',58,9)
def _(g,t):
    e=Eq();b=Bd(g,(0,L(.62,ST,t),L(-.27,0,t)),ax(X,L(62,0,t)),flex=L(8,0,t),neck=L(-28,0,t));c=V3(0,L(.215,.80,t),L(.10,.13,t))
    e.barra(c,x0=.60,half=.86);return b.out(sym(G(c+[.27,0,0],-X,(.6,0,-1))),sym(pe(.13,0,12))),e
@ex('puxada-frontal',150,10)
def _(g,t):
    e=Eq();h=.52;b=Bd(g,(0,h+.10,0),ax(X,L(-4,-14,t)),neck=L(-14,-4,t));c=V3(0,L(1.70,1.18,t)+.0,L(.12,.19,t))
    e.box([0,h-.035,0],(.36,.07,.36));e.perna([0,h-.05,0],.4);e.torre([0,0,.62],2.15,-Z);top=V3(0,2.12,.16);e.cyl([0,2.12,.62],top,.022,'quadro')
    e.polia(top-[0,.03,0],c+[0,.03,0]);e.tube([c+[-.52,-.06,0],c+[-.40,0,0],c+[.40,0,0],c+[.52,-.06,0]],.014)
    e.rolo([0,h+.235,.30],w=.46);e.cyl([0,h+.2,.30],[0,h+.2,.62],.02,'quadro')
    return b.out(sym(G(c+[.38,0,0],-X,b.cd(.7,-1,-.25))),sym(pe(.2,.42,12))),e
@ex('flexao',62,14)
def _(g,t):
    e=Eq();a=L(17,3,t);R=ax(X,90-a);ank=V3(.09,.13,-.0);H=V3(0,.137+.90*np.sin(np.radians(a)),.885*np.cos(np.radians(a)))
    b=Bd(g,H,R,neck=-12);S=b.S();w=V3(.31,.035,1.33)
    f=dict(ball=V3(.09,.02,-.02),toe=nz([0,-1,.12]),up=nz([0,.12,1]),knee=b.rd(0,0,1));return b.out(sym(plano(w,[-.12,0,1],[0,-1,0],[.75,.35,-.65])),sym(f)),e
@ex('leg-press',72,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,.42,0),ax(X,-52),flex=8,neck=14);d=nz([0,1,1]);q=np.array([0,1,-1])/2**.5;P=V3(0,.42,0)+d*L(.95,.60,t)+q*-.02
    e.pad(b,.98,1.82,w=.46);e.box(b.r(0,.90,-.17)+[0,-.02,.0],(.46,.07,.30),ax(X,-10));R=ax(X,-45)
    e.box(P+d*.10,(.62,.52,.04),ax(X,45)@ax(X,0),m='quadro',r=.012)
    for s in(-1,1):
        e.cyl(V3(s*.42,.06,.12),V3(s*.42,.06,.12)+d*1.75,.026,'quadro');e.anilha(P+d*.22+[s*.40,0,0],X,.19);e.box([s*.42,.03,.15],(.08,.06,.6),m='quadro',r=.01);e.cyl(V3(s*.42,.06,.12)+d*1.7,[s*.42,.03,1.36],.024,'quadro')
        e.cyl([s*.25,.38,.05],[s*.25,.52,.06],.014)
    e.box([0,.03,-.3],(.5,.06,.9),m='quadro',r=.01);e.cyl([-.42,.06,.2],[.42,.06,.2],.022,'quadro');e.cyl([0,.05,-.25],b.r(0,1.3,-.2),.026,'quadro');e.cyl(P+d*.22+V3(-.4,0,0),P+d*.22+V3(.4,0,0),.02,'aco')
    f=dict(ankle=P+V3(.16,0,0)-q*.06,toe=nz(q+V3(.18,0,0)),up=-d,knee=nz(q+V3(.35,0,0)));return b.out(sym(G([.25,.48,.055],Y,(.6,-.3,-1))),sym(f)),e
