/* SWITCH UP intro: under a floodlight on real asphalt, the pieces of the real logo arrive at speed
   and brake hard into place, laying a rubber skid mark and smoke; a light runs over the logo,
   then the pieces launch away and the page opens. Once per session; clicking the logo replays it. */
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

  const D = { arrive: .35, tag: 1.95, sheen: 2.05, launch: 3.35, end: 4.1 };
  let finished = false, started = false, t0 = 0;
  const timers = [];
  const finish = () => {
    if (finished) return; finished = true;
    timers.forEach(clearTimeout);
    intro.classList.add('out');
    document.documentElement.classList.remove('swi-lock');
    endEvt();
    setTimeout(() => intro.classList.add('gone'), 900);
  };
  intro.querySelector('.swi-skip')?.addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); }, { once: true });
  timers.push(setTimeout(finish, 9000));   // safety net if images never load

  const base = (document.currentScript?.src || location.href).replace(/[^/]*$/, '') + 'images/';
  const load = n => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = base + n; });
  const SP = {"w": 2400, "h": 474, "p": [{"c": "white", "x": 5, "y": 172, "w": 784, "h": 296, "sx": 0}, {"c": "white", "x": 735, "y": 172, "w": 141, "h": 286, "sx": 786}, {"c": "white", "x": 885, "y": 171, "w": 290, "h": 291, "sx": 929}, {"c": "white", "x": 1124, "y": 171, "w": 330, "h": 291, "sx": 1221}, {"c": "white", "x": 1416, "y": 172, "w": 358, "h": 289, "sx": 1553}, {"c": "white", "x": 1757, "y": 237, "w": 313, "h": 224, "sx": 1913}, {"c": "lime", "x": 1910, "y": 5, "w": 206, "h": 290, "sx": 2228}, {"c": "white", "x": 2055, "y": 171, "w": 340, "h": 294, "sx": 2436}]};
  const canvas = intro.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const layer = document.createElement('canvas'), lctx = layer.getContext('2d');

  Promise.all(['intro-logo.webp', 'intro-asphalt.jpg', 'intro-skid.webp', 'intro-smoke.webp'].map(load)).then(([sheet, asphaltImg, skid, smokeImg]) => {
    if (finished) return;
    const LW = SP.w, LH = SP.h;
    const parts = SP.p.map(p => ({ ...p, lime: p.c === 'lime' }));
    const whites = parts.filter(p => !p.lime), arrow = parts.find(p => p.lime);
    whites.forEach((p, i) => { p.delay = D.arrive + i * .045; p.launch = D.launch + (whites.length - 1 - i) * .035; });
    arrow.delay = D.arrive + .42; arrow.launch = D.launch - .05;

    let w, h, dpr, sc, ox, oy, mh, grain, asphalt;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
      canvas.width = layer.width = Math.round(w * dpr); canvas.height = layer.height = Math.round(h * dpr);
      sc = Math.min(w * (w < 700 ? .86 : .58), 1050) / LW; ox = w / 2; oy = h * .42;
      mh = Math.max(16, Math.min(44, LH * sc * .3));
      asphalt = ctx.createPattern(asphaltImg, 'repeat');
      // film grain tile
      const g = document.createElement('canvas'); g.width = g.height = 160; const gx = g.getContext('2d'), d = gx.createImageData(160, 160);
      for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 14; }
      gx.putImageData(d, 0, 0); grain = ctx.createPattern(g, 'repeat');
    };
    resize(); addEventListener('resize', resize);

    const clamp = x => Math.min(Math.max(x, 0), 1);
    const brake = u => { u = clamp(u); return 1 - Math.pow(1 - u, 3.2); };
    const accel = u => Math.pow(clamp(u), 2.4);
    const startOff = () => -(w * .75 + LW * sc * .6);
    const xAt = (p, t) => {
      let x = startOff() * (1 - brake((t - p.delay) / 1.05));
      if (t > p.launch) x += w * 1.6 * accel((t - p.launch) / .75);
      return x;
    };
    const smoke = [];
    const puff = (x, y, size, vx, n) => { for (let i = 0; i < n; i++) smoke.push({ x: x + (Math.random() - .5) * size * .4, y: y + (Math.random() - .5) * size * .2, s: size * (.6 + Math.random() * .6), vx: vx * (.5 + Math.random() * .6), vy: -(8 + Math.random() * 22), rot: Math.random() * 6.3, vr: (Math.random() - .5) * .6, life: 0, max: 1.6 + Math.random() * 1.2, a: .1 + Math.random() * .1 }); };

    intro.classList.add('gl');
    started = true; t0 = performance.now();
    timers.push(setTimeout(() => intro.classList.add('tag'), D.tag * 1000));
    timers.push(setTimeout(finish, D.end * 1000));
    let last = 0;
    const frame = now => {
      if (intro.classList.contains('gone')) return;
      const t = (now - t0) / 1000, dt = Math.min(t - last, .05); last = t;
      const zoom = 1 + .035 * (1 - Math.pow(1 - clamp(t / 3.4), 2));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.translate(ox, oy); ctx.scale(zoom, zoom); ctx.translate(-ox, -oy);
      // asphalt
      ctx.fillStyle = asphalt; ctx.save(); ctx.scale(.5, .5); ctx.fillRect(-w * .2, -h * .2, w * 2.4, h * 2.4); ctx.restore();
      const myL = oy + LH * sc * .5 + mh * .9;
      // skid marks laid while braking (main + fainter twin)
      const lead = whites[whites.length - 1], rear = whites[0];
      const bt = clamp((t - rear.delay - .28) / .8);
      if (bt > 0) {
        const L = ox - LW * sc * .5 - w * .32, R = ox + xAt(rear, Math.min(t, rear.launch)) + (rear.x - LW / 2) * sc + (lead.x + lead.w - rear.x) * sc * .92;
        ctx.save(); ctx.beginPath(); ctx.rect(L, 0, Math.max(0, R - L), h * 2); ctx.clip();
        ctx.globalAlpha = .95; ctx.drawImage(skid, L, myL - mh / 2, ox + LW * sc * .46 - L, mh);
        ctx.globalAlpha = .45; ctx.drawImage(skid, L + w * .08, myL + mh * .55, ox + LW * sc * .3 - L - w * .08, mh * .55);
        ctx.restore();
      }
      if (t > D.launch) {   // burnout streak as it launches
        const u = clamp((t - D.launch) / .7), L = ox - LW * sc * .2;
        ctx.save(); ctx.globalAlpha = .9; ctx.beginPath(); ctx.rect(L, 0, (w - L + 60) * accel(u * 1.3) + 1, h * 2); ctx.clip();
        ctx.translate(L + (w - L + 60), myL - mh * .1); ctx.scale(-1, 1); ctx.drawImage(skid, 0, -mh / 2, w - L + 60, mh); ctx.restore();
      }
      // floodlight from above + vignette, switching on at the start
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const on = clamp(t / .5) * (t < .5 ? (.75 + .25 * Math.sin(t * 60)) : 1);
      const R = Math.max(w, h);
      const vg = ctx.createRadialGradient(w / 2, h * .38, R * .08, w / 2, h * .42, R * .78);
      vg.addColorStop(0, `rgba(0,0,0,${.95 * (1 - on)})`); vg.addColorStop(.5, `rgba(0,0,0,${.45 + .5 * (1 - on)})`); vg.addColorStop(1, 'rgba(0,0,0,.96)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
      const lg = ctx.createRadialGradient(w / 2, h * .5, 0, w / 2, h * .5, R * .42);
      lg.addColorStop(0, `rgba(255,248,232,${.16 * on})`); lg.addColorStop(1, 'rgba(255,248,232,0)');
      ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over'; ctx.restore();
      // logo layer: pieces with motion blur + soft cast shadow
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, layer.width, layer.height);
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sheenU = clamp((t - D.sheen) / 1.1);
      parts.forEach(p => {
        if (t < p.delay - .2) return;
        let dx = xAt(p, t), dy = 0;
        const v = (xAt(p, t) - xAt(p, t - 1 / 60)) * 60;   // px/s
        const shutter = Math.abs(v) / 60 * 1.1;             // blur length ~ 1.1 frame
        const X = ox + (p.x - LW / 2) * sc, Y = oy + (p.y - LH / 2) * sc + dy;
        const n = Math.min(18, Math.ceil(shutter / 3));
        if (n > 1) {
          for (let i = 0; i < n; i++) { lctx.globalAlpha = 1.6 / n; lctx.drawImage(sheet, p.sx, 0, p.w, p.h, X + dx - Math.sign(v) * shutter * i / n, Y, p.w * sc, p.h * sc); }
        } else { lctx.globalAlpha = 1; lctx.drawImage(sheet, p.sx, 0, p.w, p.h, X + dx, Y, p.w * sc, p.h * sc); }
        // smoke from braking / launching tyres
        const u = (t - p.delay) / 1.05;
        if (u > .3 && u < .9 && Math.random() < .2) puff(X + dx + p.w * sc * .2, myL - mh * .2, mh * 3, -40, 1);
        if (t > p.launch && t < p.launch + .35 && Math.random() < .55) puff(X + dx, myL - mh * .3, mh * 3.6, -90, 1);
      });
      lctx.globalAlpha = 1;
      if (sheenU > 0 && sheenU < 1) {   // light running over the logo
        const sx = ox - LW * sc * .7 + LW * sc * 1.4 * sheenU, bw = LW * sc * .14;
        const g = lctx.createLinearGradient(sx - bw, 0, sx + bw, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(173,222,0,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        lctx.globalCompositeOperation = 'source-atop'; lctx.fillStyle = g; lctx.fillRect(0, 0, w, h); lctx.globalCompositeOperation = 'source-over';
      }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.translate(ox * dpr, oy * dpr); ctx.scale(zoom, zoom); ctx.translate(-ox * dpr, -oy * dpr);
      ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 28 * dpr; ctx.shadowOffsetY = 14 * dpr;
      ctx.globalAlpha = .35 + .65 * clamp(t / .5); ctx.drawImage(layer, 0, 0); ctx.restore();
      // smoke
      for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.life += dt; if (s.life > s.max) { smoke.splice(i, 1); continue; } s.x += s.vx * dt; s.vx *= .985; s.y += s.vy * dt; s.s += 38 * dt; s.rot += s.vr * dt;
        ctx.save(); ctx.globalAlpha = s.a * Math.sin(Math.PI * Math.min(1, s.life / s.max)); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.drawImage(smokeImg, -s.s / 2, -s.s / 2, s.s, s.s); ctx.restore(); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.save(); ctx.translate(Math.random() * 160, Math.random() * 160); ctx.fillStyle = grain; ctx.fillRect(-160, -160, w + 320, h + 320); ctx.restore();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }).catch(finish);
})();
