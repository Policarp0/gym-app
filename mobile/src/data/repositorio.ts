import { calcularOfensiva, statusDaSemana, type ResultadoDaSemana } from '@/domain/progresso';
import { fimDaSemana, inicioDaSemana } from '@/domain/semana';
import type { CorDoTreino, Sessao, Serie, Treino } from '@/domain/tipos';

import type { Banco } from './banco';

interface LinhaTreino { id: string; nome: string; descricao: string; cor: string; arquivado: number; criado_em: number }
interface LinhaItem { id: string; treino_id: string; exercicio_id: string; ordem: number; series_planejadas: number }
interface LinhaSessao { id: string; treino_id: string; treino_nome: string; inicio: number; fim: number | null }
interface LinhaExSessao { id: string; sessao_id: string; exercicio_id: string; ordem: number; series_planejadas: number }
interface LinhaSerie { id: string; exercicio_sessao_id: string; numero: number; carga: number; repeticoes: number; rir: number; registrada_em: number }

function marcadores(n: number) {
  return Array.from({ length: n }, () => '?').join(',');
}

/** Persistência dos agregados. Cada agregado é salvo inteiro, numa transação. */
export class Repositorio {
  constructor(private readonly banco: Banco) {}

  // ---------- Treinos ----------

  async treinos(incluirArquivados = false): Promise<Treino[]> {
    const linhas = await this.banco.all<LinhaTreino>(
      `SELECT * FROM treinos ${incluirArquivados ? '' : 'WHERE arquivado = 0'} ORDER BY criado_em`,
    );
    if (linhas.length === 0) return [];
    const itens = await this.banco.all<LinhaItem>(
      `SELECT * FROM itens_treino WHERE treino_id IN (${marcadores(linhas.length)}) ORDER BY ordem`,
      linhas.map((l) => l.id),
    );
    return linhas.map((l) => ({
      id: l.id,
      nome: l.nome,
      descricao: l.descricao,
      cor: l.cor as CorDoTreino,
      arquivado: l.arquivado === 1,
      criadoEm: l.criado_em,
      itens: itens
        .filter((i) => i.treino_id === l.id)
        .map((i) => ({ id: i.id, exercicioId: i.exercicio_id, ordem: i.ordem, seriesPlanejadas: i.series_planejadas })),
    }));
  }

  async treino(id: string): Promise<Treino | null> {
    const todos = await this.treinos(true);
    return todos.find((t) => t.id === id) ?? null;
  }

  async salvarTreino(t: Treino, agora = Date.now()): Promise<void> {
    await this.banco.transacao(async () => {
      await this.banco.run(
        `INSERT INTO treinos (id, nome, descricao, cor, arquivado, criado_em) VALUES (?,?,?,?,?,?)
         ON CONFLICT(id) DO UPDATE SET nome=excluded.nome, descricao=excluded.descricao, cor=excluded.cor, arquivado=excluded.arquivado`,
        [t.id, t.nome, t.descricao, t.cor, t.arquivado ? 1 : 0, t.criadoEm],
      );
      await this.banco.run('DELETE FROM itens_treino WHERE treino_id = ?', [t.id]);
      for (const i of t.itens) {
        await this.banco.run(
          'INSERT INTO itens_treino (id, treino_id, exercicio_id, ordem, series_planejadas) VALUES (?,?,?,?,?)',
          [i.id, t.id, i.exercicioId, i.ordem, i.seriesPlanejadas],
        );
      }
    });
    await this.atualizarResultadoDaSemana(agora);
  }

  // ---------- Sessões ----------

