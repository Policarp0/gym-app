import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { useConsulta } from '@/data/contexto';
import { EXERCICIOS_POR_ID, MUSCULOS_POR_ID, nomeDoExercicio } from '@/domain/catalogo';
import { dataDaChave, fimDaSemana, inicioDaSemana, somarSemanas } from '@/domain/semana';
import { serieEhEfetiva } from '@/domain/sessao';
import { PESO_POR_PAPEL, volumePorMusculo } from '@/domain/volume';
import { BarraDeProgresso, Cartao, Icone, Pilula, Texto } from '@/ui/componentes';
import { ImagemDoExercicio } from '@/ui/exercicio';
import { GraficoDeBarras } from '@/ui/graficos';
import { META_SEMANAL_DE_SERIES } from '@/ui/mapaMuscular';
import { FalaDoMascote } from '@/ui/mascote';
import { Cabecalho, Tela } from '@/ui/tela';
import { cores, espaco, fontes } from '@/ui/tema';

const SEMANAS = 8;

export default function DetalheDoMusculo() {
  const { id, semana } = useLocalSearchParams<{ id: string; semana?: string }>();
  const musculo = MUSCULOS_POR_ID.get(id);
  const base = semana ? dataDaChave(semana) : inicioDaSemana(Date.now());

  const { dados } = useConsulta(
    async (r) => {
      const inicio = somarSemanas(base, -(SEMANAS - 1));
      const sessoes = await r.sessoesEntre(inicio, fimDaSemana(base));
      const porSemana = Array.from({ length: SEMANAS }, (_, i) => {
        const ini = somarSemanas(inicio, i);
        const daSemana = sessoes.filter((s) => s.inicio >= ini && s.inicio < fimDaSemana(ini));
        const v = volumePorMusculo(daSemana, EXERCICIOS_POR_ID).get(id);
        return { inicio: ini, series: v?.seriesEfetivas ?? 0, tonelagem: v?.tonelagem ?? 0 };
      });
      // Exercícios que trabalharam o músculo na semana escolhida.
      const daSemana = sessoes.filter((s) => s.inicio >= base && s.inicio < fimDaSemana(base));
      const porExercicio = new Map<string, { series: number; efetivas: number; papel: 'primario' | 'secundario' }>();
      for (const s of daSemana)
        for (const e of s.exercicios) {
          const env = EXERCICIOS_POR_ID.get(e.exercicioId)?.envolvimentos.find((x) => x.musculoId === id);
          if (!env || e.series.length === 0) continue;
          const atual = porExercicio.get(e.exercicioId) ?? { series: 0, efetivas: 0, papel: env.papel };
          atual.series += e.series.length;
          atual.efetivas += e.series.filter(serieEhEfetiva).length * PESO_POR_PAPEL[env.papel];
          porExercicio.set(e.exercicioId, atual);
        }
      return { porSemana, porExercicio: [...porExercicio.entries()].sort((a, b) => b[1].efetivas - a[1].efetivas) };
    },
    [id, base],
  );

  if (!musculo) return null;
  const desta = dados?.porSemana[SEMANAS - 1];
  const series = desta?.series ?? 0;
  const anterior = dados?.porSemana[SEMANAS - 2]?.series ?? 0;
  const diferenca = series - anterior;

  let fala = `Meta de referência: ${META_SEMANAL_DE_SERIES} séries efetivas por semana para ${musculo.nome.toLowerCase()}.`;
  if (series >= META_SEMANAL_DE_SERIES) fala = `${musculo.nome} bem treinado nesta semana! Meta de referência batida.`;
  else if (series > 0) fala = `Faltam ${(META_SEMANAL_DE_SERIES - series).toFixed(1).replace('.0', '').replace('.', ',')} séries efetivas para a meta de referência.`;

  return (
    <>
      <Cabecalho titulo={musculo.nome} />
      <Tela bordas={['bottom']}>
        <View style={{ flexDirection: 'row', gap: espaco.m }}>
          <Cartao style={{ flex: 1 }}>
            <Texto v="rotulo">Séries efetivas</Texto>
            <Texto v="display" cor={cores.primariaTexto} style={{ fontFamily: fontes.numero }}>
              {Number.isInteger(series) ? series : series.toFixed(1).replace('.', ',')}
            </Texto>
            <BarraDeProgresso valor={series / META_SEMANAL_DE_SERIES} cor={cores.primaria} />
          </Cartao>
          <Cartao style={{ flex: 1 }}>
            <Texto v="rotulo">Tonelagem</Texto>
            <Texto v="display" style={{ fontFamily: fontes.numero }}>
              {((desta?.tonelagem ?? 0) / 1000).toFixed(1).replace('.', ',')}t
            </Texto>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icone nome={diferenca >= 0 ? 'arrow-up-bold' : 'arrow-down-bold'} tamanho={16} cor={diferenca >= 0 ? cores.sucesso : cores.perigo} />
              <Texto v="legenda">{Math.abs(diferenca).toFixed(1).replace('.0', '').replace('.', ',')} séries vs. semana anterior</Texto>
            </View>
          </Cartao>
        </View>

        <FalaDoMascote personagem="shake" humor={series >= META_SEMANAL_DE_SERIES ? 'orgulhoso' : 'neutro'} texto={fala} tamanho={64} />

        <Cartao>
          <Texto v="rotulo">Últimas {SEMANAS} semanas (séries efetivas)</Texto>
          <View style={{ height: espaco.m }} />
          <GraficoDeBarras
            meta={META_SEMANAL_DE_SERIES}
            dados={(dados?.porSemana ?? []).map((s, i) => ({ rotulo: `${new Date(s.inicio).getDate()}/${new Date(s.inicio).getMonth() + 1}`, valor: Math.round(s.series * 10) / 10, destaque: i === SEMANAS - 1 }))}
          />
        </Cartao>

        <Texto v="subtitulo">
          Exercícios ({dados?.porExercicio.length ?? 0})
        </Texto>
        {(dados?.porExercicio ?? []).length === 0 ? (
          <Texto v="legenda">Nenhum exercício trabalhou este músculo nesta semana.</Texto>
        ) : (
          (dados?.porExercicio ?? []).map(([exId, v]) => (
            <Cartao key={exId} aoTocar={() => router.push(`/exercicio/${exId}`)} style={{ padding: espaco.s }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
                <ImagemDoExercicio id={exId} tamanho={64} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Texto v="forte" linhas={1}>
                    {nomeDoExercicio(exId)}
                  </Texto>
                  <Texto v="legenda">
                    {v.series} séries · {String(v.efetivas).replace('.', ',')} efetivas
                  </Texto>
                </View>
                <Pilula texto={v.papel === 'primario' ? 'Primário' : 'Secundário'} cor={v.papel === 'primario' ? cores.primaria : cores.superficie2} corTexto={v.papel === 'primario' ? cores.textoInverso : cores.textoSecundario} />
              </View>
            </Cartao>
          ))
        )}
      </Tela>
    </>
  );
}
