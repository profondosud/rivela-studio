/* Rivela · monumento dei servizi (pagina Servizi)
   Un gruppo di pannelli che, scorrendo, si ricompone per raccontare i quattro servizi:
   01 Siti web       — tre schermi sovrapposti con i siti veri
   02 Presentazioni  — slide aperte a ventaglio
   03 Dossier        — pagine impilate, quella in cima si solleva
   04 Video con IA   — fotogrammi che girano come una pellicola, con il play al centro */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const section = document.querySelector('.rv-story');
const stage = section?.querySelector('.rv-story-stage');
const list = section?.querySelector('.rv-story-list-wrap');
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;


function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const IVORY = '#f5eadd', WINE = '#3a1020', ROSE = '#c9a3b3', BLUSH = '#e9cdd8';
const serif = "500 italic {s}px 'Cormorant Garamond', Georgia, serif";
const display = "500 {s}px 'Bodoni Moda', Didot, Georgia, serif";
const font = (f, s) => f.replace('{s}', s);
const bar = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); };

function slideTex(i) {
  return canvasTex(800, 450, (g, w, h) => {
    g.fillStyle = i % 3 === 1 ? WINE : IVORY; g.fillRect(0, 0, w, h);
    const ink = i % 3 === 1 ? IVORY : WINE, soft = i % 3 === 1 ? '#f5eadd40' : '#3a102026';
    bar(g, 56, 60, 120, 10, ROSE);
    g.fillStyle = ink;
    if (i % 3 === 0) { g.font = font(display, 78); g.fillText('RIVELA', 56, 170); bar(g, 56, 210, 420, 14, soft); bar(g, 56, 240, 300, 14, soft); }
    else if (i % 3 === 1) { g.font = font(serif, 70); g.fillText('Il tuo valore.', 56, 170); [120, 200, 160, 260, 220].forEach((v, k) => { g.fillStyle = k === 3 ? ROSE : '#f5eadd59'; g.fillRect(470 + k * 56, 380 - v, 36, v); }); }
    else { g.fillStyle = '#3a102014'; g.fillRect(420, 60, 324, 330); g.fillStyle = ink; g.font = font(display, 46); g.fillText('SERVIZI', 56, 150); for (let k = 0; k < 4; k++) bar(g, 56, 200 + k * 34, 300 - k * 30, 12, soft); }
    g.fillStyle = soft; g.font = '600 18px Inter, Arial'; g.fillText(String(i + 1).padStart(2, '0'), w - 70, h - 40);
  });
}
function pageTex(i) {
  return canvasTex(480, 640, (g, w, h) => {
    g.fillStyle = i === 0 ? IVORY : ['#f3e6d8', '#efe0d1', BLUSH, '#f1e4d6', '#ebdccd'][i % 5]; g.fillRect(0, 0, w, h);
    bar(g, 48, 56, 110, 10, ROSE);
    g.fillStyle = WINE; g.font = font(serif, 64); g.fillText('Dossier', 48, 140);
    for (let k = 0; k < 7; k++) bar(g, 48, 180 + k * 30, [380, 340, 360, 300, 370, 250, 330][k], 11, '#3a102024');
    [90, 140, 110, 190, 240].forEach((v, k) => { g.fillStyle = k === 4 ? ROSE : WINE; g.fillRect(60 + k * 74, 590 - v, 46, v); });
  });
}
function frameTex(i) {
  return canvasTex(640, 360, (g, w, h) => {
    const gr = g.createRadialGradient(w * (0.3 + (i % 4) * 0.15), h * 0.4, 10, w * 0.5, h * 0.5, w * 0.7);
    gr.addColorStop(0, ['#8a4660', '#6d3a55', '#9a5a6a', '#704050'][i % 4]); gr.addColorStop(0.5, WINE); gr.addColorStop(1, '#14040b');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#f5eadd14'; g.lineWidth = 1; for (let x = -h; x < w; x += 26) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + h, 0); g.stroke(); }
    bar(g, w * 0.3, h - 46, w * 0.4, 10, '#f5eadd99');
    g.fillStyle = '#f5eadd33'; g.fillRect(0, h - 6, w, 6); g.fillStyle = ROSE; g.fillRect(0, h - 6, w * (0.2 + i * 0.09), 6);
  });
}

