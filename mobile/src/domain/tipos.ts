/**
 * Modelo de domínio do Gym App (ver docs/diario-de-projeto.md, Fase 4).
 * Agregados: Treino (plano), Sessao (execução), Exercicio (catálogo) e Musculo.
 * Entre agregados a referência é sempre pelo id.
 * Datas são guardadas em milissegundos (epoch) no horário local do aparelho.
 */

export type Papel = 'primario' | 'secundario';

export interface Musculo {
  id: string;
  nome: string;
  grupo: GrupoMuscular;
}

export type GrupoMuscular = 'superiores' | 'inferiores' | 'core';

export interface Envolvimento {
  musculoId: string;
  papel: Papel;
}

export interface Exercicio {
  id: string;
  nome: string;
  equipamento: string;
  envolvimentos: Envolvimento[];
  /** Passos curtos de execução (opcional). */
  instrucoes?: string[];
}

export interface ItemDoTreino {
  id: string;
  exercicioId: string;
  ordem: number;
  seriesPlanejadas: number;
}

export interface Treino {
  id: string;
  nome: string;
  descricao: string;
  cor: CorDoTreino;
  itens: ItemDoTreino[];
  arquivado: boolean;
  criadoEm: number;
}

export type CorDoTreino = 'laranja' | 'turquesa' | 'roxo' | 'azul' | 'rosa' | 'verde';

export interface Serie {
  id: string;
  numero: number;
  carga: number;
  repeticoes: number;
  rir: number;
  registradaEm: number;
}

export interface ExercicioDaSessao {
  id: string;
  exercicioId: string;
  ordem: number;
  /** Cópia das séries planejadas no momento em que a sessão começou. */
  seriesPlanejadas: number;
  series: Serie[];
}

export interface Sessao {
  id: string;
  treinoId: string;
  /** Cópia do nome do treino, para o histórico não mudar se o treino for editado. */
  treinoNome: string;
  inicio: number;
  fim: number | null;
  exercicios: ExercicioDaSessao[];
}
