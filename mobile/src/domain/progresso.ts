import { estaCompleta } from './sessao';
import { chaveDaSemana, diasRestantes, inicioDaSemana, somarSemanas } from './semana';
import type { Sessao, Treino } from './tipos';

/** Situação de um treino dentro de uma semana. */
export type SituacaoDoTreino = 'concluido' | 'em_andamento' | 'incompleto' | 'pendente';

export interface TreinoNaSemana {
  treino: Treino;
  situacao: SituacaoDoTreino;
  sessaoId: string | null;
}

export interface StatusDaSemana {
  chave: string;
  treinos: TreinoNaSemana[];
  concluidos: number;
  meta: number;
  completa: boolean;
}

/** Calcula a semana a partir dos fatos (sessões); nada disso é guardado (ADR 5). */
export function statusDaSemana(treinosAtivos: Treino[], sessoesDaSemana: Sessao[], dataNaSemana: number): StatusDaSemana {
  const treinos = treinosAtivos.map<TreinoNaSemana>((treino) => {
    const doTreino = sessoesDaSemana.filter((s) => s.treinoId === treino.id).sort((a, b) => b.inicio - a.inicio);
    const completa = doTreino.find(estaCompleta);
    if (completa) return { treino, situacao: 'concluido', sessaoId: completa.id };
    const aberta = doTreino.find((s) => s.fim === null);
    if (aberta) return { treino, situacao: 'em_andamento', sessaoId: aberta.id };
    if (doTreino.length > 0) return { treino, situacao: 'incompleto', sessaoId: doTreino[0].id };
    return { treino, situacao: 'pendente', sessaoId: null };
  });
  const concluidos = treinos.filter((t) => t.situacao === 'concluido').length;
  const meta = treinosAtivos.length;
  return { chave: chaveDaSemana(dataNaSemana), treinos, concluidos, meta, completa: meta > 0 && concluidos >= meta };
}

/** Em risco: faltam treinos e os dias que restam (sem contar hoje) não passam do que falta. */
export function semanaEmRisco(status: StatusDaSemana, agora: number): boolean {
  const pendentes = status.meta - status.concluidos;
  return pendentes > 0 && diasRestantes(agora) <= pendentes;
}

/** Resultado de uma semana já registrado (fato: qual era a meta e quantos foram concluídos). */
export interface ResultadoDaSemana {
  chave: string;
  meta: number;
  concluidos: number;
}

export function semanaConcluida(r: ResultadoDaSemana | undefined): boolean {
  return !!r && r.meta > 0 && r.concluidos >= r.meta;
}

export interface Ofensiva {
  atual: number;
  recorde: number;
  /** A semana atual já está garantida? */
  semanaAtualConcluida: boolean;
}

/**
 * Ofensiva = semanas seguidas com todos os treinos concluídos.
 * A semana atual só soma quando concluída; enquanto está em andamento, não quebra a sequência.
 */
export function calcularOfensiva(resultados: ResultadoDaSemana[], agora: number): Ofensiva {
  const porChave = new Map(resultados.map((r) => [r.chave, r]));
  const chaveAtual = chaveDaSemana(agora);
  const semanaAtualConcluida = semanaConcluida(porChave.get(chaveAtual));

  let atual = semanaAtualConcluida ? 1 : 0;
  let cursor = somarSemanas(inicioDaSemana(agora), -1);
  while (semanaConcluida(porChave.get(chaveDaSemana(cursor)))) {
    atual++;
    cursor = somarSemanas(cursor, -1);
  }

  let recorde = 0;
  let corrida = 0;
  const chaves = [...porChave.keys()].sort();
  let anterior: string | null = null;
  for (const chave of chaves) {
    if (!semanaConcluida(porChave.get(chave))) {
      corrida = 0;
    } else {
      const seguida = anterior !== null && chaveDaSemana(somarSemanas(dataDeChave(anterior), 1)) === chave;
      corrida = seguida && corrida > 0 ? corrida + 1 : 1;
    }
    recorde = Math.max(recorde, corrida);
    anterior = chave;
  }
  return { atual, recorde: Math.max(recorde, atual), semanaAtualConcluida };
}

function dataDeChave(chave: string): number {
  const [a, m, d] = chave.split('-').map(Number);
  return new Date(a, m - 1, d).getTime();
}
