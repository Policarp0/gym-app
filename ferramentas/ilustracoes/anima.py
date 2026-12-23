"""Gera o WebP animado de cada exercício: anima.py <saida> <n quadros> <parte> <total> [ids]"""
import sys,os,render as R,scene,meta,numpy as np
from PIL import Image
out,n,a,k=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);ids=(sys.argv[5].split() if len(sys.argv)>5 else list(meta.M))[a::k]
R.init(512,int(os.environ.get('SPP',12)));os.makedirs(out,exist_ok=True)
for i in ids:
    if os.path.exists(f'{out}/{i}.webp'): continue
    c,w=R.prepara(i);F=[]
    for t in np.linspace(0,1,n):
        R.quadro(i,(1-np.cos(np.pi*t))/2,c);p=f'/tmp/p/an{a}.png';scene.render(p);im=Image.open(p).convert('RGBA');x=np.array(im);x[x[...,3]<6]=0;F.append(Image.fromarray(x))
    seq=F+F[-2:0:-1];d=[110]*len(seq);d[0]=380;d[n-1]=380
    seq[0].save(f'{out}/{i}.tmp.webp',save_all=True,append_images=seq[1:],duration=d,loop=0,quality=int(os.environ.get('Q',55)),method=4,minimize_size=False,alpha_quality=60);os.replace(f'{out}/{i}.tmp.webp',f'{out}/{i}.webp')
