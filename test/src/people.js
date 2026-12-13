// Lightweight articulated NPCs. Shared low-poly geometries; no skeletal assets or physics.
import * as THREE from 'three';
import { createAvatar } from './avatar.js';
import { micaelDialogue, gardenDialogue } from './dialogue.js';
export function createPeople({scene,obstacles}){
 const sphere=new THREE.SphereGeometry(1,12,8),cylinder=new THREE.CylinderGeometry(1,1,1,10),boxGeo=new THREE.BoxGeometry(1,1,1);
 const materials=new Map();
 function mat(color){if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.83}));return materials.get(color);}
 const people=[],interactables=[];
 function mesh(parent,geo,color,x,y,z,sx,sy,sz){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.userData.noBatch=true;parent.add(m);return m;}
 function oval(p,c,x,y,z,sx,sy,sz){return mesh(p,sphere,c,x,y,z,sx,sy,sz);}
 function tube(p,c,x,y,z,r,h,d=r){return mesh(p,cylinder,c,x,y,z,r,h,d);}
 function cube(p,c,x,y,z,w,h,d){return mesh(p,boxGeo,c,x,y,z,w,h,d);}
 function pivot(p,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;}
 function person({x,z,y=.16,yaw=0,height=1.72,skin=0xc58c68,hair=0x34251e,shirt=0x486d87,trousers=0x303b4c,style='short',pose='idle',route=null,phase=0,worker=false,book=false,dialogue=null}){
  const root=new THREE.Group();root.position.set(x,y,z);root.rotation.y=yaw;root.scale.setScalar(height/1.72);scene.add(root);
  // +Z is the direction of the face and of walking.
  const hip=pivot(root,0,.84,0);
  oval(hip,trousers,0,.015,0,.19,.12,.115);
  const torso=pivot(hip,0,.07,0);
  tube(torso,shirt,0,.205,0,.202,.43,.115);
  oval(torso,shirt,0,.41,0,.22,.085,.12);
  tube(torso,skin,0,.48,0,.062,.105);
  const head=pivot(torso,0,.53,0);
  oval(head,skin,0,.13,0,.119,.155,.112);
  oval(head,hair,0,.218,-.018,.123,.082,.116);
  if(style==='long'){oval(head,hair,0,.065,-.075,.125,.19,.065);oval(head,hair,.092,.03,-.08,.044,.16,.05);}
  if(style==='bun')oval(head,hair,0,.20,-.13,.067,.067,.066);
  for(const s of [-1,1]){
    oval(head,skin,s*.117,.116,0,.023,.042,.024);
    oval(head,0x262525,s*.044,.149,.103,.015,.013,.008);
  }
  oval(head,skin,0,.115,.112,.022,.03,.021);
  oval(head,0x815246,0,.073,.102,.034,.008,.009);
  if(worker){oval(head,0xeab92f,0,.247,0,.142,.094,.132);oval(head,0xeab92f,0,.202,.054,.151,.018,.166);for(const s of [-1,1])cube(torso,0xf6d84e,s*.112,.20,.119,.045,.36,.013);cube(torso,0xd4e1dc,0,.10,.124,.36,.035,.01);}
  const arms=[],legs=[];
  for(const s of [-1,1]){
    const a=pivot(torso,s*.225,.38,0);tube(a,shirt,0,-.12,0,.065,.24);
    const elbow=pivot(a,0,-.235,0);tube(elbow,skin,0,-.115,0,.047,.23);oval(elbow,skin,0,-.25,0,.055,.075,.039);
    arms.push({a,elbow});
    const l=pivot(hip,s*.101,-.025,0);tube(l,trousers,0,-.192,0,.086,.385);
    const knee=pivot(l,0,-.385,0);tube(knee,pose==='run'?skin:trousers,0,-.173,0,.067,.346);
    oval(knee,pose==='run'?0xe9eff5:0x222831,0,-.36,.055,.087,.067,.145);legs.push({l,knee});
  }
  if(book){const scale=height/1.72;const base=(.975-y)/scale;cube(root,0x627b98,0,base+.0175,.90/scale,.31,.035,.23);cube(root,0xf4eee1,0,base+.042,.90/scale,.28,.014,.20);}
  if(pose==='seated'||pose==='typing'||pose==='reading'){
    // Chair/bench seat is at about .60 world height; keep feet near the floor.
    hip.position.y=.43;
    for(const {l,knee} of legs){l.rotation.x=-Math.PI/2;knee.rotation.x=Math.PI/2;}
    for(const {a,elbow} of arms){a.rotation.x=-.40;elbow.rotation.x=-.92;}
  }
  if(pose==='visitor'){arms[0].a.rotation.x=-.37;arms[0].elbow.rotation.x=-.8;}
  const collider={type:'circle',x,z,r:.26};obstacles.push(collider);
  // Only walking NPCs need route state. A fixed route avoids expensive pathfinding.
  let distance=0,total=0,segments=[];
  if(route){for(let j=1;j<route.length;j++){const a=route[j-1],b=route[j],len=Math.hypot(b[0]-a[0],b[1]-a[1]);segments.push({a,b,len,start:total});total+=len;}}
  let t=phase,talking=false;
  if(dialogue){const targets=[];root.traverse(o=>{if(o.isMesh)targets.push(o);});interactables.push({meshes:targets,label:()=> 'Falar com visitante',activate:()=>({dialogue,onTalk:()=>{talking=true;},onDone:()=>{talking=false;}})});}
  function sample(d){const s=segments.find(v=>d<=v.start+v.len)||segments[segments.length-1];const k=Math.max(0,Math.min(1,(d-s.start)/s.len));return [s.a[0]+(s.b[0]-s.a[0])*k,s.a[1]+(s.b[1]-s.a[1])*k];}
  function update(dt,player,camera,mode){
   const near=camera.position.distanceToSquared(root.position)<65*65;
   root.visible=mode==='aerial'||near;if(!root.visible)return;
   t+=dt;
   let moving=false;
   if(route){
    const running=pose==='run',next=distance+dt*(running?2.45:.88),period=running?total:2*total;
    const d=next%period,along=d<=total?d:period-d;
    const [nx,nz]=sample(along);
    if(!talking&&(Math.hypot(player.x-nx,player.z-nz)>.85||mode!=='first')){
      const dx=nx-root.position.x,dz=nz-root.position.z;
      if(Math.hypot(dx,dz)>.0001){const wanted=Math.atan2(dx,dz);const delta=Math.atan2(Math.sin(wanted-root.rotation.y),Math.cos(wanted-root.rotation.y));root.rotation.y+=Math.max(-dt*5,Math.min(dt*5,delta));}
      root.position.x=nx;root.position.z=nz;collider.x=nx;collider.z=nz;distance=next;moving=true;
    }
   }
   const wave=Math.sin(t*(pose==='run'?12:7));
   if(route){
    for(let j=0;j<2;j++){const s=j?1:-1;legs[j].l.rotation.x=moving?s*wave*(pose==='run'?.85:.42):0;legs[j].knee.rotation.x=moving?Math.max(0,-s*wave)*(pose==='run'?1.05:.36):0;arms[j].a.rotation.x=moving?-s*wave*(pose==='run'?.65:.36):0;arms[j].elbow.rotation.x=pose==='run'?-1.35:-.08;}
    hip.position.y=.84+(moving?(pose==='run'?.09:.018)*Math.abs(wave):0);
   }
   torso.rotation.x=(pose==='run'?.14:0)+.014*Math.sin(t*1.6);head.rotation.y=.13*Math.sin(t*.72);head.rotation.z=.025*Math.sin(t*.9);
   if(pose==='typing'){arms.forEach(({elbow},j)=>{elbow.rotation.x=-1.05+.075*Math.sin(t*8+j*2);});head.rotation.x=.12;}
   if(pose==='reading'){head.rotation.x=.23+.025*Math.sin(t);arms[0].elbow.rotation.x=-.94+.04*Math.sin(t*2);}
   if(pose==='idle'||pose==='visitor'){arms[1].a.rotation.x=.035*Math.sin(t*1.5);}
   if(talking){const wanted=Math.atan2(player.x-root.position.x,player.z-root.position.z);const delta=Math.atan2(Math.sin(wanted-root.rotation.y),Math.cos(wanted-root.rotation.y));if(route)root.rotation.y+=Math.max(-dt*3,Math.min(dt*3,delta));else head.rotation.y=Math.max(-.65,Math.min(.65,delta));}
  }
  if(route){const [sx,sz]=route[0];root.position.x=sx;root.position.z=sz;collider.x=sx;collider.z=sz;}
  people.push({update});
 }
 // Garden: occupy a real bench and follow the existing western garden path.
 person({x:6.35,z:15,y:.24,yaw:-Math.PI/2,pose:'seated',shirt:0x9b684c,trousers:0x355774,style:'long',skin:0xe1b18c,height:1.67,dialogue:gardenDialogue});
 person({x:-8.5,z:31,y:.15,pose:'walk',shirt:0x51755e,trousers:0x3c4659,skin:0xbb815c,route:[[-8.5,31],[-7.6,27.5],[-6.0,23],[-4.0,19.5]],phase:1.2,dialogue:gardenDialogue});
 // Runner: follow the pedestrian network, visiting the residential area,
 // UAb, Projects and the logistics avenue before returning to the plaza.
 const runRoute=[[3.5,11.8],[7.8,7.3],[13.2,5.2],[20,5],[20,3.1],
 [20,5],[13.2,5.2],[7.8,7.3],[3.5,11.8],[4.5,15],[4.2,18.4],
 [8.5,24],[9.2,32],[9.8,42],[20,42],[9.8,42],[-9,42],[-19,42],
 [-9,42],[-8.5,31],[-6,23],[-3.4,18.3],[-4.1,15],[-3.2,12.4],
 [0,10],[0,-25],[0,-41.6],[18,-41.6],[0,-41.6],[0,-25],[0,10],[3.5,11.8]];
 person({x:4.1,z:15,y:.15,height:1.64,pose:'run',shirt:0x1685a0,trousers:0x242c38,skin:0xd9a17c,route:runRoute,phase:2});
 // DACHSER: reception employee behind desk; warehouse worker on the southern pedestrian strip.
 person({x:20.3,z:-49.1,y:.27,yaw:0,pose:'typing',shirt:0x2872ab,skin:0xd9a57c,style:'bun',height:1.68,phase:2});
 person({x:-10,z:-44.5,yaw:Math.PI,worker:true,shirt:0x345d82,trousers:0x344351,skin:0x956647,phase:4});
 // UAb: reader at the library chair, student at one classroom desk.
 person({x:14.5,z:38.1,y:.27,yaw:Math.PI,pose:'reading',book:true,shirt:0x9a6b83,trousers:0x424a5d,style:'long',skin:0xb47c59,height:1.65,phase:3});
 person({x:22.1,z:31.5,y:.27,yaw:Math.PI,pose:'reading',shirt:0x57718d,trousers:0x434650,skin:0xe2b28f,phase:5});
 // The interactive host is the only NPC in the Projects hall.
 // Host: reuse the existing personal avatar, scaled to human height.
 const host=createAvatar(),avatar=host.group;
 avatar.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(avatar),scale=1.64/(bounds.max.y-bounds.min.y);
 avatar.scale.setScalar(scale);avatar.position.set(25,.18-bounds.min.y*scale,-2.4);avatar.rotation.y=0;
 scene.add(avatar);obstacles.push({type:'circle',x:25,z:-2.4,r:.30});
 // Compact standing coding station, inside the entrance and clear of the main aisle.
 const desk=new THREE.Group();desk.position.set(25,.18,-1.45);desk.rotation.y=Math.PI;scene.add(desk);
 cube(desk,0x936746,0,1.05,0,3.1,.10,.75);cube(desk,0x26323d,0,.54,-.27,3.0,.95,.16);cube(desk,0x19dcff,0,.88,-.36,2.85,.045,.025);
 for(const x of [-.45,.45])cube(desk,0x222c36,x,.51,0,.065,1.02,.46);
 // Three monitors, with independent stands, and a desktop tower.
 for(const x of [-.84,0,.84]){
 cube(desk,0x202832,x,1.19,-.16,.06,.24,.08);cube(desk,0x202832,x,1.12,-.16,.30,.03,.20);
 cube(desk,0x111924,x,1.42,-.16,.78,.45,.065);
 }
 cube(desk,0x202832,1.28,.34,.05,.25,.48,.38);cube(desk,0x19dcff,1.28,.49,.248,.11,.018,.012);
 const cv=document.createElement('canvas');cv.width=512;cv.height=288;const ctx=cv.getContext('2d');const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 function screenPanel(x,texture){const display=new THREE.Mesh(new THREE.PlaneGeometry(.72,.39),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));display.position.set(x,1.42,-.124);desk.add(display);}
 screenPanel(0,tex);
 for(const [x,title,lines] of [[-.84,'PORTFOLIO / FILES',['src/','  campus.js','  dialogue.js','  exhibits.js','  navigation.js','images/']],[.84,'PROJECTS / BUILD',['Buddha Club','HuntRed','Help!','NextSeat','---','Local 3D workspace']]]){
 const c=document.createElement('canvas');c.width=512;c.height=288;const p=c.getContext('2d');p.fillStyle='#101c2c';p.fillRect(0,0,512,288);p.fillStyle='#31465c';p.fillRect(0,0,512,35);p.font='18px monospace';p.fillStyle='#e5edf4';p.fillText(title,14,24);p.font='20px monospace';lines.forEach((line,i)=>{p.fillStyle=i%2?'#9ed9b6':'#8cbfff';p.fillText(line,20,68+i*34);});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;screenPanel(x,t);
 }
 cube(desk,0x151d27,0,1.102,.14,.53,.025,.16);cube(desk,0x151d27,.38,1.108,.14,.09,.04,.13);
 obstacles.push({type:'box',x:25,z:-1.45,w:3.1,d:.75});
 let codeTick=-1;function drawCode(t){const tick=Math.floor(t*2);if(tick===codeTick)return;codeTick=tick;ctx.fillStyle='#111b2b';ctx.fillRect(0,0,512,288);ctx.fillStyle='#31465c';ctx.fillRect(0,0,512,32);ctx.font='16px monospace';ctx.fillStyle='#d5e7f2';ctx.fillText('portfolio / campus.js',14,22);const lines=["import * as THREE from 'three';",'const scene = new THREE.Scene();','function update(dt) {','  projects.update(dt);','  people.update(dt);','  renderer.render(scene, camera);','}'];for(let j=0;j<lines.length;j++){ctx.fillStyle='#72849a';ctx.fillText(String(j+1),12,60+j*28);ctx.fillStyle=j%2?'#91d9b5':'#84bdff';ctx.fillText(lines[j],42,60+j*28);}if(tick%2===0){ctx.fillStyle='#e3f3ff';ctx.fillRect(42,250,9,17);}tex.needsUpdate=true;}drawCode(0);
 const hostMeshes=[];avatar.traverse(o=>{if(o.isMesh){o.userData.noBatch=true;hostMeshes.push(o);}});
 let talking=false,hostTime=0,visits=0;
 const arrow=new THREE.Mesh(new THREE.ConeGeometry(.22,.42,16),new THREE.MeshBasicMaterial({color:0xffd42a,toneMapped:false}));arrow.rotation.z=Math.PI;arrow.position.set(25,2.45,-2.4);arrow.visible=false;arrow.userData.noBatch=true;scene.add(arrow);
 const welcome=document.createElement('div');welcome.style.cssText='position:fixed;top:18%;left:50%;transform:translateX(-50%);background:#142333ed;color:#ffe178;padding:10px 18px;border-radius:8px;z-index:5;pointer-events:none;font:600 15px system-ui';welcome.hidden=true;document.body.append(welcome);
 interactables.push({meshes:hostMeshes,label:()=> 'Falar com Micael',activate:()=>({dialogue:visits?{...micaelDialogue,start:'return'}:micaelDialogue,onTalk:()=>{talking=true;visits++;arrow.visible=false;welcome.hidden=true;},onDone:()=>{talking=false;}})});
 people.push({update(dt,player,camera,mode){if(camera.position.distanceToSquared(avatar.position)>65*65)return;hostTime+=dt;
 const active=mode==='first'&&scene.userData.projectsWelcome&&player.x>11.5&&player.x<28.5&&player.z<4&&player.z>-38;arrow.visible=active&&!visits;arrow.position.y=2.45+.12*Math.sin(hostTime*3);welcome.hidden=!active||talking;welcome.textContent=visits?'Explora os quatro projetos':'Novo objetivo: Fala com o Micael · E';
 const near=mode==='first'&&Math.hypot(player.x-avatar.position.x,player.z-avatar.position.z)<4.5;
 const yaw=talking?Math.atan2(player.x-avatar.position.x,player.z-avatar.position.z):0;
 const delta=Math.atan2(Math.sin(yaw-avatar.rotation.y),Math.cos(yaw-avatar.rotation.y));avatar.rotation.y+=Math.max(-dt*3,Math.min(dt*3,delta));
 host.update(hostTime,talking?'idle':'coding');if(near)drawCode(hostTime);}});
 return {interactables,update(dt,player,camera,mode){for(const p of people)p.update(dt,player,camera,mode);}};
}
