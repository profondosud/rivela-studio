/* Rivela · hero "reveal liquido" in WebGL (effetto firma, skill web-premium L2/L3)
   Il velo bordeaux copre la foto; dove passa il mouse la foto a colori emerge con un bordo liquido
   e una scia che si richiude lentamente. Le foto cambiano con la parola che ruota nel titolo (evento rv-rotate)
   con una dissolvenza a rumore. Solo desktop con mouse; altrove resta la versione CSS. */
import * as THREE from 'three';

const hero = document.querySelector('[data-reveal-hero]');
const stage = hero?.querySelector('.rv-stage');
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WIDE = matchMedia('(min-width: 900px)').matches;

if (hero && stage && FINE && !REDUCE && WIDE) start();

function start() {
  const sources = [...stage.querySelectorAll(':scope > .rv-photos .rv-photo')].map(img => {
    const u = new URL(img.getAttribute('src'), location.href);
    if (u.hostname.includes('unsplash')) { u.searchParams.set('w', '1800'); u.searchParams.set('q', '75'); }
    return u.href;
  });
  if (!sources.length) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'rv-gl';
  canvas.setAttribute('aria-hidden', 'true');
  stage.insertBefore(canvas, stage.firstChild);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.PlaneGeometry(2, 2);

  /* --- Scia del mouse: due texture a bassa risoluzione che si passano il risultato (ping-pong) --- */
  const TRAIL = 256;
  const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  let trailA = new THREE.WebGLRenderTarget(TRAIL, TRAIL, rtOpts);
  let trailB = new THREE.WebGLRenderTarget(TRAIL, TRAIL, rtOpts);
  const trailMat = new THREE.ShaderMaterial({
    uniforms: { uPrev: { value: null }, uPos: { value: new THREE.Vector2(-1, -1) }, uLast: { value: new THREE.Vector2(-1, -1) }, uAspect: { value: 1 }, uForce: { value: 0 }, uSize: { value: 0.06 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform sampler2D uPrev; uniform vec2 uPos, uLast; uniform float uAspect, uForce, uSize;
      float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0); return length(pa - ba * h); }
      void main(){
        vec2 px = vec2(1.0 / ${TRAIL}.0);
        // leggera diffusione: la scia si allarga e si ammorbidisce come inchiostro
        float prev = texture2D(uPrev, vUv).r * 0.4
          + (texture2D(uPrev, vUv + vec2(px.x, 0.0)).r + texture2D(uPrev, vUv - vec2(px.x, 0.0)).r
          +  texture2D(uPrev, vUv + vec2(0.0, px.y)).r + texture2D(uPrev, vUv - vec2(0.0, px.y)).r) * 0.15;
        prev *= 0.975;
        vec2 p = vUv; p.x *= uAspect; vec2 a = uLast; a.x *= uAspect; vec2 b = uPos; b.x *= uAspect;
        float d = seg(p, a, b);
        float splat = smoothstep(uSize, 0.0, d) * uForce;
        gl_FragColor = vec4(min(prev + splat, 1.0), 0.0, 0.0, 1.0);
      }`
  });
  const trailScene = new THREE.Scene();
  trailScene.add(new THREE.Mesh(quad, trailMat));

  /* --- Composizione finale --- */
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  const blank = new THREE.DataTexture(new Uint8Array([58, 16, 32, 255]), 1, 1); blank.needsUpdate = true;
  const textures = new Array(sources.length).fill(null);
  const load = i => new Promise(res => {
    if (textures[i]) return res(textures[i]);
    loader.load(sources[i], t => { t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; textures[i] = t; res(t); }, undefined, () => res(null));
  });

  const uniforms = {
    uA: { value: blank }, uB: { value: blank }, uResA: { value: new THREE.Vector2(1, 1) }, uResB: { value: new THREE.Vector2(1, 1) },
    uMix: { value: 0 }, uTrail: { value: null }, uRes: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0.68, 0.5) }, uRadius: { value: 0 }, uTime: { value: 0 }, uZoom: { value: 1.06 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }',
    fragmentShader: `
      varying vec2 vUv;
      uniform sampler2D uA, uB, uTrail; uniform vec2 uResA, uResB, uRes, uMouse; uniform float uMix, uRadius, uTime, uZoom;
      vec2 cover(vec2 uv, vec2 img){ float rs = uRes.x / uRes.y, ri = img.x / img.y;
        vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
        return (uv - 0.5) * s / uZoom + 0.5; }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
      vec3 photo(vec2 uv){
        vec3 a = texture2D(uA, cover(uv, uResA)).rgb;
        vec3 b = texture2D(uB, cover(uv, uResB)).rgb;
        float n = fbm(uv * 3.0 + uTime * 0.05);
        float t = smoothstep(uMix - 0.25, uMix + 0.05, n * 0.8 + 0.1 * (1.0 - uv.x));
        return mix(a, b, t); // t = peso della foto vecchia: 1 all'inizio del cambio, 0 alla fine
      }
      void main(){
        vec2 uv = vUv; float aspect = uRes.x / uRes.y;
        // maschera: cerchio attorno al cursore + scia, con bordo increspato dal rumore
        vec2 p = uv; p.x *= aspect; vec2 m = uMouse; m.x *= aspect;
        float n = fbm(uv * 4.0 + vec2(uTime * 0.12, -uTime * 0.08));
        float circle = 1.0 - smoothstep(uRadius * 0.55, uRadius, distance(p, m) + (n - 0.5) * uRadius * 0.55);
        float trail = texture2D(uTrail, uv).r;
        float mask = clamp(circle + smoothstep(0.05, 0.6, trail + (n - 0.5) * 0.25), 0.0, 1.0);
        // rifrazione: vicino al bordo la foto si piega come sotto un velo d'acqua
        float edge = mask * (1.0 - mask) * 4.0;
        vec2 warp = (vec2(fbm(uv * 6.0 + uTime * 0.2), fbm(uv * 6.0 - uTime * 0.2)) - 0.5) * 0.035 * edge;
        vec3 clear = photo(uv + warp);
        // velo: bianco e nero scuro con tinta bordeaux (come la versione CSS)
        vec3 base = photo(uv);
        float g = dot(base, vec3(0.299, 0.587, 0.114));
        g = (g - 0.5) * 1.1 + 0.5; g *= 0.55;
        vec3 veil = vec3(g) * vec3(0.78, 0.34, 0.45);
        veil = mix(veil, vec3(0.227, 0.063, 0.125), 0.55);
        // filo di luce avorio sul bordo della rivelazione
        vec3 rim = vec3(0.96, 0.92, 0.87) * edge * 0.12;
        vec3 col = mix(veil, clear, mask) + rim;
        // grana fine
        col += (hash(uv * uRes + fract(uTime)) - 0.5) * 0.035;
        gl_FragColor = vec4(col, 1.0);
      }`
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(quad, mat));

  /* --- Dimensioni --- */
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    trailMat.uniforms.uAspect.value = w / h;
  };
  new ResizeObserver(size).observe(stage);
  size();

  /* --- Foto: prima immagine, poi cambio sincronizzato con la parola che ruota --- */
  let current = 0, ready = false;
  const setTex = (u, r, t) => { u.value = t; r.value.set(t.image.width, t.image.height); };
  load(0).then(t => {
    if (!t) { canvas.remove(); return; }
    setTex(uniforms.uA, uniforms.uResA, t); setTex(uniforms.uB, uniforms.uResB, t);
    ready = true;
    hero.classList.add('rv-gl-on');
    sources.forEach((_, i) => i && setTimeout(() => load(i), 400 * i));
  });
  hero.addEventListener('rv-rotate', async e => {
    const i = e.detail; if (i === current || !ready) return;
    const t = await load(i); if (!t) return;
    // B = vecchia foto, A = nuova: uMix 0→1 la fa emergere con il rumore
    uniforms.uB.value = uniforms.uA.value; uniforms.uResB.value.copy(uniforms.uResA.value);
    setTex(uniforms.uA, uniforms.uResA, t);
    current = i;
    if (window.gsap) {
      gsap.fromTo(uniforms.uMix, { value: 0 }, { value: 1.3, duration: 1.6, ease: 'power2.inOut' });
      gsap.fromTo(uniforms.uZoom, { value: 1.14 }, { value: 1.06, duration: 6, ease: 'power2.out' });
    } else uniforms.uMix.value = 1.3;
  });
  uniforms.uMix.value = 1.3;

  /* --- Mouse: posizione, velocità e raggio (seguendo i valori che già calcola rivela-motion.js) --- */
  const target = new THREE.Vector2(0.68, 0.5), pos = new THREE.Vector2(0.68, 0.5), last = new THREE.Vector2(0.68, 0.5);
  const readVar = (name, fallback) => { const v = parseFloat(hero.style.getPropertyValue(name)); return Number.isFinite(v) ? v : fallback; };
  let radius = 0;

  let visible = true, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(hero);
  const clock = new THREE.Clock();

  function loop() {
    raf = 0;
    if (!visible) return;
    const w = uniforms.uRes.value.x, h = uniforms.uRes.value.y;
    // rivela-motion.js muove --rv-x / --rv-y (mouse o deriva automatica) e apre --rv-r dopo l'intro
    target.set(readVar('--rv-x', 68) / 100, 1 - readVar('--rv-y', 50) / 100);
    pos.lerp(target, 0.14);
    const r = readVar('--rv-r', 0) / h; // da pixel a frazione dell'altezza
    radius += (r * 1.15 - radius) * 0.05;

    const speed = pos.distanceTo(last);
    trailMat.uniforms.uPrev.value = trailA.texture;
    trailMat.uniforms.uLast.value.copy(last);
    trailMat.uniforms.uPos.value.copy(pos);
    trailMat.uniforms.uForce.value = Math.min(1, speed * 40) * (radius > 0.01 ? 1 : 0);
    trailMat.uniforms.uSize.value = 0.05 + Math.min(0.06, speed * 1.5);
    renderer.setRenderTarget(trailB); renderer.render(trailScene, camera); renderer.setRenderTarget(null);
    [trailA, trailB] = [trailB, trailA];
    last.copy(pos);

    uniforms.uTrail.value = trailA.texture;
    uniforms.uMouse.value.copy(pos);
    uniforms.uRadius.value = radius;
    uniforms.uTime.value = clock.getElapsedTime();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
}
