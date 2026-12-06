import * as THREE from 'three';
import {createBoeing737} from './boeing737-lab.js';
// Independent flight world: never moves campus geometry or collision objects.
export function createFlightExperience({renderer,canvas,onFinish}){
 const world=new THREE.Scene();world.background=new THREE.Color(0x9bc7ed);world.fog=new THREE.FogExp2(0x9bc7ed,.00075);
 world.add(new THREE.HemisphereLight(0xe4f3ff,0x8294a0,2.1));
 const sun=new THREE.DirectionalLight(0xfff3d9,2.2);sun.position.set(100,300,150);world.add(sun);
 const camera=new THREE.PerspectiveCamera(65,1,.04,6000);
 const aircraft=new THREE.Group();world.add(aircraft);
 const model=createBoeing737(THREE,{gear:true,accent:0x1765a6});model.rotation.y=Math.PI/2;aircraft.add(model);
 let cabin=null,active=false,elapsed=0,view='window',yaw=0,pitch=0,drag=null;
 const ground=new THREE.Group();world.add(ground);
 const groundMat=new THREE.MeshStandardMaterial({color:0x708e56,roughness:1});
 const land=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),groundMat);land.rotation.x=-Math.PI/2;ground.add(land);
 const asphalt=new THREE.MeshStandardMaterial({color:0x46505a,roughness:.98});
 const marking=new THREE.MeshBasicMaterial({color:0xf0f0dc});
 function flat(w,d,x,z,mat,y=.06){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);ground.add(o);return o;}
 for(const z of [0,-3600]){
  flat(44,850,0,z,asphalt);
  for(let i=-400;i<400;i+=32)flat(.8,13,0,z+i,marking,.09);
  for(const x of [-21,21])flat(.35,820,x,z,marking,.09);
  for(const end of [-1,1])for(let x=-15;x<=15;x+=3)flat(1.3,18,x,z+end*385,marking,.09);
  flat(100,180,90,z+180,asphalt);
 }
 let seed=12345;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
 const fields=[0x64814d,0x91a969,0xb0a16c,0x577d54,0x899e62].map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
 for(let i=0;i<180;i++){const x=(rand()-.5)*4500,z=-rand()*5000+600;if(Math.abs(x)<160)continue;flat(80+rand()*180,100+rand()*230,x,z,fields[i%fields.length],.025);}
 const cloudCanvas=document.createElement('canvas');cloudCanvas.width=256;cloudCanvas.height=128;
 const ctx=cloudCanvas.getContext('2d');for(let i=0;i<14;i++){const x=35+rand()*185,y=38+rand()*50,r=22+rand()*35;const grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,'rgba(255,255,255,.92)');grad.addColorStop(.6,'rgba(250,253,255,.75)');grad.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,2*r,2*r);}
 const cloudTex=new THREE.CanvasTexture(cloudCanvas);cloudTex.colorSpace=THREE.SRGBColorSpace;
 const clouds=new THREE.Group();world.add(clouds);
 for(let i=0;i<100;i++){const cloud=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,transparent:true,depthWrite:false,opacity:.85}));cloud.position.set((rand()-.5)*2600,100+rand()*180,-rand()*4300+300);let w=100+rand()*230;cloud.scale.set(w,w*.5,1);clouds.add(cloud);}
 const hud=document.createElement('div');hud.hidden=true;hud.style.cssText='position:fixed;z-index:1100;top:14px;left:50%;transform:translateX(-50%);width:min(590px,94vw);padding:13px 15px;border-radius:12px;background:#102239e8;color:white;font:14px system-ui;box-shadow:0 6px 20px #0005';
 const info=document.createElement('div'),bar=document.createElement('progress'),buttons=document.createElement('div');bar.max=45;bar.style.cssText='width:100%;margin:8px 0';buttons.style.cssText='display:flex;flex-wrap:wrap;gap:7px';
 function btn(label,fn){const b=document.createElement('button');b.textContent=label;b.type='button';b.style.cssText='background:#315476;color:#fff;border:1px solid #7695b0;border-radius:6px;padding:7px 10px;cursor:pointer';b.onclick=fn;buttons.append(b);return b;}
 function setView(v){view=v;yaw=0;pitch=0;}
 btn('Janela',()=>setView('window'));btn('Cabine',()=>setView('cabin'));btn('Exterior',()=>setView('external'));const exit=btn('Terminar voo',()=>stop());
 hud.append(info,bar,buttons);document.body.append(hud);
 function start(source){
  if(active||!source)return false;
  cabin=source.clone(true);cabin.position.set(-25.15,-.2,3.5); // centre the local cabin around the aircraft origin
  cabin.traverse(o=>{if(o.isSprite)o.visible=false;});aircraft.add(cabin);
  active=true;elapsed=0;setView('window');hud.hidden=false;exit.textContent='Terminar voo';return true;
 }
 function stop(){if(!active)return;active=false;hud.hidden=true;if(cabin){aircraft.remove(cabin);cabin=null;}drag=null;onFinish?.();}
 function smooth(t){t=THREE.MathUtils.clamp(t,0,1);return t*t*(3-2*t);}
 function sample(t){
  if(t<5)return{z:220-30*t/5,h:0,p:0,name:'Embarque',speed:0};
  if(t<13){let u=(t-5)/8;return{z:190-600*u*u,h:120*smooth(Math.max(0,(u-.32)/.68)),p:.16*Math.sin(Math.PI*u),name:'Descolagem',speed:Math.round(250*u)};}
  if(t<31){let u=(t-13)/18;return{z:-410-2300*u,h:120+240*smooth(Math.min(1,u*2.7)),p:.035*Math.sin(u*Math.PI*2),name:'Cruzeiro',speed:790};}
  if(t<40){let u=(t-31)/9;return{z:-2710-690*u,h:360*(1-smooth(u)),p:-.11*Math.sin(Math.PI*u),name:'Descida e aproximação',speed:Math.round(250-60*u)};}
  let u=(t-40)/5;return{z:-3400-420*(1-(1-u)*(1-u)),h:0,p:0,name:'Aterragem',speed:Math.round(190*(1-u))};
 }
 function render(dt){
  if(!active)return false;
  elapsed=Math.min(45,elapsed+Math.max(0,Math.min(dt,.1)));const f=sample(elapsed);
  aircraft.position.set(0,f.h,f.z);aircraft.rotation.x=f.p;aircraft.updateMatrixWorld(true);
  model.visible=view==='external';if(cabin)cabin.visible=view!=='external';
  // Cabin floor is lifted to actual aircraft floor during the flight.
  if(cabin)cabin.position.y=3.0;
  let pos,target;
  if(view==='external'){const a=.68+yaw;pos=new THREE.Vector3(Math.sin(a)*53,18+pitch*24,Math.cos(a)*53);target=new THREE.Vector3(0,5,0);}
  else if(view==='window'){pos=new THREE.Vector3(-1.48,4.35,.2);target=pos.clone().add(new THREE.Vector3(-Math.cos(yaw),pitch,Math.sin(yaw)));}
  else{pos=new THREE.Vector3(0,4.65,1.6);target=pos.clone().add(new THREE.Vector3(Math.sin(yaw),pitch,-Math.cos(yaw)));}
  camera.position.copy(aircraft.localToWorld(pos));camera.up.set(0,1,0).applyQuaternion(aircraft.quaternion);camera.lookAt(aircraft.localToWorld(target));
  camera.aspect=Math.max(1,canvas.clientWidth)/Math.max(1,canvas.clientHeight);camera.updateProjectionMatrix();
  bar.value=elapsed;info.textContent=(elapsed>=45?'Chegada · voo concluído':f.name)+' · '+Math.round(f.h*3.28084)+' ft · '+f.speed+' km/h · '+Math.ceil(45-elapsed)+' s';
  if(elapsed>=45)exit.textContent='Regressar ao campus';
  renderer.render(world,camera);return true;
 }
 canvas.addEventListener('pointerdown',e=>{if(active){drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId);}});
 canvas.addEventListener('pointermove',e=>{if(!active||!drag)return;yaw+=(e.clientX-drag.x)*.008;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag.y)*.006,-.65,.65);drag={x:e.clientX,y:e.clientY};});
 canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
 return{get active(){return active;},start,stop,render};
}
