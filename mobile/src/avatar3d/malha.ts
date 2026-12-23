/** Formato compacto dos modelos: tudo em base64 dentro do bundle, para funcionar sem internet e sem carregador de arquivo. */

/** [nome, primeiro vértice, nº de vértices, primeiro índice, nº de índices] */
export type PecaCompacta = [string, number, number, number, number];

export interface ModeloCompacto {
  escala: number;
  pecas: (string | number)[][];
  /** Int16 little-endian, 3 por vértice (multiplicar por escala). */
  posicoes: string;
  /** Int8, 3 por vértice. */
  normais: string;
  /** Uint16 little-endian; relativos ao primeiro vértice da peça. */
  indices: string;
}

export interface Peca {
  nome: string;
  posicoes: Float32Array;
  normais: Float32Array;
  indices: Uint16Array;
  /** Esfera que envolve a peça, para descartar rápido no toque. */
  centro: [number, number, number];
  raio: number;
  /** Direção média da superfície no plano horizontal (radianos; 0 = frente). */
  direcao: number;
}

export interface Modelo {
  pecas: Peca[];
  minimo: [number, number, number];
  maximo: [number, number, number];
}

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function decodificarBase64(texto: string): Uint8Array {
  const mapa = new Uint8Array(128);
  for (let i = 0; i < ALFABETO.length; i++) mapa[ALFABETO.charCodeAt(i)] = i;
  const fim = texto.endsWith('==') ? 2 : texto.endsWith('=') ? 1 : 0;
  const saida = new Uint8Array((texto.length / 4) * 3 - fim);
  let o = 0;
  for (let i = 0; i < texto.length; i += 4) {
    const n =
      (mapa[texto.charCodeAt(i)] << 18) |
      (mapa[texto.charCodeAt(i + 1)] << 12) |
      ((mapa[texto.charCodeAt(i + 2)] & 63) << 6) |
      (mapa[texto.charCodeAt(i + 3)] & 63);
    if (o < saida.length) saida[o++] = n >> 16;
    if (o < saida.length) saida[o++] = (n >> 8) & 255;
    if (o < saida.length) saida[o++] = n & 255;
  }
  return saida;
}

export function lerModelo(m: ModeloCompacto): Modelo {
  const p = new Int16Array(decodificarBase64(m.posicoes).buffer);
  const n = new Int8Array(decodificarBase64(m.normais).buffer);
  const idx = new Uint16Array(decodificarBase64(m.indices).buffer);
  const minimo: Peca['centro'] = [Infinity, Infinity, Infinity];
  const maximo: Peca['centro'] = [-Infinity, -Infinity, -Infinity];

  const pecas = (m.pecas as PecaCompacta[]).map(([nome, v0, nv, i0, ni]) => {
    const posicoes = new Float32Array(nv * 3);
    const normais = new Float32Array(nv * 3);
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    let sx = 0;
    let sz = 0;
    for (let i = 0; i < nv * 3; i++) {
      const valor = p[v0 * 3 + i] * m.escala;
      const eixo = i % 3;
      posicoes[i] = valor;
      normais[i] = n[v0 * 3 + i] / 127;
      if (valor < min[eixo]) min[eixo] = valor;
      if (valor > max[eixo]) max[eixo] = valor;
      // Só o lado esquerdo do corpo: os dois lados se anulariam nos músculos laterais.
      if (eixo === 2 && posicoes[i - 2] > 0) {
        sx += normais[i - 2];
        sz += normais[i];
      }
    }
    for (let e = 0; e < 3; e++) {
      minimo[e] = Math.min(minimo[e], min[e]);
      maximo[e] = Math.max(maximo[e], max[e]);
    }
    const centro: Peca['centro'] = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
    const raio = Math.hypot(max[0] - centro[0], max[1] - centro[1], max[2] - centro[2]);
    return { nome, posicoes, normais, indices: idx.slice(i0, i0 + ni), centro, raio, direcao: Math.atan2(sx, sz) };
  });
  return { pecas, minimo, maximo };
}

/** Fita fina em volta da borda aberta da peça: é o contorno do músculo selecionado. */
export function contornoDaPeca(peca: Peca, largura: number) {
  const { posicoes: p, normais: n, indices } = peca;
  const arestas = new Map<number, [number, number]>();
  for (let i = 0; i < indices.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const a = indices[i + k];
      const b = indices[i + ((k + 1) % 3)];
      const inversa = b * 65536 + a;
      if (arestas.has(inversa)) arestas.delete(inversa);
      else arestas.set(a * 65536 + b, [a, b]);
    }
  }
  const fora = new Map<number, [number, number, number]>();
  for (const [a, b] of arestas.values()) {
    const e = [p[b * 3] - p[a * 3], p[b * 3 + 1] - p[a * 3 + 1], p[b * 3 + 2] - p[a * 3 + 2]];
    for (const v of [a, b]) {
      const [nx, ny, nz] = [n[v * 3], n[v * 3 + 1], n[v * 3 + 2]];
      const d = fora.get(v) ?? [0, 0, 0];
      d[0] += e[1] * nz - e[2] * ny;
      d[1] += e[2] * nx - e[0] * nz;
      d[2] += e[0] * ny - e[1] * nx;
      fora.set(v, d);
    }
  }
  // Suaviza o recorte ao longo da borda, para o contorno não tremer.
  const vizinhos = new Map<number, number[]>();
  for (const [a, b] of arestas.values()) {
    vizinhos.set(a, [...(vizinhos.get(a) ?? []), b]);
    vizinhos.set(b, [...(vizinhos.get(b) ?? []), a]);
  }
  let borda = new Map([...fora.keys()].map((v) => [v, [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]]]));
  let direcoes = new Map([...fora].map(([v, d]) => [v, d as number[]]));
  const media = (m: Map<number, number[]>) =>
    new Map([...m].map(([v, x]) => {
      const viz = vizinhos.get(v)!;
      return [v, x.map((c, e) => c * 0.4 + (0.6 * viz.reduce((s, w) => s + m.get(w)![e], 0)) / viz.length)];
    }));
  for (let i = 0; i < 4; i++) {
    borda = media(borda);
    direcoes = media(direcoes);
  }

  const novo = new Map<number, number>();
  const posicoes: number[] = [];
  const normais: number[] = [];
  for (const [v, d] of direcoes) {
    const o = borda.get(v)!;
    novo.set(v, posicoes.length / 3);
    const t = Math.hypot(d[0], d[1], d[2]) || 1;
    for (const [desloca, sobe] of [[-largura * 0.55, largura * 0.8], [largura * 0.65, largura * 0.45]]) {
      for (let e = 0; e < 3; e++) {
        posicoes.push(o[e] + (d[e] / t) * desloca + n[v * 3 + e] * sobe);
        normais.push(n[v * 3 + e]);
      }
    }
  }
  const faces: number[] = [];
  for (const [a, b] of arestas.values()) {
    const i = novo.get(a)!;
    const j = novo.get(b)!;
    faces.push(i, i + 1, j, j, i + 1, j + 1);
  }
  return { posicoes: new Float32Array(posicoes), normais: new Float32Array(normais), indices: new Uint16Array(faces) };
}
