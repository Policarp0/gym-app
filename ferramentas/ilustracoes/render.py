import sys,os,importlib,numpy as np,scene,time
from rig import *;from kit import Eq
from PIL import Image
import meta
SEXO=os.environ.get('SEXO','masculino');r=Rig(SEXO)
CORPO,PRI,SEC,MUS='#a1a1aa','#FFD400','#FF9F0A',os.environ.get('MUS','#7c7d87')
MUSC=set('peito costas trapezio ombros biceps triceps antebracos abdomen obliquos lombar gluteos quadriceps posteriores adutores panturrilhas'.split())
FIX={'cabelo':'#2e2e33','short':'#222225','rosto':CORPO,'brilho':CORPO}
def cores(i):
    p,s=meta.M[i][2],meta.M[i][3];c=np.zeros((len(r.V),3))
    for k,n in enumerate(r.names): c[r.piece==k]=scene.lin(PRI if n in p else SEC if n in s else FIX.get(n,MUS if n in MUSC else CORPO))
    return c
FF_=r.F[~np.isin(r.piece[r.F[:,0]],[r.names.index(n) for n in('rosto','brilho')])]
def ease(t): return t*t*(3-2*t)
def montar(i):
    import bpy
    for o in list(bpy.data.objects):
        if o.type=='MESH': m=o.data;bpy.data.objects.remove(o);bpy.data.meshes.remove(m)
def quadro(i,t,c,cam=None):
    f,o=EX[i];p,e=f(r,t);v,info=r.pose(p)
    scene.mesh('corpo',v,FF_,'corpo',c,0)
    for m,(VV,FF,n) in e.p.items():
        q=scene.mesh('eq_'+m,np.concatenate(VV),FF,m)
        if not q.get('s'): q.data.set_sharp_from_angle(angle=.7);q['s']=1
    return v,e,list(r.warn)
def base(vs):
    a=np.concatenate(vs);b=a[a[:,1]<.09]
    if len(b)<5: return
    lo,hi=b.min(0),b.max(0);e=Eq();c=(lo+hi)/2;s=(hi-lo)+.16
    e.box([c[0],-.016,c[2]],(s[0],.03,s[2]),m='base',r=.014);V,F,n=e.p['base'];scene.mesh('base',np.concatenate(V),F,'base');return np.concatenate(V)
def prepara(i):
    montar(i);c=cores(i);pts=[];wr=[]
    for t in(0,.5,1):
        v,e,w=quadro(i,t,c);pts+=[v]+e.fit;wr+=w
        dn=v[:,1].min()
        if dn<-.012: wr.append(f'chão {dn:.3f} t{t}')
    o=EX[i][1];b=base(pts) if o['el']>-5 else None;pts=np.concatenate(pts+([b] if b is not None else []));scene.camera(pts,o['az'],o['el'],1.03);return c,wr
EX={}
for m in('ex_a','ex_b','ex_c','ex_d'):
    if os.path.exists(m+'.py'): EX.update(importlib.import_module(m).EX)
for _i,(_a,_e) in importlib.import_module('ex_d').CAMERA.items(): EX[_i][1].update(az=_a,el=_e)
def init(res,spp): scene.init(res,spp);scene.mat('base','#5b5b62',.8)
if __name__=='__main__':
    out=sys.argv[1];ids=sys.argv[2:] or list(EX)
    if ids[0][0]=='@': ids=list(importlib.import_module(ids[0][1:].split('/')[0]).EX);a,n=map(int,sys.argv[3].split('/'));ids=ids[a::1][:0] or np.array_split(ids,n)[a].tolist()
    init(300,8);os.makedirs('/tmp/p',exist_ok=True);T=[]
    for i in ids:
        try: c,w=prepara(i)
        except Exception as x: print('ERRO',i,repr(x));continue
        if w: print('AVISO',i,sorted(set(w)))
        im=Image.new('RGB',(600,300),'#161618')
        for k,t in enumerate((0,1)): quadro(i,t,c);scene.render('/tmp/p/q%s.png'%out);q=Image.open('/tmp/p/q%s.png'%out);im.paste(q,(k*300,0),q)
        from PIL import ImageDraw;ImageDraw.Draw(im).text((6,4),i,'white');T.append(im)
    n=3;H=(len(T)+n-1)//n;S=Image.new('RGB',(600*n,300*H))
    for k,im in enumerate(T): S.paste(im,(k%n*600,k//n*300))
    S.save(f'/tmp/p/{out}.png')
