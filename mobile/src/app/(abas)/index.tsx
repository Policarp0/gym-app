import { router } from 'expo-router';
import { Alert, Pressable, View } from 'react-native';

import { useConsulta, useRepo } from '@/data/contexto';
import { semanaEmRisco, statusDaSemana, type SituacaoDoTreino } from '@/domain/progresso';
import { iniciarSessao, totalDeSeries } from '@/domain/sessao';
import { diasRestantes, fimDaSemana, indiceDoDia, inicioDaSemana } from '@/domain/semana';
import { BarraDeProgresso, Botao, Cartao, Chama, Icone, Pilula, Texto, vibrar } from '@/ui/componentes';
import { FalaDoMascote, type Humor } from '@/ui/mascote';
import { Tela } from '@/ui/tela';
import { cores, coresDoTreino, espaco, fontes, raio } from '@/ui/tema';

const DIAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

const rotuloSituacao = (): Record<SituacaoDoTreino, { texto: string; cor: string; corTexto: string }> => ({
  concluido: { texto: 'Concluído', cor: cores.sucesso, corTexto: cores.textoInverso },
  em_andamento: { texto: 'Em andamento', cor: cores.primaria, corTexto: cores.textoInverso },
  incompleto: { texto: 'Incompleto', cor: cores.superficie2, corTexto: cores.chama },
  pendente: { texto: 'Pendente', cor: cores.superficie2, corTexto: cores.textoSecundario },
});

