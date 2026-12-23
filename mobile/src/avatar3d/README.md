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

- **Dependências:** `expo-gl` e `expo-asset` (que lê as texturas). O desenho é WebGL puro (`cena.ts`), sem biblioteca 3D.
- **Gestos:** arrastar na horizontal gira, pinça aproxima, toque seleciona. A rolagem vertical da tela continua funcionando.
- **Memorize `intensidades`:** um objeto novo a cada render faz o avatar redesenhar à toa.
- **Encoste o avatar nas bordas da tela** (margem negativa, se a tela tiver padding), porque aproximado ele passa da largura.
- **Fontes:** usa Inter e Barlow Condensed, já carregadas pelo app.
- **Cor:** a meta padrão é 10 séries efetivas por semana (`META_DE_SERIES`), ajustável por parâmetro.

## Modelos

São dois corpos, homem e mulher. Cada um tem a malha (`modelos/*.ts`) e três texturas (`assets/avatar3d/texturas/`):

- `-relevo.jpg`: direção da superfície em cada ponto, com fibras e sulcos entre os músculos.
- `-luz.jpg`: vermelho = claro e escuro, verde = roupa, azul = fibras. As cores vêm do código (`cores.ts`), não da imagem.
- `-cabeca.png`: cabelo, olhos, sobrancelhas e cílios.

Tudo isso é gerado; não edite à mão. Base: MakeHuman, incluindo cabelos, olhos e pele, licença
[CC0](https://creativecommons.org/publicdomain/zero/1.0/), que permite uso comercial sem crédito. O recorte e o relevo dos músculos são próprios.

Para gerar de novo, em `mobile/assets/avatar3d/gerador/`:

```bash
npm pack ara3d-data && mkdir -p ara3d-data && tar xzf ara3d-data-*.tgz -C ara3d-data
pip install numpy scipy pillow meshoptimizer bpy
python real.py male female                       # texturas e relevo
python ao.py male && python ao.py female         # sombras entre as dobras, feitas no Blender
python real.py male female                       # de novo, agora com as sombras
python exportar.py ../../../src/avatar3d/modelos ../texturas glb
```

Os contornos dos músculos ficam no dicionário `DEF`, em `gerar.py`; o rosto, em `ROSTO`, em `real.py`.
A pasta `glb/` recebe os mesmos bonecos com esqueleto, para animação.

## Testes

`npm test` roda `tests/avatar3d.test.ts`.
