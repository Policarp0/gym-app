from mh import *
import scipy.sparse as sp, sys
J={b['name']:BM['joints'][b['head']] for b in BM['bones']}
bn=[b['name'] for b in BM['bones']]
NB=13380
# ---------- pesos
wo=B['wOff'].astype(int); W=np.zeros((NB,len(bn)))
for v in range(NB): W[v,B['wBone'][wo[v]:wo[v+1]]]=B['wVal'][wo[v]:wo[v+1]]
def grupo(pref,lado=None): return [i for i,n in enumerate(bn) if any(n.startswith(p) for p in pref) and (lado is None or n.endswith('.'+lado))]
BR=['upperarm','lowerarm','wrist','metacarpal','finger']
def rot(ax,g):
    a=np.radians(g);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def pose(P,g):
    """Abaixa os braços g graus (skinning linear)."""
    Q=P.copy()
    for lado,s in(('L',-1),('R',1)):
        w=W[:,grupo(BR,lado)].sum(1); c=P[J['upperarm01.'+lado]].mean(0)
        R=rot(np.array([0,0,1.]),s*g); alvo=(P[:NB]-c)@R.T+c
        Q[:NB]+=w[:,None]*(alvo-P[:NB])
        for n,idx in J.items():
            if n.endswith('.'+lado) and any(n.startswith(p) for p in BR): Q[idx]=(P[idx]-c)@R.T+c
    return Q
# ---------- subdivisão Catmull-Clark (esparsa, reaproveitada para posições e campos)
def cc(F,n):
    m=len(F); e=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2); es=np.sort(e,1)
    E,inv=np.unique(es,axis=0,return_inverse=True); inv=inv.ravel().reshape(m,4); ne=len(E)
    fp=sp.csr_matrix((np.full(4*m,.25),(np.repeat(np.arange(m),4),F.ravel())),(m,n))
    ef=sp.csr_matrix((np.ones(4*m),(inv.ravel(),np.repeat(np.arange(m),4))),(ne,m)); cnt=np.asarray(ef.sum(1)).ravel()
    mid=sp.csr_matrix((np.full(2*ne,.5),(np.repeat(np.arange(ne),2),E.ravel())),(ne,n)); bd=cnt<2
    ep=sp.diags(np.where(bd,1,.5))@mid+sp.diags(np.where(bd,0,.5/np.maximum(cnt,1)))@ef@fp
    vf=sp.csr_matrix((np.ones(4*m),(F.ravel(),np.repeat(np.arange(m),4))),(n,m)); k=np.maximum(np.asarray(vf.sum(1)).ravel(),1)
    ve=sp.csr_matrix((np.ones(2*ne),(E.ravel(),np.repeat(np.arange(ne),2))),(n,ne)); ke=np.maximum(np.asarray(ve.sum(1)).ravel(),1)
    vp=sp.diags(1/k**2)@vf@fp+sp.diags(2/(k*ke))@ve@mid+sp.diags((k-3)/k)
    vb=np.unique(E[bd]); 
    if len(vb):
        eb=np.where(bd)[0]; vbm=sp.csr_matrix((np.ones(2*len(eb)),(E[eb].ravel(),np.repeat(np.arange(len(eb)),2))),(n,len(eb)))@mid[eb]
        kb=np.asarray(vbm.sum(1)).ravel(); isb=np.zeros(n);isb[vb]=1
        vp=sp.diags(1-isb)@vp+sp.diags(isb*.5)+sp.diags(np.where(isb>0,.5/np.maximum(kb,1),0))@vbm
    M=sp.vstack([vp,ep,fp]).tocsr(); f0=np.arange(m)+n+ne
    N=np.stack([np.stack([F[:,i],n+inv[:,i],f0,n+inv[:,i-1]],1) for i in range(4)],1).reshape(-1,4)
    return N,M
def lap(F,n):
    e=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2); A=sp.csr_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)); A.data[:]=1
    return sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def normais(P,T):
    a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]]; f=np.cross(b-a,c-a); N=np.zeros_like(P)
    for i in range(3): np.add.at(N,T[:,i],f)
    return N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
