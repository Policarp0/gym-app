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
  /** Uint16, 2 por vértice (0 a 65535); origem no canto superior esquerdo da imagem. */
  uvs: string;
  /** Uint8 por vértice: distância até a borda do músculo (255 = 0,25 dm ou mais). */
  margens: string;
}

export interface Peca {
  nome: string;
  posicoes: Float32Array;
  normais: Float32Array;
  indices: Uint16Array;
  uvs: Float32Array;
  margens: Float32Array;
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
  const uv = new Uint16Array(decodificarBase64(m.uvs).buffer);
  const mg = decodificarBase64(m.margens);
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
    const uvs = Float32Array.from(uv.subarray(v0 * 2, (v0 + nv) * 2), (x) => x / 65535);
    const margens = Float32Array.from(mg.subarray(v0, v0 + nv), (x) => (x / 255) * 0.25);
    return { nome, posicoes, normais, uvs, margens, indices: idx.slice(i0, i0 + ni), centro, raio, direcao: Math.atan2(sx, sz) };
  });
  return { pecas, minimo, maximo };
}
