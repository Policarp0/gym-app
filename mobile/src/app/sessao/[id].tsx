import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRepo } from '@/data/contexto';
import { EXERCICIOS_POR_ID, MUSCULOS_POR_ID, nomeDoExercicio } from '@/domain/catalogo';
import { ErroDeDominio } from '@/domain/erros';
import {
  corrigirInicio,
  corrigirSerie,
  finalizarSessao,
  registrarSerie,
  removerSerie,
  RIR_EFETIVA,
  serieEhEfetiva,
  trocarExercicio,
  type DadosDaSerie,
} from '@/domain/sessao';
import { DIA_MS, indiceDoDia, inicioDaSemana } from '@/domain/semana';
import type { Serie, Sessao } from '@/domain/tipos';
import { reagendarLembrete } from '@/servicos/lembrete';
import { BarraDeProgresso, Botao, BotaoIcone, BotaoTexto, Icone, Pilula, Texto, vibrar } from '@/ui/componentes';
import { ImagemDoExercicio } from '@/ui/exercicio';
import { prepararSelecao } from '@/ui/selecao';
import { cores, espaco, fontes, raio } from '@/ui/tema';

const DESCANSO_PADRAO = 90;
const NOMES_DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

function formatarTempo(seg: number) {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatarCarga(c: number) {
  return Number.isInteger(c) ? String(c) : c.toFixed(1).replace('.', ',');
}

/** Campo numérico com botões − e +; aceita digitação direta. */
function Ajustador({ rotulo, valor, passo, aoMudar, sufixo, decimal }: { rotulo: string; valor: number; passo: number; aoMudar: (v: number) => void; sufixo?: string; decimal?: boolean }) {
  const [texto, setTexto] = useState(formatarCarga(valor));
  useEffect(() => {
    // Só reescreve o campo quando o valor muda por fora (botões − e +), para não atrapalhar a digitação.
    setTexto((atual) => (Number(atual.replace(',', '.')) === valor ? atual : formatarCarga(valor)));
  }, [valor]);
  return (
    <View style={{ flex: 1, gap: 6 }}>
      <Texto v="rotulo" centro>
        {rotulo}
      </Texto>
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: cores.superficie2, borderRadius: raio.m, borderWidth: 2, borderColor: cores.borda }}>
        <Pressable accessibilityLabel={`Diminuir ${rotulo}`} onPress={() => (vibrar('leve'), aoMudar(Math.max(0, +(valor - passo).toFixed(2))))} style={{ padding: 10 }}>
          <Icone nome="minus" cor={cores.texto} />
        </Pressable>
        <TextInput
          accessibilityLabel={rotulo}
          value={texto}
          onChangeText={(t) => {
            setTexto(t);
            // Aplica na hora: o usuário pode tocar em "Concluir série" sem fechar o teclado.
            const n = Number(t.replace(',', '.'));
            if (t.trim() !== '' && Number.isFinite(n) && n >= 0) aoMudar(decimal ? Math.round(n * 100) / 100 : Math.round(n));
          }}
          onEndEditing={() => {
            const n = Number(texto.replace(',', '.'));
            if (Number.isFinite(n) && n >= 0) aoMudar(decimal ? Math.round(n * 100) / 100 : Math.round(n));
            else setTexto(formatarCarga(valor));
          }}
          keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
          selectTextOnFocus
          style={{ flex: 1, textAlign: 'center', color: cores.texto, fontFamily: fontes.numero, fontSize: 28, paddingVertical: 4, minWidth: 40 }}
        />
        <Pressable accessibilityLabel={`Aumentar ${rotulo}`} onPress={() => (vibrar('leve'), aoMudar(+(valor + passo).toFixed(2)))} style={{ padding: 10 }}>
          <Icone nome="plus" cor={cores.texto} />
        </Pressable>
      </View>
      {sufixo ? (
        <Texto v="legenda" centro>
          {sufixo}
        </Texto>
      ) : null}
    </View>
  );
}

