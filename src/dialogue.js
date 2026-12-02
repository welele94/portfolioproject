// Reusable branching dialogue; no network or AI dependency.
export const micaelDialogue={name:'Micael Santos',role:'Autor do portfólio',start:'welcome',nodes:{
 welcome:{text:'Olá! Eu sou o Micael Santos. Bem-vindo ao meu portfólio 3D! Este campus reúne o meu percurso académico, profissional e alguns dos projetos que desenvolvi. O que gostarias de saber?',choices:[['Quem és tu?','about'],['O que posso explorar aqui?','projects'],['Como funciona o campus?','controls'],['Até já!','end']]},
 about:{text:'Sou aluno da Universidade Aberta desde 2024, onde estudo Engenharia Mecânica. Trabalho como Coordenador de IT na DACHSER, uma empresa de logística e transportes. Nos tempos livres gosto de correr!',choices:[['E os teus projetos?','projects'],['Voltar','welcome'],['Até já!','end']]},
 projects:{text:'Aqui tens quatro projetos com experiências diferentes: NextSeat, Help!, HuntRed e Buddha Club. Podes entrar numa cabine de avião, experimentar uma aplicação no terminal, jogar um desafio de lógica ou visitar uma pequena discoteca.',choices:[['NextSeat','nextseat'],['Help!','help'],['HuntRed','hunt'],['Buddha Club','buddha'],['Voltar','welcome']]},
 nextseat:{text:'O NextSeat é um companheiro de viagem pensado para reduzir a incerteza durante um voo. Entra na cabine, senta-te e experimenta a demonstração da aplicação, incluindo o Calm Mode.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 help:{text:'O Help! é uma aplicação académica de mensagens motivacionais adaptadas ao estado de espírito. Aproxima-te do computador e carrega em E para experimentar o terminal.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 hunt:{text:'O HuntRed desafia-te a preencher 100 casas sem repetir nenhuma. Salta três posições na horizontal ou vertical, ou duas na diagonal. Usa a mira e E ou o clique para jogar; F reinicia.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 buddha:{text:'O Buddha Club foi um dos meus primeiros projetos. Aqui representei-o através de uma discoteca com pista iluminada, projetores e Budas decorativos.',choices:[['Outros projetos','projects'],['Até já!','end']]},
 controls:{text:'Usa WASD para andar, Shift para correr e o rato para olhar. Aponta para portas, personagens ou objetos e carrega em E para interagir. V alterna a vista aérea e Esc liberta o rato ou fecha os diálogos.',choices:[['Voltar','welcome'],['Até já!','end']]},
 end:{text:'Boa exploração! Se precisares de alguma coisa, volta a falar comigo.',choices:[]}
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
