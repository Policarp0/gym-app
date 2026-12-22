import { DIA_MS, indiceDoDia, inicioDaSemana, somarSemanas } from './semana';

/**
 * Lembrete inteligente: avisa num dia em que os dias restantes da semana (sem contar hoje)
 * forem menores ou iguais aos treinos pendentes. Devolve o próximo momento, ou null se não há meta.
 *
 * Exemplo: 3 treinos, nenhum feito → primeiro aviso na quinta (restam sex, sáb, dom = 3).
 */
export function proximoLembrete(
  agora: number,
  meta: number,
  concluidosNaSemana: number,
  hora: number,
  minuto: number,
): number | null {
  if (meta <= 0) return null;

  const naSemana = (inicio: number, pendentes: number): number | null => {
    if (pendentes <= 0) return null;
    const primeiroDia = Math.max(0, 6 - pendentes); // dia em que restantes (6 - dia) <= pendentes
    for (let dia = primeiroDia; dia <= 6; dia++) {
      const d = new Date(inicio + dia * DIA_MS);
      d.setHours(hora, minuto, 0, 0);
      if (d.getTime() > agora) return d.getTime();
    }
    return null;
  };

  const inicio = inicioDaSemana(agora);
  const nesta = naSemana(inicio, meta - concluidosNaSemana);
  if (nesta !== null) return nesta;
  return naSemana(somarSemanas(inicio, 1), meta);
}

export function mensagemDoLembrete(pendentes: number, agora: number): { titulo: string; corpo: string } {
  const dia = indiceDoDia(agora);
  if (dia === 6) {
    return {
      titulo: 'Último dia da semana! 🔥',
      corpo: pendentes === 1 ? 'Falta 1 treino para salvar sua ofensiva. Bora?' : `Faltam ${pendentes} treinos. Ainda dá tempo de fazer pelo menos um!`,
    };
  }
  return {
    titulo: 'Sua semana está em risco 😬',
    corpo: `Faltam ${pendentes} ${pendentes === 1 ? 'treino' : 'treinos'} e a semana está acabando. Vamos treinar hoje?`,
  };
}
