import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  // Limite maior: o teste do avatar 3D monta os modelos e pode passar de 5 s numa máquina ocupada.
  test: { include: ['tests/**/*.test.ts'], environment: 'node', testTimeout: 30000 },
});
