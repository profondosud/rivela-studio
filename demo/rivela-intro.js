/* Rivela opening: once per browsing session. Counter, letter-by-letter mark, then the screen opens. */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const key = 'rivela-intro-seen';
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) {}
  const intro = document.createElement('div');
  intro.className = 'rivela-intro';
  intro.setAttribute('aria-hidden', 'true');
  const letters = 'RIVELA'.split('').map((l, i) => `<span class="ri-l" style="--i:${i}"><span>${l}</span></span>`).join('');
  intro.innerHTML = `
    <div class="ri-panel ri-top"></div><div class="ri-panel ri-bottom"></div>
    <div class="ri-ui">
      <span class="ri-corner ri-tl">Rivela · Studio</span>
      <span class="ri-corner ri-tr">Comunicazione · Design · IA</span>
      <div class="ri-center"><div class="ri-word">${letters}</div><i class="ri-rule"></i><span class="ri-tag">Il tuo valore, finalmente visibile.</span></div>
      <span class="ri-corner ri-bl">IT · EN · ES</span>
      <span class="ri-corner ri-br"><b class="ri-count">000</b></span>
    </div>`;
  document.body.prepend(intro);
  document.documentElement.classList.add('ri-lock');
  const count = intro.querySelector('.ri-count');
  const start = performance.now(), dur = 1700;
  const tick = now => {
    const t = Math.min(1, (now - start) / dur);
    count.textContent = String(Math.round(100 * (1 - Math.pow(1 - t, 3)))).padStart(3, '0');
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  let done = false;
  const open = () => {
    if (done) return; done = true;
    intro.classList.add('is-open');
    document.documentElement.classList.remove('ri-lock');
    setTimeout(() => intro.remove(), 1300);
  };
  setTimeout(open, 2200);
  intro.addEventListener('click', open);
  window.addEventListener('keydown', open, { once: true });
})();
