/* SWITCH UP intro: on dark asphalt the logo pieces arrive at speed and brake hard into place,
   leaving tyre marks and smoke; a light runs over the logo, then the pieces launch away and the page opens.
   Once per session; clicking the logo replays it. */
(() => {
  const intro = document.getElementById('intro');
  if (!intro) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seen = false, replay = false;
  try { seen = sessionStorage.getItem('sw-intro') === '1'; replay = sessionStorage.getItem('sw-intro-replay') === '1'; sessionStorage.removeItem('sw-intro-replay'); } catch (e) {}
  const endEvt = () => window.dispatchEvent(new Event('sw-intro-end'));
  if ((seen && !replay) || reduce) { intro.classList.add('gone'); endEvt(); return; }
  try { sessionStorage.setItem('sw-intro', '1'); } catch (e) {}
  document.documentElement.classList.add('swi-lock');

  const D = { tag: 1.75, sheen: 1.85, launch: 3.15, end: 3.95 };
  let finished = false;
  const timers = [];
  const finish = () => {
    if (finished) return; finished = true;
    timers.forEach(clearTimeout);
    intro.classList.add('out');
    document.documentElement.classList.remove('swi-lock');
    endEvt();
    setTimeout(() => intro.classList.add('gone'), 900);
  };
  timers.push(setTimeout(() => intro.classList.add('tag'), D.tag * 1000));
  timers.push(setTimeout(finish, D.end * 1000));
  intro.querySelector('.swi-skip')?.addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); }, { once: true });

  const LOGO = {"box":[42,44,4971,984],"parts":[{"c":"white","o":[[1642,391],[1484,390],[1295,695],[1169,396],[1160,402],[950,695],[869,389],[346,393],[228,397],[185,405],[170,415],[163,437],[128,485],[105,557],[100,586],[102,627],[111,674],[123,696],[138,710],[171,729],[212,739],[494,741],[506,748],[501,794],[494,816],[467,828],[294,822],[194,822],[157,827],[132,841],[101,872],[60,929],[44,960],[498,967],[531,963],[561,951],[597,923],[631,885],[657,828],[666,786],[672,713],[665,680],[652,655],[639,642],[600,620],[545,604],[281,603],[273,567],[273,544],[289,529],[317,523],[733,522],[843,969],[887,984],[906,982],[922,974],[983,898],[1126,695],[1229,967],[1313,970]],"h":[]},{"c":"white","o":[[1824,389],[1664,399],[1553,961],[1718,962]],"h":[]},{"c":"white","o":[[2442,391],[1894,388],[1864,515],[2043,531],[1957,965],[2114,971],[2210,533],[2359,525]],"h":[]},{"c":"white","o":[[2524,400],[2478,438],[2447,472],[2428,504],[2413,552],[2384,681],[2359,822],[2363,879],[2388,935],[2401,949],[2417,957],[2467,965],[2904,970],[2931,829],[2563,829],[2532,825],[2522,818],[2521,812],[2528,798],[2569,581],[2577,560],[2596,536],[2993,526],[3021,391],[2614,387],[2550,391]],"h":[]},{"c":"white","o":[[3084,390],[2964,960],[3128,966],[3175,748],[3445,747],[3412,967],[3571,969],[3685,391],[3526,392],[3480,603],[3208,604],[3239,391]],"h":[]},{"c":"white","o":[[3734,525],[3684,748],[3670,832],[3671,869],[3678,897],[3696,930],[3712,948],[3742,963],[3796,968],[3949,967],[4122,959],[4150,953],[4170,942],[4215,892],[4228,863],[4296,536],[4178,613],[4093,680],[4076,709],[4064,743],[4046,823],[3869,828],[3858,822],[3852,812],[3851,785],[3901,530]],"h":[]},{"c":"lime","o":[[4393,48],[3992,332],[3992,336],[4159,343],[4104,612],[4105,625],[4117,622],[4247,540],[4288,503],[4310,471],[4326,421],[4347,326]],"h":[]},{"c":"white","o":[[4954,444],[4906,405],[4885,392],[4870,389],[4404,390],[4379,526],[4794,528],[4809,534],[4803,549],[4798,601],[4786,642],[4759,655],[4351,657],[4286,976],[4294,971],[4448,970],[4490,796],[4758,796],[4826,780],[4886,750],[4905,729],[4927,692],[4959,612],[4971,485],[4965,462]],"h":[]}]};
  const canvas = intro.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  intro.classList.add('gl');
  const [bx0, by0, bx1, by1] = LOGO.box, LW = bx1 - bx0, LH = by1 - by0;
  // pieces in logo space, centred on the logo centre
  const parts = LOGO.parts.map((p, k) => {
    const pts = p.o.map(([x, y]) => [x - bx0 - LW / 2, y - by0 - LH / 2]);
    const path = new Path2D(); pts.forEach(([x, y], i) => i ? path.lineTo(x, y) : path.moveTo(x, y)); path.closePath();
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
    return { path, lime: p.c === 'lime', minX: Math.min(...xs), maxX: Math.max(...xs), maxY: Math.max(...ys), k };
  });
  const whites = parts.filter(p => !p.lime);
  whites.forEach((p, i) => { p.delay = .1 + i * .085; p.dur = .78; p.launch = D.launch + (whites.length - 1 - i) * .045; });
  const arrow = parts.find(p => p.lime);
  arrow.delay = 1.12; arrow.dur = .5; arrow.launch = D.launch - .06;

  let mh = 18, w = 0, h = 0, dpr = 1, sc = 1, ox = 0, oy = 0, asphalt = null, tread = null;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    const lw = Math.min(w * (w < 700 ? .84 : .6), 1000); sc = lw / LW; ox = w / 2; oy = h * .43;
    // asphalt: dark grain + vignette, drawn once
    asphalt = document.createElement('canvas'); asphalt.width = w * dpr; asphalt.height = h * dpr;
    const a = asphalt.getContext('2d'); a.scale(dpr, dpr);
    a.fillStyle = '#18191c'; a.fillRect(0, 0, w, h);
    const n = Math.round(w * h / 90);
    for (let i = 0; i < n; i++) { const g = 26 + Math.random() * 34 | 0; a.fillStyle = `rgba(${g},${g},${g + 3},${.35 + Math.random() * .5})`; a.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 1.4, 1 + Math.random() * 1.4); }
    const v = a.createRadialGradient(w / 2, h * .45, Math.min(w, h) * .15, w / 2, h * .45, Math.max(w, h) * .75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.86)'); a.fillStyle = v; a.fillRect(0, 0, w, h);
    // tyre tread: rubber band with chevron blocks
    mh = Math.round(Math.min(26, Math.max(14, w * .02)));
    const tc = document.createElement('canvas'); tc.width = mh; tc.height = mh; const t = tc.getContext('2d'); t.scale(mh / 22, mh / 22);
    t.fillStyle = 'rgba(2,2,3,.92)'; t.fillRect(0, 0, 22, 22);
    t.fillStyle = 'rgba(40,41,46,.95)';
    t.beginPath(); t.moveTo(3, 2); t.lineTo(11, 11); t.lineTo(3, 20); t.lineTo(7, 20); t.lineTo(15, 11); t.lineTo(7, 2); t.fill();
    tread = ctx.createPattern(tc, 'repeat');
  };
  resize(); addEventListener('resize', resize);

  const clamp = x => Math.min(Math.max(x, 0), 1);
  const brake = t => 1 - Math.pow(1 - clamp(t), 4);      // hard braking
  const accel = t => Math.pow(clamp(t), 2.6);              // launch
  const smoke = [];
  const puff = (x, y, s, n) => { for (let i = 0; i < n; i++) smoke.push({ x: x + (Math.random() - .5) * 18 * s, y: y + (Math.random() - .5) * 8 * s, r: (16 + Math.random() * 22) * s, vx: (Math.random() - .7) * 40, vy: -12 - Math.random() * 26, life: 0, max: 1.1 + Math.random() * .9 }); };

  // horizontal offset (screen px) of a piece at time t, plus its speed
  const startOff = () => -(w * .62 + LW * sc * .5);
  const posAt = (p, t) => {
    let x = startOff() * (1 - brake((t - p.delay) / p.dur));
    if (t > p.launch) x += (w * 1.3) * accel((t - p.launch) / .7);
    return x;
  };
  const markY = () => oy + (LH / 2) * sc + mh * 1.6;
  const t0 = performance.now();
  let last = 0;
  const frame = now => {
    if (intro.classList.contains('gone')) return;
    const t = (now - t0) / 1000, dt = Math.min(t - last, .05); last = t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(asphalt, 0, 0, w, h);
    const my = markY();
    // braking marks: from where the brakes bite to where the piece stops
    ctx.save(); ctx.fillStyle = tread;
    whites.forEach(p => {
      const u = (t - p.delay) / p.dur; if (u < .3) return;
      const x = posAt(p, Math.min(t, p.launch));
      const from = startOff() * (1 - brake(.3)) + p.minX * sc, to = x + (p.minX * .6 + p.maxX * .4) * sc;
      ctx.globalAlpha = .6 + .4 * clamp((u - .3) * 3);
      ctx.save(); ctx.translate(0, my + ((p.k % 3) - 1) * mh * .45); ctx.beginPath();
      const L = ox + from, R = ox + to;
      ctx.rect(L, -mh / 2, Math.max(0, R - L), mh); ctx.clip();
      ctx.fillRect(L, -mh / 2, R - L, mh);
      ctx.restore();
    });
    // launch: burnout streak to the right
    if (t > D.launch) {
      const u = clamp((t - D.launch) / .7);
      ctx.globalAlpha = .85; const L = ox + whites[0].minX * sc;
      ctx.save(); ctx.translate(0, my + mh * 1.25); ctx.fillRect(L, -mh / 2, (w - L + 40) * u, mh); ctx.restore();
    }
    ctx.restore();
    // smoke
    smoke.forEach(s => { s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += 34 * dt; });
    for (let i = smoke.length - 1; i >= 0; i--) if (smoke[i].life > smoke[i].max) smoke.splice(i, 1);
    smoke.forEach(s => {
      const a = .12 * Math.sin(Math.PI * s.life / s.max);
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      g.addColorStop(0, `rgba(190,192,198,${a})`); g.addColorStop(1, 'rgba(190,192,198,0)');
      ctx.fillStyle = g; ctx.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    });
    // pieces
    const sheenU = clamp((t - D.sheen) / .9);
    parts.forEach(p => {
      if (t < p.delay) return;
      let dx = 0, dy = 0, vel = 0;
      if (p.lime) {
        const u = clamp((t - p.delay) / p.dur);
        const b = u < 1 ? (1 - Math.pow(1 - u, 3)) : 1;
        dy = -(h * .7) * (1 - b) + (u > .6 ? Math.sin((u - .6) / .4 * Math.PI) * -10 * sc * 6 * (1 - u) : 0);
        if (t > p.launch) { const a = accel((t - p.launch) / .7); dx = w * 1.3 * a; dy -= h * .25 * a; vel = 30 * a; }
        if (!p.landed && u >= 1) { p.landed = 1; puff(ox + (p.minX + p.maxX) / 2 * sc, oy + p.maxY * sc, sc * 3, 6); }
      } else {
        dx = posAt(p, t); vel = (posAt(p, t) - posAt(p, t - 1 / 60));
        const u = (t - p.delay) / p.dur;
        if (u > .32 && u < .8 && Math.random() < .5) puff(ox + dx + p.minX * sc, my - mh * .2, sc * 3, 1);
        if (t > p.launch && t < p.launch + .25 && Math.random() < .4) puff(ox + dx + p.minX * sc, my, sc * 3.4, 1);
      }
      const skew = Math.max(-.35, Math.min(.35, -vel / 160));
      const draw = (alpha, off) => {
        ctx.save(); ctx.globalAlpha = alpha;
        ctx.translate(ox + dx - off, oy + dy); ctx.transform(1, 0, skew, 1, 0, 0); ctx.scale(sc, sc);
        if (p.lime) { ctx.fillStyle = '#adde00'; }
        else { const g = ctx.createLinearGradient(0, -LH / 2, 0, LH / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9ccd4'); ctx.fillStyle = g; }
        ctx.fill(p.path);
        if (sheenU > 0 && sheenU < 1 && off === 0) {
          const sx = -LW / 2 + (LW * 1.4) * sheenU - LW * .2;
          const g = ctx.createLinearGradient(sx - 260, 0, sx + 260, 0);
          g.addColorStop(0, 'rgba(173,222,0,0)'); g.addColorStop(.5, p.lime ? 'rgba(255,255,255,.75)' : 'rgba(173,222,0,.85)'); g.addColorStop(1, 'rgba(173,222,0,0)');
          ctx.fillStyle = g; ctx.fill(p.path);
        }
        ctx.restore();
      };
      const sp = Math.abs(vel);
      if (sp > 2) for (let i = 4; i >= 1; i--) draw(.16 / i * Math.min(1, sp / 12), Math.sign(vel) * sp * i * 1.6);
      draw(1, 0);
    });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
