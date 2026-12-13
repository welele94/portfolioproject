# Autoria e recursos

## Contributo individual e utilização de inteligência artificial

O portefólio foi desenvolvido por Micael Santos com assistência do ChatGPT e do Claude na geração e revisão de código, exploração de alternativas técnicas e resolução de problemas. A assistência não se limitou à correção de sintaxe: abrangeu também propostas de implementação de funcionalidades e geometria.

O meu contributo consistiu na definição do conceito, desenho da planta, seleção dos projetos, organização narrativa, definição dos requisitos, avaliação visual e funcional das implementações e orientação das revisões. O desenvolvimento foi iterativo: testei as propostas no navegador, identifiquei problemas e solicitei alterações em função dos resultados.

Por exemplo, a perspetiva em primeira pessoa revelou desproporções entre o visitante e o mobiliário. A revisão das dimensões procurou estabelecer uma escala coerente com a altura da câmara. Identifiquei também superfícies sobrepostas, vegetação a atravessar edifícios e problemas na legibilidade da sinalização. A sobreposição de superfícies pode provocar z-fighting quando o buffer de profundidade não consegue distingui-las de forma estável. A revisão geométrica procurou eliminar essas situações, em vez de apenas esconder os sintomas.

Na apresentação do NextSeat, avaliei a tentativa de representar um avião completo e optei por privilegiar a experiência de cabine, mais adequada à comunicação do projeto. Na avaliação do desempenho, observei os FPS e as chamadas de desenho para compreender o custo da cena, sem tratar observações pontuais como medições controladas.

Os ficheiros PROCESSO.md e DESTAQUES.md complementam esta declaração, documentando decisões, alternativas e fundamentos técnicos. O histórico Git regista a evolução da implementação.

## Recursos

- Three.js r160, incluindo OrbitControls e BufferGeometryUtils: licença MIT; carregado por jsDelivr na versão de desenvolvimento.
- JavaScript, HTML e CSS; Python 3 para servir os ficheiros localmente.
- Geometria, materiais e sinalização gerados por código com assistência de IA.
- Imagens de apresentação: capturas de ecrã dos próprios projetos, fornecidas pelo autor. Não foram utilizados logótipos institucionais externos, segundo a confirmação do autor.

A autoria deste portefólio distingue-se da autoria dos projetos nele apresentados. O contributo individual em eventuais projetos de equipa deve ser identificado sem atribuir ao autor trabalho de outros participantes.
