import { View } from 'react-native';

import { chaveDaSemana, inicioDaSemana, somarSemanas } from '@/domain/semana';

import { Icone, Texto } from './componentes';
import { cores, espaco, raio } from './tema';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/**
 * Calendário de semanas: cada quadrado é uma semana (mais recente no fim).
 * Amarelo = semana concluída; cinza = não concluída; contorno = semana atual.
 */
export function CalendarioDeSemanas({ resultados, semanas = 24, agora = Date.now() }: { resultados: { chave: string; meta: number; concluidos: number }[]; semanas?: number; agora?: number }) {
  const porChave = new Map(resultados.map((r) => [r.chave, r]));
  const atual = inicioDaSemana(agora);
  const lista = Array.from({ length: semanas }, (_, i) => somarSemanas(atual, i - (semanas - 1)));
  const colunas = 8;
  const linhas: number[][] = [];
  for (let i = 0; i < lista.length; i += colunas) linhas.push(lista.slice(i, i + colunas));

  return (
    <View style={{ gap: espaco.s }}>
      {linhas.map((linha, li) => (
        <View key={li} style={{ flexDirection: 'row', gap: espaco.s }}>
          {linha.map((ini) => {
            const r = porChave.get(chaveDaSemana(ini));
            const ok = !!r && r.meta > 0 && r.concluidos >= r.meta;
            const parcial = !!r && r.concluidos > 0 && !ok;
            const ehAtual = ini === atual;
            const d = new Date(ini);
            return (
              <View key={ini} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
                <View
                  accessibilityLabel={`Semana de ${d.getDate()} ${MESES[d.getMonth()]}: ${ok ? 'concluída' : parcial ? 'parcial' : 'não concluída'}`}
                  style={{
                    width: '100%',
                    aspectRatio: 1,
                    borderRadius: raio.p,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: ok ? cores.primaria : parcial ? cores.primariaSuave : cores.superficie2,
                    borderWidth: ehAtual ? 2 : 0,
                    borderColor: cores.texto,
                  }}>
                  {ok ? <Icone nome="fire" tamanho={18} cor={cores.textoInverso} /> : null}
                </View>
                <Texto v="legenda" style={{ fontSize: 9, lineHeight: 11 }}>
                  {d.getDate()}/{d.getMonth() + 1}
                </Texto>
              </View>
            );
          })}
        </View>
      ))}
      <View style={{ flexDirection: 'row', gap: espaco.l, marginTop: 4 }}>
        <Legenda cor={cores.primaria} texto="Concluída" />
        <Legenda cor={cores.primariaSuave} texto="Parcial" />
        <Legenda cor={cores.superficie2} texto="Sem meta" />
      </View>
    </View>
  );
}

function Legenda({ cor, texto }: { cor: string; texto: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: cor }} />
      <Texto v="legenda">{texto}</Texto>
    </View>
  );
}
