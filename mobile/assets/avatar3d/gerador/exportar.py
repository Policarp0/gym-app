"""Junta malha + texturas: arquivos do app (modelos/*.ts, assets/*.jpg|png) e .glb com esqueleto."""
from real import *
import base64,ctypes as ct_,io,json,struct
from meshoptimizer import simplifier as ms
_u,_f,_z=ct_.POINTER(ct_.c_uint),ct_.POINTER(ct_.c_float),ct_.c_size_t  # o pacote não declara os tipos desta função
ms.lib.meshopt_simplifyWithAttributes.argtypes=[_u,_u,_z,_f,_z,_z,_f,_z,_f,_z,ct_.POINTER(ct_.c_ubyte),_z,ct_.c_float,ct_.c_uint,_f]; ms.lib.meshopt_simplifyWithAttributes.restype=_z
SAI_TS,SAI_TEX,SAI_GLB=sys.argv[1:4]; os.makedirs(SAI_GLB,exist_ok=True)
ALVO=int(os.environ.get('ALVO',46000)); PI=FI-.035
CAB=dict(male=('hair_short01','eyebrows_eyebrow009','eyelashes_eyelashes02'),female=('hair_ponytail01','eyebrows_eyebrow002','eyelashes_eyelashes01'))
# malha com vértices separados nas costuras de UV
chave=np.c_[T2.ravel(),np.round(TU.reshape(-1,2)*1e5)].astype(np.int64); uq,inv=np.unique(chave,axis=0,return_inverse=True); TS=inv.reshape(-1,3); VS=uq[:,0]; UVS=uq[:,1:]/1e5
def atlas(cab,sob,cil):
    im=Image.new('RGBA',(1024,1024),(0,0,0,0)); cx=dict(cabelo=(0,0,1024,768),olhos=(0,768,256,1024),sobrancelha=(256,768,640,1024),cilios=(640,768,1024,1024))
    f=dict(cabelo=cab+'_dye.png',olhos='eyes_brown.png',sobrancelha=sob+'.png',cilios=cil+'.png')
    for k,(x0,y0,x1,y1) in cx.items():
        t=Image.open(TEX+f[k]).convert('RGBA'); a=np.asarray(t,np.float32).copy()
        if k=='olhos': g=a[:,:,:3].mean(2,keepdims=True); a[:,:,:3]=np.clip(g+(a[:,:,:3]-g)*.3,0,255); a[:,:,3]=255
        elif k=='cabelo': g=a[:,:,:3].mean(2,keepdims=True); m=(g*(a[:,:,3:]>128)).sum()/max(1,(a[:,:,3]>128).sum()); a[:,:,:3]=np.clip(g/m*150,0,255)
        else: a[:,:,:3]=255
        # estende a cor para fora do recorte, senão a borda fica escura
        s=a[:,:,3]>60; ix=nd.distance_transform_edt(~s,return_indices=True)[1]; a[:,:,:3]=a[ix[0],ix[1],:3]
        im.paste(Image.fromarray(a.astype(np.uint8)).resize((x1-x0,y1-y0),Image.LANCZOS),(x0,y0))
    return im,cx
