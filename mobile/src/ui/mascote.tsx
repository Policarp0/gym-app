import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

import { Icone, Texto, type NomeDoIcone } from './componentes';
import { cores, raio } from './tema';

/**
 * Mascote do app. MARCADOR PROVISÓRIO: o personagem definitivo está sendo desenhado à parte.
 * Para trocar, basta substituir o conteúdo do círculo pelo SVG de cada humor; a interface fica igual.
 */
export type Humor = 'feliz' | 'orgulhoso' | 'neutro' | 'triste' | 'cobrando';

const aparencia = (): Record<Humor, { icone: NomeDoIcone; cor: string }> => ({
  feliz: { icone: 'arm-flex', cor: cores.sucesso },
  orgulhoso: { icone: 'trophy', cor: cores.chama },
  neutro: { icone: 'dumbbell', cor: cores.primariaTexto },
  triste: { icone: 'emoticon-sad-outline', cor: cores.textoSecundario },
  cobrando: { icone: 'alarm-light', cor: cores.perigo },
});

export function Mascote({ humor = 'neutro', tamanho = 72 }: { humor?: Humor; tamanho?: number }) {
  const flutuar = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(flutuar, { toValue: -4, duration: 900, useNativeDriver: true }),
        Animated.timing(flutuar, { toValue: 0, duration: 900, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [flutuar]);
  const a = aparencia()[humor];
  return (
    <Animated.View
      accessibilityLabel={`Mascote ${humor}`}
      style={{
        width: tamanho,
        height: tamanho,
        borderRadius: tamanho / 2,
        backgroundColor: cores.superficie2,
        borderWidth: 3,
        borderColor: a.cor,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ translateY: flutuar }],
      }}>
      <Icone nome={a.icone} cor={a.cor} tamanho={tamanho * 0.5} />
    </Animated.View>
  );
}

/** Mascote com balão de fala: comemora metas e cobra quando a meta está em risco. */
export function FalaDoMascote({ humor, texto, tamanho = 64 }: { humor: Humor; texto: string; tamanho?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Mascote humor={humor} tamanho={tamanho} />
      <View style={{ flex: 1 }}>
        <View
          style={{
            backgroundColor: cores.superficie,
            borderRadius: raio.m,
            borderWidth: 2,
            borderColor: cores.borda,
            paddingHorizontal: 14,
            paddingVertical: 10,
          }}>
          <Texto v="forte">{texto}</Texto>
        </View>
      </View>
    </View>
  );
}
