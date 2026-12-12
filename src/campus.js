import * as THREE from 'three';
import { createFountain } from './fountain.js';
import { createPeople } from './people.js';
import { createDialogueSystem } from './dialogue.js';
import { createHelpTerminal } from './help-terminal.js';
import { createNextSeatDemo } from './nextseat-demo.js';
import { dutchFacade, dutchRow } from './architecture.js';
import { exteriorMaterial, metricBox, metricCylinder, organicGrass } from './materials.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createNavigation } from './navigation.js';
import { createProjectsHall } from './projects-hall.js';
import { createInteriors } from './interiors.js';

// Initial asset loading and first rendered frame gate.
const boot=window.portfolioBoot;
let initialAssetsReady=false,firstFrameReady=false,bootFinished=false,bootBuilding=true;
const manager=THREE.DefaultLoadingManager;
manager.onStart=()=>{initialAssetsReady=false;if(boot)boot.assetStarted=true;};
manager.onProgress=(url,loaded,total)=>{boot?.set(55+35*loaded/Math.max(1,total),'A carregar texturas e imagens…');};
manager.onLoad=()=>{initialAssetsReady=true;};
manager.onError=url=>{console.warn('Recurso indisponível:',url);};
function finishBoot(){
  if(bootFinished||bootBuilding||!initialAssetsReady||!firstFrameReady)return;
  bootFinished=true;boot?.set(100,'Tudo pronto!');
  requestAnimationFrame(()=>requestAnimationFrame(()=>boot?.done()));
}
boot?.set(20,'A construir o campus 3D…');
// Primeiro protótipo do campus: volumes, caminhos e orientação.
// Escala de referência: 1 unidade = 1 metro virtual. Norte = Z negativo.
// A vista aérea serve para depuração; a navegação FPV é implementada em navigation.js.
const HUMAN = Object.freeze({
  height: 1.75, eyeHeight: 1.68,
  doorHeight: 2.15, doorWidth: 1.20,
  seatHeight: .45, seatDepth: .43, benchLength: 1.60,
  fountainRimHeight: .50
});
const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#b9d4e8');
scene.fog = new THREE.Fog('#b9d4e8', 105, 175);
const camera = new THREE.PerspectiveCamera(48, 1, .1, 220);
camera.position.set(46, 68, 78);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.0));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.55;

scene.add(new THREE.HemisphereLight(0xe9f3ff, 0x6e8057, 2.0));
const sun = new THREE.DirectionalLight(0xffeed3, 2.7);
sun.position.set(-35, 66, 24);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -80;
sun.shadow.camera.right = 80;
sun.shadow.camera.top = 115;
sun.shadow.camera.bottom = -115;
sun.shadow.normalBias = .025;
scene.add(sun);

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .83, ...extra });
const ground = organicGrass(), pavement = exteriorMaterial('pavement','#ded1b9'), road = exteriorMaterial('asphalt','#666c72');
const building = exteriorMaterial('plaster','#e0e0df'), windowMat = mat('#779ba8', { metalness: .15, roughness: .24 });
const roofMat = exteriorMaterial('metal','#858b92'), dark = mat('#3c4b59'), white = mat('#f0e6ce');
const water = mat('#64bce5', { metalness: .2, roughness: .15 }), trunk = exteriorMaterial('bark','#87684a'), leaves = [exteriorMaterial('foliage','#5e9b56'),exteriorMaterial('foliage','#78ac65'),exteriorMaterial('foliage','#4c804b')];
const blue = mat('#276eae', { emissive: '#124477', emissiveIntensity: .22 });

// Obstáculos simplificados em coordenadas do mundo (XZ).
const obstacles = [];
const addBoxObstacle=(x,z,w,d)=>obstacles.push({type:'box',x,z,w,d});
const addCircleObstacle=(x,z,r)=>obstacles.push({type:'circle',x,z,r});

