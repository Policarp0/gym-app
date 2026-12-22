import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme, View } from 'react-native';

import { useRepo } from '@/data/contexto';

import { aplicarModo, cores, type ModoDoTema } from './tema';

export type PreferenciaDeTema = 'sistema' | 'escuro' | 'claro';

const Contexto = createContext<{ preferencia: PreferenciaDeTema; modo: ModoDoTema; definir: (p: PreferenciaDeTema) => void } | null>(null);

/** Aplica o modo noturno ou claro (escolha do usuário ou do sistema) e remonta as telas ao trocar. */
export function ProvedorDeTema({ children }: { children: ReactNode }) {
  const { repo } = useRepo();
  const sistema = useColorScheme();
  const [preferencia, setPreferencia] = useState<PreferenciaDeTema | null>(null);

  useEffect(() => {
    repo.config('tema').then((v) => setPreferencia((v as PreferenciaDeTema | null) ?? 'sistema'));
  }, [repo]);

  if (preferencia === null) return <View style={{ flex: 1, backgroundColor: cores.fundo }} />;

  const modo: ModoDoTema = preferencia === 'sistema' ? (sistema === 'light' ? 'claro' : 'escuro') : preferencia;
  aplicarModo(modo);

  const base = modo === 'escuro' ? DarkTheme : DefaultTheme;
  const temaNavegacao = {
    ...base,
    colors: { ...base.colors, background: cores.fundo, card: cores.fundo, primary: cores.primaria, text: cores.texto, border: cores.borda },
  };

  const definir = (p: PreferenciaDeTema) => {
    setPreferencia(p);
    repo.definirConfig('tema', p);
  };

  return (
    <Contexto.Provider value={{ preferencia, modo, definir }}>
      <ThemeProvider value={temaNavegacao}>
        <StatusBar style={modo === 'escuro' ? 'light' : 'dark'} />
        <View key={modo} style={{ flex: 1, backgroundColor: cores.fundo }}>
          {children}
        </View>
      </ThemeProvider>
    </Contexto.Provider>
  );
}

export function useModoDoTema() {
  const c = useContext(Contexto);
  if (!c) throw new Error('useModoDoTema fora do ProvedorDeTema');
  return c;
}
