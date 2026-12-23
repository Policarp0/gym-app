"""Aparelhos em primitivas e ajudantes de pose."""
import numpy as np
from rig import *
V3=lambda *a:np.array(a,float)
def L(a,b,t): return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def mir(d): return {k:(np.asarray(v,float)*[-1,1,1] if k in('grip','wrist','thumb','elbow','dir','palm','ankle','ball','toe','up','knee') else v) for k,v in d.items()}
def sym(d): return [d,mir(d)]
class Eq:
    def __init__(s): s.p={};s.fit=[]
    def add(s,m,V,F,fit=True):
        l=s.p.setdefault(m,[[],[],0]);l[0].append(V);l[1]+=[[i+l[2] for i in f] for f in F];l[2]+=len(V)
        if fit: s.fit.append(V)
    def cyl(s,a,b,r,m='aco',r2=None,bev=None,n=22,fit=True):
        a=np.asarray(a,float);b=np.asarray(b,float);d=b-a;h=np.linalg.norm(d);d=d/(h+1e-9);bev=min(r*.25,h*.3,.008) if bev is None else bev
        u=nz(np.cross(d,[.123,.9,.41] if abs(d[1])<.9 else [1,.1,.2]));w=np.cross(d,u);r2=r if r2 is None else r2
        t=np.linspace(0,2*np.pi,n,endpoint=False);c=np.outer(np.cos(t),u)+np.outer(np.sin(t),w)
        V=np.concatenate([a+c*(r-bev),a+d*bev+c*r,b-d*bev+c*r2,b+c*(r2-bev)])
        F=[[k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i] for k in range(3) for i in range(n)]+[list(range(n))[::-1],[3*n+i for i in range(n)]]
        s.add(m,V,F,fit)
    def box(s,c,size,R=None,m='estofado',r=None,fit=True):
        h=np.asarray(size,float)/2;r=min(.022,h.min()*.9) if r is None else r;R=np.eye(3) if R is None else R
        V=[];F=[];
        for a in range(3):
            for sg in(-1,1):
                b_,c_=(a+1)%3,(a+2)%3;g=lambda k:[-h[k],-h[k]+.3*r,-h[k]+r,h[k]-r,h[k]-.3*r,h[k]]
                o=len(V)
                for i in g(b_):
                    for j in g(c_):
                        p=np.zeros(3);p[a]=sg*h[a];p[b_]=i;p[c_]=j;q=np.clip(p,-(h-r),h-r);d=p-q;V.append(q+d/(np.linalg.norm(d)+1e-12)*r)
                for i in range(5):
                    for j in range(5):
                        f=[o+i*6+j,o+(i+1)*6+j,o+(i+1)*6+j+1,o+i*6+j+1];F.append(f if sg>0 else f[::-1])
        s.add(m,np.array(V)@R.T+np.asarray(c,float),F,fit)
    def ball(s,c,r,m='ferro',sc=(1,1,1),R=None):
        n=18;V=[];F=[];R=np.eye(3) if R is None else R
        for i in range(n+1):
            for j in range(n*2): a=np.pi*i/n;b=np.pi*j/n;V.append([np.sin(a)*np.cos(b),np.cos(a),np.sin(a)*np.sin(b)])
        for i in range(n):
            for j in range(n*2): k=(j+1)%(2*n);F.append([i*2*n+j,i*2*n+k,(i+1)*2*n+k,(i+1)*2*n+j])
        s.add(m,(np.array(V)*r*np.array(sc))@R.T+np.asarray(c,float),F)
    def tube(s,pts,r,m='aco',fit=True):
        for a,b in zip(pts[:-1],pts[1:]): s.cyl(a,b,r,m,bev=0,n=14,fit=fit)
        for p in pts[1:-1]: s.ball(p,r,m) if r>.012 else None
    # compostos
    def barra(s,c,a=X,half=.86,pl=(.21,),x0=.62,r=.0135):
        c=np.asarray(c,float);a=nz(a);s.cyl(c-a*half,c+a*half,r,'aco')
        for g in(-1,1):
            x=x0;s.cyl(c+g*a*(x-.03),c+g*a*x,.03,'aco')
            for R in pl: 
                s.cyl(c+g*a*x,c+g*a*(x+.05),R,'ferro',bev=.012,n=40);s.cyl(c+g*a*(x+.046),c+g*a*(x+.054),R*.62,'quadro',n=40);x+=.055
            s.cyl(c+g*a*x,c+g*a*half,.022,'aco')
    def halter(s,c,a,sz=1.):
        c=np.asarray(c,float);a=nz(a);s.cyl(c-a*.07,c+a*.07,.0145,'aco')
        for g in(-1,1): s.cyl(c+g*a*.062,c+g*a*(.062+.07*sz),.053*sz,'ferro',bev=.012,n=28);s.cyl(c+g*a*(.062+.068*sz),c+g*a*(.062+.074*sz),.034*sz,'quadro',n=28)
    def anilha(s,c,a,R=.2):
        c=np.asarray(c,float);a=nz(a);s.cyl(c-a*.022,c+a*.022,R,'ferro',bev=.012,n=44)
        for g in(-1,1): s.cyl(c+g*a*.02,c+g*a*.026,R*.62,'quadro',n=44);s.cyl(c+g*a*.024,c+g*a*.03,.03,'aco')
    def kb(s,c,a,dn):
        """alça em c, eixo da alça a, bola na direção dn"""
        c=np.asarray(c,float);a=nz(a);dn=nz(dn-np.dot(dn,a)*a)
        s.tube([c+dn*.10-a*.075,c+dn*.045-a*.072,c+dn*.008-a*.05,c,c+dn*.008+a*.05,c+dn*.045+a*.072,c+dn*.10+a*.075],.0145,'aco');s.ball(c+dn*.165,.092,'ferro')
    def pad(s,b,y0,y1,z=-.108,w=.28,th=.07,bone='r',m='estofado',x=0):
        f=b.r if bone=='r' else b.c;R=b.rot if bone=='r' else b.Rc
        s.box(f(x,(y0+y1)/2,z-th/2),(w,abs(y1-y0),th),R,m);return f(x,(y0+y1)/2,z-th)
    def perna(s,p,w=.4,m='quadro'):
        """pé de sustentação do ponto p até o chão"""
        p=np.asarray(p,float);s.cyl(p,[p[0],.03,p[2]],.026,m);s.box([p[0],.025,p[2]],(w,.05,.06),m=m,r=.012)
    def banco(s,h=.44,z0=-.80,z1=.22,w=.28,x=0):
        s.box([x,h-.035,(z0+z1)/2],(w,.07,z1-z0));s.box([x,h-.09,(z0+z1)/2],(.06,.05,(z1-z0)*.9),m='quadro',r=.01)
        for z in(z0+.14,z1-.12): s.perna([x,h-.09,z],.36)
    def torre(s,p,h=2.05,face=Z,pilha=True,w=.34):
        """coluna de polia; p no chão, face = direção do usuário"""
        p=np.asarray(p,float);f=nz(face);R=np.stack([np.cross(Y,f),Y,f],1);q=lambda x,y,z:p+R@V3(x,y,z)
        for g in(-1,1): s.box(q(g*w/2,h/2,0),(.05,h,.06),R,'quadro',r=.01)
        s.box(q(0,h-.02,0),(w+.05,.05,.07),R,'quadro',r=.01);s.box(q(0,.03,0),(w+.12,.06,.40),R,'quadro',r=.012)
        if pilha:
            for i in range(9): s.box(q(0,.12+i*.066,-.0),(w-.09,.056,.10),R,'ferro',r=.008)
            s.cyl(q(0,.7,0),q(0,h-.04,0),.006,'aco')
    def polia(s,p,q,m='cabo'):
        """roldana em p e cabo até q"""
        p=np.asarray(p,float);s.cyl(p-X*.014,p+X*.014,.045,'aco');s.cyl(p,q,.0055,m,bev=0,n=10)
    def elastico(s,pts): s.tube([np.asarray(p,float) for p in pts],.011,'borracha')
    def rolo(s,c,a=X,w=.4,r=.055): c=np.asarray(c,float);a=nz(a);s.cyl(c-a*w/2,c+a*w/2,r,'estofado',bev=.015,n=28)
