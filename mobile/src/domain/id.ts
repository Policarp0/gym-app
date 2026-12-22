/**
 * Gera identificadores UUID versão 7 (ADR 8): os primeiros 48 bits são o horário
 * de criação, o resto é aleatório. Únicos sem precisar de servidor e ordenados no tempo.
 */

type FonteAleatoria = (bytes: Uint8Array) => void;

let fonte: FonteAleatoria = (bytes) => {
  const c = (globalThis as { crypto?: { getRandomValues?: (b: Uint8Array) => Uint8Array } }).crypto;
  if (c?.getRandomValues) {
    c.getRandomValues(bytes);
    return;
  }
  for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
};

/** Permite trocar a fonte de aleatoriedade (ex.: expo-crypto no celular). */
export function definirFonteAleatoria(f: FonteAleatoria) {
  fonte = f;
}

export function novoId(agora: number = Date.now()): string {
  const bytes = new Uint8Array(16);
  fonte(bytes);
  let ms = agora;
  for (let i = 5; i >= 0; i--) {
    bytes[i] = ms % 256;
    ms = Math.floor(ms / 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x70; // versão 7
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variante RFC 4122
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
