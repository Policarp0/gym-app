import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { useRepo } from '@/data/contexto';
import { EXERCICIOS_POR_ID, MUSCULOS_POR_ID } from '@/domain/catalogo';
import { ErroDeDominio } from '@/domain/erros';
import { adicionarItem, alterarSeries, arquivarTreino, criarTreino, editarTreino, LIMITES_TREINO, moverItem, removerItem } from '@/domain/treino';
import type { CorDoTreino, Treino } from '@/domain/tipos';
import { reagendarLembrete } from '@/servicos/lembrete';
import { Botao, BotaoIcone, BotaoTexto, Campo, Cartao, Icone, Texto, vibrar } from '@/ui/componentes';
import { ImagemDoExercicio } from '@/ui/exercicio';
import { prepararSelecao } from '@/ui/selecao';
import { Cabecalho, Tela } from '@/ui/tela';
import { CORES_DE_TREINO, cores, coresDoTreino, espaco, raio } from '@/ui/tema';

const LETRAS = 'ABCDEFGHIJ';

export default function EditorDeTreino() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repo, mudou } = useRepo();
  const [treino, setTreino] = useState<Treino | null>(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [cor, setCor] = useState<CorDoTreino>('laranja');
  const [salvo, setSalvo] = useState(true);
  const novo = id === 'novo';

  useEffect(() => {
    (async () => {
      if (novo) {
        const qtd = (await repo.treinos()).length;
        const t = criarTreino(`Treino ${LETRAS[qtd] ?? qtd + 1}`, '', CORES_DE_TREINO[qtd % CORES_DE_TREINO.length]);
        setTreino(t);
        setNome(t.nome);
        setCor(t.cor);
        setSalvo(false);
      } else {
        const t = await repo.treino(id);
        if (!t) return router.back();
        setTreino(t);
        setNome(t.nome);
        setDescricao(t.descricao);
        setCor(t.cor);
      }
    })();
  }, [id, novo, repo]);

  if (!treino) return <Tela>{null}</Tela>;

  const alterar = (f: (t: Treino) => Treino) => {
    try {
      setTreino(f(treino));
      setSalvo(false);
    } catch (e) {
      if (e instanceof ErroDeDominio) Alert.alert('Ops', e.message);
      else throw e;
    }
  };

  const salvar = async () => {
    try {
      const final = editarTreino(treino, nome, descricao, cor);
      await repo.salvarTreino(final);
      await reagendarLembrete(repo).catch(() => null);
      vibrar('sucesso');
      mudou();
      router.back();
    } catch (e) {
      if (e instanceof ErroDeDominio) Alert.alert('Ops', e.message);
      else throw e;
    }
  };

  const excluir = () => {
    Alert.alert('Excluir treino?', 'Ele sai da sua semana. O histórico das sessões já feitas continua guardado.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await repo.salvarTreino(arquivarTreino(treino));
          await reagendarLembrete(repo).catch(() => null);
          mudou();
          router.back();
        },
      },
    ]);
  };

  const abrirCatalogo = () => {
    prepararSelecao(
      `Adicionar ao ${nome || 'treino'}`,
      treino.itens.map((i) => i.exercicioId),
      (exercicioId) => {
        setTreino((t) => (t ? adicionarItem(t, exercicioId, 3) : t));
        setSalvo(false);
      },
    );
    router.push('/catalogo');
  };

  const itens = [...treino.itens].sort((a, b) => a.ordem - b.ordem);

  return (
    <>
      <Cabecalho
        titulo={novo ? 'Novo treino' : 'Editar treino'}
        icone="close"
        aoVoltar={() => {
          if (salvo) return router.back();
          Alert.alert('Descartar alterações?', '', [
            { text: 'Continuar editando', style: 'cancel' },
            { text: 'Descartar', style: 'destructive', onPress: () => router.back() },
          ]);
        }}
        direita={!novo ? <BotaoIcone icone="trash-can-outline" rotulo="Excluir treino" cor={cores.perigo} aoTocar={excluir} /> : undefined}
      />
      <Tela bordas={['bottom']} rodape={<Botao grande titulo="Salvar treino" icone="content-save" aoTocar={salvar} desabilitado={!nome.trim()} />}>
        <Campo rotulo="Nome" value={nome} onChangeText={(v) => (setNome(v), setSalvo(false))} maxLength={LIMITES_TREINO.nome} placeholder="Treino A" />
        <Campo
          rotulo="Descrição (opcional)"
          value={descricao}
          onChangeText={(v) => (setDescricao(v), setSalvo(false))}
          maxLength={LIMITES_TREINO.descricao}
          placeholder="Ex.: Peito, ombro e tríceps"
        />
        <View style={{ gap: 6 }}>
          <Texto v="rotulo">Cor</Texto>
          <View style={{ flexDirection: 'row', gap: espaco.s }}>
            {CORES_DE_TREINO.map((c) => (
              <Pressable
                key={c}
                accessibilityLabel={`Cor ${c}`}
                onPress={() => (setCor(c), setSalvo(false), vibrar('leve'))}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: coresDoTreino[c].cor,
                  borderWidth: 3,
                  borderColor: cor === c ? cores.texto : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                {cor === c ? <Icone nome="check-bold" cor={cores.textoInverso} tamanho={18} /> : null}
              </Pressable>
            ))}
          </View>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Texto v="subtitulo">Exercícios</Texto>
          <Texto v="legenda">{itens.length} no treino</Texto>
        </View>

        {itens.map((item, idx) => {
          const ex = EXERCICIOS_POR_ID.get(item.exercicioId);
          const musculos = (ex?.envolvimentos ?? [])
            .filter((e) => e.papel === 'primario')
            .map((e) => MUSCULOS_POR_ID.get(e.musculoId)?.nome)
            .join(', ');
          return (
            <Cartao key={item.id} style={{ padding: espaco.m }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
                <ImagemDoExercicio id={item.exercicioId} tamanho={56} />
                <View style={{ flex: 1 }}>
                  <Texto v="forte" linhas={2}>
                    {idx + 1}. {ex?.nome ?? 'Exercício removido'}
                  </Texto>
                  <Texto v="legenda">{musculos}</Texto>
                </View>
                <View style={{ gap: 6 }}>
                  <BotaoIcone icone="chevron-up" rotulo="Subir" tamanho={30} aoTocar={() => alterar((t) => moverItem(t, item.id, -1))} />
                  <BotaoIcone icone="chevron-down" rotulo="Descer" tamanho={30} aoTocar={() => alterar((t) => moverItem(t, item.id, 1))} />
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: espaco.m }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.s, backgroundColor: cores.superficie2, borderRadius: raio.total, padding: 4 }}>
                  <BotaoIcone icone="minus" rotulo="Menos séries" tamanho={32} fundo={cores.fundo} aoTocar={() => alterar((t) => alterarSeries(t, item.id, Math.max(1, item.seriesPlanejadas - 1)))} />
                  <Texto v="forte" style={{ minWidth: 70, textAlign: 'center' }}>
                    {item.seriesPlanejadas} {item.seriesPlanejadas === 1 ? 'série' : 'séries'}
                  </Texto>
                  <BotaoIcone icone="plus" rotulo="Mais séries" tamanho={32} fundo={cores.fundo} aoTocar={() => alterar((t) => alterarSeries(t, item.id, Math.min(LIMITES_TREINO.series, item.seriesPlanejadas + 1)))} />
                </View>
                <BotaoTexto titulo="Remover" icone="close" cor={cores.perigo} aoTocar={() => alterar((t) => removerItem(t, item.id))} />
              </View>
            </Cartao>
          );
        })}

        <Botao titulo="Adicionar exercício" icone="plus" tom="neutro" aoTocar={abrirCatalogo} />
      </Tela>
    </>
  );
}
