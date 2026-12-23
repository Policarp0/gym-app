"""Modelo realista: corpo contínuo do MakeHuman com relevo muscular (malha + texturas), rosto, cabelo e roupa."""
from gerar import *
from PIL import Image
from scipy import ndimage as nd
import meshoptimizer as mo, pickle, os
RES=int(os.environ.get('RES',2048)); rng=np.random.default_rng(7)
TEX=A+'textures/'
f1,m1=cc(F,NB); f2,m2=cc(f1,m1.shape[0]); M=(m2@m1).tocsr(); n2=M.shape[0]; Wn=M@W
T2=np.concatenate([f2[:,[0,1,2]],f2[:,[0,2,3]]])
# UV por canto, subdividido junto com as faces (bilinear)
def uvsub(U):
    c=U.mean(1); m=(U+np.roll(U,-1,1))/2; return np.stack([np.stack([U[:,i],m[:,i],c,m[:,i-1]],1) for i in range(4)],1).reshape(-1,4,2)
UV0=B['uvs'].reshape(-1,2)[B['faceUVs'].reshape(-1,4).astype(int)].astype(float); U2=uvsub(uvsub(UV0))
TU=np.concatenate([U2[:,[0,1,2]],U2[:,[0,2,3]]])          # (nt,3,2)
ref=referencia(); C,S=campos(ref,M@ref[:NB],Wn); C['abdomen']=np.minimum(C['abdomen'],(M@ref[:NB])[:,1]-1.0); K=list(C); MUS=[k for k in K if k[0]!='_']; D=np.stack([C[k] for k in K],1)
FI=np.stack([np.minimum(D[:,i],(D[:,i]-np.max(np.delete(D,i,1),1))/2) for i in range(len(K))],1)
L=lap(f2,n2); FI=np.clip(FI,-.6,.6)
for _ in range(4): FI=.4*FI+.6*(L@FI)
mais=[K.index(k) for k in('quadriceps','adutores','posteriores','panturrilhas','_tibial','_esterno','obliquos','trapezio','lombar','antebracos','peito','costas')]
for _ in range(12): FI[:,mais]=.4*FI[:,mais]+.6*(L@FI[:,mais])  # arredonda os cantos dos polígonos
FI+=.035
SS=np.stack([S[k] for k in K],1)
cab=grupo(['head','jaw','eye','levator','oculi','orbicularis','oris','risorius','special','temporalis','tongue'])
rv=M@ref[:NB]; ax_=np.c_[np.abs(rv[:,0]),rv[:,1:]]; jq=ref[J['upperleg01.L']].mean(0); jj=ref[J['lowerleg01.L']].mean(0); dd=(jj-jq)/np.linalg.norm(jj-jq); tc=(ax_-jq)@dd
wbr=Wn[:,grupo(BR)].sum(1)
SHORT=np.minimum.reduce([1.0-rv[:,1],1.55-np.maximum(tc,0),(.5-wbr)*3])
def topo(x,y,z,wbr):
    fr=poli(x,y,FR); tr=poli(x,y,TR); m=np.clip((z+.1)/.4,0,1); return np.minimum(tr*(1-m)+fr*m,(.42-wbr)*2)
FR=[(0,2.95),(2.2,2.95),(2.2,4.1),(1.12,4.45),(1.12,6),(.80,6),(.74,4.75),(.45,4.3),(0,4.15)]
TR=[(0,2.95),(2.2,2.95),(2.2,3.9),(1.0,4.3),(1.12,6),(.80,6),(.62,4.9),(.3,4.5),(0,4.4)]
for _ in range(3): SHORT=.4*SHORT+.6*(L@SHORT)
AMP=dict(abdomen=.075,obliquos=.05,lombar=.05,antebracos=.05,adutores=.05,_serratil=.045,_esterno=.05,_braquial=.05,_tibial=.045,peito=.09,gluteos=.03,costas=.075,trapezio=.07,ombros=.085)
LARG=dict(abdomen=.16,_serratil=.07,_esterno=.12,_braquial=.15,lombar=.2)
SULCO=dict(ombros=[-.42,.62],triceps=[1.86],antebracos=[.3,.75,1.2],quadriceps=[.52],costas=[],peito=[.42],biceps=[.02],panturrilhas=[],gluteos=[])
prof=lambda u:np.sqrt(np.clip(1-(1-np.clip(u,0,1))**2,0,1))
def bojo(FI,forca):
    h=np.zeros(len(FI),FI.dtype)
    for i,k in enumerate(K): h=np.maximum(h,AMP.get(k,.075)*prof(FI[:,i]/LARG.get(k,.34)))
    return h*forca
