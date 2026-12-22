import { Pressable, View } from 'react-native';

import { MUSCULOS } from '@/domain/catalogo';
import type { GrupoMuscular } from '@/domain/tipos';

import { Texto, vibrar } from './componentes';
import { cores, espaco, fontes, raio } from './tema';

/** Referência de séries efetivas por músculo na semana para o mapa de calor (faixa comum: 10 a 20). */
export const META_SEMANAL_DE_SERIES = 10;

const GRUPOS: { id: GrupoMuscular; nome: string }[] = [
  { id: 'superiores', nome: 'Membros superiores' },
  { id: 'core', nome: 'Core' },
  { id: 'inferiores', nome: 'Membros inferiores' },
];

function misturar(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * Mapa de calor dos músculos (versão 2D). O avatar 3D, quando chegar, recebe as mesmas
 * intensidades (0 a 1) e o mesmo onSelecionar, e entra no lugar deste componente.
 */
export function MapaMuscular({
  valores,
  seriesEfetivas,
  aoSelecionar,
  formato,
}: {
  /** Número exibido em cada músculo (séries ou tonelagem). */
  valores: Record<string, number>;
  /** Séries efetivas, usadas para a cor (intensidade em relação à meta). */
  seriesEfetivas: Record<string, number>;
  aoSelecionar: (musculoId: string) => void;
  formato: (v: number) => string;
}) {
  return (
    <View style={{ gap: espaco.l }}>
      {GRUPOS.map((g) => (
        <View key={g.id} style={{ gap: espaco.s }}>
          <Texto v="rotulo">{g.nome}</Texto>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.s }}>
            {MUSCULOS.filter((m) => m.grupo === g.id).map((m) => {
              const bruto = valores[m.id] ?? 0;
              const intensidade = Math.min(1, (seriesEfetivas[m.id] ?? 0) / META_SEMANAL_DE_SERIES);
              const fundo = bruto > 0 ? misturar(cores.superficie2, cores.primaria, 0.25 + intensidade * 0.75) : cores.superficie;
              const textoEscuro = bruto > 0 && intensidade > 0.45;
              return (
                <Pressable
                  key={m.id}
                  accessibilityLabel={`${m.nome}: ${formato(bruto)}`}
                  onPress={() => {
                    vibrar('leve');
                    aoSelecionar(m.id);
                  }}
                  style={({ pressed }) => ({
                    width: '31.5%',
                    minHeight: 74,
                    borderRadius: raio.m,
                    padding: 10,
                    justifyContent: 'space-between',
                    backgroundColor: fundo,
                    borderWidth: 2,
                    borderColor: cores.borda,
                    opacity: pressed ? 0.8 : 1,
                  })}>
                  <Texto v="forte" linhas={2} cor={textoEscuro ? cores.textoInverso : cores.texto} style={{ fontSize: 13, lineHeight: 16 }}>
                    {m.nome}
                  </Texto>
                  <Texto v="titulo" cor={textoEscuro ? cores.textoInverso : bruto > 0 ? cores.texto : cores.textoSecundario} style={{ fontFamily: fontes.numero, fontSize: 22, lineHeight: 24 }}>
                    {formato(bruto)}
                  </Texto>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
