/* Rivela · intro (una volta per sessione, circa 2,4 s, si salta con un clic o un tasto)
   1. Su fondo bordeaux le lettere di "Rivela" salgono una a una da una maschera
   2. Una linea sottile si riempie con il contatore 000 → 100
   3. Il nome esce verso l'alto e il pannello si apre dal centro, rivelando la pagina */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const key = 'rivela-intro-seen';
  try {
    const replay = sessionStorage.getItem('rivela-intro-replay');
    sessionStorage.removeItem('rivela-intro-replay');
    if (sessionStorage.getItem(key) && !replay) return;
    sessionStorage.setItem(key, '1');
  } catch (e) {}

  const T = { letters: 120, count: [350, 1750], out: 1850, open: 2050, end: 3050 };
  window.rivelaIntroOpen = T.open;

  const intro = document.createElement('div');
  intro.className = 'rivela-intro';
  intro.setAttribute('aria-hidden', 'true');
  const word = 'Rivela';
  intro.innerHTML = `
    <div class="ri-panel ri-top"></div><div class="ri-panel ri-bottom"></div>
    <div class="ri-center">
      <div class="ri-word">${[...word].map((l, i) => `<span class="ri-mask"><span class="ri-l" style="--i:${i}">${l}</span></span>`).join('')}</div>
      <p class="ri-tag"><span>Comunicazione · Design · IA</span></p>
    </div>
    <div class="ri-foot"><span class="ri-line"><i></i></span><span class="ri-num">000</span></div>`;
  document.body.prepend(intro);
  document.documentElement.classList.add('ri-lock');

  const num = intro.querySelector('.ri-num');
  const fill = intro.querySelector('.ri-line i');
  const ease = t => 1 - Math.pow(1 - t, 3);
  let start = performance.now(), raf;
  const frame = now => {
    const t = now - start;
    if (t > T.letters) intro.classList.add('is-in');
    const c = ease(Math.min(1, Math.max(0, (t - T.count[0]) / (T.count[1] - T.count[0]))));
    num.textContent = String(Math.round(c * 100)).padStart(3, '0');
    fill.style.transform = `scaleX(${c})`;
    if (t > T.out) intro.classList.add('is-out');
    if (t > T.open) { intro.classList.add('is-open'); document.documentElement.classList.remove('ri-lock'); }
    if (t > T.end) { intro.remove(); return; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  const skip = () => {
    const t = performance.now() - start;
    if (t < T.out) { start = performance.now() - T.out; window.rivelaIntroSkipped = true; window.dispatchEvent(new Event('rivela-intro-skip')); }
  };
  intro.addEventListener('click', skip);
  window.addEventListener('keydown', skip, { once: true });
})();
