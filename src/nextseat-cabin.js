// Walk-through NextSeat cabin. A 3D exhibition, not an aircraft simulator.
import * as THREE from 'three';
import { createBoeing737 } from './boeing737.js';
export function createCabin({parent,obstacles,project,interactables}){
 const g=new THREE.Group();parent.add(g);const cx=25.15,front=-6.85,rear=-.15,half=2.10,floor=.18;
 const mat=(color,roughness=.55)=>new THREE.MeshStandardMaterial({color,roughness});
 const lit=color=>new THREE.MeshBasicMaterial({color,toneMapped:false});
 const white=mat(0xe4e9f1),trim=mat(0x9baac0),navy=mat(0x24446d),fabric=mat(0x385f91,.85),black=mat(0x182737),carpet=mat(0x344459,.95),blue=lit(0x8dd7ff),warm=lit(0xe5f1ff);
 function m(geo,material,x,y,z,par=g){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.userData.noBatch=true;par.add(o);return o;}
 function b(w,h,d,x,y,z,material,par=g){return m(new THREE.BoxGeometry(w,h,d),material,x,y,z,par);}
 function coll(x,z,w,d){const o={type:'box',x,z,w,d};obstacles.push(o);return o;}
 function action(meshes,label,activate){interactables.push({meshes,label:typeof label==='function'?label:()=>label,activate});}
 function label(text,sub,w,h,x,y,z,rot=0){const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const ctx=cv.getContext('2d');ctx.fillStyle='#0d3b8c';ctx.fillRect(0,0,1024,512);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.font='bold 110px system-ui';ctx.fillText(text,512,180,960);ctx.font='48px system-ui';ctx.fillText(sub,512,330,940);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;const o=m(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false,side:THREE.DoubleSide}),x,y,z);o.rotation.y=rot;return o;}
 const len=rear-front,mid=(front+rear)/2;
 b(2*half,.022,len,cx,floor+.012,mid,carpet);b(1.35,.008,len,cx,floor+.028,mid,navy);
 // Curved roof; full-width arch with inner surface visible from below.
 const pos=[],uv=[],idx=[],N=28;
 for(let j=0;j<=N;j++){const a=Math.PI*j/N,x=cx+half*Math.cos(a),y=2.05+1.05*Math.sin(a);pos.push(x,y,front,x,y,rear);uv.push(j/N,0,j/N,1);if(j<N){const k=2*j;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 const roofMat=new THREE.MeshBasicMaterial({color:0xe9edf4,side:THREE.DoubleSide});m(geo,roofMat,0,0,0);
 for(const side of [-1,1]){
  const x=cx+side*half;const end=side===-1?rear-1.55:rear;const wallLen=end-front,wallMid=(end+front)/2;coll(x,wallMid,.13,wallLen);
  b(.13,.88,wallLen,x,.62,wallMid,white);b(.13,.48,wallLen,x,1.81,wallMid,white);if(side===-1){b(.13,.25,1.55,x,2.15,rear-.775,white);b(.13,.08,1.55,x,.22,rear-.775,blue);}
  // Side wall window cut-outs, visible from both inside and outside.
  const windows=side===-1?[-6.1,-4.75,-3.4,-2.05]:[-6.1,-4.75,-3.4,-2.05,-.65];let cursor=front;
  for(const z of windows){const start=z-.38; if(start>cursor)b(.13,.52,start-cursor,x,1.32,(cursor+start)/2,white);cursor=z+.38;}
  if(cursor<end)b(.13,.52,end-cursor,x,1.32,(cursor+end)/2,white);
  const bin=m(new THREE.CylinderGeometry(.34,.34,len-.42,20),new THREE.MeshBasicMaterial({color:0xdce3ec}),cx+side*1.66,2.28,mid);bin.rotation.x=Math.PI/2;b(.045,.065,len-.5,cx+side*1.56,2.13,mid,blue);
  for(let z=front+.75;z<rear;z+=1.25)b(.66,.018,.025,cx+side*1.63,2.05,z,trim);
 }
 // Rounded exterior skin below and above the window belt, without obstructing the cabin.
 const skin=mat(0xf4f7fc,.28),stripe=mat(0x1765a6,.35);
 function skinBand(y0,y1,r0,r1,material){
   for(const side of [-1,1]){
     const p=[],indices=[],steps=12;
     for(let i=0;i<=steps;i++){const t=i/steps,y=y0+(y1-y0)*t,x=cx+side*(r0+(r1-r0)*Math.sin(t*Math.PI/2));p.push(x,y,front,x,y,rear);}
     for(let i=0;i<steps;i++){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
     const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(indices);geo.computeVertexNormals();const mm=material.clone();mm.side=THREE.DoubleSide;
     // Keep the side boarding opening clear by limiting the skin to the closed wall.
     const mesh=m(geo,mm,0,0,0);if(side===-1){mesh.scale.z=(len-1.55)/len;mesh.position.z=front*(1-mesh.scale.z);}
   }
 }
 skinBand(.18,.95,1.35,half+.10,skin);
 skinBand(.95,1.06,half+.10,half+.10,stripe);
 // External window surrounds: rounded, dark rubber seals and polished frames.
 for(const side of [-1,1])for(const z of (side===-1?[-6.1,-4.75,-3.4,-2.05]:[-6.1,-4.75,-3.4,-2.05,-.65])){
   const sh=new THREE.Shape();sh.absellipse(0,0,.29,.39,0,Math.PI*2,false,0);
   const hole=new THREE.Path();hole.absellipse(0,0,.22,.30,0,Math.PI*2,true,0);sh.holes.push(hole);
   const frame=m(new THREE.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:2,curveSegments:24}),trim,cx+side*(half+.08),1.32,z);
   frame.rotation.y=side*Math.PI/2;
 }
 // Replace the generic nose with the forward fuselage of the procedural 737.
 // The full aircraft cannot fit in this hall; retain the walk-through cabin behind it.
 const nose=createBoeing737(THREE,{noseOnly:true,gear:false,color:0xf4f7fc,accent:0x1765a6});
 const noseLengthScale=.42,noseHeightScale=.75,noseWidthScale=half/1.88;
 nose.scale.set(noseLengthScale,noseHeightScale,noseWidthScale);
 nose.rotation.y=Math.PI/2;
 nose.position.set(cx,1.56-4.1*noseHeightScale,front+12.9*noseLengthScale);
 g.add(nose);
 // Collision footprint narrows with the tapered forward fuselage.
 coll(cx,front-.65,3.8,1.3);
 coll(cx,front-1.65,2.7,.7);
 coll(cx,front-2.37,1.3,.74);
 // A blue airline-style cheatline and exterior branding.
 for(const side of [-1,1]){
   const x=cx+side*(half+.09);
   b(.035,.12,side===-1?len-1.55:len,x,1.91,side===-1?mid-.775:mid,stripe);
 }
 // A shared animated sky texture, with a window mask from the oval geometry.
 const cv=document.createElement('canvas');cv.width=512;cv.height=320;const ctx=cv.getContext('2d');const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
 function sky(t){const gr=ctx.createLinearGradient(0,0,0,320);gr.addColorStop(0,'#438bc8');gr.addColorStop(1,'#d7efff');ctx.fillStyle=gr;ctx.fillRect(0,0,512,320);for(let j=0;j<9;j++){const x=((j*151+t*13)%680)-85,y=165+(j%3)*37;ctx.fillStyle='rgba(255,255,255,.82)';ctx.beginPath();ctx.ellipse(x,y,85,19,0,0,Math.PI*2);ctx.ellipse(x+25,y-15,44,25,0,0,Math.PI*2);ctx.fill();}}
 sky(0);
 function oval(rx,ry){const sh=new THREE.Shape();sh.absellipse(0,0,rx,ry,0,Math.PI*2,false,0);return sh;}
 const windowMat=new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide});
 for(const side of [-1,1])for(const z of (side===-1?[-6.1,-4.75,-3.4,-2.05]:[-6.1,-4.75,-3.4,-2.05,-.65])){
  const x=cx+side*(half-.08);const wg=new THREE.Group();wg.position.set(x,1.32,z);wg.rotation.y=-side*Math.PI/2;g.add(wg);
  const sh=oval(.30,.40),hole=new THREE.Path();hole.absellipse(0,0,.225,.31,0,Math.PI*2,true,0);sh.holes.push(hole);
  m(new THREE.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelThickness:.018,bevelSize:.02,bevelSegments:2,curveSegments:18}),trim,0,0,0,wg);
  const sg=new THREE.ShapeGeometry(oval(.23,.315));const uv=sg.attributes.uv,ps=sg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/.46+.5,ps.getY(i)/.63+.5);uv.needsUpdate=true;
  m(sg,windowMat,0,0,-.012,wg);
 }
 // Close the exposed arch ends with matching curved bulkheads.
 const capShape=new THREE.Shape();capShape.moveTo(-half,0);for(let i=0;i<=40;i++){const a=Math.PI-i*Math.PI/40;capShape.lineTo(half*Math.cos(a),1.05*Math.sin(a));}capShape.closePath();
 for(const z of [front,rear])m(new THREE.ShapeGeometry(capShape),new THREE.MeshBasicMaterial({color:0xe9edf4,side:THREE.DoubleSide}),cx,2.05,z);
 // Front bulkhead and rear boarding doorway with two sliding leaves.
 b(2*half,2.05,.14,cx,1.21,front,white);coll(cx,front,2*half,.14);
 const doorW=1.60,wing=half-doorW/2;
 for(const side of [-1,1]){b(wing,2.05,.16,cx+side*(doorW/2+wing/2),1.205,rear,white);coll(cx+side*(doorW/2+wing/2),rear,wing,.16);}
 b(doorW,.35,.17,cx,2.40,rear,white);
 const sign=label('NEXTSEAT','E · Embarcar / sair',1.45,.32,cx,2.42,rear+.12);
 const leaves=[];let opened=true,slide=1;
 for(const side of [-1,1]){
  const leaf=b(doorW/2-.012,2.04,.10,cx+side*doorW/4,1.20,rear,trim);
  const handle=b(.055,.20,.07,leaf.position.x-side*.23,1.22,rear+.083,blue);
  const innerHandle=b(.055,.20,.07,handle.position.x,1.22,rear-.083,blue);
  const collider=coll(leaf.position.x,rear,doorW/2,.10);
  leaves.push({side,leaf,handle,innerHandle,collider});
 }
 const toggle=()=>{opened=!opened;};
 action([sign,...leaves.flatMap(l=>[l.leaf,l.handle,l.innerHandle])],()=>opened?'Fechar porta da cabine':'Abrir porta da cabine',toggle);
 // Permanent jamb switch is reachable even when the doors are fully open.
 const switchOut=b(.18,.24,.05,cx-.87,1.38,rear+.105,blue),switchIn=b(.18,.24,.05,cx-.87,1.38,rear-.105,blue);
 action([switchOut,switchIn],()=>opened?'Fechar porta da cabine':'Abrir porta da cabine',toggle);
 // Flight deck bulkhead: decorative closed cockpit door, not a project billboard.
 const doorZ=front+.115,deck=mat(0xc0c8d2,.65),seal=mat(0x687686);
 b(.94,1.94,.035,cx,1.16,doorZ,seal);
 b(.86,1.86,.045,cx,1.16,doorZ+.025,deck);
 b(.065,.19,.05,cx+.31,1.12,doorZ+.065,black);
 b(.14,.035,.05,cx+.26,1.12,doorZ+.09,trim);
 for(const y of [.48,1.88])b(.045,.15,.035,cx-.42,y,doorZ+.065,trim);
 const dc=document.createElement('canvas');dc.width=512;dc.height=192;
 const dctx=dc.getContext('2d');dctx.fillStyle='#414b58';dctx.fillRect(0,0,512,192);dctx.fillStyle='#f5f7fa';dctx.textAlign='center';dctx.font='bold 54px system-ui';dctx.fillText('FLIGHT DECK',256,78);dctx.font='30px system-ui';dctx.fillText('CREW ONLY',256,138);
 const dt=new THREE.CanvasTexture(dc);dt.colorSpace=THREE.SRGBColorSpace;
 m(new THREE.PlaneGeometry(.43,.16),new THREE.MeshBasicMaterial({map:dt,toneMapped:false}),cx,1.76,doorZ+.052);
 // Galley cabinets to either side, with recessed seams.
 for(const side of [-1,1]){
  const x=cx+side*1.43;
  b(.83,1.82,.20,x,1.10,front+.18,white);
  for(const y of [.66,1.48]){b(.74,.67,.025,x,y,front+.295,deck);b(.21,.045,.045,x,y+.23,front+.32,seal);}
  b(.83,.045,.24,x,1.08,front+.18,trim);
 }

 // 3 rows, two seats on each side, central aisle 1.36 m clear.
 const rows=[-5.55,-4.15,-2.75];const seats=[];
 for(let row=0;row<rows.length;row++)for(const side of [-1,1])for(let j=0;j<2;j++){
  const x=cx+side*(.98+j*.63),z=rows[row];const seat=new THREE.Group();seat.position.set(x,floor,z);g.add(seat);
  const seatParts=[];
  seatParts.push(b(.60,.17,.62,0,.46,0,fabric,seat));
  b(.52,.27,.40,0,.22,.02,trim,seat);
  const back=m(new THREE.CapsuleGeometry(.29,.30,6,12),navy,0,.85,.30,seat);back.scale.z=.29;back.rotation.x=-.10;seatParts.push(back);
  const head=m(new THREE.CapsuleGeometry(.13,.20,5,12),fabric,0,1.24,.32,seat);head.rotation.z=Math.PI/2;head.scale.z=.65;seatParts.push(head);
  for(const k of [-1,1]){b(.055,.31,.06,k*.32,.58,.04,trim,seat);b(.08,.065,.51,k*.32,.74,0,black,seat);}
  coll(x,z,.64,.78);
  // Every aisle seat can be used, with stand-up restoring the old position.
  if(j===0)action(seatParts,'Sentar no banco',()=>({seat:{x,y:1.37,z:z-.02,yaw:0,pitch:0},nextseatDemo:true}));
  const monitor=b(.37,.25,.035,0,.99,.43,black,seat);
  const screenMat=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false});
  const display=m(new THREE.PlaneGeometry(.325,.20),screenMat,0,.99,.451,seat);
  const map=new THREE.TextureLoader().load(['./images/nextseat.png','./images/nextseat_2.png','./images/nextseat_3.png'][row],t=>{t.colorSpace=THREE.SRGBColorSpace;},undefined,()=>{screenMat.map=null;screenMat.color.setHex(0x0d3b8c);screenMat.needsUpdate=true;});
  screenMat.map=map;action([monitor,display],'Ver aplicação NextSeat',()=>({...project,nextseatDemo:true}));
  seats.push(seat);
 }
 // A larger demo screen at the forward bulkhead, and a visible sign outside.

 const outer=label('NEXTSEAT','Entrada lateral →',1.65,.32,cx-half-.09,2.03,-2.0,-Math.PI/2);
 const entry=label('EMBARQUE','Entrada livre',.85,.23,cx-half-.08,2.28,rear-.775,-Math.PI/2);
 action([outer],'Explorar NextSeat',()=>project);
 for(const x of [cx-.48,cx+.48])b(.07,.025,len-.32,x,2.91,mid,warm);
 // Passenger information screens, integrated into the cabin rather than oversized posters.
 for(const side of [-1,1]){
   const x=cx+side*1.1;
   const panel=label('NEXTSEAT','E · Simular viagem',.76,.28,x,2.02,front+.34);
   action([panel],'Simular viagem NextSeat',()=>({...project,nextseatDemo:true}));
 }
 // Subtle window belt and roof joints, preserving the existing boarding openings.
 for(const side of [-1,1]){
   const x=cx+side*(half-.13);
   b(.035,.045,side===-1?len-1.6:len,x,1.00,side===-1?mid-.8:mid,trim);
 }

 // Real application screenshots, with aspect-ratio-preserving display textures.
 const shots=['nextseat_landingpage.png','nextseat_2.png','nextseat_3.png'];
 const shotLoader=new THREE.TextureLoader();
 for(let i=0;i<shots.length;i++){
   const x=21.95,z=-5.8+i*1.65;
   b(.34,.80,.62,x,.58,z,navy);coll(x,z,.34,.62);
   const phone=b(.12,1.65,.91,x,1.82,z,black);
   const cv=document.createElement('canvas');cv.width=900;cv.height=1680;
   const ctx=cv.getContext('2d'),texture=new THREE.CanvasTexture(cv);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;
   function draw(img){ctx.fillStyle='#111d2b';ctx.fillRect(0,0,900,1680);if(img){const k=Math.min(860/img.width,1530/img.height);ctx.drawImage(img,(900-img.width*k)/2,(1530-img.height*k)/2+30,img.width*k,img.height*k);}ctx.fillStyle='#e1ecff';ctx.font='bold 48px system-ui';ctx.textAlign='center';ctx.fillText('NEXTSEAT · '+(i+1),450,1640);texture.needsUpdate=true;}
   draw(null);shotLoader.load('./images/'+shots[i],t=>{draw(t.image);t.dispose();});
   const panel=m(new THREE.PlaneGeometry(.84,1.56),new THREE.MeshBasicMaterial({map:texture,toneMapped:false}),x-.065,1.82,z);panel.rotation.y=-Math.PI/2;
   action([phone,panel],'Ver aplicação NextSeat',()=>({...project,nextseatDemo:true}));
 }
 let skyTick=-1;
 return {update(dt,t,player){
  const next=slide+Math.sign((opened?1:0)-slide)*Math.min(Math.abs((opened?1:0)-slide),dt*2);
  if(!opened&&Math.abs(player?.z-rear)<.48&&Math.abs(player?.x-cx)<.95)opened=true;
  else slide=next;
  for(const l of leaves){const x=cx+l.side*(doorW/4+slide*(doorW/2+.03));l.leaf.position.x=x;l.handle.position.x=x-l.side*.23;l.innerHandle.position.x=l.handle.position.x;l.collider.x=x;}
  const tick=Math.floor(t*8);if(tick!==skyTick){skyTick=tick;sky(t);tex.needsUpdate=true;}
 }};
}
