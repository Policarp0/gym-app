import { garantir } from './erros';
import { novoId } from './id';
import { mesmaSemana } from './semana';
import type { ExercicioDaSessao, Serie, Sessao, Treino } from './tipos';

/**
 * Agregado Sessao: a execução de um treino. A Sessao é a raiz: tudo passa por ela,
 * e ela garante as invariantes (ex.: sessão finalizada não aceita série nova).
 */

export const RIR_EFETIVA = 3; // série efetiva: RIR de 0 a 3 (glossário)
export const LIMITES_SERIE = { carga: 1000, repeticoes: 200, rir: 10 };

export interface DadosDaSerie {
  carga: number;
  repeticoes: number;
  rir: number;
}

function validarSerie({ carga, repeticoes, rir }: DadosDaSerie) {
  garantir(Number.isFinite(carga) && carga >= 0, 'A carga não pode ser negativa.');
  garantir(carga <= LIMITES_SERIE.carga, `Carga máxima: ${LIMITES_SERIE.carga} kg.`);
  garantir(Number.isInteger(repeticoes) && repeticoes >= 1, 'Registre pelo menos 1 repetição.');
  garantir(repeticoes <= LIMITES_SERIE.repeticoes, `Máximo de ${LIMITES_SERIE.repeticoes} repetições.`);
  garantir(Number.isInteger(rir) && rir >= 0 && rir <= LIMITES_SERIE.rir, `O RIR vai de 0 a ${LIMITES_SERIE.rir}.`);
}

function exercicioDaSessao(sessao: Sessao, id: string): ExercicioDaSessao {
  const ex = sessao.exercicios.find((e) => e.id === id);
  garantir(ex, 'Exercício não encontrado nesta sessão.');
  return ex;
}

function garantirAberta(sessao: Sessao) {
  garantir(sessao.fim === null, 'Esta sessão já foi finalizada.');
}

function trocar(sessao: Sessao, ex: ExercicioDaSessao): Sessao {
  return { ...sessao, exercicios: sessao.exercicios.map((e) => (e.id === ex.id ? ex : e)) };
}

export function iniciarSessao(treino: Treino, inicio = Date.now()): Sessao {
  garantir(!treino.arquivado, 'Este treino foi excluído.');
  garantir(treino.itens.length > 0, 'Adicione exercícios ao treino antes de começar.');
  const itens = [...treino.itens].sort((a, b) => a.ordem - b.ordem);
  return {
    id: novoId(inicio),
    treinoId: treino.id,
    treinoNome: treino.nome,
    inicio,
    fim: null,
    exercicios: itens.map((item, i) => ({
      id: novoId(inicio),
      exercicioId: item.exercicioId,
      ordem: i + 1,
      seriesPlanejadas: item.seriesPlanejadas,
      series: [],
    })),
  };
}

export function registrarSerie(sessao: Sessao, exercicioDaSessaoId: string, dados: DadosDaSerie, agora = Date.now()): Sessao {
  garantirAberta(sessao);
  validarSerie(dados);
  const ex = exercicioDaSessao(sessao, exercicioDaSessaoId);
  const serie: Serie = { id: novoId(agora), numero: ex.series.length + 1, ...dados, registradaEm: agora };
  return trocar(sessao, { ...ex, series: [...ex.series, serie] });
}

export function corrigirSerie(sessao: Sessao, exercicioDaSessaoId: string, serieId: string, dados: DadosDaSerie): Sessao {
  validarSerie(dados);
  const ex = exercicioDaSessao(sessao, exercicioDaSessaoId);
  garantir(ex.series.some((s) => s.id === serieId), 'Série não encontrada.');
  return trocar(sessao, { ...ex, series: ex.series.map((s) => (s.id === serieId ? { ...s, ...dados } : s)) });
}

export function removerSerie(sessao: Sessao, exercicioDaSessaoId: string, serieId: string): Sessao {
  garantirAberta(sessao);
  const ex = exercicioDaSessao(sessao, exercicioDaSessaoId);
  const series = ex.series.filter((s) => s.id !== serieId).map((s, i) => ({ ...s, numero: i + 1 }));
  return trocar(sessao, { ...ex, series });
}

/** Troca o exercício (aparelho ocupado). Só antes de registrar séries nele. */
export function trocarExercicio(sessao: Sessao, exercicioDaSessaoId: string, novoExercicioId: string): Sessao {
  garantirAberta(sessao);
  const ex = exercicioDaSessao(sessao, exercicioDaSessaoId);
  garantir(ex.series.length === 0, 'Já há séries registradas neste exercício. Apague-as antes de trocar.');
  garantir(!sessao.exercicios.some((e) => e.exercicioId === novoExercicioId && e.id !== ex.id), 'Esse exercício já está na sessão.');
  return trocar(sessao, { ...ex, exercicioId: novoExercicioId });
}

export function finalizarSessao(sessao: Sessao, fim = Date.now()): Sessao {
  garantirAberta(sessao);
  garantir(fim >= sessao.inicio, 'O fim não pode ser antes do início.');
  return { ...sessao, fim };
}

/** Invariante: a data só pode ser corrigida dentro da semana vigente, e nunca para o futuro. */
export function corrigirInicio(sessao: Sessao, novoInicio: number, agora = Date.now()): Sessao {
  garantir(mesmaSemana(sessao.inicio, agora), 'Só dá para corrigir sessões da semana atual.');
  garantir(mesmaSemana(novoInicio, agora), 'A nova data precisa ser desta semana.');
  garantir(novoInicio <= agora, 'A data não pode estar no futuro.');
  const duracao = sessao.fim === null ? null : sessao.fim - sessao.inicio;
  return { ...sessao, inicio: novoInicio, fim: duracao === null ? null : novoInicio + duracao };
}

export function totalDeSeries(sessao: Sessao): number {
  return sessao.exercicios.reduce((t, e) => t + e.series.length, 0);
}

export function seriesPlanejadasNaSessao(sessao: Sessao): number {
  return sessao.exercicios.reduce((t, e) => t + e.seriesPlanejadas, 0);
}

/** Completa = finalizada e com todas as séries planejadas feitas. Só ela conta para a semana. */
export function estaCompleta(sessao: Sessao): boolean {
  return sessao.fim !== null && sessao.exercicios.every((e) => e.series.length >= e.seriesPlanejadas);
}

export function serieEhEfetiva(serie: Serie): boolean {
  return serie.rir <= RIR_EFETIVA;
}

export function tonelagemDaSessao(sessao: Sessao): number {
  return sessao.exercicios.reduce((t, e) => t + e.series.reduce((s, x) => s + x.carga * x.repeticoes, 0), 0);
}
