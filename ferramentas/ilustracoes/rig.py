"""Cinemática: pose descritiva (pélvis, coluna, alvos de mãos e pés) -> vértices posados."""
import numpy as np, scipy.sparse as sp
import os
def nz(v): v=np.asarray(v,float); return v/(np.linalg.norm(v)+1e-12)
def ax(axis,deg):
    a=nz(axis);t=np.radians(deg);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])
    return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def rotvec(R):
    c=np.clip((np.trace(R)-1)/2,-1,1);t=np.arccos(c)
    if t<1e-6: return np.array([1.,0,0]),0.
    if t>np.pi-1e-3:
        w,v=np.linalg.eigh((R+R.T)/2); return v[:,-1],np.degrees(t)
    return nz([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]]),np.degrees(t)
def slerp(A,B,k):
    a,t=rotvec(B@A.T); return ax(a,t*k)@A
def frame(d,n):
    d=nz(d);n=nz(n-np.dot(n,d)*d);return np.stack([d,n,np.cross(d,n)],1)
def swing(a,b):
    a=nz(a);b=nz(b);c=np.cross(a,b)
    if np.linalg.norm(c)<1e-6: return np.eye(3)
    return ax(c,np.degrees(np.arctan2(np.linalg.norm(c),a@b)))
M=np.diag([-1.,1,1])
X,Y,Z=np.eye(3)
class Rig:
    def __init__(s,sex='masculino'):
        from scipy.spatial import cKDTree
        d=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),f'dados/{sex}.npz'));lo=np.array([0,d['V'][:,1].min(),0])
        esc=1.
        if sex=='feminino':   # mesma altura de quadril do modelo masculino, para servir nos mesmos aparelhos
            m=np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'dados/masculino.npz'));q=lambda z:z['head'][list(z['bn']).index('upperleg01.L')][1]-z['V'][:,1].min();esc=q(m)/q(d)
        s.esc=esc;s.V=(d['V']-lo)*esc;s.F=d['F'];s.W=d['W'];s.piece=d['P'];s.names=list(d['names']);bn=list(d['bn']);hd=(d['head']-lo)*esc
        if sex=='feminino':   # braços 9% mais longos: alcançam as mesmas barras e pegadas
            for x in 'LR':
                br=[i for i,n in enumerate(bn) if n.endswith('.'+x) and any(k in n for k in('upperarm','lowerarm','wrist','metacarpal','finger'))];o=hd[bn.index('upperarm01.'+x)].copy()
                s.V=s.V+.09*s.W[:,br].sum(1)[:,None]*(s.V-o);hd[br]=o+1.09*(hd[br]-o)
        s.B={n:dict(parent=p or None,head=h) for n,p,h in zip(bn,d['par'],hd)};s.order=bn
        a,b_,c,e=[s.V[s.F[:,i]] for i in range(4)];fn=np.cross(c-a,e-b_);N=np.zeros_like(s.V)
        for i in range(4): np.add.at(N,s.F[:,i],fn)
        N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        # vizinhança por proximidade: liga as peças (músculos, short, base) para se deformarem juntas
        n=len(s.V);dd,ii=cKDTree(s.V).query(s.V,k=14);r=np.repeat(np.arange(n),13);q=ii[:,1:].ravel()
        ok=(dd[:,1:].ravel()<.035)&((s.W[r]*s.W[q]).sum(1)>.12)&((N[r]*N[q]).sum(1)>.1)
        A=sp.coo_matrix((np.ones(ok.sum()),(r[ok],q[ok])),(n,n)).tocsr();A=((A+A.T)>0).astype(float)
        D=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1));iso=sp.diags((np.asarray(A.sum(1)).ravel()==0)*.5);s.L=(.5*sp.eye(n)+.5*D@A+iso).tocsr()
        fin=[i for i,o in enumerate(s.order) if any(k in o for k in('finger','metacarpal','toe','head','jaw','special','eye','levator','orbic','oculi','risor','oris','tempor','tongue'))]
        s.mush=1-np.clip(s.W[:,fin].sum(1)*1.5,0,1)[:,None]
        s.sm=lambda x,k=14:_it(s.L,x,k);s.delta=s.V-s.sm(s.V)
        h=lambda k:s.B[k]['head'].copy()
        s.S0,s.E0,s.W0=h('upperarm01.L'),h('lowerarm01.L'),h('wrist.L')
        s.H0,s.K0,s.A0=h('upperleg01.L'),h('lowerleg01.L'),h('foot.L')
        s.P0=np.array([0,s.H0[1],s.H0[2]])
        s.d0=nz(h('finger3-1.L')-h('metacarpal2.L'))
        ac=h('finger5-1.L')-h('finger2-1.L');s.a0=-nz(ac-ac@s.d0*s.d0);s.m0=np.cross(s.d0,s.a0)
        s.la=(np.linalg.norm(s.E0-s.S0),np.linalg.norm(s.W0-s.E0));s.ll=(np.linalg.norm(s.K0-s.H0),np.linalg.norm(s.A0-s.K0))
        # medidas do rascunho -> medidas do avatar
        s.my=lambda y:np.interp(y,[0,.957,1.421,1.78],[0,s.H0[1],s.S0[1],s.V[:,1].max()]);s.mx=s.S0[0]/.209;s.mz=s.S0[2]-.018
        s.warn=[]
    def rp(s,x,y,z): return np.array([x*s.mx,s.my(y),z+s.mz])
    def chao(s,ank,toe,up):
        """sobe o tornozelo o necessário para a sola não atravessar o chão"""
        toe=nz(toe);up=np.asarray(up,float);up=nz(up-up@toe*toe);h=s.A0[1]-.004;y=min((toe*z-up*q)[1] for z,q in((-.055,h),(.15,h),(.205,h-.02)))
        ank=np.array(ank,float);ank[1]=max(ank[1],-y);return ank
    def ik(s,a,t,l,pole,name):
        d=t-a;D=np.linalg.norm(d);mx=(l[0]+l[1])*.9995
        if D>mx: 
            if D>mx+.012: s.warn.append(f'{name} fora de alcance {D-mx:.3f}')
            D=mx
        D=max(D,abs(l[0]-l[1])+.02)
        d=nz(d);c=(l[0]**2+D*D-l[1]**2)/(2*l[0]*D);c=np.clip(c,-1,1);p=np.asarray(pole,float);p=nz(p-p@d*d)
        e=a+d*l[0]*c+p*l[0]*np.sqrt(1-c*c);return e,a+d*D,p
    def pose(s,p):
        """p: pel(pos), rot(3x3) , flex/side/twist (graus), neck, hands[L,R], feet[L,R], shrug, protr"""
        s.warn=[];T={}
        Rr=np.asarray(p.get('rot',np.eye(3)));P=np.asarray(p['pel'],float)
        def put(n,R,piv0,piv): T[n]=(R,piv-R@piv0)
        def app(n,x): R,t=T[n];return R@x+t
        put('root',Rr,s.P0,P)
        fl,sd,tw=p.get('flex',0),p.get('side',0),p.get('twist',0)
        par='root';R=Rr
        dist=p.get('dist',[.22,.22,.2,.2,.16])
        for n,k in zip(['spine05','spine04','spine03','spine02','spine01'],dist):
            R=R@ax(Y,tw*k)@ax(Z,-sd*k)@ax(X,fl*k);h=s.B[n]['head'];put(n,R,h,app(par,h));par=n
        Rt=R;nk=p.get('neck',0);nt=p.get('nturn',0)
        for n,k in zip(['neck01','neck02','neck03','head'],[.2,.2,.25,.35]):
            R=R@ax(Y,nt*k)@ax(X,nk*k);h=s.B[n]['head'];put(n,R,h,app(par,h));par=n
        info={'chest':app('spine01',s.rp(0,1.38,.12)),'back':app('spine01',s.rp(0,1.38,-.12)),'neckb':app('spine01',s.rp(0,1.47,-.08)),'head':app('head',s.rp(0,1.68,.05)),'torso':Rt,'hip':P}
        for si,sfx in enumerate('LR'):
            m=(lambda v:np.asarray(v,float)) if si==0 else (lambda v:M@np.asarray(v,float))
            Rtm=Rt if si==0 else M@Rt@M; Rrm=Rr if si==0 else M@Rr@M
            loc={}
            def putL(n,R,a0,a):
                loc[n]=(R,a-R@a0)
            tapp=lambda n,x:m(app(n,m(x)))
            h=p['hands'][si]
            cl0=s.B['clavicle.L']['head'];cl=tapp('spine01',cl0)
            tgt=m(h.get('grip',h.get('wrist')))
            S=tapp('spine01',s.S0);u=Rtm.T@nz(tgt-S)
            el=np.degrees(np.arccos(np.clip(-u[1],-1,1)))
            up=np.clip((el-60)*.27,0,32)+h.get('shrug',p.get('shrug',0));fw=h.get('protr',p.get('protr',0))+np.clip(u[2],-1,1)*8*np.sin(np.radians(el))
            Rc=Rtm@ax(Z,up)@ax(Y,-fw);putL('clavicle',Rc,cl0,cl)
            S=Rc@(s.S0-cl0)+cl
            pole=m(h.get('elbow',[.3,-1,-.3]));W=tgt.copy();a=h.get('thumb')
            w_=list(s.warn)
            for it in range(12 if 'grip' in h else 1):
                E,Wc,pp=s.ik(S,W,s.la,pole,'mao'+sfx);f=nz(Wc-E)
                if 'grip' in h:
                    aa=nz(m(a));d=f-f@aa*aa
                    if 'dir' in h: d=m(h['dir']);d=d-d@aa*aa
                    d=nz(d);pm=np.cross(d,aa)
                    W=W*.4+.6*(tgt-d*h.get('gd',.088)-pm*h.get('gp',.03))
                else: d=nz(m(h['dir']));pm=nz(m(h['palm']));pm=nz(pm-pm@d*d);aa=np.cross(pm,d)
            s.warn=w_;E,Wc,pp=s.ik(S,W,s.la,pole,'mao'+sfx)
            u=nz(E-S);f=nz(Wc-E);u0=nz(s.E0-s.S0);f0=nz(s.W0-s.E0)
            nn=np.cross(u,-pp);Ru=frame(u,nn)@frame(u0,np.cross(u0,f0)).T
            Rf=frame(f,nn)@frame(f0,np.cross(u0,f0)).T
            Rh=np.stack([d,aa,np.cross(d,aa)],1)@np.stack([s.d0,s.a0,np.cross(s.d0,s.a0)],1).T
            sw=swing(Rtm@u0,u)@Rtm
            putL('shoulder01',slerp(Rc,sw,.35),s.B['shoulder01.L']['head'],Rc@(s.B['shoulder01.L']['head']-cl0)+cl)
            putL('upperarm01',slerp(sw,Ru,.45),s.S0,S);putL('upperarm02',Ru,s.S0,S)
            sf=swing(Rh@f0,f)@Rh   # mão levada ao eixo do antebraço: só torção
            putL('lowerarm01',slerp(Rf,sf,.3),s.E0,E);putL('lowerarm02',slerp(Rf,sf,.8),s.E0,E)
            putL('wrist',Rh,s.W0,Wc)
            wb=np.degrees(np.arccos(np.clip(d@f,-1,1)))
            if wb>75: s.warn.append(f'punho{sfx} {wb:.0f}')
            tq=rotvec(sf@Rf.T)[1]
            if tq>115: s.warn.append(f'torcao{sfx} {tq:.0f}')
            c=h.get('curl',1. if 'grip' in h else .12);th=h.get('thumbc',c)
            axc=np.cross(s.d0,s.m0)
            for i in (2,3,4,5):
                Rp=np.eye(3);q0=s.B[f'metacarpal{i-1}.L']['head'];putL(f'metacarpal{i-1}',Rh,s.W0,Wc)
                pt=f'metacarpal{i-1}'
                for j,g in ((1,62),(2,88),(3,50)):
                    n=f'finger{i}-{j}';h0=s.B[n+'.L']['head'];Rp=ax(axc,g*c)@Rp
                    R_,t_=loc[pt];putL(n,Rh@Rp,h0,R_@h0+t_);pt=n
            pt='wrist';hd=[s.B[f'finger1-{j}.L']['head'] for j in(1,2,3)];ds=[nz(hd[1]-hd[0]),nz(hd[2]-hd[1])];ds.append(ds[1])
            wr=[(.8,.35,.35),(.45,.9,.05),(-.05,1,-.35)]
            for j in (1,2,3):
                n=f'finger1-{j}';h0=hd[j-1];q=wr[j-1];al=nz(q[0]*s.m0+q[1]*s.d0+q[2]*s.a0);Rp=slerp(np.eye(3),swing(ds[j-1],al),min(1,th))
                R_,t_=loc[pt];putL(n,Rh@Rp,h0,R_@h0+t_);pt=n
            # pernas
            k=p['feet'][si];Ht=m(app('root',m(s.H0)));toe=nz(m(k.get('toe',[.18,0,1])));upv=nz(m(k.get('up',[0,1,0])))
            upv=nz(upv-upv@toe*toe);Rk=np.stack([toe,upv,np.cross(toe,upv)],1)@np.stack([Z,Y,np.cross(Z,Y)],1).T
            if 'ball' in k: An=m(k['ball'])-Rk@np.array([0,-.060,.12])
            else: An=s.chao(m(k['ankle']),toe,upv)
            kp=m(k.get('knee',k.get('toe',[.18,0,1])))
            K,An,pp=s.ik(Ht,An,s.ll,kp,'pe'+sfx)
            u=nz(K-Ht);f=nz(An-K);u0=nz(s.K0-s.H0);f0=nz(s.A0-s.K0)
            nn=np.cross(u,-pp);Ru=frame(u,nn)@frame(u0,np.cross(u0,-Z)).T;Rf=frame(f,nn)@frame(f0,np.cross(f0,-Z)).T
            putL('pelvis',Rrm,s.P0,m(P))
            sw=swing(Rrm@u0,u)@Rrm
            putL('upperleg01',slerp(Rrm,slerp(sw,Ru,.5),.75),s.H0,Ht);putL('upperleg02',Ru,s.K0,K)
            fs=swing(Rk@f0,f)@Rk
            putL('lowerleg01',slerp(Rf,fs,.15),s.K0,K);putL('lowerleg02',slerp(Rf,fs,.5),s.K0,K);putL('foot',Rk,s.A0,An)
            for n,(R_,t_) in loc.items():
                T[n+'.'+sfx]=(R_,t_) if si==0 else (M@R_@M,M@t_)
            info['S'+sfx],info['E'+sfx],info['W'+sfx],info['K'+sfx],info['A'+sfx],info['H'+sfx]=[m(v) for v in(S,E,Wc,K,An,Ht)]
            info['Rh'+sfx]=T['wrist.'+sfx][0]
        for n in s.order:
            if n not in T: T[n]=T[s.B[n]['parent']]
        Rs=np.stack([T[n][0] for n in s.order]);ts=np.stack([T[n][1] for n in s.order])
        BR=np.einsum('vb,bij->vij',s.W,Rs);v=np.einsum('vij,vj->vi',BR,s.V)+s.W@ts
        U,_,Vt=np.linalg.svd(BR);Rq=U@Vt
        v2=s.sm(v)+np.einsum('vij,vj->vi',Rq,s.delta)
        return v*(1-s.mush)+v2*s.mush,info
def _it(L,x,k):
    for _ in range(k): x=L@x
    return x
IDS=['peito','costas','trapezio','ombros','biceps','triceps','antebracos','abdomen','obliquos','lombar','gluteos','quadriceps','posteriores','adutores','panturrilhas']
