import * as THREE from 'three';

// "Start with one class. Build with the community."
// One glowing node in the centre; as you scroll, connections spread outward to the whole network.
export function initNetwork(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 18;

  const N = innerWidth < 700 ? 90 : 160;
  const nodes = [];
  for (let i = 0; i < N; i++) {
    const r = i === 0 ? 0 : 2 + Math.pow(Math.random(), 0.7) * 13;
    const a = Math.random() * Math.PI * 2;
    const b = (Math.random() - 0.5) * Math.PI * 0.8;
    const base = new THREE.Vector3(Math.cos(a) * Math.cos(b) * r * 1.5, Math.sin(b) * r * 0.75, Math.sin(a) * Math.cos(b) * r * 0.6);
    nodes.push({ base, p: base.clone(), phase: Math.random() * 10, dist: r });
  }
  nodes.sort((x, y) => x.dist - y.dist);
  const maxDist = nodes[nodes.length - 1].dist;

  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  const size = new Float32Array(N);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute float size; varying vec3 vC; uniform float uPR;
      void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0);
      gl_PointSize = size * uPR * (300.0 / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5);
      float a = smoothstep(.5, .0, d); gl_FragColor = vec4(vC, a); }`,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  const MAXL = N * 6;
  const lpos = new Float32Array(MAXL * 6);
  const lcol = new Float32Array(MAXL * 6);
  const lgeo = new THREE.BufferGeometry();
  lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  lgeo.setAttribute('color', new THREE.BufferAttribute(lcol, 3));
  const lines = new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(lines);

  const gold = new THREE.Color(0xf2b94b), teal = new THREE.Color(0x3cc4bd), dim = new THREE.Color(0x2a3f5f);
  const state = { progress: 0, visible: false };
  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { mouse.x = (e.clientX / innerWidth - 0.5); mouse.y = (e.clientY / innerHeight - 0.5); });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    points.position.x = lines.position.x = w > 900 ? 5 : 0;
  }
  resize();
  addEventListener('resize', resize);

  const tmp = new THREE.Color();
  const clock = new THREE.Clock();
  function tick() {
    requestAnimationFrame(tick);
    if (!state.visible) return;
    const t = clock.getElapsedTime();
    const reach = state.progress * maxDist * 1.15;
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      n.p.set(n.base.x + Math.sin(t * 0.4 + n.phase) * 0.3, n.base.y + Math.cos(t * 0.5 + n.phase) * 0.3, n.base.z);
      pos.set([n.p.x, n.p.y, n.p.z], i * 3);
      const lit = Math.min(1, Math.max(0, (reach - n.dist) / 1.5));
      n.lit = lit;
      tmp.copy(dim).lerp(i === 0 ? gold : (i % 3 ? teal : gold), i === 0 ? 1 : lit);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
      size[i] = i === 0 ? 1.6 + Math.sin(t * 3) * 0.2 : 0.35 + lit * 0.4;
    }
    let li = 0;
    const thr = 4.2;
    for (let i = 0; i < N && li < MAXL; i++) {
      for (let j = i + 1; j < N && li < MAXL; j++) {
        const a = nodes[i], b = nodes[j];
        const d = a.p.distanceTo(b.p);
        if (d < thr) {
          const lit = Math.min(a.lit, b.lit);
          const f = (1 - d / thr) * (0.12 + lit * 0.88);
          tmp.copy(lit > 0.01 ? (i % 2 ? gold : teal) : dim).multiplyScalar(f);
          lpos.set([a.p.x, a.p.y, a.p.z, b.p.x, b.p.y, b.p.z], li * 6);
          lcol.set([tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b], li * 6);
          li++;
        }
      }
    }
    lgeo.setDrawRange(0, li * 2);
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = geo.attributes.size.needsUpdate = true;
    lgeo.attributes.position.needsUpdate = lgeo.attributes.color.needsUpdate = true;
    scene.rotation.y = t * 0.05 + mouse.x * 0.5;
    scene.rotation.x = mouse.y * 0.3;
    camera.position.z = 18 - state.progress * 4;
    renderer.render(scene, camera);
  }
  tick();
  return state;
}