  private async montarSessoes(linhas: LinhaSessao[]): Promise<Sessao[]> {
    if (linhas.length === 0) return [];
    const exs = await this.banco.all<LinhaExSessao>(
      `SELECT * FROM exercicios_sessao WHERE sessao_id IN (${marcadores(linhas.length)}) ORDER BY ordem`,
      linhas.map((l) => l.id),
    );
    const series = exs.length
      ? await this.banco.all<LinhaSerie>(
          `SELECT * FROM series WHERE exercicio_sessao_id IN (${marcadores(exs.length)}) ORDER BY numero`,
          exs.map((e) => e.id),
        )
      : [];
    const seriesPorEx = new Map<string, Serie[]>();
    for (const s of series) {
      const lista = seriesPorEx.get(s.exercicio_sessao_id) ?? [];
      lista.push({ id: s.id, numero: s.numero, carga: s.carga, repeticoes: s.repeticoes, rir: s.rir, registradaEm: s.registrada_em });
      seriesPorEx.set(s.exercicio_sessao_id, lista);
    }
    return linhas.map((l) => ({
      id: l.id,
      treinoId: l.treino_id,
      treinoNome: l.treino_nome,
      inicio: l.inicio,
      fim: l.fim,
      exercicios: exs
        .filter((e) => e.sessao_id === l.id)
        .map((e) => ({
          id: e.id,
          exercicioId: e.exercicio_id,
          ordem: e.ordem,
          seriesPlanejadas: e.series_planejadas,
          series: seriesPorEx.get(e.id) ?? [],
        })),
    }));
  }

  async sessao(id: string): Promise<Sessao | null> {
    const linhas = await this.banco.all<LinhaSessao>('SELECT * FROM sessoes WHERE id = ?', [id]);
    return (await this.montarSessoes(linhas))[0] ?? null;
  }

  async sessaoEmAndamento(): Promise<Sessao | null> {
    const linhas = await this.banco.all<LinhaSessao>('SELECT * FROM sessoes WHERE fim IS NULL ORDER BY inicio DESC LIMIT 1');
    return (await this.montarSessoes(linhas))[0] ?? null;
  }

  async sessoesEntre(inicio: number, fim: number): Promise<Sessao[]> {
    const linhas = await this.banco.all<LinhaSessao>(
      'SELECT * FROM sessoes WHERE inicio >= ? AND inicio < ? ORDER BY inicio',
      [inicio, fim],
    );
    return this.montarSessoes(linhas);
  }

  async sessoesRecentes(limite = 20): Promise<Sessao[]> {
    const linhas = await this.banco.all<LinhaSessao>('SELECT * FROM sessoes ORDER BY inicio DESC LIMIT ?', [limite]);
    return this.montarSessoes(linhas);
  }

  async sessoesComExercicio(exercicioId: string): Promise<Sessao[]> {
    const linhas = await this.banco.all<LinhaSessao>(
      `SELECT DISTINCT s.* FROM sessoes s JOIN exercicios_sessao e ON e.sessao_id = s.id
       WHERE e.exercicio_id = ? ORDER BY s.inicio`,
      [exercicioId],
    );
    return this.montarSessoes(linhas);
  }

  /** Exercícios que já têm séries registradas, com a data da última vez. */
  async exerciciosPraticados(): Promise<{ exercicioId: string; ultimaVez: number; sessoes: number }[]> {
    const linhas = await this.banco.all<{ exercicio_id: string; ultima: number; qtd: number }>(
      `SELECT e.exercicio_id, MAX(s.inicio) AS ultima, COUNT(DISTINCT s.id) AS qtd
       FROM exercicios_sessao e JOIN sessoes s ON s.id = e.sessao_id
       WHERE EXISTS (SELECT 1 FROM series x WHERE x.exercicio_sessao_id = e.id)
       GROUP BY e.exercicio_id ORDER BY ultima DESC`,
    );
    return linhas.map((l) => ({ exercicioId: l.exercicio_id, ultimaVez: l.ultima, sessoes: l.qtd }));
  }

  /** Séries da última vez que o exercício foi feito (para pré-preencher). */
  async ultimoDesempenho(exercicioId: string, excetoSessaoId: string): Promise<Serie[]> {
    const ex = await this.banco.first<{ id: string }>(
      `SELECT e.id FROM exercicios_sessao e JOIN sessoes s ON s.id = e.sessao_id
       WHERE e.exercicio_id = ? AND s.id <> ? AND EXISTS (SELECT 1 FROM series x WHERE x.exercicio_sessao_id = e.id)
       ORDER BY s.inicio DESC LIMIT 1`,
      [exercicioId, excetoSessaoId],
    );
    if (!ex) return [];
    const linhas = await this.banco.all<LinhaSerie>('SELECT * FROM series WHERE exercicio_sessao_id = ? ORDER BY numero', [ex.id]);
    return linhas.map((s) => ({ id: s.id, numero: s.numero, carga: s.carga, repeticoes: s.repeticoes, rir: s.rir, registradaEm: s.registrada_em }));
  }

