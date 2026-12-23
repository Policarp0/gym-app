import gzip,json,struct,numpy as np
import os
A=os.environ.get('ARA3D','ara3d-data/package/assets')+'/'  # npm pack ara3d-data (CC0)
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