def monta(sexo):
    P,P2,Pp,h=pickle.load(open(f'{sexo}.pkl','rb')); V=relevo(P2,h)
    idx=TS.ravel().astype(np.uint32); dst=np.zeros_like(idx); X=np.c_[UVS,Wn[VS],PI[VS]]; V=V[VS]
    # a posição na textura entra no custo, senão as fibras e a roupa ficam onduladas
    n=mo.simplify_with_attributes(dst,idx,V.astype(np.float32).copy(),UVS.astype(np.float32).copy(),np.array([1.5,1.5],np.float32),target_index_count=ALVO*3,target_error=.05,options=0); t=dst[:n].reshape(-1,3).astype(int)
    N0=normais(relevo(P2,h),T2)[VS]; u,i_=np.unique(t,return_inverse=True); V,X,N0,t=V[u],X[u],N0[u],i_.reshape(-1,3); X=np.c_[X,N0]; nb=len(bn); im_=[2+nb+K.index(k) for k in MUS]
    pecas={}
    def guarda(nome,p,t,x,d):
        w=x[:,2:2+nb]; o=np.argsort(-w,1)[:,:4]; v=np.take_along_axis(w,o,1); v/=v.sum(1,keepdims=True); nn=x[:,-3:]/np.linalg.norm(x[:,-3:],axis=1)[:,None]
        pecas[nome]=dict(p=p,n=nn,t=t,uv=x[:,:2],d=d,j=o,w=v)
    # cada músculo sai do que sobrou do anterior; assim os cantos entre três peças fecham sem furos
    for k,c in zip(MUS,im_):
        p,tt,d,x=corta(V,t,X[:,c],X); guarda(k,p,tt,x,np.maximum(d,0)); V,t,_,X=corta(V,t,-X[:,c],X)
    guarda('base',V,t,X,np.zeros(len(V)))
    ca,so,ci=CAB[sexo]; im,cx=atlas(ca,so,ci)
    for nome,arq in(('olhos','eyes_high-poly'),('cabelo',ca),('sobrancelha',so),('cilios',ci)):
        Vp,Tp,Tu,uv,m,r,rw=proxy(arq,P); nn=normais(Vp,Tp)
        if nome=='olhos': g=~((uv[Tu][:,:,0]>.84)&(uv[Tu][:,:,1]<.16)).all(1); Tp,Tu=Tp[g],Tu[g]  # sem a córnea, que taparia a íris
        k=np.c_[Tp.ravel(),Tu.ravel()]; q,iv=np.unique(k,axis=0,return_inverse=True); iv=iv.reshape(-1,3)
        if nome=='cabelo':  # cabelo: normais mais redondas, para a luz não quebrar em cada mecha
            c=Vp.mean(0); rd=Vp-c; rd/=np.linalg.norm(rd,axis=1)[:,None]; nn=nn*np.sign((nn*rd).sum(1))[:,None]*.6+rd*.6; nn/=np.linalg.norm(nn,axis=1)[:,None]
        Wp=np.zeros((len(Vp),nb)); 
        for e in range(3):
            g=r[:,e]<NB; Wp[g]+=W[r[g,e]]*rw[g,e][:,None]
        Wp[Wp.sum(1)<1e-3,bn.index('head')]=1; Wp=np.maximum(Wp,0)
        if nome!='cabelo': Wp[:]=0; Wp[:,bn.index('head')]=1
        o=np.argsort(-Wp,1)[:,:4]; v=np.take_along_axis(Wp,o,1); v/=v.sum(1,keepdims=True)
        x0,y0,x1,y1=cx[nome]; UU=np.clip(uv[q[:,1]],0.002,.998); UA=np.c_[(x0+UU[:,0]*(x1-x0))/1024,1-(y0+(1-UU[:,1])*(y1-y0))/1024]
        pecas[nome]=dict(p=Vp[q[:,0]],n=nn[q[:,0]],t=iv,uv=UA,d=np.zeros(len(q)),j=o[q[:,0]],w=v[q[:,0]])
    return pecas,P,im
