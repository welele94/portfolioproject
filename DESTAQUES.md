# Destaques técnicos

### 1. Navegação e colisões

Onde experimentar: alternar para primeira pessoa com V e percorrer o campus, entrando nos edifícios.

A navegação foi programada em JavaScript sobre Three.js. A direção do movimento depende da orientação da câmara e a deslocação é calculada em função do tempo entre frames. O vetor de movimento é normalizado para evitar que andar na diagonal seja mais rápido. A caminhada usa 3,8 m/s virtuais e a corrida 6,2 m/s; são valores escolhidos para tornar a exploração menos demorada, não para simular rigorosamente a marcha humana.

A câmara fica a 1,68 m de altura e o visitante tem um raio de colisão de 0,32 m. As colisões são calculadas no plano XZ com obstáculos circulares e retangulares, incluindo retângulos orientados. Esta aproximação permite impedir a passagem por paredes e mobiliário sem recorrer a um motor de física completo. A escala e os percursos foram revistos durante os testes, porque inicialmente alguns objetos pareciam demasiado grandes.

### 2. Construção procedural do campus

Onde experimentar: vista aérea, seguida de exploração dos jardins, edifícios e zona logística.

Toda a geometria do cenário é construída por código, combinando primitivas, materiais e funções reutilizáveis. Foi adotada a referência de uma unidade por metro virtual para manter proporções coerentes. Por exemplo, a fonte tem 5 m de diâmetro e os bancos têm assentos a cerca de 45 cm do chão.

As árvores usam troncos cilíndricos e copas baseadas em icosaedros. Uma segunda variante deforma os vértices para criar uma copa mais larga e irregular. Na revisão final, aumentei a subdivisão de 2 para 4 e suavizei as normais dos vértices coincidentes nas copas deformadas, reduzindo o aspeto facetado. A colisão fica limitada ao tronco. As sebes foram retiradas por apresentarem juntas visíveis e as árvores foram reposicionadas para evitar interferências com os carros e edifícios.

### 3. Interação contextual e apresentação dos projetos

Onde experimentar: aproximar-se de uma entrada ou personagem e carregar em E; visitar o edifício dos Projetos.

Em vez de apresentar toda a informação de uma vez, o portefólio usa interações associadas à posição do visitante. O sistema procura a ação elegível mais próxima através da distância no plano XZ. O alcance das entradas é de 3,5 m e o das restantes interações gerais é de 2 m, permitindo identificar uma porta um pouco mais cedo sem tornar todas as ações disponíveis à distância.

Os projetos são apresentados através de ambientes relacionados com o seu conteúdo: uma discoteca para Buddha Club, um tabuleiro para HuntRed, um computador para Help! e uma experiência de cabine para NextSeat. A interface foi simplificada ao longo do desenvolvimento para deixar o cenário em destaque. As instruções essenciais continuam disponíveis na barra inferior e no menu de ajuda.
