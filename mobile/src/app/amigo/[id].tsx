import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';

import { MUSCULOS_POR_ID } from '@/domain/catalogo';
import { detalhesDoAmigo, removerAmigo } from '@/social/amigos';
import { CalendarioDeSemanas } from '@/ui/calendario';
import { BotaoTexto, Cartao, Chama, Icone, Pilula, Texto } from '@/ui/componentes';
import { Cabecalho, Tela } from '@/ui/tela';
import { cores, espaco, fontes } from '@/ui/tema';

import { Avatar } from '../(abas)/amigos';

type Detalhes = Awaited<ReturnType<typeof detalhesDoAmigo>>;

function quandoFoi(iso: string) {
  const dias = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (dias <= 0) return 'hoje';
  if (dias === 1) return 'ontem';
  return `há ${dias} dias`;
}

export default function Amigo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [d, setD] = useState<Detalhes | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    detalhesDoAmigo(id)
      .then(setD)
      .catch((e) => setErro(e instanceof Error ? e.message : 'Sem conexão.'));
  }, [id]);

  const perfil = d?.perfil;

  return (
    <>
      <Cabecalho titulo={perfil?.nome ?? 'Amigo'} />
      <Tela bordas={['bottom']}>
        {erro ? <Texto cor={cores.perigo}>{erro}</Texto> : null}
        {!d ? (
          !erro ? <ActivityIndicator color={cores.primaria} /> : null
        ) : !perfil ? (
          <Texto>Não foi possível ver este perfil.</Texto>
        ) : (
          <>
            <View style={{ alignItems: 'center', gap: espaco.s }}>
              <Avatar nome={perfil.nome} tamanho={88} />
              <Texto v="titulo">{perfil.nome}</Texto>
              <View style={{ flexDirection: 'row', gap: espaco.l }}>
                <View style={{ alignItems: 'center' }}>
                  <Chama valor={perfil.ofensiva} apagada={perfil.ofensiva === 0} tamanho="g" />
                  <Texto v="rotulo">Ofensiva</Texto>
                </View>
                <View style={{ alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                    <Icone nome="trophy" cor={cores.primariaTexto} tamanho={30} />
                    <Texto v="titulo" style={{ fontFamily: fontes.numero, fontSize: 34 }}>
                      {perfil.recorde}
                    </Texto>
                  </View>
                  <Texto v="rotulo">Recorde</Texto>
                </View>
              </View>
              <Pilula texto={`${perfil.semana_concluidos} de ${perfil.semana_meta} treinos nesta semana`} cor={cores.primaria} corTexto={cores.textoInverso} />
            </View>

            <Cartao>
              <Texto v="rotulo">Semanas</Texto>
              <View style={{ height: espaco.m }} />
              <CalendarioDeSemanas resultados={d.semanas} />
            </Cartao>

            <Texto v="subtitulo">Últimos treinos</Texto>
            {d.atividades.length === 0 ? (
              <Texto v="legenda">Nenhum treino publicado ainda.</Texto>
            ) : (
              d.atividades.map((a) => (
                <Cartao key={a.id}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
                    <Icone nome={a.completa ? 'check-decagram' : 'progress-check'} cor={a.completa ? cores.primariaTexto : cores.textoSecundario} tamanho={32} />
                    <View style={{ flex: 1, gap: 4 }}>
                      <Texto v="forte">{a.treino_nome}</Texto>
                      <Texto v="legenda">
                        {quandoFoi(a.inicio)} · {a.series} séries · {(Number(a.tonelagem) / 1000).toFixed(1).replace('.', ',')}t
                      </Texto>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                        {a.musculos.map((m) => (
                          <Pilula key={m} texto={MUSCULOS_POR_ID.get(m)?.nome ?? m} />
                        ))}
                      </View>
                    </View>
                  </View>
                </Cartao>
              ))
            )}

            <View style={{ alignItems: 'center' }}>
              <BotaoTexto
                titulo="Remover amigo"
                cor={cores.perigo}
                aoTocar={() =>
                  Alert.alert('Remover amigo?', `Vocês deixam de ver o progresso um do outro.`, [
                    { text: 'Cancelar', style: 'cancel' },
                    {
                      text: 'Remover',
                      style: 'destructive',
                      onPress: async () => {
                        await removerAmigo(perfil.id);
                        router.back();
                      },
                    },
                  ])
                }
              />
            </View>
          </>
        )}
      </Tela>
    </>
  );
}
