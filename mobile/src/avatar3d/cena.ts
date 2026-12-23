import type { ExpoWebGLRenderingContext } from 'expo-gl';

import type { Camera } from './camera';
import type { Rgb } from './cores';
import type { Modelo } from './malha';
import type { TexturasDoModelo } from './texturas';

/**
 * Desenho em WebGL puro, sem biblioteca 3D: usa só chamadas básicas, que o expo-gl atende em qualquer aparelho.
 * Um programa para o corpo (relevo, fibras, amarelo e contorno da seleção) e um para a cabeça (cabelo e olhos).
 */

const VERTICE = `
attribute vec3 posicao;
attribute vec3 normal;
attribute vec2 uv;
attribute float margem;
uniform mat4 matriz;
varying vec3 vNormal;
varying vec3 vPosicao;
varying vec2 vUv;
varying float vMargem;
void main() {
  vNormal = normal;
  vPosicao = posicao;
  vUv = uv;
  vMargem = margem;
  gl_Position = matriz * vec4(posicao, 1.0);
}`;

const LUZ = `
precision highp float;
uniform vec3 olho;
uniform vec3 luz;
uniform vec3 contraluz;
varying vec3 vNormal;
varying vec3 vPosicao;
varying vec2 vUv;
varying float vMargem;
vec3 iluminar(vec3 cor, vec3 n, float brilho) {
  vec3 v = normalize(olho - vPosicao);
  float principal = max(dot(n, luz), 0.0);
  float volta = max(dot(n, contraluz), 0.0);
  float ceu = 0.5 + 0.5 * n.y;
  float borda = pow(1.0 - max(dot(n, v), 0.0), 3.5);
  float reflexo = pow(max(dot(n, normalize(luz + v)), 0.0), 34.0) * brilho;
  return cor * (0.24 + 0.16 * ceu + 0.74 * principal + 0.24 * volta) + vec3(reflexo) + (cor * 0.4 + 0.08) * borda * 0.5;
}`;

const CORPO = `${LUZ}
uniform sampler2D relevo;
uniform sampler2D detalhe;
uniform vec3 corpo;
uniform vec3 roupa;
uniform vec3 meta;
uniform float forca;
uniform vec3 contorno;
uniform float selecionado;
void main() {
  vec3 n = normalize(texture2D(relevo, vUv).xyz * 2.0 - 1.0);
  vec3 d = texture2D(detalhe, vUv).rgb;
  float dentro = smoothstep(0.0, 0.09, vMargem);
  float amarelo = dentro * clamp(forca * (0.94 + 0.7 * (d.b - 0.5)), 0.0, 1.0) * (1.0 - 0.2 * d.g);
  vec3 base = mix(corpo, roupa, d.g);
  vec3 cor = mix(base, meta, amarelo) * d.r;
  vec3 c = iluminar(cor, n, mix(0.16, 0.05, d.g));
  c *= 1.0 + 0.12 * selecionado * dentro;
  // Contorno duplo, branco e preto: aparece sobre o cinza, o amarelo e a roupa.
  c = mix(c, vec3(0.04), selecionado * (1.0 - smoothstep(0.036, 0.046, vMargem)));
  c = mix(c, contorno, selecionado * (1.0 - smoothstep(0.020, 0.028, vMargem)));
  gl_FragColor = vec4(c, 1.0);
}`;

const CABECA = `${LUZ}
uniform sampler2D detalhe;
uniform vec3 tinta;
uniform float corte;
uniform float brilho;
void main() {
  vec4 t = texture2D(detalhe, vUv);
  if (t.a < corte) discard;
  vec3 n = normalize(vNormal);
  gl_FragColor = vec4(iluminar(t.rgb * tinta, n, brilho), corte > 0.5 ? 1.0 : t.a);
}`;

const ATRIBUTOS = { posicao: 3, normal: 3, uv: 2, margem: 1 } as const;
type Atributo = keyof typeof ATRIBUTOS;

interface Programa {
  id: WebGLProgram;
  atributos: [Atributo, number][];
  local: (nome: string) => WebGLUniformLocation | null;
}

