import meta,json,sys
q=lambda s:"'"+s.replace("'","\\'")+"'"
o=["import type { Exercicio } from '@/domain/tipos';","","/**"," * Catálogo ilustrado. Gerado por ferramentas/ilustracoes/gera_ts.py a partir de catalogo.txt: edite lá, não aqui."," * primario = agonista; secundario = sinergista. Nunca mude um id já publicado: o histórico do usuário aponta para ele."," */","type Linha = [id: string, nome: string, equipamento: string, agonistas: string[], sinergistas: string[], instrucoes: string[]];","","const LINHAS: Linha[] = ["]
for i,(n,e,a,b) in meta.M.items(): o+=["  [",f"    {q(i)}, {q(n)}, {q(e)},",f"    [{', '.join(map(q,a))}], [{', '.join(map(q,b))}],","    [",*[f"      {q(p.strip())}," for p in meta.INFO[i]['passos']],"    ],","  ],"]
o+=["];","","export const EXERCICIOS_CATALOGO: Exercicio[] = LINHAS.map(([id, nome, equipamento, agonistas, sinergistas, instrucoes]) => ({","  id,","  nome,","  equipamento,","  envolvimentos: [","    ...agonistas.map((musculoId) => ({ musculoId, papel: 'primario' as const })),","    ...sinergistas.map((musculoId) => ({ musculoId, papel: 'secundario' as const })),","  ],","  instrucoes,","}));",""]
open(sys.argv[1],'w').write('\n'.join(o))
