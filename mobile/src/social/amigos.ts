import { supabase } from './supabase';

export interface PerfilPublico {
  id: string;
  nome: string;
  sexo: string | null;
  codigo: string;
  ofensiva: number;
  recorde: number;
  semana_meta: number;
  semana_concluidos: number;
  atualizado_em: string;
}

export interface SemanaPublica {
  chave: string;
  meta: number;
  concluidos: number;
}

export interface AtividadePublica {
  id: string;
  treino_nome: string;
  inicio: string;
  fim: string | null;
  series: number;
  efetivas: number;
  tonelagem: number;
  completa: boolean;
  musculos: string[];
}

function cliente() {
  if (!supabase) throw new Error('A parte social não está configurada.');
  return supabase;
}

export async function meuPerfil(): Promise<PerfilPublico | null> {
  const sb = cliente();
  const { data: s } = await sb.auth.getSession();
  if (!s.session) return null;
  const { data, error } = await sb.from('perfis').select('*').eq('id', s.session.user.id).maybeSingle();
  if (error) throw error;
  return data as PerfilPublico | null;
}

export async function listarAmigos(): Promise<PerfilPublico[]> {
  const sb = cliente();
  const { data: s } = await sb.auth.getSession();
  if (!s.session) return [];
  const { data: ids, error } = await sb.from('amizades').select('amigo_id').eq('usuario_id', s.session.user.id);
  if (error) throw error;
  if (!ids?.length) return [];
  const { data, error: e2 } = await sb
    .from('perfis')
    .select('*')
    .in('id', ids.map((i: { amigo_id: string }) => i.amigo_id));
  if (e2) throw e2;
  return ((data ?? []) as PerfilPublico[]).sort((a, b) => b.ofensiva - a.ofensiva || a.nome.localeCompare(b.nome));
}

export async function adicionarAmigo(codigo: string): Promise<PerfilPublico> {
  const { data, error } = await cliente().rpc('adicionar_amigo', { p_codigo: codigo });
  if (error) throw new Error(error.message);
  return data as PerfilPublico;
}

export async function removerAmigo(id: string): Promise<void> {
  const { error } = await cliente().rpc('remover_amigo', { p_amigo: id });
  if (error) throw new Error(error.message);
}

export async function detalhesDoAmigo(id: string) {
  const sb = cliente();
  const [perfil, semanas, atividades] = await Promise.all([
    sb.from('perfis').select('*').eq('id', id).maybeSingle(),
    sb.from('semanas').select('chave, meta, concluidos').eq('usuario_id', id).order('chave', { ascending: false }).limit(26),
    sb.from('atividades').select('*').eq('usuario_id', id).order('inicio', { ascending: false }).limit(10),
  ]);
  for (const r of [perfil, semanas, atividades]) if (r.error) throw r.error;
  return {
    perfil: perfil.data as PerfilPublico | null,
    semanas: (semanas.data ?? []) as SemanaPublica[],
    atividades: (atividades.data ?? []) as AtividadePublica[],
  };
}