interface Buffers {
  dados: Partial<Record<Atributo, WebGLBuffer | null>>;
  indices: WebGLBuffer | null;
  quantidade: number;
}

export interface CoresDaCena {
  fundo: Rgb;
  corpo: Rgb;
  roupa: Rgb;
  cabelo: Rgb;
  meta: Rgb;
  contorno: Rgb;
}

/** Desenhadas depois do corpo, nesta ordem, por causa da transparência. */
const PECAS_DA_CABECA = ['olhos', 'cabelo', 'sobrancelha', 'cilios'];

export class Cena {
  private corpo: Programa;
  private cabeca: Programa;
  private pecas = new Map<string, Buffers>();
  private selecionado: string | null = null;

  constructor(
    private gl: ExpoWebGLRenderingContext,
    modelo: Modelo,
    private texturas: TexturasDoModelo,
  ) {
    this.corpo = this.compilar(CORPO);
    this.cabeca = this.compilar(CABECA);
    for (const p of modelo.pecas) {
      this.pecas.set(p.nome, this.enviar({ posicao: p.posicoes, normal: p.normais, uv: p.uvs, margem: p.margens }, p.indices));
    }
  }

  private compilar(fragmento: string): Programa {
    const { gl } = this;
    const id = gl.createProgram();
    if (!id) throw new Error('WebGL indisponível');
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, fragmento]] as const) {
      const shader = gl.createShader(tipo);
      if (!shader) throw new Error('WebGL indisponível');
      gl.shaderSource(shader, fonte);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`Shader: ${gl.getShaderInfoLog(shader)}`);
      gl.attachShader(id, shader);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(`Programa: ${gl.getProgramInfoLog(id)}`);
    const locais = new Map<string, WebGLUniformLocation | null>();
    const local = (nome: string) => {
      if (!locais.has(nome)) locais.set(nome, gl.getUniformLocation(id, nome));
      return locais.get(nome)!;
    };
    const atributos = (Object.keys(ATRIBUTOS) as Atributo[])
      .map((a) => [a, gl.getAttribLocation(id, a)] as [Atributo, number])
      .filter(([, posicao]) => posicao >= 0);
    return { id, atributos, local };
  }

  private enviar(dados: Partial<Record<Atributo, Float32Array>>, indices: Uint16Array): Buffers {
    const { gl } = this;
    const criar = (alvo: number, valores: Float32Array | Uint16Array) => {
      const b = gl.createBuffer();
      gl.bindBuffer(alvo, b);
      gl.bufferData(alvo, valores as unknown as BufferSource, gl.STATIC_DRAW);
      return b;
    };
    const saida: Buffers['dados'] = {};
    for (const a of Object.keys(dados) as Atributo[]) saida[a] = criar(gl.ARRAY_BUFFER, dados[a]!);
    return { dados: saida, indices: criar(gl.ELEMENT_ARRAY_BUFFER, indices), quantidade: indices.length };
  }

  private apagar(b: Buffers) {
    for (const x of Object.values(b.dados)) this.gl.deleteBuffer(x ?? null);
    this.gl.deleteBuffer(b.indices);
  }

  private desenharPeca(programa: Programa, b: Buffers) {
    const { gl } = this;
    for (const [nome, posicao] of programa.atributos) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b.dados[nome] ?? null);
      gl.vertexAttribPointer(posicao, ATRIBUTOS[nome], gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.indices);
    gl.drawElements(gl.TRIANGLES, b.quantidade, gl.UNSIGNED_SHORT, 0);
  }

  private usar(programa: Programa, camera: Camera) {
    const { gl } = this;
    gl.useProgram(programa.id);
    for (let i = 0; i < 4; i++) {
      if (programa.atributos.some(([, p]) => p === i)) gl.enableVertexAttribArray(i);
      else gl.disableVertexAttribArray(i);
    }
    gl.uniformMatrix4fv(programa.local('matriz'), false, camera.matriz);
    gl.uniform3f(programa.local('olho'), camera.olho[0], camera.olho[1], camera.olho[2]);
    // Luzes presas à câmera: a principal vem do alto e de lado, para o relevo dos músculos aparecer.
    this.direcao(programa, 'luz', camera, 0.62, 0.62, -0.62);
    this.direcao(programa, 'contraluz', camera, 0.25, 0.1, 0.95);
  }

  private direcao(programa: Programa, nome: string, c: Camera, perto: number, alto: number, lado: number) {
    const v = [0, 1, 2].map((e) => -c.frente[e] * perto + c.cima[e] * alto + c.direita[e] * lado);
    const t = Math.hypot(v[0], v[1], v[2]);
    this.gl.uniform3f(programa.local(nome), v[0] / t, v[1] / t, v[2] / t);
  }

  private textura(programa: Programa, nome: string, unidade: number, textura: WebGLTexture) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + unidade);
    gl.bindTexture(gl.TEXTURE_2D, textura);
    gl.uniform1i(programa.local(nome), unidade);
  }

  private cor(programa: Programa, nome: string, c: Rgb) {
    this.gl.uniform3f(programa.local(nome), c[0], c[1], c[2]);
  }

  selecionar(nome: string | null) {
    this.selecionado = nome;
  }

  /** `forcas`: quanto de amarelo cada músculo recebe, de 0 a 1. */
  desenhar(camera: Camera, forcas: Map<string, number>, cores: CoresDaCena) {
    const { gl, corpo, cabeca } = this;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(cores.fundo[0], cores.fundo[1], cores.fundo[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);

    this.usar(corpo, camera);
    this.textura(corpo, 'relevo', 0, this.texturas.relevo);
    this.textura(corpo, 'detalhe', 1, this.texturas.luz);
    this.cor(corpo, 'corpo', cores.corpo);
    this.cor(corpo, 'roupa', cores.roupa);
    this.cor(corpo, 'meta', cores.meta);
    this.cor(corpo, 'contorno', cores.contorno);
    for (const [nome, buffers] of this.pecas) {
      if (PECAS_DA_CABECA.includes(nome)) continue;
      gl.uniform1f(corpo.local('forca'), forcas.get(nome) ?? 0);
      gl.uniform1f(corpo.local('selecionado'), nome === this.selecionado ? 1 : 0);
      this.desenharPeca(corpo, buffers);
    }

    gl.disable(gl.CULL_FACE);
    this.usar(cabeca, camera);
    this.textura(cabeca, 'detalhe', 0, this.texturas.cabeca);
    for (const nome of PECAS_DA_CABECA) {
      const buffers = this.pecas.get(nome);
      if (!buffers) continue;
      const fios = nome === 'sobrancelha' || nome === 'cilios';
      const k = fios ? 0.55 : 1.7; // no arquivo o cabelo é cinza médio, e os fios são brancos
      this.cor(cabeca, 'tinta', nome === 'olhos' ? [1, 1, 1] : [cores.cabelo[0] * k, cores.cabelo[1] * k, cores.cabelo[2] * k]);
      gl.uniform1f(cabeca.local('brilho'), nome === 'olhos' ? 0.7 : nome === 'cabelo' ? 0.12 : 0);
      if (!fios) {
        gl.uniform1f(cabeca.local('corte'), 0.6);
        this.desenharPeca(cabeca, buffers);
      }
      if (nome !== 'olhos') {
        // Segunda passada só para as pontas dos fios, que se misturam ao fundo em vez de serrilhar.
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
        gl.depthMask(false);
        gl.uniform1f(cabeca.local('corte'), 0.03);
        this.desenharPeca(cabeca, buffers);
        gl.disable(gl.BLEND);
        gl.depthMask(true);
      }
    }
    gl.flush();
    gl.endFrameEXP();
  }

  destruir() {
    for (const b of this.pecas.values()) this.apagar(b);
    for (const t of Object.values(this.texturas)) this.gl.deleteTexture(t);
    for (const p of [this.corpo, this.cabeca]) this.gl.deleteProgram(p.id);
  }
}
