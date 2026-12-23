"""Cria mobile/src/catalogo/imagens.ts a partir dos .webp em mobile/assets/exercicios/<sexo>/: gera_imagens.py <raiz do repositório>"""
import os,sys,meta
raiz=os.path.join(sys.argv[1],'mobile');tem=lambda s,i:os.path.exists(f'{raiz}/assets/exercicios/{s}/{i}.webp')
L=["/** Gerado por ferramentas/ilustracoes/gera_imagens.py. Ilustração animada de cada exercício, por id e sexo do boneco. */",
   "export const IMAGENS_EXERCICIOS: Record<string, { masculino: number; feminino?: number }> = {"]
for i in meta.M:
    if tem('masculino',i): L.append(f"  '{i}': {{ "+', '.join(f"{s}: require('../../assets/exercicios/{s}/{i}.webp')" for s in('masculino','feminino') if tem(s,i))+' },')
open(f'{raiz}/src/catalogo/imagens.ts','w').write('\n'.join(L+['};',''])) 
