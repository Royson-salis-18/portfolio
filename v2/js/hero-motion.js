/* hero-motion.js — anime.js v5 entrance + interactivity for the desktop hero.
   Uses the documented createTimeline(), createSpring(), splitText(), svg.createDrawable()
   and onScroll() APIs. Presentation only: tilt, scroll and the 3D canvas stay in hero.js. */
(() => {
  const A = window.anime;
  if (!A || typeof A.animate !== 'function' || !A.utils) return;

  const { animate, createTimeline, spring, splitText, svg, stagger, utils, onScroll } = A;
  if (typeof createTimeline !== 'function') return;

  const hero = document.getElementById('top');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const q = (selector) => Array.from(hero.querySelectorAll(selector));
  const touched = new Set();

  // Release the CSS reveal gate and stop CSS transitions from fighting anime.js.
  // Hidden detail (display:none) is skipped so the entrance only moves what is seen.
  const prep = (elements, initial) => {
    const list = (Array.isArray(elements) ? elements : [elements])
      .filter((el) => el && el.getClientRects().length);
    list.forEach((el) => {
      el.classList.add('on');
      el.style.transition = 'none';
      touched.add(el);
    });
    if (initial && list.length) utils.set(list, initial);
    return list;
  };

  const release = () => {
    touched.forEach((el) => { el.style.transition = ''; });
  };

  // ---- Intro entrance ----
  const intro = prep(q('.kicker, #pron, h1'), { opacity: 0, translateY: 18 });

  // Enhanced splitText for the lede: split into words with clip wrap
  const ledeEl = hero.querySelector('.lede');
  let ledeWords = [];
  if (ledeEl && typeof splitText === 'function') {
    prep([ledeEl]);
    try {
      const split = splitText(ledeEl, { words: { wrap: 'clip' } });
      ledeWords = Array.from(split.words || []);
    } catch (_) {
      ledeWords = [];
    }
  }
  if (!ledeWords.length && ledeEl) ledeWords = prep([ledeEl], { opacity: 0, translateY: 16 });
  if (ledeWords.length) utils.set(ledeWords, { opacity: 0, translateY: 16 });

  // Facts block
  const facts = prep(q('.facts dt, .facts dd'), { opacity: 0, translateY: 8 });
  // Links: scroll-notice + hero-ver-row
  const links = prep(q('.scroll-notice, .hero-ver-row'), { opacity: 0, translateY: 10 });
  // Blueprint heading + title
  const sheetHead = prep(q('.bp-head, .bp-title'), { opacity: 0, translateY: 10 });
  // Pins
  const pins = prep(q('.bp-pin'), { opacity: 0, translateY: 8 });
  // Service rows
  const rows = prep(q('.svc-row'), { opacity: 0, translateX: -12 });
  // Metric cells
  const cells = prep(q('.stat-cell'), { opacity: 0, scale: 0.92 });
  // Tail: CTA, quick links, version button
  const tail = prep(q('.sheet-cta, .bp-links a, .tb-ver'), { opacity: 0, translateY: 8 });

  // ---- Blueprint wireframe draw animation using svg.createDrawable ----
  let frame = [];
  if (typeof svg?.createDrawable === 'function') {
    frame = q('.panel-wire-frame path').flatMap((path) => svg.createDrawable(path));
  } else if (typeof createDrawable === 'function') {
    frame = q('.panel-wire-frame path').flatMap((path) => createDrawable(path));
  }

  // ---- onScroll depth for hero artifact panel (excluded from site-motion) ----
  const heroPanels = hero.querySelectorAll('.panel');
  heroPanels.forEach((panel) => {
    if (typeof onScroll === 'function') {
      animate(panel, {
        translateY: [18, -18],
        rotateX: [1.2, -1.2],
        duration: 1000,
        ease: 'linear',
        autoplay: onScroll({
          target: panel.parentElement || hero,
          enter: 'top bottom',
          leave: 'bottom top',
          sync: true
        })
      });
    }
  });

  // ---- Spring-enhanced CTA & interaction ----
  const cta = hero.querySelector('.sheet-cta');
  if (cta) {
    const springIn = typeof spring === 'function' ? spring({ bounce: 0.5 }) : 'outBack(1.4)';
    const springOut = typeof spring === 'function' ? spring({ bounce: 0.2 }) : 'out(3)';
    cta.addEventListener('pointerenter', () => {
      animate(cta, { scale: 1.03, translateY: -3, ease: springIn });
    });
    cta.addEventListener('pointerleave', () => {
      animate(cta, { scale: 1, translateY: 0, ease: springOut });
    });
    cta.addEventListener('pointerdown', () => {
      animate(cta, { scale: 0.97, ease: springOut });
    });
  }

  // ---- Pin hover reveals specs (lightweight, no layout shift) ----
  const pinWrappers = hero.querySelectorAll('.bp-pin');
  pinWrappers.forEach((pin, i) => {
    pin.addEventListener('pointerenter', () => {
      // Show the corresponding spec line softly
      const specs = hero.querySelectorAll('.bp-specs .bp-dl dd');
      if (specs[i]) {
        animate(specs[i], { opacity: 0.6, translateY: -4, duration: 200, easing: 'out(3)' });
      }
    });
    pin.addEventListener('pointerleave', () => {
      const specs = hero.querySelectorAll('.bp-specs .bp-dl dd');
      if (specs[i]) {
        animate(specs[i], { opacity: 1, translateY: 0, duration: 200, easing: 'out(3)' });
      }
    });
  });

  // ---- Timeline: orchestrate the whole hero entrance ----
  try {
    const tl = createTimeline({
      defaults: { duration: 760, ease: 'out(3)' },
      onComplete: release
    });

    // 1) Wireframe stroke draw (if available)
    if (frame.length) {
      tl.set(frame, { draw: '0 0' }, 0)
        .add(frame, {
          draw: ['0 0', '0 1'],
          duration: 1250,
          delay: stagger(80, { from: 'start' }),
          ease: 'inOut(2)'
        }, 0);
    }

    // 2) Intro characters
    tl.add(intro, {
      opacity: [0, 1],
      translateY: [18, 0],
      delay: stagger(90, { start: 60 })
    }, 60);

    // 3) Lede words
    if (ledeWords.length) {
      tl.add(ledeWords, {
        opacity: [0, 1],
        translateY: [16, 0],
        duration: 700,
        delay: stagger(16, { start: 180 })
      }, 150);
    }

    // 4) Facts
    tl.add(facts, {
      opacity: [0, 1],
      translateY: [8, 0],
      duration: 640,
      delay: stagger(45, { start: 320 })
    }, 320);

    // 5) Links (scroll notice + version row)
    tl.add(links, {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 620,
      delay: stagger(70, { start: 500 })
    }, 500);

    // 6) Blueprint heading + title
    tl.add(sheetHead, {
      opacity: [0, 1],
      translateY: [10, 0],
      delay: stagger(100, { start: 180 })
    }, 180);

    // 7) Pins
    tl.add(pins, {
      opacity: [0, 1],
      translateY: [8, 0],
      duration: 580,
      delay: stagger(110, { start: 420 })
    }, 420);

    // 8) Service rows
    tl.add(rows, {
      opacity: [0, 1],
      translateX: [-12, 0],
      delay: stagger(100, { start: 560 })
    }, 560);

    // 9) Metric cells
    tl.add(cells, {
      opacity: [0, 1],
      scale: [0.92, 1],
      duration: 620,
      delay: stagger(80, { start: 700 })
    }, 700);

    // 10) Tail: CTA + quick links + version
    tl.add(tail, {
      opacity: [0, 1],
      translateY: [8, 0],
      duration: 620,
      delay: stagger(45, { start: 820 })
    }, 820);
  } catch (_) {
    release();
  }

  // ---- Orbit reticle pulse after entrance ----
  const satellite = hero.querySelector('.orb-sat');
  if (satellite) {
    animate(satellite, {
      opacity: [1, 0.35, 1],
      duration: 2400,
      ease: 'inOut(2)',
      loop: true
    });
  }

  // ---- CTA spring physics (already defined above) ----
  // Kept for explicitness; pointer listeners above handle the states.

})();
