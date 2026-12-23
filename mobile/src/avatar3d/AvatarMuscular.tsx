import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';

import { criarCamera, diferencaDeAngulo, pecaNoPonto, type Vista } from './camera';
import { Cena } from './cena';
import { forcaDaCor, PALETA, rgb, type Modo, type PaletaDoAvatar } from './cores';
import { lerModelo, type Modelo } from './malha';
import { ehMusculo, IDS_DE_MUSCULO, type MusculoId } from './musculos';
import { carregarTexturas } from './texturas';

export type Sexo = 'masculino' | 'feminino';

export interface AvatarMuscularProps {
  sexo: Sexo;
  /** 0 (sem treino) a 1 (meta atingida) por músculo; o que faltar conta como 0. */
  intensidades?: Readonly<Partial<Record<string, number>>>;
  selecionado?: string | null;
  /** Recebe null quando o toque cai fora dos músculos. */
  onSelecionar?: (musculo: MusculoId | null) => void;
  modo?: Modo;
  /** Cor atrás do avatar; precisa ser igual à da tela. */
  corDeFundo?: string;
  cores?: Partial<PaletaDoAvatar>;
  /** Aproxima a câmera do músculo selecionado. Padrão: true. */
  aproximar?: boolean;
  /** Mostra o botão que alterna frente e costas. Padrão: true. */
  botaoGirar?: boolean;
  /** Precisa dar altura ao avatar; sem style, ele ocupa o espaço do pai (flex: 1). */
  style?: StyleProp<ViewStyle>;
}

const FUNDO: Record<Modo, string> = { escuro: '#0B0B0C', claro: '#F4F4F5' };
const GIRO_INICIAL = 0.35;
const ZOOM_MAXIMO = 3;
/** Raio, em pontos de tela, em que um toque fora ainda encontra o músculo vizinho. */
const TOLERANCIA = 16;

const modelos: Partial<Record<Sexo, Modelo>> = {};

/** Cada modelo é lido só quando aparece pela primeira vez, e fica guardado. */
function carregarModelo(sexo: Sexo): Modelo {
  return (modelos[sexo] ??= lerModelo(
    sexo === 'feminino' ? require('./modelos/feminino').default : require('./modelos/masculino').default,
  ));
}