ST=.916
class Bd:
    """corpo: posição da pélvis + coluna; c()/r() levam pontos do repouso para o mundo"""
    def __init__(s,rig,pel,rot=None,**k):
        s.g=rig;s.p=dict(pel=V3(*pel),rot=np.eye(3) if rot is None else rot,**k);s.rot=s.p['rot'];T=(s.rot,s.p['pel']-s.rot@rig.P0);R=s.rot
        s.Tr=T;fl,sd,tw=k.get('flex',0),k.get('side',0),k.get('twist',0)
        for n,q in zip(['spine05','spine04','spine03','spine02','spine01'],k.get('dist',[.22,.22,.2,.2,.16])):
            h=rig.B[n]['head'];w=T[0]@h+T[1];R=R@ax(Y,tw*q)@ax(Z,-sd*q)@ax(X,fl*q);T=(R,w-R@h)
        s.Tc=T;s.Rc=R
    def c(s,*v): return s.Tc[0]@s.g.rp(*v)+s.Tc[1]
    def r(s,*v): return s.Tr[0]@s.g.rp(*v)+s.Tr[1]
    def cd(s,*v): return s.Rc@V3(*v)
    def rd(s,*v): return s.rot@V3(*v)
    def S(s,g=1): return s.Tc[0]@(s.g.S0*[g,1,1])+s.Tc[1]
    def leg(s,hip,knee,abd=0,g=1,foot=0,rot=0):
        """perna livre por ângulos (graus); foot>0 = ponta do pé esticada; rot = joelho para fora"""
        A=ax(Z,g*abd)@ax(X,-hip)@ax(Y,g*rot);u=A@V3(0,-1,0);B=A@ax(X,knee);f=B@V3(0,-1,0);C=B@ax(X,foot)
        H=s.Tr[0]@V3(g*s.g.H0[0],s.g.H0[1],s.g.H0[2])+s.Tr[1];K=H+s.rd(*u)*s.g.ll[0]
        tw,uw=s.rd(*(C@Z)),s.rd(*(C@Y));return dict(ankle=s.g.chao(K+s.rd(*f)*s.g.ll[1],tw,uw),toe=tw,up=uw,knee=s.rd(*(A@Z)))
    def arm(s,up,flex,side=None,g=1,plane=None):
        """up: direção do braço (mundo); flex: cotovelo; plane: direção para onde o antebraço dobra. Devolve punho-alvo da pegada e polo."""
        u=nz(up);p=nz(plane if plane is not None else s.cd(0,0,1));p=nz(p-p@u*u);a=np.radians(flex)
        E=s.S(g)+u*s.g.la[0];f=u*np.cos(a)+p*np.sin(a)
        return dict(grip=E+f*(s.g.la[1]+.083),elbow=u*np.sin(a/2+.05)-p*np.cos(a/2+.05)+(-p*.0)),E,f
    def out(s,hands,feet,**k): return dict(s.p,hands=hands,feet=feet,**k)
