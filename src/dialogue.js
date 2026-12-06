// Reusable branching dialogue; no network or AI dependency.
export const micaelDialogue={name:'Micael Santos',role:'Autor do portfólio',start:'welcome',nodes:{
 welcome:{text:'Bem-vindo ao meu edifício dos Projetos! Convido-te a descobrir os quatro projetos que marcaram a minha evolução no mundo da programação.',choices:[['Que projetos posso explorar?','projects'],['Como interagir com os projetos?','controls'],['Até já!','end']]},
 return:{text:'Já voltaste! Queres saber mais sobre algum projeto?',choices:[['Que projetos posso explorar?','projects'],['Até já!','end']]},
 projects:{text:'Aqui tens quatro projetos com experiências diferentes: NextSeat, Help!, HuntRed e Buddha Club. Podes entrar numa cabine de avião, experimentar uma aplicação no terminal, jogar um desafio de lógica ou visitar uma pequena discoteca.',choices:[['NextSeat','nextseat'],['Help!','help'],['HuntRed','hunt'],['Buddha Club','buddha'],['Voltar','welcome']]},
 nextseat:{text:'O NextSeat é um companheiro de viagem pensado para reduzir a incerteza durante um voo. Entra na cabine, senta-te e experimenta a demonstração da aplicação, incluindo o Calm Mode.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 help:{text:'O Help! é uma aplicação académica de mensagens motivacionais adaptadas ao estado de espírito. Aproxima-te do computador e carrega em E para experimentar o terminal.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 hunt:{text:'O HuntRed desafia-te a preencher 100 casas sem repetir nenhuma. Salta três posições na horizontal ou vertical, ou duas na diagonal. Usa a mira e E ou o clique para jogar; F reinicia.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 buddha:{text:'O Buddha Club foi um dos meus primeiros projetos. Aqui representei-o através de uma discoteca com pista iluminada, projetores e Budas decorativos.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 controls:{text:'Usa WASD para andar, Shift para correr e o rato para olhar. Aponta para portas, personagens ou objetos e carrega em E para interagir. V alterna a vista aérea e Esc liberta o rato ou fecha os diálogos.',choices:[['Voltar','welcome'],['Até já!','end']]},
 end:{text:'Boa exploração! Se precisares de alguma coisa, volta a falar comigo.',choices:[]}
}};
export const gardenDialogue={name:'Visitante do jardim',role:'Conhece o autor',start:'welcome',nodes:{
 welcome:{text:'Olá! Estás a conhecer o campus? Se quiseres saber quem está por detrás disto, posso contar-te um pouco.',choices:[['Conheces o Micael?','about'],['O que faz ele?','work'],['O que gosta de fazer?','hobbies'],['Até logo!','end']]},
 about:{text:'Oh ya, conheço! É um miúdo altamente. Chama-se Micael Santos e é aluno da Universidade Aberta desde 2024, onde estuda Engenharia Mecânica.',choices:[['E trabalha?','work'],['O que gosta de fazer?','hobbies'],['Voltar','welcome']]},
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
