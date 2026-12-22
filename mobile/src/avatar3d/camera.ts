import type { Modelo } from './malha';

/** Câmera em órbita e toque: matemática pura, sem WebGL. */

export interface Vista {
  /** Giro em torno do corpo, em radianos (0 = de frente). */
  giro: number;
  /** Inclinação vertical, em radianos. */
  inclinacao: number;
  zoom: number;
  /** Altura do ponto para onde a câmera olha. */
  altura: number;
}

export type Vetor = [number, number, number];

export const CAMPO_DE_VISAO = (26 * Math.PI) / 180;
const FOLGA = 1.05;

export interface Camera {
  olho: Vetor;
  direita: Vetor;
  cima: Vetor;
  frente: Vetor;
  /** Matriz projeção × vista, em ordem de coluna (WebGL). */
  matriz: Float32Array;
  tangente: number;
  proporcao: number;
}

export function criarCamera(vista: Vista, modelo: Modelo, proporcao: number): Camera {
  const { minimo, maximo } = modelo;
  const tangente = Math.tan(CAMPO_DE_VISAO / 2);
  const meiaAltura = (maximo[1] - minimo[1]) / 2;
  const meiaLargura = Math.max(maximo[0], -minimo[0]);
  const distancia = ((Math.max(meiaAltura, meiaLargura / proporcao) * FOLGA) / tangente + 1.5) / vista.zoom;

  const [sg, cg, si, ci] = [Math.sin(vista.giro), Math.cos(vista.giro), Math.sin(vista.inclinacao), Math.cos(vista.inclinacao)];
  const frente: Vetor = [-sg * ci, -si, -cg * ci];
  const direita: Vetor = [cg, 0, -sg];
  const cima: Vetor = [-sg * si, ci, -cg * si];
  const olho: Vetor = [-frente[0] * distancia, vista.altura - frente[1] * distancia, -frente[2] * distancia];

  const perto = Math.max(0.5, distancia - 12);
  const longe = distancia + 12;
  const fx = 1 / (tangente * proporcao);
  const fy = 1 / tangente;
  const a = (longe + perto) / (perto - longe);
  const b = (2 * longe * perto) / (perto - longe);
  const px = -ponto(direita, olho);
  const py = -ponto(cima, olho);
  const pz = ponto(frente, olho);
  const matriz = new Float32Array([
    fx * direita[0], fy * cima[0], -a * frente[0], frente[0],
    fx * direita[1], fy * cima[1], -a * frente[1], frente[1],
    fx * direita[2], fy * cima[2], -a * frente[2], frente[2],
    fx * px, fy * py, a * pz + b, -pz,
  ]);
  return { olho, direita, cima, frente, matriz, tangente, proporcao };
}

function ponto(a: Vetor, b: Vetor): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/** Nome da peça mais próxima sob o ponto (x, y de -1 a 1; y para cima), ou null. */
export function pecaNoPonto(modelo: Modelo, camera: Camera, x: number, y: number): string | null {
  const { olho: o, direita, cima, frente, tangente, proporcao } = camera;
  const d: Vetor = [0, 0, 0];
  for (let e = 0; e < 3; e++) d[e] = frente[e] + direita[e] * x * tangente * proporcao + cima[e] * y * tangente;
  const tamanho = Math.hypot(d[0], d[1], d[2]);
  for (let e = 0; e < 3; e++) d[e] /= tamanho;

  let melhor = Infinity;
  let nome: string | null = null;
  for (const peca of modelo.pecas) {
    const c: Vetor = [peca.centro[0] - o[0], peca.centro[1] - o[1], peca.centro[2] - o[2]];
    const t = ponto(c, d);
    if (ponto(c, c) - t * t > peca.raio * peca.raio) continue;
    const { posicoes: p, indices } = peca;
    for (let i = 0; i < indices.length; i += 3) {
      const [ia, ib, ic] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
      const ax = p[ia], ay = p[ia + 1], az = p[ia + 2];
      const e1x = p[ib] - ax, e1y = p[ib + 1] - ay, e1z = p[ib + 2] - az;
      const e2x = p[ic] - ax, e2y = p[ic + 1] - ay, e2z = p[ic + 2] - az;
      const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x;
      const det = e1x * hx + e1y * hy + e1z * hz;
      if (det < 1e-9) continue; // de costas para a câmera
      const sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az;
      const u = (sx * hx + sy * hy + sz * hz) / det;
      if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
      const v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const dist = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (dist > 0 && dist < melhor) {
        melhor = dist;
        nome = peca.nome;
      }
    }
  }
  return nome;
}

/** Menor diferença entre dois ângulos, de -π a π. */
export function diferencaDeAngulo(de: number, para: number): number {
  const volta = Math.PI * 2;
  return ((((para - de + Math.PI) % volta) + volta) % volta) - Math.PI;
}