export default function Inicio() {
  const { repo, mudou } = useRepo();
  const { dados } = useConsulta(async (r) => {
    const agora = Date.now();
    const [nome, treinos, sessoes, ofensiva, emAndamento] = await Promise.all([
      r.config('nome'),
      r.treinos(),
      r.sessoesEntre(inicioDaSemana(agora), fimDaSemana(agora)),
      r.ofensiva(agora),
      r.sessaoEmAndamento(),
    ]);
    const status = statusDaSemana(treinos, sessoes, agora);
    const diasTreinados = new Set(sessoes.filter((s) => totalDeSeries(s) > 0).map((s) => indiceDoDia(s.inicio)));
    return { nome, status, ofensiva, emAndamento, diasTreinados, agora };
  });

  if (!dados) return <Tela>{null}</Tela>;
  const { nome, status, ofensiva, emAndamento, diasTreinados, agora } = dados;
  const pendentes = status.meta - status.concluidos;
  const risco = semanaEmRisco(status, agora);
  const hoje = indiceDoDia(agora);

  let humor: Humor = 'neutro';
  let fala = `Faltam ${pendentes} ${pendentes === 1 ? 'treino' : 'treinos'} para fechar a semana. Bora!`;
  if (status.meta === 0) fala = 'Monte seu primeiro treino e eu cuido do resto.';
  else if (status.completa) {
    humor = 'orgulhoso';
    fala = `Semana garantida! Sua ofensiva está em ${ofensiva.atual} ${ofensiva.atual === 1 ? 'semana' : 'semanas'}. 🔥`;
  } else if (risco) {
    humor = 'cobrando';
    fala = diasRestantes(agora) === 0 ? `Último dia! Faltam ${pendentes}. Não deixa a ofensiva apagar!` : `Atenção: restam ${diasRestantes(agora)} dias e faltam ${pendentes} treinos. Hoje é dia!`;
  } else if (status.concluidos > 0) {
    humor = 'feliz';
    fala = `Mandou bem! ${status.concluidos} de ${status.meta} feitos. Faltam ${pendentes}.`;
  }

  const iniciar = async (treinoId: string) => {
    vibrar('media');
    if (emAndamento) {
      if (emAndamento.treinoId === treinoId) return router.push(`/sessao/${emAndamento.id}`);
      Alert.alert('Treino em andamento', `Você ainda está no ${emAndamento.treinoNome}. Finalize-o antes de começar outro.`, [
        { text: 'Ir para o treino', onPress: () => router.push(`/sessao/${emAndamento.id}`) },
        { text: 'Cancelar', style: 'cancel' },
      ]);
      return;
    }
    const treino = status.treinos.find((t) => t.treino.id === treinoId)?.treino;
    if (!treino) return;
    if (treino.itens.length === 0) {
      router.push(`/treino/${treino.id}`);
      return;
    }
    const sessao = iniciarSessao(treino);
    await repo.salvarSessao(sessao);
    mudou();
    router.push(`/sessao/${sessao.id}`);
  };

  return (
    <Tela>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Texto v="rotulo">Olá, {nome}</Texto>
          <Texto v="titulo">Sua semana</Texto>
        </View>
        <Pressable onPress={() => router.push('/perfil')} accessibilityLabel={`Ofensiva de ${ofensiva.atual} semanas`}>
          <View style={{ backgroundColor: cores.superficie, borderRadius: raio.total, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 2, borderColor: cores.borda }}>
            <Chama valor={ofensiva.atual} apagada={ofensiva.atual === 0} />
          </View>
        </Pressable>
      </View>

      <FalaDoMascote humor={humor} texto={fala} />

      {/* Cartão branco da semana: equilíbrio entre preto, branco e amarelo */}
      <View style={{ backgroundColor: cores.inverso, borderRadius: raio.g, padding: espaco.l, gap: espaco.m, borderBottomWidth: 5, borderBottomColor: cores.inversoSombra }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <View>
            <Texto v="rotulo" cor={cores.inversoTextoSecundario}>Treinos da semana</Texto>
            <Texto v="display" cor={cores.inversoTexto}>
              {status.concluidos}
              <Texto v="titulo" cor={cores.inversoTextoSecundario}> / {status.meta}</Texto>
            </Texto>
          </View>
          {status.completa ? <Pilula texto="Semana completa" cor={cores.primaria} corTexto={cores.textoInverso} icone="check-decagram" /> : null}
        </View>
        <BarraDeProgresso valor={status.meta ? status.concluidos / status.meta : 0} cor={cores.primaria} fundo={cores.inversoTrilho} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {DIAS.map((d, i) => {
            const treinou = diasTreinados.has(i);
            const ehHoje = i === hoje;
            return (
              <View key={i} style={{ alignItems: 'center', gap: 4 }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: treinou ? cores.primaria : cores.inversoVazio,
                    borderWidth: ehHoje ? 3 : 0,
                    borderColor: cores.inversoTexto,
                  }}>
                  {treinou ? <Icone nome="check-bold" cor={cores.textoInverso} tamanho={18} /> : <Texto v="forte" cor={i < hoje ? cores.inversoTrilho : cores.inversoTextoSecundario}>{d}</Texto>}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {emAndamento ? (
        <Cartao destaque={cores.primaria} aoTocar={() => router.push(`/sessao/${emAndamento.id}`)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
            <Icone nome="play-circle" cor={cores.primariaTexto} tamanho={40} />
            <View style={{ flex: 1 }}>
              <Texto v="rotulo" cor={cores.primariaTexto}>Em andamento</Texto>
              <Texto v="subtitulo">{emAndamento.treinoNome}</Texto>
              <Texto v="legenda">{totalDeSeries(emAndamento)} séries registradas</Texto>
            </View>
            <Icone nome="chevron-right" cor={cores.textoSecundario} />
          </View>
        </Cartao>
      ) : null}

      <Texto v="subtitulo">Seus treinos</Texto>
      {status.treinos.length === 0 ? (
        <Cartao>
          <View style={{ alignItems: 'center', gap: espaco.m, paddingVertical: espaco.m }}>
            <Icone nome="clipboard-plus-outline" tamanho={48} cor={cores.primariaTexto} />
            <Texto v="forte" centro>
              Você ainda não tem treinos. Monte o Treino A, B, C... e a meta da semana vira concluir todos.
            </Texto>
            <Botao titulo="Montar treino" icone="plus" aoTocar={() => router.push('/treino/novo')} style={{ alignSelf: 'stretch' }} />
          </View>
        </Cartao>
      ) : (
        status.treinos.map(({ treino, situacao }) => {
          const cor = coresDoTreino[treino.cor];
          const r = rotuloSituacao()[situacao];
          const feito = situacao === 'concluido';
          return (
            <Cartao key={treino.id} aoTocar={() => router.push(`/treino/${treino.id}`)}>
              <View style={{ flexDirection: 'row', gap: espaco.m, alignItems: 'center' }}>
                <View style={{ width: 56, height: 56, borderRadius: raio.m, backgroundColor: cor.cor, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: cor.escura }}>
                  {feito ? (
                    <Icone nome="check-bold" cor={cores.textoInverso} tamanho={30} />
                  ) : (
                    <Texto v="titulo" cor={cores.textoInverso} style={{ fontFamily: fontes.titulo }}>
                      {treino.nome.replace(/^treino\s+/i, '').slice(0, 2)}
                    </Texto>
                  )}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Texto v="subtitulo" linhas={1}>{treino.nome}</Texto>
                  {treino.descricao ? <Texto v="legenda" linhas={1}>{treino.descricao}</Texto> : null}
                  <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                    <Pilula texto={r.texto} cor={r.cor} corTexto={r.corTexto} />
                    <Pilula texto={`${treino.itens.length} exercícios`} />
                  </View>
                </View>
              </View>
              {!feito ? (
                <Botao
                  style={{ marginTop: espaco.m }}
                  titulo={situacao === 'em_andamento' ? 'Continuar' : situacao === 'incompleto' ? 'Refazer' : 'Iniciar'}
                  icone="play"
                  tom={situacao === 'pendente' || situacao === 'em_andamento' ? 'primaria' : 'neutro'}
                  aoTocar={() => iniciar(treino.id)}
                />
              ) : null}
            </Cartao>
          );
        })
      )}
    </Tela>
  );
}
