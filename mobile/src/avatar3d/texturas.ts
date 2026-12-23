import { Asset } from 'expo-asset';
import type { ExpoWebGLRenderingContext } from 'expo-gl';
import { Platform } from 'react-native';

export interface TexturasDoModelo {
  /** Direção da superfície em cada ponto (relevo dos músculos), no espaço do modelo. */
  relevo: WebGLTexture;
  /** R: claro e escuro, G: roupa, B: fibras. */
  luz: WebGLTexture;
  /** Cabelo, olhos, sobrancelhas e cílios, com transparência. */
  cabeca: WebGLTexture;
}

const FONTES = {
  masculino: {
    relevo: require('../../assets/avatar3d/texturas/masculino-relevo.jpg'),
    luz: require('../../assets/avatar3d/texturas/masculino-luz.jpg'),
    cabeca: require('../../assets/avatar3d/texturas/masculino-cabeca.png'),
  },
  feminino: {
    relevo: require('../../assets/avatar3d/texturas/feminino-relevo.jpg'),
    luz: require('../../assets/avatar3d/texturas/feminino-luz.jpg'),
    cabeca: require('../../assets/avatar3d/texturas/feminino-cabeca.png'),
  },
};

async function carregar(modulo: number): Promise<unknown> {
  const asset = Asset.fromModule(modulo);
  if (Platform.OS !== 'web') {
    await asset.downloadAsync(); // os arquivos já vêm no app; isto só garante um caminho local
    return asset;
  }
  const imagem = new Image();
  imagem.src = asset.uri;
  await imagem.decode();
  return imagem;
}

export async function carregarTexturas(gl: ExpoWebGLRenderingContext, sexo: keyof typeof FONTES): Promise<TexturasDoModelo> {
  const nomes = ['relevo', 'luz', 'cabeca'] as const;
  const imagens = await Promise.all(nomes.map((n) => carregar(FONTES[sexo][n])));
  const criar = (imagem: unknown) => {
    const t = gl.createTexture();
    if (!t) throw new Error('Textura indisponível');
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagem as TexImageSource);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  return { relevo: criar(imagens[0]), luz: criar(imagens[1]), cabeca: criar(imagens[2]) };
}
