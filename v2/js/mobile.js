/* Mobile Portfolio Interactions (<= 820px) */
(() => {
  const root = document.getElementById('mobile-site');
  if (!root) return;

  // Theme toggle (syncs with body.light used by desktop)
  const themeBtn = document.getElementById('mThemeBtn');
  if (themeBtn) {
    const syncThemeLabel = () => {
      const isLight = document.body.classList.contains('light');
      themeBtn.textContent = isLight ? 'Blue' : 'Black';
      themeBtn.classList.toggle('is-on', isLight);
      themeBtn.setAttribute('aria-pressed', String(isLight));
    };
    syncThemeLabel();
    themeBtn.addEventListener('click', () => {
      document.body.classList.toggle('light');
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
        card.hidden = cat !== 'all' && !cats.includes(cat);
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
        p.hidden = p.dataset.mcareerPanel !== target;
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
