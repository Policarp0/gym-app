from ex_b import *
EX={}
def ex(i,az=40,el=10,**k):
    def d(f): EX[i]=(f,dict(az=az,el=el,**k));return f
    return d
# ===== ombros
def desenv(g,t,tipo):
    e=Eq();b=sentado(g,.46,-6);assento(e,.46,.04,(1.0,1.60),b);S=b.S();gw=.34 if tipo=='barra' else .41
    lo=V3(gw,S[1]+(.04 if tipo=='barra' else .09),S[2]+(.17 if tipo=='barra' else .06));hi=V3({'barra':.31,'halter':.19,'arnold':.19}.get(tipo,.28),S[1]+.575,S[2]+.03);c=L(lo,hi,t);el=L([.7,-1,.25],[1,-.3,.1],t);ft=SENT(.2,.44)
    if tipo=='barra': e.barra(c*[0,1,1],half=.80,x0=.56,pl=(.16,));H=sym(G(c,-X,el))
    elif tipo=='halter': q=G(c,nz([-1,0,.15]),el);two(e,q);H=sym(q)
    elif tipo=='kb': q=G(c,nz([-1,0,.3]),el);H=sym(q);[e.kb(q['grip']*[s,1,1],q['thumb']*[s,1,1],nz([s*.35,-.55,-.55])) for s in(-1,1)]
    elif tipo=='arnold':
        lo=V3(.145,S[1]+.02,S[2]+.27);k=min(1,t*1.5);c=L(lo,hi,t)+V3(.16,0,0)*np.sin(np.pi*t);th=nz(L([1,0,.1],[-1,0,.15],k)+V3(0,0,1.0)*np.sin(np.pi*k)*.9);q=G(c,th,L([.15,-1,.35],[1,-.3,.1],t));two(e,q);H=sym(q)
    elif tipo=='maquina':
        q=G(c,-X,el);H=sym(q)
        for s in(-1,1): p=c*[s,1,1];e.cyl(p-X*s*.07,p+X*s*.09,.016,'borracha');e.tube([p+X*s*.09,V3(s*.44,c[1]-.02,-.10),V3(s*.40,1.15,-.52)],.022,'quadro')
        e.torre([0,0,-.62],1.75,Z,w=.42);e.box([0,1.12,-.54],(.86,.06,.06),m='quadro',r=.01)
    return b.out(H,ft),e
for i,k in(('desenvolvimento-barra','barra'),('desenvolvimento-halteres','halter'),('desenvolvimento-maquina','maquina'),('arnold-press','arnold')): ex(i,36,10)(lambda g,t,k=k:desenv(g,t,k))
@ex('desenvolvimento-militar',34,8)
def _(g,t):
    e=Eq();b,ft=pe_firme(g,lean=-2);S=b.S();c=V3(0,L(S[1]+.02,S[1]+.575,t),L(.17,.03,t));e.barra(c,half=.82,x0=.58,pl=(.18,));return b.out(sym(G(c+[.30,0,0],-X,L([.5,-1,.3],[1,-.3,.1],t))),ft),e
@ex('desenvolvimento-kettlebell',34,8)
def _(g,t):
    e=Eq();b,ft=pe_firme(g,side=0);S=b.S();c=L(V3(.17,S[1]-.02,.19),V3(.23,S[1]+.575,.02),t);th=nz(L([-.2,0,-1],[-1,0,.1],t));e.kb(c,th,nz(L([1,-.6,-.1],[.25,-.45,-.8],t)));return b.out([G(c,th,L([.3,-1,.1],[1,-.2,.1],t)),solta(b,-1)],ft),e
