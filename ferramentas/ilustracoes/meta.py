import os
EQ={'Barra','Halteres','Máquina','Polia','Peso do corpo','Kettlebell','Elástico','Banco','Anilha'}
M={};INFO={}
for l in open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'catalogo.txt')):
    if l[0]=='#' or not l.strip(): continue
    p=l.rstrip('\n').split('|');assert len(p)==7,p;assert p[2] in EQ,p
    i,n,q,a,b,ref,st=p;assert i not in M,i;M[i]=[n,q,a.split(),b.split()];INFO[i]=dict(ref=ref,passos=st.split('/'));assert a and len(INFO[i]['passos'])==3,i
    assert not set(a.split())&set(b.split()),i
