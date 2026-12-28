// Tudo o que o site mostra sobre cada obra está aqui: textos, ficha técnica e
// os ajustes da cena 3D. Para mudar um texto, edite só este arquivo.
//
// paradas[].foco  -> ponto da pintura para onde a câmera olha: [horizontal, vertical],
//                    de 0 a 1, a partir do canto superior esquerdo
// paradas[].prof  -> distância desse ponto dentro da cena (0 = na tela, 1 = o mais longe)
// paradas[].zoom  -> 1 mostra a pintura inteira; quanto menor, mais perto
// cena            -> ajustes do 3D (veja src/cena/Quadro.jsx)

export const obras = [
  {
    id: 'autorretrato',
    titulo: 'Autorretrato',
    curto: 'Autorretrato',
    ano: '1887',
    local: 'Paris, 1887',
    chamada: 'Quem foi Van Gogh?',
    alt: 'Autorretrato de Vincent van Gogh: rosto de barba ruiva e olhos verdes, paletó escuro, sobre um fundo azul-esverdeado de pinceladas curtas.',
    texto: [
      'O homem de barba ruiva que encara você é Vincent van Gogh, pintado por ele mesmo. Nasceu em 30 de março de 1853, em Zundert, nos Países Baixos, e só decidiu ser artista por volta dos 27 anos.',
      'Em Paris, sem dinheiro para pagar modelos, virou o seu próprio: fez mais de vinte autorretratos em dois anos. Este é quase do tamanho de uma folha A3 e já traz as cores fortes e as pinceladas marcantes que fariam dele um dos maiores nomes do Pós-Impressionismo.',
    ],
    ficha: { tecnica: 'Óleo sobre cartão', medidas: '41 × 32,5 cm', acervo: 'Art Institute of Chicago' },
    paradas: [
      {
        titulo: 'Os olhos',
        texto: 'São verdes e não desviam. Mexa-se um pouco: eles vão junto. Em 1885, ele tinha escrito ao irmão Theo:',
        citacao: 'Prefiro pintar os olhos das pessoas a pintar catedrais, porque há nos olhos algo que não há na catedral.',
        foco: [0.42, 0.365], prof: 0.22, zoom: 0.92, lado: 'direita',
      },
      {
        titulo: 'O fundo',
        texto: 'Nada aqui é liso. O fundo é feito de centenas de toques soltos, laranja sobre azul, vermelho sobre verde. Ele tinha visto os pontos de Seurat em Paris e trocou o cálculo pelo gesto: cada toque tem direção, como limalha de ferro em volta de um ímã.',
        foco: [0.2, 0.2], prof: 0.9, zoom: 0.8, lado: 'direita',
      },
      {
        titulo: 'A barba',
        texto: 'De longe, ela é ruiva. De perto, se desfaz em laranja, vermelho e amarelo, encostados no verde e no azul do fundo. Cores opostas, lado a lado, se acendem. É a descoberta que ele vai levar para o sul, para os girassóis e para as noites.',
        foco: [0.44, 0.58], prof: 0.24, zoom: 0.72, lado: 'esquerda',
      },
    ],
    cena: {
      tamanho: [0.325, 0.41], profundidade: 0.2, contorno: [0.03, 0.25], parede: '#16302f',
      tracos: { comprimento: 0.03, largura: 0.0085, relevo: 0.0028, percurso: 0.02 },
      vento: [0, 0, 0, 0], moldura: 'perolas',
    },
  },
  {
    id: 'girassois',
    titulo: 'Girassóis',
    curto: 'Girassóis',
    ano: '1888',
    local: 'Arles, agosto de 1888',
    chamada: 'Girassóis',
    alt: 'Girassóis, de Van Gogh: quinze girassóis em um vaso amarelo, sobre uma mesa amarela, diante de uma parede amarelo-clara.',
    texto: [
      'Sinta o calor antes de reparar nas flores. Quase tudo aqui é amarelo: a parede, a mesa, o vaso, as pétalas. Van Gogh apostou que dava para fazer luz com uma cor só.',
      'Ele pintou as quatro primeiras versões em uma semana, correndo contra as flores, que murchavam depressa. Eram um gesto de boas-vindas: iam decorar o quarto que o pintor Paul Gauguin ocuparia na Casa Amarela.',
    ],
    ficha: { tecnica: 'Óleo sobre tela', medidas: '92,1 × 73 cm', acervo: 'National Gallery, Londres' },
    paradas: [
      {
        titulo: 'Quinze flores, uma vida inteira',
        texto: 'Um girassol ainda é botão, sete estão abertos e sete já perderam as pétalas e viraram semente. No mesmo vaso, ele pôs o começo, o meio e o fim.',
        foco: [0.5, 0.26], prof: 0.3, zoom: 1, lado: 'direita',
      },
      {
        titulo: 'A tinta tem altura',
        texto: 'A tinta é tão grossa que faz relevo: toques pequenos, empilhados, imitam a aspereza das sementes. Ele contou a Theo como trabalhava naqueles dias:',
        citacao: 'Estou pintando com o entusiasmo de um marselhês comendo bouillabaisse.',
        foco: [0.5, 0.585], prof: 0.05, zoom: 0.62, lado: 'esquerda',
      },
      {
        titulo: '“Vincent”',
        texto: 'No vaso, só o primeiro nome. Assinava assim porque pouca gente conseguia pronunciar “Van Gogh”. Repare na linha azul ao longo da mesa: um único fio de cor fria, que faz todo o amarelo parecer mais quente.',
        foco: [0.44, 0.8], prof: 0.2, zoom: 0.78, lado: 'direita',
      },
    ],
    cena: {
      tamanho: [0.73, 0.921], profundidade: 0.36, contorno: [0.07, 0.25], parede: '#3b2a17',
      tracos: { comprimento: 0.036, largura: 0.0085, relevo: 0.005, percurso: 0 },
      vento: [0.006, 0.36, 1.5, 1], moldura: 'ondulada',
    },
  },
  {
    id: 'noite-rodano',
    titulo: 'Noite Estrelada sobre o Ródano',
    curto: 'Sobre o Ródano',
    ano: '1888',
    local: 'Arles, setembro de 1888',
    chamada: 'Noite Estrelada sobre o Ródano',
    alt: 'Noite Estrelada sobre o Ródano, de Van Gogh: estrelas sobre o rio à noite, luzes da cidade refletidas na água e um casal na margem.',
    texto: [
      'Pare na margem e deixe os olhos se acostumarem ao escuro. Van Gogh saiu à noite, andou poucos minutos desde a Casa Amarela até o rio e pintou ali mesmo, sob um lampião a gás.',
      'Naquele mês, tinha escrito à irmã Willemien que a noite muitas vezes lhe parecia “ainda mais ricamente colorida que o dia”. Aqui está a prova: a escuridão dele é feita de azuis, verdes e violetas.',
    ],
    ficha: { tecnica: 'Óleo sobre tela', medidas: '72,5 × 92 cm', acervo: 'Musée d’Orsay, Paris' },
    paradas: [
      {
        titulo: 'A Ursa Maior',
        texto: 'Sete estrelas desenham a Ursa Maior. Só que ela não estava ali: daquela margem o olhar aponta para o sudoeste, e a constelação fica ao norte. Ele trouxe para o quadro as estrelas que queria.',
        foco: [0.49, 0.19], prof: 0.68, zoom: 0.86, lado: 'baixo', destaque: 'constelacao',
      },
      {
        titulo: 'O gás e a água',
        texto: 'Cada lampião da cidade vira uma coluna de luz no rio. Para Theo, ele descreveu as cores como quem passa uma receita:',
        citacao: 'O gás é amarelo, e seus reflexos são ouro-ruivo e descem até o bronze-verde.',
        foco: [0.47, 0.56], prof: 0.62, zoom: 0.66, lado: 'direita',
      },
      {
        titulo: 'Os namorados',
        texto: 'No canto, quase escondidos, dois namorados de braços dados. Têm a altura de uma caneta, mas mudam tudo: a noite deixa de ser paisagem e vira companhia.',
        foco: [0.77, 0.87], prof: 0.08, zoom: 0.5, lado: 'esquerda',
      },
    ],
    cena: {
      tamanho: [0.92, 0.711], profundidade: 1.65, contorno: [0.39, 0.47], parede: '#13233a',
      tracos: { comprimento: 0.042, largura: 0.0075, relevo: 0.007, percurso: 0.022 },
      vento: [0, 0, 0, 0], moldura: 'folhas',
      // as sete estrelas da Ursa Maior, na ordem em que a linha é riscada: [horizontal, vertical]
      constelacao: [[0.264, 0.163], [0.388, 0.123], [0.478, 0.135], [0.554, 0.168], [0.62, 0.23], [0.688, 0.205], [0.68, 0.125], [0.554, 0.168]],
    },
  },
  {
    id: 'noite-estrelada',
    titulo: 'A Noite Estrelada',
    curto: 'A Noite Estrelada',
    ano: '1889',
    local: 'Saint-Rémy-de-Provence, junho de 1889',
    chamada: 'A Noite Estrelada',
    alt: 'A Noite Estrelada, de Van Gogh: céu azul com redemoinhos, estrelas e lua amarelas, um cipreste escuro à esquerda e uma vila ao pé das colinas.',
    texto: [
      'Olhe para este céu: não é apenas tinta, é puro movimento. Van Gogh estava internado, por vontade própria, no hospício de Saint-Rémy, e via o nascente pela janela gradeada do quarto. De dia, no ateliê do térreo, juntou o que tinha visto, o que lembrava e o que inventou.',
    ],
    citacao: 'Esta manhã vi o campo da minha janela muito antes do nascer do sol, com nada além da estrela da manhã, que parecia muito grande.',
    ficha: { tecnica: 'Óleo sobre tela', medidas: '73,7 × 92,1 cm', acervo: 'MoMA, Nova York' },
    paradas: [
      {
        titulo: 'O cipreste',
        texto: 'Escuro, ele liga a terra ao céu como uma chama silenciosa. Na vida real, os ciprestes ficavam longe, para lá do muro. Van Gogh puxou um deles para tão perto que quase encosta em você.',
        foco: [0.21, 0.4], prof: 0.06, zoom: 0.84, lado: 'direita',
      },
      {
        titulo: 'A estrela da manhã',
        texto: 'A mais brilhante, logo à direita do cipreste, é Vênus. Naquela primavera ela aparecia mesmo antes do amanhecer, quase no auge do brilho. Já a lua não bate com o céu real: essa ele inventou.',
        foco: [0.354, 0.533], prof: 0.86, zoom: 0.62, lado: 'direita',
      },
      {
        titulo: 'Os redemoinhos',
        texto: 'Escolha uma pincelada e siga com os olhos. Cada uma tem começo, direção e fim, e todas são arrastadas pelas duas espirais no meio do céu. É assim que a tinta parada parece girar.',
        foco: [0.55, 0.36], prof: 0.86, zoom: 0.66, lado: 'esquerda',
      },
      {
        titulo: 'A vila',
        texto: 'Embaixo, as casas dormem com as luzes acesas. Da janela do quarto essa vila não aparecia: ele a acrescentou. A torre fina da igreja lembra mais as da Holanda, onde nasceu, do que as da Provença.',
        foco: [0.6, 0.8], prof: 0.42, zoom: 0.6, lado: 'esquerda',
      },
    ],
    cena: {
      tamanho: [0.921, 0.737], profundidade: 1.55, contorno: [0.22, 0.36], parede: '#1a2145',
      tracos: { comprimento: 0.05, largura: 0.0078, relevo: 0.008, percurso: 0.05 },
      vento: [0.007, 0.05, 1.7, 0.47], moldura: 'nogueira',
    },
  },
]

export const porId = Object.fromEntries(obras.map((o) => [o.id, o]))
export const arquivo = (id, nome) => `${import.meta.env.BASE_URL}obras/${id}/${nome}.webp`