# ---------- campos
def poli(u,v,pts):
    """Distância com sinal até o polígono (positiva dentro)."""
    p=np.array(pts,float); d=np.full(len(u),1e9); dentro=np.zeros(len(u),bool)
    for (x0,y0),(x1,y1) in zip(p,np.roll(p,-1,0)):
        ex,ey=x1-x0,y1-y0; wx,wy=u-x0,v-y0; t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-12),0,1)
        d=np.minimum(d,np.hypot(wx-t*ex,wy-t*ey))
        cr=((y0<=v)&(v<y1)|(y1<=v)&(v<y0)); 
        with np.errstate(all='ignore'): dentro^=cr&(u<x0+(v-y0)*ex/(ey if ey else 1e-12))
    return np.where(dentro,d,-d)
def un(v): return v/np.linalg.norm(v)
def eixo(q,a,b,frente,lateral):
    """Coordenadas de membro: t (0 em a, 1 em b), ângulo (0 = frente, + = lateral), raio."""
    d=b-a; L=np.linalg.norm(d); d=d/L; f=un(frente-d*(frente@d)); l=np.cross(d,f); l=l*np.sign(l@lateral)
    r=q-a; return r@d/L, np.degrees(np.arctan2(r@l,r@f)), np.linalg.norm(r-np.outer(r@d,d),axis=1), L
def campos(P,V=None,W=W,DEF=None):
    """Campo de cada músculo nos vértices do corpo de referência (lado esquerdo espelhado)."""
    DEF=DEF or globals()['DEF']
    q=(P[:NB] if V is None else V).copy(); q[:,0]=np.abs(q[:,0]); j=lambda n:P[J[n+'.L']].mean(0) if n+'.L' in J else P[J[n]].mean(0)
    X=np.array([1.,0,0]); Z=np.array([0,0,1.]); x,y,z=q.T
    omb,cot,pun,qua,joe,tor=map(j,['upperarm01','lowerarm01','wrist','upperleg01','lowerleg01','foot'])
    wb=W[:,grupo(BR)].sum(1); wa=W[:,grupo(['lowerarm'])].sum(1)
    tronco=(.55-wb)*2.0
    zc=np.interp(y,[-1,1,2.5,4,5.5],[.05,.1,.15,.2,.1]); th=np.degrees(np.arctan2(x,z-zc))
    T=lambda pts,k=.021: poli(th*k,y,[(a*k,b) for a,b in pts])
    c={}
    # tronco (referência: média dos dois corpos)
    c['peito']=np.minimum.reduce([poli(x,y,DEF['peito']),(z+.35)*1.2,tronco+.35])
    c['abdomen']=np.minimum.reduce([poli(x,y,DEF['abdomen']),z-.2,x])
    for g in DEF['cortes_abd']: c['abdomen']=np.minimum(c['abdomen'],np.abs(y-g-(x*.12))-.045)
    c['obliquos']=np.minimum(T(DEF['obliquos']),tronco)
    c['trapezio']=np.minimum.reduce([poli(x,y,DEF['trapezio']),(.34-z)*3.,tronco+.1])
    c['costas']=np.minimum(T(DEF['costas']),tronco)
    c['lombar']=np.minimum(poli(x,y,DEF['lombar']),-z+.1)
    c['gluteos']=np.minimum(T(DEF['gluteos'],.024),.6-0*y)
    # braço
    t,f,r,L=eixo(q,omb,cot,pun-cot,np.array([1.,1,0])); k=.0105
    M=lambda pts:np.minimum(poli(f*k,t*L,[(a*k,b*L) for a,b in pts]),(wb-.5)*2)
    af=f%360
    c['biceps']=M(DEF['biceps'])
    c['triceps']=np.minimum(poli(af*k,t*L,[(a*k,b*L) for a,b in DEF['triceps']]),(wb-.5)*2)
    # deltoide: cápsula que afina até a inserção
    a=omb+np.array(DEF['delt_a']); b=omb+(cot-omb)*.56+np.array([DEF['delt_b'],DEF['delt_b'],0]); s=np.clip((q-a)@(b-a)/((b-a)@(b-a)),0,1)
    c['ombros']=(DEF['delt_r'][0]*(1-s)+DEF['delt_r'][1]*s)-np.linalg.norm(q-a-s[:,None]*(b-a),axis=1)
    t,f,r,L=eixo(q,cot,pun,np.array([0,0,1.]),X)
    c['antebracos']=np.minimum.reduce([(t-.03)*L,(.80-t)*L,(W[:,grupo(['lowerarm','wrist'])].sum(1)-.5)*2])
    # perna
    wl=W[:,grupo(['upperleg','lowerleg','foot'])].sum(1)
    t,f,r,L=eixo(q,qua,joe,Z,X); k=.0145; af=f%360
    R=lambda pts,ang=f:poli(ang*k,t*L,[(a*k,b*L) for a,b in pts])
    c['quadriceps']=np.maximum.reduce([R(p) for p in DEF['quadriceps']])
    c['adutores']=R(DEF['adutores']); c['posteriores']=np.maximum.reduce([R(p,af) for p in DEF['posteriores']])
    t,f,r,L=eixo(q,joe,tor,Z,X); k=.0105; af=f%360
    c['panturrilhas']=np.maximum.reduce([poli(af*k,t*L,[(a*k,b*L) for a,b in p]) for p in DEF['panturrilhas']])
    for k_ in('quadriceps','adutores','posteriores','panturrilhas','gluteos'): c[k_]=np.minimum(c[k_],(.5-wb)*2)
    return c
