/**
 * Ponte simples entre a tela do catálogo e quem a abriu: quem abre registra o que fazer
 * com o exercício escolhido; o catálogo chama e fecha.
 */
type AoEscolher = (exercicioId: string) => Promise<void> | void;

let pendente: { aoEscolher: AoEscolher; jaEscolhidos: string[]; titulo: string } | null = null;

export function prepararSelecao(titulo: string, jaEscolhidos: string[], aoEscolher: AoEscolher) {
  pendente = { titulo, jaEscolhidos, aoEscolher };
}

export function selecaoPendente() {
  return pendente;
}

export function limparSelecao() {
  pendente = null;
}