b64=lambda a:base64.b64encode(a.tobytes()).decode()
def app(sexo,nome,o,P,atl):
    A_=[[],[],[],[],[]]; pc=[]; vo=io_=0
    for k,m in o.items():
        p,n=posa(m,P,16); A_[0].append(p);A_[1].append(n);A_[2].append(m['t']);A_[3].append(np.c_[m['uv'][:,0],1-m['uv'][:,1]]);A_[4].append(m['d']); pc.append([k,vo,len(p),io_,m['t'].size]); vo+=len(p); io_+=m['t'].size
    p=np.vstack(A_[0]); esc=np.abs(p).max()/32767
    camp=dict(posicoes=np.round(p/esc).astype('<i2'),normais=np.round(np.vstack(A_[1])*127).astype('i1'),indices=np.vstack(A_[2]).astype('<u2'),uvs=np.round(np.clip(np.vstack(A_[3]),0,1)*65535).astype('<u2'),margens=np.round(np.clip(np.concatenate(A_[4])/.25,0,1)*255).astype('u1'))
    with open(f'{SAI_TS}/{nome}.ts','w') as f:
        f.write("// Gerado por assets/avatar3d/gerador/exportar.py. Não editar à mão.\nimport type { ModeloCompacto } from '../malha';\n\nconst modelo: ModeloCompacto = {\n"+f"  escala: {esc:.9g},\n  pecas: {json.dumps(pc)},\n"+''.join(f"  {k}:\n    '{b64(v)}',\n" for k,v in camp.items())+"};\n\nexport default modelo;\n")
    Image.open(f'obj_{sexo}.png').save(f'{SAI_TEX}/{nome}-relevo.jpg',quality=88,subsampling=0); Image.open(f'luz_{sexo}.png').save(f'{SAI_TEX}/{nome}-luz.jpg',quality=86,subsampling=0); atl.save(f'{SAI_TEX}/{nome}-cabeca.png',optimize=True)
    print(nome,'tri',io_//3,'vert',vo)
def posa(o,P,g):
    p,n=o['p'].copy(),o['n'].copy()
    for lado,s in(('L',-1),('R',1)):
        G=np.isin(o['j'],grupo(BR,lado)); w=(o['w']*G).sum(1)[:,None]; c=P[J['upperarm01.'+lado]].mean(0); R=rot(np.array([0,0,1.]),s*g); p+=w*((o['p']-c)@R.T+c-o['p']); n+=w*(o['n']@R.T-o['n'])
    return p,n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
def glb(sexo,nome,o,P,atl):
    pai={b_['name']:b_['parent'] for b_ in BM['bones']}; H={n:P[J[n]].mean(0)/10 for n in bn}
    pre=("eye","levator","oculi","orbicularis","oris","risorius","special","temporalis","tongue","jaw"); viv=[n for n in bn if not n.startswith(pre)]; novo={i:viv.index(n if n in viv else 'head') for i,n in enumerate(bn)}
    buf=bytearray();bv=[];ac=[]
    def bloco(b,alvo=None):
        buf.extend(b'\0'*(-len(buf)%4)); d=dict(buffer=0,byteOffset=len(buf),byteLength=len(b)); 
        if alvo:d['target']=alvo
        bv.append(d); buf.extend(b); return len(bv)-1
    def add(a,tp,ct,alvo=None,mm=False):
        x=dict(bufferView=bloco(a.tobytes(),alvo),componentType=ct,count=len(a),type=tp)
        if mm:x.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        ac.append(x); return len(ac)-1
    lz=np.asarray(Image.open(f'luz_{sexo}.png'),np.float32)/255
    def jpg(im):
        b=io.BytesIO(); im.convert('RGB').save(b,'JPEG',quality=90,subsampling=0); return b.getvalue()
    cz=lambda k:Image.fromarray((lz[:,:,0]*(1-k*lz[:,:,1])*255).astype(np.uint8))
    # textura para trocar no músculo colorido: a roupa fica clara, para a cor aparecer sobre ela
    cz(.2).convert('RGB').save(f'{SAI_GLB}/avatar-{nome}-musculo-ativo.jpg',quality=90,subsampling=0)
    pb=io.BytesIO(); atl.save(pb,'PNG'); imgs=[('corpo',jpg(cz(.8)),'image/jpeg'),('relevo',jpg(Image.open(f'tan_{sexo}.png')),'image/jpeg'),('cabeca',pb.getvalue(),'image/png')]
    images=[dict(name=n,bufferView=bloco(b),mimeType=m) for n,b,m in imgs]
    nodes=[];mats=[];mesh=[]
    for n in viv:
        t=H[n]-(H[pai[n]] if pai[n] else 0); d=dict(name=n,translation=np.asarray(t,float).tolist()); f=[viv.index(c) for c in viv if pai[c]==n]
        if f:d['children']=f
        nodes.append(d)
    raiz=[i for i,n in enumerate(viv) if not pai[n]]; lin=lambda h:[((h>>s&255)/255)**2.2 for s in(16,8,0)]+[1]
    for k,m in o.items():
        if k in MUS or k=='base': mt=dict(name=k,pbrMetallicRoughness=dict(baseColorFactor=lin(0xd4d5da),baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.55),normalTexture=dict(index=1))
        else:
            mt=dict(name=k,pbrMetallicRoughness=dict(baseColorFactor=lin(dict(olhos=0xffffff,cabelo=0x6a5a55).get(k,0x2a2322)),baseColorTexture=dict(index=2),metallicFactor=0,roughnessFactor=.3 if k=='olhos' else .7))
            if k!='olhos': mt.update(alphaMode='MASK' if k=='cabelo' else 'BLEND',doubleSided=True)
            if k=='cabelo': mt['alphaCutoff']=.4
        mats.append(mt); w=m['w'].astype('<f4'); j=np.where(w>0,np.vectorize(novo.get)(m['j']),0).astype('u1')
        at=dict(POSITION=add((m['p']/10).astype('<f4'),'VEC3',5126,34962,True),NORMAL=add(m['n'].astype('<f4'),'VEC3',5126,34962),TEXCOORD_0=add(np.c_[m['uv'][:,0],1-m['uv'][:,1]].astype('<f4'),'VEC2',5126,34962),JOINTS_0=add(j,'VEC4',5121,34962),WEIGHTS_0=add(w,'VEC4',5126,34962))
        mesh.append(dict(name=k,primitives=[dict(attributes=at,indices=add(m['t'].ravel().astype('<u2'),'SCALAR',5123,34963),material=len(mats)-1)])); nodes.append(dict(name=k,mesh=len(mesh)-1,skin=0))
    ib=np.tile(np.eye(4,dtype='<f4'),(len(viv),1,1)); ib[:,3,:3]=[-H[n] for n in viv]; ibm=add(ib.reshape(-1,16),'MAT4',5126)
    buf.extend(b'\0'*(-len(buf)%4))
    g=dict(asset=dict(version='2.0',generator='gym-app avatar3d',copyright='Base MakeHuman, CC0 1.0'),scene=0,scenes=[dict(nodes=raiz+list(range(len(viv),len(nodes))))],nodes=nodes,meshes=mesh,materials=mats,images=images,samplers=[dict(magFilter=9729,minFilter=9987)],textures=[dict(source=i,sampler=0) for i in range(3)],skins=[dict(joints=list(range(len(viv))),inverseBindMatrices=ibm)],accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(buf))])
    h=json.dumps(g).encode(); h+=b' '*(-len(h)%4); open(f'{SAI_GLB}/avatar-{nome}.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(h)+len(buf),len(h),0x4E4F534A)+h+struct.pack('<II',len(buf),0x004E4942)+bytes(buf))
for s,n in(('male','masculino'),('female','feminino')):
    o,P,atl=monta(s); app(s,n,o,P,atl); glb(s,n,o,P,atl)
