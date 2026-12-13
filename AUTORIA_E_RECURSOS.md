# Autoria e recursos

## Autoria e decisões de desenvolvimento

Este projeto foi desenvolvido por mim, Micael Santos, e representa uma parte da história da minha vida. Através de um campus virtual interativo, procurei representar o meu percurso pessoal, académico e profissional, bem como os projetos que fui desenvolvendo ao longo desse percurso.

Durante o desenvolvimento foram utilizados ChatGPT e Claude como ferramentas de apoio à geração e revisão de código, à implementação de funcionalidades e geometria e à resolução de problemas técnicos.

O meu contributo consistiu na definição do conceito, desenho da planta, seleção dos projetos, organização narrativa, definição dos requisitos, avaliação visual e funcional das implementações e orientação das revisões. O desenvolvimento foi iterativo: testei as propostas no navegador, identifiquei problemas e solicitei alterações em função dos resultados.

Por exemplo, a perspetiva em primeira pessoa revelou desproporções entre o visitante e o mobiliário. A revisão das dimensões procurou estabelecer uma escala coerente com a altura da câmara. Identifiquei também superfícies sobrepostas, vegetação a atravessar edifícios e problemas na legibilidade da sinalização. A sobreposição de superfícies pode provocar z-fighting quando o buffer de profundidade não consegue distingui-las de forma estável. A revisão geométrica procurou eliminar essas situações, em vez de apenas esconder os sintomas.

Na apresentação do NextSeat, avaliei a tentativa de representar um avião completo e optei por privilegiar a experiência de cabine, mais adequada à comunicação do projeto. Na avaliação do desempenho, observei os FPS e as chamadas de desenho para compreender o custo da cena, sem tratar observações pontuais como medições controladas.

Os ficheiros PROCESSO.md e DESTAQUES.md complementam esta declaração, documentando decisões, alternativas e fundamentos técnicos. O histórico Git regista a evolução da implementação.

## Recursos

- Three.js 0.160.0 (https://github.com/mrdoob/three.js), licença MIT, incluindo os módulos OrbitControls e BufferGeometryUtils (mergeGeometries). A versão original carrega a biblioteca via jsDelivr; a versão autónoma incorpora-a no HTML.
- esbuild 0.25.12 (https://github.com/evanw/esbuild), licença MIT: dependência de desenvolvimento utilizada para agregar os módulos JavaScript e produzir o HTML autónomo. O script build-offline.mjs incorpora as imagens como data URLs e copia a licença do Three.js para dist/THREE-LICENSE.txt.
- JavaScript, HTML, CSS e WebGL: tecnologias de execução no navegador. Python 3: servidor HTTP local para a versão original. Node.js e npm: ferramentas de preparação da versão autónoma.
- Geometria, materiais e sinalização construídos proceduralmente no código do projeto.
- Imagens de apresentação: capturas de ecrã dos próprios projetos, fornecidas pelo autor. Não foram utilizados logótipos institucionais externos, segundo a confirmação do autor.

A autoria deste portefólio distingue-se da autoria dos projetos nele apresentados. O contributo individual em eventuais projetos de equipa deve ser identificado sem atribuir ao autor trabalho de outros participantes.
