import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

/**
 * Cliente do Supabase (contas e parte social). Configure em mobile/.env:
 *   EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
 *   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
 * Sem essas variáveis, usa o projeto padrão abaixo.
 */
// Projeto do Gym App no Supabase. A publishable key é pública por natureza (vai dentro do app);
// quem protege os dados são as regras de acesso (RLS) de supabase/schema.sql.
const PADRAO_URL = 'https://qtojgaqxeuixpbkycmgm.supabase.co';
const PADRAO_CHAVE = 'sb_publishable_Hw8cAgy3q_qWHvun1ChqVw_v_DuT2KJ';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL || PADRAO_URL;
const chave = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || PADRAO_CHAVE;

export const socialConfigurado = url.length > 0 && chave.length > 0;

export const supabase: SupabaseClient | null = socialConfigurado
  ? createClient(url, chave, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Renova o login só com o app aberto (recomendação do Supabase para React Native).
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (estado) => {
    if (estado === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
