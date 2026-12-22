// Gera src/mascote/svgs.ts e src/mascote/falas.ts a partir de assets/mascote/.
// Rode depois de trocar algum SVG ou fala: node scripts/gerar-mascote.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const raiz = new URL('..', import.meta.url).pathname;
const pasta = join(raiz, 'assets/mascote');
const svgs = {};
for (const personagem of ['franco', 'shake', 'tata']) {
  svgs[personagem] = {};
  for (const arq of readdirSync(join(pasta, personagem)).filter((a) => a.endsWith('.svg')).sort()) {
    const xml = readFileSync(join(pasta, personagem, arq), 'utf8')
      .replace(/<metadata[\s\S]*?<\/metadata>/g, '')
      .replace(/\s+xmlns:c2pa="[^"]*"/g, '')
      .replace(/>\s+</g, '><')
      .trim();
    svgs[personagem][arq.replace('.svg', '')] = xml;
  }
}
const aviso = '// Arquivo gerado por scripts/gerar-mascote.mjs. Não edite à mão.\n';
writeFileSync(join(raiz, 'src/mascote/svgs.ts'), `${aviso}export const SVGS: Record<string, Record<string, string>> = ${JSON.stringify(svgs)};\n`);
const falas = JSON.parse(readFileSync(join(pasta, 'falas.json'), 'utf8'));
writeFileSync(join(raiz, 'src/mascote/falas.ts'), `${aviso}export const FALAS = ${JSON.stringify(falas.personagens, null, 2)} as const;\n`);
console.log('ok', Object.fromEntries(Object.entries(svgs).map(([k, v]) => [k, Object.keys(v)])));
