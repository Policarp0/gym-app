import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useConsulta } from '@/data/contexto';
import { EXERCICIOS_POR_ID, nomeDoExercicio } from '@/domain/catalogo';
import { chaveDaSemana, fimDaSemana, inicioDaSemana, somarSemanas } from '@/domain/semana';
import { volumePorMusculo } from '@/domain/volume';
import { BotaoIcone, Cartao, Icone, Texto, vibrar } from '@/ui/componentes';
import { ImagemDoExercicio } from '@/ui/exercicio';
import { MapaMuscular } from '@/ui/mapaMuscular';
import { Tela } from '@/ui/tela';
import { cores, espaco, fontes, raio } from '@/ui/tema';

type Visao = 'series' | 'tonelagem';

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

function Alternador({ visao, aoMudar }: { visao: Visao; aoMudar: (v: Visao) => void }) {
  const opcoes: { id: Visao; nome: string }[] = [
    { id: 'series', nome: 'Séries efetivas' },
    { id: 'tonelagem', nome: 'Tonelagem' },
  ];
  return (
    <View style={{ flexDirection: 'row', backgroundColor: cores.superficie, borderRadius: raio.m, padding: 4, borderWidth: 2, borderColor: cores.borda }}>
      {opcoes.map((o) => {
        const ativo = o.id === visao;
        return (
          <Pressable
            key={o.id}
            onPress={() => (vibrar('leve'), aoMudar(o.id))}
            style={{ flex: 1, paddingVertical: 10, borderRadius: raio.p, alignItems: 'center', backgroundColor: ativo ? cores.primaria : 'transparent' }}>
            <Texto v="forte" cor={ativo ? cores.textoInverso : cores.textoSecundario} style={{ fontFamily: fontes.corpoPesado, fontSize: 13 }}>
              {o.nome}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function Progresso() {
  const atual = inicioDaSemana(Date.now());
  const [semana, setSemana] = useState(atual);
  const [visao, setVisao] = useState<Visao>('series');

  const { dados } = useConsulta(
    async (r) => {
      const sessoes = await r.sessoesEntre(semana, fimDaSemana(semana));
      const volume = volumePorMusculo(sessoes, EXERCICIOS_POR_ID);
      const praticados = await r.exerciciosPraticados();
      return { sessoes, volume, praticados };
    },
    [semana],
  );

  const valores: Record<string, number> = {};
  let total = 0;
  for (const [id, v] of dados?.volume ?? []) {
    valores[id] = visao === 'series' ? v.seriesEfetivas : v.tonelagem;
    total += visao === 'series' ? v.seriesEfetivas : v.tonelagem;
  }
  const valoresParaCalor: Record<string, number> = {};
  for (const [id, v] of dados?.volume ?? []) valoresParaCalor[id] = v.seriesEfetivas;

  return (
    <Tela>
      <Texto v="titulo">Progresso</Texto>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BotaoIcone icone="chevron-left" rotulo="Semana anterior" aoTocar={() => setSemana(somarSemanas(semana, -1))} />
        <View style={{ alignItems: 'center' }}>
          <Texto v="subtitulo">{rotuloDaSemana(semana, atual)}</Texto>
          <Texto v="legenda">
            {dados?.sessoes.length ?? 0} {dados?.sessoes.length === 1 ? 'sessão' : 'sessões'} · {visao === 'series' ? `${formatarSeries(total)} séries efetivas` : formatarToneladas(total)}
          </Texto>
        </View>
        <BotaoIcone icone="chevron-right" rotulo="Próxima semana" aoTocar={() => semana < atual && setSemana(somarSemanas(semana, 1))} cor={semana < atual ? cores.texto : cores.borda} />
      </View>

      <Alternador visao={visao} aoMudar={setVisao} />

      <MapaMuscular
        valores={valores}
        seriesEfetivas={valoresParaCalor}
        formato={(v) => (visao === 'series' ? formatarSeries(v) : formatarToneladas(v))}
        aoSelecionar={(id) => router.push({ pathname: '/musculo/[id]', params: { id, semana: chaveDaSemana(semana) } })}
      />
      <Texto v="legenda">
        Toque num músculo para ver a evolução. Série efetiva = RIR de 0 a 3; músculo secundário conta meia série.
      </Texto>

      <Texto v="subtitulo">Evolução por exercício</Texto>
      {(dados?.praticados ?? []).length === 0 ? (
        <Cartao>
          <Texto v="legenda" centro>
            Registre seus treinos e a evolução de cada exercício aparece aqui.
          </Texto>
        </Cartao>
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
