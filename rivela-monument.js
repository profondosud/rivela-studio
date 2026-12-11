/* Rivela · il monumento (Three.js + GSAP ScrollTrigger)
   Racconta il metodo mentre si scorre:
   01 Ascoltiamo   — un blocco di pietra grezza; una luce lo studia, le fessure si aprono
   02 Diamo forma  — i frammenti si staccano dall'alto verso il basso e cadono
   03 Riveliamo    — al centro emerge un cristallo avorio e oro che si accende e ruota
   Sezione: <section data-monument> con .rv-mon-stage (canvas) e .rv-mon-step (testi). */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

const sec = document.querySelector('[data-monument]');
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL = matchMedia('(max-width: 760px)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;

if (sec) init();

function init() {
  const stage = sec.querySelector('.rv-mon-stage');
  const steps = [...sec.querySelectorAll('.rv-mon-step')];
  const bar = sec.querySelector('.rv-mon-bar i');
  const num = sec.querySelector('[data-mon-num]');

  const canvas = document.createElement('canvas');
  canvas.className = 'rv-mon-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  stage.appendChild(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { sec.classList.add('rv-mon-static'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, SMALL ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const rig = new THREE.Group(); scene.add(rig);

  /* Luci: una chiave avorio, un controluce rosato, una luce che "studia" la pietra */
  scene.add(new THREE.AmbientLight(0x3a1020, 0.6));
  const key = new THREE.DirectionalLight(0xfff1e2, 2.2); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe9a9bd, 2.5); rim.position.set(4, 2, -4); scene.add(rim);
  const scan = new THREE.PointLight(0xffe6cf, 0, 6, 2); scene.add(scan);
  const core = new THREE.PointLight(0xffd9b0, 0, 8, 2); core.position.set(0, 1.6, 0); rig.add(core);

  /* Basamento */
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x2a0b17, roughness: 0.55, metalness: 0.1 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, 0.28, 64), plinthMat);
  plinth.position.y = -0.14; rig.add(plinth);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.012, 8, 128), new THREE.MeshBasicMaterial({ color: 0xf5eadd, transparent: true, opacity: 0.0 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.01; rig.add(ring);

  /* Il blocco: frammenti di pietra in una griglia, leggermente irregolari */
  const GX = SMALL ? 4 : 5, GY = SMALL ? 8 : 10, GZ = SMALL ? 3 : 4;
  const W = 1.5, H = 3.3, D = 1.15;
  const cell = new THREE.Vector3(W / GX, H / GY, D / GZ);
  const geo = new THREE.BoxGeometry(1, 1, 1, 2, 2, 2).toNonIndexed();
  { const pa = geo.attributes.position, seen = new Map();
    for (let i = 0; i < pa.count; i++) { const k = [pa.getX(i), pa.getY(i), pa.getZ(i)].map(v => v.toFixed(3)).join();
      if (!seen.has(k)) seen.set(k, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5].map(v => v * 0.1));
      const j = seen.get(k); pa.setXYZ(i, pa.getX(i) + j[0], pa.getY(i) + j[1], pa.getZ(i) + j[2]); }
    geo.computeVertexNormals(); }
  const marble = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024; const g = cv.getContext('2d');
    g.fillStyle = '#4a1a2a'; g.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,4,10' : '120,60,80'},${Math.random() * 0.08})`; g.fillRect(Math.random() * 512, Math.random() * 1024, 2 + Math.random() * 30, 2 + Math.random() * 30); }
    g.strokeStyle = 'rgba(233,205,216,.16)'; g.lineWidth = 1.2;
    for (let v = 0; v < 7; v++) { g.beginPath(); let x = Math.random() * 512, y = 0; g.moveTo(x, y); while (y < 1024) { x += (Math.random() - 0.5) * 40; y += 20 + Math.random() * 30; g.lineTo(x, y); } g.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const stoneMat = new THREE.MeshStandardMaterial({ map: marble, roughness: 0.66, metalness: 0.04, flatShading: true });
  const cracks = (() => { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024; const g = cv.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 512, 1024); g.strokeStyle = '#ffd9b8'; g.lineCap = 'round';
    for (let c = 0; c < 9; c++) { g.lineWidth = 1 + Math.random() * 2.5; g.beginPath(); let x = Math.random() * 512, y = Math.random() * 1024; g.moveTo(x, y);
      for (let k = 0; k < 14; k++) { x += (Math.random() - 0.5) * 70; y += (Math.random() - 0.3) * 60; g.lineTo(x, y); } g.stroke(); }
    return new THREE.CanvasTexture(cv); })();
  const blockMat = new THREE.MeshStandardMaterial({ map: marble, roughness: 0.62, metalness: 0.05, emissive: 0xffc9a0, emissiveMap: cracks, emissiveIntensity: 0 });
  const block = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), blockMat);
  block.position.y = H / 2; rig.add(block);
  const count = GX * GY * GZ;
  const stones = new THREE.InstancedMesh(geo, stoneMat, count);
  stones.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  rig.add(stones);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shards = [];
  for (let x = 0; x < GX; x++) for (let y = 0; y < GY; y++) for (let z = 0; z < GZ; z++) {
    const home = new THREE.Vector3((x + 0.5) * cell.x - W / 2, (y + 0.5) * cell.y, (z + 0.5) * cell.z - D / 2);
    const out = home.clone().setY(0).normalize();
    if (out.lengthSq() < 0.01) out.set(rnd(-1, 1), 0, rnd(-1, 1)).normalize();
    // i frammenti interni (che coprono il cristallo) e quelli esterni cadono in momenti diversi
    const shell = x === 0 || x === GX - 1 || z === 0 || z === GZ - 1;
    shards.push({
      home, out, shell,
      scale: new THREE.Vector3(cell.x * 1.001, cell.y * 1.001, cell.z * 1.001),
      rot: new THREE.Euler(0, 0, 0),
      spin: new THREE.Vector3(rnd(-3, 3), rnd(-3, 3), rnd(-3, 3)),
      // ordine di caduta: dall'alto verso il basso, con un po' di caso
      order: 1 - y / (GY - 1) * 0.8 + rnd(0, 0.2),
      push: rnd(0.8, 1.6), fall: rnd(1.5, 3.2)
    });
  }
  // colori diversi per frammento: pietra viva, non un blocco uniforme
  const c = new THREE.Color();
  shards.forEach((s, i) => { c.setHSL(0, 0, rnd(0.82, 1)); stones.setColorAt(i, c); });

  /* Il cristallo: avorio e oro, sfaccettato */
  const crystalGeo = new THREE.OctahedronGeometry(0.55, 0);
  crystalGeo.scale(1, 2.1, 1);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xe8c9a4, metalness: 0.85, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05,
    iridescence: 0.6, iridescenceIOR: 1.4, emissive: 0x6b2236, emissiveIntensity: 0, flatShading: true
  });
  const crystal = new THREE.Group();
  crystal.position.y = 1.55; crystal.scale.setScalar(0.85); rig.add(crystal);
  const gem = new THREE.Mesh(crystalGeo, crystalMat); crystal.add(gem);
  new FontLoader().load('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/gentilis_bold.typeface.json', font => {
    const g = new TextGeometry('R', { font, size: 1.5, depth: 0.32, curveSegments: 10, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 4 });
    g.center();
    const rMat = new THREE.MeshPhysicalMaterial({ color: 0xe8c9a4, metalness: 0.9, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x6b2236, emissiveIntensity: 0 });
    const r = new THREE.Mesh(g, rMat); crystal.add(r); crystal.remove(gem);
    crystal.userData.mat = rMat;
  });
  // alone di luce dietro il cristallo
  const haloTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,236,214,1)'); gr.addColorStop(0.35, 'rgba(240,190,200,.35)'); gr.addColorStop(1, 'rgba(240,190,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv); })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(4.2, 4.2, 1); halo.position.set(0, 1.6, -0.6); rig.add(halo);
  // polvere luminosa che sale alla fine
  const dustN = SMALL ? 120 : 260;
  const dustGeo = new THREE.BufferGeometry();
  const dp = new Float32Array(dustN * 3), ds = new Float32Array(dustN);
  for (let i = 0; i < dustN; i++) { const a = Math.random() * Math.PI * 2, r = rnd(0.3, 2.2); dp.set([Math.cos(a) * r, rnd(0, 3.6), Math.sin(a) * r], i * 3); ds[i] = rnd(0.2, 1); }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffe9d6, size: 0.025, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  rig.add(dust);

  /* Stato animato dallo scroll (0 → 1) */
  const S = { p: 0 };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Euler();
  const clamp01 = x => Math.min(1, Math.max(0, x));
  const smooth = x => x * x * (3 - 2 * x);

  function apply(p, t) {
    // fase 1 (0 – .34): crepe che si aprono, luce che studia la pietra
    const p1 = clamp01(p / 0.34);
    // fase 2 (.30 – .72): i frammenti cadono
    const p2 = clamp01((p - 0.30) / 0.42);
    // fase 3 (.66 – 1): il cristallo si rivela
    const p3 = clamp01((p - 0.66) / 0.34);

    const gap = 1;
    shards.forEach((s, i) => {
      const local = clamp01((p2 * 1.35 - s.order * 0.35) / 1.0 * (s.shell ? 1.15 : 0.95));
      const k = smooth(local);
      v.copy(s.home).multiplyScalar(gap);
      v.x += s.out.x * s.push * k * 1.4;
      v.z += s.out.z * s.push * k * 1.4;
      v.y += k * 0.5 - k * k * s.fall * 1.6;
      const crack = smooth(p1) * 0.04;
      e.set(s.spin.x * (k + crack * 0.3), s.spin.y * (k + crack * 0.3), s.spin.z * (k + crack * 0.3));
      q.setFromEuler(e);
      const sc = 1 - smooth(clamp01((local - 0.55) / 0.45));
      m4.compose(v, q, s.scale.clone().multiplyScalar(Math.max(0.0001, sc)));
      stones.setMatrixAt(i, m4);
    });
    stones.instanceMatrix.needsUpdate = true;
    // il blocco resta intero (con le crepe che si illuminano) finché non inizia a spaccarsi
    const broken = p2 > 0.002;
    block.visible = !broken; stones.visible = broken;
    blockMat.emissiveIntensity = smooth(p1) * 1.6 + (flash || 0) * 0.6;

    scan.intensity = Math.sin(p1 * Math.PI) * 14 * (1 - p2);
    scan.position.set(Math.cos(t * 0.9 + p1 * 6) * 1.6, 0.6 + p1 * 2.6, Math.sin(t * 0.9 + p1 * 6) * 1.6 + 0.6);

    const glow = smooth(p3);
    crystal.scale.setScalar(0.85 + glow * 0.25);
    crystal.position.y = 1.55 + glow * 0.35 + Math.sin(t * 1.2) * 0.04 * glow;
    crystal.rotation.y = Math.sin(t * 0.5) * 0.5 * (1 - glow * 0.4) + p * 6.283;
    (crystal.userData.mat || crystalMat).emissiveIntensity = glow * 0.35;
    flash *= 0.94;
    core.intensity = glow * 18 + flash * 10;
    key.intensity = 2.2 + flash * 2.5;
    halo.material.opacity = glow * 0.85;
    halo.scale.setScalar(3.4 + glow * 1.4);
    ring.material.opacity = glow * 0.6;
    dust.material.opacity = glow * 0.9;
    const pos = dustGeo.attributes.position;
    for (let i = 0; i < dustN; i++) { let y = pos.getY(i) + 0.004 * ds[i] * (0.3 + glow); if (y > 3.8) y = 0; pos.setY(i, y); }
    pos.needsUpdate = true;

    // camera: gira attorno, si abbassa, poi guarda il cristallo dal basso come un monumento
    const ang = -0.5 + p * 1.6;
    const dist = (SMALL ? 9.6 : 8.2) - p3 * 0.6;
    camera.position.set(Math.sin(ang) * dist, 2.2 + p1 * 0.6 - p3 * 0.5, Math.cos(ang) * dist);
    camera.lookAt(0, 1.45 + p3 * 0.15, 0);
    rig.rotation.y = mouse.x * 0.25;
    rig.rotation.x = mouse.y * 0.06;
  }

  /* Dimensioni e mouse */
  const size = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(stage); size();
  const mouse = new THREE.Vector2(), mt = new THREE.Vector2();
  if (FINE) sec.addEventListener('pointermove', ev => { const r = sec.getBoundingClientRect(); mt.set((ev.clientX - r.left) / r.width - 0.5, (ev.clientY - r.top) / r.height - 0.5); });

  /* Testi e scroll */
  const bigs = [...sec.querySelectorAll('.rv-mon-big span')];
  const phases = [...sec.querySelectorAll('.rv-mon-phases span')];
  let curStep = -1;
  const setStep = i => {
    if (i === curStep) return;
    const down = i > curStep;
    sec.classList.toggle('rv-mon-up', !down);
    [steps, bigs].forEach(list => list.forEach((s, k) => {
      s.classList.toggle('was-active', k === curStep);
      s.classList.toggle('is-active', k === i);
    }));
    phases.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.classList.toggle('is-done', k < i); });
    if (num) num.textContent = String(i + 1).padStart(2, '0');
    // un lampo di luce sul monumento a ogni cambio di fase
    if (curStep !== -1) flash = 1;
    curStep = i;
  };
  let flash = 0;
  setStep(0);
  if (REDUCE || !window.gsap || !window.ScrollTrigger) {
    S.p = 1; sec.classList.add('rv-mon-static'); steps.forEach(s => s.classList.add('is-active'));
    apply(1, 0); renderer.render(scene, camera); return;
  }
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 1.2,
    onUpdate: self => {
      S.p = self.progress;
      if (bar) bar.style.transform = `scaleY(${self.progress})`;
      // nell'ultimo tratto il fondo sfuma nel colore della sezione successiva
      sec.style.setProperty('--mon-fade', Math.min(1, Math.max(0, (self.progress - 0.82) / 0.18)).toFixed(3));
      setStep(self.progress < 0.33 ? 0 : self.progress < 0.68 ? 1 : 2);
    }
  });

  let visible = false, raf = 0;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }, { rootMargin: '200px' }).observe(sec);
  const clock = new THREE.Clock();
  function loop() {
    raf = 0; if (!visible) return;
    mouse.lerp(mt, 0.05);
    apply(S.p, clock.getElapsedTime());
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  apply(0, 0); renderer.render(scene, camera);
}
