import { Redirect } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useConsulta } from '@/data/contexto';
import { Icone, vibrar, type NomeDoIcone } from '@/ui/componentes';
import { cores, fontes } from '@/ui/tema';

const ABAS: Record<string, { titulo: string; icone: NomeDoIcone }> = {
  index: { titulo: 'Início', icone: 'home-variant' },
  treinos: { titulo: 'Treinos', icone: 'dumbbell' },
  progresso: { titulo: 'Progresso', icone: 'chart-bar' },
  amigos: { titulo: 'Amigos', icone: 'account-group' },
  perfil: { titulo: 'Perfil', icone: 'account-circle' },
};

function BarraDeAbas({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: cores.fundo,
        borderTopWidth: 2,
        borderTopColor: cores.borda,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 8,
      }}>
      {state.routes.map((rota, i) => {
        const aba = ABAS[rota.name];
        if (!aba) return null;
        const ativa = state.index === i;
        return (
          <Pressable
            key={rota.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            accessibilityLabel={aba.titulo}
            onPress={() => {
              vibrar('leve');
              if (!ativa) navigateToTab(rota.key);
            }}
            style={{ flex: 1, alignItems: 'center', gap: 2 }}>
            <View
              style={{
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 14,
                borderWidth: 2,
                borderColor: ativa ? cores.primaria : 'transparent',
                backgroundColor: ativa ? cores.primariaSuave : 'transparent',
              }}>
              <Icone nome={aba.icone} tamanho={24} cor={ativa ? cores.primariaTexto : cores.textoSecundario} />
            </View>
            <Text style={{ fontFamily: fontes.corpoPesado, fontSize: 10, letterSpacing: 0.6, color: ativa ? cores.primariaTexto : cores.textoSecundario, textTransform: 'uppercase' }}>
              {aba.titulo}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function LayoutDasAbas() {
  const { dados } = useConsulta(async (repo) => ({ cadastrado: (await repo.config('nome')) !== null }));
  if (dados === null) return <View style={{ flex: 1, backgroundColor: cores.fundo }} />;
  if (!dados.cadastrado) return <Redirect href="/boas-vindas" />;
  return (
    <Tabs tabBar={(p) => <BarraDeAbas {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: cores.fundo } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="treinos" />
      <Tabs.Screen name="progresso" />
      <Tabs.Screen name="amigos" />
      <Tabs.Screen name="perfil" />
    </Tabs>
  );
}
