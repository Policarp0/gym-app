import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Animated, View } from 'react-native';

import { useConsulta } from '@/data/contexto';
import { statusDaSemana } from '@/domain/progresso';
import { estaCompleta, serieEhEfetiva, seriesPlanejadasNaSessao, tonelagemDaSessao, totalDeSeries } from '@/domain/sessao';
import { fimDaSemana, inicioDaSemana } from '@/domain/semana';
import { Botao, Chama, Texto, usePulo, vibrar } from '@/ui/componentes';
import { FalaDoMascote, Mascote } from '@/ui/mascote';
import { Tela } from '@/ui/tela';
import { cores, espaco, fontes, raio } from '@/ui/tema';

function Numero({ valor, rotulo, cor = cores.texto }: { valor: string; rotulo: string; cor?: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: cores.superficie, borderRadius: raio.m, borderWidth: 2, borderColor: cores.borda, padding: espaco.m, alignItems: 'center' }}>
      <Texto v="rotulo" centro>
        {rotulo}
      </Texto>
      <Texto v="titulo" cor={cor} style={{ fontFamily: fontes.numero, fontSize: 30 }}>
        {valor}
      </Texto>
    </View>
  );
}

export default function Concluido() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { escala, pular } = usePulo();
  const { dados } = useConsulta(async (r) => {
    const sessao = await r.sessao(id);
    if (!sessao) return null;
    const agora = Date.now();
    const treinos = await r.treinos();
    const daSemana = await r.sessoesEntre(inicioDaSemana(sessao.inicio), fimDaSemana(sessao.inicio));
    const status = statusDaSemana(treinos, daSemana, sessao.inicio);
    const ofensiva = await r.ofensiva(agora);
    return { sessao, status, ofensiva };
  }, [id]);

  useEffect(() => {
    if (!dados) return;
    vibrar(estaCompleta(dados.sessao) ? 'sucesso' : 'media');
    const t = setTimeout(pular, 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dados?.sessao.id]);

  if (!dados) return <Tela>{null}</Tela>;
  const { sessao, status, ofensiva } = dados;
  const completa = estaCompleta(sessao);
  const minutos = Math.max(1, Math.round(((sessao.fim ?? Date.now()) - sessao.inicio) / 60000));
  const efetivas = sessao.exercicios.reduce((t, e) => t + e.series.filter(serieEhEfetiva).length, 0);
  const tonelagem = tonelagemDaSessao(sessao);
  const semanaFechada = completa && status.completa;
  const faltam = status.meta - status.concluidos;

  let titulo = 'Treino concluído!';
  let fala = faltam > 0 ? `Mais um! ${faltam === 1 ? 'Falta 1 treino' : `Faltam ${faltam} treinos`} para fechar a semana.` : 'Treino feito. Bora manter o ritmo!';
  if (semanaFechada) {
    titulo = 'Semana concluída!';
    fala = `Você fechou todos os treinos da semana. Ofensiva de ${ofensiva.atual} ${ofensiva.atual === 1 ? 'semana' : 'semanas'}!`;
  } else if (!completa) {
    titulo = 'Treino incompleto';
    fala = `Faltaram ${seriesPlanejadasNaSessao(sessao) - totalDeSeries(sessao)} séries. O volume foi registrado, mas este treino não conta para a semana. Na próxima a gente fecha!`;
  }

  return (
    <Tela bordas={['top', 'bottom']} rodape={<Botao grande titulo="Continuar" aoTocar={() => router.replace('/')} />}>
      <View style={{ alignItems: 'center', gap: espaco.l, paddingTop: espaco.xl }}>
        <Animated.View style={{ transform: [{ scale: escala }] }}>
          <Mascote personagem="shake" humor={completa ? 'feliz' : 'triste'} nivel={completa ? (status.meta ? status.concluidos / status.meta : 1) : undefined} tamanho={170} />
        </Animated.View>
        <Texto v="display" centro cor={completa ? cores.primariaTexto : cores.texto}>
          {titulo}
        </Texto>
      </View>

      {semanaFechada ? (
        <View style={{ alignItems: 'center', backgroundColor: cores.inverso, borderRadius: raio.g, padding: espaco.l, gap: 4 }}>
          <Chama valor={ofensiva.atual} tamanho="g" />
          <Texto v="rotulo" cor={cores.inversoTextoSecundario}>
            {ofensiva.atual === 1 ? 'semana de ofensiva' : 'semanas de ofensiva'}
          </Texto>
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: espaco.s }}>
        <Numero rotulo="Minutos" valor={String(minutos)} />
        <Numero rotulo="Séries" valor={String(totalDeSeries(sessao))} />
      </View>
      <View style={{ flexDirection: 'row', gap: espaco.s }}>
        <Numero rotulo="Efetivas" valor={String(efetivas)} cor={cores.primariaTexto} />
        <Numero rotulo="Toneladas" valor={(tonelagem / 1000).toFixed(1).replace('.', ',')} />
      </View>

      <FalaDoMascote personagem={semanaFechada ? 'tata' : 'shake'} humor={semanaFechada ? 'orgulhoso' : completa ? 'feliz' : 'neutro'} texto={fala} />
    </Tela>
  );
}