export function AvatarMuscular({
  sexo,
  intensidades,
  selecionado = null,
  onSelecionar,
  modo = 'escuro',
  corDeFundo,
  cores,
  aproximar = true,
  botaoGirar = true,
  style,
}: AvatarMuscularProps) {
  const modelo = useMemo(() => carregarModelo(sexo), [sexo]);
  const paleta = useMemo(() => ({ ...PALETA[modo], ...cores }), [modo, cores]);
  const [erro, setErro] = useState(false);
  const [deCostas, setDeCostas] = useState(false);

  const meio = (modelo.minimo[1] + modelo.maximo[1]) / 2;
  const alvo = useRef<Vista>({ giro: GIRO_INICIAL, inclinacao: 0.06, zoom: 1, altura: meio });
  const atual = useRef<Vista>({ giro: GIRO_INICIAL - 0.9, inclinacao: 0.06, zoom: 1, altura: meio });
  const forcasAlvo = useRef(new Map<string, number>());
  const forcasAtuais = useRef(new Map<string, number>());
  const gl = useRef<ExpoWebGLRenderingContext | null>(null);
  const cena = useRef<Cena | null>(null);
  const quadro = useRef<number | null>(null);
  const ultimo = useRef(0);
  const semAnimacao = useRef(false);
  const tamanho = useRef({ largura: 1, altura: 1 });
  const cenario = {
    modelo,
    sexo,
    cores: {
      fundo: rgb(corDeFundo ?? FUNDO[modo]),
      corpo: rgb(paleta.corpo),
      roupa: rgb(paleta.roupa),
      cabelo: rgb(paleta.cabelo),
      meta: rgb(paleta.meta),
      contorno: rgb(paleta.contorno),
    },
  };
  const visual = useRef(cenario);
  visual.current = cenario;

  const selecionadoAtual = useRef<string | null>(null);
  selecionadoAtual.current = ehMusculo(selecionado) ? selecionado : null;

  /** Desenha só enquanto algo muda; parado, o avatar não gasta bateria. */
  const pedirQuadro = useCallback(() => {
    if (quadro.current !== null || !cena.current) return;
    ultimo.current = 0;
    const passo = (agora: number) => {
      quadro.current = null;
      const c = cena.current;
      const contexto = gl.current;
      if (!c || !contexto) return;
      const dt = ultimo.current ? Math.min(0.05, (agora - ultimo.current) / 1000) : 1 / 60;
      ultimo.current = agora;
      const k = semAnimacao.current ? 1 : 1 - Math.exp(-dt * 9);
      let mexendo = false;
      const v = atual.current;
      for (const campo of ['giro', 'inclinacao', 'zoom', 'altura'] as const) {
        const falta = alvo.current[campo] - v[campo];
        if (Math.abs(falta) > 0.0015) {
          v[campo] += falta * k;
          mexendo = true;
        } else v[campo] = alvo.current[campo];
      }
      for (const [nome, para] of forcasAlvo.current) {
        const de = forcasAtuais.current.get(nome) ?? 0;
        const falta = para - de;
        if (Math.abs(falta) > 0.004) mexendo = true;
        forcasAtuais.current.set(nome, Math.abs(falta) > 0.004 ? de + falta * k : para);
      }
      const { modelo: m, cores: tons } = visual.current;
      const proporcao = contexto.drawingBufferWidth / Math.max(1, contexto.drawingBufferHeight);
      c.desenhar(criarCamera(v, m, proporcao), forcasAtuais.current, tons);
      if (mexendo) quadro.current = requestAnimationFrame(passo);
    };
    quadro.current = requestAnimationFrame(passo);
  }, []);

  /** As texturas chegam depois; se o modelo mudar no meio, só a última montagem vale. */
  const montagem = useRef(0);
  const montarCena = useCallback(async () => {
    const contexto = gl.current;
    if (!contexto) return;
    const vez = ++montagem.current;
    const { sexo: qual, modelo: m } = visual.current;
    try {
      const texturas = await carregarTexturas(contexto, qual);
      if (vez !== montagem.current || gl.current !== contexto) {
        for (const t of Object.values(texturas)) contexto.deleteTexture(t);
        return;
      }
      cena.current?.destruir();
      cena.current = new Cena(contexto, m, texturas);
      cena.current.selecionar(selecionadoAtual.current);
      pedirQuadro();
    } catch (e) {
      if (vez !== montagem.current) return;
      console.warn('Avatar 3D não pôde ser desenhado neste aparelho.', e);
      cena.current = null;
      setErro(true);
    }
  }, [pedirQuadro]);

  const aoCriarContexto = useCallback(
    (contexto: ExpoWebGLRenderingContext) => {
      gl.current = contexto;
      void montarCena();
    },
    [montarCena],
  );

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((v) => (semAnimacao.current = v), () => {});
    return () => {
      if (quadro.current !== null) cancelAnimationFrame(quadro.current);
      quadro.current = null;
      cena.current?.destruir();
      cena.current = null;
      gl.current = null;
    };
  }, []);

  useEffect(() => {
    if (!gl.current) return;
    void montarCena();
  }, [modelo, montarCena]);

  useEffect(() => {
    for (const id of IDS_DE_MUSCULO) forcasAlvo.current.set(id, forcaDaCor(intensidades?.[id]));
    pedirQuadro();
  }, [intensidades, paleta, corDeFundo, pedirQuadro]);

  const girarPara = useCallback(
    (giro: number) => {
      alvo.current.giro = atual.current.giro + diferencaDeAngulo(atual.current.giro, giro);
      setDeCostas(Math.cos(alvo.current.giro) < 0);
      pedirQuadro();
    },
    [pedirQuadro],
  );

  useEffect(() => {
    const nome = ehMusculo(selecionado) ? selecionado : null;
    cena.current?.selecionar(nome);
    const peca = nome && modelo.pecas.find((p) => p.nome === nome);
    if (peca) {
      // Gira só se o músculo estiver escondido; escolhe o lado do corpo que pede menos giro.
      const giros = [peca.direcao, -peca.direcao].map((g) => diferencaDeAngulo(alvo.current.giro, g));
      const menor = Math.abs(giros[0]) <= Math.abs(giros[1]) ? giros[0] : giros[1];
      if (Math.abs(menor) > 0.9) girarPara(alvo.current.giro + menor);
    }
    if (aproximar) {
      alvo.current.zoom = peca ? 1.35 : 1;
      alvo.current.altura = peca ? limitarAltura(peca.centro[1], 1.35, modelo) : (modelo.minimo[1] + modelo.maximo[1]) / 2;
    }
    pedirQuadro();
  }, [selecionado, modelo, aproximar, girarPara, pedirQuadro]);

  const aoTocar = useCallback(
    (x: number, y: number) => {
      const { largura, altura } = tamanho.current;
      const camera = criarCamera(atual.current, visual.current.modelo, largura / altura);
      const em = (dx: number, dy: number) =>
        pecaNoPonto(visual.current.modelo, camera, ((x + dx) / largura) * 2 - 1, 1 - ((y + dy) / altura) * 2);
      let achado = em(0, 0);
      for (let i = 0; i < 16 && !ehMusculo(achado); i++) {
        const raio = i < 8 ? TOLERANCIA / 2 : TOLERANCIA;
        achado = em(Math.cos((i * Math.PI) / 4) * raio, Math.sin((i * Math.PI) / 4) * raio);
      }
      onSelecionar?.(ehMusculo(achado) ? achado : null);
    },
    [onSelecionar],
  );

  const gestos = useMemo(() => {
    let inicio: Vista = { ...alvo.current };
    // Arrastar na horizontal gira. Na vertical, a rolagem da tela continua funcionando.
    const arrastar = Gesture.Pan()
      .runOnJS(true)
      .maxPointers(1)
      .activeOffsetX([-8, 8])
      .failOffsetY([-14, 14])
      .onStart(() => {
        inicio = { ...atual.current };
      })
      .onUpdate((e) => {
        alvo.current.giro = inicio.giro - (e.translationX / tamanho.current.largura) * Math.PI * 1.3;
        alvo.current.inclinacao = Math.max(-0.35, Math.min(0.6, inicio.inclinacao + (e.translationY / tamanho.current.altura) * 1.2));
        pedirQuadro();
      })
      .onEnd((e) => {
        alvo.current.giro -= Math.max(-1.6, Math.min(1.6, (e.velocityX / tamanho.current.largura) * 0.35));
        setDeCostas(Math.cos(alvo.current.giro) < 0);
        pedirQuadro();
      });
    const pinca = Gesture.Pinch()
      .runOnJS(true)
      .onStart(() => {
        inicio = { ...atual.current };
      })
      .onUpdate((e) => {
        const m = visual.current.modelo;
        const zoom = Math.max(1, Math.min(ZOOM_MAXIMO, inicio.zoom * e.scale));
        // Aproxima na direção dos dedos.
        const foco = (0.5 - e.focalY / tamanho.current.altura) * (m.maximo[1] - m.minimo[1]);
        alvo.current.zoom = zoom;
        alvo.current.altura = limitarAltura(inicio.altura + foco * (1 / inicio.zoom - 1 / zoom), zoom, m);
        pedirQuadro();
      });
    const toque = Gesture.Tap()
      .runOnJS(true)
      .maxDistance(10)
      .onEnd((e, sucesso) => {
        if (sucesso) aoTocar(e.x, e.y);
      });
    return Gesture.Simultaneous(pinca, Gesture.Exclusive(arrastar, toque));
  }, [aoTocar, pedirQuadro]);

  const aoMedir = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    tamanho.current = { largura: Math.max(1, width), altura: Math.max(1, height) };
    pedirQuadro();
  };

  const claro = modo === 'claro';
  if (erro) {
    return (
      <View style={[estilos.caixa, estilos.erro, style ?? estilos.cheia]}>
        <Text style={[estilos.textoErro, claro && { color: '#52525B' }]}>
          O avatar 3D não funciona neste aparelho. Escolha o músculo pela lista.
        </Text>
      </View>
    );
  }
  return (
    <GestureHandlerRootView style={[estilos.caixa, style ?? estilos.cheia]}>
      <GestureDetector gesture={gestos}>
        <View
          style={StyleSheet.absoluteFill}
          onLayout={aoMedir}
          collapsable={false}
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Avatar 3D ${sexo}. Toque em um músculo para ver o progresso.`}>
          <GLView style={StyleSheet.absoluteFill} onContextCreate={aoCriarContexto} pointerEvents="none" />
        </View>
      </GestureDetector>
      {botaoGirar && (
        <Pressable
          onPress={() => girarPara(deCostas ? GIRO_INICIAL : Math.PI + GIRO_INICIAL)}
          accessibilityRole="button"
          hitSlop={8}
          style={({ pressed }) => [estilos.botao, claro && estilos.botaoClaro, pressed && { opacity: 0.7 }]}>
          <Text style={[estilos.textoBotao, claro && { color: '#0B0B0C' }]}>{deCostas ? 'Ver frente' : 'Ver costas'}</Text>
        </Pressable>
      )}
    </GestureHandlerRootView>
  );
}

/** Impede que a câmera suba ou desça para fora do corpo. */
function limitarAltura(y: number, zoom: number, m: Modelo): number {
  const meio = (m.minimo[1] + m.maximo[1]) / 2;
  const sobra = ((m.maximo[1] - m.minimo[1]) / 2) * (1 - 1 / zoom);
  return Math.max(meio - sobra, Math.min(meio + sobra, y));
}

const estilos = StyleSheet.create({
  caixa: { overflow: 'hidden' },
  cheia: { flex: 1 },
  erro: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  textoErro: { color: '#A1A1AA', fontFamily: 'Inter_700Bold', fontSize: 15, textAlign: 'center' },
  botao: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    paddingHorizontal: 14,
    minHeight: 40,
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#2E2E33',
    backgroundColor: '#161618',
  },
  botaoClaro: { borderColor: '#DADADF', backgroundColor: '#FFFFFF' },
  textoBotao: { color: '#FFFFFF', fontFamily: 'Inter_800ExtraBold', fontSize: 14 },
});
