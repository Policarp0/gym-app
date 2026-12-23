export type Modo = 'escuro' | 'claro';

export interface PaletaDoAvatar {
  semTreino: string;
  meta: string;
  contorno: string;
  corpo: string;
  short: string;
  cabelo: string;
  rosto: string;
}

export const PALETA: Record<Modo, PaletaDoAvatar> = {
  escuro: { semTreino: '#4A4A52', meta: '#FFD400', contorno: '#FFFFFF', corpo: '#A1A1AA', short: '#222225', cabelo: '#2E2E33', rosto: '#0B0B0C' },
  claro: { semTreino: '#B9B9C1', meta: '#FFD400', contorno: '#0B0B0C', corpo: '#ECECEF', short: '#3A3A40', cabelo: '#2E2E33', rosto: '#0B0B0C' },
};

export type Rgb = [number, number, number];

export function rgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Escala de calor de um tom só: sem treino → meta. Qualquer treino já fica visivelmente diferente de zero. */
export function corDaIntensidade(intensidade: number, paleta: PaletaDoAvatar): Rgb {
  const v = Math.min(1, Math.max(0, intensidade || 0));
  const t = v === 0 ? 0 : 0.18 + 0.82 * v;
  const a = rgb(paleta.semTreino);
  const b = rgb(paleta.meta);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