@ex('elevacao-frontal',55,8)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();a=np.radians(L(6,92,t));h,E,f=b.arm(V3(.02,-np.cos(a),np.sin(a)),8);h['thumb']=-X;h['grip'][0]=.2;h['elbow']=[1,0,-.2];two(e,h);return b.out(sym(h),ft),e
@ex('elevacao-frontal-anilha',50,8)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();a=np.radians(L(8,94,t));u=V3(0,-np.cos(a),np.sin(a));c=b.S()*[0,1,1]+u*.545;c[2]=max(c[2],.17);e.anilha(c+u*.0,X*0+np.cross(X,u),.17);th=nz(np.cross(X,np.cross(X,u))*-1);return b.out(sym(G(c+[.165,0,0],-u*1.,(1,-.3,-.3),dir=u*.3+np.cross(X,u)*-0+V3(-.2,0,0)+u)) if False else sym(dict(grip=c+[.172,0,0],thumb=nz(np.cross(X,u))*np.sign(np.cross(X,u)[1]+.3) ,elbow=V3(1,-.4,-.2))),ft),e
@ex('elevacao-frontal-polia',60,8)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();a=np.radians(L(8,92,t));u=V3(0,-np.cos(a),np.sin(a));c=b.S()*[0,1,1]+u*.585;c[2]=max(c[2],.13);e.cyl(c-X*.24,c+X*.24,.0145);e.torre([0,0,-.62],1.9,Z);p=V3(0,.10,-.50);e.polia(p,c);
    return b.out(sym(G(c+[.17,0,0],-X,(1,-.1,-.2))),sym(pe(.17,0,12))),e
@ex('elevacao-lateral-polia',15,8)
def _(g,t):
    b,ft=pe_firme(g,lean=3);e=Eq();a=np.radians(L(-4,86,t));h,E,f=b.arm(V3(np.sin(a),-np.cos(a),.22),12);h['thumb']=perp(f,[0,.3,1]);h['elbow']=[.3,.3,-1];q=h['grip'];e.cyl(q-h['thumb']*.06,q+h['thumb']*.06,.015,'borracha');e.torre([-.86,0,.06],1.9,X,w=.28);e.polia([-.76,.10,.12],q)
    return b.out([h,solta(b,-1)],ft),e
@ex('elevacao-lateral-maquina',25,10)
def _(g,t):
    e=Eq();b=sentado(g,.50,-2);assento(e,.50,.04,(1.0,1.60),b);a=np.radians(L(10,84,t));u=V3(np.sin(a),-np.cos(a),.05);S=b.S();h,E,f=b.arm(u,88,plane=Z);h['thumb']=perp(f,[-.3,1,0] if t<.0 else V3(-np.cos(a),-np.sin(a),0)*-1);h['elbow']=u-V3(0,0,.6)
    for s in(-1,1):
        E_=(S+u*.20)*[s,1,1];n=V3(s*np.cos(a),np.sin(a),0);e.rolo(E_+n*.095,Z,.17,.045);p=V3(s*.235,S[1]+.02,-.30);e.tube([E_+n*.095-Z*.06,V3(*(E_+n*.095)[:2],-.30),p],.02,'quadro')
    e.box([0,S[1]+.02,-.34],(.60,.07,.07),m='quadro',r=.01);e.torre([0,0,-.52],1.7,Z,w=.42);return b.out(sym(h),SENT(.2,.44)),e
@ex('elevacao-lateral-elastico',18,8)
def _(g,t):
    b,ft=pe_firme(g);e=Eq();a=np.radians(L(12,86,t));h,E,f=b.arm(V3(np.sin(a),-np.cos(a),.14),12);h['thumb']=perp(f,[0,0,1]);h['elbow']=[.3,.2,-1]
    for s in(-1,1): q=h['grip']*[s,1,1];e.elastico([q-Z*.06,q+Z*.06]);e.elastico([q,[s*.12,.012,.06]])
    e.elastico([[-.12,.012,.06],[.12,.012,.06]]);return b.out(sym(h),ft),e
@ex('crucifixo-inverso',150,16)
def _(g,t):
    e=Eq();b=Bd(g,(0,.83,-.16),ax(X,62),flex=2,neck=-30);S=b.S();a=np.radians(L(4,84,t));u=V3(np.sin(a),-np.cos(a),.12);h,E,f=b.arm(u,18,plane=V3(-np.cos(a),-np.sin(a),.4));h['thumb']=perp(f,[0,0,1]);h['elbow']=V3(np.cos(a),np.sin(a),-.4);two(e,h);return b.out(sym(h),sym(pe(.15,0,10))),e
