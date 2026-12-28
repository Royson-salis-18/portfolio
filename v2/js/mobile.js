/* Mobile Portfolio Interactions (<= 820px) */
(() => {
  const root = document.getElementById('mobile-site');
  if (!root) return;

  // Inject subtle rotating orbital reticle SVG into mobile hero
  const hero = document.getElementById('mobile-home');
  if (hero && !hero.querySelector('.m-hero-reticle')) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'm-hero-reticle');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<circle cx="100" cy="100" r="88" fill="none" stroke="rgba(255,90,54,0.45)" stroke-width="1" stroke-dasharray="6 6"/><circle cx="100" cy="100" r="62" fill="none" stroke="rgba(56,189,248,0.35)" stroke-width="1"/><line x1="100" y1="4" x2="100" y2="196" stroke="rgba(255,255,255,0.12)" stroke-width="1"/><line x1="4" y1="100" x2="196" y2="100" stroke="rgba(255,255,255,0.12)" stroke-width="1"/><circle cx="100" cy="12" r="3" fill="#ff5a36"/><circle cx="162" cy="100" r="2.5" fill="#38bdf8"/>';
    hero.prepend(svg);
  }

  // Inject per-project technical schematic SVGs
  const SCHEMATICS = {
    map: '<path d="M18 27 H95 L135 14 H210 M95 27 L135 40 H210 M210 14 L265 27 L210 40" fill="none" stroke="#ff5a36" stroke-width="1.3"/><circle cx="18" cy="27" r="3.5" fill="#38bdf8"/><circle cx="95" cy="27" r="3.5" fill="#f4f4f2"/><circle cx="135" cy="14" r="3.5" fill="#ff5a36"/><circle cx="135" cy="40" r="3.5" fill="#38bdf8"/><circle cx="265" cy="27" r="4" fill="#ff5a36"/>',
    aris: '<path d="M15 36 Q45 12 75 36 T135 36 T195 36 T255 36" fill="none" stroke="#38bdf8" stroke-width="1.4"/><line x1="15" y1="16" x2="265" y2="16" stroke="rgba(255,255,255,0.2)" stroke-dasharray="3 3"/><circle cx="65" cy="16" r="3" fill="#ff5a36"/><circle cx="145" cy="16" r="3" fill="#ff5a36"/><circle cx="225" cy="16" r="3" fill="#ff5a36"/>',
    armor: '<circle cx="44" cy="27" r="16" fill="none" stroke="#ff5a36" stroke-width="1.2" stroke-dasharray="4 3"/><circle cx="44" cy="27" r="7" fill="none" stroke="#38bdf8" stroke-width="1.2"/><path d="M72 27 H135 L155 15 L175 39 L195 27 H265" fill="none" stroke="#f4f4f2" stroke-width="1.3"/>',
    nutri: '<rect x="20" y="11" width="62" height="32" fill="none" stroke="#38bdf8" stroke-width="1.2"/><path d="M82 27 H145 L170 15 H255" fill="none" stroke="#ff5a36" stroke-width="1.3"/><circle cx="51" cy="27" r="6" fill="none" stroke="#ff5a36" stroke-width="1.2"/><circle cx="255" cy="15" r="3.5" fill="#38bdf8"/>',
    rover: '<rect x="24" y="16" width="54" height="22" fill="none" stroke="#f4f4f2" stroke-width="1.2"/><path d="M78 27 L240 8 M78 27 L240 46" fill="none" stroke="rgba(56,189,248,0.5)" stroke-dasharray="4 3"/><circle cx="195" cy="27" r="8" fill="none" stroke="#ff5a36" stroke-width="1.2"/>'
  };
  const DEFAULT_SCHEMATIC = '<line x1="16" y1="27" x2="264" y2="27" stroke="rgba(255,255,255,0.18)" stroke-dasharray="4 4"/><rect x="28" y="15" width="44" height="24" fill="none" stroke="#38bdf8" stroke-width="1.2"/><rect x="116" y="15" width="48" height="24" fill="none" stroke="#ff5a36" stroke-width="1.2"/><rect x="208" y="15" width="44" height="24" fill="none" stroke="#f4f4f2" stroke-width="1.2"/><line x1="72" y1="27" x2="116" y2="27" stroke="#38bdf8" stroke-width="1.3"/><line x1="164" y1="27" x2="208" y2="27" stroke="#ff5a36" stroke-width="1.3"/>';

  root.querySelectorAll('.m-proj-card').forEach((card) => {
    if (card.querySelector('.m-schematic')) return;
    const plateBtn = card.querySelector('[data-open-plate]');
    const key = plateBtn ? plateBtn.dataset.openPlate : '';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'm-schematic');
    svg.setAttribute('viewBox', '0 0 280 54');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = SCHEMATICS[key] || DEFAULT_SCHEMATIC;
    card.prepend(svg);
  });

  // Staggered scroll reveal for project cards and timeline items
  const revealTargets = [...root.querySelectorAll('.m-proj-card, .m-timeline li')];
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('m-in');
          revIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    revealTargets.forEach((el) => revIo.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('m-in'));
  }

  // Theme toggle (cycles Black -> Blue -> White, syncs with desktop)
  const themeBtn = document.getElementById('mThemeBtn');
  if (themeBtn) {
    const syncThemeLabel = () => {
      const isPaper = document.body.classList.contains('paper');
      const isBlue = document.body.classList.contains('light');
      const mode = isPaper ? 'White' : isBlue ? 'Blue' : 'Black';
      themeBtn.textContent = mode;
      themeBtn.classList.toggle('is-on', isPaper || isBlue);
      themeBtn.setAttribute('aria-pressed', String(isPaper || isBlue));
    };
    syncThemeLabel();
    themeBtn.addEventListener('click', () => {
      if (document.body.classList.contains('paper')) {
        document.body.classList.remove('paper', 'light');
      } else if (document.body.classList.contains('light')) {
        document.body.classList.remove('light');
        document.body.classList.add('paper');
      } else {
        document.body.classList.add('light');
      }
      syncThemeLabel();
    });
  }

  // Mobile audio toggle (shares #site-soundtrack, never autoplays)
  const audioBtn = document.getElementById('mAudioBtn');
  const audioEl = document.getElementById('site-soundtrack');
  if (audioBtn && audioEl) {
    const syncAudio = () => {
      const playing = !audioEl.paused;
      audioBtn.textContent = playing ? '❚❚ Audio' : '▶ Audio';
      audioBtn.classList.toggle('is-on', playing);
      audioBtn.setAttribute('aria-pressed', String(playing));
    };
    audioEl.addEventListener('play', syncAudio);
    audioEl.addEventListener('pause', syncAudio);
    audioBtn.addEventListener('click', () => {
      if (audioEl.paused) audioEl.play().catch(() => {});
      else audioEl.pause();
    });
  }

  // Project category filter
  const filterBtns = [...root.querySelectorAll('.m-filter-btn[data-mcat]')];
  const projCards = [...root.querySelectorAll('.m-proj-card[data-mcat]')];
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.mcat;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      projCards.forEach((card) => {
        const cats = (card.dataset.mcat || '').split(',');
        const show = cat === 'all' || cats.includes(cat);
        card.hidden = !show;
        if (show) card.classList.add('m-in');
      });
    });
  });

  // Experience / Milestones / Education tabs
  const careerBtns = [...root.querySelectorAll('.m-filter-btn[data-mcareer]')];
  const careerPanels = [...root.querySelectorAll('[data-mcareer-panel]')];
  careerBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.mcareer;
      careerBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      careerPanels.forEach((p) => {
        const show = p.dataset.mcareerPanel === target;
        p.hidden = !show;
        if (show) p.querySelectorAll('li').forEach((li) => li.classList.add('m-in'));
      });
    });
  });

  // Open Karkala Blueprint Map from mobile contact section
  const mMapBtn = document.getElementById('mOpenMapBtn');
  if (mMapBtn) {
    mMapBtn.addEventListener('click', (e) => {
      if (typeof window.openMap === 'function') {
        window.openMap(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      }
    });
  }

  // Open 3D Plate Modal from mobile project cards by delegating to desktop .plate-btn
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open-plate]');
    if (!btn) return;
    const model = btn.dataset.openPlate;
    const desktopBtn = document.querySelector(`#desktop-site [data-model="${model}"] .plate-btn`);
    if (desktopBtn) desktopBtn.click();
  });

  // Active bottom dock highlight via IntersectionObserver
  const dockLinks = [...root.querySelectorAll('.m-dock a')];
  if (dockLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(dockLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const link = map.get(entry.target.id);
        if (!link) continue;
        dockLinks.forEach((a) => a.classList.remove('on'));
        link.classList.add('on');
      }
    }, { rootMargin: '-30% 0px -55% 0px' });
    [...map.keys()].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }
})();