function block(w,h,d,x,y,z,material,parent=scene,shadow=true) {
  const o = new THREE.Mesh(metricBox(w,h,d,material), material);
  o.position.set(x,y,z); o.castShadow=shadow; o.receiveShadow=true; parent.add(o); return o;
}
function plane(w,d,x,z,material,y=.015){ return block(w,.05,d,x,y,z,material,scene,false); }
function label(text,x,y,z,width=14) {
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const ctx=c.getContext('2d'); ctx.fillStyle='#15232bea';ctx.fillRect(0,0,1024,256);
  ctx.fillStyle='#ffffff';ctx.font='bold 76px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,512,128,970);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
  const o=new THREE.Mesh(new THREE.PlaneGeometry(width,width/4),new THREE.MeshBasicMaterial({map:texture,transparent:true,side:THREE.DoubleSide,depthWrite:false}));
  o.position.set(x,y,z);o.rotation.x=-Math.PI/2;scene.add(o);
}
function windows(x,z,w,d,height,floors=2){
  for(let f=0;f<floors;f++){
    const y=1.25+f*(height-1.2)/floors;
    for(let i=-w/2+1.5;i<w/2-1;i+=2.5){
      block(1.15,1.1,.08,x+i,y,z+d/2+.055,windowMat,scene,false);
      block(1.15,1.1,.08,x+i,y,z-d/2-.055,windowMat,scene,false);
    }
  }
}
function structure(name,x,z,w,d,h,accent=roofMat,floors=2){
  addBoxObstacle(x,z,w,d);
  block(w,h,d,x,h/2,z,building);
  block(w+.7,.45,d+.7,x,h+.24,z,accent);
  // Porta com altura humana: ainda não é um vão real transitável.
  block(HUMAN.doorWidth,HUMAN.doorHeight,.14,x,HUMAN.doorHeight/2,z+d/2+.13,dark,scene,false);
  windows(x,z,w,d,h,floors);

}
function tree(x,z,scale=1,variant=0) {
  // Colisão apenas com o tronco, não com toda a copa.
  addCircleObstacle(x,z,.31*scale);
  // Árvores de parque: ~6 m de altura para escala 1, sem copa ao nível dos olhos.
  const trunkHeight=3.25*scale, canopyRadius=1.55*scale;
  const c=new THREE.Mesh(metricCylinder(new THREE.CylinderGeometry(.19*scale,.29*scale,trunkHeight,12),trunk,.24*scale,trunkHeight),trunk);
  c.position.set(x,trunkHeight/2,z);c.castShadow=true;scene.add(c);
  const canopy=new THREE.Mesh(new THREE.IcosahedronGeometry(canopyRadius,4),leaves[Math.floor((Math.abs(x*13+z*17))%leaves.length)]);
  if(variant===1){
    const pos=canopy.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const X=pos.getX(i),Y=pos.getY(i),Z=pos.getZ(i);
      const f=1+.09*Math.sin(X*4/scale+Z*3/scale)*Math.cos(Y*4/scale);
      pos.setXYZ(i,X*f*1.18,Y*f*.84,Z*f*1.12);
    }
    pos.needsUpdate=true;
    // Average normals at coincident vertices for smooth shading of the deformed canopy.
    canopy.geometry.computeVertexNormals();
    const normals=canopy.geometry.attributes.normal, sums=new Map();
    const key=i=>[pos.getX(i),pos.getY(i),pos.getZ(i)].map(v=>Math.round(v*100000)).join(',');
    for(let i=0;i<pos.count;i++){
      const k=key(i),n=sums.get(k)||new THREE.Vector3();
      n.x+=normals.getX(i);n.y+=normals.getY(i);n.z+=normals.getZ(i);sums.set(k,n);
    }
    for(const n of sums.values())n.normalize();
    for(let i=0;i<pos.count;i++){const n=sums.get(key(i));normals.setXYZ(i,n.x,n.y,n.z);}
    normals.needsUpdate=true;canopy.geometry.computeBoundingSphere();
  }
  canopy.position.set(x,trunkHeight+canopyRadius*.85,z);canopy.castShadow=true;scene.add(canopy);
}
// Wooden wayfinding signs. Independent front/back textures avoid mirrored text.
const signWood=exteriorMaterial('wood','#805b3b'),signPostWood=exteriorMaterial('wood','#67462d');
const signInk='#fff1d2';
function woodenFace(text,arrow,w,h,x,y,z,yaw,parent){
  const cv=document.createElement('canvas');cv.width=2048;cv.height=512;
  const ctx=cv.getContext('2d');ctx.scale(2,2);ctx.clearRect(0,0,1024,256);
  ctx.strokeStyle='#e2bc8355';ctx.lineWidth=5;ctx.strokeRect(18,18,988,220);
  ctx.fillStyle=signInk;ctx.font='bold 84px system-ui';ctx.textBaseline='middle';ctx.textAlign='center';
  // Draw arrows in canvas rather than relying on platform emoji/fonts.
  const ax=arrow==='←'?104:920,ay=128;
  if(arrow){
    ctx.save();ctx.translate(ax,ay);
    ctx.rotate(arrow==='←'?Math.PI:arrow==='↑'?-Math.PI/2:arrow==='↓'?Math.PI/2:0);
    ctx.beginPath();ctx.moveTo(-44,-11);ctx.lineTo(9,-11);ctx.lineTo(9,-34);ctx.lineTo(49,0);ctx.lineTo(9,34);ctx.lineTo(9,11);ctx.lineTo(-44,11);ctx.closePath();ctx.fill();ctx.restore();
  }
  ctx.fillText(text,arrow==='←'?558:arrow?466:512,130,arrow?730:900);
  const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false,side:THREE.FrontSide}));
  face.position.set(x,y,z);face.rotation.y=yaw;parent.add(face);
}
function directionalSign(x,z,yaw,boards){
  const g=new THREE.Group();g.position.set(x,.10,z);g.rotation.y=yaw;scene.add(g);
  const height=1.86;
  block(.105,height,.105,0,height/2,0,signPostWood,g);
  const base=block(.20,.10,.20,0,.05,0,signPostWood,g);
  addCircleObstacle(x,z,.15);
  for(let j=0;j<boards.length;j++){
    const {name,meters,arrow}=boards[j],y=1.69-j*.255,w=1.18,h=.215;
    const text=name+' · '+Math.round(meters)+' m';
    block(w,h,.065,0,y,.04,signWood,g);
    woodenFace(text,arrow,w-.025,h-.012,0,y,.077,0,g);
    // Reverse is plain wood; lettering belongs only on the front.
  }
  // Clear a small patch of grass under each post, not the walking route.
  pedestrianAreas.push({type:'circle',x,z,r:.24});
}
function buildingMarker(name,x,z,yaw=0){
  const g=new THREE.Group();g.position.set(x,.14,z);g.rotation.y=yaw;scene.add(g);
  block(.10,1.30,.10,0,.65,0,signPostWood,g);
  block(1.05,.27,.075,0,1.20,.04,signWood,g);
  woodenFace(name,null,1.02,.25,0,1.20,.082,0,g);

  addCircleObstacle(x,z,.14);
  pedestrianAreas.push({type:'circle',x,z,r:.23});
}
// Expanded campus: 3 m on each side, preserving all building positions.
const campusWidth=70, perimeterX=32;
plane(campusWidth,146,0,-25,ground,0);
// Continuous rectangular perimeter, with no overlapping road surfaces.
plane(campusWidth,3.5,0,45,road,.06);
plane(campusWidth,5.5,0,-94,road,.06);
const sideRoadStart=-91.25,sideRoadEnd=43.25;
for(const x of [-perimeterX,perimeterX])plane(5.5,sideRoadEnd-sideRoadStart,x,(sideRoadStart+sideRoadEnd)/2,road,.06);
const roadPaint=mat('#d6d5ca');
for(let x=-30;x<=30;x+=6)for(const z of [-94,45])plane(2.2,.09,x,z,roadPaint,.091);
for(let z=-90;z+1.1<=sideRoadEnd;z+=6)for(const x of [-perimeterX,perimeterX])plane(.09,2.2,x,z,roadPaint,.091);
// UAb parking: seven 2.5 m bays, 5 m deep, with a 6 m access aisle.
// The east edge meets the perimeter road exactly; the lot stays between both buildings.
const uabParking={left:11.75,right:29.25,near:10.5,far:21.5,bayWidth:2.5};
plane(17.5,11,20.5,16,road,.06);
for(let i=0;i<=7;i++)plane(.075,4.9,uabParking.left+i*uabParking.bayWidth,19.0,roadPaint,.091);
plane(17.5,.075,20.5,21.45,roadPaint,.091);
// Small kerb and pedestrian connection behind the university.
plane(17.5,.65,20.5,21.825,pavement,.085);
// Rede pedonal orgânica: curvas suaves, praça central e acessos por destino.
const pedestrianAreas=[];
function pathDistance(x,z,p){
  if(p.type==='circle')return Math.hypot(x-p.x,z-p.z)-p.r;
  const dx=p.bx-p.ax,dz=p.bz-p.az,l=dx*dx+dz*dz;
  const t=l?Math.max(0,Math.min(1,((x-p.ax)*dx+(z-p.az)*dz)/l)):0;
  return Math.hypot(x-p.ax-t*dx,z-p.az-t*dz)-p.r;
}
function pavedCircle(x,z,r){
  pedestrianAreas.push({type:'circle',x,z,r});
  const g=new THREE.CircleGeometry(r,64);
  const uv=g.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,(g.attributes.position.getX(j)+x)/2,(z-g.attributes.position.getY(j))/2);
  const mesh=new THREE.Mesh(g,pavement);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.150,z);mesh.receiveShadow=true;scene.add(mesh);
}
function walkCurve(points,width=3){
  const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal');
  const samples=curve.getPoints(Math.max(8,Math.ceil(curve.getLength()/0.65)));
  const positions=[],uv=[],indices=[];
  for(let j=0;j<samples.length;j++){
    const p=samples[j],prev=samples[Math.max(0,j-1)],next=samples[Math.min(samples.length-1,j+1)];
    const dx=next.x-prev.x,dz=next.z-prev.z,len=Math.hypot(dx,dz)||1;
    for(const side of [-1,1]){
      const x=p.x+side*(-dz/len)*width/2,z=p.z+side*(dx/len)*width/2;
      positions.push(x,.149,z);uv.push(x/2,z/2);
    }
    if(j){
      const k=2*j;indices.push(k-2,k-1,k,k-1,k+1,k);
      pedestrianAreas.push({type:'segment',ax:prev.x,az:prev.z,bx:p.x,bz:p.z,r:width/2});
    }
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  // Corrigir orientação das faces para cima.
  if(geo.attributes.normal.getY(0)<0){for(let j=0;j<indices.length;j+=3)[indices[j+1],indices[j+2]]=[indices[j+2],indices[j+1]];geo.setIndex(indices);geo.computeVertexNormals();}
  const mesh=new THREE.Mesh(geo,pavement);mesh.receiveShadow=true;scene.add(mesh);
  for(const p of [samples[0],samples[samples.length-1]])pavedCircle(p.x,p.z,width/2);
}
function walk(x1,z1,x2,z2,width=3){walkCurve([[x1,z1],[x2,z2]],width);}
// Passeio sul contínuo e acessos às entradas reais.
walk(-25.4,42,20,42,3);
for(const x of [-25.4,-19,-12.6])walk(x,40,x,42,2.4);
walk(20,40.5,20,42,2.4);
// Link the car park to the existing university pedestrian route without crossing the building.
walkCurve([[11.75,22.5],[10.6,22.5],[8.5,24]],1.5);
// Eixo principal: saída da Casa, praça e porta dos Projetos.
walkCurve([[-9,42],[-8.5,31],[-6,23],[-3.4,18.3]],3.2);
pavedCircle(0,15,5.6);
walkCurve([[3.5,11.8],[7.8,7.3],[13.2,5.2],[20,5],[20,2.4]],3.2);
// Acesso à UAb pelo corredor livre entre os edifícios.
walkCurve([[4.2,18.4],[8.5,24],[9.2,32],[9.8,42]],2.2);
// Apartamentos ocidentais e ligação pedonal norte.
// Rua residencial à frente da nova fachada, entre prédio e jardim.
const residentialRoad={x:-10.4,z:-2.5,w:4.6,d:47};
plane(residentialRoad.w,residentialRoad.d,residentialRoad.x,residentialRoad.z,road,.075);
for(let z=-23;z<20;z+=5)plane(.075,1.7,-10.4,z,roadPaint,.106);
// Passeios de ambos os lados, fora da faixa de rodagem.
walk(-13.7,-26,-13.7,21,1.7);
walk(-7.15,-26,-7.15,21,1.5);
// Ligações aos extremos da rua e à praça, sem pavimento sobre o asfalto.
walkCurve([[-4.8,13],[-6.2,14],[-7.15,14]],2.0);
for(let k=0;k<5;k++)plane(4.5,.23,-10.4,13.4+k*.36,roadPaint,.112);
for(let k=0;k<5;k++)plane(4.5,.23,-10.4,-25.5+k*.36,roadPaint,.112);
walkCurve([[-7.15,-25],[0,-25]],2.1);
// Ramais rodoviários transversais nas extremidades, ligados à avenida exterior.
// Partition the residential junction into non-overlapping rectangles.
// End residential spur before the tree and neighbouring house lot.
// Reconnect the residential spur to the widened western perimeter.
plane(16.55,4.6,-20.975,23.5,road,.075);
plane(4.6,2.8,-10.4,22.4,road,.075);
plane(2.6,2.0,-11.4,24.8,road,.075);
for(let k=0;k<5;k++)plane(.23,4.5,-9.6+k*.36,23.5,roadPaint,.112);
walk(0,10,0,-41.6,3.0);
walk(0,-41.6,18,-41.6,2.0);
walk(18,-41.6,18,-43,2.0);
// Novos apartamentos em banda, orientados no eixo horizontal.
walkCurve([[-13.7,-26],[-15,-26.3],[-15,-27]],1.8);
// Apartamentos orientais: passagem a sul do edifício.
walkCurve([[0,-23],[8,-23],[8,-39],[20,-39],[20,-38]],2.3);
// Fonte: diâmetro 5 m; borda a 0.50 m, água pouco abaixo.
addCircleObstacle(0,15,2.55);
// Hollow stone basin: bottom below the water, rim only around the perimeter.
const basinProfile=[new THREE.Vector2(2.55,.14),new THREE.Vector2(2.55,.46),new THREE.Vector2(2.48,.55),new THREE.Vector2(2.23,.55),new THREE.Vector2(2.18,.43),new THREE.Vector2(2.18,.20)];
const fountainBase=new THREE.Mesh(new THREE.LatheGeometry(basinProfile,64),white);
fountainBase.material=white.clone();fountainBase.material.side=THREE.DoubleSide;fountainBase.position.z=15;fountainBase.castShadow=true;scene.add(fountainBase);
const basinBottom=new THREE.Mesh(new THREE.CylinderGeometry(2.48,2.48,.08,64),white);basinBottom.position.set(0,.18,15);scene.add(basinBottom);
const fountainWater=new THREE.Mesh(new THREE.CircleGeometry(2.20,64),new THREE.MeshStandardMaterial({color:0x249ac5,roughness:.22,metalness:.18}));fountainWater.rotation.x=-Math.PI/2;fountainWater.position.set(0,.39,15);scene.add(fountainWater);
const nozzle=new THREE.Mesh(new THREE.CylinderGeometry(.13,.21,.23,24),dark);nozzle.position.set(0,.40,15);scene.add(nozzle);
const fountainAnimation=createFountain(scene,0,15,.395);
for(const [x,z] of [[-5,8],[-4.5,22],[9.5,10.5],[10.5,17.5],[-5,30],[5,30]]) tree(x,z,.85);
// Rest bays at the perimeter, leaving the plaza and main paths unobstructed.
const benchWood=exteriorMaterial('wood','#a1805d'),benchMetal=mat('#39474b');
for(const [x,z,r] of [[-4.45,10.55,1.42],[6.15,15,1.42],[0,21.1,2.25]])pavedCircle(x,z,r);
for(const [x,z] of [[-4.65,10.35],[6.35,15],[-1.10,21.55],[1.10,21.55]]){
  const yaw=Math.atan2(-x,15-z);
  const bench=new THREE.Group();bench.position.set(x,.15,z);bench.rotation.y=yaw;scene.add(bench);
  obstacles.push({type:'oriented',x,z,w:1.6,d:.55,angle:yaw});
  for(let k=0;k<4;k++)block(1.6,.055,.095,0,.42,-.15+k*.10,benchWood,bench);
  for(const s of [-1,1]){
    block(.075,.37,.38,s*.61,.185,0,benchMetal,bench);
    block(.055,.48,.055,s*.61,.54,-.205,benchMetal,bench);
    block(.075,.055,.34,s*.73,.61,0,benchMetal,bench);
  }
  for(let k=0;k<3;k++)block(1.6,.085,.045,0,.54+k*.105,-.205,benchWood,bench);
}
 
// Casa, UAb e Dachser: volumes transitáveis e mobiliário procedural.
const interiors=createInteriors({scene,obstacles});


// Projetos: paredes reais com abertura transitável, quatro quadros
// interativos e teto separado, sem o antigo bloco maciço.
const projectsHall=createProjectsHall({scene,obstacles});
const campusPeople=createPeople({scene,obstacles});
// Wayfinding follows the pedestrian network, not straight-line building bearings.
const routeLen=points=>new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal').getLength();
const housePath=routeLen([[-9,42],[-8.5,31],[-6,23],[-3.4,18.3]]);
const projectPath=routeLen([[3.5,11.8],[7.8,7.3],[13.2,5.2],[20,5],[20,2.4]]);
const uabPath=routeLen([[4.2,18.4],[8.5,24],[9.2,32],[9.8,42]]);
const plazaToProjects=projectPath+4;
const plazaToDachser=5+51.6+18+1.4;
const junctionToPlaza=housePath+3;
// First junction: place the sign in the grass beyond the house corner,
 // facing west toward the player walking east from the house.
 directionalSign(-6.65,39.65,-Math.PI/2,[
  {name:'Fonte',meters:junctionToPlaza+2,arrow:'←'},
  {name:'Projetos',meters:junctionToPlaza+plazaToProjects+2,arrow:'←'},
  {name:'DACHSER',meters:junctionToPlaza+plazaToDachser+2,arrow:'←'},
  {name:'UAb',meters:28,arrow:'↑'}
 ]);
// Dedicated UAb reinforcement along the southern promenade, clear of west wall.
directionalSign(11.25,41.05,0,[
 {name:'UAb',meters:10.25,arrow:'→'}
]);
// Northern plaza exit: only destinations reached from this branch.
directionalSign(2.35,10.15,0,[
 {name:'DACHSER',meters:plazaToDachser-5,arrow:'↑'},
 {name:'Projetos',meters:plazaToProjects-3,arrow:'→'}
]);
// Project approach.
directionalSign(10.6,8.35,0,[
 {name:'Projetos',meters:routeLen([[10.6,5.9],[13.2,5.2],[20,5],[20,2.4]]),arrow:'→'},
 {name:'Fonte',meters:12,arrow:'←'}
]);
// South side of the plaza: face north, so a visitor leaving the fountain
// reads west (Casa) on their right and east (UAb) on their left.
directionalSign(2.8,20.45,Math.PI,[
 {name:'Casa',meters:housePath+12,arrow:'→'},
 {name:'UAb',meters:uabPath+11.7,arrow:'←'}
]);
// Logistics junction: east to reception; south to the plaza.
directionalSign(3.1,-40.1,0,[
 {name:'DACHSER',meters:17,arrow:'→'},
 {name:'Fonte',meters:55,arrow:'↓'}
]);
buildingMarker('Casa',-17.5,41.0);
buildingMarker('UAb',21.65,41.1);
buildingMarker('Projetos',22.4,3.35);
buildingMarker('DACHSER',20.15,-41.65);

// UAb: inferior direita.

// Dachser: pátio logístico e vias de acesso ligadas à estrada periférica.
plane(55,23,0,-80.5,road,.065);
for(const x of [-25.75,25.75])plane(.5,26,x,-56,road,.065);
// Revestimento exterior azul em chapa perfilada, mantendo o betão interior.
const dachserCladding=exteriorMaterial('metal',0x24559d);
const dachserBase=exteriorMaterial('concrete',0x91b3c9);
const dockRubber=mat('#20252a'),dockTrim=mat('#c5c8c8'),dockDoor=exteriorMaterial('metal',0xb7bdc3);
const dockYellow=0xf5c52b;
for(const side of [-1,1]){
  block(.065,8.85,26,side*25.54,5.575,-56,dachserCladding,scene,false);
  block(.075,1.15,26,side*25.55,.575,-56,dachserBase,scene,false);
}
block(51,8.85,.065,0,5.575,-69.04,dachserCladding,scene,false);
block(51,1.15,.075,0,.575,-69.05,dachserBase,scene,false);
// Entrada principal deslocada para o escritório (X=18).
for(const [X,W] of [[-4.45,42.1],[22.45,6.1]]){
  block(W,10,.065,X,5,-42.96,dachserCladding,scene,false);
  block(W,1.15,.075,X,.575,-42.91,dachserBase,scene,false);
}
block(2.8,7.65,.065,18,6.175,-42.96,dachserCladding,scene,false);
for(const X of [16.52,19.48])block(.14,2.4,.18,X,1.2,-42.80,dockTrim,scene,false);
block(3.1,.15,.18,18,2.43,-42.8,dockTrim,scene,false);
block(3.55,.18,.95,18,2.72,-42.45,dockTrim,scene,false);
// Letras de fachada, em amarelo sobre a chapa azul.
function industrialSign(text,x,y,z,w,h,back=false){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=256;
  const ctx=cv.getContext('2d');ctx.clearRect(0,0,1024,256);
  ctx.fillStyle='#f5c52b';ctx.font='bold 174px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,512,128,1000);
  const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false}));
  mesh.position.set(x,y,z);mesh.rotation.y=back?Math.PI:0;scene.add(mesh);
}
industrialSign('DACHSER',0,7.5,-42.88,16,3.0);
industrialSign('RECEÇÃO',18,3.22,-42.86,3.8,.62);
// Cais numerados, com abrigos de borracha, molduras e plataforma de betão.
for(const [idx,X] of [-21,-14,-7,0,7].entries()){
  plane(.10,18,X-1.85,-79,roadPaint,.11);
  plane(.10,18,X+1.85,-79,roadPaint,.11);
  plane(3.7,.12,X,-88,roadPaint,.11);
  block(3.6,4.0,.22,X,2.50,-69.20,dockTrim,scene,false);
  block(3.42,3.82,.26,X,2.50,-69.34,dockRubber,scene,false);
  block(2.65,3.22,.10,X,2.37,-69.50,dockDoor,scene,false);
  for(const side of [-1,1])block(.36,3.7,.48,X+side*1.50,2.48,-69.54,dockRubber,scene,false);
  block(3.36,.40,.48,X,4.23,-69.54,dockRubber,scene,false);
  block(3.4,.78,.70,X,.39,-69.42,dachserBase,scene,false);
  for(const side of [-1,1])block(.18,.22,.21,X+side*1.05,.86,-69.86,dockRubber,scene,false);
  industrialSign(String(106-idx),X,5.42,-69.10,1.5,.65,true);
}
// Faixa de janelas do escritório, sem alterar as paredes ou colisões existentes.
const officeGlass=mat('#536d85',{metalness:.18,roughness:.27});
for(const X of [12,14.8,21.4,24]){
  block(2.5,1.30,.10,X,2.35,-42.87,dockTrim,scene,false);
  block(2.36,1.16,.045,X,2.35,-42.79,officeGlass,scene,false);
  block(.055,1.16,.04,X,2.35,-42.75,dockTrim,scene,false);
}
const truckBlue=mat('#175b98'),truckYellow=mat('#ffcc00'),truckTire=mat('#22262b'),truckGlass=mat('#526d82',{roughness:.35});
function parkedTruck(x,z){
  // Camião articulado de ~16 m, traseira junto ao cais.
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  block(2.55,2.75,12.0,0,2.48,0,truckYellow,g);
  block(2.4,.30,14.4,0,.92,-.65,dark,g);
  block(2.48,2.60,3.2,0,2.0,-7.7,truckBlue,g);
  block(2.12,.78,.08,0,2.72,-9.34,truckGlass,g);
  for(const s of [-1,1]){
    block(.055,.70,1.15,s*1.25,2.72,-7.7,truckGlass,g);
    block(.09,.18,12.0,s*1.28,1.31,0,truckBlue,g);
    for(const zz of [3.7,2.4,1.1,-5.4,-8.5]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.50,.50,.29,12),truckTire);
      wheel.rotation.z=Math.PI/2;wheel.position.set(s*1.18,.53,zz);g.add(wheel);
    }
    const cv=document.createElement('canvas');cv.width=512;cv.height=128;
    const ctx=cv.getContext('2d');ctx.fillStyle='#ffcc00';ctx.fillRect(0,0,512,128);ctx.fillStyle='#175b98';ctx.font='bold 90px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('DACHSER',256,64,480);
    const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(7.5,1.875),new THREE.MeshBasicMaterial({map:t}));sign.position.set(s*1.281,2.5,0);sign.rotation.y=s*Math.PI/2;g.add(sign);
  }
  addBoxObstacle(x,z-1.6,2.65,15.5);
}
parkedTruck(-21,-75.5);parkedTruck(-7,-75.5);parkedTruck(7,-75.5);

