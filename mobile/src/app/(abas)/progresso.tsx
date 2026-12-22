import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { AvatarMuscular, intensidadesDaSemana, META_DE_SERIES, PainelDoMusculo, progressoDoMusculo, type Sexo } from '@/avatar3d';

import { useConsulta } from '@/data/contexto';
import { EXERCICIOS_POR_ID, MUSCULOS_POR_ID, nomeDoExercicio } from '@/domain/catalogo';
import { chaveDaSemana, fimDaSemana, inicioDaSemana, somarSemanas } from '@/domain/semana';
import { volumePorMusculo } from '@/domain/volume';
import { BotaoIcone, BotaoTexto, Cartao, Icone, Texto, vibrar } from '@/ui/componentes';
import { ImagemDoExercicio } from '@/ui/exercicio';
import { FalaDoMascote } from '@/ui/mascote';
import { useModoDoTema } from '@/ui/modo';
import { Tela } from '@/ui/tela';
import { cores, espaco } from '@/ui/tema';

function rotuloDaSemana(inicio: number, atual: number) {
  if (inicio === atual) return 'Esta semana';
  if (inicio === somarSemanas(atual, -1)) return 'Semana passada';
  const d = new Date(inicio);
  const f = new Date(somarSemanas(inicio, 1) - 1);
  const fmt = (x: Date) => `${x.getDate()}/${x.getMonth() + 1}`;
  return `${fmt(d)} a ${fmt(f)}`;
}

function formatarSeries(v: number) {
  return Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',');
}

function formatarToneladas(kg: number) {
  if (kg === 0) return '0';
  return kg >= 1000 ? `${(kg / 1000).toFixed(1).replace('.', ',')}t` : `${Math.round(kg)}kg`;
}

export default function Progresso() {
  const atual = inicioDaSemana(Date.now());
  const [semana, setSemana] = useState(atual);
  const [musculo, setMusculo] = useState<string | null>(null);
  const { modo } = useModoDoTema();

  const { dados } = useConsulta(
    async (r) => {
      // 8 semanas até a semana escolhida: o painel do músculo mostra a evolução nesse período.
      const historico = await r.sessoesEntre(somarSemanas(semana, -7), fimDaSemana(semana));
      const sessoes = historico.filter((s) => s.inicio >= semana);
      const volume = volumePorMusculo(sessoes, EXERCICIOS_POR_ID);
      const [praticados, sexo] = await Promise.all([r.exerciciosPraticados(), r.config('sexo')]);
      return { historico, sessoes, volume, praticados, sexo: (sexo === 'feminino' ? 'feminino' : 'masculino') as Sexo };
    },
    [semana],
  );

  // Referência para "agora" dentro da semana escolhida (hoje, ou o fim de uma semana passada).
  const agoraDaSemana = Math.min(Date.now(), fimDaSemana(semana) - 1);
  const intensidades = useMemo(
    () => (dados ? intensidadesDaSemana(dados.sessoes, EXERCICIOS_POR_ID, agoraDaSemana) : {}),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dados, semana],
  );
  const progresso = useMemo(
    () => (dados && musculo ? progressoDoMusculo(musculo, dados.historico, EXERCICIOS_POR_ID, agoraDaSemana) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dados, musculo, semana],
  );

  let totalSeries = 0;
  let totalTonelagem = 0;
  for (const v of dados?.volume.values() ?? []) {
    totalSeries += v.seriesEfetivas;
    totalTonelagem += v.tonelagem;
  }

  return (
    <Tela>
      <Texto v="titulo">Progresso</Texto>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BotaoIcone icone="chevron-left" rotulo="Semana anterior" aoTocar={() => setSemana(somarSemanas(semana, -1))} />
        <View style={{ alignItems: 'center' }}>
          <Texto v="subtitulo">{rotuloDaSemana(semana, atual)}</Texto>
          <Texto v="legenda">
            {dados?.sessoes.length ?? 0} {dados?.sessoes.length === 1 ? 'sessão' : 'sessões'} · {formatarSeries(totalSeries)} séries efetivas · {formatarToneladas(totalTonelagem)}
          </Texto>
        </View>
        <BotaoIcone icone="chevron-right" rotulo="Próxima semana" aoTocar={() => semana < atual && setSemana(somarSemanas(semana, 1))} cor={semana < atual ? cores.texto : cores.borda} />
      </View>

      {dados ? (
        <View style={{ marginHorizontal: -espaco.l }}>
          <AvatarMuscular
            sexo={dados.sexo}
            modo={modo}
            corDeFundo={cores.fundo}
            intensidades={intensidades}
            selecionado={musculo}
            onSelecionar={(m) => {
              if (m) vibrar('leve');
              setMusculo(m);
            }}
            style={{ height: 470 }}
          />
        </View>
      ) : (
        <View style={{ height: 470 }} />
      )}
      <Texto v="legenda" centro>
        Arraste para girar e toque num músculo. Quanto mais amarelo, mais perto da meta de {META_DE_SERIES} séries efetivas na semana.
      </Texto>

      {musculo && progresso ? (
        <>
          <PainelDoMusculo
            nome={MUSCULOS_POR_ID.get(musculo)?.nome ?? musculo}
            progresso={progresso}
            agora={agoraDaSemana}
            modo={modo}
            onAbrirExercicio={(id) => router.push(`/exercicio/${id}`)}
          />
          <BotaoTexto
            titulo="Ver todos os detalhes do músculo"
            icone="arrow-right"
            cor={cores.primariaTexto}
            aoTocar={() => router.push({ pathname: '/musculo/[id]', params: { id: musculo, semana: chaveDaSemana(semana) } })}
          />
        </>
      ) : null}

      <Texto v="subtitulo">Evolução por exercício</Texto>
      {(dados?.praticados ?? []).length === 0 ? (
        <FalaDoMascote personagem="shake" humor="neutro" texto="Faça o primeiro treino e eu mostro sua evolução aqui." />
      ) : (
        (dados?.praticados ?? []).slice(0, 15).map((p) => (
          <Cartao key={p.exercicioId} aoTocar={() => router.push(`/exercicio/${p.exercicioId}`)} style={{ padding: espaco.s }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
              <ImagemDoExercicio id={p.exercicioId} tamanho={52} />
              <View style={{ flex: 1 }}>
                <Texto v="forte" linhas={1}>
                  {nomeDoExercicio(p.exercicioId)}
                </Texto>
                <Texto v="legenda">
                  {p.sessoes} {p.sessoes === 1 ? 'sessão' : 'sessões'} · última em {new Date(p.ultimaVez).toLocaleDateString('pt-BR')}
                </Texto>
              </View>
              <Icone nome="chart-line" cor={cores.primariaTexto} />
            </View>
          </Cartao>
        ))
      )}
    </Tela>
  );
}
