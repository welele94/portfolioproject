import * as THREE from 'three';
import { exteriorMaterial, metricBox } from './materials.js';
// Stylised facade inspired by the supplied photograph; preserves the original room footprint.
export function uabFacade(group,top){
 const ochre=exteriorMaterial('plaster',0xd9a039),stone=exteriorMaterial('concrete',0xded1b8),cream=exteriorMaterial('plaster',0xf0e3c9);
 const glass=new THREE.MeshStandardMaterial({color:0x344c61,roughness:.27,metalness:.18}),iron=new THREE.MeshStandardMaterial({color:0x292a29,roughness:.65}),wood=new THREE.MeshStandardMaterial({color:0x513b28,roughness:.8});
 const facade=new THREE.Group();group.add(facade);
 function box(w,h,d,x,y,z,mat,parent=facade){const o=new THREE.Mesh(metricBox(w,h,d,mat),mat);o.position.set(x,y,z);o.receiveShadow=true;parent.add(o);return o;}
 function side(x,z,yaw,w,front=false){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;facade.add(g);
  if(front){for(const s of [-1,1])box((w-2)/2,.98,.12,s*(w+2)/4,.49,0,stone,g);}
  else box(w,.98,.12,0,.49,0,stone,g);
  // Upper yellow cladding sits outside the existing wall; no new interior collisions.
  box(w,4.65,.075,0,4.675,.015,ochre,g);
  for(const y of [2.4,4.72,6.83])box(w+.06,.12,.15,0,y,.07,cream,g);
  for(const s of [-1,1]){
   box(.43,7,.16,s*(w/2-.23),3.5,.07,stone,g);
   for(let j=0;j<13;j++)box(.44,.018,.17,s*(w/2-.23),.28+j*.52,.085,cream,g);
  }
  const slots=front?[-6.3,-4.2,-2.1,2.1,4.2,6.3]:Array.from({length:5},(_,j)=>(j-2)*(w-2.1)/5);
  function windowAt(u,y,balcony=false){
   const H=balcony?1.27:1.04,W=.69;
   box(W+.19,H+.20,.10,u,y,.09,stone,g);box(W,H,.06,u,y,.155,glass,g);
   box(.045,H,.018,u,y,.197,cream,g);box(W,.045,.02,u,y+.05,.197,cream,g);
   box(W+.26,.075,.19,u,y-H/2-.07,.13,cream,g);
   box(W+.24,.09,.19,u,y+H/2+.065,.12,cream,g);
   if(balcony){
    const floorY=y-H/2-.08;box(1.03,.095,.44,u,floorY,.29,stone,g);
    box(1.03,.035,.035,u,floorY+.38,.50,iron,g);box(1.03,.035,.035,u,floorY+.07,.50,iron,g);
    for(let k=0;k<8;k++)box(.024,.36,.025,u-.46+k*.131,floorY+.20,.50,iron,g);
    for(const s of [-1,1]){box(.026,.38,.38,u+s*.50,floorY+.20,.32,iron,g);box(.10,.16,.16,u+s*.33,floorY-.10,.20,stone,g);}
   }
  }
  for(const u of slots){windowAt(u,1.56);windowAt(u,3.54,true);windowAt(u,5.75);}
  if(front){
   windowAt(0,5.75);windowAt(0,3.54,true);
   // Existing hinged door remains completely unobstructed.
   for(const s of [-1,1])box(.25,2.48,.20,s*1.14,1.24,.12,stone,g);
   box(2.53,.21,.23,0,2.48,.15,cream,g);
   box(2.85,.13,.28,0,2.65,.17,stone,g);
   const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle='#e4d7bd';ctx.fillRect(0,0,1024,256);ctx.fillStyle='#3d3b31';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 69px Georgia';ctx.fillText('UNIVERSIDADE ABERTA',512,128,970);
   const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.65,.33),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));sign.position.set(0,2.90,.17);g.add(sign);
  }else if(w===13){
   for(const u of [-2.7,2.7]){
    const y=4.35;const disc=new THREE.Mesh(new THREE.CircleGeometry(.23,24),glass);disc.position.set(u,y,.105);g.add(disc);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(.24,.055,8,24),stone);rim.position.set(u,y,.13);g.add(rim);
    for(let j=0;j<6;j++){const bar=box(.015,.43,.018,u,y,.19,cream,g);bar.rotation.z=j*Math.PI/6;}
   }
  }
 }
 side(0,6.51,0,16,true);side(0,-6.51,Math.PI,16);side(-8.01,0,-Math.PI/2,13);side(8.01,0,Math.PI/2,13);
 // Roof ornaments remain attached to the existing removable roof.
 box(16.48,.15,13.48,0,6.95,0,cream,top);box(16.34,.16,13.34,0,7.10,0,stone,top);
 // Merge repeated facade boxes by material within this static group to keep draw calls low.
 return facade;
}
