export type Modo = 'escuro' | 'claro';

export interface PaletaDoAvatar {
  corpo: string;
  roupa: string;
  cabelo: string;
  /** Músculo com a meta atingida. */
  meta: string;
  contorno: string;
}

export const PALETA: Record<Modo, PaletaDoAvatar> = {
  escuro: { corpo: '#D0D1D6', roupa: '#2A2A2F', cabelo: '#4A3F3B', meta: '#FFD400', contorno: '#FFFFFF' },
  claro: { corpo: '#DDDEE3', roupa: '#2A2A2F', cabelo: '#4A3F3B', meta: '#FFD400', contorno: '#FFFFFF' },
};

export type Rgb = [number, number, number];

export function rgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Quanto de amarelo o músculo recebe (0 a 1). Qualquer treino já fica visivelmente diferente de zero. */
export function forcaDaCor(intensidade: number | undefined): number {
  const v = Math.min(1, Math.max(0, intensidade || 0));
  return v === 0 ? 0 : 0.25 + 0.75 * v;
}
