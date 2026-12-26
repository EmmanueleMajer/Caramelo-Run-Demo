CARAMELO | biblioteca leve de detalhe CC0 1.0 (Poly Haven)
Licença: https://polyhaven.com/en/license ; URL de cada ativo e MD5 oficial + SHA do original no manifesto.
Todos os mapas 1024². Ativos originais previamente verificados; nenhuma imagem de GTA ou de outros jogos.
rock_01: utilizar como microdetail secundário sobre o mosaico original, NÃO substituir desenho preto/branco; textura 0,45–0,75m por repetição, normal strength 0,18–0,35.
aerial_beach_01: areia seca, repetir 1,5–2,5m, detalhe normal em 0,20–0,30m por repetição.
damp_beach_sand: faixa molhada conforme distância ao mar, mesclar 0–1 em 2–4m de largura; roughness menor junto à borda, não pintar uma faixa preta reta.
Difusão sRGB; normal GL (+Y), roughness e height devem usar espaço linear/non-color. Height é opcional; desktop parallax discreto, mobile normalMap sem deslocamento. Não carregar 12 mapas simultaneamente se memória limitada; escolha diff+normal+rough do conjunto corrente; reusar tiles e lazy-load por nível. Texturas JPEG/PNG 1K; upload GPU depende de compressão/formato.
Geometria de jogo: preservar calcada física apenas perto (4–8m) ou normal bake; 5–8cm por pedra, joints de 3–5mm, mapa PBR original. Não importar malha cinematográfica 1,12M vértices no celular. Anisotropia 8x ou máxima suportada, mipmaps.
Água: espraiamento contínuo, edge a nível da areia, espumas em bandas irregulares e alpha. Câmera baixa 0,65–0,85m primeira pessoa ou 1,1–1,4m follow, FOV 65–75°, sem renderizar música.
