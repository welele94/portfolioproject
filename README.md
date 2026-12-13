# Portefólio 3D — Micael Santos

## Sobre o projeto

Quis criar um portefólio que fosse mais do que uma página com uma lista de trabalhos. A ideia foi construir um pequeno mundo que o visitante pudesse explorar e que representasse diferentes etapas do meu percurso pessoal, académico e profissional.

A casa representa o início do meu interesse pela programação, a Universidade Aberta o meu percurso académico, a Dachser o meu percurso profissional e o edifício dos Projetos reúne quatro trabalhos: Buddha Club, HuntRed, Help! e NextSeat. Cada espaço tem uma função na apresentação do portefólio.

## Como executar

**Versão autónoma da entrega:** se estiver incluído o ficheiro `ABRIR_PORTFOLIO.html`, abrir diretamente num browser moderno com WebGL. Esta versão destina-se a funcionar sem servidor local. O procedimento abaixo aplica-se ao código-fonte original.

### Código-fonte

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


## Documentação complementar

- [Destaques técnicos](DESTAQUES.md)
- [Registo do processo](PROCESSO.md)
- [Autoria e recursos](AUTORIA_E_RECURSOS.md)

## Validação antes da entrega

Testar a versão autónoma numa cópia limpa, confirmar as licenças e autoria dos recursos, incluir o vídeo de 60–90 segundos e verificar o tamanho do ZIP.
