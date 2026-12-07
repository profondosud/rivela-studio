/* SWITCH UP motion layer */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('sw-js');
  try { if (sessionStorage.getItem('sw-nav')) { sessionStorage.removeItem('sw-nav'); root.classList.add('sw-arriving'); setTimeout(() => root.classList.remove('sw-arriving'), 1100); } } catch (e) {}

  // progress + nav hide
  const bar = document.createElement('div'); bar.className = 'sw-progress'; document.body.appendChild(bar);
  const nav = document.getElementById('nav');
  let lastY = scrollY, tk = false;
  const par = [...document.querySelectorAll('[data-sw-speed]')];
  const whyImg = document.querySelector('.sw-why-bg img');
  const onScroll = () => {
    tk = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--sw-progress', max > 0 ? (y / max).toFixed(4) : 0);
    const menuOpen = document.querySelector('.mobile-menu-toggle[aria-expanded="true"]');
    if (nav && !menuOpen) { if (y > 300 && y > lastY + 4) nav.classList.add('sw-hide'); else if (y < lastY - 4 || y < 300) nav.classList.remove('sw-hide'); }
    lastY = y;
    if (!reduce) {
      par.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const c = r.top + r.height / 2 - innerHeight / 2; el.style.setProperty('--sw-sp', `${Math.max(-40, Math.min(40, c * -parseFloat(el.dataset.swSpeed))).toFixed(1)}px`); });
      if (whyImg) { const r = whyImg.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) whyImg.style.setProperty('--sw-par', `${((r.top + r.height / 2 - innerHeight / 2) * -0.12).toFixed(1)}px`); }
    }
  };
  addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // reveal for the paddock photos
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  const grid = document.querySelector('.sw-paddock-grid');
  if (grid) { const gio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { grid.querySelectorAll('.sw-ph').forEach(f => f.classList.add('in')); gio.disconnect(); } }), { threshold: .2 }); gio.observe(grid); }

  // strip: duplicate items for a seamless loop
  const track = document.querySelector('.sw-strip-track');
  if (track && !reduce) [...track.children].forEach(c => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); track.appendChild(d); });


  // logo: back home and the intro plays again
  document.querySelectorAll('a.nav-logo, .f-brand a, footer a[href="index.html"]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('sw-intro-replay', '1'); sessionStorage.removeItem('sw-nav'); } catch (err) {}
    location.href = new URL('index.html', location.href).href;
  }, true));

  // curtain between pages
  if (!reduce) {
    const curtain = document.createElement('div');
    curtain.className = 'sw-curtain'; curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = '<img src="https://switchup-agency.it/images/logo-switchup-hd.png" alt="">';
    document.body.appendChild(curtain);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (a.target && a.target !== '_self') return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname) return;
      e.preventDefault();
      try { sessionStorage.setItem('sw-nav', '1'); } catch (err) {}
      curtain.classList.add('is-in');
      setTimeout(() => { location.href = url.href; }, 600);
    });
    addEventListener('pageshow', e => { if (e.persisted) curtain.classList.remove('is-in'); });
  }
})();
