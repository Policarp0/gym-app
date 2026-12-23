import { BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold, BarlowCondensed_800ExtraBold_Italic } from '@expo-google-fonts/barlow-condensed';
import { Inter_500Medium, Inter_700Bold, Inter_800ExtraBold, useFonts } from '@expo-google-fonts/inter';
import * as Crypto from 'expo-crypto';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';

import { ProvedorDeDados } from '@/data/contexto';
import { definirFonteAleatoria } from '@/domain/id';
import { ProvedorDeConta } from '@/social/conta';
import { ProvedorDeTema } from '@/ui/modo';
import { cores } from '@/ui/tema';

SplashScreen.preventAutoHideAsync();
definirFonteAleatoria((bytes) => {
  bytes.set(Crypto.getRandomBytes(bytes.length));
});

export default function RootLayout() {
  const [fontesProntas] = useFonts({
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold,
    BarlowCondensed_800ExtraBold_Italic,
    Inter_500Medium,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    if (fontesProntas) SplashScreen.hideAsync();
  }, [fontesProntas]);

  if (!fontesProntas) return <View style={{ flex: 1, backgroundColor: cores.fundo }} />;

  return (
    <ProvedorDeDados carregando={<View style={{ flex: 1, backgroundColor: cores.fundo }} />}>
      <ProvedorDeTema>
        <ProvedorDeConta>
          {/* Função, e não objeto: assim a cor é lida depois que o tema (claro ou escuro) foi aplicado. */}
          <Stack screenOptions={() => ({ headerShown: false, contentStyle: { backgroundColor: cores.fundo }, animation: 'slide_from_right' })}>
            <Stack.Screen name="(abas)" />
            <Stack.Screen name="boas-vindas" options={{ animation: 'fade' }} />
            <Stack.Screen name="catalogo" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="concluido/[id]" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="entrar" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          </Stack>
        </ProvedorDeConta>
      </ProvedorDeTema>
    </ProvedorDeDados>
  );
}
