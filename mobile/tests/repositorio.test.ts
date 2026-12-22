import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';

import { migrar, type Banco, type Parametro } from '@/data/banco';
import { Repositorio } from '@/data/repositorio';
import { finalizarSessao, iniciarSessao, registrarSerie } from '@/domain/sessao';
import { adicionarItem, arquivarTreino, criarTreino } from '@/domain/treino';

function bancoDeTeste(): Banco {
  const db = new DatabaseSync(':memory:');
  return {
    async exec(sql) { db.exec(sql); },
    async run(sql, params: Parametro[] = []) { db.prepare(sql).run(...params); },
    async all<T>(sql: string, params: Parametro[] = []) { return db.prepare(sql).all(...params) as T[]; },
    async first<T>(sql: string, params: Parametro[] = []) { return (db.prepare(sql).get(...params) as T) ?? null; },
    async transacao(t) { db.exec('BEGIN'); try { await t(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } },
  };
}

const seg = new Date(2026, 11, 21, 10).getTime();
const semanaPassada = new Date(2026, 11, 14, 10).getTime();

async function novoRepo() {
  const banco = bancoDeTeste();
  await migrar(banco);
  await migrar(banco); // idempotente
  return new Repositorio(banco);
}

describe('repositório', () => {
  it('salva e lê treino com itens; arquivado some da lista', async () => {
    const repo = await novoRepo();
    let t = adicionarItem(adicionarItem(criarTreino('A', '', 'laranja', seg), 'supino-reto-barra', 3), 'triceps-corda', 2);
    await repo.salvarTreino(t, seg);
    const lido = await repo.treino(t.id);
    expect(lido).toEqual(t);
    t = arquivarTreino(t);
    await repo.salvarTreino(t, seg);
    expect(await repo.treinos()).toHaveLength(0);
    expect(await repo.treino(t.id)).not.toBeNull();
  });

  it('salva sessão a cada série, recupera em andamento e pré-preenche com a última vez', async () => {
    const repo = await novoRepo();
    const t = adicionarItem(criarTreino('A', '', 'laranja', semanaPassada), 'supino-reto-barra', 1);
    await repo.salvarTreino(t, semanaPassada);

    let antiga = iniciarSessao(t, semanaPassada);
    antiga = registrarSerie(antiga, antiga.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 2 }, semanaPassada);
    antiga = finalizarSessao(antiga, semanaPassada + 60000);
    await repo.salvarSessao(antiga, semanaPassada);

    let atual = iniciarSessao(t, seg);
    await repo.salvarSessao(atual, seg);
    expect((await repo.sessaoEmAndamento())?.id).toBe(atual.id);

    const ultimo = await repo.ultimoDesempenho('supino-reto-barra', atual.id);
    expect(ultimo.map((s) => s.carga)).toEqual([60]);

    atual = registrarSerie(atual, atual.exercicios[0].id, { carga: 62.5, repeticoes: 8, rir: 1 }, seg);
    await repo.salvarSessao(atual, seg);
    expect((await repo.sessao(atual.id))?.exercicios[0].series[0].carga).toBe(62.5);

    atual = finalizarSessao(atual, seg + 60000);
    await repo.salvarSessao(atual, seg);
    expect(await repo.sessaoEmAndamento()).toBeNull();

    const ofensiva = await repo.ofensiva(seg);
    expect(ofensiva.atual).toBe(2);
    expect(ofensiva.semanaAtualConcluida).toBe(true);
    expect((await repo.exerciciosPraticados())[0]).toMatchObject({ exercicioId: 'supino-reto-barra', sessoes: 2 });
  });

  it('guarda configurações', async () => {
    const repo = await novoRepo();
    await repo.definirConfig('nome', 'Thiago');
    await repo.definirConfig('nome', 'Thi');
    expect(await repo.config('nome')).toBe('Thi');
    expect(await repo.config('x')).toBeNull();
  });
});
