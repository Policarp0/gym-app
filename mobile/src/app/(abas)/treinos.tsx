import { router } from 'expo-router';
import { View } from 'react-native';

import { useConsulta } from '@/data/contexto';
import { musculosPrincipais } from '@/domain/catalogo';
import type { Treino } from '@/domain/tipos';
import { Botao, Cartao, Icone, Pilula, Texto } from '@/ui/componentes';
import { FalaDoMascote } from '@/ui/mascote';
import { Tela } from '@/ui/tela';
import { cores, coresDoTreino, espaco, raio } from '@/ui/tema';

function resumoDosMusculos(t: Treino): string {
  const nomes = new Set<string>();
  for (const i of t.itens) for (const m of musculosPrincipais(i.exercicioId)) nomes.add(m.nome);
  return [...nomes].slice(0, 4).join(' · ') || 'Sem exercícios ainda';
}

export default function Treinos() {
  const { dados: treinos } = useConsulta((r) => r.treinos());

  return (
    <Tela rodape={<Botao grande titulo="Novo treino" icone="plus" aoTocar={() => router.push('/treino/novo')} />}>
      <Texto v="titulo">Treinos</Texto>
      {treinos && treinos.length === 0 ? (
        <FalaDoMascote humor="neutro" texto="Crie um treino para cada dia da sua divisão: A, B, C... A meta da semana é concluir todos." />
      ) : (
        <Texto v="legenda">A meta da semana é concluir todos os treinos abaixo, na ordem que você quiser.</Texto>
      )}
      {(treinos ?? []).map((t) => {
        const cor = coresDoTreino[t.cor];
        const series = t.itens.reduce((s, i) => s + i.seriesPlanejadas, 0);
        return (
          <Cartao key={t.id} aoTocar={() => router.push(`/treino/${t.id}`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
              <View style={{ width: 8, alignSelf: 'stretch', borderRadius: raio.total, backgroundColor: cor.cor }} />
              <View style={{ flex: 1, gap: 4 }}>
                <Texto v="subtitulo">{t.nome}</Texto>
                <Texto v="legenda" linhas={1}>
                  {resumoDosMusculos(t)}
                </Texto>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Pilula texto={`${t.itens.length} ${t.itens.length === 1 ? "exercício" : "exercícios"}`} />
                  <Pilula texto={`${series} ${series === 1 ? "série" : "séries"}`} />
                </View>
              </View>
              <Icone nome="pencil" cor={cores.textoSecundario} />
            </View>
          </Cartao>
        );
      })}
    </Tela>
  );
}
