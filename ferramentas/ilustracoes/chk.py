"""Confere alcance, chão e punhos sem renderizar: chk.py <sexo>"""
import os,sys;os.environ['SEXO']=sys.argv[1]
import render as R
r=R.r;print(sys.argv[1],'braço',r.la,'perna',r.ll,'ombro',r.S0,'quadril',r.H0,'alt',r.V[:,1].max())
for i in R.meta.M:
    w=set()
    for t in(0,.25,.5,.75,1):
        v,_=r.pose(R.EX[i][0](r,t)[0]);w|=set(r.warn);d=v[:,1].min()
        if d<-.012: w.add(f'chão {d:.3f} t{t}')
    if w: print(i,sorted(w))
