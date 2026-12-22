/** Ids iguais aos de domain/catalogo.ts e aos nomes das peças nos modelos. */
export const IDS_DE_MUSCULO = [
  'peito', 'costas', 'trapezio', 'ombros', 'biceps', 'triceps', 'antebracos', 'abdomen',
  'obliquos', 'lombar', 'gluteos', 'quadriceps', 'posteriores', 'adutores', 'panturrilhas',
] as const;

export type MusculoId = (typeof IDS_DE_MUSCULO)[number];

const CONJUNTO: ReadonlySet<string> = new Set(IDS_DE_MUSCULO);

export function ehMusculo(nome: string | null | undefined): nome is MusculoId {
  return !!nome && CONJUNTO.has(nome);
}
