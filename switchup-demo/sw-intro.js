/* SWITCH UP intro: the logo assembles in 3D from flying pieces, a light sweeps it,
   then it breaks apart toward the camera and the page opens. Once per session; the logo replays it. */
(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = { assemble: 1.9, hold: 3.3, burst: 3.75, end: 4.25 };
  let seen = false, replay = false;
  try { seen = sessionStorage.getItem('sw-intro') === '1'; replay = sessionStorage.getItem('sw-intro-replay') === '1'; sessionStorage.removeItem('sw-intro-replay'); } catch (e) {}
  const endEvt = () => window.dispatchEvent(new Event('sw-intro-end'));
  if ((seen && !replay) || reduce) { intro.classList.add('gone'); endEvt(); return; }
  try { sessionStorage.setItem('sw-intro', '1'); } catch (e) {}
  document.documentElement.classList.add('swi-lock');
  let finished = false, t0 = performance.now();
  const finish = () => {
    if (finished) return; finished = true;
    intro.classList.add('out');
    document.documentElement.classList.remove('swi-lock');
    endEvt();
    setTimeout(() => intro.classList.add('gone'), 900);
  };
  const timers = [];
  let started = false;
  const startTimeline = () => {
    if (started || finished) return; started = true; t0 = performance.now();
    timers.push(setTimeout(() => intro.classList.add('tag'), 1900));
    timers.push(setTimeout(() => intro.classList.add('flash'), D.burst * 1000 - 120));
    timers.push(setTimeout(finish, D.burst * 1000 + 120));
  };
  // if the 3D scene is not ready quickly, play the 2D version
  timers.push(setTimeout(() => { if (!started) { intro.classList.add('flat'); startTimeline(); } }, 1600));
  const skip = () => { timers.forEach(clearTimeout); finish(); };
  intro.querySelector('.swi-skip')?.addEventListener('click', skip);
  addEventListener('keydown', e => { if (e.key === 'Escape') skip(); }, { once: true });
  window.SWIntro = { t0: () => t0, D, done: () => finished };

  /* 3D */
  const LOGO = {"box":[42,44,4971,984],"parts":[{"c":"white","o":[[1642,391],[1484,390],[1295,695],[1169,396],[1160,402],[950,695],[869,389],[346,393],[228,397],[185,405],[170,415],[163,437],[128,485],[105,557],[100,586],[102,627],[111,674],[123,696],[138,710],[171,729],[212,739],[494,741],[506,748],[501,794],[494,816],[467,828],[294,822],[194,822],[157,827],[132,841],[101,872],[60,929],[44,960],[498,967],[531,963],[561,951],[597,923],[631,885],[657,828],[666,786],[672,713],[665,680],[652,655],[639,642],[600,620],[545,604],[281,603],[273,567],[273,544],[289,529],[317,523],[733,522],[843,969],[887,984],[906,982],[922,974],[983,898],[1126,695],[1229,967],[1313,970]],"h":[]},{"c":"white","o":[[1824,389],[1664,399],[1553,961],[1718,962]],"h":[]},{"c":"white","o":[[2442,391],[1894,388],[1864,515],[2043,531],[1957,965],[2114,971],[2210,533],[2359,525]],"h":[]},{"c":"white","o":[[2524,400],[2478,438],[2447,472],[2428,504],[2413,552],[2384,681],[2359,822],[2363,879],[2388,935],[2401,949],[2417,957],[2467,965],[2904,970],[2931,829],[2563,829],[2532,825],[2522,818],[2521,812],[2528,798],[2569,581],[2577,560],[2596,536],[2993,526],[3021,391],[2614,387],[2550,391]],"h":[]},{"c":"white","o":[[3084,390],[2964,960],[3128,966],[3175,748],[3445,747],[3412,967],[3571,969],[3685,391],[3526,392],[3480,603],[3208,604],[3239,391]],"h":[]},{"c":"white","o":[[3734,525],[3684,748],[3670,832],[3671,869],[3678,897],[3696,930],[3712,948],[3742,963],[3796,968],[3949,967],[4122,959],[4150,953],[4170,942],[4215,892],[4228,863],[4296,536],[4178,613],[4093,680],[4076,709],[4064,743],[4046,823],[3869,828],[3858,822],[3852,812],[3851,785],[3901,530]],"h":[]},{"c":"lime","o":[[4393,48],[3992,332],[3992,336],[4159,343],[4104,612],[4105,625],[4117,622],[4247,540],[4288,503],[4310,471],[4326,421],[4347,326]],"h":[]},{"c":"white","o":[[4954,444],[4906,405],[4885,392],[4870,389],[4404,390],[4379,526],[4794,528],[4809,534],[4803,549],[4798,601],[4786,642],[4759,655],[4351,657],[4286,976],[4294,971],[4448,970],[4490,796],[4758,796],[4826,780],[4886,750],[4905,729],[4927,692],[4959,612],[4971,485],[4965,462]],"h":[]}]};
  (async () => {
    try {
      const THREE = await import('three');
      const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
      if (finished) return;
      const canvas = intro.querySelector('canvas');
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      const scene = new THREE.Scene();
      scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
      const [bx0, by0, bx1, by1] = LOGO.box, W = bx1 - bx0, H = by1 - by0, S = 1 / 560;
      const cx = bx0 + W / 2, cy = by0 + H / 2;
      const P = ([x, y]) => new THREE.Vector2((x - cx) * S, -(y - cy) * S);
      const white = new THREE.MeshPhysicalMaterial({ color: 0xf4f2f8, metalness: 1, roughness: .16, clearcoat: 1, clearcoatRoughness: .08 });
      const graphite = new THREE.MeshPhysicalMaterial({ color: 0x23252c, metalness: .8, roughness: .35 });
      const lime = new THREE.MeshPhysicalMaterial({ color: 0xadde00, emissive: 0x2c3800, metalness: .55, roughness: .22, clearcoat: 1 });
      const limeSide = new THREE.MeshPhysicalMaterial({ color: 0x6f8f00, metalness: .6, roughness: .3 });
      const ext = { depth: .7, bevelEnabled: true, bevelThickness: .07, bevelSize: .04, bevelSegments: 3 };
      const logo = new THREE.Group(); scene.add(logo);
      const parts = [];
      LOGO.parts.forEach((p, k) => {
        const sh = new THREE.Shape(p.o.map(P));
        p.h.forEach(h => sh.holes.push(new THREE.Path(h.map(P))));
        const g = new THREE.ExtrudeGeometry(sh, ext); g.translate(0, 0, -ext.depth / 2);
        g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox.getCenter(c);
        g.translate(-c.x, -c.y, -c.z);
        const isLime = p.c === 'lime';
        const m = new THREE.Mesh(g, isLime ? [lime, limeSide] : [white, graphite]);
        m.userData = {
          home: c.clone(),
          from: new THREE.Vector3(c.x * 2.4 + (Math.random() - .5) * 8, c.y * 4 + (Math.random() - .5) * 7, -18 - Math.random() * 14),
          rot: new THREE.Euler((Math.random() - .5) * 5, (Math.random() - .5) * 6, (Math.random() - .5) * 3),
          away: new THREE.Vector3(c.x * 3 + (Math.random() - .5) * 4, c.y * 3 + (Math.random() - .5) * 4, 10 + Math.random() * 8),
          delay: isLime ? .95 : .04 + k * .09, lime: isLime
        };
        logo.add(m); parts.push(m);
      });
      scene.add(new THREE.AmbientLight(0x202418, .7));
      const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-6, 7, 10); scene.add(key);
      const rim = new THREE.PointLight(0xadde00, 90, 40, 1.4); rim.position.set(0, -1.5, -5); scene.add(rim);
      const sweep = new THREE.PointLight(0xffffff, 0, 26, 1.5); scene.add(sweep);
      const resize = () => {
        const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
        const fit = (W * S / 2) / (w < 700 ? .86 : .62);
        camera.userData.d = fit / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
        camera.updateProjectionMatrix();
      };
      resize(); addEventListener('resize', resize);
      if (started) return;   // 2D version already playing
      intro.classList.add('gl');
      startTimeline();
      const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 4);
      const easeIn = t => Math.pow(Math.min(Math.max(t, 0), 1), 3);
      const v = new THREE.Vector3();
      const frame = now => {
        if (intro.classList.contains('gone')) return;
        const t = (now - t0) / 1000;
        const out = easeIn((t - D.hold) / (D.end - D.hold));
        parts.forEach(m => {
          const u = ease((t - m.userData.delay) / 1.15);
          v.lerpVectors(m.userData.from, m.userData.home, u);
          if (out > 0) v.lerp(m.userData.away, out);
          m.position.copy(v);
          const r = (1 - u) + out * .8;
          m.rotation.set(m.userData.rot.x * r, m.userData.rot.y * r, m.userData.rot.z * r);
          if (m.userData.lime && u > .98 && out === 0) m.position.y += Math.sin((t - m.userData.delay - 1.15) * 9) * .015 * Math.max(0, 1 - (t - 2.2));
        });
        const g = ease(t / D.hold);
        logo.rotation.y = -.7 + .7 * g + Math.sin(t * 1.4) * .025 * g;
        logo.rotation.x = .28 * (1 - g);
        const d = camera.userData.d;
        camera.position.set(0, 0, d * (1.35 - .35 * g) * (1 - out * .25));
        camera.lookAt(0, 0, 0);
        const s = Math.min(Math.max((t - 1.7) / 1.3, 0), 1);
        sweep.position.set(-12 + 24 * s, 2.2, 5); sweep.intensity = s > 0 && s < 1 ? 220 : 0;
        rim.intensity = 60 + 60 * Math.sin(t * 2) ** 2;
        renderer.render(scene, camera);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    } catch (e) { console.warn('SWITCH UP intro: 3D non disponibile, uso la versione 2D', e); }
  })();
})();
