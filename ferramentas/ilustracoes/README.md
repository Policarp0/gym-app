# Ilustrações dos exercícios

Gera o catálogo e as ilustrações do app com o mesmo boneco 3D da aba Progresso.

- `catalogo.txt`: fonte dos dados (nome, equipamento, agonistas, sinergistas e passos). `gera_ts.py <saida.ts>` cria `mobile/src/catalogo/exercicios.ts`.
- `confere.py`: compara os músculos com a base free-exercise-db (domínio público, Unlicense).
- `importa.py`: lê os `.glb` do avatar e grava `dados/*.npz`.
- `rig.py`: cinemática do boneco. `kit.py`: aparelhos e ajudantes de pose. `ex_a.py` a `ex_d.py`: movimento de cada exercício em função de `t` (0 = início, 1 = fim).
- `scene.py`, `render.py`, `folha.py`: cena e render no Blender (`pip install bpy scipy pillow`).
- `chk.py <sexo>`: acusa mão ou pé fora de alcance e corpo abaixo do chão, sem renderizar.
- `anima.py`, `codifica.py`, `gera_imagens.py`: quadros de cada exercício, WebP animado e `mobile/src/catalogo/imagens.ts`.

```
python importa.py
for p in 0 1 2 3; do SEXO=masculino python anima.py /tmp/quadros 9 $p 4 & done; wait
python codifica.py /tmp/quadros/masculino ../../mobile/assets/exercicios/masculino 512 35
python gera_imagens.py ../..
```

O boneco vem do MakeHuman (CC0). Os aparelhos são modelados aqui. Nenhuma imagem de terceiros é usada.