export default function TelaDaSessao() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { repo, mudou } = useRepo();
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [atual, setAtual] = useState(0);
  const [anterior, setAnterior] = useState<Record<string, Serie[]>>({});
  const [dados, setDados] = useState<DadosDaSerie>({ carga: 20, repeticoes: 10, rir: 2 });
  const [editando, setEditando] = useState<string | null>(null);
  const [descanso, setDescanso] = useState<{ fim: number; total: number } | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const salvando = useRef(Promise.resolve());

  // Relógio da tela (tempo de treino e descanso).
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    (async () => {
      const s = await repo.sessao(id);
      if (!s) return router.replace('/');
      setSessao(s);
      const ultimos: Record<string, Serie[]> = {};
      for (const e of s.exercicios) ultimos[e.exercicioId] = await repo.ultimoDesempenho(e.exercicioId, s.id);
      setAnterior(ultimos);
      const primeiro = s.exercicios.findIndex((e) => e.series.length < e.seriesPlanejadas);
      setAtual(primeiro >= 0 ? primeiro : 0);
    })();
  }, [id, repo]);

  const ex = sessao?.exercicios[atual];

  // Pré-preenche com a série equivalente da última vez (ou a última desta sessão).
  const sugerir = useCallback(
    (s: Sessao, indice: number) => {
      const e = s.exercicios[indice];
      if (!e) return;
      const numero = e.series.length + 1;
      const ultima = e.series[e.series.length - 1];
      const historico = anterior[e.exercicioId] ?? [];
      const ref = historico.find((x) => x.numero === numero) ?? ultima ?? historico[historico.length - 1];
      if (ref) setDados({ carga: ref.carga, repeticoes: ref.repeticoes, rir: ref.rir });
    },
    [anterior],
  );

  useEffect(() => {
    if (sessao && !editando) sugerir(sessao, atual);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atual, anterior, sessao?.exercicios[atual]?.series.length, sessao?.exercicios[atual]?.exercicioId]);

  // Fim do descanso: vibra e some.
  useEffect(() => {
    if (descanso && agora >= descanso.fim) {
      vibrar('sucesso');
      setDescanso(null);
    }
  }, [agora, descanso]);

  const progresso = useMemo(() => {
    if (!sessao) return { feitas: 0, planejadas: 1 };
    const planejadas = sessao.exercicios.reduce((t, e) => t + e.seriesPlanejadas, 0);
    const feitas = sessao.exercicios.reduce((t, e) => t + Math.min(e.series.length, e.seriesPlanejadas), 0);
    return { feitas, planejadas };
  }, [sessao]);

  if (!sessao || !ex) return <View style={{ flex: 1, backgroundColor: cores.fundo }} />;

  const exercicio = EXERCICIOS_POR_ID.get(ex.exercicioId);
  const completa = sessao.exercicios.every((e) => e.series.length >= e.seriesPlanejadas);

  /** Aplica uma mudança no agregado e salva na hora (nada se perde se o app fechar). */
  const aplicar = (f: (s: Sessao) => Sessao) => {
    try {
      const nova = f(sessao);
      setSessao(nova);
      salvando.current = salvando.current.then(() => repo.salvarSessao(nova)).catch(() => undefined);
      return nova;
    } catch (e) {
      if (e instanceof ErroDeDominio) {
        vibrar('erro');
        Alert.alert('Ops', e.message);
        return null;
      }
      throw e;
    }
  };

  const concluirSerie = () => {
    if (editando) {
      const nova = aplicar((s) => corrigirSerie(s, ex.id, editando, dados));
      if (nova) setEditando(null);
      return;
    }
    const nova = aplicar((s) => registrarSerie(s, ex.id, dados));
    if (!nova) return;
    vibrar('sucesso');
    setDescanso({ fim: Date.now() + DESCANSO_PADRAO * 1000, total: DESCANSO_PADRAO });
    const e = nova.exercicios[atual];
    if (e.series.length >= e.seriesPlanejadas) {
      const prox = nova.exercicios.findIndex((x, i) => i > atual && x.series.length < x.seriesPlanejadas);
      const qualquer = nova.exercicios.findIndex((x) => x.series.length < x.seriesPlanejadas);
      if (prox >= 0) setAtual(prox);
      else if (qualquer >= 0) setAtual(qualquer);
    }
  };

  const trocar = () => {
    prepararSelecao('Trocar exercício', sessao.exercicios.map((e) => e.exercicioId), (novoId) => {
      aplicar((s) => trocarExercicio(s, ex.id, novoId));
    });
    router.push('/catalogo');
  };

  const finalizar = async () => {
    const terminar = async () => {
      await salvando.current;
      const final = aplicar((s) => finalizarSessao(s));
      if (!final) return;
      await repo.salvarSessao(final);
      await reagendarLembrete(repo).catch(() => null);
      mudou();
      router.replace(`/concluido/${final.id}`);
    };
    if (completa) return terminar();
    Alert.alert(
      'Finalizar incompleto?',
      `Você fez ${progresso.feitas} de ${progresso.planejadas} séries. O volume conta para o progresso, mas o treino não conta para fechar a semana.`,
      [
        { text: 'Continuar treinando', style: 'cancel' },
        { text: 'Finalizar', style: 'destructive', onPress: terminar },
      ],
    );
  };

  const opcoes = () => {
    const hoje = indiceDoDia(Date.now());
    const semSeries = sessao.exercicios.every((e) => e.series.length === 0);
    Alert.alert('Opções do treino', undefined, [
      {
        text: 'Treinei em outro dia desta semana',
        onPress: () =>
          Alert.alert(
            'Em que dia foi?',
            undefined,
            [
              ...Array.from({ length: Math.min(hoje, 3) }, (_, k) => hoje - 1 - k).map((d) => ({
                text: NOMES_DIAS[d],
                onPress: () => {
                  const inicio = inicioDaSemana(Date.now()) + d * DIA_MS + 18 * 60 * 60 * 1000;
                  aplicar((s) => corrigirInicio(s, Math.min(inicio, Date.now())));
                  mudou();
                },
              })),
              { text: 'Cancelar', style: 'cancel' as const },
            ],
          ),
      },
      ...(semSeries
        ? [
            {
              text: 'Descartar este treino',
              style: 'destructive' as const,
              onPress: async () => {
                await repo.excluirSessao(sessao.id);
                mudou();
                router.replace('/');
              },
            },
          ]
        : []),
      { text: 'Fechar', style: 'cancel' },
    ]);
  };

  const restante = descanso ? Math.max(0, Math.ceil((descanso.fim - agora) / 1000)) : 0;
  const tempoDeTreino = Math.floor((agora - sessao.inicio) / 1000);
  const musculos = (exercicio?.envolvimentos ?? []).map((e) => ({ nome: MUSCULOS_POR_ID.get(e.musculoId)?.nome ?? '', primario: e.papel === 'primario' }));
  const historico = anterior[ex.exercicioId] ?? [];

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: cores.fundo }}>
      {/* Topo: progresso geral do treino */}
      <View style={{ paddingHorizontal: espaco.l, paddingTop: espaco.s, gap: espaco.s }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
          <BotaoIcone icone="close" rotulo="Sair do treino" aoTocar={() => router.back()} />
          <View style={{ flex: 1 }}>
            <BarraDeProgresso valor={progresso.feitas / progresso.planejadas} cor={cores.primaria} />
          </View>
          <BotaoIcone icone="dots-vertical" rotulo="Opções" aoTocar={opcoes} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Texto v="subtitulo" linhas={1} style={{ flex: 1 }}>
            {sessao.treinoNome}
          </Texto>
          <Pilula texto={formatarTempo(Math.min(tempoDeTreino, 359999))} icone="timer-outline" />
        </View>
        {/* Exercícios do treino */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: espaco.s, paddingVertical: 4 }}>
          {sessao.exercicios.map((e, i) => {
            const feito = e.series.length >= e.seriesPlanejadas;
            const ativo = i === atual;
            return (
              <Pressable
                key={e.id}
                onPress={() => (vibrar('leve'), setEditando(null), setAtual(i))}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: raio.m,
                  borderWidth: 2,
                  borderColor: ativo ? cores.primaria : cores.borda,
                  backgroundColor: feito ? cores.primaria : cores.superficie,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  maxWidth: 180,
                }}>
                {feito ? <Icone nome="check-bold" tamanho={16} cor={cores.textoInverso} /> : null}
                <Texto v="forte" linhas={1} cor={feito ? cores.textoInverso : cores.texto} style={{ fontSize: 13 }}>
                  {nomeDoExercicio(e.exercicioId)}
                </Texto>
                <Texto v="legenda" cor={feito ? cores.textoInverso : cores.textoSecundario}>
                  {e.series.length}/{e.seriesPlanejadas}
                </Texto>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: espaco.l, gap: espaco.l, paddingBottom: 220 }} keyboardShouldPersistTaps="handled">
        {/* Exercício atual */}
        <View style={{ flexDirection: 'row', gap: espaco.m, alignItems: 'center' }}>
          <Pressable onPress={() => router.push(`/exercicio/${ex.exercicioId}`)}>
            <ImagemDoExercicio id={ex.exercicioId} tamanho={88} />
          </Pressable>
          <View style={{ flex: 1, gap: 6 }}>
            <Texto v="titulo" linhas={2} style={{ fontSize: 24, lineHeight: 26 }}>
              {exercicio?.nome ?? 'Exercício'}
            </Texto>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
              {musculos.map((m) => (
                <Pilula key={m.nome} texto={m.nome} cor={m.primario ? cores.primaria : cores.superficie2} corTexto={m.primario ? cores.textoInverso : cores.textoSecundario} />
              ))}
            </View>
            {ex.series.length === 0 ? <BotaoTexto titulo="Aparelho ocupado? Trocar" icone="swap-horizontal" cor={cores.primariaTexto} aoTocar={trocar} /> : null}
          </View>
        </View>

        {historico.length > 0 ? (
          <Texto v="legenda">
            Última vez: {historico.map((s) => `${formatarCarga(s.carga)}kg × ${s.repeticoes}`).join('  ·  ')}
          </Texto>
        ) : (
          <Texto v="legenda">Primeira vez neste exercício. Escolha uma carga confortável.</Texto>
        )}

        {/* Séries feitas */}
        <View style={{ gap: espaco.s }}>
          {Array.from({ length: Math.max(ex.seriesPlanejadas, ex.series.length) }, (_, i) => {
            const s = ex.series[i];
            const proxima = i === ex.series.length;
            const sendoEditada = s && editando === s.id;
            return (
              <Pressable
                key={i}
                disabled={!s}
                onPress={() => {
                  if (!s) return;
                  vibrar('leve');
                  setEditando(s.id);
                  setDados({ carga: s.carga, repeticoes: s.repeticoes, rir: s.rir });
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: espaco.m,
                  padding: espaco.m,
                  borderRadius: raio.m,
                  borderWidth: 2,
                  borderColor: sendoEditada || (proxima && !editando) ? cores.primaria : cores.borda,
                  backgroundColor: s ? cores.superficie : 'transparent',
                  borderStyle: s ? 'solid' : 'dashed',
                }}>
                <View style={{ width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: s ? cores.primaria : cores.superficie2 }}>
                  {s ? <Icone nome="check-bold" tamanho={16} cor={cores.textoInverso} /> : <Texto v="forte">{i + 1}</Texto>}
                </View>
                {s ? (
                  <>
                    <Texto v="forte" style={{ flex: 1, fontFamily: fontes.numero, fontSize: 22 }}>
                      {formatarCarga(s.carga)} kg × {s.repeticoes}
                    </Texto>
                    <Pilula texto={`RIR ${s.rir}`} cor={serieEhEfetiva(s) ? cores.primariaSuave : cores.superficie2} corTexto={serieEhEfetiva(s) ? cores.primariaTexto : cores.textoSecundario} />
                    <Icone nome="pencil-outline" tamanho={18} cor={cores.textoSecundario} />
                  </>
                ) : (
                  <Texto v="legenda" style={{ flex: 1 }}>
                    {proxima ? 'Próxima série' : `Série ${i + 1}`}
                  </Texto>
                )}
              </Pressable>
            );
          })}
          {ex.series.length >= ex.seriesPlanejadas && !editando ? <Texto v="legenda">Séries planejadas concluídas. Pode fazer uma extra se quiser.</Texto> : null}
        </View>

        {/* Registro da série */}
        <View style={{ backgroundColor: cores.superficie, borderRadius: raio.g, borderWidth: 2, borderColor: cores.borda, padding: espaco.l, gap: espaco.l }}>
          <Texto v="rotulo">{editando ? 'Corrigindo série' : `Série ${ex.series.length + 1}`}</Texto>
          <View style={{ flexDirection: 'row', gap: espaco.m }}>
            <Ajustador rotulo="Carga (kg)" valor={dados.carga} passo={2.5} decimal aoMudar={(carga) => setDados((d) => ({ ...d, carga }))} />
            <Ajustador rotulo="Repetições" valor={dados.repeticoes} passo={1} aoMudar={(repeticoes) => setDados((d) => ({ ...d, repeticoes }))} />
          </View>
          <View style={{ gap: 6 }}>
            <Texto v="rotulo">Repetições em reserva (RIR)</Texto>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {[0, 1, 2, 3, 4, 5].map((r) => {
                const sel = dados.rir === r;
                return (
                  <Pressable
                    key={r}
                    accessibilityLabel={`RIR ${r}`}
                    onPress={() => (vibrar('leve'), setDados((d) => ({ ...d, rir: r })))}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      borderRadius: raio.p,
                      alignItems: 'center',
                      borderWidth: 2,
                      borderBottomWidth: sel ? 2 : 4,
                      borderColor: sel ? cores.primaria : cores.borda,
                      backgroundColor: sel ? cores.primaria : cores.superficie2,
                    }}>
                    <Texto v="forte" cor={sel ? cores.textoInverso : cores.texto} style={{ fontFamily: fontes.numero, fontSize: 20 }}>
                      {r === 5 ? '5+' : r}
                    </Texto>
                  </Pressable>
                );
              })}
            </View>
            <Texto v="legenda">
              {dados.rir === 0 ? 'Falha: não sairia mais nenhuma.' : `Ainda sairiam ${dados.rir === 5 ? '5 ou mais' : dados.rir}.`} {dados.rir <= RIR_EFETIVA ? 'Conta como série efetiva.' : 'Leve: não conta como série efetiva.'}
            </Texto>
          </View>
          {editando ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <BotaoTexto titulo="Cancelar" aoTocar={() => setEditando(null)} />
              <BotaoTexto
                titulo="Apagar série"
                icone="trash-can-outline"
                cor={cores.perigo}
                aoTocar={() => {
                  const alvo = editando;
                  setEditando(null);
                  aplicar((s) => removerSerie(s, ex.id, alvo));
                }}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Rodapé fixo: descanso + ação principal (zona do polegar) */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: espaco.l, paddingBottom: espaco.xl, gap: espaco.m, backgroundColor: cores.fundo, borderTopWidth: 2, borderTopColor: cores.borda }}>
        {descanso ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m, backgroundColor: cores.inverso, borderRadius: raio.m, padding: espaco.m }}>
            <Icone nome="timer-sand" cor={cores.inversoTexto} />
            <View style={{ flex: 1, gap: 4 }}>
              <Texto v="rotulo" cor={cores.inversoTextoSecundario}>Descanso</Texto>
              <BarraDeProgresso valor={restante / descanso.total} cor={cores.primaria} fundo={cores.inversoTrilho} altura={10} />
            </View>
            <Texto v="titulo" cor={cores.inversoTexto} style={{ fontFamily: fontes.numero, minWidth: 58, textAlign: 'right' }}>
              {formatarTempo(restante)}
            </Texto>
            <BotaoIcone icone="plus" rotulo="Mais 15 segundos" tamanho={34} fundo={cores.inversoTrilho} cor={cores.inversoTexto} aoTocar={() => setDescanso((d) => (d ? { fim: d.fim + 15000, total: d.total + 15 } : d))} />
            <BotaoIcone icone="skip-next" rotulo="Pular descanso" tamanho={34} fundo={cores.inversoTrilho} cor={cores.inversoTexto} aoTocar={() => setDescanso(null)} />
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: espaco.m }}>
          <Botao
            grande
            style={{ flex: 1 }}
            titulo={editando ? 'Salvar correção' : 'Concluir série'}
            icone={editando ? 'content-save' : 'check-bold'}
            tom={completa && !editando ? 'neutro' : 'primaria'}
            aoTocar={concluirSerie}
          />
          <Botao grande titulo="Fim" icone="flag-checkered" tom={completa ? 'primaria' : 'neutro'} aoTocar={finalizar} />
        </View>
      </View>
    </SafeAreaView>
  );
}