function init() {
  stage.classList.add('rv-svc-3d');
  const canvas = document.createElement('canvas');
  canvas.className = 'rv-svc-canvas'; canvas.setAttribute('aria-hidden', 'true');
  stage.prepend(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { stage.classList.remove('rv-svc-3d'); canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0.4, 9); camera.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const key = new THREE.DirectionalLight(0xfff1e2, 1.6); key.position.set(-3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe9a9bd, 1.6); rim.position.set(4, 1, -3); scene.add(rim);
  const root = new THREE.Group(); scene.add(root);

  const loader = new THREE.TextureLoader();
  const shot = src => { const t = loader.load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const edgeMat = new THREE.MeshPhysicalMaterial({ color: 0xf5eadd, roughness: 0.35, clearcoat: 1 });
  const panels = [];
  const addPanel = (group, w, h, map) => {
    const face = new THREE.MeshPhysicalMaterial({ map, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.035), [edgeMat, edgeMat, edgeMat, edgeMat, face, edgeMat]);
    mesh.scale.setScalar(0.0001); root.add(mesh);
    const p = { mesh, group, pose: { p: new THREE.Vector3(), r: new THREE.Euler(), s: 1 }, seed: Math.random() * 10 };
    panels.push(p); return p;
  };
  // gruppi di pannelli, uno per servizio
  const G = [[], [], [], []];
  ['images/portfolio/adattivia.webp', 'images/portfolio/switchup.webp', 'images/portfolio/ayuniko.webp'].forEach(src => G[0].push(addPanel(0, 2.6, 1.46, shot(src))));
  for (let i = 0; i < 6; i++) G[1].push(addPanel(1, 1.7, 0.96, slideTex(i)));
  for (let i = 0; i < 6; i++) G[2].push(addPanel(2, 1.5, 2.0, pageTex(i)));
  for (let i = 0; i < 9; i++) G[3].push(addPanel(3, 1.25, 0.7, frameTex(i)));
  // play al centro della pellicola
  const play = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.12, 3), new THREE.MeshPhysicalMaterial({ color: 0xe8c9a4, metalness: 0.85, roughness: 0.18, clearcoat: 1 }));
  play.rotation.set(Math.PI / 2, 0, -Math.PI / 2); play.scale.setScalar(0.0001); root.add(play);
  const disc = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.015, 8, 96), new THREE.MeshBasicMaterial({ color: 0xf5eadd, transparent: true, opacity: 0 }));
  root.add(disc);

  /* Pose di ogni formazione (t = tempo, per i movimenti lenti) */
  const poses = [
    (p, i, t) => { // schermi sovrapposti in diagonale
      p.pose.p.set(-1.0 + i * 1.0, 0.55 - i * 0.55, -0.9 + i * 0.9 + Math.sin(t * 0.8 + i) * 0.04);
      p.pose.r.set(0.12, -0.45, 0); p.pose.s = 1;
    },
    (p, i, t) => { // ventaglio di slide che ruota piano
      const a = (i - 2.5) * 0.36 + Math.sin(t * 0.3) * 0.08, R = 3.4;
      p.pose.p.set(Math.sin(a) * R, Math.sin(t * 0.9 + i) * 0.05 + (i % 2 ? 0.55 : -0.55), Math.cos(a) * R - R);
      p.pose.r.set(0, a, 0); p.pose.s = 1;
    },
    (p, i, t) => { // pile di pagine; la prima si solleva verso chi guarda
      if (i === 0) { p.pose.p.set(0.25, 0.55 + Math.sin(t) * 0.06, 0.9); p.pose.r.set(-0.15, -0.3, 0.04); }
      else { p.pose.p.set(-0.15 + i * 0.02, -0.95 + i * 0.07, -0.2); p.pose.r.set(-1.32, 0, -0.35 + i * 0.09); }
      p.pose.s = 1;
    },
    (p, i, t) => { // pellicola circolare
      const a = i / 9 * Math.PI * 2 + t * 0.35, R = 2.15;
      p.pose.p.set(Math.sin(a) * R, Math.sin(a * 2 + t) * 0.06, Math.cos(a) * R - 0.6);
      p.pose.r.set(0, a, 0); p.pose.s = 1;
    }
  ];

  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.position.z = w / h < 1 ? 11.5 : 9; camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(stage); size();

  const S = { f: 0 };
  const mouse = new THREE.Vector2(), mt = new THREE.Vector2();
  if (FINE) section.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); mt.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5); });
  const smooth = x => x * x * (3 - 2 * x);
  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();

  function apply(t) {
    panels.forEach(p => {
      const i = G[p.group].indexOf(p);
      poses[p.group](p, i, t);
      const w = smooth(Math.min(1, Math.max(0, 1 - Math.abs(S.f - p.group) * 1.1)));
      const out = 1 - w;
      // fuori formazione: il pannello si richiude verso il centro ruotando
      p.mesh.position.set(p.pose.p.x * w, p.pose.p.y * w + (S.f > p.group ? 1 : -1) * out * 1.2, p.pose.p.z * w - out * 1.5);
      tmpE.set(p.pose.r.x + out * (1.4 + p.seed * 0.1), p.pose.r.y + out * (2 + p.seed * 0.2), p.pose.r.z + out * 0.8);
      p.mesh.quaternion.copy(tmpQ.setFromEuler(tmpE));
      p.mesh.scale.setScalar(Math.max(0.0001, w * p.pose.s));
    });
    const wv = smooth(Math.min(1, Math.max(0, 1 - Math.abs(S.f - 3) * 1.1)));
    play.scale.setScalar(Math.max(0.0001, wv)); play.rotation.y = t * 0.8;
    disc.material.opacity = wv * 0.7; disc.rotation.x = Math.PI / 2 + 0.2; disc.position.y = -0.05;
    mouse.lerp(mt, 0.06);
    root.rotation.y = mouse.x * 0.35; root.rotation.x = 0.08 + mouse.y * 0.12;
  }

  const count = section.querySelector('[data-story-count]');
  const big = [...stage.querySelectorAll('.rv-svc-big span')];
  let cur = -1;
  const setIdx = i => {
    if (i === cur) return;
    big.forEach((b, k) => { b.classList.toggle('was-active', k === cur); b.classList.toggle('is-active', k === i); });
    stage.classList.toggle('rv-svc-up', i < cur);
    cur = i;
  };

  if (REDUCE || !window.ScrollTrigger) {
    S.f = 0; setIdx(0); apply(0); renderer.render(scene, camera);
    new MutationObserver(() => { const a = section.querySelector('.rv-story-item.is-active'); S.f = +(a?.dataset.storyItem || 0); setIdx(S.f); apply(0); renderer.render(scene, camera); })
      .observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
    return;
  }
  const items = [...list.querySelectorAll('.rv-story-item')];
  ScrollTrigger.create({
    trigger: list, start: () => `top+=${items[0].offsetHeight * 0.5} center`, end: () => `bottom-=${items[items.length - 1].offsetHeight * 0.5} center`,
    scrub: 1, invalidateOnRefresh: true,
    onUpdate: self => { S.f = self.progress * 3; setIdx(Math.round(S.f)); }
  });
  setIdx(0);

  let visible = false, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(stage);
  const clock = new THREE.Clock();
  function loop() { raf = 0; if (!visible) return; apply(clock.getElapsedTime()); renderer.render(scene, camera); raf = requestAnimationFrame(loop); }
}

if (stage && list && matchMedia('(min-width: 901px)').matches) init();
