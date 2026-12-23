import { Image } from 'expo-image';
import { View } from 'react-native';

import { IMAGENS_EXERCICIOS } from '@/catalogo/imagens';
import { useConsulta } from '@/data/contexto';
import { EXERCICIOS_POR_ID, MUSCULOS_POR_ID } from '@/domain/catalogo';

import { Icone, Texto, type NomeDoIcone } from './componentes';
import { cores, fontes, raio } from './tema';

const iconePorEquipamento: Record<string, NomeDoIcone> = {
  Barra: 'weight-lifter',
  Halteres: 'dumbbell',
  Máquina: 'cog',
  Polia: 'transit-connection-variant',
  'Peso do corpo': 'human-handsup',
  Kettlebell: 'kettlebell',
  Elástico: 'jump-rope',
  Banco: 'seat-flat',
  Anilha: 'circle-double',
};

/** Abaixo deste tamanho a ilustração fica parada, para não animar listas inteiras. */
const TAMANHO_MINIMO_ANIMADO = 80;

/**
 * Ilustração animada do exercício, com o boneco do sexo informado no cadastro.
 * Sem imagem, mostra o ícone do equipamento.
 */
export function ImagemDoExercicio({ id, tamanho = 64 }: { id: string; tamanho?: number }) {
  const { dados: sexo } = useConsulta(async (r) => (await r.config('sexo')) ?? 'masculino');
  const imagens = IMAGENS_EXERCICIOS[id];
  const imagem = sexo === 'feminino' ? (imagens?.feminino ?? imagens?.masculino) : imagens?.masculino;
  const ex = EXERCICIOS_POR_ID.get(id);
  return (
    <View
      style={{
        width: tamanho,
        height: tamanho,
        borderRadius: raio.m,
        backgroundColor: cores.superficie2,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
      {imagem ? (
        sexo ? (
          <Image
            source={imagem}
            style={{ width: tamanho, height: tamanho }}
            contentFit="contain"
            autoplay={tamanho >= TAMANHO_MINIMO_ANIMADO}
            accessibilityLabel={`Demonstração: ${ex?.nome ?? 'exercício'}`}
          />
        ) : null
      ) : (
        <Icone nome={iconePorEquipamento[ex?.equipamento ?? ''] ?? 'dumbbell'} tamanho={tamanho * 0.5} cor={cores.textoSecundario} />
      )}
    </View>
  );
}

function Linha({ cor, rotulo, nomes, compacto }: { cor: string; rotulo: string; nomes: string[]; compacto?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: cor, marginTop: compacto ? 4 : 6 }} />
      <Texto v={compacto ? 'legenda' : 'corpo'} linhas={compacto ? 1 : undefined} style={{ flex: 1 }}>
        <Texto v={compacto ? 'legenda' : 'forte'} style={{ fontFamily: fontes.corpoForte }}>
          {rotulo}:{' '}
        </Texto>
        {nomes.join(', ')}
      </Texto>
    </View>
  );
}

/**
 * Mostra por escrito o músculo principal (agonista) e os que ajudam (sinergistas).
 * As cores são as mesmas das ilustrações: amarelo = agonista, laranja = sinergista.
 */
export function MusculosDoExercicio({ id, compacto }: { id: string; compacto?: boolean }) {
  const ex = EXERCICIOS_POR_ID.get(id);
  if (!ex) return null;
  const nome = (m: string) => MUSCULOS_POR_ID.get(m)?.nome ?? m;
  const agonistas = ex.envolvimentos.filter((e) => e.papel === 'primario').map((e) => nome(e.musculoId));
  const sinergistas = ex.envolvimentos.filter((e) => e.papel === 'secundario').map((e) => nome(e.musculoId));
  return (
    <View style={{ gap: compacto ? 2 : 6 }}>
      <Linha cor={cores.agonista} rotulo={compacto ? 'Principal' : 'Principal (agonista)'} nomes={agonistas} compacto={compacto} />
      {sinergistas.length ? <Linha cor={cores.sinergista} rotulo={compacto ? 'Ajudam' : 'Ajudam (sinergistas)'} nomes={sinergistas} compacto={compacto} /> : null}
    </View>
  );
}
