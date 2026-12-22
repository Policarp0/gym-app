/**
 * Identidade visual do app: amarelo, preto e branco (escolha do Thiago em 22/12/2026).
 * Regra de leitura: amarelo só sobre preto; sobre amarelo ou branco, o texto é preto.
 * TODAS as cores e fontes ficam aqui, para trocar a paleta num lugar só.
 */
import type { CorDoTreino } from '@/domain/tipos';

const escuro = {
  fundo: '#0B0B0C',
  superficie: '#161618',
  superficie2: '#222225',
  borda: '#2E2E33',
  texto: '#FFFFFF',
  textoSecundario: '#A1A1AA',
  /** Texto sobre amarelo: sempre preto. */
  textoInverso: '#0B0B0C',
  branco: '#FFFFFF',
  brancoEscura: '#C9C9CF',

  primaria: '#FFD400',
  primariaEscura: '#B89600',
  primariaSuave: 'rgba(255,212,0,0.12)',
  /** Amarelo usado como cor de texto/ícone sobre o fundo (no modo claro vira preto, para ler). */
  primariaTexto: '#FFD400',
  destaque: '#FFD400',
  destaqueEscura: '#B89600',
  sucesso: '#22C55E',
  sucessoEscura: '#15803D',
  perigo: '#EF4444',
  perigoEscura: '#B91C1C',
  chama: '#FF9F0A',
    /** Músculo principal (agonista) e auxiliares (sinergistas): textos, pílulas e ilustrações. */
    agonista: '#FFD400',
    sinergista: '#FF9F0A',
  chamaEscura: '#B86E00',
  neutro: '#2E2E33',
  neutroEscura: '#1A1A1D',

  /** Cartão de contraste (branco no modo noturno, preto no modo claro). */
  inverso: '#FFFFFF',
  inversoSombra: '#C9C9CF',
  inversoTexto: '#0B0B0C',
  inversoTextoSecundario: '#55555C',
  inversoTrilho: '#E4E4E7',
  inversoVazio: '#F1F1F3',
};

export type Paleta = typeof escuro;

const claro: Paleta = {
  fundo: '#F4F4F5',
  superficie: '#FFFFFF',
  superficie2: '#ECECEF',
  borda: '#DADADF',
  texto: '#0B0B0C',
  textoSecundario: '#5F5F68',
  textoInverso: '#0B0B0C',
  branco: '#FFFFFF',
  brancoEscura: '#C9C9CF',

  primaria: '#FFD400',
  primariaEscura: '#B89600',
  primariaSuave: 'rgba(255,212,0,0.25)',
  primariaTexto: '#0B0B0C',
  destaque: '#FFD400',
  destaqueEscura: '#B89600',
  sucesso: '#16A34A',
  sucessoEscura: '#166534',
  perigo: '#DC2626',
  perigoEscura: '#991B1B',
  chama: '#F08C00',
    /** Músculo principal (agonista) e auxiliares (sinergistas): textos, pílulas e ilustrações. */
    agonista: '#FFD400',
    sinergista: '#FF9F0A',
  chamaEscura: '#A35F00',
  neutro: '#E4E4E7',
  neutroEscura: '#C4C4CA',

  inverso: '#0B0B0C',
  inversoSombra: '#000000',
  inversoTexto: '#FFFFFF',
  inversoTextoSecundario: '#A1A1AA',
  inversoTrilho: '#2E2E33',
  inversoVazio: '#222225',
};

export type ModoDoTema = 'escuro' | 'claro';
export const PALETAS: Record<ModoDoTema, Paleta> = { escuro, claro };

/**
 * Paleta ativa. É trocada inteira por aplicarModo(), e a árvore de telas é remontada,
 * então todo componente lê a cor certa na hora de desenhar.
 */
export const cores: Paleta = { ...escuro };
export let modoAtual: ModoDoTema = 'escuro';

export function aplicarModo(modo: ModoDoTema) {
  modoAtual = modo;
  Object.assign(cores, PALETAS[modo]);
}

export const coresDoTreino: Record<CorDoTreino, { cor: string; escura: string }> = {
  laranja: { cor: '#FF8A00', escura: '#B86200' },
  verde: { cor: '#2BD47D', escura: '#18904F' },
  azul: { cor: '#3D8BFF', escura: '#2160C2' },
  roxo: { cor: '#9B5CFF', escura: '#6A31C9' },
  rosa: { cor: '#FF4FA3', escura: '#C2276F' },
  turquesa: { cor: '#1FC8C8', escura: '#118C8C' },
};

export const CORES_DE_TREINO = Object.keys(coresDoTreino) as CorDoTreino[];

export const fontes = {
  titulo: 'BarlowCondensed_800ExtraBold',
  tituloItalico: 'BarlowCondensed_800ExtraBold_Italic',
  numero: 'BarlowCondensed_700Bold',
  corpo: 'Inter_500Medium',
  corpoForte: 'Inter_700Bold',
  corpoPesado: 'Inter_800ExtraBold',
} as const;

export const raio = { p: 10, m: 16, g: 22, total: 999 } as const;
export const espaco = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;
