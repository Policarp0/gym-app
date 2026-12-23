from gerar import *
import meshoptimizer as mo, pickle
GAP=.032; ALT=dict(abdomen=.10,obliquos=.07,trapezio=.09,lombar=.08,antebracos=.07,adutores=.07); LARG=.24
f1,m1=cc(F,NB); f2,m2=cc(f1,m1.shape[0]); M=(m2@m1).tocsr(); n2=M.shape[0]
Wn=M@W
T2=np.concatenate([f2[:,[0,1,2]],f2[:,[0,2,3]]])
L=lap(f2,n2)
cab=grupo(['head','jaw','eye','levator','oculi','orbicularis','oris','risorius','special','temporalis','tongue'])
def molde(sexo):
    """Áreas dos músculos (FI) e da roupa (SH) em cada vértice, desenhadas sobre o corpo de cada sexo."""
    if sexo=='male': ref=referencia(); de=DEF
    else: ref=corpo('female',.38,FORMA_F); ref[:,1]-=(ref[:NB,1].min()+ref[:NB,1].max())/2; ref[:,2]-=.15; de=DEF_F
    rv=M@ref[:NB]; C=campos(ref,rv,Wn,de); K=list(C); D=np.stack([C[k] for k in K],1)
    FI=np.stack([np.minimum(D[:,i],(D[:,i]-np.max(np.delete(D,i,1),1))/2)-GAP for i in range(len(K))],1); FI=np.clip(FI,-.6,.6)
    for _ in range(5): FI=.4*FI+.6*(L@FI)
    if sexo=='female':  # bordas mais redondas; abdômen, quadríceps e trapézio perderiam as divisões
        g=[i for i,k in enumerate(K) if k not in('abdomen','quadriceps','trapezio')]
        for _ in range(6): FI[:,g]=.4*FI[:,g]+.6*(L@FI[:,g])
    # short neutro: da cintura baixa até o alto da coxa
    jq=ref[J['upperleg01.L']].mean(0); jj=ref[J['lowerleg01.L']].mean(0); dd=(jj-jq)/np.linalg.norm(jj-jq)
    ax_=np.c_[np.abs(rv[:,0]),rv[:,1:]]; tc=(ax_-jq)@dd; wb=Wn[:,grupo(BR)].sum(1)
    SH=np.minimum(1.02-rv[:,1],1.02-np.maximum(tc,0)); SH=np.minimum(SH,(.5-wb)*3)
    if sexo=='female':  # top: faixa no busto e alças
        faixa=np.minimum(rv[:,1]-2.78,3.95-rv[:,1]); alca=np.minimum(.11-np.abs(ax_[:,0]-.78),rv[:,1]-3.8)
        SH=np.maximum(SH,np.minimum(np.maximum(faixa,alca),(.42-wb)*2))
    for _ in range(4): SH=.4*SH+.6*(L@SH)
    return K,FI,SH
