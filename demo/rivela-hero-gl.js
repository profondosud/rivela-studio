/* Rivela · hero "il velo" (WebGL)
   Una seta bordeaux che ondeggia. Dove passa il mouse il velo si apre e filtra una luce avorio:
   è l'idea di Rivela, rivelare. Nessuna foto. Senza mouse il velo si apre da solo, lentamente.
   Lo stesso velo, più calmo, fa da sfondo alle sezioni con [data-veil]. */
import * as THREE from 'three';

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const SMALL = matchMedia('(max-width: 760px)').matches;

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }';

const SILK = `
  varying vec2 vUv;
  uniform sampler2D uTrail; uniform vec2 uRes, uMouse; uniform float uTime, uOpen, uCalm, uScroll, uUseTrail, uVariant;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.02 + 7.3; a *= 0.5; } return v; }
  // pieghe della seta: onde lunghe deformate dal rumore
  float silk(vec2 p, float t){
    vec2 q = vec2(fbm(p * 0.9 + vec2(0.0, t * 0.05)), fbm(p * 0.9 + vec2(5.2, -t * 0.04)));
    // variante interna: pieghe quasi orizzontali, come un drappo appeso
    vec2 dir = mix(vec2(1.6, 0.7), vec2(0.35, 1.7), uVariant);
    float w = dot(p, dir) + q.x * 3.2 + sin(p.y * 1.4 + t * 0.18) * 0.6;
    return 0.5 + 0.5 * sin(w * 2.4 + t * 0.12) * (0.65 + 0.35 * q.y);
  }
  void main(){
    float aspect = uRes.x / uRes.y;
    vec2 uv = vUv; vec2 p = vec2(uv.x * aspect, uv.y) * 2.2;
    float t = uTime * (1.0 - uCalm * 0.6);
    p.y += uScroll * 0.6;
    // normale dalla derivata dell'altezza: dà il volume delle pieghe
    float e = 0.008;
    float h = silk(p, t);
    float hx = silk(p + vec2(e, 0.0), t), hy = silk(p + vec2(0.0, e), t);
    vec3 n = normalize(vec3((h - hx) / e * 0.06, (h - hy) / e * 0.06, 1.0));
    vec3 L = normalize(vec3(-0.4, 0.6, 0.7));
    float diff = clamp(dot(n, L), 0.0, 1.0);
    float sheen = pow(clamp(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 18.0);
    vec3 deep = mix(vec3(0.105, 0.025, 0.06), vec3(0.07, 0.022, 0.05), uVariant);
    vec3 wine = mix(vec3(0.30, 0.07, 0.14), vec3(0.22, 0.06, 0.13), uVariant);
    vec3 rose = mix(vec3(0.86, 0.62, 0.68), vec3(0.95, 0.80, 0.70), uVariant);
    vec3 col = mix(deep, wine, pow(diff, 1.6) * 1.15 + h * 0.2) + rose * sheen * 0.55;
    // apertura: cerchio attorno al cursore + scia, bordo sfrangiato come tessuto
    vec2 m = vec2(uMouse.x * aspect, uMouse.y);
    float d = distance(vec2(uv.x * aspect, uv.y), m);
    float fray = fbm(uv * 5.0 + t * 0.15) - 0.5;
    float hole = 1.0 - smoothstep(uOpen * 0.2, uOpen * 1.25, d + fray * uOpen * 0.45);
    float trail = uUseTrail > 0.5 ? texture2D(uTrail, uv).r : 0.0;
    float open = clamp(hole + smoothstep(0.15, 0.95, trail) * 0.55, 0.0, 1.0);
    // luce che filtra: avorio caldo, più intensa al centro, con raggi morbidi
    vec3 ivory = vec3(0.98, 0.93, 0.86);
    // la luce filtra attraverso la seta: si somma alle pieghe invece di cancellarle
    vec3 light = mix(vec3(0.80, 0.45, 0.52), ivory, smoothstep(0.35, 1.0, open));
    col = mix(col, light * (0.82 + 0.18 * diff), open * open * 0.9) + light * open * sheen * 0.4;
    // alone sulla seta vicino all'apertura
    col += rose * 0.16 * (1.0 - smoothstep(0.0, uOpen * 3.2 + 0.05, d)) * (1.0 - open);
    // vignettatura e grana
    col *= 1.0 - 0.35 * pow(distance(uv, vec2(0.55, 0.5)) * 1.3, 2.0);
    col += (hash(uv * uRes + fract(uTime * 7.0)) - 0.5) * 0.03;
    gl_FragColor = vec4(col, 1.0);
  }`;

