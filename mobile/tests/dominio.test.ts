import { describe, expect, it } from 'vitest';

import { EXERCICIOS, EXERCICIOS_POR_ID, MUSCULOS_POR_ID } from '@/domain/catalogo';
import { ErroDeDominio } from '@/domain/erros';
import { novoId } from '@/domain/id';
import { proximoLembrete } from '@/domain/lembrete';
import { calcularOfensiva, semanaEmRisco, statusDaSemana } from '@/domain/progresso';
import {
  corrigirInicio,
  estaCompleta,
  finalizarSessao,
  iniciarSessao,
  registrarSerie,
  removerSerie,
  trocarExercicio,
} from '@/domain/sessao';
import { chaveDaSemana, diasRestantes, inicioDaSemana } from '@/domain/semana';
import { adicionarItem, alterarSeries, criarTreino, moverItem, removerItem } from '@/domain/treino';
import { evolucaoDoExercicio, volumePorMusculo } from '@/domain/volume';

// 21/12/2026 é uma segunda-feira.
const seg = new Date(2026, 11, 21, 10, 0).getTime();
const dia = (n: number, h = 10) => new Date(2026, 11, 21 + n, h, 0).getTime();

function treinoAB() {
  let t = criarTreino('Treino A', 'Peito e tríceps');
  t = adicionarItem(t, 'supino-reto-barra', 2);
  t = adicionarItem(t, 'triceps-corda', 1);
  return t;
}

describe('id', () => {
  it('gera UUID v7 ordenado no tempo', () => {
    const a = novoId(1000);
    const b = novoId(2000);
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(a < b).toBe(true);
  });
});

describe('semana', () => {
  it('começa na segunda e calcula dias restantes sem contar hoje', () => {
    expect(inicioDaSemana(dia(6))).toBe(new Date(2026, 11, 21).getTime());
    expect(chaveDaSemana(dia(4))).toBe('2026-12-21');
    expect(diasRestantes(dia(4))).toBe(2); // sexta: sábado e domingo
    expect(diasRestantes(dia(6))).toBe(0);
  });
});

describe('treino', () => {
  it('valida nome e séries', () => {
    expect(() => criarTreino('  ')).toThrow(ErroDeDominio);
    expect(() => adicionarItem(criarTreino('A'), 'x', 0)).toThrow(ErroDeDominio);
  });
  it('não repete exercício, reordena e renumera', () => {
    let t = treinoAB();
    expect(() => adicionarItem(t, 'supino-reto-barra')).toThrow(ErroDeDominio);
    const [i1, i2] = t.itens;
    t = moverItem(t, i2.id, -1);
    expect(t.itens.find((i) => i.id === i2.id)!.ordem).toBe(1);
    t = removerItem(t, i1.id);
    expect(t.itens).toHaveLength(1);
    expect(t.itens[0].ordem).toBe(1);
    t = alterarSeries(t, i2.id, 4);
    expect(t.itens[0].seriesPlanejadas).toBe(4);
  });
});

describe('sessão', () => {
  it('copia o plano e registra séries', () => {
    const s0 = iniciarSessao(treinoAB(), seg);
    expect(s0.exercicios.map((e) => e.seriesPlanejadas)).toEqual([2, 1]);
    const s1 = registrarSerie(s0, s0.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 2 }, seg);
    expect(s1.exercicios[0].series[0].numero).toBe(1);
    expect(() => registrarSerie(s1, s0.exercicios[0].id, { carga: -1, repeticoes: 10, rir: 2 })).toThrow(ErroDeDominio);
  });

  it('aceita carga zero (peso do corpo)', () => {
    const s0 = iniciarSessao(treinoAB(), seg);
    expect(() => registrarSerie(s0, s0.exercicios[0].id, { carga: 0, repeticoes: 12, rir: 1 })).not.toThrow();
  });

  it('só completa com todas as séries e finalizada; finalizada não aceita série nova', () => {
    let s = iniciarSessao(treinoAB(), seg);
    const [a, b] = s.exercicios;
    s = registrarSerie(s, a.id, { carga: 60, repeticoes: 10, rir: 2 }, seg);
    s = finalizarSessao(s, seg + 1000);
    expect(estaCompleta(s)).toBe(false);
    expect(() => registrarSerie(s, b.id, { carga: 20, repeticoes: 12, rir: 1 })).toThrow(ErroDeDominio);

    let c = iniciarSessao(treinoAB(), seg);
    c = registrarSerie(c, c.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 2 }, seg);
    c = registrarSerie(c, c.exercicios[0].id, { carga: 60, repeticoes: 9, rir: 1 }, seg);
    c = registrarSerie(c, c.exercicios[1].id, { carga: 20, repeticoes: 12, rir: 1 }, seg);
    expect(estaCompleta(c)).toBe(false); // ainda não finalizada
    expect(estaCompleta(finalizarSessao(c, seg + 1000))).toBe(true);
  });

  it('troca exercício só sem séries e renumera ao remover série', () => {
    let s = iniciarSessao(treinoAB(), seg);
    const a = s.exercicios[0];
    s = trocarExercicio(s, a.id, 'supino-reto-halteres');
    expect(s.exercicios[0].exercicioId).toBe('supino-reto-halteres');
    s = registrarSerie(s, a.id, { carga: 24, repeticoes: 10, rir: 2 }, seg);
    s = registrarSerie(s, a.id, { carga: 24, repeticoes: 9, rir: 1 }, seg);
    expect(() => trocarExercicio(s, a.id, 'supino-reto-barra')).toThrow(ErroDeDominio);
    s = removerSerie(s, a.id, s.exercicios[0].series[0].id);
    expect(s.exercicios[0].series[0].numero).toBe(1);
  });

  it('corrige a data apenas dentro da semana vigente', () => {
    const s = iniciarSessao(treinoAB(), dia(2));
    expect(corrigirInicio(s, dia(1), dia(3)).inicio).toBe(dia(1));
    expect(() => corrigirInicio(s, dia(-2), dia(3))).toThrow(ErroDeDominio); // semana passada
    expect(() => corrigirInicio(s, dia(5), dia(3))).toThrow(ErroDeDominio); // futuro
    expect(() => corrigirInicio(s, dia(1), dia(8))).toThrow(ErroDeDominio); // sessão de outra semana
  });
});

