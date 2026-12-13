import * as THREE from 'three';

// Movimento FPS com colisão horizontal simplificada (círculo contra AABB/círculo).
// A câmara orbital continua disponível para inspeção da cena.
export function createNavigation({camera, canvas, controls, obstacles, spawn, destination, eyeHeight=1.68}) {
  const radius = 0.32;
  const WALK_SPEED = 3.8; // m/s virtuais
  const RUN_SPEED = 6.2;  // sprint: ~10 s até à porta dos Projetos
  const BOUNDS = {minX:-34.6,maxX:34.6,minZ:-94.0,maxZ:43.0};
  const player = new THREE.Vector3(spawn.x,eyeHeight,spawn.z);
  let paused=false,seated=null;
  let mode='aerial',yaw=-.75,pitch=0,clockStarted=false,elapsed=0,completed=false;
  let aerialPosition = camera.position.clone();
  let aerialTarget = controls.target.clone();
  const keys = new Set();
  const status = document.querySelector('#nav-status');
  const timer = document.querySelector('#route-timer');
  const distance = document.querySelector('#route-distance');
  const viewButton = document.querySelector('#view-toggle');
  const restartButton = document.querySelector('#route-restart');
  const crosshair = document.querySelector('#crosshair');
  const hud = document.querySelector('#player-hud');
  const help = document.querySelector('#fps-hint');

  function syncExploreHint(){if(help)help.hidden=paused||mode!=='first'||document.pointerLockElement===canvas;}
  function collides(x,z) {
    if(x-radius<BOUNDS.minX||x+radius>BOUNDS.maxX||z-radius<BOUNDS.minZ||z+radius>BOUNDS.maxZ)return true;
    for(const o of obstacles) {
      if(o.type==='circle'){
        const dx=x-o.x,dz=z-o.z;
        if(dx*dx+dz*dz<(radius+o.r)**2)return true;
      } else if(o.type==='oriented'){
        const dx=x-o.x,dz=z-o.z,c=Math.cos(o.angle),s=Math.sin(o.angle);
        const lx=dx*c-dz*s,lz=dx*s+dz*c;
        if(Math.hypot(Math.max(0,Math.abs(lx)-o.w/2),Math.max(0,Math.abs(lz)-o.d/2))<radius)return true;
      } else {
        const qx=Math.max(o.x-o.w/2,Math.min(x,o.x+o.w/2));
        const qz=Math.max(o.z-o.d/2,Math.min(z,o.z+o.d/2));
        if((x-qx)**2+(z-qz)**2<radius*radius)return true;
      }
    }
    return false;
  }
  function updateHud(){
    if(timer) timer.textContent=completed?'Concluído: '+elapsed.toFixed(1)+' s':clockStarted?elapsed.toFixed(1)+' s':'0.0 s';
    if(distance)distance.textContent=Math.hypot(destination.x-player.x,destination.z-player.z).toFixed(1)+' m';
  }
  function look() {
    camera.rotation.order='YXZ';
    camera.rotation.set(pitch,yaw,0);
  }
  function stand(){if(!seated)return;player.copy(seated.position);yaw=seated.yaw;pitch=seated.pitch;seated=null;keys.clear();camera.position.copy(player);look();}
  function sit(seat){if(seated||mode!=='first')return;seated={position:player.clone(),yaw,pitch};player.set(seat.x,seat.y,seat.z);yaw=seat.yaw;pitch=seat.pitch;keys.clear();camera.position.copy(player);look();}
  function setMode(next) {
    if(next===mode)return;
    stand();
    keys.clear();
    if(next==='first') {
      aerialPosition.copy(camera.position);
      aerialTarget.copy(controls.target);
      controls.enabled=false;
      camera.fov=70;
      camera.position.copy(player);
      look();
    } else {
      if(document.pointerLockElement===canvas)document.exitPointerLock?.();
      controls.enabled=true;
      camera.fov=48;
      camera.position.copy(aerialPosition);
      controls.target.copy(aerialTarget);
      controls.update();
    }
    camera.updateProjectionMatrix();
    mode=next;
    const viewLabel=document.querySelector('#view-label');if(viewLabel)viewLabel.textContent=mode==='first'?'Vista aérea':'Explorar';
    if(hud)hud.hidden=mode!=='first';
    if(crosshair)crosshair.hidden=mode!=='first';
    if(status)status.textContent=mode==='first'?'First-person: clica no mundo para ativar o rato':'Vista aérea: roda e aproxima a câmara';
    syncExploreHint();
  }
  function reset() {
    stand();
    player.set(spawn.x,eyeHeight,spawn.z);
    elapsed=0;clockStarted=false;completed=false;
    yaw=-.75;pitch=0;
    if(mode==='first'){camera.position.copy(player);look();}
    if(status)status.textContent='Percurso reiniciado: Casa → Projetos';
    updateHud();
  }
  viewButton?.addEventListener('click',()=>setMode(mode==='first'?'aerial':'first'));
  restartButton?.addEventListener('click',reset);
  canvas.addEventListener('click',()=>{
    if(mode==='first'&&document.pointerLockElement!==canvas) {
      canvas.requestPointerLock?.();
    }
  });
  document.addEventListener('pointerlockchange',()=>{
    syncExploreHint();
    if(mode==='first'&&status) status.textContent=document.pointerLockElement===canvas?'WASD andar · Shift correr · V vista aérea · R reiniciar':'Clica no cenário para controlar o rato';
  });
  document.addEventListener('mousemove',event=>{
    if(paused||mode!=='first'||document.pointerLockElement!==canvas)return;
    const sensitivity=.0022;
    yaw-=event.movementX*sensitivity;
    pitch=Math.max(-Math.PI/2+.08,Math.min(Math.PI/2-.08,pitch-event.movementY*sensitivity));
    look();
  });
  document.addEventListener('keydown',event=>{
    if(paused||event.altKey||event.ctrlKey||event.metaKey)return;
    const key=event.code;
    if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyV','KeyR'].includes(key)) event.preventDefault();
    if(key==='KeyV'&&!event.repeat)setMode(mode==='first'?'aerial':'first');
    else if(key==='KeyR'&&!event.repeat)reset();
    else keys.add(key);
  });
  document.addEventListener('keyup',event=>keys.delete(event.code));
  window.addEventListener('blur',()=>keys.clear());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)keys.clear();});
  function update(dt) {
    if(paused||mode!=='first')return;
    const forward=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
    const strafe=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    const length=Math.hypot(forward,strafe);
    if(length>0&&!seated) {
      const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight'))?RUN_SPEED:WALK_SPEED;
      const dx=(-Math.sin(yaw)*forward+Math.cos(yaw)*strafe)/length*speed*dt;
      const dz=(-Math.cos(yaw)*forward-Math.sin(yaw)*strafe)/length*speed*dt;
      // Separar os eixos permite deslizar ao longo dos obstáculos.
      if(!collides(player.x+dx,player.z)) player.x+=dx;
      if(!collides(player.x,player.z+dz)) player.z+=dz;
      if(!completed) {
        if(!clockStarted)clockStarted=true;
        elapsed+=dt;
      }
    }
    camera.position.copy(player);
    if(!completed&&Math.hypot(player.x-destination.x,player.z-destination.z)<1.8) {
      completed=true;
      if(status)status.textContent='Chegaste à porta dos Projetos! Tempo: '+elapsed.toFixed(1)+' s';

    }
    updateHud();
  }
  updateHud();
  return { update, sit, stand, isSeated:()=>!!seated, setPaused(value){paused=value;keys.clear();syncExploreHint();if(viewButton)viewButton.disabled=value;if(restartButton)restartButton.disabled=value;}, getMode:()=>mode, getPlayerPosition:()=>player, setMode };
}
