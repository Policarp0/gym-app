import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EQUIPAMENTOS, EXERCICIOS, MUSCULOS, MUSCULOS_POR_ID } from '@/domain/catalogo';
import { ErroDeDominio } from '@/domain/erros';
import type { Exercicio } from '@/domain/tipos';
import { Campo, Icone, Pilula, Texto, vibrar } from '@/ui/componentes';
import { ImagemDoExercicio } from '@/ui/exercicio';
import { limparSelecao, selecaoPendente } from '@/ui/selecao';
import { Cabecalho } from '@/ui/tela';
import { cores, espaco, fontes, raio } from '@/ui/tema';

function normalizar(s: string) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function Filtro({ texto, ativo, aoTocar }: { texto: string; ativo: boolean; aoTocar: () => void }) {
  return (
    <Pressable
      onPress={() => {
        vibrar('leve');
        aoTocar();
      }}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: raio.total,
        borderWidth: 2,
        borderColor: ativo ? cores.primaria : cores.borda,
        backgroundColor: ativo ? cores.primaria : cores.superficie,
      }}>
      <Texto v="forte" cor={ativo ? cores.textoInverso : cores.texto} style={{ fontSize: 13, fontFamily: fontes.corpoPesado }}>
        {texto}
      </Texto>
    </Pressable>
  );
}

export default function Catalogo() {
  const [selecao] = useState(selecaoPendente);
  const [busca, setBusca] = useState('');
  const [musculo, setMusculo] = useState<string | null>(null);
  const [equipamento, setEquipamento] = useState<string | null>(null);

  useEffect(() => () => limparSelecao(), []);

  const lista = useMemo(() => {
    const termo = normalizar(busca.trim());
    return EXERCICIOS.filter(
      (e) =>
        (!termo || normalizar(e.nome).includes(termo)) &&
        (!musculo || e.envolvimentos.some((x) => x.musculoId === musculo)) &&
        (!equipamento || e.equipamento === equipamento),
    ).sort((a, b) => {
      if (!musculo) return 0;
      const pa = a.envolvimentos.some((x) => x.musculoId === musculo && x.papel === 'primario') ? 0 : 1;
      const pb = b.envolvimentos.some((x) => x.musculoId === musculo && x.papel === 'primario') ? 0 : 1;
      return pa - pb;
    });
  }, [busca, musculo, equipamento]);

  const escolher = async (e: Exercicio) => {
    if (!selecao) {
      router.push(`/exercicio/${e.id}`);
      return;
    }
    if (selecao.jaEscolhidos.includes(e.id)) return;
    try {
      await selecao.aoEscolher(e.id);
      vibrar('sucesso');
      router.back();
    } catch (err) {
      if (err instanceof ErroDeDominio) Alert.alert('Ops', err.message);
      else throw err;
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: cores.fundo }}>
      <Cabecalho titulo={selecao?.titulo ?? 'Exercícios'} icone="close" />
      <View style={{ paddingHorizontal: espaco.l, gap: espaco.m }}>
        <Campo value={busca} onChangeText={setBusca} placeholder="Buscar exercício" autoCorrect={false} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: espaco.s }}>
          <Filtro texto="Todos os músculos" ativo={musculo === null} aoTocar={() => setMusculo(null)} />
          {MUSCULOS.map((m) => (
            <Filtro key={m.id} texto={m.nome} ativo={musculo === m.id} aoTocar={() => setMusculo(musculo === m.id ? null : m.id)} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: espaco.s }}>
          <Filtro texto="Todo equipamento" ativo={equipamento === null} aoTocar={() => setEquipamento(null)} />
          {EQUIPAMENTOS.map((q) => (
            <Filtro key={q} texto={q} ativo={equipamento === q} aoTocar={() => setEquipamento(equipamento === q ? null : q)} />
          ))}
        </ScrollView>
        <Texto v="legenda">{lista.length} {lista.length === 1 ? "exercício" : "exercícios"}</Texto>
      </View>
      <FlatList
        data={lista}
        keyExtractor={(e) => e.id}
        contentContainerStyle={{ padding: espaco.l, gap: espaco.s }}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={12}
        renderItem={({ item }) => {
          const ja = selecao?.jaEscolhidos.includes(item.id) ?? false;
          const prim = item.envolvimentos.filter((x) => x.papel === 'primario').map((x) => MUSCULOS_POR_ID.get(x.musculoId)?.nome);
          const sec = item.envolvimentos.filter((x) => x.papel === 'secundario').map((x) => MUSCULOS_POR_ID.get(x.musculoId)?.nome);
          return (
            <Pressable
              onPress={() => escolher(item)}
              disabled={ja}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: espaco.m,
                padding: espaco.s,
                borderRadius: raio.g,
                borderWidth: 2,
                borderBottomWidth: 4,
                borderColor: cores.borda,
                backgroundColor: cores.superficie,
                opacity: ja ? 0.5 : pressed ? 0.85 : 1,
              })}>
              <ImagemDoExercicio id={item.id} tamanho={72} />
              <View style={{ flex: 1, gap: 4 }}>
                <Texto v="forte" linhas={2}>
                  {item.nome}
                </Texto>
                <Texto v="legenda" linhas={1}>
                  {prim.join(', ')}
                  {sec.length ? ` · ${sec.join(', ')}` : ''}
                </Texto>
                <Pilula texto={item.equipamento} />
              </View>
              {selecao ? (
                <Icone nome={ja ? 'check-circle' : 'plus-circle'} tamanho={30} cor={ja ? cores.sucesso : cores.primariaTexto} />
              ) : (
                <Icone nome="chevron-right" cor={cores.textoSecundario} />
              )}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}