// Blocos residenciais à esquerda e ao topo direito.
for(const [x,z,w,d] of [[-15,-33,20,12]]){
  addBoxObstacle(x,z,w,d);
  block(w,11,d,x,5.5,z,building);
  block(w+.25,.34,d+.25,x,11.17,z,roofMat);
  block(1.2,2.15,.14,x,1.075,z+d/2+.10,dark,scene,false);
  dutchFacade({scene,x,z,w,d,h:11,floors:4,segments:3});

}
// Prédio comprido de três pisos, na faixa residencial ocidental.
dutchRow({scene,x:-20.2,z:-3,length:40,depth:11.2,height:8.7});
addBoxObstacle(-20.2,-3,11.2,40);

// Árvores periféricas.
// Move residential trees clear of the neighbouring houses, including their crowns.
tree(-25.5,25.5,.85);
// Additional trees on open lawns, away from paths, parking and buildings.
for(const [x,z,s,v] of [[0,35,.95,1],[4,39,.78,0],[-4,37,.85,1],[-4,-4,.9,1],[5,-5,1.05,1],[5,-16,.82,0],[-4,-17,.95,0],[4,-32,.88,1]])tree(x,z,s,v);
// Keep trunks and full crowns outside UAb (x: 12–28, z: 27.5–40.5).
// Retain a tree north of the building, clear of the facade and perimeter road.
tree(25.5,25,.85);
// O antigo limite norte passa a ser o acesso pedonal à Dachser.