# ===== bíceps
@ex('rosca-polia',50,8)
def _(g,t):
    b,ft,h,e=rosca(g,t,gw=.19);c=h['grip']*[0,1,1];e.cyl(c-X*.27,c+X*.27,.0145);e.torre([0,0,.86],1.9,-Z);e.polia([0,.12,.76],c);return b.out(sym(h),ft),e
@ex('rosca-elastico',40,8)
def _(g,t):
    b,ft,h,e=rosca(g,t,gw=.24)
    for s in(-1,1): q=h['grip']*[s,1,1];e.elastico([q-X*.06,q+X*.06]);e.elastico([q,[s*.13,.012,.07]])
    e.elastico([[-.13,.012,.07],[.13,.012,.07]]);return b.out(sym(h),ft),e
def scott(g,t,maq=False):
    e=Eq();h=.50;b=Bd(g,(0,h+.10,-.05),ax(X,14),flex=8,neck=-6);S=b.S();u=nz([0,-.76,.65]);c_=S+u*.17;e.box([0,h-.035,-.05],(.36,.07,.34));e.perna([0,h-.05,-.05],.4)
    R=ax(X,-90+np.degrees(np.arctan2(.65,.76))) ;n=nz([0,-.65,-.76]);R=np.stack([X,-u,np.cross(X,-u)],1);e.box((S*[0,1,1])+u*.21+nz([0,-.65,-.76])*.095,(.52,.34,.07),R);p=(S*[0,1,1])+u*.24+n*.12;e.tube([p,[0,.05,p[2]+.12]],.028,'quadro');e.box([0,.03,.15],(.07,.06,.9),m='quadro',r=.01)
    q,E,f=b.arm(u,L(12,122,t),plane=nz([0,.65,.76]));q['grip'][0]=.17;q['thumb']=X;c=q['grip']*[0,1,1]
    if maq:
        e.cyl(c-X*.25,c+X*.25,.015,'borracha');Ey=E*[0,1,1]
        for s in(-1,1): e.tube([c+[s*.25,0,0],Ey+[s*.34,0,0]],.02,'quadro');e.cyl(Ey+[s*.30,0,0],Ey+[s*.38,0,0],.04,'quadro')
        for s in(-1,1): e.tube([Ey+[s*.36,0,0],[s*.30,.05,.62]],.022,'quadro')
        e.torre([0,0,.74],1.35,-Z,w=.42)
    else: e.barra(c,half=.6,x0=.40,pl=(.12,))
    return b.out(sym(q),SENT(.24,.30,16)),e
ex('rosca-scott',52,12)(lambda g,t:scott(g,t));ex('rosca-maquina',45,14)(lambda g,t:scott(g,t,True))
@ex('rosca-concentrada',32,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,.56,-.05),ax(X,36),flex=14,neck=8,twist=-8);e.banco(.44,-.62,.16,w=.28);S=b.S();E=V3(.20,.54,.34);u=nz(E-S);q,E_,f=b.arm(u,L(10,118,t),plane=nz([-.75,.25,.35]));q['thumb']=perp(f,L([-.2,0,1],[.6,.8,.5],t));e.halter(q['grip'],q['thumb']);ft=[pe(.33,.30,28),mir(pe(.33,.30,28))]
    return b.out([q,dict(wrist=V3(-.27,.60,.27),dir=nz([.3,-.7,.6]),palm=nz([.2,-.8,-.5]),elbow=[-.8,.2,-.4],curl=.2)],ft),e
