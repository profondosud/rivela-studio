/* Rivela · livello L2 (skill web-premium)
   Smooth scroll (Lenis) collegato a ScrollTrigger, titoli a righe mascherate, immagini a tendina con parallax,
   tilt 3D sulle card, bottoni magnetici solo sulle CTA principali, menu fullscreen animato.
   Se GSAP non si carica, il sito resta quello di rivela-motion.js: niente si rompe. */
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const root = document.documentElement;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EASE = 'expo.out';
  const EASE_INOUT = 'power4.inOut'; // stessa curva della tendina tra le pagine
  root.classList.add('rv-gsap');

  /* 0. Bottoni: il testo va in un'etichetta che "rotola" in hover (i nodi di testo restano gli stessi: le traduzioni funzionano) */
  document.querySelectorAll('.btn').forEach(btn => {
    if (btn.querySelector('.btn-label')) return;
    const label = document.createElement('span'); label.className = 'btn-label';
    const inner = document.createElement('span'); label.appendChild(inner);
    [...btn.childNodes].forEach(n => { if (!(n.nodeType === 1 && n.getAttribute('aria-hidden') === 'true')) inner.appendChild(n); });
    btn.prepend(label);
    if (!btn.querySelector('[aria-hidden="true"]') && (btn.matches('.rv-btn-big, .rv-submit') || btn.closest('.actions'))) {
      const arrow = document.createElement('span'); arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '→'; btn.appendChild(arrow);
    }
  });

  /* Menu: colonna laterale con i contatti */
  const menuInner = document.querySelector('.fullscreen-menu-inner');
  if (menuInner && !menuInner.querySelector('.menu-side')) {
    const side = document.createElement('div'); side.className = 'menu-side';
    side.innerHTML = '<div class="menu-aside"><small>Email</small><a href="mailto:rivelaastudio@gmail.com">rivelaastudio@gmail.com</a></div>' +
      '<div class="menu-aside"><small>Social</small><a href="https://wa.me/393802192386" target="_blank" rel="noopener noreferrer">WhatsApp</a><a href="https://www.instagram.com/rivelaastudio/" target="_blank" rel="noopener noreferrer">Instagram</a></div>';
    const sig = menuInner.querySelector('.menu-signature');
    if (sig) side.appendChild(sig);
    menuInner.appendChild(side);
  }

  /* 1. Smooth scroll ---------------------------------------------------------- */
  let lenis = null;
  if (!REDUCE && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: -100 }, smoothWheel: true });
    window.rivelaLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // fermo durante l'intro e con il menu aperto
    let wasLocked = false, keepY = 0;
    const sync = () => {
      const locked = root.classList.contains('ri-lock') || document.body.classList.contains('menu-open');
      if (locked === wasLocked) return;
      wasLocked = locked;
      if (locked) { keepY = lenis.scroll; lenis.stop(); }
      else { lenis.start(); lenis.scrollTo(keepY, { immediate: true, force: true }); }
    };
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    sync();
  }

  /* 2. Titoli a righe mascherate ------------------------------------------------
     Ogni riga (span / em già presenti) viene avvolta in una maschera. I nodi di testo restano gli stessi,
     così il cambio lingua continua a funzionare. */
  const lineTitles = [...document.querySelectorAll('.rv-title, .rv-final-title')];
  lineTitles.forEach(title => {
    [...title.children].forEach(child => {
      if (child.closest('.rv-mask')) return;
      const mask = document.createElement('span');
      mask.className = 'rv-mask';
      child.replaceWith(mask);
      mask.appendChild(child);
      child.classList.add('rv-mask-in');
    });
  });
  if (!REDUCE) {
    lineTitles.forEach(title => {
      const lines = title.querySelectorAll('.rv-mask-in');
      gsap.fromTo(lines, { yPercent: 110 }, {
        yPercent: 0, duration: 1.3, ease: EASE, stagger: 0.12,
        scrollTrigger: { trigger: title, start: 'top 88%', once: true }
      });
    });
  }

  /* 3. Immagini: tendina + parallax interno -------------------------------------- */
  if (!REDUCE) {
    const curtains = '.rv-collage figure, .rv-benefit-main, .rv-benefit-inset, .rv-case-media, .rv-step-photo, .rv-door';
    gsap.utils.toArray(curtains).forEach(box => {
      gsap.fromTo(box, { clipPath: 'inset(100% 0% 0% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: EASE, clearProps: 'clipPath',
        scrollTrigger: { trigger: box, start: 'top 90%', once: true }
      });
    });
    // parallax dentro la cornice: l'immagine scorre più lenta del riquadro
    gsap.utils.toArray('.rv-collage figure img, .rv-benefit-main img, .rv-case-media > img, .rv-wl-media img').forEach(img => {
      gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, {
        yPercent: 6, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    // livelli del collage a velocità diverse (data-speed)
    gsap.utils.toArray('[data-speed]').forEach(el => {
      const s = parseFloat(el.dataset.speed) || 0;
      gsap.fromTo(el, { y: () => s * innerHeight * 0.9 }, {
        y: () => -s * innerHeight * 0.9, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
      });
    });
    // fasce fotografiche a tutta larghezza
    gsap.utils.toArray('.rv-photo-band > img').forEach(img => {
      gsap.fromTo(img, { yPercent: -8 }, {
        yPercent: 8, ease: 'none',
        scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    // hero: il testo sale e sfuma mentre si scorre via
    const heroCopy = document.querySelector('.rv-hero-copy, .rv-photo-hero-inner');
    if (heroCopy) {
      gsap.to(heroCopy, {
        yPercent: -18, opacity: 0.2, ease: 'none',
        scrollTrigger: { trigger: heroCopy.closest('section'), start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  }

  /* 4. Micro-interazioni (solo mouse) --------------------------------------------- */
  if (FINE && !REDUCE) {
    // Bottoni magnetici: solo CTA principali
    const ctas = document.querySelectorAll('.rv-hero .actions .btn, .rv-final-actions .btn, .brief-cta .btn, .rv-submit');
    ctas.forEach(b => {
      b.classList.add('rv-magnetic');
      const xTo = gsap.quickTo(b, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      const yTo = gsap.quickTo(b, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });

    // Tilt 3D con riflesso di luce
    document.querySelectorAll('[data-tilt], .rv-door').forEach(card => {
      gsap.set(card, { transformPerspective: 1000, transformStyle: 'preserve-3d' });
      const glare = document.createElement('i');
      glare.className = 'rv-glare'; glare.setAttribute('aria-hidden', 'true');
      card.appendChild(glare);
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        rx(-y * 8); ry(x * 10);
        card.style.setProperty('--gx', `${(x + 0.5) * 100}%`);
        card.style.setProperty('--gy', `${(y + 0.5) * 100}%`);
      });
      card.addEventListener('pointerenter', () => card.classList.add('is-tilting'));
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        gsap.to(card, { rotationX: 0, rotationY: 0, duration: 1, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' });
      });
    });
  }

  /* 5. Menu fullscreen: si apre a cerchio dal bottone, voci a cascata ----------- */
  const menuBtn = document.querySelector('.menu');
  const panel = document.querySelector('.nav-links');
  if (menuBtn && panel && !REDUCE) {
    const items = panel.querySelectorAll('.menu-pages > a > span:nth-child(2)');
    const extras = panel.querySelectorAll('.menu-overline, .menu-side, .menu-index');
    const origin = () => {
      const r = menuBtn.getBoundingClientRect();
      return `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    };
    const openAnim = () => {
      gsap.killTweensOf([panel, items, extras]);
      gsap.timeline()
        .fromTo(panel, { clipPath: `circle(0px at ${origin()})` }, { clipPath: `circle(150% at ${origin()})`, duration: 1.1, ease: EASE_INOUT, clearProps: 'clipPath' })
        .fromTo(items, { yPercent: 115 }, { yPercent: 0, duration: 1, ease: EASE, stagger: 0.06 }, 0.35)
        .fromTo(extras, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out', stagger: 0.03 }, 0.6);
    };
    // apertura: il resto lo fa laip.js (hidden, inert, focus)
    new MutationObserver(() => { if (panel.classList.contains('open')) openAnim(); })
      .observe(panel, { attributes: true, attributeFilter: ['class'] });

    // chiusura animata quando si preme il bottone o Esc (non quando si sceglie una pagina: lì parte la tendina)
    let leaving = false, closing = false;
    panel.addEventListener('click', e => { if (e.target.closest('a')) leaving = true; }, true);
    menuBtn.addEventListener('click', e => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      if (!isOpen || leaving || closing) { closing = false; leaving = false; return; }
      e.stopImmediatePropagation();
      closing = true;
      gsap.killTweensOf([panel, items, extras]);
      gsap.timeline({ onComplete: () => { menuBtn.click(); gsap.set([panel, items, extras], { clearProps: 'all' }); } })
        .to(extras, { opacity: 0, duration: 0.25 }, 0)
        .to(items, { yPercent: -115, duration: 0.5, ease: 'power3.in', stagger: 0.03 }, 0)
        .to(panel, { clipPath: `circle(0px at ${origin()})`, duration: 0.8, ease: EASE_INOUT }, 0.2);
    }, true);
  }

  /* 6. Ricalcolo dopo caricamento di immagini e font --------------------------- */
  window.addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