def simp(P,T,alvo,err):
    P32=P.astype(np.float32).copy(); idx=T.ravel().astype(np.uint32).copy(); dst=np.zeros_like(idx)
    n=mo.simplify(dst,idx,P32,target_index_count=int(alvo*3)//3*3,target_error=err,options=0)
    t=dst[:n].reshape(-1,3).astype(int); u,inv=np.unique(t,return_inverse=True); return u,inv.reshape(-1,3)
def esfera(nu,nv,f):
    """Malha fechada parametrizada por direção; f(dir)->pontos."""
    a=np.linspace(0,2*np.pi,nu+1)[:-1]; b=np.linspace(0,np.pi,nv+1); A,Bb=np.meshgrid(a,b); d=np.stack([np.sin(Bb)*np.sin(A),np.cos(Bb),np.sin(Bb)*np.cos(A)],-1).reshape(-1,3)
    T=[]; 
    for j in range(nv):
        for i in range(nu):
            p,q,r,s=j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+i,(j+1)*nu+(i+1)%nu
            if j>0: T.append((p,r,q))
            if j<nv-1: T.append((q,r,s))
    return f(d),np.array(T),d
def montar(sexo,musc,orc):
    K,FI,SH=molde(sexo); P=corpo(sexo,musc,FORMA_F if sexo=='female' else {}); q=P[:NB]; P[:,1]-=(q[:,1].min()+q[:,1].max())/2; P[:,2]-=.15
    # alisa detalhes que não interessam (seios, virilha, umbigo)
    L0=lap(F,NB); q=P[:NB].copy(); s=np.zeros(NB)
    for c,r,g in [(np.array([0,P[J['upperleg01.L']].mean(0)[1]-.9,.0]),1.0,.8)]:
        s=np.maximum(s,g*np.clip(1.4-np.linalg.norm(q-c,axis=1)/r,0,1))
    for _ in range(90): q=q+s[:,None]*(L0@q-q)
    for ponta in (8451,1779):  # troca a ponta do seio por uma superfície lisa, ajustada ao anel em volta
        c=q[ponta]; r=np.linalg.norm(q-c,axis=1); ex=np.array([1,0,0.]); T1=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]]); nn=normais(q,T1)
        perto=(r<1.0)&(q[:,2]>c[2]-1.0); w_=un(nn[perto&(r<.6)].mean(0)); u_=un(ex-w_*(ex@w_)); v_=np.cross(w_,u_); l=(q-c)@np.stack([u_,v_,w_],1)
        an=perto&(r>.42)&(r<.85); G=lambda l:np.c_[np.ones(len(l)),l[:,0],l[:,1],l[:,0]**2,l[:,0]*l[:,1],l[:,1]**2]
        k=np.linalg.lstsq(G(l[an]),l[an,2],rcond=None)[0]; b=np.clip((.62-r)/.22,0,1)*perto; b=b*b*(3-2*b)
        q=q+((G(l)@k-l[:,2])*b)[:,None]*w_
    ch=W[:,cab].sum(1)>.5; hv=q[ch]; hy0,hy1=hv[:,1].min(),hv[:,1].max(); hz=(hv[:,2].min()+hv[:,2].max())/2-.12
    R=M@q; R=R; N=normais(R,T2)
    puf=np.zeros(n2)
    for i,k in enumerate(K):
        u=np.clip(FI[:,i]/LARG,0,1); puf=np.maximum(puf,(1 if sexo=='male' else .8)*ALT.get(k,.11)*np.sqrt(1-(1-u)**2))
    Rp=R+N*puf[:,None]
    wh=Wn[:,cab].sum(1); TT=T2[(wh[T2]<.93).all(1)]
    out={}
    def poe(nome,P_,T_,X,alvo,err,cor=None):
        N_=normais(P_,T_); u,t=simp(P_,T_,alvo,err); w=X[u][:,:len(bn)]; o=np.argsort(-w,1)[:,:4]; v=np.take_along_axis(w,o,1); v/=v.sum(1,keepdims=True)
        out[nome]=dict(p=P_[u],n=N_[u],t=t,j=o,w=v,x=X[u][:,len(bn):])
    ext=np.c_[Wn,SH]
    mx=FI.max(1)
    p,t,_,X=corta(R,TT,-(mx-.03),ext); 
    p1,t1,_,X1=corta(p,t,X[:,-1],X); p0,t0,_,X0=corta(p,t,-X[:,-1],X)
    poe('base',p0,t0,X0,orc['base'],.004); poe('short',p1+normais(p1,t1)*.012,t1,X1,orc['short'],.004)
    for i,k in enumerate(K):
        p,t,_,X=corta(Rp,TT,FI[:,i],ext); 
        a=np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1).sum()/2
        poe(k,p,t,X,max(260,a*orc['dens']),.0035)
    # cabeça própria: manequim simpático
    H=(hy1-hy0); esc=1.06 if sexo=='male' else .97; c=np.array([0,hy0+H*.53,hz+.06]); ry=H*.53*esc; rx=H*.375*esc*(.98 if sexo=='male' else .95); rz=H*.44*esc
    def forma(d,f=1.):
        y=d[:,1]; k=np.where(y<0,1-(.20 if sexo=='male' else .27)*(-y)**1.6,1); return c+np.c_[np.sign(d[:,0])*np.abs(d[:,0])**.94*rx*k,y*ry,d[:,2]*rz*np.where((y<0)&(d[:,2]<0),1-.25*(-y)**1.5,1)*np.where(y<0,1-.10*(-y)**2,1)]*[f,f,f]
    wt=np.zeros(len(bn)); wt[bn.index('head')]=1
    def fixo(nome,p,t):
        n=normais(p,t); j=np.zeros((len(p),4),int); j[:,0]=bn.index('head'); w=np.zeros((len(p),4)); w[:,0]=1; o=out.get(nome)
        novo=dict(p=p,n=n,t=t,j=j,w=w)
        out[nome]=novo if o is None else dict(p=np.vstack([o['p'],p]),n=np.vstack([o['n'],n]),t=np.vstack([o['t'],t+len(o['p'])]),j=np.vstack([o['j'],j]),w=np.vstack([o['w'],w]))
    p,t,d=esfera(40,26,forma); fixo('cabeca',p,t)
    for s_ in(-1,1):
        p,t,_=esfera(14,10,lambda d:np.array([s_*rx*.985,c[1]-.06*ry,c[2]-.08])+d*[.10,.21,.15]); fixo('cabeca',p,t)
    def napele(dx,dy,off):  # ponto da face na direção frontal
        x,y=dx,dy; yy=y/ry; k=1-(.20 if sexo=='male' else .27)*np.maximum(-yy,0)**1.6; xx=np.clip(np.abs(x)/(rx*k),0,1); z=np.sqrt(np.maximum(1-yy**2-xx**2,0.01)); z=z*rz*(1-.10*np.maximum(-yy,0)**2); return np.array([c[0]+x,c[1]+y,c[2]+z+off])
    for s_ in(-1,1):
        o=napele(s_*rx*.40,-.02*ry,-.035); p,t,_=esfera(16,10,lambda d:o+d*[.088,.135,.07]); fixo('rosto',p,t)
        o2=o+np.array([.03,.055,.062]); p,t,_=esfera(8,6,lambda d:o2+d*[.028,.034,.02]); fixo('brilho',p,t)
        # sobrancelha
        A=[napele(s_*rx*(.27+.27*u),ry*(.20+.05*np.sin(u*np.pi)),.0) for u in np.linspace(0,1,7)]; fixo('rosto',*tubo(np.array(A),.030 if sexo=='male' else .02))
    A=[napele(rx*.30*u,-ry*(.40+.075*(1-u*u)),.0) for u in np.linspace(-1,1,13)]; fixo('rosto',*tubo(np.array(A),.024))
    o=napele(0,-ry*.17,-.01); p,t,_=esfera(14,10,lambda d:o+d*[.075,.085,.085]); fixo('cabeca',p,t)
    # cabelo: casca acima da linha do cabelo
    hp,ht,hd=esfera(72,44,lambda d:forma(d))
    front=hd[:,2]; lat=np.abs(hd[:,0])
    if sexo=='male': lim=np.interp(front,[-1,-.45,.0,.25,.6,1],[-.20,-.16,.06,.26,.50,.58])
    else: lim=np.interp(front,[-1,-.45,-.05,.2,.55,1],[-.50,-.42,-.18,.10,.50,.66])+.10*np.maximum(0,1-lat*2.6)*(front>0)
    fd=hd[:,1]-lim; esp=(.20 if sexo=='male' else .17)*np.sqrt(np.clip(fd/.35,0,1))
    if sexo=='male': esp=esp*(.55+1.0*np.clip(hd[:,1]-.1,0,1)*np.clip(hd[:,2]+.75,0,1.3))
    hp2=hp+normais(hp,ht)*esp[:,None]
    p,t,_,_=corta(hp2,ht,fd,np.zeros((len(hp2),1))); fixo('cabelo',p,t)
    if sexo=='female':
        o=c+np.array([0,ry*.80,-rz*.86]); p,t,_=esfera(22,16,lambda d:o+d*[.42,.40,.38]); fixo('cabelo',p,t)
        p,t=toro(c+np.array([0,ry*.66,-rz*.72]),np.array([0,.62,-.6]),.27,.075); fixo('elastico',p,t)
    return out,P
