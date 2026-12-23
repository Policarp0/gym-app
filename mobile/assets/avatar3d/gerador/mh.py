import gzip,json,struct,numpy as np
import os
A='ara3d-data/package/assets/'  # npm pack ara3d-data (CC0)
def pack(f):
    b=gzip.decompress(open(A+f,'rb').read()); n=struct.unpack('<I',b[4:8])[0]
    h=json.loads(b[8:8+n]); o=8+n
    T={'Uint32Array':'<u4','Uint8Array':'u1','Float32Array':'<f4','Uint16Array':'<u2'}
    best=None
    for pad in range(8):
        if (o+pad)%4==0: best=o+pad;break
    return h['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],best+a['offset']) for a in h['arrays']}
BM,B=pack('base.pack'); TM,T=pack('targets.pack')
def tgt(name):
    o,n,s=TM['targets'][name]
    d=[np.cumsum(T[c+'lo'][o:o+n].astype(np.int64)|(T[c+'hi'][o:o+n].astype(np.int64)<<8)).astype(np.uint16).astype(np.int16)*s for c in 'xyz']
    return np.cumsum(T['idx'][o:o+n].astype(np.int64))&0xffff,np.stack(d,1)
def morph(w):
    P=B['positions'].reshape(-1,3).astype(float).copy()
    for k,v in w.items():
        i,d=tgt(k); np.add.at(P,i,d*v)
    return P
def corpo(sexo,musc=.7,extra={}):
    w={}
    for e in ['african','asian','caucasian']: w[f'macrodetails/{e}-{sexo}-young']=1/3
    for m,a in [('averagemuscle',1-musc),('maxmuscle',musc)]:
        w[f'macrodetails/universal-{sexo}-young-{m}-averageweight']=a
        w[f'macrodetails/proportions/{sexo}-young-{m}-averageweight-idealproportions']=a*.6
        if sexo=='female':
            w[f'breast/female-young-{m}-averageweight-mincup-maxfirmness']=a*.5
    w.update(extra); return morph(w)
F=B['faceVerts'].reshape(-1,4).astype(int)
def proxy(nome,P):
    """Malha auxiliar (cabelo, olhos, sobrancelha...) ajustada ao corpo P: posições, faces, UVs."""
    m,a=pack('proxies/'+nome+'.pack'); r=a['refs'].reshape(-1,3).astype(int); w=a['weights'].reshape(-1,3); o=a['offsets'].reshape(-1,3).astype(float).copy()
    for e,s in enumerate(m['scale']):
        if s: o[:,e]*=abs(P[int(s[0]),e]-P[int(s[1]),e])/s[2]
    V=(P[r]*w[:,:,None]).sum(1)+o; fs=a['faceSizes']; T=[];TU=[];i=0; fv=a['faceVerts'].astype(int); fu=a['faceUVs'].astype(int)
    passo=4 if len(fv)==4*len(fs) else None
    for n in fs:
        k=passo or n
        for j in range(1,n-1): T.append((fv[i],fv[i+j],fv[i+j+1])); TU.append((fu[i],fu[i+j],fu[i+j+1]))
        i+=k
    return V,np.array(T),np.array(TU),a['uvs'].reshape(-1,2),m,r,w
