// Reusable branching dialogue; no network or AI dependency.
export const micaelDialogue={name:'Micael Santos',role:'Autor do portfólio',start:'welcome',nodes:{
 welcome:{text:'Olá! Ainda bem que passaste por aqui. Sou o Micael. Este espaço é um bocadinho da minha história com a programação. Queres que te mostre o que podes experimentar?',choices:[['Que projetos posso explorar?','projects'],['Como interagir com os projetos?','controls'],['Até já!','end']]},
 return:{text:'Então, já exploraste alguma coisa? Se quiseres, posso contar-te mais sobre os projetos ou ajudar-te a descobrir o que ainda falta visitar.',choices:[['Que projetos posso explorar?','projects'],['Até já!','end']]},
 projects:{text:'São quatro ideias bastante diferentes. Há uma discoteca, um jogo de lógica, uma aplicação de mensagens motivacionais e até uma cabine de avião. Cada uma nasceu de uma curiosidade diferente. Qual te chama mais a atenção?',choices:[['NextSeat','nextseat'],['Help!','help'],['HuntRed','hunt'],['Buddha Club','buddha'],['Voltar','welcome']]},
 nextseat:{text:'Sabes aquela sensação de estar num avião e não perceber o que está a acontecer? Foi daí que surgiu o NextSeat. A ideia não é mostrar dezenas de dados, mas explicar o voo de uma forma tranquila. Queres experimentar?',choices:[['Como experimento?','flightDemo'],['Outros projetos','projects'],['Até já!','end']]},
 flightDemo:{text:'Entra na cabine, escolhe um lugar e experimenta a demonstração. Dá também uma vista de olhos ao Calm Mode: foi pensado para momentos de maior ansiedade.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 help:{text:'O Help! nasceu de um trabalho académico. Queria explorar uma ideia simples: e se uma aplicação pudesse adaptar uma mensagem ao estado de espírito de quem a usa? Podes experimentar o resultado naquele computador.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 hunt:{text:'O HuntRed desafia-te a preencher 100 casas sem repetir nenhuma. Salta três posições na horizontal ou vertical, ou duas na diagonal. Usa a mira e E ou o clique para jogar; F reinicia.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 buddha:{text:'O Buddha Club faz parte dos meus primeiros passos na programação. Aqui quis dar-lhe uma representação diferente, quase como se entrasses no próprio conceito do projeto. Repara na pista, nas luzes e nos Budas.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 controls:{text:'Usa WASD para andar, Shift para correr e o rato para olhar. Aproxima-te das portas e carrega em E. Para personagens e objetos, aponta na direção deles antes de carregar em E. V alterna a vista aérea e Esc liberta o rato ou fecha os diálogos.',choices:[['Voltar','welcome'],['Até já!','end']]},
 end:{text:'Boa exploração! Se precisares de alguma coisa, volta a falar comigo.',choices:[]}
}};
export const gardenDialogue={name:'Visitante do jardim',role:'Conhece o autor',start:'welcome',nodes:{
 welcome:{text:'Olá! Estás a conhecer o campus? Se quiseres saber quem está por detrás disto, posso contar-te um pouco.',choices:[['Conheces o Micael?','about'],['O que faz ele?','work'],['O que gosta de fazer?','hobbies'],['Até logo!','end']]},
 about:{text:'Sim! É o Micael Santos, o autor deste espaço. Em 2024 começou a estudar Engenharia Mecânica na Universidade Aberta. Curiosamente, a decisão de voltar a estudar surgiu durante os Caminhos de Santiago.',choices:[['Como começou na programação?','origins'],['E trabalha?','work'],['O que gosta de fazer?','hobbies'],['Voltar','welcome']]},
 origins:{text:'Foi em 2020, durante a pandemia, que começou a explorar a programação com um amigo de longa data. A casa ali ao fundo conta essa parte da história.',choices:[['E depois?','about'],['E trabalha?','work'],['Voltar','welcome']]},
 work:{text:'Trabalha como Coordenador de IT na DACHSER, uma empresa de logística e transportes. Concilia o trabalho na área tecnológica com os estudos na UAb.',choices:[['O que gosta de fazer?','hobbies'],['Onde o encontro?','where'],['Voltar','welcome']]},
 hobbies:{text:'Gosta de correr! Também podes conhecer melhor o seu lado criativo no edifício dos Projetos. Ele costuma estar lá a programar.',choices:[['Onde o encontro?','where'],['Voltar','welcome']]},
 where:{text:'Segue os caminhos e as placas de madeira até ao edifício dos Projetos. Encontrá-lo-ás lá dentro, junto à entrada, no computador.',choices:[['Voltar','welcome'],['Obrigado!','end']]},
 end:{text:'Até logo! Boa exploração.',choices:[]}
}};
export function createDialogueSystem(){
 const overlay=document.createElement('div');overlay.className='project-overlay';overlay.hidden=true;
 const panel=document.createElement('section');panel.className='project-card';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','Conversa com personagem');panel.style.width='min(620px,100%)';
 const role=document.createElement('div');role.style.cssText='color:#8eddf6;font-size:13px;font-weight:600;letter-spacing:.04em';
 const heading=document.createElement('h2'),message=document.createElement('p');message.style.whiteSpace='pre-line';
 const options=document.createElement('div');options.className='project-buttons';options.style.flexDirection='column';
 const footer=document.createElement('div');footer.className='project-buttons';const closeButton=document.createElement('button');closeButton.type='button';closeButton.textContent='Fechar (Esc)';footer.append(closeButton);
 panel.append(role,heading,message,options,footer);overlay.append(panel);document.body.append(overlay);
 let current=null,onClose=()=>{};
 function close(){if(overlay.hidden)return;overlay.hidden=true;current=null;const cb=onClose;onClose=()=>{};cb();}
 function render(id){const node=current?.nodes[id];if(!node)return;message.textContent=node.text;options.replaceChildren();
 for(const [label,next] of node.choices){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.textAlign='left';b.onclick=()=>render(next);options.append(b);}
 if(!node.choices.length){const b=document.createElement('button');b.type='button';b.textContent='Continuar exploração';b.onclick=close;options.append(b);}options.firstElementChild?.focus();}
 closeButton.onclick=close;overlay.addEventListener('click',e=>{if(e.target===overlay)close();});overlay.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close();}});
 return {get active(){return !overlay.hidden;},open(dialogue,cb){current=dialogue;onClose=cb;heading.textContent=dialogue.name;role.textContent=dialogue.role;overlay.hidden=false;render(dialogue.start);}};
}