def tubo(A,r,m=8):
    P=[];T=[]
    for i,a in enumerate(A):
        tg=un(A[min(i+1,len(A)-1)]-A[max(i-1,0)]); n=un(np.cross(tg,[0,0,1])); b=np.cross(tg,n); k=.35 if i in(0,len(A)-1) else 1
        P+=[a+r*k*(np.cos(q)*n+np.sin(q)*b) for q in np.linspace(0,2*np.pi,m+1)[:-1]]
    for i in range(len(A)-1):
        for j in range(m): a,b,c,d=i*m+j,i*m+(j+1)%m,(i+1)*m+j,(i+1)*m+(j+1)%m; T+=[(a,b,c),(b,d,c)]
    for i0,s in((0,1),((len(A)-1)*m,-1)):
        for j in range(1,m-1): T.append((i0,i0+j+1,i0+j) if s>0 else (i0,i0+j,i0+j+1))
    return np.array(P),np.array(T)
def toro(c,e,R,r,m=24,k=10):
    e=un(e);a=un(np.cross(e,[1,0,0]));b=np.cross(e,a);P=[];T=[]
    for i in range(m):
        q=2*np.pi*i/m;d=np.cos(q)*a+np.sin(q)*b
        for j in range(k):
            h=2*np.pi*j/k;P.append(c+d*(R+r*np.cos(h))+e*r*np.sin(h))
            A,B_,C_,D_=i*k+j,i*k+(j+1)%k,((i+1)%m)*k+j,((i+1)%m)*k+(j+1)%k;T+=[(A,C_,B_),(B_,C_,D_)]
    return np.array(P),np.array(T)
def posa(o,P,g):
    """Aplica a pose do app (braços mais baixos) a uma malha com pesos."""
    p,n=o['p'].copy(),o['n'].copy()
    for lado,s in(('L',-1),('R',1)):
        G=np.isin(o['j'],grupo(BR,lado)); w=(o['w']*G).sum(1)[:,None]; c=P[J['upperarm01.'+lado]].mean(0); R=rot(np.array([0,0,1.]),s*g)
        p+=w*((o['p']-c)@R.T+c-o['p']); n+=w*(o['n']@R.T-o['n'])
    return p,n/np.linalg.norm(n,axis=1)[:,None]
ORC=dict(base=9000,short=1500,dens=190)
if __name__=='__main__':
    res={}
    for s,m in(('male',.8),('female',.38)):
        o,P=montar(s,m,ORC); res[s]=(o,P); print(s,'tri',sum(len(x['t']) for x in o.values()),'vert',sum(len(x['p']) for x in o.values()),{k:len(x['t']) for k,x in o.items()})
    pickle.dump(res,open('res.pkl','wb'))
