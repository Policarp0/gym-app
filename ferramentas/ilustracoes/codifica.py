"""Junta os quadros em WebP animado (vai e volta): codifica.py <quadros> <saida> <lado> <qualidade>"""
import sys,os,glob
from PIL import Image
from multiprocessing import Pool
src,out,lado,q=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);os.makedirs(out,exist_ok=True)
def f(p):
    S=Image.open(p);n=S.width//512;F=[S.crop((512*j,0,512*j+512,512)) for j in range(n)]
    if lado!=512: F=[x.convert('RGBa').resize((lado,lado),Image.LANCZOS).convert('RGBA') for x in F]
    seq=F+F[-2:0:-1];d=[110]*len(seq);d[0]=d[n-1]=380;o=f'{out}/{os.path.basename(p)[:-4]}.webp'
    seq[0].save(o,save_all=True,append_images=seq[1:],duration=d,loop=0,quality=q,method=6,minimize_size=True,alpha_quality=50);return os.path.getsize(o)
if __name__=='__main__':
    fs=sorted(glob.glob(src+'/*.png'))
    with Pool(4) as P: t=P.map(f,fs)
    print(len(t),'arquivos',round(sum(t)/1e6,2),'MB; média',round(sum(t)/len(t)/1e3),'KB; maior',round(max(t)/1e3),'KB')
