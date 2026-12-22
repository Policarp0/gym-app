import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import type { Modo } from './cores';
import type { ExercicioDoMusculo, ProgressoDoMusculo, SemanaDoMusculo } from './progressoDoMusculo';

export interface PainelDoMusculoProps {
  nome: string;
  progresso: ProgressoDoMusculo;
  agora: number;
  modo?: Modo;
  onAbrirExercicio?: (exercicioId: string) => void;
  style?: StyleProp<ViewStyle>;
}

const TEMA = {
  escuro: { cartao: '#161618', bloco: '#222225', borda: '#2E2E33', texto: '#FFFFFF', suave: '#A1A1AA', destaque: '#FFD400', barra: '#6B6B74' },
  claro: { cartao: '#FFFFFF', bloco: '#F4F4F5', borda: '#DADADF', texto: '#0B0B0C', suave: '#5F5F68', destaque: '#FFD400', barra: '#A1A1AA' },
};
type Tema = (typeof TEMA)['escuro'];

const ALTURA_DO_GRAFICO = 96;

export function PainelDoMusculo({ nome, progresso: p, agora, modo = 'escuro', onAbrirExercicio, style }: PainelDoMusculoProps) {
  const t = TEMA[modo];
  const { semanaAtual, semanaAnterior } = p;
  const diferenca = semanaAtual.seriesEfetivas - semanaAnterior.seriesEfetivas;
  const semHistorico = p.ultimoTreino === null;

  return (
    <View style={[estilos.cartao, { backgroundColor: t.cartao, borderColor: t.borda }, style]}>
      <View style={estilos.linha}>
        <Text style={[estilos.titulo, { color: t.texto }]} accessibilityRole="header">
          {nome}
        </Text>
        <Text style={[estilos.legenda, { color: t.suave }]}>{semHistorico ? 'Ainda sem treino' : `Último treino: ${haQuanto(p.ultimoTreino!, agora)}`}</Text>
      </View>

      {semHistorico ? (
        <Text style={[estilos.corpo, { color: t.suave }]}>Registre um exercício que trabalhe este músculo e a evolução aparece aqui.</Text>
      ) : (
        <>
          <View>
            <View style={estilos.linha}>
              <Text style={[estilos.subtitulo, { color: t.texto }]}>Séries efetivas na semana</Text>
              <Text style={[estilos.subtitulo, { color: t.texto }]}>
                {numero(semanaAtual.seriesEfetivas)} de {numero(p.meta)}
              </Text>
            </View>
            <View style={[estilos.trilho, { backgroundColor: t.borda }]}>
              <View
                style={{
                  width: `${Math.min(100, (semanaAtual.seriesEfetivas / p.meta) * 100)}%`,
                  height: '100%',
                  borderRadius: 7,
                  backgroundColor: t.destaque,
                }}
              />
            </View>
            <Text style={[estilos.legenda, { color: t.suave }]}>{comparacao(diferenca)}</Text>
          </View>

          <View style={estilos.blocos}>
            <Bloco t={t} valor={pesoCurto(semanaAtual.tonelagem)} rotulo="Carga total" />
            <Bloco t={t} valor={String(p.exerciciosNaSemana)} rotulo={p.exerciciosNaSemana === 1 ? 'Exercício' : 'Exercícios'} />
            <Bloco t={t} valor={String(p.seriesNaSemana)} rotulo={p.seriesNaSemana === 1 ? 'Série feita' : 'Séries feitas'} />
          </View>

          <Grafico t={t} semanas={p.semanas} />

          {p.exercicios.length > 0 && (
            <View style={{ gap: 8 }}>
              <Text style={[estilos.subtitulo, { color: t.texto }]}>Exercícios das últimas {p.semanas.length} semanas</Text>
              {p.exercicios.map((e) => (
                <LinhaDoExercicio key={e.exercicioId} t={t} e={e} onPress={onAbrirExercicio} />
              ))}
            </View>
          )}
        </>
      )}
    </View>
  );
}

function Bloco({ t, valor, rotulo }: { t: Tema; valor: string; rotulo: string }) {
  return (
    <View style={[estilos.bloco, { backgroundColor: t.bloco }]} accessible accessibilityLabel={`${rotulo}: ${valor}`}>
      <Text style={[estilos.valor, { color: t.texto }]} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
      <Text style={[estilos.legenda, { color: t.suave }]}>{rotulo}</Text>
    </View>
  );
}