// Sebes de buxo podadas: módulos retangulares alinhados com as curvas pedonais.
function addPathVegetation(){
  const buildings=[[-19,34,19,12],[20,34,16,13],[0,-56,51,26],[20,-18,17,40],[-20.2,-3,11.2,40],[-15,-33,20,12]];
  const pieces=[],width=.52,height=.90;
  // Separating-axis test for oriented hedge footprints, including crossing paths.
  function overlaps(a,b){
    const axes=p=>{const x=Math.cos(p.yaw),z=-Math.sin(p.yaw);return [[x,z],[-z,x]];};
    const A=axes(a),B=axes(b),dx=b.x-a.x,dz=b.z-a.z;
    const radius=(p,ax,u,v)=>p.len/2*Math.abs(ax[0]*u[0]+ax[1]*u[1])+width/2*Math.abs(ax[0]*v[0]+ax[1]*v[1]);
    return [...A,...B].every(ax=>Math.abs(dx*ax[0]+dz*ax[1])<radius(a,ax,...A)+radius(b,ax,...B)-.0001);
  }
  function clear(x,z){
    if(Math.abs(x)>25.9||Math.abs(z)>42)return false;
    // Keep the short UAb entrance approach free of isolated hedge fragments.
    if(Math.abs(x-20)<2.5&&z>=40.5&&z<=42)return false;
    if(x>uabParking.left-.5&&x<uabParking.right+.5&&z>uabParking.near-.5&&z<uabParking.far+.8)return false;
    if(Math.abs(x-residentialRoad.x)<residentialRoad.w/2+.38&&Math.abs(z-residentialRoad.z)<residentialRoad.d/2+.38)return false;
    if(Math.abs(x+19.7)<10&&Math.abs(z-23.5)<2.7)return false;
    if(Math.abs(x+10.4)<2.7&&Math.abs(z-21.5)<2.7)return false;
    if(buildings.some(([X,Z,W,D])=>Math.abs(x-X)<W/2+.45&&Math.abs(z-Z)<D/2+.45))return false;
    if(pedestrianAreas.some(p=>pathDistance(x,z,p)<.32))return false;
    return !obstacles.some(o=>o.type==='circle'?Math.hypot(x-o.x,z-o.z)<o.r+.45:Math.abs(x-o.x)<o.w/2+.45&&Math.abs(z-o.z)<o.d/2+.45);
  }
  // Offset each connected path at its vertices, not independently per segment.
  // Shared miter points close the gaps on the outside of curves.
  const paths=[];
  for(const p of pedestrianAreas){
    if(p.type!=='segment')continue;
    const dx=p.bx-p.ax,dz=p.bz-p.az,len=Math.hypot(dx,dz);if(len<.08)continue;
    const last=paths[paths.length-1];
    if(last&&Math.abs(last.r-p.r)<1e-5&&Math.hypot(last.points.at(-1).x-p.ax,last.points.at(-1).z-p.az)<1e-5){
      last.points.push({x:p.bx,z:p.bz});
    }else paths.push({r:p.r,points:[{x:p.ax,z:p.az},{x:p.bx,z:p.bz}]});
  }
  for(const {r,points} of paths){
    const normals=points.slice(1).map((p,i)=>{
      const dx=p.x-points[i].x,dz=p.z-points[i].z,len=Math.hypot(dx,dz);
      return {x:-dz/len,z:dx/len};
    });
    for(const side of [-1,1]){
      const offset=r+.63;
      const edge=points.map((p,i)=>{
        const n0=normals[Math.max(0,i-1)],n1=normals[Math.min(i,normals.length-1)];
        const denom=Math.max(.5,1+n0.x*n1.x+n0.z*n1.z);
        return {x:p.x+side*offset*(n0.x+n1.x)/denom,z:p.z+side*offset*(n0.z+n1.z)/denom};
      });
      for(let i=1;i<edge.length;i++){
        const p=edge[i-1],q=edge[i],dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
        if(len<.035)continue;
        // Test smaller sections so obstructions leave only the necessary opening.
        const count=Math.max(1,Math.ceil(len/.65));
        for(let j=0;j<count;j++){
          const t0=j/count,t1=(j+1)/count,tm=(t0+t1)/2;
          const x=p.x+tm*dx,z=p.z+tm*dz;
          if(![t0,tm,t1].every(t=>clear(p.x+t*dx,p.z+t*dz)))continue;
          const nominal=len/count;
          const piece={x,z,len:Math.max(.01,nominal-.012),yaw:Math.atan2(-dz,dx)};
          const near=pieces.filter(v=>Math.hypot(x-v.x,z-v.z)<(nominal+v.len)/2+width);
          // Shorten only at angled joints or intersections; omit fully obstructed pieces.
          while(piece.len>=Math.max(.025,nominal*.45)&&near.some(v=>overlaps(piece,v)))piece.len-=.012;
          if(piece.len>=Math.max(.025,nominal*.45))pieces.push(piece);
        }
      }
    }
  }
  if(!pieces.length)return;
  // Shared leafy texture, generated once; no individual leaves or wind shader.
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  const ctx=cv.getContext('2d');ctx.fillStyle='#42652a';ctx.fillRect(0,0,128,128);
  let seed=127;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<1800;i++){
    const x=rand()*128,y=rand()*128,r=1+rand()*2.2;
    ctx.fillStyle=['#365522','#507833','#60863e','#73964c','#29471e'][Math.floor(rand()*5)];
    ctx.beginPath();ctx.ellipse(x,y,r,r*.55,rand()*Math.PI,0,Math.PI*2);ctx.fill();
  }
  const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  const material=new THREE.MeshLambertMaterial({map:texture,color:0xffffff});
  const hedge=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),material,pieces.length);
  const dummy=new THREE.Object3D(),color=new THREE.Color();
  pieces.forEach((p,i)=>{
    dummy.position.set(p.x,height/2+.025,p.z);dummy.rotation.set(0,p.yaw,0);
    dummy.scale.set(p.len,height,width);dummy.updateMatrix();hedge.setMatrixAt(i,dummy.matrix);
    hedge.setColorAt(i,color.setRGB(.94+.04*Math.sin(i*1.7),.96+.035*Math.sin(i*1.7+.4),.91+.045*Math.sin(i*1.7+.8)));
  });
  // Merge collinear adjacent hedge pieces into oriented collision boxes.
  // Build after placement so collider registration cannot affect clear().
  const hedgeRuns=[];
  for(const p of pieces){
    const last=hedgeRuns.at(-1);
    const ux=Math.cos(p.yaw),uz=-Math.sin(p.yaw);
    if(last&&Math.abs(Math.sin(last.angle-p.yaw))<1e-6&&Math.cos(last.angle-p.yaw)>.999999){
      const dx=p.x-last.x,dz=p.z-last.z;
      const along=dx*ux+dz*uz,across=-dx*uz+dz*ux;
      if(Math.abs(across)<1e-5&&along>0&&along<=last.w/2+p.len/2+.015){
        const extension=Math.max(0,along+p.len/2-last.w/2);
        last.x+=ux*extension/2;last.z+=uz*extension/2;last.w+=extension;
        continue;
      }
    }
    hedgeRuns.push({type:'oriented',x:p.x,z:p.z,w:p.len,d:width,angle:p.yaw});
  }
  obstacles.push(...hedgeRuns);
  hedge.instanceMatrix.needsUpdate=true;hedge.instanceColor.needsUpdate=true;
  hedge.castShadow=false;hedge.receiveShadow=false;hedge.userData.decoration=true;
  hedge.computeBoundingSphere();scene.add(hedge);
}
// Compact parked cars, static geometry, no extra lights or animations.
// Use the existing residential street and perimeter asphalt, not footpaths.
function addParkedCars(){
 const tyres=mat('#22262a'),glass=mat('#344a60',{roughness:.3}),trim=mat('#252b32'),rims=mat('#9fa8b0'),headlamps=mat('#f0eee0'),tail=mat('#a52931');
 const wheelGeo=new THREE.CylinderGeometry(.31,.31,.19,16),hubGeo=new THREE.CylinderGeometry(.17,.17,.025,12);
 // Shared rounded body geometry: a small bevel rather than high-poly curves.
 const outline=new THREE.Shape();
 outline.moveTo(-.73,-1.91);outline.lineTo(.73,-1.91);outline.lineTo(.79,-1.79);outline.lineTo(.79,1.79);outline.lineTo(.73,1.91);outline.lineTo(-.73,1.91);outline.lineTo(-.79,1.79);outline.lineTo(-.79,-1.79);outline.closePath();
 const bodyGeo=new THREE.ExtrudeGeometry(outline,{depth:.41,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:1,steps:1});
 bodyGeo.rotateX(-Math.PI/2);bodyGeo.translate(0,.365,0);
 const cv=document.createElement('canvas');cv.width=cv.height=64;const ctx=cv.getContext('2d');
 const grad=ctx.createRadialGradient(32,32,5,32,32,32);grad.addColorStop(0,'rgba(0,0,0,0.45)');grad.addColorStop(.62,'rgba(0,0,0,0.30)');grad.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);
 const shadowTexture=new THREE.CanvasTexture(cv);
 const contactMat=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,toneMapped:false});
 const contactGeo=new THREE.PlaneGeometry(2.5,4.9);
 const seam=mat('#283039'),handle=mat('#9aa4ae');
 function car(x,z,yaw,color,estate=false){
  const g=new THREE.Group();g.position.set(x,Math.abs(x-11.55)<.01?.10:(x<0?.10:z<-70?.09:.085),z);g.rotation.y=yaw;scene.add(g);
  const shadow=new THREE.Mesh(contactGeo,contactMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.002;shadow.userData.decoration=true;g.add(shadow);
  const paint=mat(color,{roughness:.37,metalness:.16});
  const part=(w,h,d,X,Y,Z,m)=>block(w,h,d,X,Y,Z,m,g,false);
  const body=new THREE.Mesh(bodyGeo,paint);body.receiveShadow=true;g.add(body);
  part(1.59,.16,3.90,0,.29,0,trim);
  // Tapered glazed cabin with sloped front/rear windows.
  const shape=new THREE.Shape();shape.moveTo(-1.14,.80);shape.lineTo(-.71,1.32);shape.lineTo(estate?.77:.51,1.32);shape.lineTo(1.18,.80);shape.closePath();
  const cabin=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:1.45,bevelEnabled:false}),glass);
  cabin.rotation.y=-Math.PI/2;cabin.position.x=.725;g.add(cabin);
  part(1.49,.07,estate?1.48:1.23,0,1.35,estate?.03:-.1,paint);
  for(const side of [-1,1]){
   part(.045,.43,.085,side*.733,1.07,-.08,trim);
   part(.065,.10,.34,side*.83,.91,.52,paint);
   // Fine door seams and handles, slightly above the body surface.
   for(const zz of [-.98,-.02,.98])part(.009,.37,.014,side*.842,.57,zz,seam);
   for(const zz of [-.67,.31])part(.025,.045,.14,side*.851,.73,zz,handle);
   part(.012,.024,1.96,side*.842,.39,0,seam);
   for(const zz of [-1.28,1.28]){
    const w=new THREE.Mesh(wheelGeo,tyres);w.rotation.z=Math.PI/2;w.position.set(side*.82,.31,zz);g.add(w);
    const h=new THREE.Mesh(hubGeo,rims);h.rotation.z=Math.PI/2;h.position.set(side*.925,.31,zz);g.add(h);
   }
   part(.39,.17,.055,side*.55,.66,2.015,headlamps);
   part(.38,.16,.055,side*.55,.65,-2.015,tail);
  }
  part(.45,.12,.04,0,.45,-1.975,headlamps);
  part(.45,.12,.04,0,.45,1.975,headlamps);
  part(.95,.14,.035,0,.65,1.974,trim);
  obstacles.push({type:'oriented',x,z,w:1.9,d:4.12,angle:yaw});
 }
 car(-11.55,-15,0,'#385c83');
 car(-11.55,4,0,'#b9bdc3',true);
 car(15.5,19,0,'#8b3338');
 car(20.5,19,Math.PI,'#e5e3dc',true);
 car(25.5,19,0,'#596b7b');
 car(28,19,Math.PI,'#314c45',true);
 car(19,-81,Math.PI,'#263f53');
 car(23,-81,Math.PI,'#9b9ea2',true);
}
addParkedCars();

