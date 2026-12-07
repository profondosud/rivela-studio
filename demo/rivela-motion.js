/* Rivela motion layer: reveals, hero, rotator, marquee, counters, magnetic buttons, tilt, timeline, FAQ. */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('rv-js', 'rv-ready');
  const isHome = document.body.classList.contains('home');
  if (!isHome) document.body.classList.add('rv-inner');



  /* Logo: always takes you home and replays the intro */
  document.querySelectorAll('a.brand').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    try { sessionStorage.setItem('rivela-intro-replay', '1'); sessionStorage.removeItem('rv-nav'); } catch (err) {}
    const home = new URL('index.html', location.href);
    const lang = new URL(location.href).searchParams.get('lang');
    if (lang) home.searchParams.set('lang', lang);
    location.href = home.href;
  }, true));

  /* Page transitions: a bordeaux curtain carrying the brand rises over the page, then lifts on arrival */
  try { if (sessionStorage.getItem('rv-nav')) { sessionStorage.removeItem('rv-nav'); setTimeout(() => root.classList.remove('rv-arriving'), 1200); } } catch (e) {}
  if (!reduce) {
    const curtain = document.createElement('div');
    curtain.className = 'rv-curtain'; curtain.setAttribute('aria-hidden', 'true');
    curtain.innerHTML = '<span>Rivela</span>';
    document.body.appendChild(curtain);
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.hash) return;
      e.preventDefault();
      try { sessionStorage.setItem('rv-nav', '1'); } catch (err) {}
      curtain.classList.add('is-in');
      setTimeout(() => { location.href = url.href; }, 620);
    });
    window.addEventListener('pageshow', e => { if (e.persisted) curtain.classList.remove('is-in'); });
  }

  /* Inner pages: opt existing blocks into the motion system */
  if (!isHome) {
    const revealSel = '.compact-heading,.section-kicker,.process-heading,.service-price-link,.illustration-note,.pricing-note,.benefits-intro,.benefits-board,.project-launch-copy,.brief-cta .btn,.contact-compact .wrap>*,.page-hero .wrap>*';
    document.querySelectorAll(revealSel).forEach(el => el.setAttribute('data-reveal', ''));
    document.querySelectorAll('.offer-grid,.portfolio-grid,.pricing-grid,.process-track,.benefits-outcomes').forEach(el => el.setAttribute('data-reveal-group', ''));
    document.querySelectorAll('.portfolio-preview').forEach(el => el.setAttribute('data-tilt', ''));
    document.querySelectorAll('.price-card,.offer,.benefits-outcome').forEach(el => el.setAttribute('data-spotlight', ''));
  }
  document.querySelectorAll('.btn').forEach(el => el.setAttribute('data-magnetic', ''));

  /* Scroll progress + header behaviour */
  const bar = document.createElement('div');
  bar.className = 'rv-progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  const header = document.querySelector('.header');
  let lastY = window.scrollY, ticking = false;
  const timeline = document.querySelector('[data-timeline]');
  const steps = timeline ? [...timeline.querySelectorAll('.rv-step')] : [];
  function onScroll() {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--rv-progress', max > 0 ? (y / max).toFixed(4) : 0);
    if (header && !document.body.classList.contains('menu-open')) {
      header.classList.toggle('rv-header-scrolled', y > 20);
      const hide = y > 260 && y > lastY + 4;
      const show = y < lastY - 4 || y < 260;
      if (hide) header.classList.add('rv-header-hidden');
      else if (show) header.classList.remove('rv-header-hidden');
    }
    lastY = y;
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const mid = innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      timeline.style.setProperty('--rv-line', p.toFixed(4));
      steps.forEach(s => s.classList.toggle('rv-lit', s.getBoundingClientRect().top < mid));
    }
  }
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* Reveal on scroll */
  const revealIO = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); revealIO.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }) : null;
  document.querySelectorAll('[data-reveal]').forEach(el => revealIO ? revealIO.observe(el) : el.classList.add('is-in'));
  document.querySelectorAll('[data-reveal-group]').forEach(group => {
    [...group.children].forEach((child, i) => {
      child.style.setProperty('--rv-delay', `${Math.min(i, 6) * 110}ms`);
      revealIO ? revealIO.observe(child) : child.classList.add('is-in');
    });
  });

  /* Process track on "Come funziona" */
  const track = document.querySelectorAll('.process-track>li');
  if (track.length && revealIO) {
    const litIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('rv-lit', e.isIntersecting)), { rootMargin: '-30% 0px -30% 0px' });
    track.forEach(li => litIO.observe(li));
  }

  /* Hero entrance (waits for the opening animation if it is playing) */
  const hero = document.querySelector('.rv-hero');
  if (hero) {
    const introPlaying = !!document.querySelector('.rivela-intro');
    window.addEventListener('rivela-intro-skip', () => setTimeout(() => hero.classList.add('is-ready'), 700), { once: true });
    setTimeout(() => hero.classList.add('is-ready'), reduce ? 0 : introPlaying ? (window.rivelaIntroOpen || 2600) + 100 : 120);
    const rotator = hero.querySelector('[data-rotator]');
    if (rotator && !reduce) {
      const items = [...rotator.children];
      let index = 0;
      setTimeout(() => setInterval(() => {
        if (document.hidden) return;
        const current = items[index];
        index = (index + 1) % items.length;
        current.classList.remove('is-active'); current.classList.add('is-leaving');
        items[index].classList.remove('is-leaving'); items[index].classList.add('is-active');
        setTimeout(() => current.classList.remove('is-leaving'), 800);
        hero.dispatchEvent(new CustomEvent('rv-rotate', { detail: index }));
      }, 4200), introPlaying ? (window.rivelaIntroOpen || 2600) + 1000 : 900);
    }
    if (finePointer && !reduce) {
      const screens = [...hero.querySelectorAll('[data-depth]')];
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        hero.style.setProperty('--rv-sx', `${(x * 100).toFixed(1)}%`);
        hero.style.setProperty('--rv-sy', `${(y * 100).toFixed(1)}%`);
        screens.forEach(s => { const d = +s.dataset.depth; s.style.setProperty('--rv-px', `${((x - .5) * -d).toFixed(1)}px`); s.style.setProperty('--rv-py', `${((y - .5) * -d).toFixed(1)}px`); });
      });
      hero.addEventListener('pointerleave', () => screens.forEach(s => { s.style.setProperty('--rv-px', '0px'); s.style.setProperty('--rv-py', '0px'); }));
    }
  }


  /* Reveal hero: photos follow the rotating word, a light follows the cursor */
  const rh = document.querySelector('[data-reveal-hero]');
  if (rh) {
    const layers = [...rh.querySelectorAll('.rv-photos')].map(l => [...l.querySelectorAll('.rv-photo')]);
    const counter = rh.querySelector('[data-counter]');
    const dots = [...rh.querySelectorAll('.rv-progress-dots i')];
    rh.addEventListener('rv-rotate', e => {
      const i = e.detail;
      layers.forEach(list => list.forEach((img, k) => { if (k === i && img.loading === 'lazy') img.loading = 'eager'; img.classList.toggle('is-active', k === i); }));
      if (counter) counter.textContent = String(i + 1).padStart(2, '0');
      dots.forEach((d, k) => { d.classList.remove('is-active'); if (k === i) { void d.offsetWidth; d.classList.add('is-active'); } });
    });
    // warm up the next photos once the page has loaded
    window.addEventListener('load', () => setTimeout(() => layers.forEach(list => list.forEach(img => { img.loading = 'eager'; })), 1200));
    const introPlaying = !!document.querySelector('.rivela-intro');
    let tx = introPlaying ? .5 : .68, ty = introPlaying ? .5 : .48, cx = tx, cy = ty, active = false, raf = 0;
    const driftFrom = performance.now() + (introPlaying ? (window.rivelaIntroOpen || 2600) + 1600 : 0);
    const baseR = () => Math.max(150, Math.min(innerWidth, innerHeight) * (innerWidth < 700 ? .28 : .24));
    const open = () => { rh.style.setProperty('--rv-r', `${Math.round(baseR() * 1.9)}px`); setTimeout(() => rh.style.setProperty('--rv-r', `${Math.round(baseR())}px`), 1700); };
    window.addEventListener('rivela-intro-skip', () => setTimeout(open, 650), { once: true });
    setTimeout(open, reduce ? 0 : introPlaying ? (window.rivelaIntroOpen || 2600) + 50 : 400);
    const loop = t => {
      if (!active && !reduce && t > driftFrom) { tx = .62 + Math.sin(t / 2600) * .2; ty = .5 + Math.cos(t / 3400) * .18; }
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      rh.style.setProperty('--rv-x', `${(cx * 100).toFixed(2)}%`);
      rh.style.setProperty('--rv-y', `${(cy * 100).toFixed(2)}%`);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(es => es.forEach(e => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(loop); }));
    io.observe(rh);
    if (finePointer) {
      rh.addEventListener('pointermove', e => { const r = rh.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; active = true; });
      rh.addEventListener('pointerleave', () => { active = false; });
    }
  }

  /* Giant word + photo bands: scroll-linked */
  const big = document.querySelector('[data-manifesto]');
  const bigSteps = big ? [...big.querySelectorAll('.rv-mf-part')] : [];
  const bands = [...document.querySelectorAll('.rv-photo-band>img')];
  if ((big || bands.length) && !reduce) {
    let tk = false;
    const update = () => {
      tk = false;
      if (big) {
        const r = big.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
        const n = Math.round(p * 1.15 * bigSteps.length);
        bigSteps.forEach((s, i) => s.classList.toggle('is-on', i < n));
        big.classList.toggle('is-done', n >= bigSteps.length);
      }
      bands.forEach(img => { const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; img.style.setProperty('--rv-par', `${(c * -70).toFixed(1)}px`); });
    };
    window.addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }


  /* Photo heroes and photo sections: entrance + a light that reveals the colour photo */
  document.querySelectorAll('.rv-photo-hero').forEach(sec => setTimeout(() => sec.classList.add('is-ready'), reduce ? 0 : 150));
  document.querySelectorAll('[data-spot-reveal]').forEach(sec => {
    let tx = .7, ty = .45, cx = tx, cy = ty, active = false, raf = 0, opened = false;
    const radius = () => Math.max(130, Math.min(innerWidth, sec.offsetHeight) * (innerWidth < 700 ? .3 : .26));
    const loop = t => {
      if (!active && !reduce) { tx = .6 + Math.sin(t / 2800 + 1) * .22; ty = .5 + Math.cos(t / 3600) * .2; }
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      sec.style.setProperty('--rv-x', `${(cx * 100).toFixed(2)}%`);
      sec.style.setProperty('--rv-y', `${(cy * 100).toFixed(2)}%`);
      raf = requestAnimationFrame(loop);
    };
    new IntersectionObserver(es => es.forEach(e => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      if (!opened) { opened = true; sec.style.setProperty('--rv-r', `${Math.round(radius() * 1.8)}px`); setTimeout(() => sec.style.setProperty('--rv-r', `${Math.round(radius())}px`), 1500); }
      if (!reduce) raf = requestAnimationFrame(loop);
    }), { threshold: .2 }).observe(sec);
    if (finePointer) {
      sec.addEventListener('pointermove', e => { const r = sec.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; active = true; });
      sec.addEventListener('pointerleave', () => { active = false; });
    }
  });

  /* Layered parallax (collage) */
  const speedEls = [...document.querySelectorAll('[data-speed]')];
  if (speedEls.length && !reduce) {
    let tk2 = false;
    const par = () => { tk2 = false; speedEls.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const c = r.top + r.height / 2 - innerHeight / 2; el.style.setProperty('--rv-sp', `${Math.max(-36, Math.min(36, c * -parseFloat(el.dataset.speed))).toFixed(1)}px`); }); };
    window.addEventListener('scroll', () => { if (!tk2) { tk2 = true; requestAnimationFrame(par); } }, { passive: true });
    par();
  }

  /* Gallery: arrows, drag to scroll, colour on the card in view */
  document.querySelectorAll('[data-gallery]').forEach(track => {
    const sec = track.closest('section');
    const step = () => (track.querySelector('.rv-shot')?.offsetWidth || 400) + 22;
    sec?.querySelector('[data-gallery-prev]')?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
    sec?.querySelector('[data-gallery-next]')?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior: 'smooth' }); } if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior: 'smooth' }); } });
    let down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
    window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); } track.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('is-dragging'); });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; } }, true);
    track.addEventListener('dragstart', e => e.preventDefault());
    if ('IntersectionObserver' in window) {
      const cio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('is-centered', e.intersectionRatio > .75)), { root: track, threshold: [0, .75, 1] });
      track.querySelectorAll('.rv-shot').forEach(s => cio.observe(s));
    }
  });


  /* Servizi scrollytelling */
  const storyItems = [...document.querySelectorAll('[data-story-item]')];
  if (storyItems.length) {
    const frames = [...document.querySelectorAll('[data-story-frame]')];
    const count = document.querySelector('[data-story-count]');
    const barWrap = document.querySelector('.rv-story-bar');
    let current = 0;
    const activate = i => {
      if (i === current && storyItems[i].classList.contains('is-active')) return;
      frames.forEach((f, k) => { f.classList.toggle('was-active', k === current && k !== i); f.classList.toggle('is-active', k === i); });
      storyItems.forEach((it, k) => it.classList.toggle('is-active', k === i));
      storyItems[i].classList.add('was-seen');
      current = i;
      if (count) count.textContent = String(i + 1).padStart(2, '0');
      if (barWrap) barWrap.style.setProperty('--rv-story', ((i + 1) / storyItems.length).toFixed(3));
      frames.forEach(f => f.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; }));
    };
    const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) activate(+e.target.dataset.storyItem); }), { rootMargin: '-45% 0px -45% 0px' });
    storyItems.forEach(it => sio.observe(it));
  }


  /* Vantaggi panels */
  const benefits = document.querySelectorAll('[data-benefit]');
  if (benefits.length) {
    if (!('IntersectionObserver' in window) || reduce) benefits.forEach(b => b.classList.add('is-in'));
    else { const bio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); bio.unobserve(e.target); } }), { threshold: .25 }); benefits.forEach(b => bio.observe(b)); }
  }


  /* Contact: service chips drive the (hidden) select used by the form logic */
  document.querySelectorAll('[data-service-chips]').forEach(group => {
    const select = group.closest('form')?.querySelector('select[name="service"]');
    if (!select) return;
    const chips = [...group.querySelectorAll('[data-value]')];
    const sync = () => chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.value === select.value)));
    chips.forEach(c => c.addEventListener('click', () => { select.value = c.dataset.value; select.dispatchEvent(new Event('change', { bubbles: true })); sync(); }));
    select.addEventListener('change', sync);
    window.addEventListener('pageshow', () => setTimeout(sync, 0));
    sync();
  });


  /* Home welcome: photo grows from a card to full screen */
  const wl = document.querySelector('[data-welcome]');
  if (wl && !reduce) {
    const start = () => innerWidth <= 900 ? [56, 5, 5, 5, 20] : [16, 5, 16, 54, 26];
    let tk3 = false;
    const upd = () => {
      tk3 = false;
      const r = wl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const g = Math.min(1, p / .72), e = 1 - Math.pow(1 - g, 3);
      const [t, ri, b, l, rad] = start();
      wl.style.setProperty('--wl-t', `${(t * (1 - e)).toFixed(2)}%`);
      wl.style.setProperty('--wl-r', `${(ri * (1 - e)).toFixed(2)}%`);
      wl.style.setProperty('--wl-b', `${(b * (1 - e)).toFixed(2)}%`);
      wl.style.setProperty('--wl-l', `${(l * (1 - e)).toFixed(2)}%`);
      wl.style.setProperty('--wl-rad', `${(rad * (1 - e)).toFixed(1)}px`);
      wl.style.setProperty('--wl-p', p.toFixed(4));
    };
    window.addEventListener('scroll', () => { if (!tk3) { tk3 = true; requestAnimationFrame(upd); } }, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* Marquee: duplicate content for a seamless loop */
  if (!reduce) document.querySelectorAll('[data-marquee]').forEach(track => { [...track.children].forEach(c => track.appendChild(c.cloneNode(true))); });

  /* Counters */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && revealIO && !reduce) {
    const countIO = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, target = +el.dataset.count, start = performance.now(), dur = 1500;
      const step = now => { const t = Math.min(1, (now - start) / dur); el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))); if (t < 1) requestAnimationFrame(step); };
      el.textContent = '0'; requestAnimationFrame(step);
    }), { threshold: 0.6 });
    counters.forEach(c => countIO.observe(c));
  }

  if (false) {
    /* Magnetic buttons, tilt and card spotlight: retired for a calmer, more professional feel */
    document.querySelectorAll('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.classList.add('rv-magnet-active');
        el.style.transform = `translate(${(dx * 0.22).toFixed(1)}px, ${(dy * 0.32).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.classList.remove('rv-magnet-active'); el.style.transform = ''; });
    });
    /* Tilt */
    document.querySelectorAll('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.classList.add('rv-tilting');
        el.style.setProperty('--rv-ry', `${(x * 7).toFixed(2)}deg`);
        el.style.setProperty('--rv-rx', `${(y * -7).toFixed(2)}deg`);
      });
      el.addEventListener('pointerleave', () => { el.classList.remove('rv-tilting'); el.style.setProperty('--rv-rx', '0deg'); el.style.setProperty('--rv-ry', '0deg'); });
    });
    /* Spotlight */
    document.querySelectorAll('[data-spotlight]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--rv-mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--rv-my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* FAQ: smooth open and close */
  document.querySelectorAll('.rv-faq-item').forEach(item => {
    const summary = item.querySelector('summary'), body = item.querySelector('.rv-faq-body');
    if (!summary || !body || reduce || !body.animate) return;
    summary.addEventListener('click', e => {
      e.preventDefault();
      if (item.dataset.animating) return;
      item.dataset.animating = '1';
      if (item.open) {
        const a = body.animate([{ height: `${body.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
        a.onfinish = () => { item.open = false; delete item.dataset.animating; };
      } else {
        item.open = true;
        const h = body.offsetHeight;
        const a = body.animate([{ height: '0px', opacity: 0 }, { height: `${h}px`, opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
        a.onfinish = () => { delete item.dataset.animating; };
      }
    });
  });
})();
