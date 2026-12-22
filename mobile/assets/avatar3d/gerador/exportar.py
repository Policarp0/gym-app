"""Exporta os modelos: dados compactos para o app (.ts) e .glb com esqueleto para animação."""
from montar import *
import base64,os
SAI=sys.argv[1]; GLB=sys.argv[2]
CORG=dict(base=0xdfe3ee,cabeca=0xdfe3ee,short=0x3a3a42,rosto=0x222225,brilho=0xffffff,cabelo=0x3b2f33,elastico=0xffd400)
res=pickle.load(open('res.pkl','rb'))
def lin(c): return [((c>>s&255)/255)**2.2 for s in(16,8,0)]+[1]
for s,nome in(('male','masculino'),('female','feminino')):
    o,P=res[s]; pecas=[];ps=[];ns=[];ts=[]; vo=io=0
    for k,m in o.items():
        p,n=posa(m,P,16); ps.append(p);ns.append(n);ts.append(m['t']); pecas.append([k,vo,len(p),io,m['t'].size]); vo+=len(p); io+=m['t'].size
    p=np.vstack(ps); esc=np.abs(p).max()/32767
    b=[base64.b64encode(x.tobytes()).decode() for x in(np.round(p/esc).astype('<i2'),np.round(np.vstack(ns)*127).astype('i1'),np.vstack(ts).astype('<u2'))]
    with open(f'{SAI}/{nome}.ts','w') as f:
        f.write("// Gerado por assets/avatar3d/gerador/exportar.py. Não editar à mão.\nimport type { ModeloCompacto } from '../malha';\n\nconst modelo: ModeloCompacto = {\n")
        f.write(f"  escala: {esc:.9g},\n  pecas: {json.dumps(pecas)},\n  posicoes:\n    '{b[0]}',\n  normais:\n    '{b[1]}',\n  indices:\n    '{b[2]}',\n}};\n\nexport default modelo;\n")
    # glb
    pai={b_['name']:b_['parent'] for b_ in BM['bones']}; H={n:P[J[n]].mean(0)/10 for n in bn}
    pre=("eye","levator","oculi","orbicularis","oris","risorius","special","temporalis","tongue","jaw"); viv=[n for n in bn if not n.startswith(pre)]
    novo={i:viv.index(n if n in viv else 'head') for i,n in enumerate(bn)}
    buf=b'';bv=[];ac=[]
    def add(a,tp,ct,alvo=None,mm=False):
        global buf
        buf+=b'\0'*(-len(buf)%4); d=dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes); 
        if alvo: d['target']=alvo
        bv.append(d); buf+=a.tobytes(); x=dict(bufferView=len(bv)-1,componentType=ct,count=len(a),type=tp)
        if mm: x.update(min=a.min(0).tolist(),max=a.max(0).tolist())
        ac.append(x); return len(ac)-1
    nodes=[];mats=[];mesh=[]
    for n in viv:
        t=H[n]-(H[pai[n]] if pai[n] else 0); d=dict(name=n,translation=np.asarray(t,float).tolist()); f=[viv.index(c) for c in viv if pai[c]==n]
        if f:d['children']=f
        nodes.append(d)
    raiz=[i for i,n in enumerate(viv) if not pai[n]]
    for k,m in o.items():
        mats.append(dict(name=k,pbrMetallicRoughness=dict(baseColorFactor=lin(CORG.get(k,0xb9bfcf)),metallicFactor=0,roughnessFactor=.6)))
        j=np.vectorize(novo.get)(m['j']).astype('u1'); w=m['w'].astype('<f4'); j=np.where(w>0,j,0).astype('u1')
        at=dict(POSITION=add((m['p']/10).astype('<f4'),'VEC3',5126,34962,True),NORMAL=add(m['n'].astype('<f4'),'VEC3',5126,34962),JOINTS_0=add(j,'VEC4',5121,34962),WEIGHTS_0=add(w,'VEC4',5126,34962))
        mesh.append(dict(name=k,primitives=[dict(attributes=at,indices=add(m['t'].ravel().astype('<u2'),'SCALAR',5123,34963),material=len(mats)-1)]))
        nodes.append(dict(name=k,mesh=len(mesh)-1,skin=0))
    ib=np.tile(np.eye(4,dtype='<f4'),(len(viv),1,1)); ib[:,3,:3]=[-H[n] for n in viv]
    g=dict(asset=dict(version='2.0',generator='gym-app avatar3d',copyright='Base MakeHuman, CC0 1.0'),scene=0,scenes=[dict(nodes=raiz+list(range(len(viv),len(nodes))))],nodes=nodes,meshes=mesh,materials=mats,skins=[dict(joints=list(range(len(viv))),inverseBindMatrices=add(ib.reshape(-1,16),'MAT4',5126))],accessors=ac,bufferViews=bv)
    buf+=b'\0'*(-len(buf)%4); g['buffers']=[dict(byteLength=len(buf))]; h=json.dumps(g).encode(); h+=b' '*(-len(h)%4)
    open(f'{GLB}/avatar-{nome}.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(h)+len(buf),len(h),0x4E4F534A)+h+struct.pack('<II',len(buf),0x004E4942)+buf)
