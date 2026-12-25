/* site-motion.js — anime.js motion for the whole static portfolio.
   Uses the documented v5 patterns: animate() + stagger() for staggered reveals
   and onScroll() for scroll-synchronised panel depth. */
(() => {
  const A = window.anime;
  const fallback = (els) => els.forEach((el) => el.classList.add('on'));

  if (!A || !A.animate || !A.utils || !A.stagger) {
    window.__portfolioReveal = fallback;
    return;
  }

  const { animate, onScroll, stagger, utils } = A;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.getElementById('top');

  // Keep the CSS reveal gate as a no-JS / reduced-motion fallback.
  if (reduced || !onScroll) {
    window.__portfolioReveal = fallback;
    return;
  }

  const clearMotionStyles = (els) => {
    els.forEach((el) => {
      el.style.opacity = '';
      el.style.transform = '';
      el.style.transition = '';
    });
  };

  // Called by script.js's IntersectionObserver with the elements entering view.
  window.__portfolioReveal = (targets) => {
    const items = (Array.isArray(targets) ? targets : [targets]).filter(Boolean);
    if (!items.length) return;

    const siteItems = [];
    items.forEach((el) => {
      // The hero has its own dedicated entrance sequence in hero-motion.js.
      if (hero && hero.contains(el)) {
        el.classList.add('on');
        return;
      }
      if (!el.classList.contains('on')) siteItems.push(el);
    });
    if (!siteItems.length) return;

    // Group by section so a heading, copy block and cards reveal as one phrase.
    const groups = new Map();
    siteItems.forEach((el) => {
      const key = el.closest('section, footer, header') || document.body;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    });

    groups.forEach((els) => {
      els.forEach((el) => {
        el.style.transition = 'none';
        el.classList.add('on');
      });
      utils.set(els, { opacity: 0, translateY: 18 });
      animate(els, {
        opacity: [0, 1],
        translateY: [18, 0],
        duration: 820,
        delay: stagger(70, { start: 40 }),
        ease: 'out(3)',
        onComplete: () => clearMotionStyles(els)
      });
    });
  };

  // Scroll-linked depth for the story panels (starts at 0 to avoid initial CLS).
  document.querySelectorAll('main .scene[data-scene]:not(#top) > .panel').forEach((panel) => {
    const section = panel.closest('section');
    if (!section) return;
    animate(panel, {
      translateY: [0, -16],
      duration: 1000,
      ease: 'linear',
      autoplay: onScroll({
        target: section,
        enter: 'top bottom',
        leave: 'bottom top',
        sync: true
      })
    });
  });

  // Studio Size x Anime.js: tactile spring press feedback on primary controls
  const pressEase = typeof A.spring === 'function'
    ? A.spring({ stiffness: 460, damping: 28, mass: 0.7 })
    : 'out(3)';

  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.plate-btn, .explode-btn, .sheet-cta, .xp-filters button');
    if (!btn) return;
    animate(btn, { scale: [1, 0.97], duration: 140, ease: 'out(2)' });
  });

  document.addEventListener('pointerup', (e) => {
    const btn = e.target.closest('.plate-btn, .explode-btn, .sheet-cta, .xp-filters button');
    if (!btn) return;
    animate(btn, { scale: 1, duration: 280, ease: pressEase });
  });

  // Staggered chapter grid reveals for timeline, bento cards, and index tiles
  const chapterGrids = [
    '#experience .timeline li',
    '#about .kp > div',
    '#about .stk-box',
    '#interests .card',
    '#also .idx li',
    '#also .cert-item'
  ];

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      const batch = [];
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        batch.push(entry.target);
      });
      if (!batch.length) return;
      utils.set(batch, { opacity: 0, translateY: 16 });
      animate(batch, {
        opacity: [0, 1],
        translateY: [16, 0],
        duration: 620,
        delay: stagger(45),
        ease: 'out(3)',
        onComplete: () => clearMotionStyles(batch)
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });

    chapterGrids.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => io.observe(el));
    });
  }

  // Animated staggered cards when #also archive drawer opens
  const alsoToggle = document.getElementById('also-archive-toggle');
  if (alsoToggle) {
    alsoToggle.addEventListener('toggle', () => {
      const label = alsoToggle.querySelector('summary em');
      if (label) label.textContent = alsoToggle.open ? 'Collapse ▴' : 'Expand ▾';
      if (!alsoToggle.open) return;
      const items = [...alsoToggle.querySelectorAll('.also-more-grid li, .toolkit-cat')];
      if (!items.length) return;
      utils.set(items, { opacity: 0, translateY: 14 });
      animate(items, {
        opacity: [0, 1],
        translateY: [14, 0],
        duration: 520,
        delay: stagger(35),
        ease: 'out(3)',
        onComplete: () => clearMotionStyles(items)
      });
    });
  }
})();
