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

  // Scroll-linked depth for the story panels. The hero is excluded because
  // hero.js owns its scroll fade and 3D rig.
  document.querySelectorAll('main .scene[data-scene]:not(#top) > .panel').forEach((panel) => {
    const section = panel.closest('section');
    if (!section) return;
    animate(panel, {
      translateY: [18, -18],
      rotateX: [1.2, -1.2],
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
})();
