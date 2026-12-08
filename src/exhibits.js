import * as THREE from 'three';
import { createCabin } from './nextseat-cabin.js';
export function buildExhibits({scene,obstacles,projects,interactables,aircraft}){
 const g=new THREE.Group();scene.add(g);const anim=[];
 const mat=(color,metalness=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness:.48});
 const glow=color=>new THREE.MeshBasicMaterial({color,toneMapped:false});
 const dark=mat(0x26303d),gold=mat(0xd5a64a,.55),blue=glow(0x59bdff),green=glow(0x5de4b1),violet=glow(0xc15dff);
 function mesh(geo,m,x,y,z,parent=g){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);parent.add(o);return o;}
 function box(w,h,d,x,y,z,m,parent=g){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,parent);}
 function ball(r,x,y,z,m,parent=g,s=[1,1,1]){const o=mesh(new THREE.SphereGeometry(r,16,12),m,x,y,z,parent);o.scale.set(...s);return o;}
 function cyl(r,h,x,y,z,m,parent=g){return mesh(new THREE.CylinderGeometry(r,r,h,32),m,x,y,z,parent);}
 function group(x,y,z){const o=new THREE.Group();o.position.set(x,y,z);g.add(o);return o;}
 function coll(x,z,w,d){obstacles.push({type:'box',x,z,w,d});}
 function screen(text,sub,x,y,z,w,h,color='#69c8ff',rot=0){
  const cv=document.createElement('canvas');cv.width=w>=2?2048:1024;cv.height=Math.round(cv.width*h/w);
  const ctx=cv.getContext('2d'),W=cv.width,H=cv.height;
  ctx.fillStyle='#111b28';ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=color;ctx.lineWidth=Math.max(2,H*.012);ctx.strokeRect(H*.025,H*.025,W-H*.05,H*.95);
  ctx.textAlign='center';ctx.textBaseline='middle';
  function line(value,y,size,weight,ink){ctx.fillStyle=ink;ctx.font=weight+' '+size+'px system-ui';const measured=ctx.measureText(value).width;if(measured>W*.9)ctx.font=weight+' '+Math.floor(size*W*.9/measured)+'px system-ui';ctx.fillText(value,W/2,H*y);}
  line(text,.39,H*.27,500,color);line(sub,.70,H*.15,400,'#e1ecf5');
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;
  const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false,side:THREE.FrontSide}),x,y,z);o.rotation.y=rot;return o;
 }
 // Reuse the same local vector logo for the club facade and DJ booth.
 const clubLogoTexture=new THREE.TextureLoader().load(new URL('../images/buddha-logo.svg',import.meta.url).href);
 clubLogoTexture.colorSpace=THREE.SRGBColorSpace;
 clubLogoTexture.anisotropy=8;
 const clubLogoMaterial=new THREE.MeshBasicMaterial({map:clubLogoTexture,toneMapped:false});
 function logoSign(x,y,z,w,h,rot=0){
   const backing=box(w,h,.06,x,y,z,mat(0x080808));
   backing.rotation.y=rot;
   const ratio=345/275,logoH=Math.min(h*.9,w*.9/ratio),logoW=logoH*ratio;
   const panel=mesh(new THREE.PlaneGeometry(logoW,logoH),clubLogoMaterial,x+.038*Math.sin(rot),y,z+.038*Math.cos(rot));
   panel.rotation.y=rot;
   return panel;
 }
 function ring(x,z,r,m){const o=mesh(new THREE.RingGeometry(r-.035,r,64),m,x,.192,z);o.rotation.x=-Math.PI/2;}
 function pedestal(x,z,m){cyl(.45,.55,x,.455,z,dark);cyl(.47,.035,x,.747,z,m);coll(x,z,.85,.85);}
 function attach(target,project,label,terminal=false){interactables.push({meshes:[target],label:()=>label,activate:()=>terminal?{...project,terminal:true}:project});}
 aircraft.removeFromParent();
 const cabinGroup=new THREE.Group();g.add(cabinGroup);cabinGroup.position.z=-28;
 const cabinObstacles=[],cabinActions=[];
 const cabin=createCabin({parent:cabinGroup,obstacles:cabinObstacles,project:projects[2],interactables:cabinActions});
 const worldCabinObstacles=cabinObstacles.map(o=>({...o,z:o.z-28}));obstacles.push(...worldCabinObstacles);
 for(const a of cabinActions)interactables.push({...a,activate:()=>{const r=a.activate();return r?.seat?{...r,seat:{...r.seat,z:r.seat.z-28}}:r;}});
 // NextSeat exterior gallery: three real screenshots, facing the visitor corridor.
 const nextSeatProject=projects[2],galleryTextureLoader=new THREE.TextureLoader();
 const galleryShots=[
  ['nextseat_landingpage.png','01 · Preparar a viagem'],
  ['nextseat_2.png','02 · Acompanhar o voo'],
  ['nextseat_3.png','03 · Viajar com confiança']
 ];
 for(const [i,[file,caption]] of galleryShots.entries()){
  const x=22.35,z=-33.1+i*1.72;
  const stand=box(.52,.72,.92,x,.54,z,dark);
  box(.61,.055,1.02,x,.2025,z,mat(0x46576b,.2));
  coll(x,z,.62,1.02);
  const frame=box(.14,1.66,.94,x,1.74,z,dark);
  const cv=document.createElement('canvas');cv.width=900;cv.height=1600;
  const ctx=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  function draw(img){
   ctx.fillStyle='#101e30';ctx.fillRect(0,0,900,1600);
   ctx.fillStyle='#c9e8ff';ctx.font='bold 54px system-ui';ctx.textAlign='center';ctx.fillText('NEXTSEAT',450,75);
   if(img){const k=Math.min(830/img.width,1325/img.height);const w=img.width*k,h=img.height*k;ctx.drawImage(img,(900-w)/2,105+(1325-h)/2,w,h);}
   ctx.fillStyle='#e6f4ff';ctx.font='35px system-ui';ctx.fillText(caption,450,1520,840);tex.needsUpdate=true;
  }
  draw(null);galleryTextureLoader.load('./images/'+file,t=>{draw(t.image);t.dispose();});
  const display=mesh(new THREE.PlaneGeometry(.86,1.56),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}),x-.075,1.74,z);
  display.rotation.y=-Math.PI/2;
  const project={...nextSeatProject,subtitle:caption,image:'./images/'+file};
  interactables.push({meshes:[display,frame],label:()=> 'Ver NextSeat · '+caption,activate:()=>project});
 }
 const helpStart=g.children.length,helpCollStart=obstacles.length;
 // Help! east/north quadrant. Six floating emoji cards around a real desk.
 const hx=24.35,hz=-13.25;ring(hx,hz,3.35,green);
 const moods=['Ansioso','Triste','Zangado','Cansado','Feliz','Motivado'];
 const faceYellow=mat(0xffcc37),angryYellow=mat(0xffad39),ink=mat(0x42291b),eyeWhite=mat(0xfff9e9),tear=mat(0x5dcaff),flameOrange=mat(0xff651b),flameYellow=glow(0xffcf43);
 function stroke(parent,pts,r=.025,m=ink){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),18,r,6,false),m,0,0,0,parent);}
 function flame(parent,size,m,z){const sh=new THREE.Shape();sh.moveTo(0,-.43*size);sh.bezierCurveTo(-.56*size,-.35*size,-.52*size,.08*size,-.23*size,.35*size);sh.bezierCurveTo(-.27*size,.05*size,-.03*size,.16*size,.04*size,.61*size);sh.bezierCurveTo(.47*size,.30*size,.57*size,.02*size,.35*size,-.25*size);sh.quadraticCurveTo(.23*size,-.44*size,0,-.43*size);const o=mesh(new THREE.ExtrudeGeometry(sh,{depth:.14*size,bevelEnabled:true,bevelThickness:.055*size,bevelSize:.045*size,bevelSegments:3,curveSegments:12}),m,0,0,z,parent);return o;}
 function emoji3d(j,x,z){
  const o=group(x,1.42,z);o.rotation.y=Math.atan2(hx-x,hz-z);
  if(j===5){flame(o,.90,flameOrange,-.075);flame(o,.54,flameYellow,.09).position.y=-.11;return o;}
  ball(.43,0,0,0,j===2?angryYellow:faceYellow,o,[1,1,.95]);
  for(const side of [-1,1]){
   const ex=side*.16;
   if(j===3||j===4){stroke(o,[[ex-.09,.09,.366],[ex,.065+(j===4?.07:-.025),.405],[ex+.09,.09,.366]],.027);}
   else{ball(.103,ex,.075,.366,eyeWhite,o,[.78,1.15,.39]);ball(.046,ex,.06,.403,ink,o,[.85,1.15,.48]);}
   if(j===0)stroke(o,[[ex-.10,.19+(side===1?.06:0),.33],[ex,.23,.365],[ex+.10,.19+(side===-1?.06:0),.33]],.023);
   if(j===1)stroke(o,[[ex-.09,.19+(side===1?.04:0),.34],[ex,.22,.366],[ex+.09,.19+(side===-1?.04:0),.34]],.024);
   if(j===2)stroke(o,[[ex-.10,.22-side*.07,.335],[ex,.19,.373],[ex+.10,.22+side*.07,.335]],.035);
  }
  if(j===0){ball(.11,0,-.15,.397,ink,o,[1,.65,.23]);}
  if(j===1){stroke(o,[[-.13,-.20,.357],[0,-.125,.414],[.13,-.20,.357]],.028);ball(.065,.24,-.12,.345,tear,o,[.58,1.35,.4]);}
  if(j===2){stroke(o,[[-.14,-.18,.36],[0,-.14,.42],[.14,-.18,.36]],.039);}
  if(j===3){ball(.10,0,-.16,.402,ink,o,[.80,1.1,.22]);const zz=stroke(o,[[.27,.36,.15],[.40,.36,.15],[.27,.48,.15],[.40,.48,.15]],.018,blue);}
  if(j===4){stroke(o,[[-.16,-.10,.371],[0,-.21,.39],[.16,-.10,.371]],.029);for(const side of [-1,1])ball(.07,side*.27,-.06,.31,mat(0xf39b50),o,[1,.45,.28]);}
  return o;
 }
 for(let j=0;j<6;j++){const a=j*Math.PI/3,x=hx+2.55*Math.sin(a),z=hz-2.55*Math.cos(a);pedestal(x,z,green);
  const o=emoji3d(j,x,z);const baseYaw=o.rotation.y;anim.push(t=>{o.position.y=1.42+.12*Math.sin(t*1.3+j);o.rotation.y=baseYaw+.15*Math.sin(t*.65+j);});
 }
 box(1.48,.10,.72,hx,.98,hz,dark);coll(hx,hz,1.48,.72);for(const dx of [-.64,.64])box(.09,.79,.60,hx+dx,.535,hz,dark);
 box(.11,.29,.12,hx,1.17,hz-.15,dark);const pc=box(.91,.57,.10,hx,1.53,hz-.15,dark);
 const terminal=screen('Help! >_','E · Executar',hx,1.53,hz-.092,.84,.50,'#71e7b5');box(.58,.035,.23,hx,1.05,hz+.20,dark);box(.10,.04,.16,hx+.43,1.06,hz+.20,dark);attach(terminal,projects[3],'Executar Help!',true);attach(pc,projects[3],'Executar Help!',true);
 const helpGroup=new THREE.Group();for(const o of g.children.slice(helpStart))helpGroup.add(o);g.add(helpGroup);helpGroup.position.set(-9,0,-10);for(const o of obstacles.slice(helpCollStart)){o.x-=9;o.z-=10;}
 const clubStart=g.children.length,clubCollStart=obstacles.length;
 // Buddha Club, west/south: dance floor flush with ground.
 const dx=15.45,dz=-3.3;const tiles=new THREE.InstancedMesh(new THREE.BoxGeometry(.83,.018,.83),glow(0xffffff),36);const m=new THREE.Matrix4();for(let j=0;j<36;j++){m.makeTranslation(dx+(j%6-2.5)*.88,.198,dz+(Math.floor(j/6)-2.5)*.88);tiles.setMatrixAt(j,m);tiles.setColorAt(j,new THREE.Color(0x723b9f));}g.add(tiles);
 const dj=box(2.4,1.02,.68,dx,.69,-7.0,dark);coll(dx,-7,2.4,.68);box(2.5,.07,.74,dx,1.24,-7,violet);for(const s of [-1,1]){cyl(.29,.06,dx+s*.65,1.30,-7,dark);cyl(.09,.065,dx+s*.65,1.32,-7,gold);}
 const djSign=logoSign(dx,1.83,-7.35,1.55,1.12);attach(djSign,projects[0],'Explorar Buddha Club');attach(dj,projects[0],'Explorar Buddha Club');
 // Stylised seated Buddha sculptures, low-poly lathe and ellipsoids.
 function buddha(x,z,s){const o=group(x,.20,z);o.scale.setScalar(s);cyl(.60,.17,0,.085,0,gold,o);ball(.54,0,.28,0,gold,o,[1.15,.42,.77]);ball(.39,0,.76,0,gold,o,[.78,1.16,.60]);ball(.24,0,1.32,0,gold,o,[.83,1.05,.86]);ball(.13,0,1.57,0,gold,o,[.85,1,.85]);for(const sign of [-1,1]){ball(.12,sign*.24,1.27,0,gold,o,[.52,1.25,.65]);const arm=ball(.15,sign*.30,.63,.08,gold,o,[.75,1.75,.8]);arm.rotation.z=sign*.47;ball(.13,sign*.15,.42,.29,gold,o,[1,.55,.8]);}return o;}
 buddha(dx,-8.25,1.42);buddha(12.65,-7.25,.72);buddha(18.25,-7.25,.72);coll(dx,-8.25,1.5,1.1);coll(12.65,-7.25,.9,.75);coll(18.25,-7.25,.9,.75);
 for(const x of [12.6,18.3]){box(.54,1.45,.52,x,.905,-6.6,dark);coll(x,-6.6,.54,.52);for(const y of [.65,1.15]){const o=cyl(.20,.045,x,y,-6.32,gold);o.rotation.x=Math.PI/2;}}
 // Enclosed club, dark interior shell and open 1.65 m entrance from the central gallery.
 const clubWall=mat(0x251923),clubTrim=mat(0x593326),brass=mat(0xb78a45,.65),rose=glow(0xff386d),warm=glow(0xffb95c);
 const xmin=11.97,xmax=19.0,zmin=-9.18,zmax=2.82,clubH=4.05;
 function wall(w,d,x,z){box(w,clubH,d,x,.18+clubH/2,z,clubWall);coll(x,z,w,d);}
 wall(xmax-xmin,.14,(xmin+xmax)/2,zmin);
 wall(xmax-xmin,.14,(xmin+xmax)/2,zmax);
 wall(.14,zmax-zmin,xmin,(zmax+zmin)/2);
 const doorA=-2.3,doorB=-.65;
 wall(.14,doorA-zmin,xmax,(zmin+doorA)/2);
 wall(.14,zmax-doorB,xmax,(zmax+doorB)/2);
 box(.15,clubH-2.45,doorB-doorA,xmax,.18+2.45+(clubH-2.45)/2,(doorA+doorB)/2,clubWall);
 // Layered timber and brass facade, with a recessed illuminated entrance.
 for(const z of [-8.7,-7.7,-6.7,-5.7,-4.7,-3.7,-.35,.65,1.65,2.45]){
   box(.09,3.55,.65,xmax+.09,2.0,z,clubTrim);
   for(const k of [-1,1])box(.105,3.55,.035,xmax+.14,2.0,z+k*.31,brass);
 }
 for(const y of [.35,3.92]){
   box(.12,.08,zmax-zmin,xmax+.12,y,(zmin+zmax)/2,brass);
   box(xmax-xmin,.08,.12,(xmin+xmax)/2,y,zmax+.09,brass);
 }
 for(let x=12.4;x<18.9;x+=.48)box(.10,3.5,.09,x,2.0,zmax+.10,clubTrim);
 // A sculptural heart behind the DJ, above the central Buddha.
 const heartShape=new THREE.Shape();
 heartShape.moveTo(0,-.72);heartShape.bezierCurveTo(-.22,-.48,-1.05,.05,-.96,.55);
 heartShape.bezierCurveTo(-.88,1.02,-.30,1.08,0,.59);
 heartShape.bezierCurveTo(.30,1.08,.88,1.02,.96,.55);
 heartShape.bezierCurveTo(1.05,.05,.22,-.48,0,-.72);
 const heart=group(dx,3.12,-8.92);
 mesh(new THREE.ExtrudeGeometry(heartShape,{depth:.13,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:3,curveSegments:20}),rose,0,0,0,heart);
 const outline=heartShape.getPoints(64).map(p=>new THREE.Vector3(p.x*1.12,p.y*1.12,.19));
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outline,true),80,.035,6,true),warm,0,0,0,heart);
 anim.push(t=>heart.scale.setScalar(.85+.035*Math.sin(t*2.4)));
 // Small gilded shrine niches on the rear and side walls.
 for(const x of [12.85,18.05]){
   box(1.12,.18,.78,x,.29,-8.65,clubTrim);
   box(1.15,.045,.80,x,.40,-8.65,brass);
   const statue=buddha(x,-8.65,.60);statue.position.y=.43;
   coll(x,-8.65,1.12,.78);
   box(1.25,2.15,.06,x,1.52,-9.04,clubTrim);
   for(const k of [-1,1])box(.035,2.15,.08,x+k*.60,1.52,-8.98,warm);
 }
 for(const z of [-5.1,-3.0]){
   box(.70,.40,.85,12.42,.40,z,clubTrim);
   box(.73,.04,.88,12.42,.62,z,brass);
   const statue=buddha(12.42,z,.52);statue.position.y=.65;statue.rotation.y=Math.PI/2;
   coll(12.42,z,.73,.88);
 }
 const roof=box(xmax-xmin, .15,zmax-zmin,(xmin+xmax)/2,4.30,(zmin+zmax)/2,clubWall);
 roof.userData.noBatch=true;
 for(const z of [doorA,doorB]){box(.22,2.65,.14,xmax+.12,1.505,z,brass);box(.08,2.4,.045,xmax+.25,1.4,z,rose);}box(.24,.12,doorB-doorA+.25,xmax+.12,2.78,(doorA+doorB)/2,brass);
 const clubSign=screen('BUDDHA CLUB','Entrada',xmax+.085,2.95,(doorA+doorB)/2,1.68,.56,'#e2a2ff',Math.PI/2);attach(clubSign,projects[0],'Explorar Buddha Club');
 for(const z of [-8.7,2.45])box(6.6,.065,.09,15.48,3.8,z,violet);
 // Projector cone has its apex at the lens, base on the dance floor.
 const beams=[],aim=new THREE.Vector3(),origin=new THREE.Vector3(),down=new THREE.Vector3(0,-1,0);
 const coneGeo=new THREE.ConeGeometry(1,1,24,1,true);coneGeo.translate(0,-.5,0);
 const spotGeo=new THREE.CircleGeometry(1,32);
 for(const [x,z] of [[12.8,-6.2],[15.45,-6.5],[18.1,-6.2],[12.8,-.6],[15.45,-.5],[18.1,-.6]]){
   const pivot=group(x,3.86,z);box(.30,.20,.30,0,.08,0,dark,pivot);
   const head=group(x,3.66,z);ball(.18,0,0,0,dark,head);const lens=cyl(.115,.055,0,-.17,0,violet,head);
   const beam=mesh(coneGeo,new THREE.MeshBasicMaterial({color:0xc951ff,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),0,-.18,0,head);beam.userData.decoration=true;
   const spot=mesh(spotGeo,new THREE.MeshBasicMaterial({color:0xc951ff,transparent:true,opacity:.38,depthWrite:false,blending:THREE.AdditiveBlending}),x,.224,z);spot.rotation.x=-Math.PI/2;spot.userData.decoration=true;
   beams.push({head,beam,spot,x,z});
 }
 for(const x of [13,17.9]){const lantern=group(x,3.5,-7);ball(.24,0,0,0,glow(0xe36248),lantern,[1,1.25,1]);cyl(.13,.06,0,.31,0,gold,lantern);cyl(.13,.06,0,-.31,0,gold,lantern);}
 let lastFrame=-1;anim.push(t=>{for(let j=0;j<beams.length;j++){const {head,beam,spot,x,z}=beams[j];const tx=dx+1.85*Math.sin(t*.68+j*1.37),tz=dz+1.85*Math.cos(t*.53+j*1.83);origin.set(x,3.66,z);aim.set(tx,.224,tz).sub(origin);const length=aim.length();head.quaternion.setFromUnitVectors(down,aim.normalize());const width=.52+.22*Math.sin(t+j);beam.scale.set(width,length-.18,width);const hue=(.91+.08*Math.sin(t*.5+j))%1;beam.material.color.setHSL(hue,.9,.57);spot.position.set(tx,.224,tz);spot.scale.set(width,width,1);spot.material.color.copy(beam.material.color);}const tick=Math.floor(t*5);if(tick!==lastFrame){lastFrame=tick;for(let j=0;j<36;j++)tiles.setColorAt(j,new THREE.Color().setHSL((.91+.08*Math.sin(j*.5+t*1.5))%1,.8,.42+.14*Math.sin(j+t*2)));tiles.instanceColor.needsUpdate=true;}});
 // Animated club frontage: luminous marquee, guardian statues and ornamental panels.
 const marquee=logoSign(xmax+.29,3.48,-4.65,2.0,1.26,Math.PI/2);
 attach(marquee,projects[0],'Explorar Buddha Club');
 for(const z of [-3.05,.05]){
   const guardian=buddha(xmax+.48,z,.80);guardian.rotation.y=Math.PI/2;
   box(.78,.20,.82,xmax+.48,.28,z,brass);guardian.position.y=.39;
   coll(xmax+.48,z,.78,.82);
 }
 const facadeLights=[];
 for(const z of [-8.2,-6.2,-4.2]){
   const panel=group(xmax+.21,2.1,z);panel.rotation.y=Math.PI/2;
   for(let j=0;j<3;j++){
     const ringMesh=mesh(new THREE.TorusGeometry(.23+j*.12,.022,6,32),j===1?rose:brass,0,0,.03,panel);
     ringMesh.scale.y=1.5;
   }
   for(const side of [-1,1])box(.035,2.5,.04,side*.44,0,0,warm,panel);
   const light=new THREE.MeshBasicMaterial({color:0xff397a,toneMapped:false});
   box(.06,.065,1.35,xmax+.25,.32,z,light);facadeLights.push(light);
 }
 const disco=group(dx,3.45,dz);
 const mirror=mat(0xc9d5e0,.85);ball(.34,0,0,0,mirror,disco);
 for(let lat=1;lat<9;lat++)for(let lon=0;lon<16;lon++){
   const a=lat*Math.PI/9,b=lon*Math.PI/8;
   const tile=box(.105,.105,.025,.345*Math.sin(a)*Math.cos(b),.345*Math.cos(a),.345*Math.sin(a)*Math.sin(b),(lat+lon)%5===0?warm:mirror,disco);
   tile.lookAt(new THREE.Vector3(tile.position.x*2+dx,tile.position.y*2+3.45,tile.position.z*2+dz));
 }
 cyl(.025,.55,dx,3.95,dz,brass);
 anim.push(t=>{disco.rotation.y=t*.65;for(let i=0;i<facadeLights.length;i++)facadeLights[i].color.setHSL(.92+.06*Math.sin(t*1.6+i),.95,.48+.13*Math.sin(t*2+i));});
 // Lounge extension, separated from the dance floor by a low illuminated divider.
 const velvet=mat(0x702039);
 for(const x of [13.35,17.55]){
   box(1.75,.28,.78,x,.52,1.85,velvet);
   box(1.75,.62,.18,x,.88,2.18,velvet);
   for(const side of [-1,1])box(.18,.42,.78,x+side*.79,.72,1.85,clubTrim);
   coll(x,1.85,1.75,.85);
   cyl(.38,.08,x,.68,.85,brass);cyl(.075,.46,x,.41,.85,clubTrim);coll(x,.85,.76,.76);
 }
 box(2.1,.045,.08,15.45,.21,2.35,warm);
 const loungeSign=screen('LOUNGE','Buddha Club',15.45,2.25,2.70,2.2,.65,'#ffd27a',Math.PI);
 // Gallery of the original website, inside the lounge and on the quiet side wall.
 const galleryLoader=new THREE.TextureLoader();
 for(const [i,z] of [-.9,.55,2.0].entries()){
   const frame=group(xmin+.16,1.95,z);frame.rotation.y=Math.PI/2;
   box(1.38,1.04,.055,0,0,0,brass,frame);
   const cv=document.createElement('canvas');cv.width=1536;cv.height=1024;
   const ctx=cv.getContext('2d');const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
   function draw(img){ctx.fillStyle='#141820';ctx.fillRect(0,0,1536,1024);if(img){const k=Math.min(1480/img.width,950/img.height);ctx.drawImage(img,(1536-img.width*k)/2,(1024-img.height*k)/2,img.width*k,img.height*k);}else{ctx.fillStyle='#e7c27b';ctx.font='52px system-ui';ctx.textAlign='center';ctx.fillText('Buddha Club · '+(i+1),768,512);}tex.needsUpdate=true;}
   const file='buddhaclub_'+(i+1)+'.png';
   const url=new URL('../images/'+file,import.meta.url).href;
   draw(null);galleryLoader.load(url,t=>{try{draw(t.image);}catch(error){console.warn('Buddha gallery decode:',file,error);}finally{t.dispose();}},undefined,error=>{
     console.warn('Buddha gallery load:',url,error);
     ctx.fillStyle='#141820';ctx.fillRect(0,0,1536,1024);ctx.fillStyle='#e7c27b';ctx.font='48px system-ui';ctx.textAlign='center';ctx.fillText('Imagem indisponível · '+(i+1),768,512);tex.needsUpdate=true;
   });
   const panel=mesh(new THREE.PlaneGeometry(1.31,.96),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide}),0,0,.045,frame);
   attach(panel,{...projects[0],image:url},'Explorar website Buddha Club');
 }
 const clubGroup=new THREE.Group();for(const o of g.children.slice(clubStart))clubGroup.add(o);g.add(clubGroup);clubGroup.position.z=-5;for(const o of obstacles.slice(clubCollStart))o.z-=5;
 // Keep animated groups intact when the campus merges static geometry.
 g.traverse(o=>{if(o.isMesh)o.userData.noBatch=true;});
 let elapsed=0;return {update(dt,inside,player){if(!inside)return;elapsed+=dt;cabin.update(dt,elapsed,{x:player.x,z:player.z+28});for(let i=0;i<cabinObstacles.length;i++)Object.assign(worldCabinObstacles[i],cabinObstacles[i],{z:cabinObstacles[i].z-28});for(const fn of anim)fn(elapsed);}};
}
