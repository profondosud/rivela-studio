/* Rivela opening, once per browsing session: a spotlight sweeps the dark, finds the name,
   then opens into the home page, where the same light keeps revealing the photos. */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const key = 'rivela-intro-seen';
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) {}
  const intro = document.createElement('div');
  intro.className = 'rivela-intro';
  intro.setAttribute('aria-hidden', 'true');
  intro.innerHTML = '<div class="ri-dark"></div><div class="ri-ghost">Rivela</div><div class="ri-beam"></div><div class="ri-word">Rivela</div><div class="ri-tag">Il tuo valore, finalmente visibile.</div><button class="ri-skip" type="button" tabindex="-1">Salta</button>';
  document.body.prepend(intro);
  document.documentElement.classList.add('ri-lock');
  const set = (k, v) => intro.style.setProperty(k, v);
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const vmin = () => Math.min(innerWidth, innerHeight) / 100;
  const T = { sweep: [150, 1500], back: [1500, 2150], hold: 2600, open: [2600, 3450] };
  let start = performance.now(), skipped = false, raf;
  const frame = now => {
    let t = now - start;
    if (skipped && t < T.open[0]) { start = now - T.open[0]; t = T.open[0]; }
    let x = -20, y = 50, r = 15;
    if (t < T.sweep[1]) {
      const p = ease(Math.max(0, (t - T.sweep[0]) / (T.sweep[1] - T.sweep[0])));
      x = lerp(-20, 112, p); y = 50 + Math.sin(p * Math.PI) * -9;
    } else if (t < T.back[1]) {
      const p = ease((t - T.back[0]) / (T.back[1] - T.back[0]));
      x = lerp(112, 50, p); y = 50; r = lerp(15, 48, p);
    } else { x = 50; y = 50; r = 48; }
    set('--lx', `${x}%`); set('--ly', `${y}%`); set('--lr', `${(r * vmin()).toFixed(1)}px`);
    if (t > 1850) intro.classList.add('is-named');
    if (t >= T.open[0]) {
      const p = ease(Math.min(1, (t - T.open[0]) / (T.open[1] - T.open[0])));
      set('--hr', `${(p * Math.hypot(innerWidth, innerHeight) * .62).toFixed(1)}px`);
      intro.classList.add('is-opening');
      document.documentElement.classList.remove('ri-lock');
    }
    if (t >= T.open[1]) { intro.remove(); return; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  const skip = () => { skipped = true; };
  intro.addEventListener('click', skip);
  window.addEventListener('keydown', skip, { once: true });
  window.rivelaIntroDuration = T.open[0];
})();
