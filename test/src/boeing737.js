// Procedural Boeing 737-800 NG, metres, Y up, nose +X.
export function createBoeing737(THREE,{scale=1,gear=true,color=0xf5f7fa,accent=0x173b65,noseOnly=false}={}){
 const g=new THREE.Group();g.name='Boeing 737-800 NG';
 const mat=(color,metalness=0,roughness=.45)=>new THREE.MeshStandardMaterial({color,metalness,roughness,side:THREE.DoubleSide});
 const paint=mat(color),blue=mat(accent),metal=mat(0x9ca6af,.75,.3),glass=mat(0x182b3c,.3,.2),rubber=mat(0x202126),dark=mat(0x343b43);
 function mesh(geo,m,parent=g){const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;o.userData.noBatch=true;parent.add(o);return o;}
 function group(name){const o=new THREE.Group();o.name=name;g.add(o);return o;}
 const profile=[[-19.75,4.9,.015,.015],[-18.8,4.85,.32,.38],[-17.5,4.65,.65,.76],[-15.5,4.4,1.15,1.25],[-13,4.18,1.78,1.72],[-11,4.1,1.99,1.88],[12.9,4.1,1.99,1.88],[15,4.12,1.85,1.76],[16.4,4,1.55,1.51],[17.6,3.83,1.16,1.14],[18.6,3.65,.72,.74],[19.4,3.55,.29,.31],[19.75,3.55,.015,.015]];
 function surface(rings,n,material,parent){let p=[],idx=[];for(const ring of rings)for(let i=0;i<n;i++)p.push(...ring(i/n*2*Math.PI));for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;idx.push(a,b,d,b,c,d);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(geo,material,parent);}
 function interpolate(rows,x){let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;let a=rows[i],b=rows[i+1],t=(x-a[0])/(b[0]-a[0]);return a.map((v,k)=>v+(b[k]-v)*t);}
 const body=group('Fuselage'),rings=[];for(let i=noseOnly?6:0;i<profile.length-1;i++){let a=profile[i],b=profile[i+1],steps=Math.max(2,Math.ceil((b[0]-a[0])/.28));for(let j=0;j<steps;j++){let t=j/steps;rings.push(a.map((v,k)=>v+(b[k]-v)*t));}}rings.push(profile.at(-1));
 surface(rings.map(([x,y,ry,rz])=>a=>[x,y+ry*Math.cos(a),rz*Math.sin(a)]),64,paint,body);
 function skin(x,y,s,offset=.025){let [,cy,ry,rz]=interpolate(profile,x);return new THREE.Vector3(x,y,s*(rz*Math.sqrt(Math.max(.001,1-((y-cy)/ry)**2))+offset));}
 function patch(points,s,m,parent=body,offset=.025){const v=points.map(([x,y])=>skin(x,y,s,offset));const geo=new THREE.BufferGeometry().setFromPoints(v);let ids=[];for(let i=1;i<v.length-1;i++)ids.push(0,i,i+1);geo.setIndex(ids);geo.computeVertexNormals();return mesh(geo,m,parent);}
 function roundRect(x,y,w,h,r){let pts=[];for(let q=0;q<4;q++){let cx=x+(q===0||q===3?1:-1)*(w/2-r),cy=y+(q<2?1:-1)*(h/2-r);for(let i=0;i<=5;i++){let a=(q*90+i*18)*Math.PI/180;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}}return pts;}
 for(const s of [-1,1]){
 if(!noseOnly){const windows=group('Cabin windows '+s);
 for(let x=-12.6;x<=13.1;x+=.79){if([-.9,.2,13,-13].some(d=>Math.abs(x-d)<.35))continue;patch(roundRect(x,4.82,.29,.42,.12),s,metal,windows,.028);patch(roundRect(x,4.82,.23,.35,.10),s,glass,windows,.034);}
 for(const [x,w,h] of [[14.15,.84,1.8],[-13.65,.84,1.8],[-.9,.52,1.02],[.2,.52,1.02]]){let pts=roundRect(x,4.23,w,h,.12);body.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(([x,y])=>skin(x,y,s,.045))),new THREE.LineBasicMaterial({color:0x606b75})));patch(roundRect(x,4.86,.19,.28,.07),s,glass);}}
 patch([[15.45,5.25],[16.24,5.22],[16.55,4.91],[15.65,4.85]],s,glass,body,.045);
 patch([[16.34,5.19],[17.02,5],[17.38,4.65],[16.63,4.86]],s,glass,body,.045);
 patch([[17.12,4.97],[17.67,4.71],[18,4.39],[17.47,4.61]],s,glass,body,.045);}
 if(noseOnly){g.scale.setScalar(scale);return g;}
 function foil(rows,s,parent,vertical=false,m=paint){return surface(rows.map(([z,le,te,y,t])=>a=>{let u=(1-Math.cos(a))/2,thickness=t*Math.sin(a)*(1-.55*u),x=le+(te-le)*u;return vertical?[x,z,y+thickness]:[x,y+thickness,s*z];}),40,m,parent);}
 for(const s of [-1,1]){let wing=group('Wing '+s);foil([[1.1,5,-5.3,3.12,.72],[3.3,3.8,-5.5,3.22,.55],[6.8,1.65,-5.9,3.45,.40],[12,-1.3,-7,3.8,.24],[17.15,-4.3,-7.8,4.2,.09],[17.55,-4.55,-7.65,4.25,.04]],s,wing);
 foil([[17.4,-4.55,-7.65,4.23,.09],[17.72,-4.8,-7.55,4.65,.08],[17.9,-5.5,-7.35,5.5,.06],[17.9,-6.05,-7.15,6.6,.02]],s,wing,false,blue);
 for(const [x,z] of [[-5.3,4.5],[-5.7,7.6],[-6.3,11.1]]){let o=mesh(new THREE.SphereGeometry(1,16,10),paint,wing);o.scale.set(1.65,.21,.23);o.position.set(x,3.1+(z-4)*.045,s*z);}
 foil([[.6,-12.1,-19,4.65,.37],[3.1,-13.7,-19.2,4.9,.22],[7.15,-16.3,-19.15,5.35,.055]],s,group('Horizontal stabilizer '+s));
 let engine=group('CFM56-7B engine '+s),ez=s*5.15,ey=2.35;const nac=[[-1.9,.63],[-1.45,.88],[-.8,1.06],[.55,1.24],[1.45,1.27],[1.7,1.18],[1.73,1.02],[1.4,.94],[.6,.92]];
 surface(nac.map(([x,r])=>a=>[x+3.4,ey+Math.max(-r*.77,r*Math.cos(a)),ez+r*Math.sin(a)]),64,paint,engine);
 surface([[1.73,1.02],[1.75,1.18],[1.6,1.25]].map(([x,r])=>a=>[x+3.4,ey+Math.max(-r*.77,r*Math.cos(a)),ez+r*Math.sin(a)]),64,metal,engine);
 function cyl(r1,r2,len,x,y,z,m,p){let o=mesh(new THREE.CylinderGeometry(r1,r2,len,48),m,p);o.rotation.z=-Math.PI/2;o.position.set(x,y,z);return o;}
 cyl(.91,.91,.08,4,ey,ez,dark,engine);cyl(.18,.35,.52,4.3,ey,ez,metal,engine);
 for(let j=0;j<24;j++){let a=j*Math.PI/12;let blade=mesh(new THREE.BoxGeometry(.09,.65,.075),metal,engine);blade.position.set(4.08,ey+.54*Math.cos(a),ez+.54*Math.sin(a));blade.rotation.x=a+.18;blade.rotation.y=.35;}
 cyl(.48,.65,.85,1.35,ey+.08,ez,metal,engine);let pylon=mesh(new THREE.BoxGeometry(2.5,.85,.48),paint,engine);pylon.position.set(2.7,3.32,ez);pylon.rotation.z=-.12;}
 foil([[5.1,-10.7,-18.95,0,.40],[6.1,-12.3,-19.1,0,.36],[8.5,-14.5,-19.25,0,.24],[11.3,-16.3,-19.35,0,.12],[12.5,-17.05,-19.35,0,.045]],1,group('Vertical stabilizer'),true,blue);
 if(gear){let landing=group('Landing gear');function strut(a,b,r){let v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v);let o=mesh(new THREE.CylinderGeometry(r,r,d.length(),12),metal,landing);o.position.copy(v.add(w).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());}
 function wheels(x,z,r,top){strut([x,top,z],[x,r,z],.13);strut([x-.8,top,z],[x,r+.3,z],.065);for(let s of [-1,1]){let wz=z+s*(r*.49+.08);let o=mesh(new THREE.CylinderGeometry(r,r,r*.48,32),rubber,landing);o.rotation.x=Math.PI/2;o.position.set(x,r,wz);let h=mesh(new THREE.CylinderGeometry(r*.48,r*.48,r*.5+.02,24),metal,landing);h.rotation.x=Math.PI/2;h.position.copy(o.position);}}
 wheels(14.1,0,.43,2.7);wheels(-1.5,3.5,.61,3.3);wheels(-1.5,-3.5,.61,3.3);}
 g.scale.setScalar(scale);return g;
}