describe('semana e ofensiva', () => {
  it('status da semana e risco', () => {
    const a = treinoAB();
    const b = adicionarItem(criarTreino('Treino B'), 'agachamento-livre', 1);
    let s = iniciarSessao(a, seg);
    s = registrarSerie(s, s.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 2 }, seg);
    s = registrarSerie(s, s.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 2 }, seg);
    s = registrarSerie(s, s.exercicios[1].id, { carga: 20, repeticoes: 10, rir: 2 }, seg);
    s = finalizarSessao(s, seg + 1000);
    const status = statusDaSemana([a, b], [s], seg);
    expect(status.concluidos).toBe(1);
    expect(status.completa).toBe(false);
    expect(status.treinos[1].situacao).toBe('pendente');
    expect(semanaEmRisco(status, dia(4))).toBe(false); // sexta, falta 1, restam 2
    expect(semanaEmRisco(status, dia(5))).toBe(true); // sábado, falta 1, resta 1
  });

  it('ofensiva conta semanas seguidas e não quebra com a semana atual em andamento', () => {
    const r = (chave: string, concluidos: number, meta = 3) => ({ chave, meta, concluidos });
    const agora = dia(2); // semana de 21/12, ainda incompleta
    const resultados = [r('2026-11-23', 3), r('2026-11-30', 1), r('2026-12-07', 3), r('2026-12-14', 3), r('2026-12-21', 1)];
    expect(calcularOfensiva(resultados, agora)).toEqual({ atual: 2, recorde: 2, semanaAtualConcluida: false });
    const comAtual = [...resultados.slice(0, 4), r('2026-12-21', 3)];
    expect(calcularOfensiva(comAtual, agora).atual).toBe(3);
    // Semana sem registro quebra a sequência.
    expect(calcularOfensiva([r('2026-11-30', 3), r('2026-12-14', 3)], agora).atual).toBe(1);
  });
});

describe('volume e evolução', () => {
  it('séries efetivas por músculo com secundário valendo meio', () => {
    let s = iniciarSessao(treinoAB(), seg);
    s = registrarSerie(s, s.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 2 }, seg);
    s = registrarSerie(s, s.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 5 }, seg); // não efetiva
    const v = volumePorMusculo([s], EXERCICIOS_POR_ID);
    expect(v.get('peito')!.seriesEfetivas).toBe(1);
    expect(v.get('triceps')!.seriesEfetivas).toBe(0.5);
    expect(v.get('peito')!.tonelagem).toBe(1200);
  });

  it('evolução pega a melhor série de cada sessão', () => {
    let s1 = iniciarSessao(treinoAB(), dia(-7));
    s1 = registrarSerie(s1, s1.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 2 }, dia(-7));
    let s2 = iniciarSessao(treinoAB(), seg);
    s2 = registrarSerie(s2, s2.exercicios[0].id, { carga: 62.5, repeticoes: 8, rir: 2 }, seg);
    s2 = registrarSerie(s2, s2.exercicios[0].id, { carga: 60, repeticoes: 10, rir: 1 }, seg);
    const ev = evolucaoDoExercicio([s2, s1], 'supino-reto-barra');
    expect(ev.map((p) => p.melhorCarga)).toEqual([60, 62.5]);
  });
});

describe('lembrete inteligente', () => {
  it('avisa no primeiro dia em que a semana fica em risco', () => {
    // 3 treinos, nenhum feito, segunda 10h → quinta 18h (restam sex, sáb, dom)
    expect(proximoLembrete(seg, 3, 0, 18, 0)).toBe(dia(3, 18));
    // 3 treinos, 2 feitos → sábado 18h (resta 1 dia para 1 treino)
    expect(proximoLembrete(seg, 3, 2, 18, 0)).toBe(dia(5, 18));
    // Semana completa → próxima semana, quinta 18h
    expect(proximoLembrete(seg, 3, 3, 18, 0)).toBe(dia(10, 18));
    // Já passou das 18h no sábado com 1 pendente → domingo 18h
    expect(proximoLembrete(dia(5, 19), 3, 2, 18, 0)).toBe(dia(6, 18));
    expect(proximoLembrete(seg, 0, 0, 18, 0)).toBeNull();
  });
});

describe('catálogo', () => {
  it('todo exercício aponta para músculos existentes e tem um primário', () => {
    for (const e of EXERCICIOS) {
      expect(e.envolvimentos.some((x) => x.papel === 'primario')).toBe(true);
      for (const env of e.envolvimentos) expect(MUSCULOS_POR_ID.has(env.musculoId)).toBe(true);
    }
    expect(new Set(EXERCICIOS.map((e) => e.id)).size).toBe(EXERCICIOS.length);
  });
});
