import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRef, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { cores, espaco, fontes, raio } from './tema';

export type NomeDoIcone = ComponentProps<typeof MaterialCommunityIcons>['name'];

export function Icone({ nome, tamanho = 22, cor = cores.texto }: { nome: NomeDoIcone; tamanho?: number; cor?: string }) {
  return <MaterialCommunityIcons name={nome} size={tamanho} color={cor} />;
}

export function vibrar(tipo: 'leve' | 'media' | 'sucesso' | 'erro' = 'leve') {
  if (Platform.OS === 'web') return;
  if (tipo === 'sucesso') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else if (tipo === 'erro') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  else Haptics.impactAsync(tipo === 'media' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
}

type VarianteTexto = 'display' | 'titulo' | 'subtitulo' | 'corpo' | 'forte' | 'legenda' | 'rotulo';

const estilosTexto = (): Record<VarianteTexto, TextStyle> => ({
  display: { fontFamily: fontes.tituloItalico, fontSize: 40, lineHeight: 42, textTransform: 'uppercase', letterSpacing: 0.5 },
  titulo: { fontFamily: fontes.titulo, fontSize: 28, lineHeight: 32, textTransform: 'uppercase', letterSpacing: 0.5 },
  subtitulo: { fontFamily: fontes.titulo, fontSize: 20, lineHeight: 24, textTransform: 'uppercase', letterSpacing: 0.4 },
  corpo: { fontFamily: fontes.corpo, fontSize: 15, lineHeight: 21 },
  forte: { fontFamily: fontes.corpoForte, fontSize: 15, lineHeight: 21 },
  legenda: { fontFamily: fontes.corpo, fontSize: 13, lineHeight: 18, color: cores.textoSecundario },
  rotulo: { fontFamily: fontes.corpoPesado, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase', color: cores.textoSecundario },
});

export function Texto({
  v = 'corpo',
  cor,
  style,
  children,
  linhas,
  centro,
}: {
  v?: VarianteTexto;
  cor?: string;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
  linhas?: number;
  centro?: boolean;
}) {
  return (
    <Text
      numberOfLines={linhas}
      style={[{ color: cores.texto }, estilosTexto()[v], cor ? { color: cor } : null, centro ? { textAlign: 'center' } : null, style]}>
      {children}
    </Text>
  );
}

type Tom = 'primaria' | 'branco' | 'destaque' | 'sucesso' | 'perigo' | 'neutro' | 'chama';

const tons = (): Record<Tom, { fundo: string; sombra: string; texto: string }> => ({
  primaria: { fundo: cores.primaria, sombra: cores.primariaEscura, texto: cores.textoInverso },
  branco: { fundo: cores.branco, sombra: cores.brancoEscura, texto: cores.textoInverso },
  destaque: { fundo: cores.destaque, sombra: cores.destaqueEscura, texto: cores.textoInverso },
  sucesso: { fundo: cores.sucesso, sombra: cores.sucessoEscura, texto: cores.textoInverso },
  perigo: { fundo: cores.perigo, sombra: cores.perigoEscura, texto: '#FFFFFF' },
  neutro: { fundo: cores.neutro, sombra: cores.neutroEscura, texto: cores.texto },
  chama: { fundo: cores.chama, sombra: cores.chamaEscura, texto: cores.textoInverso },
});

/** Botão "3D": a borda de baixo é a sombra; ao apertar, ele afunda. */
export function Botao({
  titulo,
  aoTocar,
  tom = 'primaria',
  icone,
  grande,
  desabilitado,
  carregando,
  style,
  corFundo,
  corSombra,
}: {
  titulo: string;
  aoTocar: () => void;
  tom?: Tom;
  icone?: NomeDoIcone;
  grande?: boolean;
  desabilitado?: boolean;
  carregando?: boolean;
  style?: StyleProp<ViewStyle>;
  corFundo?: string;
  corSombra?: string;
}) {
  const t = tons()[tom];
  const fundo = desabilitado ? cores.superficie2 : (corFundo ?? t.fundo);
  const sombra = desabilitado ? cores.borda : (corSombra ?? t.sombra);
  const corTexto = desabilitado ? cores.textoSecundario : t.texto;
  const altura = grande ? 60 : 48;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      disabled={desabilitado || carregando}
      onPress={() => {
        vibrar('leve');
        aoTocar();
      }}
      style={style}>
      {({ pressed }) => (
        <View style={{ height: altura + 5 }}>
          <View style={[StyleSheet.absoluteFill, { top: 5, backgroundColor: sombra, borderRadius: raio.m }]} />
          <View
            style={{
              height: altura,
              marginTop: pressed ? 5 : 0,
              backgroundColor: fundo,
              borderRadius: raio.m,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: espaco.s,
              paddingHorizontal: espaco.l,
            }}>
            {carregando ? (
              <ActivityIndicator color={corTexto} />
            ) : (
              <>
                {icone ? <Icone nome={icone} cor={corTexto} tamanho={grande ? 24 : 20} /> : null}
                <Text style={{ color: corTexto, fontFamily: fontes.titulo, fontSize: grande ? 22 : 18, textTransform: 'uppercase', letterSpacing: 0.8 }}>
                  {titulo}
                </Text>
              </>
            )}
          </View>
        </View>
      )}
    </Pressable>
  );
}

export function BotaoTexto({ titulo, aoTocar, cor = cores.textoSecundario, icone }: { titulo: string; aoTocar: () => void; cor?: string; icone?: NomeDoIcone }) {
  return (
    <Pressable onPress={aoTocar} hitSlop={10} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.6 : 1, paddingVertical: 6 }]}>
      {icone ? <Icone nome={icone} cor={cor} tamanho={18} /> : null}
      <Text style={{ color: cor, fontFamily: fontes.corpoPesado, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase' }}>{titulo}</Text>
    </Pressable>
  );
}

