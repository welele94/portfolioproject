import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dutchFacade } from './architecture.js';
import { uabFacade } from './uab-facade.js';
import { exteriorMaterial, interiorMaterial, metricBox } from './materials.js';

// Modelação procedural dos interiores. Todas as dimensões em metros.
export function createInteriors({scene,obstacles}){
  const interactables=[],rooms=[],internalDoors=[],movingVehicles=[],storyMarkers=[];
  const mat=(color)=>new THREE.MeshStandardMaterial({color,roughness:.78});
  const oak=mat(0xb78a58),dark=mat(0x303b48),white=mat(0xece9df),black=mat(0x151b21),steel=mat(0x687785),blue=mat(0x276ba5),yellow=mat(0xe7ae28),cardboard=mat(0xb38a5d),fabric=mat(0x708881);
  const lit=new THREE.MeshBasicMaterial({color:0xe9f3ff});
  function room({x,z,w,d,h,wall,roof,floor,doorWidth=1.6,interiorWall=wall,doorX=0}){
    const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);
    const top=new THREE.Group();group.add(top);
    const localLights=[];
    function box(W,H,D,X,Y,Z,M,collide=false,parent=group){
      const o=new THREE.Mesh(metricBox(W,H,D,M),M);
      o.position.set(X,Y,Z);o.castShadow=parent!==top;o.receiveShadow=true;parent.add(o);
      if(collide)obstacles.push({type:'box',x:x+X,z:z+Z,w:W,d:D});return o;
    }
    const t=.22,front=d/2,side=(w-doorWidth)/2;
    box(w,.16,d,0,.08,0,floor);
    box(t,h,d,-w/2+t/2,h/2,0,wall,true);box(t,h,d,w/2-t/2,h/2,0,wall,true);
    box(w,h,t,0,h/2,-d/2+t/2,wall,true);
    const left=doorX-doorWidth/2+w/2,right=w/2-doorX-doorWidth/2;
    box(left,h,t,-w/2+left/2,h/2,front-t/2,wall,true);
    box(right,h,t,w/2-right/2,h/2,front-t/2,wall,true);
    box(doorWidth,h-2.35,t,doorX,(h+2.35)/2,front-t/2,wall);
    box(w+.35,.36,d+.35,0,h+.18,0,roof,false,top);
    // Porta articulada: collider orientado acompanha a folha.
    const hinge=new THREE.Group();hinge.position.set(doorX-doorWidth/2,.16,front-t/2);group.add(hinge);
    const leaf=box(doorWidth-.035,2.18,.085,(doorWidth-.035)/2,1.09,0,dark,false,hinge);
    const handle=box(.08,.15,.15,doorWidth-.19,1.0,0,steel,false,hinge);
    const col={type:'oriented',x:0,z:0,w:doorWidth-.035,d:.085,angle:0};obstacles.push(col);
    let angle=0,open=false;
    const half=col.w/2;
    function center(a){return {x:x+hinge.position.x+half*Math.cos(a),z:z+hinge.position.z-half*Math.sin(a)};}
    function sync(a){hinge.rotation.y=a;Object.assign(col,center(a),{angle:a});}
    sync(0);
    interactables.push({proximity:{x:x+doorX,z:z+front-t/2},meshes:[leaf,handle],label:()=>open?'Fechar porta':'Abrir porta',activate:()=>{open=!open;}});
    function update(dt,p,mode){
      const goal=open?Math.PI/2:0;
      const a=angle+Math.sign(goal-angle)*Math.min(Math.abs(goal-angle),dt*2);
      const q=center(a),dx=p.x-q.x,dz=p.z-q.z,co=Math.cos(a),si=Math.sin(a);
      const lx=dx*co-dz*si,lz=dx*si+dz*co;
      if(Math.hypot(Math.max(0,Math.abs(lx)-half),Math.max(0,Math.abs(lz)-.043))>.36){angle=a;sync(a);}
      const inside=Math.abs(p.x-x)<w/2&&Math.abs(p.z-z)<d/2;
      top.visible=!(inside&&mode==='aerial');
      const nearby=mode==='first'&&Math.abs(p.x-x)<w/2+2&&Math.abs(p.z-z)<d/2+2;
      // Só as duas luzes mais próximas entram no shader global.
      const closest=nearby?localLights.slice().sort((a,b)=>Math.hypot(p.x-x-a.position.x,p.z-z-a.position.z)-Math.hypot(p.x-x-b.position.x,p.z-z-b.position.z)).slice(0,2):[];
      for(const l of localLights)l.visible=closest.includes(l);
    }
    rooms.push({update});
    function light(X,Z,color=0xffecd4,fixture=true,Y=3.0){const l=new THREE.PointLight(color,18,8,2);l.position.set(X,Y,Z);l.visible=false;localLights.push(l);group.add(l);if(fixture)box(.85,.06,.36,X,h-.12,Z,lit,false,top);}
    function partition(W,D,X,Z,H=2.7){box(W,H,D,X,.16+H/2,Z,interiorWall,true);}
    function table(X,Z,W=1.5,D=.75){
      box(W,.09,D,X,.93,Z,oak,true);
      for(const a of [-1,1])for(const b of [-1,1])box(.075,.75,.075,X+a*(W/2-.09),.535,Z+b*(D/2-.09),dark);
    }
    function chair(X,Z,dir=1){
      box(.48,.10,.48,X,.62,Z,fabric,true);box(.48,.48,.085,X,.89,Z+dir*.21,fabric);
      for(const a of [-1,1])for(const b of [-1,1])box(.045,.41,.045,X+a*.18,.365,Z+b*.18,dark);
    }
    function computer(X,Z){
      box(.48,.04,.22,X,.995,Z,black);box(.07,.15,.07,X,1.09,Z,steel);
      box(.64,.39,.07,X,1.36,Z,black);box(.59,.34,.012,X,1.36,Z+.0415,blue);
      box(.42,.025,.14,X,1.002,Z+.29,black);box(.075,.035,.12,X+.31,1.009,Z+.29,black);
    }
    function shelf(X,Z,W=1.8){
      box(W,.10,.40,X,2.25,Z,oak);box(.08,2.1,.4,X-W/2+.04,1.2,Z,oak,true);box(.08,2.1,.4,X+W/2-.04,1.2,Z,oak,true);
      obstacles.push({type:'box',x:x+X,z:z+Z,w:W,d:.4});
      for(let j=0;j<4;j++){const Y=.27+j*.53;box(W,.07,.4,X,Y,Z,oak);for(let k=0;k<Math.floor((W-.2)/.14);k++)box(.10,.29+(k%3)*.035,.25,X-W/2+.15+k*.14,Y+.19,Z,[blue,fabric,cardboard,dark][(k+j)%4]);}
    }
    return {box,light,partition,table,chair,computer,shelf,group,top};
  }
  // Story plaques use one canvas each; interaction opens the existing dialogue UI.
  function story(r,{title,chapter,summary,text,x,y=1.65,z,yaw=0,w=1.65,h=.94,color='#263b4b'}){
    const cv=document.createElement('canvas');cv.width=1024;cv.height=600;
    const c=cv.getContext('2d');c.fillStyle=color;c.fillRect(0,0,1024,600);
    c.strokeStyle='#e7c479';c.lineWidth=9;c.strokeRect(8,8,1008,584);c.fillStyle='#e7c479';c.fillRect(35,35,954,8);c.font='bold 34px system-ui';c.fillText(chapter,55,105,914);
    c.fillStyle='#fff';c.font='bold 68px system-ui';c.fillText(title,55,205,914);
    c.font='39px system-ui';let line='',Y=290;
    for(const word of summary.split(' ')){const next=line?line+' '+word:word;if(c.measureText(next).width>900){c.fillText(line,55,Y);Y+=49;line=word;}else line=next;}if(line)c.fillText(line,55,Y);
    c.fillStyle='#e7c479';c.fillRect(38,485,948,78);c.fillStyle='#192837';c.font='bold 39px system-ui';c.fillText('E  ·  DESCOBRIR A HISTÓRIA',55,536,914);
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));
    panel.position.set(x,y,z);panel.rotation.y=yaw;r.group.add(panel);panel.userData.noBatch=true;
    const record={panel,group:r.group,chapter,title,read:false,main:/^0[123] · (CASA|UNIVERSIDADE|DACHSER)/.test(chapter)};
    storyMarkers.push(record);
    interactables.push({meshes:[panel],label:()=> 'Descobrir: '+title,activate:()=>{record.read=true;return {story:{title,chapter,text,panel}};}});
    return panel;
  }
  // Apenas o prédio central é a casa. Os vizinhos são cenário.
  for(const [X,color] of [[-25.4,0xc5b4a3],[-12.6,0xd0b3a8]]){
    const body=new THREE.Mesh(metricBox(6.2,7.4,12,{userData:{tileMeters:3}}),exteriorMaterial('plaster',color));
    body.position.set(X,3.7,34);body.castShadow=true;body.receiveShadow=true;scene.add(body);
    obstacles.push({type:'box',x:X,z:34,w:6.2,d:12});
    const roof=new THREE.Mesh(metricBox(6.3,.55,12.3,{userData:{tileMeters:2}}),exteriorMaterial('roof',0xb26954));
    roof.position.set(X,7.675,34);roof.castShadow=true;scene.add(roof);
    const door=new THREE.Mesh(new THREE.BoxGeometry(1.2,2.15,.12),dark);
    door.position.set(X,1.075,40.06);scene.add(door);
    dutchFacade({scene,x:X,z:34,w:6.2,d:12,h:7.4,floors:3});
  }
  {
    const oak=interiorMaterial('wood',0xe8c69b),fabric=interiorMaterial('upholstery',0x9ca99b);
    const white=interiorMaterial('laminate',0xfffdf5),dark=interiorMaterial('laminate',0x4c4946);
    const steel=interiorMaterial('brushed',0xc4c9cf,{metalness:.25});
    const warmWall=interiorMaterial('plaster',0xfff6e7),trim=interiorMaterial('laminate',0xf3eee3);
    const r=room({x:-19,z:34,w:6.2,d:12,h:7.4,wall:warmWall,interiorWall:warmWall,roof:exteriorMaterial('roof',0xb26954),floor:interiorMaterial('parquet',0xffffff)});
    const {box,light,partition,table,chair}=r;
    dutchFacade({scene,x:-19,z:34,w:6.2,d:12,h:7.4,floors:3,roofParent:r.top,sideWindows:false});
    // Fontes de luz visíveis sob o teto falso (face inferior a 3.13 m).
    // Mantém três PointLights e o limite de duas luzes ativas por divisão.
    const lampShell=mat(0x46413b);
    const lampGlow=new THREE.MeshStandardMaterial({color:0xfff2da,emissive:0xffdfab,emissiveIntensity:.65,roughness:.6});
    function cylinder(radiusTop,radiusBottom,height,X,Y,Z,material){
      const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radiusTop,radiusBottom,height,20),material);
      mesh.position.set(X,Y,Z);r.top.add(mesh);return mesh;
    }
    function ceilingLamp(X,Z,radius){
      cylinder(radius,radius,.09,X,3.085,Z,lampShell);
      cylinder(radius*.87,radius*.87,.035,X,3.025,Z,lampGlow);
    }
    // Sala e quarto: plafons discretos.
    ceilingLamp(0,3,.26);light(0,3,0xffecd4,false,2.99);
    ceilingLamp(0,-4,.23);light(0,-4,0xffecd4,false,2.99);
    // Candeeiro suspenso por cima da mesa de jantar.
    cylinder(.10,.10,.055,1.85,3.10,.1,lampShell);
    cylinder(.014,.014,.37,1.85,2.89,.1,lampShell);
    cylinder(.12,.28,.23,1.85,2.59,.1,lampShell);
    cylinder(.24,.24,.025,1.85,2.46,.1,lampGlow);
    light(1.85,.1,0xffecd4,false,2.40);
    // Focos embutidos sobre a bancada: difusores emissivos, sem luzes dinâmicas extra.
    for(const Z of [-1.35,-.30,.75]){
      cylinder(.085,.085,.045,-2.36,3.105,Z,lampShell);
      cylinder(.065,.065,.018,-2.36,3.075,Z,lampGlow);
    }
    // Teto à escala doméstica; a fachada mantém os pisos exteriores decorativos.
    box(5.76,.10,11.56,0,3.18,0,warmWall,false,r.top);
    for(const X of [-2.84,2.84])box(.065,.13,11.5,X,.225,0,trim);
    box(5.7,.13,.065,0,.225,-5.84,trim);
    // Azulejos e pavimento cerâmico na zona da cozinha.
    const ceramic=interiorMaterial('ceramic',0xf0f0eb);
    box(1.48,.018,3.6,-2.16,.172,-.10,ceramic);
    box(.025,.68,2.8,-2.965,1.44,-.30,ceramic);
    // Paredes laterais geminadas, sem janelas decorativas.
    // Abertura do quarto com aro de madeira, sem novo obstáculo na passagem.
    for(const X of [1.075,2.805])box(.10,2.40,.26,X,1.36,-2.05,trim);
    box(1.83,.12,.265,1.94,2.57,-2.05,trim);
    // Sala e cozinha em open space; quarto separado por parede com vão.
    partition(4.0,.16,-.95,-2.05,3);
    box(1.78,.65,.16,1.94,2.835,-2.05,warmWall);
    // Sala junto à entrada, corredor livre pelo centro.
    box(.87,.38,2.35,-2.36,.53,3.3,fabric,true);
    box(.18,.70,2.35,-2.72,.92,3.3,fabric);
    for(const Z of [2.22,4.38])box(.87,.44,.17,-2.36,.86,Z,fabric);
    box(.58,.12,1.05,-1.35,.65,3.3,oak,true);
    for(const a of [-1,1])for(const b of [-1,1])box(.075,.41,.075,-1.35+a*.21,.385,3.3+b*.445,oak);
    box(2.15,.025,2.85,-1.65,.177,3.3,interiorMaterial('upholstery',0xc7b19c));
    box(.40,.48,1.65,2.66,.40,3.4,oak,true);
    box(.08,.92,1.43,2.54,1.10,3.4,black);
    // Cozinha linear e pequena mesa, sem ocupar o acesso ao quarto.
    const appliance=mat(0xb9c1c8,{metalness:.35,roughness:.38});
    const cabinet=interiorMaterial('laminate',0xece8df);
    for(const Z of [-1.35,-.65,.05,.75]){
      box(.60,.82,.67,-2.59,.57,Z,white,true);
      box(.035,.72,.635,-2.272,.57,Z,cabinet);
      box(.055,.035,.20,-2.226,.84,Z,appliance);
    }
    box(.67,.09,2.79,-2.59,1.03,-.30,dark);
    // Lava-loiça com rebordo, cuba visual e torneira.
    box(.47,.025,.58,-2.59,1.09,-1.15,appliance);
    box(.34,.012,.43,-2.59,1.106,-1.15,dark);
    box(.045,.24,.045,-2.84,1.22,-1.15,appliance);
    box(.20,.045,.045,-2.76,1.34,-1.15,appliance);
    box(.045,.075,.045,-2.68,1.31,-1.15,appliance);
    // Placa vitrocerâmica com quatro zonas de aquecimento.
    box(.51,.025,.66,-2.59,1.09,.43,black);
    const burner=mat(0x55585b,{roughness:.55});
    for(const Z of [.27,.59])for(const X of [-2.72,-2.46]){
      const ring=new THREE.Mesh(new THREE.RingGeometry(.083,.093,24),burner);
      ring.rotation.x=-Math.PI/2;ring.position.set(X,1.104,Z);r.group.add(ring);
    }
    // Frigorífico de corpo único, duas portas e puxadores voltados para a sala.
    box(.69,1.85,.70,-2.50,1.085,1.48,appliance,true);
    box(.055,1.17,.665,-2.13,.805,1.48,appliance);
    box(.055,.61,.665,-2.13,1.715,1.48,appliance);
    box(.065,.30,.035,-2.075,1.13,1.23,dark);
    box(.065,.22,.035,-2.075,1.64,1.23,dark);
    // Armários superiores e exaustor, deixando espaço acima da bancada.
    for(const Z of [-1.35,-.65,.05]){
      box(.34,.67,.67,-2.73,2.27,Z,cabinet);
      box(.035,.62,.635,-2.54,2.27,Z,white);
      box(.045,.035,.18,-2.50,2.01,Z,appliance);
    }
    box(.44,.15,.64,-2.69,1.93,.75,appliance);
    box(.23,.53,.31,-2.79,2.26,.75,appliance);
    box(.35,.022,.49,-2.62,1.085,-.38,oak);
    box(.11,.23,.11,-2.84,1.20,-.62,white);
    table(1.85,.1,1.15,.65);chair(1.85,.80,1);
    // Quarto: cama, roupeiro e pequeno posto de trabalho.
    box(1.65,.34,2.10,-1.72,.33,-4.55,oak,true);
    box(1.60,.24,2.05,-1.72,.62,-4.55,white);
    box(1.60,.12,1.35,-1.72,.79,-4.25,fabric);
    box(.66,.12,.38,-1.72,.80,-5.30,white);
    box(1.65,.85,.10,-1.72,.9,-5.61,oak);
    box(.48,.50,.48,-.55,.41,-5.22,oak,true);
    box(1.4,2.05,.60,1.85,1.185,-5.53,oak,true);
    table(-.05,-2.48,1.35,.65);r.computer(-.05,-2.48);chair(-.05,-3.17,-1);
    story(r,{title:'Onde tudo começou',chapter:'01 · CASA · 2020',summary:'Uma pandemia, uma amizade e a descoberta da programação.',text:'Foi aqui, durante a pandemia, que começou a sua jornada pelo mundo das tecnologias de informação. Que antítese em relação àquilo que imaginava fazer quando terminou o secundário! Mas, afinal, quem sabe realmente o que quer nessa altura da vida? Em 2020, juntamente com um amigo de longa data, Micael iniciaria uma nova viagem: a descoberta do mundo da programação.',x:-.65,y:1.80,z:-1.94,yaw:0,w:2.1,h:1.2,color:'#514132'});
    story(r,{title:'2020',chapter:'O PRIMEIRO POSTO DE TRABALHO',summary:'O início de uma nova viagem.',text:'Em 2020, Micael e um amigo de longa data começaram a explorar o mundo da programação.',x:-.05,y:1.75,z:-2.14,yaw:Math.PI,w:1.15,h:.68,color:'#514132'});
    for(let i=0;i<3;i++)box(.19,.035,.28,.39,.998+i*.035,-2.51,[blue,oak,white][i]);

  }
  // UAb: duas divisões reais, biblioteca à entrada e sala de aula no fundo.
  {
    const libraryWall=interiorMaterial('plaster',0xe9e5d7);
    const classroomWall=interiorMaterial('plaster',0xe5edf5);
    const libraryFloor=interiorMaterial('parquet',0xe5d3b5);
    const classroomFloor=interiorMaterial('terrazzo',0xf0f2f4);
    const frame=interiorMaterial('brushed',0x536c7e,{metalness:.12});
    const bluePanel=interiorMaterial('acoustic',0x557c9c);
    const r=room({x:20,z:34,w:16,d:13,h:7,wall:libraryWall,interiorWall:libraryWall,roof:exteriorMaterial('metal',0x7d8b98),floor:libraryFloor,doorWidth:2});
    const {box,table,chair,shelf,computer,light,partition,group}=r;
    const facade=uabFacade(group,r.top);
    facade.updateMatrixWorld(true);
    // Batch the facade in room-local coordinates, retaining the roof and door separately.
    const facadeBatches=new Map(),inverse=facade.matrixWorld.clone().invert();
    facade.traverse(o=>{if(o.isMesh&&o.geometry.type==='BoxGeometry'){if(!facadeBatches.has(o.material))facadeBatches.set(o.material,[]);facadeBatches.get(o.material).push(o);}});
    for(const [material,meshes] of facadeBatches){if(meshes.length<2)continue;const parts=meshes.map(o=>o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld)));const merged=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());if(!merged)continue;const mesh=new THREE.Mesh(merged,material);mesh.receiveShadow=true;facade.add(mesh);for(const o of meshes)o.removeFromParent();}
    for(const X of [-5,0,5]){light(X,-3);light(X,3);}
    // Separação física completa: parede espessa e portal de 2 m.
    for(const X of [-4.445,4.445])box(6.89,6.84,.32,X,3.58,.4,libraryWall,true);
    box(2,4.45,.32,0,4.775,.4,libraryWall);
    // Materiais distintos dos dois lados, com soleira e portal em azul UAb.
    box(15.50,.018,6.44,0,.174,-2.845,classroomFloor);
    for(const X of [-4.445,4.445])box(6.86,3.3,.025,X,1.81,.207,classroomWall);
    // Trim overlaps the masonry volume without sharing its visible inner face.
    for(const X of [-1.035,1.035])box(.12,2.39,.43,X,1.355,.4,frame);
    box(2.19,.15,.43,0,2.55,.4,frame);
    box(2,.019,.42,0,.174,.4,frame);
    // Porta articulada de acesso à sala de aula, com colisão dinâmica.
    const hinge=new THREE.Group();hinge.position.set(-.98,.16,.4);group.add(hinge);
    const leaf=box(1.94,2.29,.085,.97,1.145,0,frame,false,hinge);
    const handle=box(.12,.10,.19,1.77,1.0,0,steel,false,hinge);
    const plaque=box(1.38,.29,.025,.97,1.79,.055,white,false,hinge);
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#e7edf2';ctx.fillRect(0,0,512,128);
    ctx.fillStyle='#23384b';ctx.font='bold 54px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('SALA DE AULA',256,64,480);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
    const nameMaterial=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});
    const doorSign=new THREE.Mesh(new THREE.PlaneGeometry(1.32,.25),nameMaterial);doorSign.position.set(.97,1.79,.071);hinge.add(doorSign);
    let angle=0,opened=false;
    const collider={type:'oriented',x:20,z:34.4,w:1.94,d:.085,angle:0};obstacles.push(collider);
    const sync=a=>{hinge.rotation.y=a;Object.assign(collider,{x:20-.98+.97*Math.cos(a),z:34.4-.97*Math.sin(a),angle:a});};
    sync(0);
    interactables.push({proximity:{x:20,z:34.4},meshes:[leaf,handle,plaque,doorSign],label:()=>opened?'Fechar sala de aula':'Abrir sala de aula',activate:()=>{opened=!opened;}});
    internalDoors.push((dt,p)=>{
      const goal=opened?Math.PI/2:0,a=angle+Math.sign(goal-angle)*Math.min(Math.abs(goal-angle),dt*2);
      const dx=p.x-(20-.98+.97*Math.cos(a)),dz=p.z-(34.4-.97*Math.sin(a));
      const lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);
      if(Math.hypot(Math.max(0,Math.abs(lx)-.97),Math.max(0,Math.abs(lz)-.043))>.36){angle=a;sync(a);}
    });
    // Revestimentos próprios e teto mais baixo para distinguir os ambientes.
    for(const X of [-7.86,7.86]){
      box(.025,3.05,6.32,X+(X>0?-.025:.025),1.685,-2.87,classroomWall);
      box(.045,.15,6.38,X,.245,-2.87,frame);
      box(.045,.15,5.75,X,.245,3.34,oak);
    }
    box(15.50,3.05,.025,0,1.685,-6.34,classroomWall);
    box(15.55,.11,5.77,0,3.65,3.34,libraryWall,false,r.top);
    box(15.55,.11,6.35,0,3.48,-2.95,classroomWall,false,r.top);
    for(const X of [-5.2,0,5.2]){
      box(2.2,.055,.22,X,3.56,3.1,lit,false,r.top);
      box(2.2,.055,.22,X,3.39,-3.0,lit,false,r.top);
    }
    for(const X of [-5.8,5.8])box(3.0,1.25,.04,X,2.40,-6.32,bluePanel);
    // Faixa de cor na biblioteca e painel de referência na sala de aulas.
    for(const X of [-4.5,4.5])box(6.7,.24,.035,X,2.85,.58,oak);
    box(4.95,.11,.08,0,3.1,-6.23,frame);
    story(r,{title:'A confirmação',chapter:'02 · UNIVERSIDADE ABERTA',summary:'Uma decisão tomada nos Caminhos de Santiago.',text:'Esta etapa nasceu da necessidade de confirmar aquilo que Micael tinha descoberto sobre si próprio. Foi durante uma viagem pelos Caminhos de Santiago que decidiu inscrever-se na faculdade, dando assim um novo significado ao percurso que tinha iniciado alguns anos antes. Era o momento de oficializar a sua entrada no mundo das tecnologias de informação.',x:2.30,y:1.85,z:.60,yaw:0,w:1.85,h:1.063});
    // Camino symbol on a small wall-mounted trail marker.
    const camino=document.createElement('canvas');camino.width=512;camino.height=256;const cc=camino.getContext('2d');cc.fillStyle='#174a8b';cc.fillRect(0,0,512,256);cc.strokeStyle='#ffdc42';cc.lineWidth=7;
    for(let i=0;i<9;i++){const a=Math.PI+i*Math.PI/8;cc.beginPath();cc.moveTo(150,165);cc.lineTo(150+90*Math.cos(a),165+90*Math.sin(a));cc.stroke();}
    cc.fillStyle='#ffdc42';cc.font='bold 92px system-ui';cc.fillText('→',280,145);cc.font='bold 25px system-ui';cc.fillText('CAMINHOS DE SANTIAGO',48,225);
    const ct=new THREE.CanvasTexture(camino);ct.colorSpace=THREE.SRGBColorSpace;const cm=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.58),new THREE.MeshBasicMaterial({map:ct,toneMapped:false}));cm.position.set(2.30,3.0,.62);cm.rotation.y=0;group.add(cm);
    // Biblioteca: estantes junto à divisória e mesas de leitura.
    for(const X of [-6.4,-4.4,4.4,6.4])shelf(X,.78,1.8);
    for(const X of [-5.0,5.0]){
      table(X,3.2,2.1,1.0);chair(X-.5,4.1);chair(X+.5,4.1);
      chair(X-.5,2.3,-1);chair(X+.5,2.3,-1);
    }
    // Sala de aula: filas de mesas orientadas para o quadro.
    for(const X of [-5.2,-2.1,2.1,5.2])for(const Z of [-1.2,-3.25]){
      table(X,Z,1.7,.70);chair(X,Z+.75);
    }
    box(4.8,1.6,.09,0,2.1,-6.27,dark);
    box(4.6,1.42,.018,0,2.1,-6.21,white);
    table(0,-5.0,2.0,.75);computer(0,-5.0);
    // Identificação de ambas as divisões com texto grande.
    for(const [name,Z,rotation] of [['SALA DE AULA',.58,0],['BIBLIOTECA',.22,Math.PI]]){
      const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#23384b';ctx.fillRect(0,0,1024,256);
      ctx.fillStyle='#fff';ctx.font='bold 115px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,512,128,970);
      const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=16;
      const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.0,.75),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
      sign.position.set(0,3.15,Z);sign.rotation.y=rotation;group.add(sign);
    }
  }
  // Dachser: 70% do comprimento em X para armazém, 30% para escritório.
  {
    const industrialFloor=interiorMaterial('epoxy',0x92989c,{roughness:.65});
    const r=room({x:0,z:-56,w:51,d:26,h:10,wall:exteriorMaterial('concrete',0xe0e2e4),roof:exteriorMaterial('metal',0x57616b),floor:industrialFloor,doorWidth:2.8,doorX:18});
    const {box,partition,table,chair,computer,light}=r;
    const split=10.2;
    const officeBlue=interiorMaterial('laminate',0x315b84),officeWhite=interiorMaterial('laminate',0xf3f4f4),deskTop=interiorMaterial('wood',0xd6c6ab),officeWall=interiorMaterial('plaster',0xe8ecf1);
    const stripe=mat(0xe5b632),officeFloor=interiorMaterial('terrazzo',0xf2f1e8);
    // Escritório separado por parede completa e entrada junto à fachada sul.
    partition(.22,21.69,split,-2.045,9.84);partition(.22,1.49,split,12.035,9.84);
    box(.22,7.44,2.6,split,6.28,9.99,white);
    // Porta de ligação interna, abre para o armazém e acompanha a colisão.
    const gate=new THREE.Group();gate.position.set(split,.16,8.80);r.group.add(gate);
    const gateLeaf=box(.085,2.25,2.36,0,1.125,1.18,officeBlue,false,gate);
    const gateHandle=box(.19,.12,.08,0,1.02,2.19,steel,false,gate);
    const gateCollider={type:'oriented',x:split,z:-56+9.98,w:2.36,d:.085,angle:Math.PI/2};obstacles.push(gateCollider);
    let gateAngle=0,gateOpen=false;
    function syncGate(a){gate.rotation.y=a;Object.assign(gateCollider,{x:split+1.18*Math.sin(a),z:-56+8.80+1.18*Math.cos(a),angle:a-Math.PI/2});}
    syncGate(0);
    interactables.push({proximity:{x:split,z:-56+9.98},meshes:[gateLeaf,gateHandle],label:()=>gateOpen?'Fechar acesso ao armazém':'Abrir acesso ao armazém',activate:()=>{gateOpen=!gateOpen;}});
    internalDoors.push((dt,p)=>{
      const goal=gateOpen?-Math.PI/2:0,a=gateAngle+Math.sign(goal-gateAngle)*Math.min(Math.abs(goal-gateAngle),dt*2);
      const dx=p.x-(split+1.18*Math.sin(a)),dz=p.z-(-56+8.80+1.18*Math.cos(a)),theta=a-Math.PI/2;
      if(Math.hypot(Math.max(0,Math.abs(dx*Math.cos(theta)-dz*Math.sin(theta))-1.18),Math.max(0,Math.abs(dx*Math.sin(theta)+dz*Math.cos(theta))-.043))>.36){gateAngle=a;syncGate(a);}
    });
    box(14.85,.018,25.55,17.73,.172,0,officeFloor);
    box(14.85,.10,25.55,17.73,3.55,0,white,false,r.top);
    for(const X of [-20,-11,-2,7,14,22])for(const Z of [-9,1,9])light(X,Z,0xe8f2ff);
    for(const X of [14,22])for(const Z of [-9,1,9])box(2.1,.07,.38,X,3.44,Z,lit,false,r.top);
    const rackStart=r.group.children.length;
    // Racks com quatro níveis, corredores de 3–4 m e paletes em escala humana.
    for(const X of [-22,-16,-10,-4,2,7])for(const Z of [-9,-4,1]){
      const W=2.2,D=3.8;
      obstacles.push({type:'box',x:X,z:-56+Z,w:W,d:D});
      for(const a of [-1,1])for(const b of [-1,1])box(.12,6.2,.12,X+a*1.04,3.26,Z+b*1.82,blue);
      for(const Y of [.26,1.80,3.34,4.88]){
        box(W,.13,D,X,Y,Z,yellow);
        for(const P of [-1.2,0,1.2]){
          for(let k=0;k<3;k++)box(1.75,.09,.26,X,Y+.11,Z+P+(k-1)*.34,oak);
          box(1.65,.95,1.04,X,Y+.65,Z+P,cardboard);
          box(.07,.95,1.05,X,Y+.65,Z+P,white);
        }
      }
    }
    // Agrupar caixas, paletes e prateleiras em lotes por material e corredor.
    const rackBatches=new Map();
    for(const mesh of r.group.children.slice(rackStart)){
      if(!mesh.isMesh)continue;
      const key=mesh.material.uuid+':'+Math.floor(mesh.position.x/6)+':'+Math.floor(mesh.position.z/10);
      if(!rackBatches.has(key))rackBatches.set(key,[]);
      rackBatches.get(key).push(mesh);
    }
    for(const batch of rackBatches.values()){
      if(batch.length<2)continue;
      const parts=batch.map(mesh=>{mesh.updateMatrix();return mesh.geometry.clone().applyMatrix4(mesh.matrix);});
      const geometry=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());if(!geometry)continue;
      const merged=new THREE.Mesh(geometry,batch[0].material);merged.castShadow=true;merged.receiveShadow=true;r.group.add(merged);
      for(const mesh of batch){mesh.removeFromParent();mesh.geometry.dispose();}
    }
    // Marcações de segurança no chão e corredor pedonal junto ao escritório.
    for(const X of [-24,-19,-13,-7,-1,5,9])box(.075,.012,21,X,.169,-1.0,stripe);
    for(const Z of [-11.6,5.0,7.2])box(35,.012,.075,-7.5,.169,Z,stripe);
    for(let k=0;k<10;k++)box(.48,.012,1.7,-9+k*1.65,.169,9.7,white);
    // Portões de cais no interior, alinhados com as docas exteriores.
    const dock=interiorMaterial('metal',0x9ca5ae);
    for(const X of [-21,-14,-7,0,7]){
      box(3.2,4.0,.07,X,2.16,-12.84,dark);
      box(2.85,3.65,.085,X,2.02,-12.79,dock);
      for(let j=1;j<8;j++)box(2.84,.045,.02,X,.35+j*.44,-12.735,dark);
    }
    // Forklifts work inside two longitudinal rack aisles, with loading stations at both ends.
    function forklift(aisle,phase){
      const start=-8.9,end=7.1;
      const vehicle=new THREE.Group();r.group.add(vehicle);
      const parts=[],wheels=[];
      function piece(W,H,D,X,Y,Z,M,parent=vehicle){const o=box(W,H,D,X,Y,Z,M,false,parent);o.userData.noBatch=true;parts.push(o);return o;}
      piece(1.03,.64,1.55,0,.62,0,yellow);piece(.88,.16,1.13,0,1.0,0,black);
      piece(.44,.12,.43,0,1.11,0,black);piece(.44,.48,.12,0,1.32,.18,black);
      const forks=new THREE.Group();vehicle.add(forks);
      for(const side of [-1,1]){
        for(const z of [-.52,.52]){
          const axle=new THREE.Group();axle.position.set(side*.53,.36,z);vehicle.add(axle);
          const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.16,16),black);wheel.rotation.z=Math.PI/2;axle.add(wheel);wheel.userData.noBatch=true;wheels.push(axle);
          piece(.065,1.4,.065,side*.46,1.62,z*.83,dark);
        }
        piece(.08,1.95,.10,side*.35,1.30,-.87,steel);
        piece(.12,.08,.92,side*.30,.29,-1.28,steel,forks);
      }
      piece(1.04,.10,1.15,0,2.36,0,dark);piece(.82,.09,.09,0,.85,-.87,steel,forks);
      const beaconMat=new THREE.MeshBasicMaterial({color:0xffa629});
      piece(.15,.16,.15,0,2.49,.33,beaconMat);
      for(const side of [-1,1])piece(.10,.10,.045,side*.37,.83,-.79,new THREE.MeshBasicMaterial({color:0xfff0cc}));
      // One real pallet per work cell, moved continuously between two marked stations.
      const laneX=aisle,reach=1.38,mid=-1.5;
      const pallet=new THREE.Group();r.group.add(pallet);
      const palletWood=mat(0xc49359);
      function cargoPiece(w,h,d,x,y,z,material){const o=box(w,h,d,x,y,z,material,false,pallet);o.userData.noBatch=true;return o;}
      for(const z of [-.38,0,.38])cargoPiece(1.10,.055,.15,0,.025,z,palletWood);
      for(const x of [-.43,0,.43])for(const z of [-.38,0,.38])cargoPiece(.12,.12,.13,x,.105,z,palletWood);
      for(let j=0;j<5;j++)cargoPiece(1.10,.055,.17,0,.19,-.4+j*.20,palletWood);
      cargoPiece(.98,.74,.87,0,.60,0,cardboard);
      for(const x of [-.30,.30])cargoPiece(.045,.75,.88,x,.60,0,white);
      const left=start-reach,right=end+reach;
      for(const sx of [left,right]){
        box(1.55,.012,1.55,laneX,.178,sx,stripe);
        box(1.37,.014,1.37,laneX,.187,sx,industrialFloor);
      }
      const collider={type:'oriented',x:0,z:0,w:1.30,d:2.86,angle:0};obstacles.push(collider);
      const cargoCollider={type:'box',x:laneX,z:-56+left,w:1.10,d:1.0};obstacles.push(cargoCollider);
      const L=0,R=Math.PI,H=.38;
      // Each keyframe specifies vehicle x, yaw, fork lift, pallet attachment and station.
      // Reverse away from a pallet, turn only at the clear central point, then approach.
      const frames=[
        [0,start+1.5,L,0,false,left],[2,start,L,0,false,left],
        [3.4,start,L,H,true,left],[7,mid,L,H,true,left],[9,mid,R,H,true,left],
        [13,end,R,H,true,left],[14.5,end,R,0,true,right],[14.6,end,R,0,false,right],
        [16.4,end-1.5,R,0,false,right],[18,end,R,0,false,right],
        [19.4,end,R,H,true,right],[23,mid,R,H,true,right],[25,mid,L,H,true,right],
        [29,start,L,H,true,right],[30.5,start,L,0,true,left],[30.6,start,L,0,false,left],
        [32.5,start+1.5,L,0,false,left]
      ];
      let t=phase,previousX=null;
      function pose(time){
        const cycle=time%32.5;let j=0;while(j<frames.length-2&&cycle>=frames[j+1][0])j++;
        const a=frames[j],b=frames[j+1],u=(cycle-a[0])/(b[0]-a[0]),s=u*u*(3-2*u);
        // Attach exactly when lifting begins; detach only after fully lowering.
        const loaded=a[4]||(b[4]&&b[3]>a[3]);
        return {x:a[1]+(b[1]-a[1])*s,yaw:a[2]+(b[2]-a[2])*s,lift:a[3]+(b[3]-a[3])*s,loaded,station:a[5]};
      }
      function sync(q){
        vehicle.position.set(laneX,0,q.x);vehicle.rotation.y=q.yaw;forks.position.y=q.lift;
        const sn=Math.sin(q.yaw),co=Math.cos(q.yaw);
        Object.assign(collider,{x:laneX-.48*sn,z:-56+q.x-.48*co,angle:q.yaw});
        const px=q.loaded?laneX-reach*sn:laneX,pz=q.loaded?q.x-reach*co:q.station;
        pallet.position.set(px,.20+q.lift*(q.loaded?1:0),pz);
        pallet.rotation.y=q.loaded?q.yaw:0;
        Object.assign(cargoCollider,{x:px,z:-56+pz,w:1.12,d:1.12});
      }
      sync(pose(t));
      movingVehicles.push((dt,p,mode)=>{
        if(mode==='first'&&Math.hypot(p.x-laneX,p.z+56-vehicle.position.z)>55)return;
        const q=pose(t+dt);
        if(Math.hypot(p.x-laneX,p.z+56-q.x)<2.55||Math.hypot(p.x-laneX,p.z+56-vehicle.position.z)<2.55){beaconMat.color.setHex(0xff5020);return;}
        t+=dt;const travel=previousX===null?0:q.x-previousX;previousX=q.x;sync(q);
        for(const wheel of wheels)wheel.rotation.x+=(-travel*Math.cos(q.yaw))/.25;
        beaconMat.color.setHex(Math.sin(t*7)>0?0xffbe38:0x9e5914);
      });
    }
    forklift(-19,0);forklift(-7,9);
    // Receção, open space e zona técnica, à escala humana.
    const extraStart=r.group.children.length;
    function signAt(text,X,Y,Z,W=2.5,H=.5,rot=0){
      const cv=document.createElement('canvas');cv.width=512;cv.height=128;
      const ct=cv.getContext('2d');ct.fillStyle='#175b98';ct.fillRect(0,0,512,128);ct.fillStyle='#fff';ct.font='bold 54px system-ui';ct.textAlign='center';ct.textBaseline='middle';ct.fillText(text,256,64,480);
      const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;
      const o=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));o.position.set(X,Y,Z);o.rotation.y=rot;r.group.add(o);
    }
    // Balcão visível da entrada, corredor livre à esquerda para o armazém.
    box(4.0,1.05,.72,20.0,.685,8.0,officeBlue,true);
    box(4.15,.09,.91,20.0,1.25,8.0,deskTop);
    box(.09,.95,.95,22.0,.64,7.49,officeBlue,true);
    computer(20.3,7.96);chair(20.3,6.9,-1);
    signAt('RECEÇÃO',20, .87,8.38,2.4,.48);
    signAt('DACHSER',18,2.85,12.76,3.8,.65,Math.PI);
    signAt('ARMAZÉM',10.34,2.80,9.99,2.25,.44,Math.PI/2);
    signAt('ESCRITÓRIO',10.06,2.80,9.99,2.25,.44,-Math.PI/2);
    // Espera junto à parede, sem ocupar a porta.
    for(const Z of [10.1,11.1]){box(.75,.40,.86,24.5,.51,Z,fabric,true);box(.16,.67,.86,24.82,.85,Z,fabric);}
    box(.65,.12,.70,23.3,.67,10.6,deskTop,true);
    // Open office com seis postos, acesso de 2 m entre as filas.
    for(const X of [14.2,20.7])for(const Z of [-.8,2.2,5.0]){
      table(X,Z,2.7,.85);computer(X-.62,Z);computer(X+.62,Z);chair(X,Z+.9);
      box(.38,.60,.54,X+1.03,.49,Z,officeWhite,true);
      box(.25,.032,.31,X+.95,.995,Z+.20,white);
    }
    // Armários e multifunções.
    for(const Z of [-.5,2.0,4.5]){box(.56,1.9,1.55,24.85,1.11,Z,officeWhite,true);box(.045,.12,.25,24.55,1.22,Z,steel);}
    box(1.7,.75,.70,11.0,.535,3.4,officeWhite,true);
    box(.72,.60,.57,11.0,1.21,3.4,steel);
    box(.72,.07,.55,11.0,1.54,3.4,black);
    box(.42,.05,.22,11.0,1.58,3.52,white);
    // Divisão IT: parede transversal com passagem livre no centro.
    for(const [X,W] of [[13.4,5.8],[22.4,5.8]])box(W,3.28,.18,X,1.80,-6.0,officeWall,true);
    box(3.2,.72,.18,17.9,3.08,-6,officeWall);
    signAt('IT SUPPORT',17.9,2.90,-5.89,2.6,.47);
    table(14,-9.6,2.8,1.0);computer(13.45,-9.6);computer(14.55,-9.6);chair(14,-8.5);
    box(1.0,2.15,1.02,23.7,1.24,-10.9,dark,true);
    for(let k=0;k<8;k++){box(.90,.16,.05,23.7,.48+k*.23,-10.365,steel);for(let n=0;n<6;n++)box(.065,.035,.025,23.38+n*.11,.48+k*.23,-10.325,blue);}
    box(.92,.24,.055,23.7,.39,-10.33,black);
    box(3.7,1.45,.065,18.3,2.0,-12.76,officeWhite);
    for(let k=0;k<4;k++)box(2.6-k*.28,.025,.025,18.1,2.45-k*.21,-12.71,officeBlue);
    signAt('REDE · SUPORTE · SISTEMAS',18.3,2.85,-12.68,3.8,.42);
    box(2.42,1.22,.07,20,1.83,8.48,officeBlue);box(.10,.22,.12,20,1.29,8.48,steel);
    story(r,{title:'A evolução profissional',chapter:'03 · DACHSER PORTUGAL',summary:'Do armazém ao escritório e ao departamento de IT.',text:'Foi aqui que Micael iniciou o seu percurso profissional, trabalhando no armazém. De forma natural, foi passando para o escritório e, mais tarde, fruto do novo capítulo que começava a escrever na sua vida, acabou por integrar o departamento de IT da DACHSER Portugal. É neste departamento que desempenha, até hoje, a função de IT Coordinator.',x:20,y:1.83,z:8.53,yaw:0,w:2.35,h:1.15});
    story(r,{title:'01 · Armazém',chapter:'O INÍCIO PROFISSIONAL',summary:'A primeira etapa na logística.',text:'O percurso profissional começou no armazém da DACHSER.',x:10.04,y:2.1,z:7.0,yaw:-Math.PI/2,w:1.7,h:.9});
    story(r,{title:'02 · Escritório',chapter:'UMA NOVA RESPONSABILIDADE',summary:'Do trabalho operacional ao escritório.',text:'De forma natural, Micael foi passando do armazém para o escritório.',x:10.34,y:2.1,z:6.8,yaw:Math.PI/2,w:1.7,h:.9});
    story(r,{title:'03 · IT Coordinator',chapter:'O NOVO CAPÍTULO',summary:'Rede, suporte e sistemas.',text:'Micael integrou o departamento de IT da DACHSER Portugal, onde desempenha a função de IT Coordinator.',x:18.3,y:2.0,z:-12.61,w:2.6,h:1.2});
    // Staging de mercadoria próximo dos cais, fora dos corredores.
    const cargo=interiorMaterial('wood',0xc7a779);
    for(const X of [-24,-18,-12,-6,1,7]){
      // zona de preparação no corredor frontal, afastada dos empilhadores.
      const Z=5.1;
      box(1.8,.012,1.6,X,.176,Z,stripe);
      box(1.56,.014,1.38,X,.184,Z,industrialFloor);
      for(let n=0;n<3;n++)box(1.2,.10,.26,X,.25,Z+(n-1)*.34,cargo);
      box(1.08,.72,.91,X,.67,Z,cardboard,true);
      box(.075,.72,.93,X,.67,Z,white);
    }
    // Proteções de colunas e sinalética industrial.
    for(const X of [-24,-18,-12,-6,0,6]){
      box(.16,1.0,.16,X,.66,-11.2,yellow,true);
      for(const Y of [.36,.72])box(.17,.14,.17,X,Y,-11.2,black);
    }
    signAt('STAGING / EXPEDIÇÃO',-14,2.8,-12.65,4.6,.55);
    signAt('CIRCULAÇÃO PEDONAL',-7,2.9,12.76,4.4,.55,Math.PI);
    // Lotes estáticos por material e zona; manter sinalética e portas separadas.
    const extraBatches=new Map();
    for(const mesh of r.group.children.slice(extraStart)){
      if(!mesh.isMesh||mesh.geometry.type!=='BoxGeometry')continue;
      const key=[mesh.material.uuid,Math.floor(mesh.position.x/6),Math.floor(mesh.position.z/6)].join(':');
      if(!extraBatches.has(key))extraBatches.set(key,[]);
      extraBatches.get(key).push(mesh);
    }
    for(const batch of extraBatches.values()){
      if(batch.length<2)continue;
      const parts=batch.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix);});
      const geometry=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());if(!geometry)continue;
      const merged=new THREE.Mesh(geometry,batch[0].material);merged.castShadow=true;merged.receiveShadow=true;r.group.add(merged);
      for(const o of batch){o.removeFromParent();o.geometry.dispose();}
    }
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#13579b';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#fff';ctx.font='bold 126px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('DACHSER',512,128);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(5,1.25),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));sign.position.set(-6,7.1,-12.86);r.group.add(sign);
  }
  const storyHint=document.createElement('div');storyHint.style.cssText='position:fixed;top:15%;left:50%;transform:translateX(-50%);background:#192837eb;color:#ffdf77;padding:10px 16px;border:1px solid #d6ad48;border-radius:8px;z-index:5;pointer-events:none;font:600 14px system-ui;text-align:center;max-width:90vw';storyHint.hidden=true;document.body.append(storyHint);
  function updateStories(dt,p,mode){
    let nearest=null,dist=Infinity;
    for(const entry of storyMarkers){
      const g=entry.group.position;
      const inRoom=g.x===-19?Math.abs(p.x+19)<3.1&&Math.abs(p.z-34)<6:g.x===20?Math.abs(p.x-20)<8&&Math.abs(p.z-34)<6.5:Math.abs(p.x)<25.5&&Math.abs(p.z+56)<13;
      if(mode==='first'&&inRoom&&!entry.read&&entry.main){const d=Math.hypot(p.x-g.x-entry.panel.position.x,p.z-g.z-entry.panel.position.z);if(d<dist){dist=d;nearest=entry;}}
    }
    storyHint.hidden=!nearest;
    if(nearest)storyHint.textContent='Descobre a história deste local · Procura o painel com a moldura dourada e carrega em E';
  }
  return {interactables,update(dt,p,mode){for(const r of rooms)r.update(dt,p,mode);for(const update of internalDoors)update(dt,p);for(const move of movingVehicles)move(dt,p,mode);updateStories(dt,p,mode);}};
}
