import * as THREE from 'three';
import { buildExhibits } from './exhibits.js';
import { exteriorMaterial, interiorMaterial, metricBox } from './materials.js';

// Centro Tecnológico — primeira sala transitável, 1 unidade = 1 metro.
// Os retângulos de colisão correspondem às paredes; a entrada não tem colisão.
export function createProjectsHall({scene, obstacles}) {
  const cx=20, cz=-18, width=17, depth=40, height=5.5;
  const wallMaterial=exteriorMaterial('metal',0x303943);
  const glass=new THREE.MeshStandardMaterial({color:0x9ed6e5,transparent:true,opacity:.13,roughness:.18,depthWrite:false,side:THREE.DoubleSide});
  const floorMaterial=interiorMaterial('epoxy',0x444b58,{roughness:.48});
  const roofMaterial=exteriorMaterial('metal',0x232934);
  const accent=new THREE.MeshStandardMaterial({color:0x36b8ec,emissive:0x124967,emissiveIntensity:.4});
  const stationMaterial=interiorMaterial('brushed',0x30465a,{metalness:.25});
  function solid(w,h,d,x,y,z,material,collision=false) {
    const mesh=new THREE.Mesh(metricBox(w,h,d,material),material);
    mesh.position.set(x,y,z);
    mesh.castShadow=material!==roofMaterial;
    mesh.receiveShadow=true;
    scene.add(mesh);
    if(collision)obstacles.push({type:'box',x,z,w,d});
    return mesh;
  }
  // Canvas de alta resolução, com filtragem para leitura em ângulos oblíquos.
  function sharpTexture(canvas){
    const t=new THREE.CanvasTexture(canvas);
    t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=16;
    t.minFilter=THREE.LinearMipmapLinearFilter;
    t.magFilter=THREE.LinearFilter;
    return t;
  }
  function signTexture(title,subtitle,w,h,palette=null) {
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=Math.round(2048*h/w);
    const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
    if(palette){const gradient=c.createLinearGradient(0,0,W,H);gradient.addColorStop(0,palette[0]);gradient.addColorStop(1,palette[1]);c.fillStyle=gradient;}else c.fillStyle='#18304b';
    c.fillRect(0,0,W,H);
    c.fillStyle=palette?palette[2]:'#58dcfb';c.fillRect(W*.035,H*.065,W*.93,Math.max(2,H*.012));
    c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
    function line(text,y,size,weight,color){
      c.fillStyle=color;c.font=weight+' '+size+'px system-ui';
      const width=c.measureText(text).width;
      if(width>W*.9)c.font=weight+' '+Math.floor(size*W*.9/width)+'px system-ui';
      c.fillText(text,W/2,H*y);
    }
    line(title,.43,H*.29,500,'#fff');
    line(subtitle,.72,H*.15,400,palette?palette[3]:'#a2daed');
    return sharpTexture(canvas);
  }

  // Perímetro: frente em Z positivo, com vão aberto de 2.8 m.
  // Interior x=11.5…28.5, z=-18…2. Entrada central x=18.6…21.4.
  solid(width,.16,depth,cx,.10,cz,floorMaterial);
  for(const x of [11.5,28.5]){
    for(let i=0;i<10;i++){
      const z=2-2-i*4,mat=glass;
      const pane=solid(.25,height,4,x,height/2,z,mat,true);if(mat===glass)pane.castShadow=false;
      solid(.10,height,.12,x,height/2,z+2,roofMaterial);
    }
    solid(.10,.07,40,x,height-.12,cz,accent);
  }
  for(const x of [15.05,24.95])solid(7.1,height,.18,x,height/2,-38,glass,true).castShadow=false;
  solid(2.8,height-2.5,.18,cx,(height+2.5)/2,-38,glass).castShadow=false;
  for(const x of [15.05,24.95]){
    const pane=solid(7.1,height,.25,x,height/2,2,glass,true);pane.castShadow=false;
    for(const dx of [-3.45,0,3.45])solid(.16,height,.32,x+dx,height/2,2,roofMaterial);
  }
  solid(2.8,height-2.5,.45,cx,(height+2.5)/2,2,wallMaterial);
  for(const x of [18.45,21.55])solid(.12,2.5,.18,x,1.25,2.37,accent);
  solid(17,.10,.55,cx,height-.12,2.2,accent);
  // Duas folhas articuladas para dentro da sala, com colisão orientada.
  const doorMeshes=[];
  const leaves=[];
  let doorOpen=false, angle=0;
  for(const side of [-1,1]){
    const hinge=new THREE.Group();
    hinge.position.set(cx+side*1.4,.18,2);
    scene.add(hinge);
    const mesh=new THREE.Mesh(metricBox(1.39,2.25,.10,stationMaterial),stationMaterial);
    mesh.position.set(-side*.695,1.125,0);
    mesh.castShadow=true;mesh.receiveShadow=true;hinge.add(mesh);
    const handle=new THREE.Mesh(new THREE.BoxGeometry(.08,.22,.18),accent);
    handle.position.set(-side*1.23,1.02,0);hinge.add(handle);
    const collider={type:'oriented',x:0,z:0,w:1.39,d:.10,angle:0};
    obstacles.push(collider);
    leaves.push({side,hinge,collider});doorMeshes.push(mesh,handle);
  }
  function syncDoor(a){
    for(const {side,hinge,collider} of leaves){
      hinge.rotation.y=-side*a;
      collider.angle=hinge.rotation.y;
      collider.x=hinge.position.x-side*.695*Math.cos(a);
      collider.z=hinge.position.z-.695*Math.sin(a);
    }
  }
  function touchesDoor(position,a){
    return leaves.some(({side,hinge})=>{
      const dx=position.x-(hinge.position.x-side*.695*Math.cos(a));
      const dz=position.z-(hinge.position.z-.695*Math.sin(a));
      const t=-side*a,c=Math.cos(t),s=Math.sin(t);
      const x=dx*c-dz*s,z=dx*s+dz*c;
      return Math.hypot(Math.max(0,Math.abs(x)-.695),Math.max(0,Math.abs(z)-.05))<.36;
    });
  }
  syncDoor(0);
  const doorAction={proximity:{x:cx,z:2},meshes:doorMeshes,label:()=>doorOpen?'Fechar porta':'Abrir porta',activate:()=>{doorOpen=!doorOpen;if(doorOpen)scene.userData.projectsWelcome=true;}};
  const roof=solid(width+.7,.38,depth+.7,cx,height+.21,cz,roofMaterial);roof.userData.noBatch=true;
  // A placa de fachada continua visível; não flutua no teto.
  const nameSign=new THREE.Mesh(new THREE.PlaneGeometry(10,2.4),
    new THREE.MeshBasicMaterial({map:signTexture('PROJETOS','O meu percurso',10,2.4),side:THREE.DoubleSide,toneMapped:false}));
  nameSign.position.set(cx,3.8,2.27);scene.add(nameSign);

  const interactables=[doorAction];
  // Galeria: quatro quadros à altura dos olhos, dois em cada parede lateral.
  const projects=[
    {title:'Buddha Club',subtitle:'Onde tudo começou',detail:'Um dos meus primeiros projetos de desenvolvimento web: um website criado por iniciativa própria para uma antiga discoteca da Póvoa de Varzim.',url:'https://codepen.io/eutudo94/full/jOZJgKL',image:'./images/buddhaclub.png',x:11.78,z:-8,rotation:Math.PI/2},
    {title:'HuntRed',subtitle:'Desafio de lógica · 100 casas',detail:'Preenche as 100 casas sem repetir: avança três posições na horizontal ou vertical, ou duas na diagonal. Joga no tabuleiro 3D ou abre a versão original.',url:'https://codepen.io/eutudo94/full/MWLVRLM',image:'./images/huntred.png',x:28.22,z:-14,rotation:-Math.PI/2},
    {title:'NextSeat',subtitle:'Companheiro de viagem',detail:'Aplicação React Native, Expo e TypeScript para reduzir a incerteza durante o voo: progresso, orientação contextual, modo offline e Calm Mode.',url:'https://github.com/welele94/NextSeatProject',image:'./images/nextseat.png',x:28.22,z:-30,rotation:-Math.PI/2},
    {title:'Help!',subtitle:'Aplicação de apoio e motivação',detail:'Projeto académico de programação orientada a objetos, persistência e interface, com atenção aos princípios SOLID.',url:'https://github.com/welele94/help_app',x:11.78,z:-23,rotation:Math.PI/2}
  ];
  const frameMaterial=interiorMaterial('brushed',0x3c4650,{metalness:.25});
  const loader=new THREE.TextureLoader();
  function artwork(p){
    const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1536;
    const ctx=canvas.getContext('2d');ctx.scale(2,2);
    const texture=sharpTexture(canvas);
    function draw(image){
      ctx.fillStyle='#f5f3ed';ctx.fillRect(0,0,1024,768);
      ctx.fillStyle='#182d42';ctx.fillRect(32,32,960,490);
      if(image){
        const scale=Math.min(960/image.width,490/image.height);
        const w=image.width*scale,h=image.height*scale;
        ctx.drawImage(image,512-w/2,277-h/2,w,h);
      }else{
        ctx.fillStyle='#fff';ctx.font='bold 100px system-ui';ctx.textAlign='center';
        ctx.fillText(p.title,512,340,880);
      }
      ctx.textAlign='center';ctx.fillStyle='#182d42';ctx.font='bold 104px system-ui';
      ctx.fillText(p.title,512,637,940);
      ctx.font='bold 46px system-ui';ctx.fillText(p.subtitle,512,716,940);
      texture.needsUpdate=true;
    }
    draw(null);
    if(p.image)loader.load(p.image,t=>{draw(t.image);t.dispose();},undefined,()=>{});
    return texture;
  }
  for(const p of projects){
    const frame=new THREE.Group();
    frame.position.set(p.x,1.85,p.z);frame.rotation.y=p.rotation;
    scene.add(frame);
    const backing=new THREE.Mesh(metricBox(3.35,2.55,.10,frameMaterial),frameMaterial);
    frame.add(backing);
    const board=new THREE.Mesh(new THREE.PlaneGeometry(3.20,2.40),
      new THREE.MeshBasicMaterial({map:artwork(p),toneMapped:false}));
    board.position.z=.061;frame.add(board);
    interactables.push({meshes:[board,backing],label:()=> 'Explorar '+p.title,activate:()=>p});
  }
  // Interior tech: revestimento independente para preservar a fachada.
  const charcoal=interiorMaterial('acoustic',0x303641);
  const graphite=interiorMaterial('laminate',0x414955);
  const metal=interiorMaterial('brushed',0x29313b,{metalness:.25});
  const rubber=interiorMaterial('upholstery',0x22262d);
  const neon=(color)=>new THREE.MeshBasicMaterial({color,toneMapped:false});
  const cyan=neon(0x19dcff),purple=neon(0xa45bff),pink=neon(0xff459d);
  for(const x of [19.25,20.75])solid(.045,.012,37,x,.19,-18,cyan);
  const ceilingDetails=new THREE.Group();scene.add(ceilingDetails);
  for(const z of [-4,-12,-20,-28,-36]){
    const beam=solid(16.4,.15,.22,20,height-.15,z,metal);ceilingDetails.attach(beam);
    const led=solid(15.8,.04,.08,20,height-.25,z,cyan);ceilingDetails.attach(led);
  }
  const labSign=new THREE.Mesh(new THREE.PlaneGeometry(5,1.4),new THREE.MeshBasicMaterial({map:signTexture('O próximo capítulo','O futuro ainda está por escrever',5,1.4),toneMapped:false}));
  labSign.position.set(15,2.6,-37.7);scene.add(labSign);
  // Final chapter: distinct profile cards, readable and interactive from the corridor.
  const contactProfiles=[
    {title:'GitHub',subtitle:'Projetos e código',detail:'Explora os meus repositórios e acompanha os projetos que vou desenvolvendo.',url:'https://github.com/welele94/',x:13.65,color:'#243448'},
    {title:'LinkedIn',subtitle:'Percurso profissional',detail:'Conhece o meu percurso profissional e liga-te comigo no LinkedIn.',url:'https://www.linkedin.com/in/micaelsantos94/',x:16.35,color:'#0a66c2'}
  ];
  for(const p of contactProfiles){
    const cv=document.createElement('canvas');cv.width=1024;cv.height=600;
    const c=cv.getContext('2d');c.fillStyle=p.color;c.fillRect(0,0,1024,600);
    c.strokeStyle='#a5d6ef';c.lineWidth=5;c.strokeRect(12,12,1000,576);
    c.textAlign='center';c.fillStyle='#ffffff';c.font='bold 112px system-ui';c.fillText(p.title,512,225,920);
    c.font='48px system-ui';c.fillText(p.subtitle,512,330,940);
    c.fillStyle='#d3ecff';c.font='bold 39px system-ui';c.fillText('E · Abrir perfil',512,490);
    const card=new THREE.Mesh(new THREE.PlaneGeometry(2.42,1.42),new THREE.MeshBasicMaterial({map:sharpTexture(cv),toneMapped:false}));
    card.position.set(p.x,1.17,-37.65);scene.add(card);card.userData.noBatch=true;
    interactables.push({meshes:[card],label:()=> 'Abrir '+p.title,activate:()=>p});
  }
  // NextSeat: exposição dedicada, fora do corredor central.
  
  // Maquete de avião comercial, referência visual ao NextSeat.
  const aircraft=new THREE.Group();aircraft.position.set(24.8,1.78,-5.7);scene.add(aircraft);
  const fuselageMat=new THREE.MeshStandardMaterial({color:0xe5eaf2,metalness:.18,roughness:.42});
  const aircraftBlue=new THREE.MeshStandardMaterial({color:0x3179be,roughness:.5});
  function airMesh(geometry,material,x,y,z){
    const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;aircraft.add(mesh);return mesh;
  }
  const body=airMesh(new THREE.CapsuleGeometry(.125,1.28,6,16),fuselageMat,0,0,0);
  body.rotation.z=Math.PI/2;
  function wing(points,material,y){
    const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);
    for(const p of points.slice(1))shape.lineTo(p[0],p[1]);shape.closePath();
    const mesh=airMesh(new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:false}),material,0,y,0);
    mesh.rotation.x=-Math.PI/2;
  }
  for(const side of [-1,1]){
    wing([[.25,0],[-.32,side*.66],[-.53,side*.66],[-.25,0]],fuselageMat,-.035);
    wing([[-.49,0],[-.72,side*.29],[-.79,side*.29],[-.74,0]],aircraftBlue,.025);
    const engine=airMesh(new THREE.CylinderGeometry(.067,.067,.25,16),aircraftBlue,-.04,-.09,side*.32);
    engine.rotation.z=Math.PI/2;
    for(let k=0;k<9;k++)airMesh(new THREE.BoxGeometry(.042,.036,.018),metal,-.47+k*.105,.035,side*.119);
  }
  const finShape=new THREE.Shape();finShape.moveTo(-.75,0);finShape.lineTo(-.70,.30);finShape.lineTo(-.52,.30);finShape.lineTo(-.40,0);finShape.closePath();
  airMesh(new THREE.ExtrudeGeometry(finShape,{depth:.035,bevelEnabled:false}),aircraftBlue,0,.04,-.0175);
  airMesh(new THREE.SphereGeometry(.064,12,8),metal,.60,.075,0);
  
  // HuntRed: tabuleiro jogável no chão, uma única textura e um único mesh.
  const boardX=22.1,boardZ=-18.6,cellSize=.50,boardSize=10*cellSize;
  const boardCanvas=document.createElement('canvas');boardCanvas.width=2048;boardCanvas.height=2048;
  const boardCtx=boardCanvas.getContext('2d'),boardTexture=sharpTexture(boardCanvas);
  const boardMesh=new THREE.Mesh(new THREE.PlaneGeometry(boardSize,boardSize),new THREE.MeshBasicMaterial({map:boardTexture,toneMapped:false}));
  boardMesh.userData.decoration=true;boardMesh.rotation.x=-Math.PI/2;boardMesh.position.set(boardX+boardSize/2,.196,boardZ+boardSize/2);scene.add(boardMesh);
  const red=neon(0xf25050);
  for(const z of [boardZ-.035,boardZ+boardSize+.035])solid(boardSize+.14,.018,.05,boardX+boardSize/2,.197,z,red);
  for(const x of [boardX-.035,boardX+boardSize+.035])solid(.05,.018,boardSize,x,.197,boardZ+boardSize/2,red);
  const values=new Uint8Array(100);let last=-1,score=0,hover=-1,error=-1,errorUntil=0,allowed=new Set();
  const hud=document.createElement('div');
  hud.style.cssText='position:fixed;left:16px;bottom:80px;z-index:6;max-width:330px;background:#151a24ed;color:#fff;padding:12px 16px;border:1px solid #f25050;border-radius:8px;font:14px/1.5 system-ui;pointer-events:none;white-space:pre-line';
  hud.hidden=true;document.body.appendChild(hud);
  function legal(from,to){
    if(from<0||to<0||values[to])return false;
    const dr=Math.abs(Math.floor(from/10)-Math.floor(to/10)),dc=Math.abs(from%10-to%10);
    return (dr===0&&dc===3)||(dr===3&&dc===0)||(dr===2&&dc===2);
  }
  function redraw(){
    const n=boardCanvas.width/10;
    boardCtx.fillStyle='#151a24';boardCtx.fillRect(0,0,2048,2048);
    boardCtx.textAlign='center';boardCtx.textBaseline='middle';boardCtx.font='bold 112px system-ui';
    for(let k=0;k<100;k++){
      const x=k%10*n,y=Math.floor(k/10)*n;
      boardCtx.fillStyle=k===error?'#f27059':k===last?'#ff9b24':values[k]?'#ffcc00':allowed.has(k)?'#ffeb99':'#f5f5f5';
      boardCtx.fillRect(x+5,y+5,n-10,n-10);
      
      if(values[k]){boardCtx.fillStyle='#282015';boardCtx.fillText(String(values[k]),x+n/2,y+n/2);}
    }
    boardTexture.needsUpdate=true;
    const status=score===100?'Parabéns! Completaste o HuntRed.':score>0&&!allowed.size?'Sem movimentos válidos. Resultado: '+score+'/100':score===0?'Escolhe qualquer casa para começar.':'Escolhe uma casa amarela clara.';
    hud.textContent='HuntRed   '+score+' / 100\n'+status+'\nMira + E ou clique — marcar · F — reiniciar\nSalta 2 casas em linha ou 1 na diagonal.';
  }
  function play(){
    if(hover<0||score===100||(score>0&&!allowed.size))return;
    if(score>0&&!legal(last,hover)){error=hover;errorUntil=performance.now()+500;redraw();return;}
    values[hover]=++score;last=hover;error=-1;allowed=new Set();
    for(let k=0;k<100;k++)if(legal(last,k))allowed.add(k);
    redraw();paintScore();
  }
  function resetHunt(){values.fill(0);last=-1;score=0;error=-1;allowed.clear();redraw();paintScore();}
  // Seleção por mira central: interseção com o plano do tabuleiro.
  // O contorno é uma geometria leve e não obriga a redesenhar a textura ao mirar.
  const aimRay=new THREE.Raycaster(),aimCenter=new THREE.Vector2(0,0);
  const aimOutline=new THREE.Group();
  const aimMat=new THREE.MeshBasicMaterial({color:0x00eaff,toneMapped:false,depthTest:false});
  for(const side of [-1,1]){
    for(const axis of [0,1]){
      const edge=new THREE.Mesh(new THREE.BoxGeometry(axis?.045:.49,.018,axis?.49:.045),aimMat);
      edge.position.set(axis?side*.225:0,0,axis?0:side*.225);edge.renderOrder=20;aimOutline.add(edge);
    }
  }
  const aimFill=new THREE.Mesh(new THREE.PlaneGeometry(.45,.45),new THREE.MeshBasicMaterial({color:0x00eaff,transparent:true,opacity:.30,depthWrite:false,depthTest:false,toneMapped:false}));
  aimFill.rotation.x=-Math.PI/2;aimFill.position.y=-.005;aimFill.renderOrder=19;aimOutline.add(aimFill);
  aimOutline.visible=false;aimOutline.traverse(o=>{o.userData.decoration=true;o.userData.noBatch=true;});scene.add(aimOutline);
  function nearHunt(position,mode){
    return mode==='first'&&position.x>20.7&&position.x<28.3&&position.z>-19.7&&position.z<-10.2;
  }
  function aimedCell(position,mode,camera){
    if(!camera||!nearHunt(position,mode))return -1;
    camera.updateMatrixWorld(true);
    aimRay.setFromCamera(aimCenter,camera);aimRay.far=9;
    const hit=aimRay.intersectObject(boardMesh,false)[0];
    if(!hit)return -1;
    const col=Math.floor((hit.point.x-boardX)/cellSize),row=Math.floor((hit.point.z-boardZ)/cellSize);
    return col>=0&&col<10&&row>=0&&row<10?row*10+col:-1;
  }
  function huntAction(position,mode,camera){
    const cell=aimedCell(position,mode,camera);
    if(cell<0)return null;
    return {label:()=>score===100?'HuntRed concluído':score>0&&!allowed.size?'HuntRed — F para reiniciar':'Marcar casa no HuntRed',activate:()=>{hover=cell;play();}};
  }
  function updateHunt(position,mode,camera){
    hud.hidden=!nearHunt(position,mode);
    hover=aimedCell(position,mode,camera);
    aimOutline.visible=hover>=0;
    if(hover>=0){aimMat.color.setHex(values[hover]||(score>0&&!allowed.has(hover))?0xff4050:0x00eaff);aimFill.material.color.copy(aimMat.color);}
    if(hover>=0)aimOutline.position.set(boardX+(hover%10+.5)*cellSize,.207,boardZ+(Math.floor(hover/10)+.5)*cellSize);
    if(error>=0&&performance.now()>errorUntil){error=-1;redraw();}
  }
  redraw();
  // Freestanding instructions facing visitors approaching from reception.
  const rulesCanvas=document.createElement('canvas');rulesCanvas.width=1024;rulesCanvas.height=1024;
  const rc=rulesCanvas.getContext('2d');rc.fillStyle='#182331';rc.fillRect(0,0,1024,1024);
  rc.fillStyle='#ffcc00';rc.font='bold 86px system-ui';rc.fillText('HUNTRED',48,100);
  rc.fillStyle='#fff';rc.font='bold 43px system-ui';rc.fillText('O desafio das 100 casas',48,165);
  rc.font='34px system-ui';['1. Começa em qualquer casa.','2. Salta 3 posições em linha','    ou 2 posições na diagonal.','3. Nunca repitas uma casa.'].forEach((v,i)=>rc.fillText(v,48,230+i*48));
  const n=68,ox=274,oy=435;
  for(let r=0;r<7;r++)for(let c=0;c<7;c++){
    const dr=Math.abs(r-3),dc=Math.abs(c-3),valid=(dr===3&&dc===0)||(dr===0&&dc===3)||(dr===2&&dc===2);
    rc.fillStyle=dr===0&&dc===0?'#ffcc00':valid?'#a4df9b':'#536174';rc.fillRect(ox+c*n,oy+r*n,n-5,n-5);
    if(valid||(!dr&&!dc)){rc.fillStyle='#182331';rc.font='bold 32px system-ui';rc.textAlign='center';rc.fillText(valid?'✓':'1',ox+c*n+31,oy+r*n+43);rc.textAlign='left';}
  }
  rc.fillStyle='#fff';rc.font='bold 36px system-ui';rc.fillText('E / Clique: jogar     F: reiniciar',48,980);
  const rules=new THREE.Mesh(new THREE.PlaneGeometry(2.4,2.4),new THREE.MeshBasicMaterial({map:sharpTexture(rulesCanvas),toneMapped:false}));
  rules.position.set(24.6,1.7,-12.1);scene.add(rules);
  solid(2.48,2.48,.09,24.6,1.7,-12.18,frameMaterial,true);
  for(const x of [23.65,25.55])solid(.12,.45,.45,x,.40,-12.18,frameMaterial);
  const scoreCanvas=document.createElement('canvas');scoreCanvas.width=1024;scoreCanvas.height=256;
  const sc=scoreCanvas.getContext('2d'),scoreTex=sharpTexture(scoreCanvas);
  const scorePanel=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.8),new THREE.MeshBasicMaterial({map:scoreTex,toneMapped:false,side:THREE.DoubleSide}));
  scorePanel.position.set(24.6,2.65,-19.05);scene.add(scorePanel);
  function paintScore(){sc.fillStyle='#182331';sc.fillRect(0,0,1024,256);sc.fillStyle='#ffcc00';sc.font='bold 100px system-ui';sc.textAlign='center';sc.fillText(score+' / 100',512,130);sc.fillStyle='#536174';sc.fillRect(60,185,904,30);sc.fillStyle='#ffcc00';sc.fillRect(60,185,904*score/100,30);scoreTex.needsUpdate=true;}
  paintScore();
  const huntSign=new THREE.Mesh(new THREE.PlaneGeometry(5.5,1.15),new THREE.MeshBasicMaterial({map:signTexture('HuntRed','100 casas · E para jogar',5.5,1.15,['#67251e','#a84426','#ffd074','#fff0c8']),toneMapped:false}));
  huntSign.position.set(24.5,3.55,-19.2);scene.add(huntSign);
  const exhibits=buildExhibits({scene,obstacles,projects,interactables,aircraft});
  const labLights=[];
  // Luzes locais coloridas, sem sombras adicionais pesadas.
  for(const [x,z,color] of [[15,-8,0x9b45ff],[25,-15,0xffd5a0],[15,-23,0x5de4b1],[25,-30,0x536bff]]){
    const light=new THREE.PointLight(color,15,9,2);
    light.position.set(x,3.4,z);light.visible=false;labLights.push(light);scene.add(light);
  }
  const mainLight=new THREE.PointLight(0xa4c4ff,4,13);
  mainLight.position.set(20,4.2,-8);mainLight.visible=false;labLights.push(mainLight);scene.add(mainLight);

  // O teto permanece fechado em primeira pessoa; apenas a vista aérea permite inspeção.
  function update(dt,position,mode='first',camera){
    updateHunt(position,mode,camera);
    aircraft.rotation.y+=dt*.55;
    const targetAngle=doorOpen?Math.PI/2:0;
    const next=angle+Math.sign(targetAngle-angle)*Math.min(Math.abs(targetAngle-angle),dt*2.2);
    // Não empurrar nem prender o jogador durante a animação.
    if(!touchesDoor(position,next)){angle=next;syncDoor(angle);}
    const inside=position.x>11.7 && position.x<28.3 && position.z>-37.75 && position.z<1.85;
    exhibits.update(dt,inside&&mode==='first',position);
    // Ativar toda a iluminação do hall em conjunto, não por distância a cada lâmpada.
    const nearBuilding=position.x>9.7 && position.x<30.3 && position.z>-39.75 && position.z<3.85;
    for(const light of labLights)light.visible=mode==='first'&&nearBuilding;
    roof.visible=mode!=='aerial'||!inside;
    ceilingDetails.visible=roof.visible;
    return inside;
  }
  return {update,projects,interactables,huntAction,resetHunt,nearHunt};
}
