import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { useRepo } from '@/data/contexto';

import { publicarEmSegundoPlano } from './sincronizar';
import { socialConfigurado, supabase } from './supabase';

interface ValorDaConta {
  configurado: boolean;
  sessao: Session | null;
  email: string | null;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (email: string, senha: string) => Promise<{ precisaConfirmar: boolean }>;
  sair: () => Promise<void>;
}

const Contexto = createContext<ValorDaConta | null>(null);

function traduzir(mensagem: string): string {
  const m = mensagem.toLowerCase();
  if (m.includes('invalid login')) return 'E-mail ou senha incorretos.';
  if (m.includes('already registered')) return 'Esse e-mail já tem conta. Use "Entrar".';
  if (m.includes('password should be')) return 'A senha precisa ter pelo menos 6 caracteres.';
  if (m.includes('email not confirmed')) return 'Confirme seu e-mail pelo link que enviamos e tente de novo.';
  if (m.includes('network') || m.includes('fetch')) return 'Sem conexão com a internet.';
  return mensagem;
}

/** Conta do usuário (Supabase Auth). O app funciona sem conta; a conta só libera a parte social. */
export function ProvedorDeConta({ children }: { children: ReactNode }) {
  const { repo, versao } = useRepo();
  const [sessao, setSessao] = useState<Session | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSessao(data.session));
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => setSessao(s));
    return () => data.subscription.unsubscribe();
  }, []);

  // Publica o resumo para os amigos ao entrar e sempre que os dados mudam.
  useEffect(() => {
    if (sessao) publicarEmSegundoPlano(repo);
  }, [sessao, versao, repo]);

  const valor: ValorDaConta = {
    configurado: socialConfigurado,
    sessao,
    email: sessao?.user.email ?? null,
    entrar: async (email, senha) => {
      if (!supabase) throw new Error('Parte social não configurada.');
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
      if (error) throw new Error(traduzir(error.message));
    },
    cadastrar: async (email, senha) => {
      if (!supabase) throw new Error('Parte social não configurada.');
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password: senha });
      if (error) throw new Error(traduzir(error.message));
      return { precisaConfirmar: !data.session };
    },
    sair: async () => {
      await supabase?.auth.signOut();
    },
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useConta() {
  const c = useContext(Contexto);
  if (!c) throw new Error('useConta fora do ProvedorDeConta');
  return c;
}