# ---------- rasterização do espaço UV
def raster(TU,R):
    px=TU*[R,R]; px=np.stack([px[:,:,0],R-px[:,:,1]],2)-.5; lo=np.floor(px.min(1)).astype(int); hi=np.ceil(px.max(1)).astype(int); sz=(hi-lo).max(1)+1
    tid=np.full((R,R),-1,np.int32); bar=np.zeros((R,R,3),np.float32)
    a,b,c=px[:,0],px[:,1],px[:,2]; det=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1])
    for lim0,lim in((0,4),(4,8),(8,16),(16,40),(40,200)):
        g=np.where((sz>lim0)&(sz<=lim)&(np.abs(det)>1e-9))[0]
        for bl in np.array_split(g,max(1,len(g)*lim*lim//20_000_000+1)):
            if not len(bl): continue
            oy,ox=np.mgrid[0:lim,0:lim]; X=lo[bl,0][:,None]+ox.ravel(); Y=lo[bl,1][:,None]+oy.ravel(); d=det[bl][:,None]
            l1=((b[bl,1]-c[bl,1])[:,None]*(X-c[bl,0][:,None])+(c[bl,0]-b[bl,0])[:,None]*(Y-c[bl,1][:,None]))/d
            l2=((c[bl,1]-a[bl,1])[:,None]*(X-c[bl,0][:,None])+(a[bl,0]-c[bl,0])[:,None]*(Y-c[bl,1][:,None]))/d; l3=1-l1-l2
            ok=(l1>=-1e-4)&(l2>=-1e-4)&(l3>=-1e-4)&(X>=0)&(Y>=0)&(X<R)&(Y<R); i,j=np.nonzero(ok); y,x=Y[i,j],X[i,j]
            tid[y,x]=bl[i]; bar[y,x]=np.stack([l1[i,j],l2[i,j],l3[i,j]],1)
    return tid,bar
tid,bar=raster(TU,RES); ok=tid>=0; ys,xs=np.nonzero(ok); BV=T2[tid[ok]]; BW=bar[ok]
vai=lambda a: np.einsum('ij,ij...->i...',BW,a[BV].astype(np.float32))
_,pre=nd.distance_transform_edt(~ok,return_indices=True)
def mapa(v):
    m=np.zeros((RES,RES)+v.shape[1:],np.float32); m[ok]=v; return m[pre[0],pre[1]]
tab=rng.random((512,512)).astype(np.float32)
def ruido(u,v):
    c=np.stack([np.mod(u,512),np.mod(v,512)]); return nd.map_coordinates(tab,c,order=1,mode='grid-wrap')*2-1
def lum(f): return np.asarray(Image.open(TEX+f).convert('L').resize((RES,RES),Image.LANCZOS),np.float32)/255
fi=vai(FI); ss=vai(SS); top=fi.argmax(1); dmax=fi.max(1); s_=np.take_along_axis(ss,top[:,None],1)[:,0]; pr=vai(np.c_[ax_[:,0],rv[:,1:]])
cabt=np.clip(vai(Wn[:,cab].sum(1)),0,1); maos=np.clip(vai(Wn[:,grupo(['wrist','metacarpal','finger','foot','toe'])].sum(1)),0,1)
sh=vai(SHORT)
def suave(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def texturas(sexo,P,Pp):
    """P: vértices em repouso (nível 2, sem relevo); Pp: os mesmos na pose do app."""
    f_=1. if sexo=='male' else .5
    t_=pr@np.array([.7,.9,.5],np.float32)
    fibra=.55*ruido(s_*13,t_*1.1+top*17)+.45*ruido(s_*30+9,t_*2.2+top*17); fibra+=.35*ruido(s_*58,t_*3+3)
    musc=suave(dmax,0,.10)*(1-suave(cabt,.05,.5))*(1-suave(maos,.2,.6))
    sul=np.zeros_like(s_)
    for i,k in enumerate(K):
        for s0 in SULCO.get(k,[]): sul+=(top==i)*np.exp(-((s_-s0)/.045)**2)
    sul*=suave(dmax,.0,.12)
    roupa=suave(sh,-.012,.012); 
    if sexo=='female':
        r_=vai(P); tp=topo(np.abs(r_[:,0]),r_[:,1]*ref[:NB,1].max()/P[:,1].max(),r_[:,2],vai(wbr)); roupa=np.maximum(roupa,suave(tp,-.012,.012))
    pele=1-roupa
    h=bojo(fi,f_)*(1-.55*roupa); h=h*(1-suave(cabt,.05,.6))+ (fibra*.008*(.6+.4*f_)*musc-sul*.022*f_)*pele
    # tecido: espessura, costura e dobras suaves
    dob=ruido(pr[:,0]*2.2+pr[:,1]*1.1,pr[:,1]*2.5+pr[:,2]*2); h+=roupa*(.030+.010*dob); borda=np.exp(-((np.where(sh>-.5,sh,9)-.07)/.018)**2)
    if sexo=='female': borda=np.maximum(borda,np.exp(-((tp-.05)/.015)**2))
    h-=borda*roupa*.012
    H=nd.gaussian_filter(mapa(h),RES/2048*.8)
    skin=lum('skin_young_caucasian_male.jpg' if sexo=='male' else 'skin_young_caucasian_female.jpg')
    # rosto e mãos: detalhe da pele em relação à média local
    m0=ok.astype(np.float32); sg=RES*.045; med=nd.gaussian_filter(skin*m0,sg)/np.maximum(nd.gaussian_filter(m0,sg),1e-3)
    det_=np.clip((skin/np.maximum(med,.05))[ok],.35,1.25)
    cara=cabt[:]; lumi=1+(det_**1.35-1)*np.maximum(suave(cara,.2,.7),.8*suave(maos,.3,.8))
    sulcom=np.exp(-((dmax-.01)/np.where(dmax>.01,.04,.055))**2)*(1-suave(cabt,.05,.4))*(1-suave(maos,.2,.6))
    alb=.93*lumi*(1+.16*fibra*musc*pele)*(1-.26*sulcom*pele*(.6+.4*f_))*(1-.22*sul*pele)
    alb=np.where(roupa>.5,.93*(1+.05*dob)*(1-.3*borda),alb)
    ao=Image.open(f'ao_{sexo}.png').convert('L').resize((RES,RES),Image.BICUBIC) if os.path.exists(f'ao_{sexo}.png') else None
    if ao is not None: aov=np.asarray(ao,np.float32)[ok]/255; alb=alb*(.30+.70*np.clip(aov*1.06,0,1))
    def normal(P,H):
        N=normais(P,T2); n=vai(N); X=mapa(vai(P)); dx=lambda a:(np.roll(a,-1,1)-np.roll(a,1,1)); dy=lambda a:(np.roll(a,-1,0)-np.roll(a,1,0))
        Pu,Pv,Hu,Hv=dx(X)[ok],dy(X)[ok],dx(H)[ok],dy(H)[ok]; E,F_,G=(Pu*Pu).sum(1),(Pu*Pv).sum(1),(Pv*Pv).sum(1); det=np.maximum(E*G-F_*F_,1e-14)
        g=((G*Hu-F_*Hv)/det)[:,None]*Pu+((E*Hv-F_*Hu)/det)[:,None]*Pv; gn=np.linalg.norm(g,axis=1); g*=np.minimum(1,1.6/np.maximum(gn,1e-9))[:,None]
        o=n-g; o/=np.linalg.norm(o,axis=1)[:,None]; Tn=Pu-(Pu*n).sum(1)[:,None]*n; Tn/=np.maximum(np.linalg.norm(Tn,axis=1),1e-9)[:,None]; Bn=np.cross(n,Tn); Bn*=np.sign((Bn*-Pv).sum(1))[:,None]
        ts=np.c_[-(g*Tn).sum(1),-(g*Bn).sum(1),np.ones(len(g))]; ts/=np.linalg.norm(ts,axis=1)[:,None]; return o,ts
    obj,_=normal(Pp,H); Hg=mapa(vai(bojo(FI,f_)*(1-suave(Wn[:,cab].sum(1),.05,.6)))); _,ts=normal(P,H-Hg)
    img=lambda v:Image.fromarray((np.clip(mapa(v.astype(np.float32)),0,1)*255+.5).astype(np.uint8))
    return img(obj*.5+.5),img(ts*.5+.5),img(np.c_[alb,roupa,.5+.5*fibra*musc]),bojo(FI,f_)
ROSTO=dict(
 male={'chin/chin-width-incr':.35,'chin/chin-prominent-incr':.35,'chin/chin-height-incr':.15,'cheek/l-cheek-bones-incr':.35,'cheek/r-cheek-bones-incr':.35,'cheek/l-cheek-volume-decr':.35,'cheek/r-cheek-volume-decr':.35,'eyebrows/eyebrows-trans-down':.25,'head/head-fat-decr':.35,'mouth/mouth-angles-up':.25,'expression/units/caucasian/mouth-corner-puller':.18},
 female={'chin/chin-width-decr':.35,'cheek/l-cheek-bones-incr':.3,'cheek/r-cheek-bones-incr':.3,'cheek/l-cheek-volume-decr':.25,'cheek/r-cheek-volume-decr':.25,'head/head-oval':.3,'mouth/mouth-angles-up':.3,'expression/units/caucasian/mouth-corner-puller':.3,'eyebrows/eyebrows-angle-up':.2})
def base(sexo):
    P=corpo(sexo,.95 if sexo=='male' else .72,ROSTO[sexo]); q=P[:NB]; y0,y1=q[:,1].min(),q[:,1].max(); P[:,1]-=(y0+y1)/2; P[:,2]-=.15
    L0=lap(F,NB); q=P[:NB].copy(); s=.8*np.clip(1.4-np.linalg.norm(q-[0,P[J['upperleg01.L']].mean(0)[1]-.9,0],axis=1),0,1)
    for _ in range(60): q=q+s[:,None]*(L0@q-q)
    T1=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
    for ponta in (8451,1779):
        c=q[ponta]; r=np.linalg.norm(q-c,axis=1); ex=np.array([1,0,0.]); nn=normais(q,T1); perto=(r<1.0)&(q[:,2]>c[2]-1.0); w_=un(nn[perto&(r<.6)].mean(0)); u_=un(ex-w_*(ex@w_)); v_=np.cross(w_,u_); l=(q-c)@np.stack([u_,v_,w_],1)
        an=perto&(r>.42)&(r<.85); G=lambda l:np.c_[np.ones(len(l)),l[:,0],l[:,1],l[:,0]**2,l[:,0]*l[:,1],l[:,1]**2]
        k=np.linalg.lstsq(G(l[an]),l[an,2],rcond=None)[0]; b=np.clip((.62-r)/.22,0,1)*perto; b=b*b*(3-2*b); q=q+((G(l)@k-l[:,2])*b)[:,None]*w_
    P[:NB]=q; return P
def relevo(P2,h): return P2+normais(P2,T2)*(h*(1-suave(Wn[:,cab].sum(1),.05,.6)))[:,None]
if __name__=='__main__':
    import time; t=time.time(); out={}
    for s in sys.argv[1:]:
        P=base(s); P2=M@P[:NB]; Pp=M@pose(P,16)[:NB]; o,ts,lz,h=texturas(s,P2,Pp)
        o.save(f'obj_{s}.png'); ts.save(f'tan_{s}.png'); lz.save(f'luz_{s}.png'); pickle.dump((P,P2,Pp,h),open(f'{s}.pkl','wb')); print(s,time.time()-t)
