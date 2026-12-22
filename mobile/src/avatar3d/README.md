# Avatar 3D de progresso muscular

```tsx
const intensidades = useMemo(() => intensidadesDaSemana(sessoes, EXERCICIOS_POR_ID, agora), [sessoes, agora]);

<AvatarMuscular sexo={perfil.sexo} modo={modo} intensidades={intensidades}
  selecionado={musculo} onSelecionar={setMusculo} style={{ height: 470 }} />
{musculo && (
  <PainelDoMusculo nome={MUSCULOS_POR_ID.get(musculo)!.nome} agora={agora} modo={modo}
    progresso={progressoDoMusculo(musculo, sessoes, EXERCICIOS_POR_ID, agora)} />
)}
```

- **Dependência:** só `expo-gl`. O desenho é WebGL puro (`cena.ts`), sem biblioteca 3D.
- **Gestos:** arrastar na horizontal gira, pinça aproxima, toque seleciona. A rolagem vertical da tela continua funcionando.
- **Memorize `intensidades`:** um objeto novo a cada render faz o avatar redesenhar à toa.
- **Encoste o avatar nas bordas da tela** (margem negativa, se a tela tiver padding), porque aproximado ele passa da largura.
- **Fontes:** Nunito 600, 700, 800 e 900 precisam estar carregadas.
- **Cor:** a meta padrão é 10 séries efetivas por semana (`META_DE_SERIES`), ajustável por parâmetro.

## Modelos

`modelos/*.ts` são gerados; não edite à mão. Base: MakeHuman, licença [CC0](https://creativecommons.org/publicdomain/zero/1.0/),
que permite uso comercial sem crédito. Os recortes dos músculos, a cabeça e o cabelo são próprios.

Para gerar de novo, em `mobile/assets/avatar3d/gerador/`:

```bash
npm pack ara3d-data && tar xzf ara3d-data-*.tgz && mv package ara3d-data-tmp && mkdir ara3d-data && mv ara3d-data-tmp ara3d-data/package
pip install numpy scipy meshoptimizer
mkdir -p glb && python montar.py && python exportar.py ../../../src/avatar3d/modelos glb
```

Os contornos dos músculos ficam no dicionário `DEF`, em `gerar.py`. A pasta `glb/` recebe os mesmos bonecos com esqueleto, para animação.

## Testes

`avatar3d.test.ts` usa `node:test`: `npx esbuild src/avatar3d/avatar3d.test.ts --bundle --platform=node --outfile=/tmp/t.cjs && node --test /tmp/t.cjs`
