import { serieEhEfetiva } from './sessao';
import type { Exercicio, Papel, Sessao } from './tipos';

/**
 * Volume por músculo (glossário): séries efetivas (RIR 0 a 3) por semana.
 * O músculo secundário conta pela metade (Pelland et al., 2024). Os pesos são dados, não regra fixa.
 */
export const PESO_POR_PAPEL: Record<Papel, number> = { primario: 1, secundario: 0.5 };

export interface VolumeDoMusculo {
  musculoId: string;
  seriesEfetivas: number;
  tonelagem: number;
}

export function volumePorMusculo(
  sessoes: Sessao[],
  exercicios: Map<string, Exercicio>,
  pesos: Record<Papel, number> = PESO_POR_PAPEL,
): Map<string, VolumeDoMusculo> {
  const resultado = new Map<string, VolumeDoMusculo>();
  for (const sessao of sessoes) {
    for (const ex of sessao.exercicios) {
      const exercicio = exercicios.get(ex.exercicioId);
      if (!exercicio) continue;
      const efetivas = ex.series.filter(serieEhEfetiva).length;
      const tonelagem = ex.series.reduce((t, s) => t + s.carga * s.repeticoes, 0);
      for (const env of exercicio.envolvimentos) {
        const peso = pesos[env.papel];
        const atual = resultado.get(env.musculoId) ?? { musculoId: env.musculoId, seriesEfetivas: 0, tonelagem: 0 };
        atual.seriesEfetivas += efetivas * peso;
        atual.tonelagem += tonelagem * peso;
        resultado.set(env.musculoId, atual);
      }
    }
  }
  return resultado;
}

/** Melhor série de um exercício numa sessão: maior carga; empate, mais repetições. */
export interface PontoDeEvolucao {
  sessaoId: string;
  data: number;
  melhorCarga: number;
  repeticoes: number;
  /** 1RM estimado (fórmula de Epley), útil para comparar cargas e repetições diferentes. */
  rmEstimado: number;
}

export function evolucaoDoExercicio(sessoes: Sessao[], exercicioId: string): PontoDeEvolucao[] {
  const pontos: PontoDeEvolucao[] = [];
  for (const sessao of [...sessoes].sort((a, b) => a.inicio - b.inicio)) {
    const series = sessao.exercicios.filter((e) => e.exercicioId === exercicioId).flatMap((e) => e.series);
    if (series.length === 0) continue;
    const melhor = series.reduce((m, s) => (s.carga > m.carga || (s.carga === m.carga && s.repeticoes > m.repeticoes) ? s : m));
    const rm = Math.max(...series.map((s) => s.carga * (1 + s.repeticoes / 30)));
    pontos.push({ sessaoId: sessao.id, data: sessao.inicio, melhorCarga: melhor.carga, repeticoes: melhor.repeticoes, rmEstimado: Math.round(rm * 10) / 10 });
  }
  return pontos;
}
