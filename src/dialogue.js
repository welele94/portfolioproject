// Reusable branching dialogue; no network or AI dependency.
export const micaelDialogue={name:'Micael Santos',role:'Autor do portfólio',start:'welcome',nodes:{
 welcome:{text:'Olá! Ainda bem que passaste por aqui. Sou o Micael. Este espaço é um bocadinho da minha história com a programação. Queres que te mostre o que podes experimentar?',choices:[['Continuar','intro']]},\n intro:{text:'Se quiseres, começo por te apresentar os quatro projetos. Ou posso explicar-te como funciona este espaço.',choices:[['Mostra-me os projetos','projects'],['Como funciona?','controls'],['Até já!','end']]},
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
 welcome:{text:'Olá! Estás a conhecer o campus? Se quiseres saber quem está por detrás disto, posso contar-te um pouco.',choices:[['Continuar','about']]},
 about:{text:'Sim! É o Micael Santos, o autor deste espaço. Em 2024 começou a estudar Engenharia Mecânica na Universidade Aberta. Curiosamente, a decisão de voltar a estudar surgiu durante os Caminhos de Santiago.',choices:[['Como começou na programação?','origins'],['E trabalha?','work'],['O que gosta de fazer?','hobbies'],['Voltar','welcome']]},
 origins:{text:'Foi em 2020, durante a pandemia, que começou a explorar a programação com um amigo de longa data. A casa ali ao fundo conta essa parte da história.',choices:[['E depois?','about'],['E trabalha?','work'],['Voltar','welcome']]},
 work:{text:'Trabalha como Coordenador de IT na DACHSER, uma empresa de logística e transportes. Concilia o trabalho na área tecnológica com os estudos na UAb.',choices:[['O que gosta de fazer?','hobbies'],['Onde o encontro?','where'],['Voltar','welcome']]},
 hobbies:{text:'Gosta de correr! Também podes conhecer melhor o seu lado criativo no edifício dos Projetos. Ele costuma estar lá a programar.',choices:[['Onde o encontro?','where'],['Voltar','welcome']]},
 where:{text:'Segue os caminhos e as placas de madeira até ao edifício dos Projetos. Encontrá-lo-ás lá dentro, junto à entrada, no computador.',choices:[['Voltar','welcome'],['Obrigado!','end']]},
 end:{text:'Até logo! Boa exploração.',choices:[]}
}};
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
 return {get active(){return !overlay.hidden;},open(dialogue,cb){stop();current=dialogue;onClose=cb;heading.textContent=dialogue.name;overlay.hidden=false;render(dialogue.start);}};
}
