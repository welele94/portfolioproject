// NextSeat Experience: compact 3–3 exhibition cabin with an interactive flight demo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export function createCabin({parent,obstacles,project,interactables}){
 const g=new THREE.Group();parent.add(g);
 const cx=25.15,mid=-3.5,front=mid-2.7,rear=mid+2.7,floor=.20;
 const rows=[-1.68,-.56,.56,1.68].map(z=>z+mid);
 const mat=(color,roughness=.65)=>new THREE.MeshStandardMaterial({color,roughness,side:THREE.DoubleSide});
 const white=mat(0xeceeed),outer=mat(0xf5f7fa),trim=mat(0x8995a2),navy=mat(0x24446d),fabric=mat(0x385f91,.92),head=mat(0x507399),black=mat(0x202c38),carpet=mat(0x354351,.95),aisle=mat(0x536273),seal=mat(0x505c66);
 const glass=new THREE.MeshStandardMaterial({color:0xbad9e9,transparent:true,opacity:.6,depthWrite:false,roughness:.15,side:THREE.DoubleSide});
 const led=new THREE.MeshBasicMaterial({color:0xd9f2ff});
 const batches=new Map();
 function add(geo,material,x=0,y=0,z=0,rx=0,ry=0,rz=0){let m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1));geo.applyMatrix4(m);if(!batches.has(material))batches.set(material,[]);batches.get(material).push(geo);}
 function box(w,h,d,x,y,z,material){add(new THREE.BoxGeometry(w,h,d),material,x,y,z);}
 function round(w,h,d,r,x,y,z,material){const sh=new THREE.Shape(),a=w/2,b=h/2,k=Math.min(r,a-.001,b-.001);sh.moveTo(-a+k,-b);sh.lineTo(a-k,-b);sh.quadraticCurveTo(a,-b,a,-b+k);sh.lineTo(a,b-k);sh.quadraticCurveTo(a,b,a-k,b);sh.lineTo(-a+k,b);sh.quadraticCurveTo(-a,b,-a,b-k);sh.lineTo(-a,-b+k);sh.quadraticCurveTo(-a,-b,-a+k,-b);const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:5});geo.translate(0,0,-d/2);add(geo,material,x,y,z);}
 function ell(rx,ry,rz,x,y,z,material){const geo=new THREE.SphereGeometry(1,12,8);geo.scale(rx,ry,rz);add(geo,material,x,y,z);}
 function coll(x,z,w,d){obstacles.push({type:'box',x,z,w,d});}
 function mesh(geo,material,x,y,z){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.userData.noBatch=true;g.add(o);return o;}
 function sign(text,sub,x,y,z,w,h,ry=0){const cv=document.createElement('canvas');cv.width=768;cv.height=256;const c=cv.getContext('2d');c.fillStyle='#ffffff';c.fillRect(0,0,768,256);c.fillStyle='#0d3b8c';c.textAlign='center';c.font='bold 72px system-ui';c.fillText(text,384,100,720);c.font='38px system-ui';c.fillText(sub,384,185,720);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,toneMapped:false}),x,y,z);o.rotation.y=ry;return o;}
 // Shared brand textures: one canvas and one image load for all seat monitors.
 const brandLoader=new THREE.TextureLoader();
 function brandedTexture(file,w,h,bg){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,w,h);
  const texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  brandLoader.load('./images/'+file,t=>{
   const image=t.image,k=Math.min(w*.90/image.width,h*.90/image.height);
   const iw=image.width*k,ih=image.height*k;
   c.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih);texture.needsUpdate=true;t.dispose();
  });
  return new THREE.MeshBasicMaterial({map:texture,toneMapped:false,side:THREE.DoubleSide});
 }
 const monitorBrand=brandedTexture('NextSeat_AppIcon_1024.png',640,400,'#ffffff');
 const cabinBrand=brandedTexture('NextSeat_Logo.svg',1200,500,'#ffffff');
 // Exact shared boundaries between wall modules, smooth curved skin and one pane per opening.
 function wx(y){return 1.86-.12*((y-1.22)/1.2)**2;}
 function contour(a,w,h,r){let dx=Math.cos(a),dy=Math.sin(a),lo=0,hi=Math.hypot(w,h);for(let i=0;i<24;i++){let k=(lo+hi)/2,x=Math.max(Math.abs(k*dx)-w+r,0),y=Math.max(Math.abs(k*dy)-h+r,0);if(x*x+y*y>r*r)hi=k;else lo=k;}return[lo*dx,lo*dy];}
 const S=64;
 // Include rectangle corner directions so neighbouring modules meet exactly.
 const angles=Array.from({length:S},(_,i)=>i*Math.PI*2/S);
 for(const a of [Math.atan2(.45,.56),Math.PI-Math.atan2(.45,.56),Math.PI+Math.atan2(.45,.56),2*Math.PI-Math.atan2(.45,.56)])angles.push(a);
 angles.sort((a,b)=>a-b);
 function surface(p,ids,material){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(ids);geo.computeVertexNormals();geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));add(geo,material);}
 function connect(A,B,material){const p=[],ids=[],n=angles.length;for(const a of angles)p.push(...A(a),...B(a));for(let i=0;i<n;i++){let a=2*i,b=2*((i+1)%n);ids.push(a,b,a+1,b,b+1,a+1);}surface(p,ids,material);}
 function panel(side,y0,y1,z0,z1,d,material){const p=[],ids=[],n=24;for(let i=0;i<=n;i++){let y=y0+(y1-y0)*i/n;p.push(cx+side*(wx(y)+d),floor+y,z0,cx+side*(wx(y)+d),floor+y,z1);if(i<n){let k=i*2;ids.push(k,k+1,k+2,k+1,k+3,k+2);}}surface(p,ids,material);}
 box(3.96,.14,5.4,cx,floor-.07,mid,carpet);box(.76,.008,5.4,cx,floor+.004,mid,aisle);
 for(const side of [-1,1]){
  for(const z of rows){
   function R(w,h,r,d){return a=>{let [u,v]=r===0?(()=>{let c=Math.cos(a),s=Math.sin(a),k=Math.min(w/Math.max(1e-10,Math.abs(c)),h/Math.max(1e-10,Math.abs(s)));return[k*c,k*s];})():contour(a,w,h,r);let y=1.36+v;return[cx+side*(wx(y)+d),floor+y,z+u];};}
   const opening=R(.18,.24,.085,0),outHole=R(.145,.195,.072,.12),pane=R(.14,.19,.069,.111);
   connect(R(.56,.45,0,0),opening,white);connect(R(.56,.45,0,.12),outHole,outer);
   let prev=opening;for(let i=1;i<=12;i++){let t=i/12,e=t*t*(3-2*t),next=R(.18-.035*e,.24-.045*e,.085-.013*e,.106*t);connect(prev,next,white);prev=next;}
   connect(prev,pane,seal);connect(outHole,pane,seal);
   const p=[cx+side*(wx(1.36)+.111),floor+1.36,z],ids=[];for(const a of angles)p.push(...pane(a));for(let i=0;i<angles.length;i++)ids.push(0,1+i,1+(i+1)%angles.length);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(ids);geo.computeVertexNormals();geo.translate(-cx,-floor-1.36,-z);mesh(geo,glass,cx,floor+1.36,z);
  }
  for(const d of [0,.12]){const color=d?outer:white;panel(side,0,.91,front,rear,d,color);panel(side,1.81,2.15,front,rear,d,color);panel(side,.91,1.81,front,mid-2.24,d,color);panel(side,.91,1.81,mid+2.24,rear,d,color);}
  coll(cx+side*1.86,mid,.24,5.4);
  round(.62,.32,5.06,.14,cx+side*1.37,floor+2.18,mid,white);
  box(.035,.024,5.04,cx+side*1.06,floor+2.01,mid,led);
  for(const z of rows)box(.36,.012,.018,cx+side*1.37,floor+2.015,z,trim);
 }
 // Smooth arch, open boarding end. Front bulkhead keeps visitors inside the exhibit.
 for(const d of [0,.12]){const p=[],ids=[],n=64;for(let i=0;i<=n;i++){let a=Math.PI*i/n,x=cx+(wx(2.15)+d)*Math.cos(a),y=floor+2.15+(.51+d)*Math.sin(a);p.push(x,y,front,x,y,rear);if(i<n){let k=i*2;ids.push(k,k+1,k+2,k+1,k+3,k+2);}}surface(p,ids,d?outer:white);}
 // Close the entire front cross-section, including the curved crown and side edges.
 const bulkhead=new THREE.Shape();
 const pad=.06;
 bulkhead.moveTo(cx-wx(0)-pad,floor-.015);
 for(let i=0;i<=48;i++){const y=2.15*i/48;bulkhead.lineTo(cx-wx(y)-pad,floor+y);}
 for(let i=0;i<=64;i++){const a=Math.PI*(1-i/64);bulkhead.lineTo(cx+(wx(2.15)+pad)*Math.cos(a),floor+2.15+(.51+pad)*Math.sin(a));}
 for(let i=48;i>=0;i--){const y=2.15*i/48;bulkhead.lineTo(cx+wx(y)+pad,floor+y);}
 bulkhead.lineTo(cx+wx(0)+pad,floor-.015);bulkhead.closePath();
 const bulkGeo=new THREE.ExtrudeGeometry(bulkhead,{depth:.12,bevelEnabled:false,curveSegments:32});
 bulkGeo.translate(0,0,front-.06);add(bulkGeo,white);coll(cx,front,3.8,.14);
 box(.17,.025,5.1,cx,floor+2.64,mid,led);
 const entry=mesh(new THREE.PlaneGeometry(1.25,.52),cabinBrand,cx,floor+2.36,rear+.035);
 interactables.push({meshes:[entry],label:()=> 'Conhecer NextSeat',activate:()=>project});
 const occupied=new Map([['0,-1,1',0],['1,1,1',1],['2,-1,1',2],['3,1,2',3]]);
 const skin=[mat(0xc89773),mat(0x956547),mat(0xe0b597),mat(0xcba080)];
 const shirts=[mat(0x507b80),mat(0xb07d55),mat(0x58658d),mat(0x53756b)],hair=mat(0x302722);
 const passengers=[];
 for(let i=0;i<4;i++)for(const side of [-1,1])for(let j=0;j<3;j++){
  const x=cx+side*(.60+j*.46),z=rows[i],y=floor;
  for(const k of [-1,1])box(.045,.35,.30,x+k*.14,y+.19,z,trim);
  round(.435,.145,.49,.055,x,y+.43,z,fabric);
  round(.435,.81,.145,.065,x,y+.89,z+.217,navy);
  round(.38,.24,.16,.07,x,y+1.29,z+.205,head);
  for(const k of [-1,1]){box(.032,.23,.06,x+k*.219,y+.55,z,trim);round(.045,.06,.36,.02,x+k*.219,y+.66,z,black);}
  round(.31,.20,.018,.008,x,y+.99,z+.296,black);
  const display=mesh(new THREE.PlaneGeometry(.286,.176),monitorBrand,x,y+.99,z+.309);
  interactables.push({meshes:[display],label:()=> 'Iniciar simulação de voo',activate:()=>({...project,nextseatDemo:true,autoFlight:true})});
  round(.34,.19,.025,.02,x,y+.70,z+.30,trim);
  coll(x,z,.44,.53);
  const n=occupied.get([i,side,j].join(','));
  if(n!==undefined){
   ell(.17,.28,.13,x,y+.85,z-.035,shirts[n]);ell(.115,.15,.115,x,y+1.28,z-.075,skin[n]);ell(.12,.083,.12,x,y+1.37,z-.047,hair);
   for(const k of [-1,1]){ell(.084,.085,.20,x+k*.092,y+.50,z-.18,black);ell(.071,.19,.074,x+k*.09,y+.29,z-.32,black);ell(.079,.06,.125,x+k*.09,y+.085,z-.385,black);ell(.055,.17,.057,x+k*.155,y+.76,z-.045,shirts[n]);ell(.045,.045,.11,x+k*.14,y+.60,z-.16,skin[n]);}
   passengers[n]={x,z};
  }else if(j===0){
   const hit=mesh(new THREE.BoxGeometry(.42,.85,.53),new THREE.MeshBasicMaterial({visible:false}),x,y+.83,z); // raycast proxy only
   interactables.push({meshes:[hit],label:()=> 'Sentar no banco',activate:()=>({seat:{x,y:y+1.18,z:z-.08,yaw:0,pitch:0}})});
  }
 }
 const frontLogo=mesh(new THREE.PlaneGeometry(1.12,.467),cabinBrand,cx,floor+2.12,front+.071);
 interactables.push({meshes:[frontLogo],label:()=> 'Conhecer NextSeat',activate:()=>project});
 // One real project screenshot, not a recreated app.
 const shot=mesh(new THREE.PlaneGeometry(.68,1.15),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),cx,floor+1.23,front+.071);
 new THREE.TextureLoader().load('./images/nextseat.png',t=>{t.colorSpace=THREE.SRGBColorSpace;const a=t.image.width/t.image.height;shot.scale.x=Math.min(1,a*1.15/.68);shot.material.map=t;shot.material.needsUpdate=true;});
 interactables.push({meshes:[shot],label:()=> 'Conhecer NextSeat',activate:()=>project});
 // Explicit flight simulation controls: a bulkhead screen and an accessible boarding sign.
 const flightAction={...project,nextseatDemo:true,autoFlight:true};
 const flightPanel=sign('SIMULAR VOO','E · Iniciar experiência (30 s)',cx+.91,floor+1.48,front+.071,1.05,.48);
 const boardingPanel=sign('SIMULAR VOO','E · Experimentar NextSeat',cx-.93,floor+1.70,rear+.04,1.06,.40);
 interactables.push({meshes:[flightPanel,boardingPanel],label:()=> 'Iniciar simulação de voo',activate:()=>flightAction});
 // Merge static geometry by material: shared buffers, no per-seat draw calls.
 for(const [material,parts] of batches){const merged=mergeGeometries(parts.map(p=>{const q=p.index?p.toNonIndexed():p;for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q;}));if(merged){const o=mesh(merged,material,0,0,0);o.castShadow=false;o.receiveShadow=false;}for(const p of parts)p.dispose();}
 const lines=[
 ['Não gosto muito de voar.','A descolagem deixa-me nervoso.'],
 ['Também já me senti assim.','Conheces a aplicação NextSeat?'],
 ['Sim, foi criada pelo Micael.','Mostra o que acontece durante o voo.'],
 ['Vamos experimentar?','Podes iniciar a simulação no ecrã.']
 ];
 const bubbles=lines.map((words,i)=>{const cv=document.createElement('canvas');cv.width=768;cv.height=224;const c=cv.getContext('2d');c.fillStyle='#f7fafc';c.beginPath();c.roundRect(8,8,752,181,24);c.fill();c.beginPath();c.moveTo(348,185);c.lineTo(420,185);c.lineTo(384,217);c.fill();c.fillStyle='#17334c';c.textAlign='center';c.font='bold 35px system-ui';words.forEach((v,j)=>c.fillText(v,384,78+j*53,700));const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));sprite.scale.set(1.52,.443,1);const p=passengers[i];sprite.position.set(p.x,floor+1.84,p.z-.08);sprite.visible=false;g.add(sprite);return sprite;});
 // Non-repeating conversation: hysteresis prevents edge flicker and a completed
 // sequence stays completed until the visitor has actually left for five seconds.
 let elapsed=0,outsideTime=0,visitActive=false,finished=false;
 return {update(dt,t,player,paused=false){
  const step=Math.max(0,Math.min(dt,.1));
  const inside=Math.abs(player.x-cx)<1.86&&player.z>front&&player.z<rear;
  const nearby=Math.abs(player.x-cx)<2.25&&player.z>front-.35&&player.z<rear+.65;
  if(!nearby){outsideTime+=step;if(outsideTime>=5){visitActive=false;finished=false;elapsed=0;}}
  else outsideTime=0;
  if(inside&&!visitActive){visitActive=true;elapsed=0;}
  if(inside&&visitActive&&!finished&&!paused){elapsed+=step;if(elapsed>=25)finished=true;}
  const index=inside&&!paused&&!finished&&visitActive&&elapsed>=1?Math.floor((elapsed-1)/6):-1;
  for(let i=0;i<bubbles.length;i++)bubbles[i].visible=i===index&&elapsed<25;
 }};

}
