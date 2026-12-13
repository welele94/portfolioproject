// Reusable branching dialogue; no network or AI dependency.
export const micaelDialogue={
 "name": "Micael Santos",
 "role": "Autor do portfólio",
 "start": "welcome",
 "nodes": {
  "welcome": {
   "text": "Olá! Chegaste à parte em que as ideias ganham forma. Em vez de te mostrar quatro páginas de texto, criei uma exposição que reúne os meus projetos.",
   "choices": [
    [
     "Continuar",
     "intro"
    ]
   ]
  },
  "intro": {
   "text": "Cada projeto tem uma apresentação diferente. Alguns incluem demonstrações que podes experimentar, enquanto outros mostram o conceito e o trabalho desenvolvido. Por onde queres começar?",
   "choices": [
    [
     "Quero conhecer os projetos",
     "projects"
    ],
    [
     "Porquê um mundo 3D?",
     "world"
    ],
    [
     "Como funciona?",
     "controls"
    ],
    [
     "Até já",
     "end"
    ]
   ]
  },
  "return": {
   "text": "Olha, voltaste! Já encontraste alguma coisa que te surpreendesse? Ainda há bastante para descobrir.",
   "choices": [
    [
     "Conta-me mais sobre os projetos",
     "projects"
    ],
    [
     "Como construíste este espaço?",
     "world"
    ],
    [
     "Até já",
     "end"
    ]
   ]
  },
  "projects": {
   "text": "Temos aqui quatro formas diferentes de usar programação. Uma experiência visual, um problema de lógica, uma aplicação motivacional e uma ferramenta para quem tem medo de voar.",
   "choices": [
    [
     "Buddha Club",
     "buddha"
    ],
    [
     "HuntRed",
     "hunt"
    ],
    [
     "Help!",
     "help"
    ],
    [
     "NextSeat",
     "nextseat"
    ],
    [
     "Até já",
     "end"
    ]
   ]
  },
  "buddha": {
   "text": "Olha para aquela pista. O interessante aqui é que um projeto digital também pode transmitir uma identidade visual. No Buddha Club, as cores, a iluminação e o ambiente contam tanto como o código.",
   "choices": [
    [
     "Continuar",
     "buddhaDetail"
    ]
   ]
  },
  "buddhaDetail": {
   "text": "Podes conhecer o website original através das imagens nos quadros. A discoteca é uma representação em três dimensões do seu conceito, não uma versão jogável do website.",
   "choices": [
    [
     "E os outros projetos?",
     "projects"
    ],
    [
     "Como construíste a pista?",
     "visual"
    ],
    [
     "Vou explorar",
     "end"
    ]
   ]
  },
  "visual": {
   "text": "Uma luz bonita não chega se o cenário ficar demasiado pesado. É preciso encontrar um equilíbrio entre geometria, materiais e iluminação. Experimenta olhar para a pista de ângulos diferentes.",
   "choices": [
    [
     "Outros projetos",
     "projects"
    ],
    [
     "Até já",
     "end"
    ]
   ]
  },
  "hunt": {
   "text": "O HuntRed parece simples até começares a jogar. Cada escolha muda as possibilidades que tens a seguir. E quando ficas encurralado, percebes que escolher uma casa livre não é necessariamente uma boa jogada.",
   "choices": [
    [
     "Continuar",
     "huntDetail"
    ]
   ]
  },
  "huntDetail": {
   "text": "O desafio técnico passa por guardar as casas visitadas e validar os movimentos antes de os aceitar. A interface tem de mostrar claramente aquilo que ainda podes fazer.",
   "choices": [
    [
     "Como se joga?",
     "huntRules"
    ],
    [
     "Outros projetos",
     "projects"
    ],
    [
     "Vou tentar",
     "end"
    ]
   ]
  },
  "huntRules": {
   "text": "Tenta preencher as cem casas sem repetir nenhuma. Salta três posições na horizontal ou vertical, ou duas na diagonal. Usa a mira e E ou o clique para jogar; F reinicia.",
   "choices": [
    [
     "Outros projetos",
     "projects"
    ],
    [
     "Vou jogar",
     "end"
    ]
   ]
  },
  "help": {
   "text": "O Help! nasceu num contexto académico. Em vez de fazer uma aplicação que se limitasse a guardar dados, a ideia foi dar uma resposta a partir do estado de espírito escolhido pelo utilizador.",
   "choices": [
    [
     "Continuar",
     "helpDetail"
    ]
   ]
  },
  "helpDetail": {
   "text": "Por trás daquele computador há uma estrutura de classes, mensagens e dados guardados em ficheiros. É um bom exemplo de como separar a lógica de uma aplicação daquilo que aparece no ecrã.",
   "choices": [
    [
     "Onde experimento?",
     "helpDemo"
    ],
    [
     "Outros projetos",
     "projects"
    ],
    [
     "Até já",
     "end"
    ]
   ]
  },
  "helpDemo": {
   "text": "Experimenta o computador daquela área. O mais interessante é veres como uma escolha muda a resposta que recebes.",
   "choices": [
    [
     "Outros projetos",
     "projects"
    ],
    [
     "Vou experimentar",
     "end"
    ]
   ]
  },
  "nextseat": {
   "text": "Imagina que estás num avião e sentes uma turbulência. Não precisas necessariamente de mais números. Às vezes, o que precisas é de perceber o que está a acontecer e o que vem a seguir.",
   "choices": [
    [
     "Continuar",
     "nextseatDetail"
    ]
   ]
  },
  "nextseatDetail": {
   "text": "É essa a proposta do NextSeat. Mostrar o progresso da viagem e explicar as fases do voo numa linguagem tranquila, sem transformar a aplicação num painel de instrumentos.",
   "choices": [
    [
     "E quando alguém entra em pânico?",
     "calm"
    ],
    [
     "Como experimento?",
     "flightDemo"
    ],
    [
     "Outros projetos",
     "projects"
    ]
   ]
  },
  "calm": {
   "text": "O Calm Mode propõe exercícios de respiração e ajuda a recentrar a atenção. Não promete eliminar o medo, mas procura tornar o momento mais fácil de gerir.",
   "choices": [
    [
     "Como experimento?",
     "flightDemo"
    ],
    [
     "Outros projetos",
     "projects"
    ],
    [
     "Até já",
     "end"
    ]
   ]
  },
  "flightDemo": {
   "text": "Entra na cabine e escolhe um lugar. A demonstração permite-te explorar algumas dessas ideias no contexto em que foram pensadas.",
   "choices": [
    [
     "Outros projetos",
     "projects"
    ],
    [
     "Vou experimentar",
     "end"
    ]
   ]
  },
  "world": {
   "text": "Um portfólio normal mostra o resultado. Aqui também quis mostrar o percurso. Os edifícios, os caminhos e as experiências interativas ligam partes diferentes da história.",
   "choices": [
    [
     "Continuar",
     "worldDetail"
    ]
   ]
  },
  "worldDetail": {
   "text": "Em computação gráfica, não basta criar objetos. É necessário pensar na escala, nas colisões, na câmara e no desempenho. Se o visitante se perder ou o movimento deixar de ser fluido, a experiência perde força.",
   "choices": [
    [
     "Mostra-me os projetos",
     "projects"
    ],
    [
     "Como funciona?",
     "controls"
    ],
    [
     "Até já",
     "end"
    ]
   ]
  },
  "controls": {
   "text": "WASD para andar, Shift para correr e o rato para olhar. E permite interagir com as portas próximas, personagens e objetos. V alterna a vista aérea e Esc permite sair dos diálogos.",
   "choices": [
    [
     "Outros projetos",
     "projects"
    ],
    [
     "Até já",
     "end"
    ]
   ]
  },
  "end": {
   "text": "Boa exploração! Aproveita para conhecer os quatro projetos e experimentar as demonstrações disponíveis.",
   "choices": []
  }
 }
};
export const gardenDialogue={
 "name": "Visitante do jardim",
 "role": "Conhece o autor",
 "start": "welcome",
 "nodes": {
  "welcome": {
   "text": "Olá! Vi-te a passear por aqui. Já reparaste que este campus não parece uma universidade normal?",
   "choices": [
    [
     "Continuar",
     "about"
    ]
   ]
  },
  "about": {
   "text": "Os edifícios representam partes diferentes da vida do Micael. O mais curioso é que nenhuma delas conta a história toda. Podes começar por onde quiseres.",
   "choices": [
    [
     "Quem é o Micael?",
     "person"
    ],
    [
     "E aquele edifício?",
     "places"
    ],
    [
     "O que faz fora daqui?",
     "hobbies"
    ],
    [
     "Até logo",
     "end"
    ]
   ]
  },
  "return": {
   "text": "De volta ao jardim? É engraçado como este espaço muda de significado quando já conhecemos algumas histórias.",
   "choices": [
    [
     "Conta-me mais sobre ele",
     "person"
    ],
    [
     "O que posso visitar?",
     "places"
    ],
    [
     "Até logo",
     "end"
    ]
   ]
  },
  "person": {
   "text": "O Micael estuda Engenharia Informática na Universidade Aberta desde 2024. E o curioso é que também trabalha na área de IT, por isso consegue cruzar aquilo que aprende com os desafios do dia a dia.",
   "choices": [
    [
     "Continuar",
     "connection"
    ]
   ]
  },
  "connection": {
   "text": "No trabalho, precisa de perceber como os sistemas funcionam e resolver problemas reais. Na universidade, aprofunda os fundamentos da informática e da programação. São duas perspetivas que se complementam.",
   "choices": [
    [
     "Como começou?",
     "origins"
    ],
    [
     "E o trabalho?",
     "work"
    ],
    [
     "E a universidade?",
     "study"
    ],
    [
     "Até logo",
     "end"
    ]
   ]
  },
  "origins": {
   "text": "A casa ali não está por acaso. Há qualquer coisa de especial em começar a criar projetos por curiosidade, sem ter ainda um percurso profissional definido nessa área. A casa guarda os detalhes desse início.",
   "choices": [
    [
     "E depois?",
     "study"
    ],
    [
     "Onde estão os projetos?",
     "where"
    ],
    [
     "Até logo",
     "end"
    ]
   ]
  },
  "study": {
   "text": "Voltar a estudar em 2024 foi mais uma etapa desse percurso. Conjugar uma licenciatura com o trabalho exige organização, mesmo quando ambos estão ligados à informática.",
   "choices": [
    [
     "E o trabalho?",
     "work"
    ],
    [
     "Onde posso saber mais?",
     "places"
    ],
    [
     "Até logo",
     "end"
    ]
   ]
  },
  "work": {
   "text": "Na DACHSER, a informática tem um lado muito prático. Quando um sistema deixa de funcionar, não se trata apenas de um erro no ecrã. Pode afetar o trabalho de muita gente.",
   "choices": [
    [
     "Continuar",
     "workDetail"
    ]
   ]
  },
  "workDetail": {
   "text": "O Micael passou pelo armazém e pela parte administrativa antes de chegar à informática. Isso dá-lhe uma perspetiva interessante: perceber tanto o processo como a tecnologia que o suporta.",
   "choices": [
    [
     "E fora do trabalho?",
     "hobbies"
    ],
    [
     "Onde o encontro?",
     "where"
    ],
    [
     "Até logo",
     "end"
    ]
   ]
  },
  "hobbies": {
   "text": "Também gosta de correr. É uma atividade bastante diferente de estar sentado em frente a um computador. Aqui até podes encontrar uma representação desse hobby nos caminhos do campus.",
   "choices": [
    [
     "Onde o encontro?",
     "where"
    ],
    [
     "Que edifícios visitar?",
     "places"
    ],
    [
     "Até logo",
     "end"
    ]
   ]
  },
  "places": {
   "text": "A casa fala das origens, a universidade dos estudos e a DACHSER do percurso profissional. Mas se quiseres conhecer aquilo que ele constrói, o edifício dos Projetos é o melhor sítio.",
   "choices": [
    [
     "Onde fica?",
     "where"
    ],
    [
     "Conta-me mais sobre ele",
     "person"
    ],
    [
     "Até logo",
     "end"
    ]
   ]
  },
  "where": {
   "text": "Segue as placas de madeira até aos Projetos. Encontrarás lá o Micael e podes perguntar-lhe diretamente o que está por trás de cada aplicação. Ele explica essa parte melhor do que eu.",
   "choices": [
    [
     "Obrigado!",
     "end"
    ],
    [
     "Mais uma pergunta",
     "about"
    ]
   ]
  },
  "end": {
   "text": "Até logo! Aproveita o passeio e não te esqueças de explorar os edifícios.",
   "choices": []
  }
 }
};
// Dialogue stays in the world: subtitles first, optional questions only on request.
export function createDialogueSystem(){
 const overlay=document.createElement('section');
 overlay.hidden=true;overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Conversa com personagem');
 overlay.style.cssText='position:fixed;bottom:clamp(34px,8vh,76px);left:50%;transform:translateX(-50%);width:min(760px,92vw);z-index:25;color:white;font:400 17px/1.5 system-ui;pointer-events:none;text-shadow:0 2px 5px #000,0 1px 12px #000;';
 const panel=document.createElement('div');panel.style.cssText='background:linear-gradient(90deg,#101923e8,#101923cc);border-radius:8px;padding:12px 20px;pointer-events:auto;';
 const heading=document.createElement('div');heading.style.cssText='font-weight:650;font-size:13px;letter-spacing:.05em;color:#f3d49b;margin-bottom:5px;';
 const message=document.createElement('div');message.style.cssText='min-height:3em;white-space:pre-wrap;';
 const hint=document.createElement('div');hint.style.cssText='font-size:12px;color:#d6dde6;margin-top:8px;text-align:right;';
 const options=document.createElement('div');options.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;';
 panel.append(heading,message,options,hint);overlay.append(panel);document.body.append(overlay);
 const visits=new Map();
 let current=null,onClose=()=>{},node=null,lines=[],index=0,shown=0,timer=null,choosing=false;
 function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
 function close(){if(overlay.hidden)return;stop();overlay.hidden=true;current=null;node=null;options.replaceChildren();const cb=onClose;onClose=()=>{};cb();}
 function split(text){
   const sentences=text.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)||[text];
   return sentences.map(v=>v.trim()).filter(Boolean);
 }
 function paintLine(){
   stop();choosing=false;options.replaceChildren();shown=0;message.textContent='';
   hint.textContent='E · Avançar   Esc · Sair';
   timer=setInterval(()=>{shown=Math.min(lines[index].length,shown+2);message.textContent=lines[index].slice(0,shown);if(shown>=lines[index].length)stop();},22);
 }
 function render(id){node=current?.nodes[id];if(!node){close();return;}lines=split(node.text);if(!lines.length)lines=[node.text];index=0;paintLine();}
 function pick(next){render(next);}
 function button(label,next){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='border:1px solid #ffffff35;background:#ffffff0b;color:#fff;border-radius:5px;padding:5px 9px;font:inherit;font-size:13px;cursor:pointer;';b.onclick=()=>pick(next);return b;}
 function offer(){
   choosing=true;options.replaceChildren();
   node.choices.forEach(([label,next],i)=>options.append(button((i+1)+' · '+label,next)));
   hint.textContent='Escolhe com o rato ou número   Esc · Sair';
   options.firstElementChild?.focus();
 }
 function advance(){
   if(!node)return;
   if(shown<lines[index].length){stop();shown=lines[index].length;message.textContent=lines[index];return;}
   if(choosing)return;
   if(index+1<lines.length){index++;paintLine();return;}
   if(!node.choices.length){close();return;}
   // Ordinary progression is just E; only topical questions need a choice.
   if(node.choices.length===1){pick(node.choices[0][1]);return;}
   offer();
 }
 window.addEventListener('keydown',e=>{
   if(overlay.hidden)return;
   if(e.code==='Escape'||e.code==='KeyE'||(choosing&&/^Digit[1-9]$/.test(e.code))){
     e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
     if(e.code==='Escape'){close();return;}
     if(e.code==='KeyE'){advance();return;}
     const choice=node?.choices[Number(e.code.slice(5))-1];if(choice)pick(choice[1]);
   }
 },true);
 panel.addEventListener('click',e=>{if(e.target.tagName!=='BUTTON'&&!choosing)advance();});
 return {get active(){return !overlay.hidden;},open(dialogue,cb){stop();current=dialogue;onClose=cb;heading.textContent=dialogue.name;overlay.hidden=false;const count=visits.get(dialogue.name)||0;visits.set(dialogue.name,count+1);render(count>0&&dialogue.start==='welcome'&&dialogue.nodes.return?'return':dialogue.start);}};
}