DEF=dict(
 peito=[(.05,4.75),(.5,5.02),(1.3,4.98),(1.85,4.5),(1.62,3.85),(1.2,3.4),(.65,3.2),(.05,3.38)],
 abdomen=[(.0,3.22),(.5,3.05),(.72,2.6),(.70,1.5),(.5,.75),(.2,.3),(0,.25)], cortes_abd=[2.72,2.2,1.65],
 obliquos=[(40,2.85),(58,3.1),(90,2.85),(112,2.0),(108,1.35),(70,.95),(42,.75),(38,1.6)],
 trapezio=[(.03,6.35),(.85,6.3),(1.0,5.75),(1.72,5.42),(1.75,4.9),(1.0,4.3),(.42,3.3),(.03,2.5)],
 costas=[(178.6,4.5),(100,4.6),(74,4.15),(76,3.3),(98,2.75),(122,2.1),(155,1.7),(178.6,2.2)],
 lombar=[(.03,2.6),(.34,2.4),(.72,1.75),(.62,1.25),(.03,.9)],
 gluteos=[(176,1.1),(150,1.45),(105,1.25),(85,.7),(90,.0),(118,-.55),(155,-.65),(176,-.4)],
 biceps=[(-62,.36),(0,.26),(55,.38),(66,.65),(42,.95),(0,1.01),(-42,.95),(-74,.65)],
 triceps=[(112,.4),(180,.12),(250,.2),(285,.42),(278,.8),(230,.97),(140,.97),(88,.8),(82,.6)],
 delt_a=(.22,-.16,.0), delt_b=.28, delt_r=(.93,.40),
 quadriceps=[[(-20,.1),(22,.06),(32,.5),(20,.87),(-12,.87),(-26,.5)],[(27,.08),(82,.12),(94,.45),(74,.82),(30,.96),(23,.86),(35,.5)],[(-29,.40),(-70,.5),(-82,.75),(-52,.97),(-20,.97),(-15,.87)]],
 adutores=[(-28,.17),(-60,.13),(-108,.15),(-114,.45),(-82,.62),(-68,.46),(-32,.36)],
 posteriores=[[(98,.27),(177.5,.25),(177.5,.72),(150,.95),(118,.97),(100,.6)],[(182.5,.25),(242,.22),(244,.55),(260,.8),(234,.99),(205,.95),(182.5,.72)]],
 panturrilhas=[[(92,.07),(140,.0),(177,.04),(177,.52),(150,.6),(108,.44)],[(183,.04),(220,.0),(262,.07),(266,.37),(232,.66),(183,.54)]],
)
# Mulher: contornos do tronco e do ombro desenhados sobre o corpo dela (coordenadas do próprio modelo feminino).
# Braços e pernas usam os mesmos ângulos e proporções do osso, então já acompanham os membros dela.
DEF_F=DEF|dict(
 peito=[(.07,4.42),(.5,4.64),(1.0,4.60),(1.40,4.15),(1.47,3.6),(1.25,3.2),(.88,3.0),(.45,3.08),(.07,3.35)],
 abdomen=[(.0,2.85),(.40,2.78),(.58,2.4),(.60,1.5),(.44,.7),(.18,.22),(0,.17)], cortes_abd=[2.42,1.96,1.48],
 obliquos=[(42,2.62),(60,2.8),(90,2.55),(112,1.9),(108,1.3),(72,.92),(44,.74),(40,1.6)],
 trapezio=[(.03,5.7),(.5,5.65),(.62,5.2),(1.18,4.95),(1.22,4.55),(.75,3.95),(.32,3.05),(.03,2.4)],
 costas=[(178.6,4.05),(100,4.15),(76,3.7),(80,3.0),(100,2.55),(125,2.0),(155,1.6),(178.6,2.0)],
 lombar=[(.03,2.35),(.28,2.2),(.60,1.6),(.55,1.15),(.03,.82)],
 gluteos=[(176,.95),(150,1.28),(105,1.1),(82,.5),(88,-.2),(118,-.75),(155,-.85),(176,-.55)],
 delt_a=(.15,-.13,.0), delt_b=.2, delt_r=(.74,.31),
)
# Corpo feminino: ombros, costas e braços mais finos, cintura marcada e quadril mais largo.
FORMA_F={'torso/torso-scale-horiz-decr':.45,'torso/torso-muscle-dorsi-decr':.5,'torso/torso-muscle-pectoral-decr':.3,'torso/torso-vshape-decr':.25,
 'hip/hip-scale-horiz-incr':.12,'buttocks/buttocks-volume-incr':.1,'neck/neck-scale-horiz-decr':.5,'neck/neck-scale-depth-decr':.4}
