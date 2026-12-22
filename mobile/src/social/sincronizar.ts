import type { Repositorio } from '@/data/repositorio';
import { EXERCICIOS_POR_ID } from '@/domain/catalogo';
import { statusDaSemana } from '@/domain/progresso';
import { estaCompleta, serieEhEfetiva, tonelagemDaSessao, totalDeSeries } from '@/domain/sessao';
import { DIA_MS, fimDaSemana, inicioDaSemana } from '@/domain/semana';
import { volumePorMusculo } from '@/domain/volume';

import { supabase } from './supabase';

/**
 * Publica o resumo que os amigos podem ver (perfil, semanas e treinos finalizados).
 * Os dados completos continuam só no celular. Se estiver sem internet, tenta de novo depois.
 */
export async function publicarResumo(repo: Repositorio, agora = Date.now()): Promise<void> {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  const usuario = data.session?.user;
  if (!usuario) return;

  const [nome, sexo, ofensiva, resultados, treinos, sessoesDaSemana, recentes] = await Promise.all([
    repo.config('nome'),
    repo.config('sexo'),
    repo.ofensiva(agora),
    repo.resultadosDasSemanas(),
    repo.treinos(),
    repo.sessoesEntre(inicioDaSemana(agora), fimDaSemana(agora)),
    repo.sessoesEntre(agora - 60 * DIA_MS, agora + DIA_MS),
  ]);
  const semana = statusDaSemana(treinos, sessoesDaSemana, agora);

  const { error: erroPerfil } = await supabase.from('perfis').upsert({
    id: usuario.id,
    nome: nome ?? 'Atleta',
    sexo,
    ofensiva: ofensiva.atual,
    recorde: ofensiva.recorde,
    semana_meta: semana.meta,
    semana_concluidos: semana.concluidos,
    atualizado_em: new Date(agora).toISOString(),
  });
  if (erroPerfil) throw erroPerfil;

  if (resultados.length) {
    const { error } = await supabase
      .from('semanas')
      .upsert(resultados.map((r) => ({ usuario_id: usuario.id, chave: r.chave, meta: r.meta, concluidos: r.concluidos })));
    if (error) throw error;
  }

  const finalizadas = recentes.filter((s) => s.fim !== null && totalDeSeries(s) > 0);
  if (finalizadas.length) {
    const { error } = await supabase.from('atividades').upsert(
      finalizadas.map((s) => {
        const volume = [...volumePorMusculo([s], EXERCICIOS_POR_ID).values()].sort((a, b) => b.seriesEfetivas - a.seriesEfetivas);
        return {
          id: s.id,
          usuario_id: usuario.id,
          treino_nome: s.treinoNome,
          inicio: new Date(s.inicio).toISOString(),
          fim: s.fim ? new Date(s.fim).toISOString() : null,
          series: totalDeSeries(s),
          efetivas: s.exercicios.reduce((t, e) => t + e.series.filter(serieEhEfetiva).length, 0),
          tonelagem: Math.round(tonelagemDaSessao(s)),
          completa: estaCompleta(s),
          musculos: volume.slice(0, 4).map((v) => v.musculoId),
        };
      }),
    );
    if (error) throw error;
  }
}

/** Tenta publicar sem atrapalhar a tela (ignora falta de internet). */
export function publicarEmSegundoPlano(repo: Repositorio) {
  publicarResumo(repo).catch(() => undefined);
}