/** Uma coluna por semana; tocar numa coluna mostra os valores dela. */
function Grafico({ t, semanas }: { t: Tema; semanas: SemanaDoMusculo[] }) {
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const ultima = semanas.length - 1;
  const achada = semanas.findIndex((s) => s.chave === escolhida);
  const foco = achada >= 0 ? achada : ultima;
  const maximo = Math.max(1, ...semanas.map((s) => s.seriesEfetivas));
  const s = semanas[foco];
  return (
    <View style={{ gap: 6 }}>
      <Text style={[estilos.subtitulo, { color: t.texto }]}>Evolução do volume</Text>
      <Text style={[estilos.legenda, { color: t.suave }]}>
        {foco === ultima ? 'Esta semana' : `Semana de ${dia(s.inicio)}`}: {numero(s.seriesEfetivas)} {s.seriesEfetivas === 1 ? 'série efetiva' : 'séries efetivas'},{' '}
        {peso(s.tonelagem)}
      </Text>
      <View style={[estilos.grafico, { borderColor: t.borda }]}>
        {semanas.map((x, i) => (
          <Pressable
            key={x.chave}
            onPress={() => setEscolhida(x.chave)}
            style={estilos.coluna}
            accessibilityRole="button"
            accessibilityState={{ selected: i === foco }}
            accessibilityLabel={`Semana de ${dia(x.inicio)}: ${numero(x.seriesEfetivas)} séries efetivas, ${peso(x.tonelagem)}`}>
            {i === foco && <Text style={[estilos.legenda, { color: t.texto }]}>{numero(x.seriesEfetivas)}</Text>}
            <View
              style={[
                estilos.barra,
                {
                  height: x.seriesEfetivas > 0 ? Math.max(4, (x.seriesEfetivas / maximo) * ALTURA_DO_GRAFICO) : 0,
                  backgroundColor: i === foco ? t.destaque : t.barra,
                },
              ]}
            />
          </Pressable>
        ))}
      </View>
      <View style={estilos.linha}>
        <Text style={[estilos.legenda, { color: t.suave }]}>{dia(semanas[0].inicio)}</Text>
        <Text style={[estilos.legenda, { color: t.suave }]}>Esta semana</Text>
      </View>
    </View>
  );
}

function LinhaDoExercicio({ t, e, onPress }: { t: Tema; e: ExercicioDoMusculo; onPress?: (id: string) => void }) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={() => onPress?.(e.exercicioId)}
      style={({ pressed }) => [estilos.exercicio, { backgroundColor: t.bloco }, pressed && { opacity: 0.7 }]}>
      <View style={{ flex: 1 }}>
        <Text style={[estilos.subtitulo, { color: t.texto }]}>{e.nome}</Text>
        <Text style={[estilos.legenda, { color: t.suave }]}>
          {e.series} {e.series === 1 ? 'série' : 'séries'}
          {e.papel === 'secundario' ? ', como músculo secundário' : ''}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[estilos.subtitulo, { color: t.texto }]}>
          {e.melhorCarga > 0 ? `${numero(e.melhorCarga)} kg × ${e.repeticoesDaMelhor}` : `${e.repeticoesDaMelhor} repetições`}
        </Text>
        <Text style={[estilos.legenda, { color: t.suave }]}>{e.variacao === null ? 'Melhor série' : `Força ${porcentagem(e.variacao)}`}</Text>
      </View>
    </Pressable>
  );
}

// Formatação própria: o Intl do Hermes varia entre aparelhos.
function numero(n: number): string {
  const [inteiro, decimal] = String(Math.round(n * 10) / 10).split('.');
  return inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (decimal ? `,${decimal}` : '');
}
function peso(kg: number): string {
  return kg >= 10000 ? `${numero(kg / 1000)} t` : `${numero(Math.round(kg))} kg`;
}
function pesoCurto(kg: number): string {
  return kg >= 1000 ? `${numero(kg / 1000)} t` : peso(kg);
}
function porcentagem(v: number): string {
  const n = Math.round(v * 100);
  return n > 0 ? `+${n}%` : n < 0 ? `−${-n}%` : 'estável';
}
function dia(data: number): string {
  const d = new Date(data);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function haQuanto(data: number, agora: number): string {
  const inicio = (x: number) => new Date(x).setHours(0, 0, 0, 0);
  const dias = Math.round((inicio(agora) - inicio(data)) / 86400000);
  return dias <= 0 ? 'hoje' : dias === 1 ? 'ontem' : `há ${dias} dias`;
}
function comparacao(d: number): string {
  if (d === 0) return 'Igual à semana passada';
  const n = numero(Math.abs(d));
  return `${n} ${Math.abs(d) === 1 ? 'série' : 'séries'} a ${d > 0 ? 'mais' : 'menos'} que na semana passada`;
}

const estilos = StyleSheet.create({
  cartao: { borderWidth: 2, borderRadius: 20, padding: 16, gap: 18 },
  linha: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 },
  titulo: { fontFamily: 'BarlowCondensed_800ExtraBold', fontSize: 28, flexShrink: 1 },
  subtitulo: { fontFamily: 'Inter_800ExtraBold', fontSize: 15, flexShrink: 1 },
  corpo: { fontFamily: 'Inter_500Medium', fontSize: 15, lineHeight: 21 },
  legenda: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  trilho: { height: 14, borderRadius: 7, overflow: 'hidden', marginTop: 8, marginBottom: 6 },
  blocos: { flexDirection: 'row', gap: 8 },
  bloco: { flex: 1, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 10, alignItems: 'center' },
  valor: { fontFamily: 'BarlowCondensed_700Bold', fontSize: 20 },
  grafico: { flexDirection: 'row', height: ALTURA_DO_GRAFICO + 22, borderBottomWidth: 1 },
  coluna: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  barra: { width: '60%', maxWidth: 24, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  exercicio: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, padding: 12, minHeight: 56 },
});
