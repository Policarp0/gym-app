import { useEffect, useMemo, useRef } from 'react';
import { Animated, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { FALAS } from '@/mascote/falas';
import { SVGS } from '@/mascote/svgs';

import { Texto } from './componentes';
import { cores, raio } from './tema';

/**
 * Os três mascotes do app:
 * - Franco (frango): treinos; comemora, lembra e cobra.
 * - Shake (coqueteleira): progresso da semana; enche a cada treino concluído.
 * - Tata (batata-doce): ofensiva e amigos.
 * Os desenhos ficam em assets/mascote/ e viram código com scripts/gerar-mascote.mjs.
 */
export type Humor = 'feliz' | 'orgulhoso' | 'neutro' | 'triste' | 'cobrando';
export type Personagem = 'franco' | 'shake' | 'tata';

type Falas = typeof FALAS;
export type Situacao<P extends Personagem> = keyof Falas[P]['situacoes'];

export const NOMES_DOS_MASCOTES: Record<Personagem, string> = { franco: 'Franco', shake: 'Shake', tata: 'Tata' };

/** Nível do Shake (0 a 1) arredondado para o desenho mais próximo: 0, 25, 50, 75 ou 100%. */
function chaveDoNivel(nivel: number) {
  const passos = [0, 25, 50, 75, 100];
  const alvo = Math.max(0, Math.min(1, nivel)) * 100;
  return `nivel-${passos.reduce((a, b) => (Math.abs(b - alvo) < Math.abs(a - alvo) ? b : a))}`;
}

export function Mascote({
  personagem = 'franco',
  humor = 'neutro',
  nivel,
  tamanho = 72,
  parado,
}: {
  personagem?: Personagem;
  humor?: Humor;
  /** Só para o Shake: mostra a coqueteleira enchendo (0 a 1) em vez de um humor. */
  nivel?: number;
  tamanho?: number;
  parado?: boolean;
}) {
  const flutuar = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (parado) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(flutuar, { toValue: -tamanho * 0.04, duration: 1000, useNativeDriver: true }),
        Animated.timing(flutuar, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [flutuar, parado, tamanho]);

  const chave = personagem === 'shake' && nivel !== undefined ? chaveDoNivel(nivel) : humor;
  const xml = SVGS[personagem]?.[chave] ?? SVGS[personagem]?.neutro;

  return (
    <Animated.View
      accessibilityLabel={`${NOMES_DOS_MASCOTES[personagem]}, ${humor}`}
      style={{ width: tamanho, height: tamanho, transform: [{ translateY: flutuar }] }}>
      {xml ? <SvgXml xml={xml} width={tamanho} height={tamanho} /> : null}
    </Animated.View>
  );
}

/** Escolhe uma fala do mascote para a situação, trocando {nome}, {treinos}, etc. A escolha fica fixa enquanto a tela estiver aberta. */
export function useFala<P extends Personagem>(personagem: P, situacao: Situacao<P>, variaveis: Record<string, string | number> = {}) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const sorteio = useMemo(() => Math.random(), [personagem, situacao]);
  return falaDoMascote(personagem, situacao, variaveis, sorteio);
}

export function falaDoMascote<P extends Personagem>(personagem: P, situacao: Situacao<P>, variaveis: Record<string, string | number> = {}, sorteio = Math.random()) {
  const s = (FALAS[personagem].situacoes as Record<string, { humor: string; falas: readonly string[] }>)[situacao as string];
  const modelo = s.falas[Math.floor(sorteio * s.falas.length)];
  const texto = modelo.replace(/\{(\w+)\}/g, (_, k: string) => String(variaveis[k] ?? ''));
  return { humor: s.humor as Humor, texto };
}

/** Mascote com balão de fala: comemora metas e cobra quando a meta está em risco. */
export function FalaDoMascote({
  personagem = 'franco',
  humor,
  texto,
  nivel,
  tamanho = 72,
}: {
  personagem?: Personagem;
  humor: Humor;
  texto: string;
  nivel?: number;
  tamanho?: number;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Mascote personagem={personagem} humor={humor} nivel={nivel} tamanho={tamanho} />
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
        <View
          style={{
            width: 0,
            height: 0,
            borderTopWidth: 8,
            borderBottomWidth: 8,
            borderRightWidth: 10,
            borderTopColor: 'transparent',
            borderBottomColor: 'transparent',
            borderRightColor: cores.borda,
          }}
        />
        <View
          style={{
            flex: 1,
            backgroundColor: cores.superficie,
            borderRadius: raio.m,
            borderWidth: 2,
            borderColor: cores.borda,
            paddingHorizontal: 14,
            paddingVertical: 10,
          }}>
          <Texto v="rotulo" style={{ marginBottom: 2 }}>
            {NOMES_DOS_MASCOTES[personagem]}
          </Texto>
          <Texto v="forte">{texto}</Texto>
        </View>
      </View>
    </View>
  );
}
