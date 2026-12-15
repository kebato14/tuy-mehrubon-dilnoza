// 3D: два золотых обручальных кольца над именами, плавающие звёзды-хатам и золотые искры
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Shape, ExtrudeGeometry, TorusGeometry,
  MeshStandardMaterial, MeshPhysicalMaterial, Mesh, PMREMGenerator, DirectionalLight, PointLight,
  AmbientLight, SRGBColorSpace, ACESFilmicToneMapping, MathUtils, Color, BufferGeometry,
  Float32BufferAttribute, Points, PointsMaterial, AdditiveBlending, CanvasTexture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { star8Points } from './ornaments.js';

function starGeom() {
  const s = new Shape();
  star8Points(1).forEach(([x, y], i) => (i ? s.lineTo(x, -y) : s.moveTo(x, -y)));
  s.closePath();
  return new ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 3 }).center();
}

function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,240,205,1)'); gr.addColorStop(0.25, 'rgba(240,205,140,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

export function createScene(canvas, anchorEl, { lowPower = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !lowPower, powerPreference: 'high-performance' });
  let dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 1.75);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  const key = new DirectionalLight(new Color('#ffe2b0'), 2.4); key.position.set(-4, 6, 8);
  const rim = new DirectionalLight(new Color('#b9c8ff'), 0.7); rim.position.set(5, -2, -3);
  const warm = new PointLight(new Color('#ffd796'), 40, 14); warm.position.set(0, 1, 4);
  scene.add(key, rim, warm, new AmbientLight(0xffffff, 0.2));

  const gold = new MeshStandardMaterial({ color: '#e9c27a', metalness: 1, roughness: 0.16 });
  const roseGold = new MeshStandardMaterial({ color: '#f0c9a0', metalness: 1, roughness: 0.2 });
  const goldMatte = new MeshStandardMaterial({ color: '#b8925a', metalness: 0.9, roughness: 0.45 });
  const pearl = new MeshPhysicalMaterial({ color: '#f3eadb', roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 });

  // Кольца
  const rings = new Group();
  const tor = new TorusGeometry(1, 0.13, 40, 160);
  const r1 = new Mesh(tor, gold); r1.position.x = -0.52; r1.rotation.y = 0.5;
  const r2 = new Mesh(tor, roseGold); r2.position.x = 0.52; r2.rotation.y = -0.5; r2.rotation.x = 0.35;
  rings.add(r1, r2);
  scene.add(rings);

  // Звёзды по краям
  const SG = starGeom();
  const stars = [
    [-0.92, 0.78, -1.5, 0.34, gold], [0.9, 0.62, 0.8, 0.22, pearl], [-0.86, 0.1, 1.2, 0.2, goldMatte],
    [0.95, -0.15, -2.2, 0.4, gold], [-0.95, -0.62, -0.6, 0.3, pearl], [0.85, -0.8, 1.6, 0.22, gold],
  ].map(([x, y, z, s, m], i) => {
    const mesh = new Mesh(SG, m);
    mesh.userData = { x, y, z, s, phase: i * 1.3, spin: (0.15 + i * 0.03) * (i % 2 ? 1 : -1) };
    mesh.rotation.set(Math.random() * 0.6, Math.random() * 0.8, i);
    scene.add(mesh);
    return mesh;
  });

  // Искры
  const N = lowPower ? 90 : 220;
  const pos = new Float32Array(N * 3), seed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = MathUtils.randFloatSpread(14); pos[i * 3 + 1] = MathUtils.randFloatSpread(10); pos[i * 3 + 2] = MathUtils.randFloat(-4, 3);
    seed[i] = Math.random() * 100;
  }
  const pg = new BufferGeometry(); pg.setAttribute('position', new Float32BufferAttribute(pos, 3));
  const pm = new PointsMaterial({ size: 0.09, map: dotTexture(), transparent: true, opacity: 0.75, depthWrite: false, blending: AdditiveBlending });
  const sparks = new Points(pg, pm);
  scene.add(sparks);

  const viewAt = (z) => {
    const h = 2 * (camera.position.z - z) * Math.tan(MathUtils.degToRad(camera.fov / 2));
    return { h, w: h * camera.aspect };
  };

  let W = 0, H = 0;
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  resize();

  const st = { px: 0, py: 0, tx: 0, ty: 0, running: true, appear: 0 };
  let frames = 0, acc = 0, degraded = false, onSlow = null;
  let last = performance.now(); const t0 = last;

  function frame(now) {
    if (!st.running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    frames++; acc += dt;
    if (acc > 2.5) {
      const fps = frames / acc; frames = 0; acc = 0;
      if (fps < 40 && !degraded) { degraded = true; dpr = 1; renderer.setPixelRatio(1); resize(); }
      else if (fps < 22 && degraded && onSlow) onSlow();
    }
    const t = now / 1000;
    st.px += (st.tx - st.px) * 0.05; st.py += (st.ty - st.py) * 0.05;
    st.appear = Math.min(1, (now - t0) / 1600);
    const ease = 1 - Math.pow(1 - st.appear, 3);

    const v0 = viewAt(0);
    // кольца привязаны к блоку .rings-space
    const r = anchorEl.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    rings.position.set(((cx / W) * 2 - 1) * v0.w / 2, -((cy / H) * 2 - 1) * v0.h / 2, 0);
    const ringScale = Math.max(0.2, (r.height / H) * v0.h * 0.42) * (0.6 + 0.4 * ease);
    rings.scale.setScalar(ringScale);
    rings.visible = r.bottom > -50 && r.top < H + 50;
    rings.rotation.y = Math.sin(t * 0.5) * 0.45 + st.px * 0.5 + (1 - ease) * 2.4;
    rings.rotation.x = Math.sin(t * 0.37) * 0.12 + st.py * 0.25;
    r1.rotation.z = t * 0.2; r2.rotation.z = -t * 0.17;

    const scrollShift = window.scrollY / H;
    stars.forEach((m) => {
      const u = m.userData, v = viewAt(u.z);
      m.position.set(u.x * v.w / 2 * (W < 700 ? 1.04 : 0.9) + st.px * 0.2 * (u.z + 3),
        (u.y + scrollShift * 0.35 * (1 + u.z * 0.15)) * v.h / 2 + Math.sin(t * 0.6 + u.phase) * 0.1, u.z);
      m.scale.setScalar(u.s * (W < 700 ? 0.75 : 1) * Math.min(1.2, v.h / 6.3) * ease);
      m.rotation.z += u.spin * dt;
      m.rotation.y = Math.sin(t * 0.35 + u.phase) * 0.4 + st.px * 0.3;
    });

    sparks.rotation.y = st.px * 0.06; sparks.position.y = scrollShift * 1.2;
    pm.opacity = (0.3 + 0.2 * Math.sin(t * 1.3)) * ease;
    sparks.rotation.z = t * 0.01;

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  let raf = requestAnimationFrame(frame);

  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { st.running = false; cancelAnimationFrame(raf); }
    else if (!st.running) { st.running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  });

  return {
    setPointer(x, y) { st.tx = x; st.ty = y; },
    onSlow(fn) { onSlow = fn; },
    stop() { st.running = false; cancelAnimationFrame(raf); },
  };
}
