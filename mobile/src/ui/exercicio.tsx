import { Image } from 'expo-image';
import { View } from 'react-native';

import { IMAGENS_EXERCICIOS } from '@/catalogo/imagens';
import { EXERCICIOS_POR_ID } from '@/domain/catalogo';

import { Icone, type NomeDoIcone } from './componentes';
import { cores, raio } from './tema';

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

/** Ilustração do exercício (catálogo ilustrado); sem imagem, mostra o ícone do equipamento. */
export function ImagemDoExercicio({ id, tamanho = 64 }: { id: string; tamanho?: number }) {
  const imagem = IMAGENS_EXERCICIOS[id];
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
        <Image source={imagem} style={{ width: tamanho, height: tamanho }} contentFit="contain" />
      ) : (
        <Icone nome={iconePorEquipamento[ex?.equipamento ?? ''] ?? 'dumbbell'} tamanho={tamanho * 0.5} cor={cores.textoSecundario} />
      )}
    </View>
  );
}
