/**
 * Porta para o banco SQLite (portas e adaptadores). O app usa o adaptador do expo-sqlite;
 * os testes usam o node:sqlite. O resto do código não sabe qual é.
 */
export type Parametro = string | number | null;

export interface Banco {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: Parametro[]): Promise<void>;
  all<T>(sql: string, params?: Parametro[]): Promise<T[]>;
  first<T>(sql: string, params?: Parametro[]): Promise<T | null>;
  transacao(tarefa: () => Promise<void>): Promise<void>;
}

const MIGRACOES: string[] = [
  `
  CREATE TABLE treinos (
    id TEXT PRIMARY KEY NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT NOT NULL DEFAULT '',
    cor TEXT NOT NULL,
    arquivado INTEGER NOT NULL DEFAULT 0,
    criado_em INTEGER NOT NULL
  );
  CREATE TABLE itens_treino (
    id TEXT PRIMARY KEY NOT NULL,
    treino_id TEXT NOT NULL REFERENCES treinos(id) ON DELETE CASCADE,
    exercicio_id TEXT NOT NULL,
    ordem INTEGER NOT NULL,
    series_planejadas INTEGER NOT NULL
  );
  CREATE INDEX ix_itens_treino ON itens_treino(treino_id);
  CREATE TABLE sessoes (
    id TEXT PRIMARY KEY NOT NULL,
    treino_id TEXT NOT NULL,
    treino_nome TEXT NOT NULL,
    inicio INTEGER NOT NULL,
    fim INTEGER
  );
  CREATE INDEX ix_sessoes_inicio ON sessoes(inicio);
  CREATE TABLE exercicios_sessao (
    id TEXT PRIMARY KEY NOT NULL,
    sessao_id TEXT NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
    exercicio_id TEXT NOT NULL,
    ordem INTEGER NOT NULL,
    series_planejadas INTEGER NOT NULL
  );
  CREATE INDEX ix_exs_sessao ON exercicios_sessao(sessao_id);
  CREATE INDEX ix_exs_exercicio ON exercicios_sessao(exercicio_id);
  CREATE TABLE series (
    id TEXT PRIMARY KEY NOT NULL,
    exercicio_sessao_id TEXT NOT NULL REFERENCES exercicios_sessao(id) ON DELETE CASCADE,
    numero INTEGER NOT NULL,
    carga REAL NOT NULL,
    repeticoes INTEGER NOT NULL,
    rir INTEGER NOT NULL,
    registrada_em INTEGER NOT NULL
  );
  CREATE INDEX ix_series_ex ON series(exercicio_sessao_id);
  CREATE TABLE resultados_semana (
    chave TEXT PRIMARY KEY NOT NULL,
    meta INTEGER NOT NULL,
    concluidos INTEGER NOT NULL
  );
  CREATE TABLE config (
    chave TEXT PRIMARY KEY NOT NULL,
    valor TEXT NOT NULL
  );
  `,
];

export async function migrar(banco: Banco): Promise<void> {
  await banco.exec('PRAGMA foreign_keys = ON;');
  const linha = await banco.first<{ user_version: number }>('PRAGMA user_version');
  let versao = linha?.user_version ?? 0;
  while (versao < MIGRACOES.length) {
    const sql = MIGRACOES[versao];
    await banco.transacao(async () => {
      await banco.exec(sql);
    });
    versao++;
    await banco.exec(`PRAGMA user_version = ${versao}`);
  }
}