// Hedges disabled for the final clean campus layout.
// addPathVegetation();

// Referência de escala: H mostra/esconde silhueta de 1.75 m no jardim.
const humanReference=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.23,1.29,5,10),mat('#e59b32'));
body.position.y=HUMAN.height/2;humanReference.add(body);
const eyes=new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),mat('#1f3b60'));
eyes.position.y=HUMAN.eyeHeight;humanReference.add(eyes);
// Colocada num caminho aberto, junto à fonte, para não ficar escondida pela relva.
humanReference.position.set(-4,0,15);
const calibrationRing = new THREE.Mesh(
  new THREE.TorusGeometry(.68,.065,10,40),
  new THREE.MeshBasicMaterial({ color: 0xffa82e, depthTest:false })
);
calibrationRing.rotation.x=-Math.PI/2;
calibrationRing.position.y=.14;
humanReference.add(calibrationRing);
humanReference.visible=false;
scene.add(humanReference);
// O indicador no ecrã confirma o estado, mesmo quando a pessoa é pequena na vista aérea.
const toggleCalibration=()=>{
  humanReference.visible=!humanReference.visible;
  const status=document.querySelector('#scale-status');
  const button=document.querySelector('#scale-toggle');
  if(status)status.textContent=humanReference.visible?'Referência humana: visível (1,75 m)':'Referência humana: oculta';
  if(button)button.setAttribute('aria-pressed',String(humanReference.visible));
  if(humanReference.visible) {
    // Aproxima a vista à referência apenas na primeira ativação.
    if(controls.enabled){
      controls.target.set(-4,1,15);
      camera.position.set(5,8,29);
      controls.update();
    }
  }
};
document.querySelector('#scale-toggle')?.addEventListener('click',toggleCalibration);
window.addEventListener('keydown',event=>{
  if((event.key?.toLowerCase()==='h'||event.code==='KeyH') && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    toggleCalibration();
  }
});

