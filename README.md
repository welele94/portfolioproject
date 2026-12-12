# Portefólio 3D — Micael Santos

## Sobre o projeto

Quis criar um portefólio que fosse mais do que uma página com uma lista de trabalhos. A ideia foi construir um pequeno mundo que o visitante pudesse explorar e que representasse diferentes etapas do meu percurso pessoal, académico e profissional.

A casa representa o início do meu interesse pela programação, a Universidade Aberta o meu percurso académico, a Dachser o meu percurso profissional e o edifício dos Projetos reúne quatro trabalhos: Buddha Club, HuntRed, Help! e NextSeat. Cada espaço tem uma função na apresentação do portefólio.

## Como executar

É necessário um browser atual com suporte WebGL, Python 3 e ligação à Internet para carregar Three.js r160 através da CDN jsDelivr. Na pasta do projeto, executar:

```bash
python3 -m http.server 8000
```

Abrir http://localhost:8000/ no browser. Não abrir diretamente o ficheiro HTML. Recomenda-se um computador com teclado e rato.

## Controlos

- Vista aérea: arrastar o rato para rodar e usar a roda para aproximar.
- V: alternar entre vista aérea e primeira pessoa.
- Clicar no cenário: capturar o rato na primeira pessoa.
- WASD ou setas: andar; Shift: correr.
- E: interagir com personagens, entradas e exposições.
- R: reiniciar o percurso.
- Esc: libertar o rato ou fechar a interação.
- ?: consultar os controlos.

## Organização do código

O ponto de entrada é index.html. O módulo src/campus.js constrói e integra o mundo; navigation.js trata da navegação e colisões; materials.js e architecture.js apoiam a construção visual; interiors.js, projects-hall.js e exhibits.js organizam os interiores e exposições. Os restantes módulos incluem personagens, diálogos, fonte e experiências específicas.

## Destaques técnicos

### 1. Navegação e colisões

Onde experimentar: alternar para primeira pessoa com V e percorrer o campus, entrando nos edifícios.

A navegação foi programada em JavaScript sobre Three.js. A direção do movimento depende da orientação da câmara e a deslocação é calculada em função do tempo entre frames. O vetor de movimento é normalizado para evitar que andar na diagonal seja mais rápido. A caminhada usa 3,8 m/s virtuais e a corrida 6,2 m/s; são valores escolhidos para tornar a exploração menos demorada, não para simular rigorosamente a marcha humana.

A câmara fica a 1,68 m de altura e o visitante tem um raio de colisão de 0,32 m. As colisões são calculadas no plano XZ com obstáculos circulares e retangulares, incluindo retângulos orientados. Esta aproximação permite impedir a passagem por paredes e mobiliário sem recorrer a um motor de física completo. A escala e os percursos foram revistos durante os testes, porque inicialmente alguns objetos pareciam demasiado grandes.

### 2. Construção procedural do campus

Onde experimentar: vista aérea, seguida de exploração dos jardins, edifícios e zona logística.

Grande parte da geometria é construída por código, combinando primitivas, materiais e funções reutilizáveis. Foi adotada a referência de uma unidade por metro virtual para manter proporções coerentes. Por exemplo, a fonte tem 5 m de diâmetro e os bancos têm assentos a cerca de 45 cm do chão.

As árvores usam troncos cilíndricos e copas baseadas em icosaedros. Uma segunda variante deforma os vértices para criar uma copa mais larga e irregular. Na revisão final, aumentei a subdivisão de 2 para 4 e suavizei as normais dos vértices coincidentes nas copas deformadas, reduzindo o aspeto facetado. A colisão fica limitada ao tronco. As sebes foram retiradas por apresentarem juntas visíveis e as árvores foram reposicionadas para evitar interferências com os carros e edifícios.

### 3. Interação contextual e apresentação dos projetos

Onde experimentar: aproximar-se de uma entrada ou personagem e carregar em E; visitar o edifício dos Projetos.

Em vez de apresentar toda a informação de uma vez, o portefólio usa interações associadas à posição do visitante. O sistema procura a ação elegível mais próxima através da distância no plano XZ. O alcance das entradas é de 3,5 m e o das restantes interações gerais é de 2 m, permitindo identificar uma porta um pouco mais cedo sem tornar todas as ações disponíveis à distância.

Os projetos são apresentados através de ambientes relacionados com o seu conteúdo: uma discoteca para Buddha Club, um tabuleiro para HuntRed, um computador para Help! e uma experiência de cabine para NextSeat. A interface foi simplificada ao longo do desenvolvimento para deixar o cenário em destaque. As instruções essenciais continuam disponíveis na barra inferior e no menu de ajuda.

## Registo do processo

- Novembro: comecei por experimentar um avatar procedural e a ideia de uma sala de exposição. Optei depois por um campus com navegação em primeira pessoa, mantendo a vista aérea para orientação.
- Final de novembro: defini a planta, os caminhos e as dimensões. Os primeiros testes mostraram problemas de escala, que levaram à revisão dos bancos, portas e árvores.
- Início de dezembro: desenvolvi os interiores, personagens e exposições. Reorganizei o edifício dos Projetos para tornar a visita mais clara. Experimentei um modelo de avião completo, mas o resultado visual não justificava a complexidade; privilegiei a experiência de cabine.
- Revisão final: corrigi sobreposição de elementos, vegetação junto aos carros, sinalização e interface. Testei a exploração num computador de trabalho, tendo observado cerca de 49–50 FPS numa vista exigente antes das últimas alterações. Trata-se de uma observação pontual, não de um benchmark controlado.

O histórico de commits e o ROADMAP.md complementam este registo.

## Autoria e ferramentas

O conceito, a organização do espaço, a seleção dos projetos, as decisões de apresentação e os testes foram orientados por Micael Santos. Foi utilizada assistência de inteligência artificial (ChatGPT e Claude) na geração e revisão de código, propostas de implementação e correção de problemas. A implementação foi iterativa, com testes e alterações solicitadas pelo autor.

- Three.js r160, incluindo OrbitControls e BufferGeometryUtils: licença MIT; carregado por jsDelivr.
- JavaScript, HTML e CSS; Python 3 para servir os ficheiros localmente.
- Geometria, materiais e sinalização gerados por código no projeto.
- Imagens e logótipos na pasta images: recursos de apresentação dos projetos e marcas representadas. A proveniência, permissões e licenças individuais devem ser confirmadas pelo autor antes da entrega.

## Validação antes da entrega

Confirmar execução numa cópia limpa, identificação do papel desempenhado em cada projeto, proveniência dos recursos e gravação do vídeo de 60–90 segundos. A versão atual depende de Internet para carregar Three.js.
