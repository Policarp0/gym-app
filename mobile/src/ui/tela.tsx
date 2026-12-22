import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BotaoIcone, Texto } from './componentes';
import { cores, espaco } from './tema';

/** Moldura padrão das telas: área segura, fundo e rolagem. */
export function Tela({
  children,
  rolar = true,
  rodape,
  estilo,
  bordas = ['top'],
}: {
  children: ReactNode;
  rolar?: boolean;
  rodape?: ReactNode;
  estilo?: StyleProp<ViewStyle>;
  bordas?: ('top' | 'bottom')[];
}) {
  const conteudo = rolar ? (
    <ScrollView contentContainerStyle={[{ padding: espaco.l, paddingBottom: espaco.xxl * 2, gap: espaco.l }, estilo]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, padding: espaco.l, gap: espaco.l }, estilo]}>{children}</View>
  );
  return (
    <SafeAreaView edges={bordas} style={{ flex: 1, backgroundColor: cores.fundo }}>
      {conteudo}
      {rodape ? (
        <View style={{ padding: espaco.l, paddingBottom: espaco.l, borderTopWidth: 2, borderTopColor: cores.borda, backgroundColor: cores.fundo }}>{rodape}</View>
      ) : null}
    </SafeAreaView>
  );
}

/** Cabeçalho com botão de voltar, para telas fora das abas. */
export function Cabecalho({ titulo, direita, icone = 'arrow-left', aoVoltar }: { titulo: string; direita?: ReactNode; icone?: 'arrow-left' | 'close'; aoVoltar?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m, paddingHorizontal: espaco.l, paddingVertical: espaco.s }}>
      <BotaoIcone icone={icone} rotulo="Voltar" aoTocar={aoVoltar ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))} />
      <Texto v="subtitulo" linhas={1} style={{ flex: 1 }}>
        {titulo}
      </Texto>
      {direita}
    </View>
  );
}
