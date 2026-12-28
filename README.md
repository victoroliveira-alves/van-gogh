# Van Gogh — sua história

Quatro pinturas de Vincent van Gogh em 3D, dentro de uma galeria. O site abre *dentro* de A Noite Estrelada; rolando a página, a câmera sai do quadro, caminha pela sala e entra em cada obra.

Feito com React, Tailwind CSS e Three.js (React Three Fiber).

## Rodar

Precisa do [Node.js](https://nodejs.org) 22.12 ou mais novo.

```bash
npm install     # só na primeira vez
npm run dev     # abre em http://localhost:5173
```

Abrir o `index.html` com dois cliques não funciona mais: o site precisa do servidor acima ou da versão pronta.

## Publicar

```bash
npm run build   # cria a pasta dist/
npm run preview # confere o resultado antes de publicar
```

Publique o **conteúdo da pasta `dist/`**. Os caminhos são relativos, então funciona em qualquer endereço, inclusive no GitHub Pages.

## Mudar o conteúdo

| Quero mudar | Arquivo |
| --- | --- |
| Textos, ficha técnica e detalhes de cada obra | `src/dados/obras.js` |
| Biografia e linha do tempo | `src/dados/vida.js` |
| Cores e fontes | `src/index.css` |
| Caminho da câmera | `src/cena/trilho.js` |
| Molduras | `src/cena/moldura.js` |

## Como o 3D funciona

Cada pintura tem uma pasta em `public/obras/` com estas imagens:

| Imagem | O que é |
| --- | --- |
| `cor` | a pintura original em alta resolução |
| `media`, `mini` | versões menores, para carregar rápido e para quem não tem 3D |
| `fundo` | o que ficaria atrás do primeiro plano (o céu atrás do cipreste, por exemplo), reconstruído com pinceladas do próprio quadro |
| `mapa` | a distância de cada ponto e o contorno do primeiro plano |
| `tracos` | a direção das pinceladas |
| `fluxo` | por onde a tinta se move e o que cintila |

As pinceladas soltas são fitas com relevo que usam a tinta da própria pintura e seguem a direção que Van Gogh deu a elas.

Se o computador não acompanha, a cena reduz a qualidade sozinha. Quem pede menos movimento no sistema vê as obras paradas, e quem não tem WebGL vê as pinturas em imagem.

## Créditos

Pinturas em domínio público: Art Institute of Chicago (Autorretrato, 1887), National Gallery, Londres (Girassóis, 1888), Musée d'Orsay (Noite Estrelada sobre o Ródano, 1888) e MoMA (A Noite Estrelada, 1889), via Wikimedia Commons. Cartas: [vangoghletters.org](https://vangoghletters.org).
