/* Rivela opening, once per browsing session (about 5 s, skippable):
   1. what we make flashes through a small window  2. the window opens  3. a spotlight finds the name
   4. the slogan: "Il tuo valore, finalmente visibile." with "visibile" coming into focus  5. the light opens onto the site */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const key = 'rivela-intro-seen';
  try {
    const replay = sessionStorage.getItem('rivela-intro-replay');
    sessionStorage.removeItem('rivela-intro-replay');
    if (sessionStorage.getItem(key) && !replay) return;
    sessionStorage.setItem(key, '1');
  } catch (e) {}
  const U = id => id.startsWith('images/') ? id : `https://images.unsplash.com/${id}?w=1600&q=70&auto=format&fit=crop`;
  const shots = [
    ['images/portfolio/adattivia.webp', 'Siti web'],
    ['photo-1758691736483-5f600b509962', 'Presentazioni'],
    ['photo-1790345835845-bda0548978b2', 'Dossier'],
    ['photo-1614963326505-843868e1d83a', 'Video con IA']
  ];
  const intro = document.createElement('div');
  intro.className = 'rivela-intro';
  intro.setAttribute('aria-hidden', 'true');
  intro.innerHTML = `
    <div class="ri-dark"></div>
    <div class="ri-frame">${shots.map(([id], i) => `<img src="${U(id)}" alt="" class="${i ? '' : 'is-on'}">`).join('')}<i class="ri-tint"></i></div>
    <div class="ri-labels">${shots.map(([, l], i) => `<span class="${i ? '' : 'is-on'}">${l}</span>`).join('')}</div>
    <span class="ri-index"><b>01</b> / 04</span>
    <div class="ri-ghost">Rivela</div><div class="ri-beam"></div><div class="ri-word">Rivela</div>
    <div class="ri-slogan"><span class="ri-s1"><span>Il tuo valore,</span></span><span class="ri-s2"><em>finalmente visibile.</em></span></div>
    <button class="ri-skip" type="button" tabindex="-1">Salta</button>`;
  document.body.prepend(intro);
  document.documentElement.classList.add('ri-lock');
  const set = (k, v) => intro.style.setProperty(k, v);
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const vmin = () => Math.min(innerWidth, innerHeight) / 100;
  const imgs = [...intro.querySelectorAll('.ri-frame img')], labels = [...intro.querySelectorAll('.ri-labels span')], idx = intro.querySelector('.ri-index b');
  const T = { cut: 420, cuts: 4, expand: 1900, sweep: [2350, 3200], back: [3200, 3650], slogan: 3500, open: [4900, 5700] };
  window.rivelaIntroOpen = T.open[0];
  let start = performance.now(), shown = 0, raf;
  const frame = now => {
    const t = now - start;
    const n = Math.min(T.cuts - 1, Math.floor(Math.max(0, t - 250) / T.cut));
    if (n !== shown) { imgs[shown].classList.remove('is-on'); labels[shown].classList.remove('is-on'); imgs[n].classList.add('is-on'); labels[n].classList.add('is-on'); idx.textContent = String(n + 1).padStart(2, '0'); shown = n; }
    if (t > 120) intro.classList.add('is-framing');
    if (t > T.expand) intro.classList.add('is-wide');
    let x = -20, y = 50, r = 0;
    if (t >= T.sweep[0] && t < T.sweep[1]) { const p = ease((t - T.sweep[0]) / (T.sweep[1] - T.sweep[0])); x = lerp(-15, 108, p); y = 48 - Math.sin(p * Math.PI) * 8; r = 15; }
    else if (t >= T.sweep[1] && t < T.back[1]) { const p = ease((t - T.back[0]) / (T.back[1] - T.back[0])); x = lerp(108, 50, p); y = 48; r = lerp(15, 50, p); }
    else if (t >= T.back[1]) { x = 50; y = 48; r = 50; }
    set('--lx', `${x}%`); set('--ly', `${y}%`); set('--lr', `${(r * vmin()).toFixed(1)}px`);
    if (t > T.slogan) intro.classList.add('is-slogan');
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
  const skip = () => { const t = performance.now() - start; if (t < T.open[0]) { start = performance.now() - T.open[0]; intro.classList.add('is-wide', 'is-slogan'); window.rivelaIntroSkipped = true; window.dispatchEvent(new Event('rivela-intro-skip')); } };
  intro.addEventListener('click', skip);
  window.addEventListener('keydown', skip, { once: true });
})();