for l_ in 'lr':
    FORMA_F|={f'armslegs/{l_}-upperarm-muscle-decr':.3,f'armslegs/{l_}-upperarm-shoulder-muscle-decr':.5,f'armslegs/{l_}-lowerarm-scale-horiz-decr':.3,
     f'armslegs/{l_}-lowerarm-scale-depth-decr':.3,f'armslegs/{l_}-lowerleg-scale-horiz-decr':.15}
CORES=dict(peito=0xff6b2c,abdomen=0xffb800,obliquos=0xff9d5c,trapezio=0x8b5cf6,costas=0x2ec4b6,lombar=0x3c9bff,gluteos=0xff6b9d,biceps=0x3ccb5a,triceps=0xff4b4b,ombros=0x3c9bff,antebracos=0xffb800,quadriceps=0x2ec4b6,adutores=0xffb800,posteriores=0xff6b2c,panturrilhas=0x8b5cf6)
def referencia():
    a,b=corpo('male',.5),corpo('female',.5); 
    for p in(a,b):
        q=p[:NB]; p[:,1]-=(q[:,1].min()+q[:,1].max())/2
    b=b*[1,(a[:NB,1].max()/b[:NB,1].max()),1]; return (a+b)/2
def corta(P,T,d,extra):
    """Parte da malha onde d>0, com recorte exato na linha d=0."""
    V=[P,extra]; s=d[T]>0; n=s.sum(1); base=len(P); out=[T[n==3]]; cache={}; npts=[]
    def e(i,k):
        key=(min(i,k),max(i,k))
        if key not in cache:
            i,k=key; t=d[i]/(d[i]-d[k]); cache[key]=base+len(npts); npts.append((i,k,t))
        return cache[key]
    res=[]
    for tri,m in zip(T[(n==1)|(n==2)],s[(n==1)|(n==2)]):
        if m.sum()==1:
            r=int(np.argmax(m)); a,b,c=np.roll(tri,-r); res.append((a,e(a,b),e(a,c)))
        else:
            r=int(np.argmin(m)); a,b,c=np.roll(tri,-r); x,y=e(a,b),e(a,c); res+=[(x,b,c),(x,c,y)]
    if npts:
        n_=np.array(npts); i,k,t=n_[:,0].astype(int),n_[:,1].astype(int),n_[:,2:]
        P=np.vstack([P,P[i]*(1-t)+P[k]*t]); extra=np.vstack([extra,extra[i]*(1-t)+extra[k]*t]); d=np.r_[d,np.zeros(len(npts))]
    T=np.vstack([out[0],np.array(res,int).reshape(-1,3)]); u,inv=np.unique(T,return_inverse=True)
    return P[u],inv.reshape(-1,3),d[u],extra[u]
