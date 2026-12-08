/* SWITCH UP intro: the real logo arrives at speed and brakes hard onto lit asphalt,
   laying a tyre-tread skid mark and smoke; the slogan appears and the page fades in.
   The logo moves as one GPU layer; the canvas only draws the skid mark and the smoke.
   Once per session; clicking the logo in the nav replays it. */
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

  const D = { arrive: .3, brake: 1.2, sheen: 1.7, tag: 1.85, out: 3.9 };
  let finished = false;
  const timers = [];
  const finish = () => {
    if (finished) return; finished = true;
    timers.forEach(clearTimeout);
    intro.classList.add('out');
    document.documentElement.classList.remove('swi-lock');
    endEvt();
    setTimeout(() => intro.classList.add('gone'), 950);
  };
  intro.querySelector('.swi-skip')?.addEventListener('click', finish);
  addEventListener('keydown', e => { if (e.key === 'Escape') finish(); }, { once: true });
  timers.push(setTimeout(finish, 8000));   // safety net

  const car = intro.querySelector('.swi-car'), sharp = intro.querySelector('.swi-sharp'), blur = intro.querySelector('.swi-bl');
  const canvas = intro.querySelector('canvas'), ctx = canvas.getContext('2d');
  const dir = (document.currentScript?.src || location.href).replace(/[^/]*$/, '') + 'images/';
  const ready = i => new Promise(ok => { if (i.complete && i.naturalWidth) return ok(i); i.addEventListener('load', () => ok(i), { once: true }); i.addEventListener('error', () => ok(i), { once: true }); });
  const img = n => { const i = new Image(); i.src = dir + n; return ready(i); };
  const all = Promise.all([img('intro-skid.webp'), img('intro-smoke.webp'), ready(sharp), ready(blur)]);
  const wait = new Promise(ok => setTimeout(ok, 2500));   // never hold the page hostage

  Promise.race([all, wait]).then(() => all).then(([skid, puffImg]) => {
    if (finished) return;
    let w, h, lw, lh, cx, cy, mh, my;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      lw = Math.min(w * (w < 700 ? .86 : .58), 1050); lh = lw * 594 / 2815; cx = w / 2; cy = h * .42;
      mh = Math.max(20, Math.min(56, lh * .34)); my = cy + lh / 2 + mh * 1.05;
    };
    resize(); addEventListener('resize', resize);
    const clamp = x => Math.min(Math.max(x, 0), 1);
    const ease = u => 1 - Math.pow(1 - clamp(u), 3.4);     // hard braking
    const startOff = () => -(w / 2 + lw * .75);
    const dxAt = t => startOff() * (1 - ease((t - D.arrive) / D.brake));
    const smoke = [];
    const puff = (x, y, size, n, vx) => { for (let i = 0; i < n && smoke.length < 46; i++) smoke.push({ x: x + (Math.random() - .5) * size * .5, y: y + (Math.random() - .5) * size * .15, s: size * (.55 + Math.random() * .5), vx: vx * (.4 + Math.random() * .7), vy: -(6 + Math.random() * 16), r: Math.random() * 6.3, vr: (Math.random() - .5) * .5, life: 0, max: 1.8 + Math.random() * 1.4, a: .1 + Math.random() * .08 }); };

    timers.push(setTimeout(() => intro.classList.add('sheen'), D.sheen * 1000));
    timers.push(setTimeout(() => intro.classList.add('tag'), D.tag * 1000));
    timers.push(setTimeout(finish, D.out * 1000));
    intro.classList.add('go');
    const t0 = performance.now(); let last = 0, settled = false;
    const frame = now => {
      if (finished && intro.classList.contains('gone')) return;
      const t = (now - t0) / 1000, dt = Math.min(t - last, .05); last = t;
      const dx = dxAt(t), v = Math.abs(dx - dxAt(t - .016)) / .016;   // px/s
      car.style.transform = `translate3d(${dx.toFixed(2)}px,0,0)`;
      const b = clamp(v / 2600);
      blur.style.opacity = b.toFixed(3); sharp.style.opacity = (1 - b * .9).toFixed(3);
      ctx.clearRect(0, 0, w, h);
      // tyre mark: texture laid over its final span, revealed up to the wheel
      const u = (t - D.arrive) / D.brake;
      if (u > .18) {
        const L = cx - lw * .5 - w * .28, end = cx + lw * .42, R = Math.min(end, end + dx);
        ctx.save(); ctx.beginPath(); ctx.rect(L, my - mh, Math.max(0, R - L), mh * 2); ctx.clip();
        ctx.globalAlpha = .95; ctx.drawImage(skid, L, my - mh / 2, end - L, mh);
        ctx.restore();
        if (u < 1 && Math.random() < .55) puff(R - mh * .3, my - mh * .25, mh * 3.4, 1, -50);
      }
      if (!settled && u >= 1) { settled = true; puff(cx + lw * .42, my - mh * .3, mh * 4, 7, -25); }
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i]; s.life += dt; if (s.life > s.max) { smoke.splice(i, 1); continue; }
        s.x += s.vx * dt; s.vx *= .97; s.y += s.vy * dt; s.s += 30 * dt; s.r += s.vr * dt;
        ctx.save(); ctx.globalAlpha = s.a * Math.sin(Math.PI * s.life / s.max); ctx.translate(s.x, s.y); ctx.rotate(s.r);
        ctx.drawImage(puffImg, -s.s / 2, -s.s / 2, s.s, s.s); ctx.restore();
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }).catch(finish);
})();
