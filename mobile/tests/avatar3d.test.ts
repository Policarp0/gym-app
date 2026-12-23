/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'vitest';

import { EXERCICIOS_POR_ID, MUSCULOS } from '@/domain/catalogo';
import type { Sessao } from '@/domain/tipos';

import { criarCamera, diferencaDeAngulo, pecaNoPonto } from '@/avatar3d/camera';
import { lerModelo } from '@/avatar3d/malha';
import feminino from '@/avatar3d/modelos/feminino';
import masculino from '@/avatar3d/modelos/masculino';
import { IDS_DE_MUSCULO } from '@/avatar3d/musculos';
import { intensidadesDaSemana, progressoDoMusculo } from '@/avatar3d/progressoDoMusculo';

const AGORA = new Date(2026, 11, 23, 18).getTime(); // quarta-feira
const dia = (d: number) => new Date(2026, 11, d, 10).getTime();

function sessao(id: string, inicio: number, exercicios: [string, [number, number, number][]][]): Sessao {
  return {
    id, treinoId: 'a', treinoNome: 'A', inicio, fim: inicio + 3600000,
    exercicios: exercicios.map(([exercicioId, series], ordem) => ({
      id: `${id}-${ordem}`, exercicioId, ordem, seriesPlanejadas: 3,
      series: series.map(([carga, repeticoes, rir], i) => ({ id: `${id}-${ordem}-${i}`, numero: i + 1, carga, repeticoes, rir, registradaEm: inicio })),
    })),
  };
}

const SESSOES = [
  sessao('1', dia(15), [['supino-reto-barra', [[60, 10, 2], [60, 10, 2]]]]),
  sessao('2', dia(22), [['supino-reto-barra', [[70, 10, 2], [70, 8, 1], [40, 10, 6]]], ['peck-deck', [[30, 12, 0]]], ['barra-fixa', [[0, 8, 1]]]]),
];

test('os ids do avatar são os do catálogo e existem nos dois modelos', () => {
  assert.deepEqual([...IDS_DE_MUSCULO].sort(), MUSCULOS.map((m) => m.id).sort());
  for (const m of [masculino, feminino]) {
    const nomes = lerModelo(m).pecas.map((p) => p.nome);
    for (const id of IDS_DE_MUSCULO) assert.ok(nomes.includes(id), id);
  }
});

test('modelos íntegros: índices dentro da peça, normais unitárias e margem zero só na borda', () => {
  for (const m of [masculino, feminino]) {
    for (const p of lerModelo(m).pecas) {
      assert.ok(p.indices.length > 0 && p.indices.every((i) => i < p.posicoes.length / 3), p.nome);
      for (let i = 0; i < p.normais.length; i += 3) assert.ok(Math.abs(Math.hypot(p.normais[i], p.normais[i + 1], p.normais[i + 2]) - 1) < 0.03, p.nome);
      assert.equal(p.uvs.length / 2, p.posicoes.length / 3, p.nome);
      assert.equal(p.margens.length, p.posicoes.length / 3, p.nome);
      if (!(IDS_DE_MUSCULO as readonly string[]).includes(p.nome)) continue;
      assert.ok(p.margens.some((x) => x === 0) && p.margens.some((x) => x > 0.09), p.nome); // de onde saem o contorno e o amarelo
    }
  }
});

test('cada músculo pode ser tocado de algum ângulo, nos dois corpos', () => {
  for (const m of [masculino, feminino]) {
    const modelo = lerModelo(m);
    const meio = (modelo.minimo[1] + modelo.maximo[1]) / 2;
    const achados = new Set<string | null>();
    const faltam = () => IDS_DE_MUSCULO.filter((id) => !achados.has(id));
    for (const giro of [0, Math.PI, Math.PI / 2, 0.6, 2.5]) {
      if (!faltam().length) break;
      const camera = criarCamera({ giro, inclinacao: 0.06, zoom: 1, altura: meio }, modelo, 0.8);
      for (let x = -0.95; x < 1; x += 0.08) for (let y = -0.95; y < 1; y += 0.07) achados.add(pecaNoPonto(modelo, camera, x, y));
    }
    assert.deepEqual(faltam(), []);
  }
});

test('de frente o centro do tronco não é costas; de costas não é peito', () => {
  const modelo = lerModelo(masculino);
  const meio = (modelo.minimo[1] + modelo.maximo[1]) / 2;
  const no = (giro: number, nome: string) => {
    const alvo = modelo.pecas.find((p) => p.nome === nome)!;
    const camera = criarCamera({ giro, inclinacao: 0, zoom: 1, altura: meio }, modelo, 0.8);
    const y = (alvo.centro[1] - meio) / ((modelo.maximo[1] - modelo.minimo[1]) / 2);
    return pecaNoPonto(modelo, camera, 0.1, y * 0.88);
  };
  assert.equal(no(0, 'peito'), 'peito');
  assert.equal(no(Math.PI, 'costas'), 'costas');
});

test('progresso do músculo: volume, exercícios, séries e variação', () => {
  const p = progressoDoMusculo('peito', SESSOES, EXERCICIOS_POR_ID, AGORA);
  assert.equal(p.semanas.length, 8);
  assert.equal(p.semanaAtual.seriesEfetivas, 3); // a série com RIR 6 não é efetiva
  assert.equal(p.semanaAtual.tonelagem, 70 * 10 + 70 * 8 + 40 * 10 + 30 * 12);
  assert.equal(p.semanaAnterior.seriesEfetivas, 2);
  assert.equal(p.exerciciosNaSemana, 2);
  assert.equal(p.seriesNaSemana, 4);
  assert.equal(p.ultimoTreino, dia(22));
  const supino = p.exercicios.find((e) => e.exercicioId === 'supino-reto-barra')!;
  assert.equal(supino.series, 5);
  assert.equal(supino.melhorCarga, 70);
  assert.ok(Math.abs(supino.variacao! - (93.3 / 80 - 1)) < 1e-9);
  assert.equal(p.exercicios.find((e) => e.exercicioId === 'peck-deck')!.variacao, null);
});

test('músculo secundário vale meio, e músculo sem treino fica vazio', () => {
  const triceps = progressoDoMusculo('triceps', SESSOES, EXERCICIOS_POR_ID, AGORA);
  assert.equal(triceps.semanaAtual.seriesEfetivas, 1);
  assert.equal(triceps.exercicios[0].papel, 'secundario');
  const panturrilhas = progressoDoMusculo('panturrilhas', SESSOES, EXERCICIOS_POR_ID, AGORA);
  assert.equal(panturrilhas.ultimoTreino, null);
  assert.deepEqual(panturrilhas.exercicios, []);
});

test('intensidades consideram só a semana atual e param em 1', () => {
  const i = intensidadesDaSemana(SESSOES, EXERCICIOS_POR_ID, AGORA);
  assert.equal(i.peito, 0.3);
  assert.equal(i.quadriceps, undefined);
  assert.equal(intensidadesDaSemana(SESSOES, EXERCICIOS_POR_ID, AGORA, 2).peito, 1);
});

test('diferença de ângulo usa o caminho mais curto', () => {
  assert.ok(Math.abs(diferencaDeAngulo(3, -3) - (2 * Math.PI - 6)) < 1e-9);
});
