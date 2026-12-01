// Animated fountain: ballistic droplets and concentric ripples in two draw calls.
import * as THREE from 'three';
export function createFountain(scene,x,z,y){
 const g=new THREE.Group();g.position.set(x,y,z);g.userData.decoration=true;scene.add(g);
 const count=240,positions=new Float32Array(count*3),phases=new Float32Array(count),angles=new Float32Array(count),ranges=new Float32Array(count),heights=new Float32Array(count);
 let seed=127;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let j=0;j<count;j++){phases[j]=rand();angles[j]=rand()*Math.PI*2;ranges[j]=.18+rand()*1.63;heights[j]=.75+rand()*.95;}
 const geo=new THREE.BufferGeometry();const attr=new THREE.BufferAttribute(positions,3);attr.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',attr);
 const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;const ctx=canvas.getContext('2d');const grad=ctx.createRadialGradient(16,16,1,16,16,15);grad.addColorStop(0,'rgba(255,255,255,1)');grad.addColorStop(.4,'rgba(210,240,255,.9)');grad.addColorStop(1,'rgba(160,220,255,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,32,32);
 const map=new THREE.CanvasTexture(canvas);const drops=new THREE.Points(geo,new THREE.PointsMaterial({color:0xc9f0ff,size:.085,map,transparent:true,opacity:.9,depthWrite:false}));drops.frustumCulled=false;g.add(drops);
 const rings=[];for(let j=0;j<4;j++){const ring=new THREE.Mesh(new THREE.RingGeometry(.96,1,64),new THREE.MeshBasicMaterial({color:0xd9f4ff,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.018+j*.001;rings.push(ring);g.add(ring);}
 let time=0;function update(dt,camera){if(camera.position.distanceToSquared(g.position)>85*85){g.visible=false;return;}g.visible=true;time+=dt;for(let j=0;j<count;j++){const u=(phases[j]+time*.66)%1,r=ranges[j]*u;positions[j*3]=Math.cos(angles[j])*r;positions[j*3+1]=.03+4*heights[j]*u*(1-u);positions[j*3+2]=Math.sin(angles[j])*r;}attr.needsUpdate=true;for(let j=0;j<rings.length;j++){const u=(time*.65+j/rings.length)%1;const r=.10+1.93*u;rings[j].scale.set(r,r,1);rings[j].material.opacity=.34*(1-u);}}
 return {update};
}