function mount(host, opts) {
  const canvas = document.createElement('canvas');
  canvas.className = 'rv-gl';
  canvas.setAttribute('aria-hidden', 'true');
  host.prepend(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, SMALL ? 1 : 1.5));
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.PlaneGeometry(2, 2);

  // scia del mouse (ping-pong a bassa risoluzione)
  const N = 192;
  const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
  let A = new THREE.WebGLRenderTarget(N, N, rtOpts), B = new THREE.WebGLRenderTarget(N, N, rtOpts);
  const trailMat = new THREE.ShaderMaterial({
    uniforms: { uPrev: { value: null }, uPos: { value: new THREE.Vector2() }, uLast: { value: new THREE.Vector2() }, uAspect: { value: 1 }, uForce: { value: 0 }, uSize: { value: 0.05 } },
    vertexShader: VERT,
    fragmentShader: `varying vec2 vUv; uniform sampler2D uPrev; uniform vec2 uPos, uLast; uniform float uAspect, uForce, uSize;
      float seg(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0); return length(pa - ba * h); }
      void main(){ vec2 px = vec2(1.0 / ${N}.0);
        float prev = texture2D(uPrev, vUv).r * 0.4 + (texture2D(uPrev, vUv + vec2(px.x, 0.0)).r + texture2D(uPrev, vUv - vec2(px.x, 0.0)).r + texture2D(uPrev, vUv + vec2(0.0, px.y)).r + texture2D(uPrev, vUv - vec2(0.0, px.y)).r) * 0.15;
        prev *= 0.972;
        vec2 p = vUv, a = uLast, b = uPos; p.x *= uAspect; a.x *= uAspect; b.x *= uAspect;
        gl_FragColor = vec4(min(prev + smoothstep(uSize, 0.0, seg(p, a, b)) * uForce, 1.0), 0.0, 0.0, 1.0); }`
  });
  const trailScene = new THREE.Scene(); trailScene.add(new THREE.Mesh(quad, trailMat));

  const uniforms = {
    uTrail: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uMouse: { value: new THREE.Vector2(0.68, 0.52) },
    uTime: { value: 0 }, uOpen: { value: 0 }, uCalm: { value: opts.calm ? 1 : 0 }, uScroll: { value: 0 }, uUseTrail: { value: opts.trail ? 1 : 0 }, uVariant: { value: opts.variant || 0 }
  };
  const scene = new THREE.Scene(); scene.add(new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: SILK })));

  const size = () => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); uniforms.uRes.value.set(w, h); trailMat.uniforms.uAspect.value = w / h; };
  new ResizeObserver(size).observe(host); size();

  const target = new THREE.Vector2(0.68, 0.52), pos = target.clone(), last = target.clone();
  let mouseActive = false, openTarget = opts.open, open = 0;
  if (opts.trail && FINE) {
    host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); target.set((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height); mouseActive = true; });
    host.addEventListener('pointerleave', () => { mouseActive = false; });
  }
  // il velo si apre dopo l'intro
  const delay = opts.delay ? opts.delay() : 0;
  setTimeout(() => { open = 0; host.classList.add('rv-gl-on'); }, 0);
  const startAt = performance.now() + delay;

  let visible = true, raf = 0;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(host);
  const t0 = performance.now();
  function loop(now) {
    raf = 0; if (!visible) return;
    const t = (now - t0) / 1000;
    // senza mouse (o su telefono) la luce si muove da sola, lenta, e "respira"
    const slow = SMALL ? 0.55 : 1;
    if (!mouseActive) target.set(0.62 + Math.sin(t * 0.32 * slow) * (SMALL ? 0.2 : 0.16), (SMALL ? 0.62 : 0.5) + Math.cos(t * 0.23 * slow) * 0.14);
    const breath = SMALL || !mouseActive ? 1 + Math.sin(t * 0.6) * 0.12 : 1;
    pos.lerp(target, 0.09);
    const k = Math.min(1, Math.max(0, (now - startAt) / 1600));
    open += ((openTarget * breath * (k * k * (3 - 2 * k))) - open) * 0.08;
    if (opts.trail) {
      const speed = pos.distanceTo(last);
      trailMat.uniforms.uPrev.value = A.texture; trailMat.uniforms.uLast.value.copy(last); trailMat.uniforms.uPos.value.copy(pos);
      trailMat.uniforms.uForce.value = Math.min(0.6, speed * 25) * k; trailMat.uniforms.uSize.value = 0.04 + Math.min(0.05, speed * 1.4);
      renderer.setRenderTarget(B); renderer.render(trailScene, camera); renderer.setRenderTarget(null);
      [A, B] = [B, A]; uniforms.uTrail.value = A.texture;
    }
    last.copy(pos);
    const r = host.getBoundingClientRect();
    uniforms.uScroll.value = Math.max(0, -r.top / Math.max(1, r.height));
    uniforms.uMouse.value.copy(pos); uniforms.uOpen.value = Math.max(0.002, open); uniforms.uTime.value = t;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
}

if (!REDUCE) {
  document.querySelectorAll('[data-veil-hero]').forEach(hero => mount(hero.querySelector('.rv-stage') || hero, {
    trail: true, open: SMALL ? 0.34 : 0.21, variant: hero.classList.contains('rv-veil-inner') ? 1 : 0,
    delay: () => document.querySelector('.rivela-intro') ? (window.rivelaIntroOpen || 2600) : 300
  }));
  document.querySelectorAll('[data-veil]').forEach(sec => mount(sec.querySelector('.rv-stage') || sec, { trail: false, calm: true, open: 0.002 }));
}