@ex('rosca-inclinada',62,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,.575,0),ax(X,-38),neck=16);base_banco(e,b,52);q,E,f=b.arm(nz([.12,-1,-.06]),L(8,130,t),plane=Z);q['grip'][0]=max(q['grip'][0],.27);q['thumb']=nz([1,0,.1]);two(e,q);return b.out(sym(q),SENT(.2,.44)),e
@ex('rosca-spider',60,12)
def _(g,t):
    e=Eq();b=Bd(g,(0,.62,-.30),ax(X,52),neck=-22);e.box(b.r(0,1.20,.19),(.28,.62,.07),b.rot);p=b.r(0,1.2,.22);e.cyl(p,[0,.03,p[2]+.06],.026,'quadro');e.box([0,.025,p[2]+.05],(.4,.05,.06),m='quadro',r=.01);e.box([0,.42,-.16],(.28,.07,.26));e.perna([0,.40,-.16],.36);e.box([0,.35,.05],(.06,.05,.5),m='quadro',r=.01)
    q,E,f=b.arm([.02,-1,.10],L(8,126,t),plane=Z);q['grip'][0]=.19;q['thumb']=X;e.barra(q['grip']*[0,1,1],half=.6,x0=.40,pl=(.115,));return b.out(sym(q),sym(ponta(.26,-.62,30,h=.03,out=10,knee=[.5,-.6,.6]))),e
# ===== tríceps
def tpolia(g,t,k):
    b,ft=pe_firme(g,lean=12,y=.905,z=-.04);e=Eq();u=nz([.05,-1,.10]);q,E,f=b.arm(u,L(104,L(6,6,t),t),plane=Z);q['grip'][0]=x={'barra':.14,'corda':L(.05,.17,t)}[k];e.torre([0,0,.72],2.15,-Z);p=V3(0,2.0,.60);e.cyl([0,2.04,.72],p,.02,'quadro');c=q['grip']*[0,1,1]
    if k=='barra': q['thumb']=-X;e.cyl(c-X*.22,c+X*.22,.0145);e.polia(p,c)
    else:
        th=perp(f,[0,.3,1]) if t>.6 else perp(f,[0,1,.2]);th=perp(f,L([0,1,.0],[0,.1,1],t));q['thumb']=th;kn=c+nz(p-c)*L(.16,.24,t);e.polia(p,kn)
        for s in(-1,1): g_=q['grip']*[s,1,1];e.tube([kn,g_+th*.05,g_-th*.07],.012,'borracha');e.ball(g_-th*.075,.024,'borracha')
    return b.out(sym(q),ft),e
ex('triceps-polia',50,8)(lambda g,t:tpolia(g,t,'barra'));ex('triceps-corda',50,8)(lambda g,t:tpolia(g,t,'corda'))
@ex('triceps-frances',125,10)
def _(g,t):
    e=Eq();b=sentado(g,.46,-4);assento(e,.46,.04,(1.0,1.38),b);S=b.S();q,E,f=b.arm(nz([-.02,1,.16]),L(8,122,t),plane=nz([-.12,.0,-1]));c=q['grip']*[0,1,1];e.halter(c-f*[0,1,1]*-.075,nz(f*[0,1,1]),1.15);q.update(grip=c+[.035,0,0],thumb=nz(V3(-.35,0,0)-perp(f,[0,-f[2],f[1]])*1.0),elbow=L([.5,0,.6],[.25,.9,.6],t));return b.out(sym(q),SENT(.2,.44)),e
@ex('triceps-frances-polia',62,8)
def _(g,t):
    e=Eq();b,_=pe_firme(g,lean=16,y=.89);ft=[pe(.12,.20,8),mir(ponta(.13,-.36,30))];S=b.S();q,E,f=b.arm(nz([-.02,.72,.70]),L(112,8,t),plane=nz([0,.6,-.9]));q['grip'][0]=.06;c=q['grip']*[0,1,1];e.torre([0,0,-1.0],2.1,Z);p=V3(0,1.25,-.88);kn=c+nz(p-c)*.17;e.polia(p,kn);th=perp(f,[0,-.6,-1]) ;th=perp(f,V3(0,f[2],-f[1]));q['thumb']=-th if False else th
    for s in(-1,1): g_=q['grip']*[s,1,1];e.tube([kn,g_+th*.05,g_-th*.06],.012,'borracha')
    q['elbow']=[.4,.6,.6];return b.out(sym(q),ft),e
