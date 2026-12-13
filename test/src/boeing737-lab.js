// Procedural Boeing 737-800 NG, metres, Y up, nose +X.
export function createBoeing737(THREE,{scale=1,gear=true,color=0xf5f7fa,accent=0x173b65,noseOnly=false}={}){
 const g=new THREE.Group();g.name='Boeing 737-800 NG';
 const mat=(color,metalness=0,roughness=.45)=>new THREE.MeshStandardMaterial({color,metalness,roughness,side:THREE.DoubleSide});
 const paint=mat(color),blue=mat(accent),metal=mat(0x9ca6af,.75,.3),glass=mat(0x182b3c,.3,.2),rubber=mat(0x202126),dark=mat(0x343b43);
 function mesh(geo,m,parent=g){const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;o.userData.noBatch=true;parent.add(o);return o;}
 function group(name){const o=new THREE.Group();o.name=name;g.add(o);return o;}
 const profile=[[-19.75,4.95,.012,.012],[-19.25,4.91,.22,.24],[-18.2,4.75,.48,.52],[-16.5,4.49,.89,.98],[-14.5,4.25,1.43,1.43],[-12.5,4.13,1.91,1.81],[-11,4.1,2.01,1.88],[13.2,4.1,2.01,1.88],[14.5,4.08,1.98,1.85],[15.4,4.01,1.88,1.76],[16.25,3.88,1.73,1.61],[17.0,3.72,1.49,1.39],[17.7,3.55,1.22,1.17],[18.35,3.43,.93,.91],[18.95,3.39,.65,.66],[19.4,3.4,.34,.36],[19.67,3.43,.13,.15],[19.75,3.44,.008,.008]];
 function surface(rings,n,material,parent){let p=[],idx=[];for(const ring of rings)for(let i=0;i<n;i++)p.push(...ring(i/n*2*Math.PI));for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=j*n+i,b=j*n+(i+1)%n,c=b+n,d=a+n;idx.push(a,d,b,b,d,c);}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(geo,material,parent);}
 function interpolate(rows,x){let i=0;while(i<rows.length-2&&x>rows[i+1][0])i++;let a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],q=rows[Math.min(rows.length-1,i+2)],h=b[0]-a[0],t=THREE.MathUtils.clamp((x-a[0])/h,0,1);return a.map((v,k)=>{if(!k)return x;let d=(b[k]-v)/h,m0=(b[k]-p[k])/(b[0]-p[0]),m1=(q[k]-v)/(q[0]-a[0]);if(Math.abs(d)<1e-8)m0=m1=0;else{m0=Math.sign(m0)===Math.sign(d)?Math.sign(d)*Math.min(Math.abs(m0),3*Math.abs(d)):0;m1=Math.sign(m1)===Math.sign(d)?Math.sign(d)*Math.min(Math.abs(m1),3*Math.abs(d)):0;}return (2*t*t*t-3*t*t+1)*v+(t*t*t-2*t*t+t)*h*m0+(-2*t*t*t+3*t*t)*b[k]+(t*t*t-t*t)*h*m1;});}
 const body=group('Fuselage'),rings=[];const start=noseOnly?13.2:-19.75;for(let i=0;i<=Math.ceil((19.75-start)/.10);i++){let x=start+(19.75-start)*i/Math.ceil((19.75-start)/.10);rings.push(interpolate(profile,x));}
 surface(rings.map(([x,y,ry,rz])=>a=>[x,y+ry*Math.cos(a),rz*Math.sin(a)]),96,paint,body);
 function skin(x,y,s,offset=.025){let [,cy,ry,rz]=interpolate(profile,x);return new THREE.Vector3(x,y,s*(rz*Math.sqrt(Math.max(.001,1-((y-cy)/ry)**2))+offset));}
 function patch(points,s,m,parent=body,offset=.025){const p=[],ids=[],N=10;const center=points.reduce((a,v)=>[a[0]+v[0]/points.length,a[1]+v[1]/points.length],[0,0]);for(let k=0;k<points.length;k++){let a=center,b=points[k],c=points[(k+1)%points.length],rows=[];for(let i=0;i<=N;i++){let row=[];for(let j=0;j<=N-i;j++){let u=i/N,v=j/N;row.push(p.length/3);p.push(...skin(a[0]+u*(b[0]-a[0])+v*(c[0]-a[0]),a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]),s,offset).toArray());}rows.push(row);}for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){ids.push(rows[i][j],rows[i+1][j],rows[i][j+1]);if(j<N-i-1)ids.push(rows[i+1][j],rows[i+1][j+1],rows[i][j+1]);}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geo.setIndex(ids);geo.computeVertexNormals();const o=mesh(geo,m,parent);o.castShadow=false;o.receiveShadow=false;return o;}
 function roundRect(x,y,w,h,r){let pts=[];for(let q=0;q<4;q++){let cx=x+(q===0||q===3?1:-1)*(w/2-r),cy=y+(q<2?1:-1)*(h/2-r);for(let i=0;i<=5;i++){let a=(q*90+i*18)*Math.PI/180;pts.push([cx+r*Math.cos(a),cy+r*Math.sin(a)]);}}return pts;}
 for(const s of [-1,1]){
 if(!noseOnly){const windows=group('Cabin windows '+s);
 for(let x=-12.6;x<=13.1;x+=.79){if([-.9,.2,13,-13].some(d=>Math.abs(x-d)<.35))continue;patch(roundRect(x,4.82,.29,.42,.12),s,metal,windows,.028);patch(roundRect(x,4.82,.23,.35,.10),s,glass,windows,.034);}
 for(const [x,w,h] of [[14.15,.84,1.8],[-13.65,.84,1.8],[-.9,.52,1.02],[.2,.52,1.02]]){let pts=roundRect(x,4.23,w,h,.12);body.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(([x,y])=>skin(x,y,s,.045))),new THREE.LineBasicMaterial({color:0x606b75})));patch(roundRect(x,4.86,.19,.28,.07),s,glass);}}
 patch([[15.15,5.39],[16.02,5.37],[16.18,4.96],[15.31,4.91]],s,glass,body,.035);
 patch([[16.11,5.35],[16.79,5.19],[17.03,4.83],[16.28,4.96]],s,glass,body,.035);
 patch([[16.89,5.15],[17.45,4.90],[17.70,4.53],[17.15,4.79]],s,glass,body,.035);}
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