const controls=new OrbitControls(camera,canvas);
controls.target.set(0,0,-18); controls.enableDamping=true;
controls.maxPolarAngle=Math.PI/2.03;
controls.minDistance=18;controls.maxDistance=185;
controls.update();

// Meta fora do edifício: as paredes ainda não têm aberturas físicas.
// A seta/círculo assinala a chegada à porta dos Projetos.
const destination={x:20,z:3.8};
const navigation=createNavigation({
  camera,canvas,controls,obstacles,
  spawn:{x:-19,z:42},destination,eyeHeight:HUMAN.eyeHeight
});

// Agrupar geometria estática por material e célula espacial, mantendo portas,
// quadros, instâncias, luzes e grupos de teto com comportamento próprio.
const dynamicMeshes=new Set([...projectsHall.interactables,...interiors.interactables,...campusPeople.interactables].flatMap(a=>a.meshes));
function batchStatic(){
  scene.updateMatrixWorld(true);
  const buckets=new Map(),tmp=new THREE.Vector3();
  scene.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.userData.decoration||o.userData.noBatch||dynamicMeshes.has(o)||Array.isArray(o.material)||o.material.transparent||o.material.depthTest===false) return;
    // Evitar mover objetos de grupos que podem rodar ou desaparecer.
    if(o.parent!==scene && (o.parent.parent!==scene || o.parent===humanReference))return;
    if(o.parent!==scene && o.parent.children.some(child=>dynamicMeshes.has(child)||child.isLight))return;
    if(o.parent!==scene && o.parent.children.some(child=>child.isGroup && child.children.some(m=>dynamicMeshes.has(m))))return;
    if(o.geometry.type!=='BoxGeometry' || o.geometry.attributes.position.count!==24)return;
    const dim=o.geometry.parameters;if(dim.width>8||dim.depth>8)return;
    if(o.parent!==scene && o.parent.children.some(child=>child.isGroup))return;
    o.getWorldPosition(tmp);
    const key=[o.material.uuid,Math.floor(tmp.x/12),Math.floor(tmp.z/12),o.castShadow,o.receiveShadow].join(':');
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(o);
  });
  for(const meshes of buckets.values()){
    if(meshes.length<4)continue;
    const geos=meshes.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld));
    const geometry=mergeGeometries(geos,false);geos.forEach(g=>g.dispose());
    if(!geometry)continue;
    geometry.computeBoundingSphere();
    const mesh=new THREE.Mesh(geometry,meshes[0].material);
    mesh.castShadow=meshes[0].castShadow;mesh.receiveShadow=meshes[0].receiveShadow;
    scene.add(mesh);
    for(const o of meshes)o.removeFromParent();
  }
}
batchStatic();
const helpTerminal=createHelpTerminal();
const nextSeatDemo=createNextSeatDemo();
const dialogueSystem=createDialogueSystem();
const storyOverlay=document.createElement('div');
storyOverlay.hidden=true;
storyOverlay.style.cssText='position:fixed;inset:0;z-index:100;display:flex;align-items:flex-end;justify-content:center;background:linear-gradient(transparent 15%,rgba(10,20,29,.92) 90%);padding:clamp(20px,5vw,70px);box-sizing:border-box;color:#fff;';
storyOverlay.setAttribute('role','dialog');storyOverlay.setAttribute('aria-modal','true');storyOverlay.setAttribute('aria-label','História do percurso');
const storyContent=document.createElement('section');storyContent.style.cssText='width:min(780px,100%);max-height:85vh;overflow:auto;font:18px/1.65 system-ui;text-shadow:0 2px 8px #000;';
const storyChapter=document.createElement('div');storyChapter.style.cssText='color:#e7c479;font:600 13px system-ui;letter-spacing:.14em;';
const storyTitle=document.createElement('h2');storyTitle.style.cssText='font:700 clamp(28px,5vw,48px)/1.15 system-ui;margin:12px 0 18px;';
const storyText=document.createElement('p');storyText.style.cssText='font-size:clamp(16px,2vw,21px);white-space:pre-line;margin:0 0 24px;';
const storyClose=document.createElement('button');storyClose.textContent='Continuar exploração · E / Esc';storyClose.style.cssText='background:transparent;color:white;border:1px solid #e7c479;border-radius:6px;padding:10px 16px;font:600 14px system-ui;cursor:pointer;';
storyContent.append(storyChapter,storyTitle,storyText,storyClose);storyOverlay.append(storyContent);document.body.append(storyOverlay);storyOverlay.style.display='none';
let storyState=null;
function openStory(story){
  navigation.setPaused(true);if(document.pointerLockElement===canvas)document.exitPointerLock?.();
  const start=camera.position.clone(),rotation=camera.quaternion.clone(),target=story.panel.getWorldPosition(new THREE.Vector3());
  const direction=target.clone().sub(start);const end=start.clone().addScaledVector(direction,Math.min(.18,.35/Math.max(direction.length(),.001)));
  const aim=camera.clone();aim.position.copy(end);aim.lookAt(target);
  storyState={start,rotation,end,aim:aim.quaternion.clone(),elapsed:0,text:story.text,closing:false};
  storyChapter.textContent=story.chapter;storyTitle.textContent=story.title;storyText.textContent='';
  storyOverlay.hidden=false;storyOverlay.style.display='flex';storyClose.focus();
}
function closeStory(){if(!storyState||storyState.closing)return;storyState.closing=true;storyState.elapsed=0;storyState.from=camera.position.clone();storyState.fromRotation=camera.quaternion.clone();storyOverlay.hidden=true;storyOverlay.style.display='none';}
storyClose.onclick=closeStory;
function updateStory(dt){
  const s=storyState;if(!s)return;s.elapsed+=dt;const t=Math.min(1,s.elapsed/.45),ease=t*t*(3-2*t);
  if(s.closing){camera.position.lerpVectors(s.from,s.start,ease);camera.quaternion.slerpQuaternions(s.fromRotation,s.rotation,ease);if(t===1){storyState=null;navigation.setPaused(false);}return;}
  camera.position.lerpVectors(s.start,s.end,ease);camera.quaternion.slerpQuaternions(s.rotation,s.aim,ease);
  storyText.textContent=s.text.slice(0,Math.floor(s.elapsed*85));
}
const prompt=document.querySelector('#project-prompt');
const modal=document.querySelector('#project-modal');
const title=document.querySelector('#project-title');
const subtitle=document.querySelector('#project-subtitle');
const description=document.querySelector('#project-description');
const projectLink=document.querySelector('#project-link');
const projectImage=document.querySelector('#project-image');
const raycaster=new THREE.Raycaster();
const targets=new Map(),interactionPosition=new THREE.Vector3();
const actions=[...projectsHall.interactables,...interiors.interactables,...campusPeople.interactables];
const proximityActions=actions.filter(action=>action.proximity);
for(const action of actions)
  for(const mesh of action.meshes)targets.set(mesh,action);
