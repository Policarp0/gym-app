/**
 * Semana calculada a partir da data (ADR 5). A semana começa na segunda-feira, 00:00, horário local.
 */

const DIA_MS = 24 * 60 * 60 * 1000;

export function inicioDaSemana(data: number): number {
  const d = new Date(data);
  d.setHours(0, 0, 0, 0);
  const diaDaSemana = (d.getDay() + 6) % 7; // segunda = 0 ... domingo = 6
  d.setDate(d.getDate() - diaDaSemana);
  return d.getTime();
}

export function fimDaSemana(data: number): number {
  const d = new Date(inicioDaSemana(data));
  d.setDate(d.getDate() + 7);
  return d.getTime(); // exclusivo
}

/** Chave da semana no formato AAAA-MM-DD (data da segunda-feira). */
export function chaveDaSemana(data: number): string {
  const d = new Date(inicioDaSemana(data));
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function dataDaChave(chave: string): number {
  const [a, m, d] = chave.split('-').map(Number);
  return new Date(a, m - 1, d).getTime();
}

export function somarSemanas(data: number, semanas: number): number {
  const d = new Date(inicioDaSemana(data));
  d.setDate(d.getDate() + semanas * 7);
  return d.getTime();
}

export function mesmaSemana(a: number, b: number): boolean {
  return inicioDaSemana(a) === inicioDaSemana(b);
}

/** Índice do dia na semana: segunda = 0 ... domingo = 6. */
export function indiceDoDia(data: number): number {
  return (new Date(data).getDay() + 6) % 7;
}

/** Dias que ainda restam na semana, sem contar hoje (sexta → 2: sábado e domingo). */
export function diasRestantes(agora: number): number {
  return 6 - indiceDoDia(agora);
}

export { DIA_MS };
