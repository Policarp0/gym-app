import type { ExpoWebGLRenderingContext } from 'expo-gl';

import type { Camera } from './camera';
import type { Rgb } from './cores';
import { contornoDaPeca, type Modelo } from './malha';

/**
 * Desenho em WebGL puro: um shader, sem texturas. Dispensa biblioteca 3D
 * e usa só chamadas básicas, que o expo-gl atende em qualquer aparelho.
 */

const VERTICE = `
attribute vec3 posicao;
attribute vec3 normal;
uniform mat4 matriz;
varying vec3 vNormal;
varying vec3 vPosicao;
void main() {
  vNormal = normal;
  vPosicao = posicao;
  gl_Position = matriz * vec4(posicao, 1.0);
}`;

const FRAGMENTO = `
precision highp float;
uniform vec3 cor;
uniform vec3 olho;
uniform vec3 luz;
uniform float chapado;
varying vec3 vNormal;
varying vec3 vPosicao;
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(olho - vPosicao);
  float principal = max(dot(n, luz), 0.0);
  float ceu = 0.5 + 0.5 * n.y;
  float borda = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  float brilho = pow(max(dot(n, normalize(luz + v)), 0.0), 28.0);
  vec3 c = cor * (0.50 + 0.16 * ceu + 0.46 * principal) + vec3(0.10) * brilho + (cor * 0.5 + 0.12) * borda * 0.45;
  gl_FragColor = vec4(mix(c, cor, chapado), 1.0);
}`;

interface Buffers {
  posicoes: WebGLBuffer | null;
  normais: WebGLBuffer | null;
  indices: WebGLBuffer | null;
  quantidade: number;
}

export class Cena {
  private programa: WebGLProgram;
  private aPosicao: number;
  private aNormal: number;
  private u: Record<'matriz' | 'cor' | 'olho' | 'luz' | 'chapado', WebGLUniformLocation | null>;
  private pecas = new Map<string, Buffers>();
  private contorno: { nome: string; buffers: Buffers } | null = null;

  constructor(
    private gl: ExpoWebGLRenderingContext,
    private modelo: Modelo,
  ) {
    const programa = gl.createProgram();
    if (!programa) throw new Error('WebGL indisponível');
    this.programa = programa;
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
      const shader = gl.createShader(tipo);
      if (!shader) throw new Error('WebGL indisponível');
      gl.shaderSource(shader, fonte);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(`Shader: ${gl.getShaderInfoLog(shader)}`);
      gl.attachShader(programa, shader);
    }
    gl.linkProgram(programa);
    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) throw new Error(`Programa: ${gl.getProgramInfoLog(programa)}`);
    this.aPosicao = gl.getAttribLocation(programa, 'posicao');
    this.aNormal = gl.getAttribLocation(programa, 'normal');
    const local = (nome: string) => gl.getUniformLocation(programa, nome);
    this.u = { matriz: local('matriz'), cor: local('cor'), olho: local('olho'), luz: local('luz'), chapado: local('chapado') };
    for (const p of modelo.pecas) this.pecas.set(p.nome, this.enviar(p.posicoes, p.normais, p.indices));
  }

  private enviar(posicoes: Float32Array, normais: Float32Array, indices: Uint16Array): Buffers {
    const { gl } = this;
    const criar = (alvo: number, dados: Float32Array | Uint16Array) => {
      const b = gl.createBuffer();
      gl.bindBuffer(alvo, b);
      gl.bufferData(alvo, dados as unknown as BufferSource, gl.STATIC_DRAW);
      return b;
    };
    return {
      posicoes: criar(gl.ARRAY_BUFFER, posicoes),
      normais: criar(gl.ARRAY_BUFFER, normais),
      indices: criar(gl.ELEMENT_ARRAY_BUFFER, indices),
      quantidade: indices.length,
    };
  }

  private apagar(b: Buffers) {
    this.gl.deleteBuffer(b.posicoes);
    this.gl.deleteBuffer(b.normais);
    this.gl.deleteBuffer(b.indices);
  }

  private desenharPeca(b: Buffers, cor: Rgb) {
    const { gl } = this;
    gl.uniform3f(this.u.cor, cor[0], cor[1], cor[2]);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.posicoes);
    gl.vertexAttribPointer(this.aPosicao, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.normais);
    gl.vertexAttribPointer(this.aNormal, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.indices);
    gl.drawElements(gl.TRIANGLES, b.quantidade, gl.UNSIGNED_SHORT, 0);
  }

  selecionar(nome: string | null) {
    if ((this.contorno?.nome ?? null) === nome) return;
    if (this.contorno) this.apagar(this.contorno.buffers);
    const peca = nome ? this.modelo.pecas.find((p) => p.nome === nome) : undefined;
    if (!peca) {
      this.contorno = null;
      return;
    }
    const c = contornoDaPeca(peca, 0.11);
    this.contorno = { nome: peca.nome, buffers: this.enviar(c.posicoes, c.normais, c.indices) };
  }

  desenhar(camera: Camera, cores: Map<string, Rgb>, fundo: Rgb, corDoContorno: Rgb) {
    const { gl } = this;
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clearColor(fundo[0], fundo[1], fundo[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(this.programa);
    gl.enableVertexAttribArray(this.aPosicao);
    gl.enableVertexAttribArray(this.aNormal);
    gl.uniformMatrix4fv(this.u.matriz, false, camera.matriz);
    gl.uniform3f(this.u.olho, camera.olho[0], camera.olho[1], camera.olho[2]);
    // Luz presa à câmera, um pouco acima e à esquerda: frente e costas ficam igualmente legíveis.
    const l = [0, 1, 2].map((e) => -camera.frente[e] * 0.75 + camera.cima[e] * 0.5 - camera.direita[e] * 0.45);
    const t = Math.hypot(l[0], l[1], l[2]);
    gl.uniform3f(this.u.luz, l[0] / t, l[1] / t, l[2] / t);

    gl.enable(gl.CULL_FACE);
    gl.uniform1f(this.u.chapado, 0);
    for (const [nome, buffers] of this.pecas) this.desenharPeca(buffers, cores.get(nome) ?? [0.6, 0.6, 0.6]);
    if (this.contorno) {
      gl.disable(gl.CULL_FACE);
      gl.uniform1f(this.u.chapado, 1);
      this.desenharPeca(this.contorno.buffers, corDoContorno);
    }
    gl.flush();
    gl.endFrameEXP();
  }

  destruir() {
    for (const b of this.pecas.values()) this.apagar(b);
    if (this.contorno) this.apagar(this.contorno.buffers);
    this.gl.deleteProgram(this.programa);
  }
}
