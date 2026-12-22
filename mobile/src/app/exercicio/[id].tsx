import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useConsulta } from '@/data/contexto';
import { EXERCICIOS_POR_ID, MUSCULOS_POR_ID } from '@/domain/catalogo';
import { evolucaoDoExercicio } from '@/domain/volume';
import { Cartao, Icone, Pilula, Texto } from '@/ui/componentes';
import { ImagemDoExercicio } from '@/ui/exercicio';
import { GraficoDeLinha } from '@/ui/graficos';
import { FalaDoMascote } from '@/ui/mascote';
import { Cabecalho, Tela } from '@/ui/tela';
import { cores, espaco, fontes } from '@/ui/tema';

function kg(v: number) {
  return `${Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')} kg`;
}

export default function DetalheDoExercicio() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exercicio = EXERCICIOS_POR_ID.get(id);
  const [largura, setLargura] = useState(300);
  const { dados: pontos } = useConsulta(async (r) => evolucaoDoExercicio(await r.sessoesComExercicio(id), id), [id]);

  if (!exercicio) return null;
  const lista = pontos ?? [];
  const ultimo = lista[lista.length - 1];
  const primeiro = lista[0];
  const recorde = lista.reduce((m, p) => Math.max(m, p.melhorCarga), 0);
  const subiu = ultimo && lista.length > 1 ? ultimo.rmEstimado - lista[lista.length - 2].rmEstimado : 0;

  let fala = 'Ainda sem registros. Coloque este exercício num treino e comece!';
  if (lista.length === 1) fala = 'Primeiro registro feito. Na próxima sessão eu te mostro se você evoluiu.';
  else if (lista.length > 1) fala = subiu > 0 ? `Subiu! Sua força estimada aumentou ${kg(Math.round(subiu * 10) / 10)} desde a última vez.` : subiu < 0 ? 'Caiu um pouco desde a última vez. Normal: descanso e constância resolvem.' : 'Manteve a força desde a última vez.';

  return (
    <>
      <Cabecalho titulo={exercicio.nome} />
      <Tela bordas={['bottom']}>
        <View style={{ alignItems: 'center' }}>
          <ImagemDoExercicio id={id} tamanho={200} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          <Pilula texto={exercicio.equipamento} icone="tools" />
          {exercicio.envolvimentos.map((e) => (
            <Pilula
              key={e.musculoId}
              texto={MUSCULOS_POR_ID.get(e.musculoId)?.nome ?? e.musculoId}
              cor={e.papel === 'primario' ? cores.primaria : cores.superficie2}
              corTexto={e.papel === 'primario' ? cores.textoInverso : cores.textoSecundario}
            />
          ))}
        </View>
        {exercicio.instrucoes?.length ? (
          <Cartao>
            <Texto v="rotulo">Como fazer</Texto>
            {exercicio.instrucoes.map((p, i) => (
              <Texto key={i} style={{ marginTop: 6 }}>
                {i + 1}. {p}
              </Texto>
            ))}
          </Cartao>
        ) : null}

        <FalaDoMascote personagem="shake" humor={subiu > 0 ? 'orgulhoso' : 'neutro'} texto={fala} tamanho={64} />

        {lista.length > 0 ? (
          <>
            <View style={{ flexDirection: 'row', gap: espaco.m }}>
              <Cartao style={{ flex: 1 }}>
                <Texto v="rotulo">Recorde</Texto>
                <Texto v="titulo" cor={cores.primariaTexto} style={{ fontFamily: fontes.numero }}>
                  {kg(recorde)}
                </Texto>
              </Cartao>
              <Cartao style={{ flex: 1 }}>
                <Texto v="rotulo">Desde o início</Texto>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Icone nome={ultimo.melhorCarga >= primeiro.melhorCarga ? 'trending-up' : 'trending-down'} cor={ultimo.melhorCarga >= primeiro.melhorCarga ? cores.sucesso : cores.perigo} />
                  <Texto v="titulo" style={{ fontFamily: fontes.numero }}>
                    {ultimo.melhorCarga - primeiro.melhorCarga >= 0 ? '+' : ''}
                    {kg(Math.round((ultimo.melhorCarga - primeiro.melhorCarga) * 10) / 10)}
                  </Texto>
                </View>
              </Cartao>
            </View>
            <Cartao>
              <Texto v="rotulo">Melhor carga por sessão</Texto>
              <View onLayout={(e) => setLargura(e.nativeEvent.layout.width)} style={{ marginTop: espaco.s }}>
                <GraficoDeLinha
                  largura={largura}
                  sufixo=" kg"
                  pontos={lista.slice(-12).map((p) => ({ x: new Date(p.data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }), y: p.melhorCarga }))}
                />
              </View>
            </Cartao>
            <Texto v="subtitulo">Histórico</Texto>
            {[...lista].reverse().slice(0, 10).map((p) => (
              <View key={p.sessaoId} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: cores.borda }}>
                <Texto v="legenda">{new Date(p.data).toLocaleDateString('pt-BR')}</Texto>
                <Texto v="forte">
                  {kg(p.melhorCarga)} × {p.repeticoes}
                </Texto>
                <Texto v="legenda">1RM ≈ {kg(p.rmEstimado)}</Texto>
              </View>
            ))}
          </>
        ) : null}
      </Tela>
    </>
  );
}
