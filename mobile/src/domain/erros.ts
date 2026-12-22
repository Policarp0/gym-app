/** Erro lançado quando uma regra de negócio (invariante) seria violada. */
export class ErroDeDominio extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = 'ErroDeDominio';
  }
}

export function garantir(condicao: unknown, mensagem: string): asserts condicao {
  if (!condicao) throw new ErroDeDominio(mensagem);
}