@ex('triceps-coice',72,10)
def _(g,t):
    e=Eq();b=Bd(g,(0,.83,-.16),ax(X,60),flex=2,neck=-26);u=nz([.06,.10,-1]);q,E,f=b.arm(u,L(92,6,t),plane=nz([0,-1,-.1]));th=perp(f,V3(0,-f[2],f[1]));th=perp(f,L([0,0,1],[0,-1,0],t));q['thumb']=th;two(e,q);q['elbow']=[.1,1,-.4];return b.out(sym(q),sym(pe(.15,0,10))),e
@ex('triceps-banco',58,10)
def _(g,t):
    e=Eq();e.box([0,.405,0],(1.0,.07,.28));[(e.cyl([s*.36,.03,0],[s*.36,.39,0],.024,'quadro'),e.box([s*.36,.025,0],(.06,.05,.36),m='quadro',r=.012)) for s in(-1,1)];b=Bd(g,(0,L(.50,.25,t),L(.24,.27,t)),ax(X,L(2,6,t)),neck=-4);w=V3(.24,.515,.03)
    f=dict(ankle=V3(.11,.075,1.02),toe=nz([.1,1,.35]),up=nz([0,.35,-1]),knee=[0,1,.2]);return b.out(sym(plano(w,[0,-.35,1],[0,-1,-.35],b.cd(.25,.2,-1),curl=.45)),sym(f)),e
@ex('mergulho-maquina',45,12)
def _(g,t):
    e=Eq();b=sentado(g,.50,4);assento(e,.50,.04,(1.0,1.60),b);S=b.S();c=V3(.27,L(S[1]-.27,S[1]-.565,t),L(.16,.12,t));q=G(c,Z,(.35,.1,-1),dir=[0,-1,.15])
    for s in(-1,1): p=c*[s,1,1];e.cyl(p-Z*.08,p+Z*.08,.016,'borracha');e.tube([p-Z*.08,V3(s*.34,c[1]+.02,-.25),V3(s*.30,.75,-.55)],.022,'quadro')
    e.box([0,.75,-.52],(.66,.06,.06),m='quadro',r=.01);e.torre([0,0,-.62],1.6,Z,w=.42);return b.out(sym(q),SENT(.2,.44)),e
# ===== antebraço
def punho(g,t,inv=False):
    e=Eq();e.banco(.44,-.62,.16);b=Bd(g,(0,.57,-.05),ax(X,34),flex=12,neck=4);w=V3(.15,.645,.47);a=L(-48,42,t) if not inv else L(-50,28,t);d=V3(0,np.sin(np.radians(a)),np.cos(np.radians(a)));th=X if not inv else -X;pm=np.cross(d,th);c=w+d*.088+pm*.03;e.barra(c*[0,1,1],half=.6,x0=.40,pl=(.10,));return b.out(sym(G(c,th,(.35,-.4,-1),dir=d)),sym(pe(.16,.40,6))),e
ex('rosca-punho',48,12)(lambda g,t:punho(g,t));ex('rosca-punho-inversa',48,12)(lambda g,t:punho(g,t,True))
@ex('caminhada-fazendeiro',42,8)
def _(g,t):
    e=Eq();b=Bd(g,(0,ST-.02,0),ax(X,2));S=b.S();q=G(S+V3(.075,-.60,.01),Z,(.3,0,-1));two(e,q);H=sym(q)
    p1,p2=pe(.10,.24,6),ponta(.10,-.30,34);sw=lambda a,b_,k:{n:np.asarray(a[n])*(1-k)+np.asarray(b_[n])*k for n in a}
    R=ax(X,34);an=p2['ball']-R@V3(0,-.06,.12);q2=dict(ankle=an,toe=R@Z,up=R@Y);A=sw(p1,q2,t) if False else None
    q1=dict(ankle=V3(.10,.071,.24),toe=V3(.1,0,1),up=Y);l=sw(q1,q2,t);r_=sw(q2,q1,t);r_['ankle']=r_['ankle']+V3(0,.09*np.sin(np.pi*t),0);return b.out(H,[l,mir(r_)]),e