export function BotaoIcone({ icone, aoTocar, cor = cores.texto, fundo = cores.superficie2, tamanho = 40, rotulo }: { icone: NomeDoIcone; aoTocar: () => void; cor?: string; fundo?: string; tamanho?: number; rotulo: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      onPress={() => {
        vibrar('leve');
        aoTocar();
      }}
      hitSlop={6}
      style={({ pressed }) => ({ width: tamanho, height: tamanho, borderRadius: tamanho / 2, backgroundColor: fundo, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
      <Icone nome={icone} cor={cor} tamanho={tamanho * 0.55} />
    </Pressable>
  );
}

export function Cartao({ children, style, aoTocar, destaque }: { children: ReactNode; style?: StyleProp<ViewStyle>; aoTocar?: () => void; destaque?: string }) {
  const conteudo = (pressed: boolean) => (
    <View
      style={[
        {
          backgroundColor: cores.superficie,
          borderRadius: raio.g,
          borderWidth: 2,
          borderColor: destaque ?? cores.borda,
          borderBottomWidth: 5,
          padding: espaco.l,
          transform: [{ translateY: pressed ? 2 : 0 }],
        },
        style,
      ]}>
      {children}
    </View>
  );
  if (!aoTocar) return conteudo(false);
  return <Pressable onPress={aoTocar}>{({ pressed }) => conteudo(pressed)}</Pressable>;
}

export function BarraDeProgresso({ valor, cor = cores.destaque, altura = 14, fundo = cores.superficie2 }: { valor: number; cor?: string; altura?: number; fundo?: string }) {
  const v = Math.max(0, Math.min(1, valor));
  return (
    <View style={{ height: altura, borderRadius: altura / 2, backgroundColor: fundo, overflow: 'hidden' }}>
      <View style={{ width: `${v * 100}%`, height: '100%', backgroundColor: cor, borderRadius: altura / 2 }}>
        <View style={{ position: 'absolute', top: 3, left: 8, right: 8, height: Math.max(2, altura / 5), borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' }} />
      </View>
    </View>
  );
}

export function Chama({ valor, apagada, tamanho = 'm' }: { valor: number; apagada?: boolean; tamanho?: 'm' | 'g' }) {
  const cor = apagada ? cores.textoSecundario : cores.chama;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Icone nome="fire" cor={cor} tamanho={tamanho === 'g' ? 34 : 24} />
      <Text style={{ color: cor, fontFamily: fontes.numero, fontSize: tamanho === 'g' ? 34 : 22 }}>{valor}</Text>
    </View>
  );
}

export function Campo(props: TextInputProps & { rotulo?: string }) {
  const { rotulo, style, ...resto } = props;
  return (
    <View style={{ gap: 6 }}>
      {rotulo ? <Texto v="rotulo">{rotulo}</Texto> : null}
      <TextInput
        placeholderTextColor={cores.textoSecundario}
        {...resto}
        style={[
          {
            backgroundColor: cores.superficie2,
            borderRadius: raio.m,
            borderWidth: 2,
            borderColor: cores.borda,
            color: cores.texto,
            fontFamily: fontes.corpoForte,
            fontSize: 16,
            paddingHorizontal: espaco.l,
            paddingVertical: 12,
          },
          style,
        ]}
      />
    </View>
  );
}

export function Pilula({ texto, cor = cores.superficie2, corTexto = cores.texto, icone }: { texto: string; cor?: string; corTexto?: string; icone?: NomeDoIcone }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: cor, borderRadius: raio.total, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
      {icone ? <Icone nome={icone} cor={corTexto} tamanho={14} /> : null}
      <Text style={{ color: corTexto, fontFamily: fontes.corpoPesado, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase' }}>{texto}</Text>
    </View>
  );
}

/** Animação de "pulo" para comemorar (escala de 1 → 1.15 → 1). */
export function usePulo() {
  const escala = useRef(new Animated.Value(1)).current;
  const pular = () =>
    Animated.sequence([
      Animated.spring(escala, { toValue: 1.15, useNativeDriver: true, speed: 40 }),
      Animated.spring(escala, { toValue: 1, useNativeDriver: true, friction: 4 }),
    ]).start();
  return { escala, pular };
}

export function Separador({ altura = espaco.l }: { altura?: number }) {
  return <View style={{ height: altura }} />;
}
