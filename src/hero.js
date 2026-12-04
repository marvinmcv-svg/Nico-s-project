import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function coinFaceTexture(symbol = '$') {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(s * 0.35, s * 0.3, 20, s / 2, s / 2, s / 2);
  grad.addColorStop(0, '#fff1c4');
  grad.addColorStop(0.5, '#f2b94b');
  grad.addColorStop(1, '#a8731a');
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(110,70,10,.55)';
  g.lineWidth = 14;
  g.beginPath(); g.arc(s / 2, s / 2, s * 0.40, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 4;
  g.beginPath(); g.arc(s / 2, s / 2, s * 0.44, 0, Math.PI * 2); g.stroke();
  g.font = `700 ${s * 0.5}px Georgia, serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = 'rgba(120,75,10,.85)';
  g.fillText(symbol, s / 2 + 6, s / 2 + 14);
  g.fillStyle = '#ffe4a0';
  g.fillText(symbol, s / 2, s / 2 + 8);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function initHero(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 14);

  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const key = new THREE.DirectionalLight(0xfff0d0, 2.2);
  key.position.set(5, 6, 8);
  scene.add(key);
  const rim = new THREE.PointLight(0x3cc4bd, 60, 30);
  rim.position.set(-6, -2, 4);
  scene.add(rim);

  const faceTex = coinFaceTexture('$');
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe0a73c, metalness: 1, roughness: 0.28 });
  const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, metalness: 0.85, roughness: 0.3 });
  const coinGeo = new THREE.CylinderGeometry(1, 1, 0.14, 64);
  coinGeo.rotateX(Math.PI / 2);

  // Hero coin
  const group = new THREE.Group();
  scene.add(group);
  const hero = new THREE.Mesh(coinGeo, [rimMat, faceMat, faceMat]);
  hero.scale.setScalar(2.3);
  hero.position.set(4.2, 0.2, 0);
  group.add(hero);

  // Orbiting coins
  const coins = [];
  const N = window.innerWidth < 700 ? 22 : 42;
  for (let i = 0; i < N; i++) {
    const m = new THREE.Mesh(coinGeo, [rimMat, faceMat, faceMat]);
    const s = 0.18 + Math.random() * 0.45;
    m.scale.setScalar(s);
    const d = {
      mesh: m,
      radius: 3.2 + Math.random() * 5.5,
      angle: Math.random() * Math.PI * 2,
      speed: (0.08 + Math.random() * 0.18) * (Math.random() > 0.5 ? 1 : -1),
      y: (Math.random() - 0.5) * 7,
      z: (Math.random() - 0.5) * 6 - 1,
      rot: new THREE.Vector3(Math.random() * 2, Math.random() * 2, Math.random() * 2),
      spin: new THREE.Vector3(Math.random(), Math.random() * 1.5, Math.random()),
      scatter: new THREE.Vector3((Math.random() - 0.5) * 30, -8 - Math.random() * 12, (Math.random() - 0.5) * 10),
    };
    coins.push(d);
    group.add(m);
  }

  // Dust particles
  const P = 900;
  const pos = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 40;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 24;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 20 - 4;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x9fe3dd, size: 0.05, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / innerHeight - 0.5) * 2;
  });

  const state = { progress: 0, intro: 0, visible: true };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const mobile = w < 800;
    hero.position.x = mobile ? 0 : 4.2;
    hero.position.y = mobile ? -3.2 : 0.2;
    hero.scale.setScalar(mobile ? 1.5 : 2.3);
  }
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!state.visible) return;
    const t = clock.getElapsedTime();
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    const p = state.progress;
    const intro = state.intro;

    hero.rotation.y = t * 0.6 + mouse.x * 0.6 + p * 6;
    hero.rotation.x = Math.sin(t * 0.7) * 0.15 + mouse.y * 0.3;
    hero.position.z = -10 * (1 - intro) + p * 4;
    hero.position.y += ((window.innerWidth < 800 ? -3.2 : 0.2) + Math.sin(t) * 0.15 - p * 3 - hero.position.y) * 0.1;

    coins.forEach((c) => {
      c.angle += c.speed * 0.01;
      const bx = Math.cos(c.angle) * c.radius + (window.innerWidth < 800 ? 0 : 2);
      const by = c.y + Math.sin(t * 0.5 + c.radius) * 0.4;
      const bz = Math.sin(c.angle) * c.radius * 0.5 + c.z;
      const e = p * p;
      c.mesh.position.set(bx + c.scatter.x * e, by + c.scatter.y * e, bz + c.scatter.z * e - (1 - intro) * 20);
      c.mesh.rotation.set(c.rot.x + t * c.spin.x, c.rot.y + t * c.spin.y, c.rot.z + t * c.spin.z * 0.3);
    });

    dust.rotation.y = t * 0.02;
    dust.position.y = p * 4;
    camera.position.x += (mouse.x * 1.2 - camera.position.x) * 0.05;
    camera.position.y += (-mouse.y * 0.8 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  tick();
  return state;
}
