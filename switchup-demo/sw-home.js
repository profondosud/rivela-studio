/* SWITCH UP — home interactions: reveals, hero slideshow, chapter indicator, parallax, lap, project preview */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* reveals: lines, fades, image wipes, counters */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    e.target.querySelectorAll?.('[data-count]').forEach(count);
    if (e.target.matches('[data-count]')) count(e.target);
  }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  const count = el => {
    if (el.dataset.done) return; el.dataset.done = 1;
    const to = +el.dataset.count, sup = el.querySelector('sup')?.outerHTML || '';
    if (reduce) { el.innerHTML = to + sup; return; }
    const t0 = performance.now();
    const step = now => { const p = Math.min((now - t0) / 1300, 1); el.innerHTML = Math.round((1 - Math.pow(1 - p, 3)) * to) + sup; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  document.querySelectorAll('.rv,.fx,.img-rev,.pillar,.stats').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

  /* hero: reveal after the intro, then a slow slideshow of our riders */
  const hero = document.querySelector('.hero');
  let heroDone = false;
  const heroIn = () => { if (heroDone) return; heroDone = true; hero?.classList.add('in'); hero?.querySelectorAll('.fx').forEach(f => f.classList.add('in')); startShow(); };
  addEventListener('sw-intro-end', heroIn);
  const introEl = document.getElementById('intro');
  if (!introEl || introEl.classList.contains('gone')) requestAnimationFrame(heroIn);
  setTimeout(heroIn, 7000);
  const slides = [...document.querySelectorAll('.hero-media img')];
  const dots = [...document.querySelectorAll('.hero-dots i')];
  const credit = document.querySelector('.hero-credit span');
  let cur = 0, showTimer;
  const go = i => {
    slides.forEach((s, k) => s.classList.toggle('on', k === i));
    dots.forEach((d, k) => { d.classList.remove('on'); if (k === i) { void d.offsetWidth; d.classList.add('on'); } });
    if (credit) credit.textContent = slides[i]?.dataset.who || '';
    cur = i;
  };
  const startShow = () => {
    if (!slides.length) return; go(0);
    if (reduce || slides.length < 2) return;
    clearInterval(showTimer);
    showTimer = setInterval(() => { if (!document.hidden) go((cur + 1) % slides.length); }, 5500);
  };

  /* chapter indicator: P2 · CHI SIAMO */
  const ind = document.querySelector('.chind');
  const chaps = [...document.querySelectorAll('[data-chap]')];
  if (ind && chaps.length) {
    const pos = ind.querySelector('b'), name = ind.querySelector('span');
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      pos.textContent = 'P' + el.dataset.chapN;
      name.textContent = el.querySelector('[data-chap-name]')?.textContent || el.dataset.chap;
    }), { rootMargin: '-45% 0px -50% 0px' });
    chaps.forEach(c => cio.observe(c));
  }

  /* scroll-linked: parallax photos, lap progress, indicator visibility */
  const par = [...document.querySelectorAll('.why-bg img,.svc>img,.end>img')];
  const lap = document.querySelector('.lap'), lapBar = document.querySelector('.lap-track i'), sectors = [...document.querySelectorAll('.sector')];
  let tick = false;
  const onScroll = () => {
    tick = false;
    const vh = innerHeight;
    ind?.classList.toggle('on', scrollY > vh * .6);
    const ft = document.querySelector('.foot'); if (ind && ft) ind.classList.toggle('off', ft.getBoundingClientRect().top < vh - 40);
    if (!reduce) par.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      img.style.setProperty('--py', ((r.top + r.height / 2 - vh / 2) * -0.08).toFixed(1) + 'px');
    });
    if (lap && lapBar) {
      const r = lap.getBoundingClientRect();
      const p = Math.min(Math.max((vh * .75 - r.top) / (r.height * .9), 0), 1);
      lapBar.parentElement.style.setProperty('--lap', p.toFixed(3));
      sectors.forEach((s, i) => s.classList.toggle('hit', p >= i / sectors.length + .02));
    }
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();

  /* projects: a preview of the site follows the pointer */
  const peek = document.querySelector('.peek');
  if (peek && matchMedia('(hover:hover)').matches) {
    const pimg = peek.querySelector('img');
    let x = 0, y = 0, px = 0, py = 0, raf = 0;
    const loop = () => { px += (x - px) * .16; py += (y - py) * .16; peek.style.left = px + 'px'; peek.style.top = py + 'px'; raf = Math.abs(x - px) + Math.abs(y - py) > .5 ? requestAnimationFrame(loop) : 0; };
    document.querySelectorAll('.prj[data-peek]').forEach(a => {
      a.addEventListener('mouseenter', e => { pimg.src = a.dataset.peek; x = px = e.clientX; y = py = e.clientY; peek.classList.add('on'); });
      a.addEventListener('mouseleave', () => peek.classList.remove('on'));
      a.addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(loop); });
    });
  }

  /* in-page links glide */
  document.querySelectorAll('a[href^="#"]:not(.swn-item)').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));
})();
