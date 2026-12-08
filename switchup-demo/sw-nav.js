/* SWITCH UP racing menu: start lights come on, go out, and the timing tower slides in */
(() => {
  const root = document.documentElement;
  const header = document.getElementById('nav');
  const btn = document.querySelector('.swn-burger');
  const menu = document.getElementById('swn-menu');
  if (!header || !btn || !menu) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lights = [...menu.querySelectorAll('.swn-lights-row b')];
  const photos = [...menu.querySelectorAll('.swn-photo img')];
  const caption = menu.querySelector('.swn-photo figcaption');
  const items = [...menu.querySelectorAll('.swn-item')];
  let open = false, timers = [];
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  const show = i => {
    photos.forEach((p, k) => p.classList.toggle('on', k === i));
    if (caption && photos[i]) caption.textContent = photos[i].dataset.cap || '';
  };

  const openMenu = (byKey) => {
    if (open) return; open = true; clear();
    root.classList.remove('swn-closing'); root.classList.add('swn-open');
    btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', btn.dataset.close || 'Chiudi il menu');
    menu.setAttribute('aria-hidden', 'false');
    const cur = Math.max(0, items.findIndex(a => a.classList.contains('is-current'))); show(cur);
    lights.forEach(l => l.className = '');
    if (reduce) { root.classList.add('swn-ready'); lights.forEach(l => l.className = 'go'); }
    else {
      lights.forEach((l, i) => at(260 + i * 85, () => l.className = 'on'));
      at(260 + lights.length * 85 + 140, () => { lights.forEach(l => l.className = 'go'); root.classList.add('swn-ready'); });
      at(260 + lights.length * 85 + 700, () => lights.forEach(l => l.className = ''));
    }
    if (byKey) at(reduce ? 0 : 450, () => items[cur]?.focus({ preventScroll: true }));
  };
  const closeMenu = (then) => {
    if (!open) { then && then(); return; } open = false; clear();
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', btn.dataset.open || 'Apri il menu');
    menu.setAttribute('aria-hidden', 'true');
    root.classList.remove('swn-ready');
    if (reduce) { root.classList.remove('swn-open'); then && then(); btn.focus({ preventScroll: true }); return; }
    root.classList.add('swn-closing');
    at(560, () => { root.classList.remove('swn-open', 'swn-closing'); then && then(); });
    btn.focus({ preventScroll: true });
  };

  btn.addEventListener('click', e => open ? closeMenu() : openMenu(e.detail === 0));
  addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(); }
    if (e.key === 'Tab') {   // keep focus inside the header + menu while open
      const f = [...header.querySelectorAll('a,button'), ...menu.querySelectorAll('a,button')].filter(x => x.offsetParent !== null);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  items.forEach((a, i) => {
    a.addEventListener('mouseenter', () => show(i));
    a.addEventListener('focus', () => show(i));
    a.addEventListener('click', e => {
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname && url.hash) {   // same page: close, then glide to the section
        e.preventDefault();
        const target = document.querySelector(url.hash);
        closeMenu(() => { target?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', url.hash); });
      } else if (open) { root.classList.remove('swn-ready'); }   // other page: the page curtain takes over
    });
  });
  menu.querySelectorAll('[data-open-contact], .swn-contact a').forEach(el => el.addEventListener('click', () => { if (el.matches('[data-open-contact]')) closeMenu(); }));

  // header: solid once you scroll
  const onScroll = () => header.classList.toggle('s', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
