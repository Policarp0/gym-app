import { garantir } from './erros';
import { novoId } from './id';
import type { CorDoTreino, ItemDoTreino, Treino } from './tipos';

/** Agregado Treino: o plano (A, B, C...). Funções puras que devolvem um novo Treino válido. */

export const LIMITES_TREINO = { nome: 30, descricao: 200, series: 10 };

function validarTexto(nome: string, descricao: string) {
  garantir(nome.trim().length > 0, 'Dê um nome ao treino.');
  garantir(nome.trim().length <= LIMITES_TREINO.nome, `O nome do treino pode ter até ${LIMITES_TREINO.nome} caracteres.`);
  garantir(descricao.length <= LIMITES_TREINO.descricao, `A descrição pode ter até ${LIMITES_TREINO.descricao} caracteres.`);
}

function validarSeries(series: number) {
  garantir(Number.isInteger(series) && series >= 1, 'Planeje pelo menos 1 série.');
  garantir(series <= LIMITES_TREINO.series, `Planeje no máximo ${LIMITES_TREINO.series} séries.`);
}

function renumerar(itens: ItemDoTreino[]): ItemDoTreino[] {
  return itens.map((item, i) => ({ ...item, ordem: i + 1 }));
}

export function criarTreino(nome: string, descricao = '', cor: CorDoTreino = 'laranja', agora = Date.now()): Treino {
  validarTexto(nome, descricao);
  return { id: novoId(agora), nome: nome.trim(), descricao: descricao.trim(), cor, itens: [], arquivado: false, criadoEm: agora };
}

export function editarTreino(treino: Treino, nome: string, descricao: string, cor: CorDoTreino): Treino {
  validarTexto(nome, descricao);
  return { ...treino, nome: nome.trim(), descricao: descricao.trim(), cor };
}

export function adicionarItem(treino: Treino, exercicioId: string, seriesPlanejadas = 3): Treino {
  validarSeries(seriesPlanejadas);
  garantir(!treino.itens.some((i) => i.exercicioId === exercicioId), 'Esse exercício já está no treino.');
  const item: ItemDoTreino = { id: novoId(), exercicioId, ordem: treino.itens.length + 1, seriesPlanejadas };
  return { ...treino, itens: [...treino.itens, item] };
}

export function removerItem(treino: Treino, itemId: string): Treino {
  garantir(treino.itens.some((i) => i.id === itemId), 'Exercício não encontrado no treino.');
  return { ...treino, itens: renumerar(treino.itens.filter((i) => i.id !== itemId)) };
}

export function moverItem(treino: Treino, itemId: string, deslocamento: -1 | 1): Treino {
  const itens = [...treino.itens].sort((a, b) => a.ordem - b.ordem);
  const i = itens.findIndex((it) => it.id === itemId);
  garantir(i >= 0, 'Exercício não encontrado no treino.');
  const j = i + deslocamento;
  if (j < 0 || j >= itens.length) return treino;
  [itens[i], itens[j]] = [itens[j], itens[i]];
  return { ...treino, itens: renumerar(itens) };
}

export function alterarSeries(treino: Treino, itemId: string, seriesPlanejadas: number): Treino {
  validarSeries(seriesPlanejadas);
  garantir(treino.itens.some((i) => i.id === itemId), 'Exercício não encontrado no treino.');
  return { ...treino, itens: treino.itens.map((i) => (i.id === itemId ? { ...i, seriesPlanejadas } : i)) };
}

/** Excluir = arquivar: o treino some da semana, mas o histórico das sessões continua intacto. */
export function arquivarTreino(treino: Treino): Treino {
  return { ...treino, arquivado: true };
}

export function podeIniciar(treino: Treino): boolean {
  return !treino.arquivado && treino.itens.length > 0;
}