  async salvarSessao(s: Sessao, agora = Date.now()): Promise<void> {
    await this.banco.transacao(async () => {
      await this.banco.run(
        `INSERT INTO sessoes (id, treino_id, treino_nome, inicio, fim) VALUES (?,?,?,?,?)
         ON CONFLICT(id) DO UPDATE SET inicio=excluded.inicio, fim=excluded.fim`,
        [s.id, s.treinoId, s.treinoNome, s.inicio, s.fim],
      );
      await this.banco.run('DELETE FROM exercicios_sessao WHERE sessao_id = ?', [s.id]);
      for (const e of s.exercicios) {
        await this.banco.run(
          'INSERT INTO exercicios_sessao (id, sessao_id, exercicio_id, ordem, series_planejadas) VALUES (?,?,?,?,?)',
          [e.id, s.id, e.exercicioId, e.ordem, e.seriesPlanejadas],
        );
        for (const x of e.series) {
          await this.banco.run(
            'INSERT INTO series (id, exercicio_sessao_id, numero, carga, repeticoes, rir, registrada_em) VALUES (?,?,?,?,?,?,?)',
            [x.id, e.id, x.numero, x.carga, x.repeticoes, x.rir, x.registradaEm],
          );
        }
      }
    });
    await this.atualizarResultadoDaSemana(s.inicio);
    if (!sameWeek(s.inicio, agora)) await this.atualizarResultadoDaSemana(agora);
  }

  async excluirSessao(id: string): Promise<void> {
    const s = await this.sessao(id);
    await this.banco.run('DELETE FROM sessoes WHERE id = ?', [id]);
    if (s) await this.atualizarResultadoDaSemana(s.inicio);
  }

  // ---------- Semanas e ofensiva ----------

  /**
   * Guarda o fato "nesta semana a meta era X e foram concluídos Y". A meta de semanas passadas
   * precisa ser um fato registrado, porque os treinos podem mudar depois.
   */
  async atualizarResultadoDaSemana(dataNaSemana: number): Promise<void> {
    const treinos = await this.treinos();
    const sessoes = await this.sessoesEntre(inicioDaSemana(dataNaSemana), fimDaSemana(dataNaSemana));
    const status = statusDaSemana(treinos, sessoes, dataNaSemana);
    if (status.meta === 0 && sessoes.length === 0) return;
    await this.banco.run(
      `INSERT INTO resultados_semana (chave, meta, concluidos) VALUES (?,?,?)
       ON CONFLICT(chave) DO UPDATE SET meta=excluded.meta, concluidos=excluded.concluidos`,
      [status.chave, status.meta, status.concluidos],
    );
  }

  async resultadosDasSemanas(): Promise<ResultadoDaSemana[]> {
    return this.banco.all<ResultadoDaSemana>('SELECT chave, meta, concluidos FROM resultados_semana ORDER BY chave');
  }

  async ofensiva(agora = Date.now()) {
    return calcularOfensiva(await this.resultadosDasSemanas(), agora);
  }

  // ---------- Configurações e perfil local ----------

  async config(chave: string): Promise<string | null> {
    const l = await this.banco.first<{ valor: string }>('SELECT valor FROM config WHERE chave = ?', [chave]);
    return l?.valor ?? null;
  }

  async definirConfig(chave: string, valor: string): Promise<void> {
    await this.banco.run(
      'INSERT INTO config (chave, valor) VALUES (?,?) ON CONFLICT(chave) DO UPDATE SET valor=excluded.valor',
      [chave, valor],
    );
  }

  async apagarConfig(chave: string): Promise<void> {
    await this.banco.run('DELETE FROM config WHERE chave = ?', [chave]);
  }
}

function sameWeek(a: number, b: number) {
  return inicioDaSemana(a) === inicioDaSemana(b);
}
