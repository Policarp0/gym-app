"""Renderiza os quadros de cada exercício: SEXO=... anima.py <pasta> <n quadros> <parte> <total> [ids]"""
import sys,os,render as R,scene,meta,numpy as np
from PIL import Image
out,n,a,k=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);ids=(sys.argv[5].split() if len(sys.argv)>5 else list(meta.M))
R.init(512,int(os.environ.get('SPP',12)));out=f'{out}/{R.SEXO}';os.makedirs(out,exist_ok=True)
for i in ids:
    try: os.close(os.open(f'{out}/{i}.lock',os.O_CREAT|os.O_EXCL))   # cada processo pega o próximo livre
    except FileExistsError: continue
    c,w=R.prepara(i);S=Image.new('RGBA',(512*n,512))
    for j,t in enumerate(np.linspace(0,1,n)):
        R.quadro(i,(1-np.cos(np.pi*t))/2,c);p=f'/tmp/p/an{R.SEXO}{a}.png';scene.render(p);x=np.array(Image.open(p).convert('RGBA'));x[x[...,3]<6]=0;S.paste(Image.fromarray(x),(512*j,0))
    S.save(f'{out}/{i}.png',compress_level=1)
