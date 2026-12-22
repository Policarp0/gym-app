import { chaveDaSemana, inicioDaSemana, somarSemanas } from '@/domain/semana';
import type { Exercicio, Papel, Sessao } from '@/domain/tipos';
import { evolucaoDoExercicio, volumePorMusculo } from '@/domain/volume';

/**
 * Meta padrão de séries efetivas por músculo na semana, usada só para graduar a cor do avatar.
 * Referência: Schoenfeld et al. (2017), que associa 10 ou mais séries semanais a maior hipertrofia.
 */
export const META_DE_SERIES = 10;

export interface SemanaDoMusculo {
  chave: string;
  inicio: number;
  seriesEfetivas: number;
  tonelagem: number;
}

export interface ExercicioDoMusculo {
  exercicioId: string;
  nome: string;
  papel: Papel;
  /** Todas as séries registradas no período, efetivas ou não. */
  series: number;
  melhorCarga: number;
  repeticoesDaMelhor: number;
  /** Variação do 1RM estimado entre a primeira e a última sessão do período (0,05 = +5%); null com menos de 2 sessões. */
  variacao: number | null;
  ultimaVez: number;
}

export interface ProgressoDoMusculo {
  musculoId: string;
  meta: number;
  /** Da mais antiga para a atual; semanas sem treino aparecem com zero. */
  semanas: SemanaDoMusculo[];
  semanaAtual: SemanaDoMusculo;
  semanaAnterior: SemanaDoMusculo;
  /** Exercícios diferentes que trabalharam o músculo nesta semana. */
  exerciciosNaSemana: number;
  /** Séries registradas nesta semana, efetivas ou não. */
  seriesNaSemana: number;
  /** Exercícios do período, do mais recente para o mais antigo. */
  exercicios: ExercicioDoMusculo[];
  ultimoTreino: number | null;
}

export function progressoDoMusculo(
  musculoId: string,
  sessoes: Sessao[],
  exercicios: Map<string, Exercicio>,
  agora: number,
  opcoes: { semanas?: number; meta?: number } = {},
): ProgressoDoMusculo {
  const total = Math.max(2, opcoes.semanas ?? 8);
  const papelDe = (exercicioId: string) => exercicios.get(exercicioId)?.envolvimentos.find((e) => e.musculoId === musculoId)?.papel;

  const doPeriodo = new Map<string, Sessao[]>();
  const semanas = Array.from({ length: total }, (_, i) => {
    const inicio = somarSemanas(inicioDaSemana(agora), i - total + 1);
    const chave = chaveDaSemana(inicio);
    doPeriodo.set(chave, []);
    return { chave, inicio };
  });
  let ultimoTreino: number | null = null;
  for (const s of sessoes) {
    doPeriodo.get(chaveDaSemana(s.inicio))?.push(s);
    const treinou = s.exercicios.some((e) => e.series.length > 0 && papelDe(e.exercicioId));
    if (treinou && (ultimoTreino === null || s.inicio > ultimoTreino)) ultimoTreino = s.inicio;
  }

  const comVolume = semanas.map<SemanaDoMusculo>((s) => {
    const v = volumePorMusculo(doPeriodo.get(s.chave)!, exercicios).get(musculoId);
    return { ...s, seriesEfetivas: v?.seriesEfetivas ?? 0, tonelagem: v?.tonelagem ?? 0 };
  });

  const sessoesDoPeriodo = [...doPeriodo.values()].flat();
  const ids = new Set(sessoesDoPeriodo.flatMap((s) => s.exercicios.filter((e) => e.series.length > 0).map((e) => e.exercicioId)));
  const lista: ExercicioDoMusculo[] = [];
  for (const id of ids) {
    const papel = papelDe(id);
    if (!papel) continue;
    const pontos = evolucaoDoExercicio(sessoesDoPeriodo, id);
    const primeiro = pontos[0];
    const ultimo = pontos[pontos.length - 1];
    const melhor = pontos.reduce((m, p) => (p.melhorCarga > m.melhorCarga || (p.melhorCarga === m.melhorCarga && p.repeticoes > m.repeticoes) ? p : m));
    lista.push({
      exercicioId: id,
      nome: exercicios.get(id)!.nome,
      papel,
      series: contarSeries(sessoesDoPeriodo, (e) => e === id),
      melhorCarga: melhor.melhorCarga,
      repeticoesDaMelhor: melhor.repeticoes,
      variacao: pontos.length >= 2 && primeiro.rmEstimado > 0 ? ultimo.rmEstimado / primeiro.rmEstimado - 1 : null,
      ultimaVez: ultimo.data,
    });
  }
  lista.sort((a, b) => b.ultimaVez - a.ultimaVez || b.series - a.series);

  const destaSemana = doPeriodo.get(semanas[total - 1].chave)!;
  const idsDaSemana = new Set(
    destaSemana.flatMap((s) => s.exercicios.filter((e) => e.series.length > 0 && papelDe(e.exercicioId)).map((e) => e.exercicioId)),
  );
  return {
    musculoId,
    meta: opcoes.meta ?? META_DE_SERIES,
    semanas: comVolume,
    semanaAtual: comVolume[total - 1],
    semanaAnterior: comVolume[total - 2],
    exerciciosNaSemana: idsDaSemana.size,
    seriesNaSemana: contarSeries(destaSemana, (id) => !!papelDe(id)),
    exercicios: lista,
    ultimoTreino,
  };
}

function contarSeries(sessoes: Sessao[], filtro: (exercicioId: string) => boolean): number {
  return sessoes.reduce((t, s) => t + s.exercicios.reduce((n, e) => n + (filtro(e.exercicioId) ? e.series.length : 0), 0), 0);
}

/** Intensidade (0 a 1) de cada músculo na semana de `agora`, para colorir o avatar. */
export function intensidadesDaSemana(
  sessoes: Sessao[],
  exercicios: Map<string, Exercicio>,
  agora: number,
  meta: number = META_DE_SERIES,
): Record<string, number> {
  const chave = chaveDaSemana(agora);
  const volumes = volumePorMusculo(sessoes.filter((s) => chaveDaSemana(s.inicio) === chave), exercicios);
  return Object.fromEntries([...volumes].map(([id, v]) => [id, Math.min(1, v.seriesEfetivas / meta)]));
}
