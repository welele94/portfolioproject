// Walk-through NextSeat cabin. A 3D exhibition, not an aircraft simulator.
import * as THREE from 'three';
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
 // Single continuous 737-inspired exhibition shell, shared by nose and cabin.
 // Coordinates are adapted to the existing walk-through floor and available hall depth.
 const noseTip=front-2.85,thetaMin=Math.asin((.17-1.5)/3.2),thetaMax=Math.PI/2;
 const skin=new THREE.MeshStandardMaterial({color:0xf4f7fc,roughness:.36,metalness:.06,side:THREE.DoubleSide});
 const glass=new THREE.MeshStandardMaterial({color:0x14283c,roughness:.19,metalness:.18,side:THREE.DoubleSide});
 const gasket=new THREE.MeshStandardMaterial({color:0x46525e,roughness:.65,side:THREE.DoubleSide});
 const stripe=new THREE.MeshStandardMaterial({color:0x1765a6,roughness:.38,side:THREE.DoubleSide});
 function surfacePoint(z,theta,side,offset=0){
   const t=THREE.MathUtils.clamp((z-noseTip)/(front-noseTip),0,1);
   const taper=Math.max(.006,Math.pow(Math.sin(t*Math.PI/2),.83));
   const center=1.5-.46*Math.pow(1-t,1.8);
   const vertical=Math.sin(theta)*(theta<0?3.2:1.82);
   // Lower the radome towards the nose while matching the cabin tangent at the join.
   const width=2.28*Math.pow(Math.max(0,Math.cos(theta)),.72);
   return new THREE.Vector3(cx+side*(width*taper+offset*Math.cos(theta)),center+vertical*taper+offset*Math.sin(theta),z);
 }
 function shellMesh(material,p,ids){
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(ids);geo.computeVertexNormals();
   const o=m(geo,material,0,0,0);o.castShadow=true;o.receiveShadow=true;return o;
 }
 const zs=[noseTip,front,rear-1.55,rear];
 for(let i=1;i<200;i++)zs.push(noseTip+(rear-noseTip)*i/200);
 zs.sort((a,b)=>a-b);
 const angles=[thetaMin,thetaMax,Math.asin((2.26-1.5)/1.82)];
 for(let i=1;i<96;i++)angles.push(thetaMin+(thetaMax-thetaMin)*i/96);
 angles.sort((a,b)=>a-b);
 for(const side of [-1,1]){
   const p=[],ids=[],n=angles.length;
   for(const z of zs)for(const theta of angles)p.push(...surfacePoint(z,theta,side).toArray());
   for(let j=0;j<zs.length-1;j++)for(let i=0;i<n-1;i++){
     // Keep the existing side boarding aperture entirely clear.
     if(side===-1&&(zs[j]+zs[j+1])/2>rear-1.55&&(angles[i]+angles[i+1])/2<Math.asin((2.26-1.5)/1.82))continue;
     const a=j*n+i,b=a+1,c=a+n,d=c+1;
     if(side===1)ids.push(a,b,c,b,d,c);else ids.push(a,c,b,b,c,d);
   }
   const shell=shellMesh(skin,p,ids);
   // The two halves share a smooth roof normal instead of a visible seam.
   const normals=shell.geometry.attributes.normal;
   for(let j=0;j<zs.length;j++){let i=j*n+n-1;normals.setXYZ(i,0,1,0);}
   normals.needsUpdate=true;
 }
 // Close the tiny radome tip; the lower edge is hidden by the exhibition floor.
 const tip=m(new THREE.SphereGeometry(.014,16,12),skin,cx,1.04,noseTip);
 tip.scale.set(1,1.5,.75);
 // Tessellate curved decals on the actual skin: no flat polygons cutting into the nose.
 function decal(poly,side,material,offset=.018){
   const p=[],ids=[],N=12;
   const center=poly.reduce((a,v)=>[a[0]+v[0]/poly.length,a[1]+v[1]/poly.length],[0,0]);
   for(let k=0;k<poly.length;k++){
     const a=center,b=poly[k],c=poly[(k+1)%poly.length],rows=[];
     for(let i=0;i<=N;i++){const row=[];for(let j=0;j<=N-i;j++){
       const u=i/N,v=j/N,z=a[0]+u*(b[0]-a[0])+v*(c[0]-a[0]),theta=a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
       row.push(p.length/3);p.push(...surfacePoint(z,theta,side,offset).toArray());
     }rows.push(row);}
     for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){
       ids.push(rows[i][j],rows[i+1][j],rows[i][j+1]);
       if(j<N-i-1)ids.push(rows[i+1][j],rows[i+1][j+1],rows[i][j+1]);
     }
   }
   return shellMesh(material,p,ids);
 }
 function rounded(z,theta,w,h,r){
   const pts=[];for(let q=0;q<4;q++){
     const zz=z+(q===0||q===3?1:-1)*(w/2-r),yy=theta+(q<2?1:-1)*(h/2-r*.55);
     for(let i=0;i<=6;i++){const a=(q*90+i*15)*Math.PI/180;pts.push([zz+r*Math.cos(a),yy+r*.55*Math.sin(a)]);}
   }return pts;
 }
 for(const side of [-1,1]){
   const end=side===-1?rear-1.55:rear,wallLen=end-front,wallMid=(end+front)/2;
   coll(cx+side*half,wallMid,.13,wallLen);
   // Flush glazing, with a thin seal and a smaller rounded rectangular aperture.
   const windows=side===-1?[-6.1,-4.75,-3.4,-2.05]:[-6.1,-4.75,-3.4,-2.05,-.65];
   const theta=Math.asin((1.32-1.5)/3.2);
   for(const z of windows){
     decal(rounded(z,theta,.53,.19,.12),side,gasket,.018);
     decal(rounded(z,theta,.47,.16,.105),side,glass,.026);
   }
   // The three angular cockpit panes follow the tapered surface.
   const panes=[
     [[front-2.05,.47],[front-1.73,.63],[front-1.52,.40],[front-1.91,.28]],
     [[front-1.65,.66],[front-1.06,.69],[front-.92,.42],[front-1.44,.40]],
     [[front-.97,.69],[front-.42,.64],[front-.39,.39],[front-.84,.42]]
   ];
   for(const pane of panes){
     decal(pane,side,gasket,.021);
     const z=pane.reduce((v,p)=>v+p[0]/pane.length,0),t=pane.reduce((v,p)=>v+p[1]/pane.length,0);
     decal(pane.map(p=>[z+(p[0]-z)*.93,t+(p[1]-t)*.90]),side,glass,.032);
   }
   decal([[front,-.19],[end,-.19],[end,-.155],[front,-.155]],side,stripe,.016);
   // Interior overhead bins remain independent of the exterior skin.
   const bin=m(new THREE.CylinderGeometry(.34,.34,len-.42,20),new THREE.MeshBasicMaterial({color:0xdce3ec}),cx+side*1.66,2.28,mid);
   bin.rotation.x=Math.PI/2;b(.045,.065,len-.5,cx+side*1.56,2.13,mid,blue);
   for(let z=front+.75;z<rear;z+=1.25)b(.66,.018,.025,cx+side*1.63,2.05,z,trim);
 }
 coll(cx,front-.65,3.8,1.3);
 coll(cx,front-1.65,2.7,.7);
 coll(cx,front-2.37,1.3,.74);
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

 const outer=label('NEXTSEAT','Entrada lateral →',1.65,.32,cx-half-.24,2.03,-2.0,-Math.PI/2);
 const entry=label('EMBARQUE','Entrada livre',.85,.23,cx-half-.24,2.28,rear-.775,-Math.PI/2);
 action([outer],'Explorar NextSeat',()=>project);
 for(const x of [cx-.48,cx+.48])b(.07,.025,len-.32,x,2.91,mid,warm);
 // Passenger information screens, integrated into the cabin rather than oversized posters.
 for(const side of [-1,1]){
   const x=cx+side*1.1;
   const panel=label('NEXTSEAT','E · Simular viagem',.76,.28,x,2.02,front+.34);
   action([panel],'Simular viagem NextSeat',()=>({...project,nextseatDemo:true}));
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