def pe(x=.13,z=0,out=12,h=0,knee=None):
    a=np.radians(out);t=V3(np.sin(a),0,np.cos(a));d=dict(ankle=V3(x,.071+h,z),toe=t)
    if knee is not None: d['knee']=knee
    return d
def ponta(x,z,pitch,h=0,out=0,**k):
    """pé apoiado na ponta, calcanhar erguido 'pitch' graus"""
    R=ax(Y,out)@ax(X,pitch);return dict(ball=V3(x,.012+h+max(0,np.sin(np.radians(pitch)))*.055,z),toe=R@Z,up=R@Y,**k)
def G(grip,thumb,elbow=(.3,-1,-.4),**k): return dict(grip=np.asarray(grip,float),thumb=np.asarray(thumb,float),elbow=np.asarray(elbow,float),**k)
def solta(b,g=1,fw=.06): 
    return dict(wrist=b.S(g)+b.cd(g*.09,-.52,fw),dir=b.cd(0,-1,.12),palm=b.cd(-g,0,0),elbow=b.cd(g*.4,0,-1),curl=.3)
def plano(w,d,palm,elbow,curl=.06): return dict(wrist=np.asarray(w,float),dir=np.asarray(d,float),palm=np.asarray(palm,float),elbow=np.asarray(elbow,float),curl=curl)