function getInteraction(){
  if(storyState||helpTerminal.active||nextSeatDemo.active||dialogueSystem.active||navigation.getMode()!=='first'||(modal&&!modal.hidden))return null;
  const floorAction=projectsHall.huntAction(navigation.getPlayerPosition(),navigation.getMode(),camera);
  if(floorAction)return floorAction;
  // Door anchors stay at the doorway even when the leaves swing open.
  const player=navigation.getPlayerPosition();
  let nearest=null,best=Infinity;
  for(const action of proximityActions){
    const dx=player.x-action.proximity.x,dz=player.z-action.proximity.z;
    const distance=dx*dx+dz*dz;
    const entrance=action.proximity&&(Math.hypot(action.proximity.x+19,action.proximity.z-39.89)<.3||Math.hypot(action.proximity.x-20,action.proximity.z-40.39)<.3||Math.hypot(action.proximity.x-18,action.proximity.z+43.11)<.3||Math.hypot(action.proximity.x-20,action.proximity.z-2)<.3);
    const radius=entrance?3.5:2.0;
    if(distance<=radius*radius&&distance<=best){nearest=action;best=distance;}
  }
  if(nearest)return nearest;
  camera.updateMatrixWorld(true);
  raycaster.setFromCamera(new THREE.Vector2(0,0),camera);
  raycaster.far=3;
  const candidates=[...targets.keys()].filter(o=>{o.getWorldPosition(interactionPosition);return interactionPosition.distanceToSquared(camera.position)<25;});
  if(!candidates.length)return null;
  const hit=raycaster.intersectObjects(candidates,false).find(h=>h.object.visible);
  if(!hit)return null;
  raycaster.far=hit.distance+.015;
  const blocker=raycaster.intersectObjects(scene.children.filter(o=>!o.userData.decoration&&o.visible),true).find(h=>h.object.visible&&h.object.material?.depthTest!==false);
  const aimed=blocker?targets.get(blocker.object):null;
  return aimed&&!aimed.proximity?aimed:null;
}
function closeProject(){
  if(modal)modal.hidden=true;
  navigation.setPaused(false);
}
function openProject(project){
  if(!project || !modal)return;
  if(project.story){openStory(project.story);return;}
  if(project.dialogue){navigation.setPaused(true);if(document.pointerLockElement===canvas)document.exitPointerLock?.();project.onTalk?.();dialogueSystem.open(project.dialogue,()=>{project.onDone?.();navigation.setPaused(false);});return;}
  if(project.seat){navigation.sit(project.seat);if(!project.nextseatDemo)return;}
  if(project.nextseatDemo){navigation.setPaused(true);if(document.pointerLockElement===canvas)document.exitPointerLock?.();nextSeatDemo.open(()=>navigation.setPaused(false),Boolean(project.autoFlight));return;}
  if(project.terminal){navigation.setPaused(true);if(document.pointerLockElement===canvas)document.exitPointerLock?.();helpTerminal.open(()=>navigation.setPaused(false));return;}
  if(document.pointerLockElement===canvas)document.exitPointerLock?.();
  title.textContent=project.title;
  subtitle.textContent=project.subtitle;
  description.textContent=project.detail;
  projectLink.href=project.url;
  if(projectImage){projectImage.hidden=true;projectImage.removeAttribute('src');if(project.image){projectImage.alt=project.title;projectImage.onload=()=>{projectImage.hidden=false;};projectImage.onerror=()=>{projectImage.hidden=true;};projectImage.src=project.image;}}
  modal.hidden=false;
  navigation.setPaused(true);
  projectLink.textContent=project.url.includes('linkedin.com')?'Abrir no LinkedIn':project.url.includes('codepen.io')?'Abrir no CodePen':'Abrir no GitHub';
  document.querySelector('#project-close')?.focus();
}
document.querySelector('#project-close')?.addEventListener('click',closeProject);
modal?.addEventListener('click',(event)=>{if(event.target===modal)closeProject();});
window.addEventListener('keydown',(event)=>{
  if(storyState){if(!event.repeat&&(event.code==='Escape'||event.code==='KeyE')){event.preventDefault();closeStory();}return;}
  if(helpTerminal.active||nextSeatDemo.active||dialogueSystem.active)return;
  if(event.code==='Escape'&&navigation.isSeated()&&(!modal||modal.hidden)){navigation.stand();return;}
  if(event.code==='Escape' && modal && !modal.hidden)closeProject();
  if(event.code==='KeyF'&&!event.repeat&&(!modal||modal.hidden)&&projectsHall.nearHunt(navigation.getPlayerPosition(),navigation.getMode())){event.preventDefault();projectsHall.resetHunt();}
  if(event.code==='KeyE' && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && navigation.getMode()==='first') {
    event.preventDefault();
    if(modal && !modal.hidden) closeProject();
    else {const action=getInteraction();if(navigation.isSeated()&&(!action||action.label()==='Sentar no banco'))navigation.stand();else {const project=action?.activate();if(project)openProject(project);}}
  }
});
canvas.addEventListener('click',()=>{
  if(document.pointerLockElement!==canvas||navigation.getMode()!=='first'||(modal&&!modal.hidden))return;
  projectsHall.huntAction(navigation.getPlayerPosition(),navigation.getMode(),camera)?.activate();
});
function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(canvas);resize();
const clock=new THREE.Clock();
let interactionTick=0,cachedAction=null,shadowTick=0;
let frames=0,frameTime=0;
const fpsLabel=document.createElement('span');fpsLabel.style.cssText='position:fixed;right:12px;bottom:12px;background:#172634dd;color:white;padding:5px 8px;border-radius:5px;font:12px system-ui;pointer-events:none;z-index:5';document.body.appendChild(fpsLabel);
bootBuilding=false;
// DefaultLoadingManager does not expose pending counts; onStart/onLoad maintain readiness.
if(!boot?.assetStarted)initialAssetsReady=true;
boot?.set(55,'A preparar a renderização…');
renderer.setAnimationLoop(()=>{
  const rawDt=clock.getDelta(),dt=Math.min(rawDt,.05);
  frames++;frameTime+=rawDt;shadowTick+=rawDt;
  if(frameTime>=1){fpsLabel.textContent=Math.round(frames/frameTime)+' FPS · '+renderer.info.render.calls+' draws';frames=0;frameTime=0;}
  if(shadowTick>=.25){renderer.shadowMap.needsUpdate=true;shadowTick=0;}

  fountainAnimation.update(dt,camera);
  if(!modal || modal.hidden)navigation.update(dt);
  const playerPosition=navigation.getPlayerPosition();
  projectsHall.update(dt,playerPosition,navigation.getMode(),camera);
  interiors.update(dt,playerPosition,navigation.getMode());
  campusPeople.update(dt,playerPosition,camera,navigation.getMode());
  interactionTick+=dt;
  if(interactionTick>=.10){interactionTick=0;cachedAction=getInteraction();}
  const action=cachedAction;
  if(prompt){
    prompt.hidden=!action;
    if(action)prompt.textContent='E — '+(action.label()==='Abrir porta'?'Entra e explora':action.label());
  }
  if(navigation.getMode()==='aerial'){controls.update();scene.fog.near=200;scene.fog.far=300;}else{scene.fog.near=105;scene.fog.far=175;}

  updateStory(dt);
  renderer.render(scene,camera);
  firstFrameReady=true;finishBoot();
});
