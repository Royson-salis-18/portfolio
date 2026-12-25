/* Desktop-only soundtrack player and scroll introduction. */
(() => {
  const gate = document.getElementById('experience-gate');
  const toggle = document.getElementById('soundtrack-toggle');
  const minimizeButton = document.getElementById('soundtrack-minimize');
  const player = document.querySelector('.soundtrack-player');
  const track = document.getElementById('site-soundtrack');
  const volume = document.getElementById('soundtrack-volume');
  const status = document.getElementById('soundtrack-status');
  const coverTrigger = document.getElementById('open-soundtrack-cover');
  const coverDialog = document.getElementById('soundtrack-cover-dialog');
  const coverPlay = coverDialog?.querySelector('[data-cover-play]');
  const coverStatus = document.getElementById('cover-dialog-status');
  const coverProgress = coverDialog?.querySelector('.cover-dialog-progress i');
  const coverImages = [document.querySelector('.soundtrack-cover'), coverDialog?.querySelector('img')].filter(Boolean);
  const syncCoverToTheme = () => {
    const blueTheme = document.body.classList.contains('light');
    const source = blueTheme ? 'assets/audio/midnight-overhaul-cover.svg' : 'assets/audio/midnight-overhaul-cover-black.svg';
    const description = blueTheme ? 'Blue and orange blueprint cover for Midnight Overhaul' : 'Black and orange blueprint cover for Midnight Overhaul';
    coverImages.forEach((image) => {
      image.src = source;
      if (image !== document.querySelector('.soundtrack-cover')) image.alt = description;
    });
  };
  syncCoverToTheme();
  new MutationObserver(syncCoverToTheme).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (!gate || !toggle || !track) return;

  minimizeButton?.addEventListener('click', () => {
    const minimized = player.classList.toggle('is-minimized');
    minimizeButton.textContent = minimized ? '+' : '−';
    minimizeButton.setAttribute('aria-expanded', String(!minimized));
    minimizeButton.setAttribute('aria-label', minimized ? 'Expand soundtrack player' : 'Minimize soundtrack player');
    minimizeButton.title = minimized ? 'Expand player' : 'Minimize player';
  });

  const desktop = matchMedia('(min-width: 821px)');
  coverTrigger?.addEventListener('click', () => coverDialog?.showModal());
  coverDialog?.querySelector('[data-close-soundtrack-cover]')?.addEventListener('click', () => coverDialog.close());
  coverDialog?.addEventListener('click', (event) => {
    if (event.target === coverDialog) coverDialog.close();
  });
  if (volume) track.volume = Number(volume.value);
  const timeLabel = (seconds) => {
    if (!Number.isFinite(seconds)) return '2:57';
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainder}`;
  };
  const updateButton = () => {
    const playing = !track.paused;
    player?.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? 'Pause the site soundtrack' : 'Play the site soundtrack');
    const label = toggle.querySelector('.music-label');
    const glyph = toggle.querySelector('.music-glyph');
    if (label) label.textContent = playing ? 'Pause' : 'Play';
    if (glyph) glyph.textContent = playing ? 'Ⅱ' : '▶';
    toggle.classList.toggle('is-playing', playing);
    if (status) status.textContent = `${playing ? 'Playing' : 'Paused'} · ${timeLabel(track.duration)}`;
    if (coverPlay) {
      coverPlay.setAttribute('aria-pressed', String(playing));
      coverPlay.setAttribute('aria-label', playing ? 'Pause the site soundtrack' : 'Play the site soundtrack');
      coverPlay.innerHTML = `<span aria-hidden="true">${playing ? 'Ⅱ' : '▶'}</span>`;
    }
    if (coverStatus) coverStatus.textContent = `${playing ? 'Playing' : 'Paused'} · ${timeLabel(track.duration)}`;
  };
  let userPaused = false;
  const startMusic = async () => {
    if (!desktop.matches || userPaused) return false;
    try {
      await track.play();
      updateButton();
      return true;
    } catch {
      if (status) status.textContent = 'Ready · 2:57';
      return false;
    }
  };
  const stopMusic = () => {
    userPaused = true;
    track.pause();
    updateButton();
  };
  toggle.addEventListener('click', () => {
    if (track.paused) {
      userPaused = false;
      startMusic();
    } else {
      stopMusic();
    }
  });
  coverPlay?.addEventListener('click', () => toggle.click());
  volume?.addEventListener('input', () => { track.volume = Number(volume.value); });
  track.addEventListener('play', updateButton);
  track.addEventListener('pause', updateButton);
  track.addEventListener('loadedmetadata', updateButton);
  track.addEventListener('timeupdate', () => {
    if (status && !track.paused) status.textContent = `Playing · ${timeLabel(track.currentTime)} / ${timeLabel(track.duration)}`;
    if (coverStatus && !track.paused) coverStatus.textContent = `Playing · ${timeLabel(track.currentTime)} / ${timeLabel(track.duration)}`;
    if (coverProgress) coverProgress.style.width = `${track.duration ? Math.min(100, track.currentTime / track.duration * 100) : 0}%`;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !track.paused) stopMusic();
  });

  const closeGate = (target) => {
    if (gate.hidden) return;
    gate.hidden = true;
    gate.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('intro-open');
    startMusic();
    if (target) {
      document.querySelector(target)?.scrollIntoView({ behavior: 'auto', block: 'start' });
    } else {
      document.getElementById('top')?.setAttribute('tabindex', '-1');
      document.getElementById('top')?.focus({ preventScroll: true });
    }
  };
  // Attempt immediate autoplay on load, and auto-unlock on first user gesture if browser blocks it
  startMusic();
  const unlockAutoplay = () => {
    if (!userPaused && track.paused) startMusic();
    if (!track.paused) {
      document.removeEventListener('pointerdown', unlockAutoplay, true);
      document.removeEventListener('keydown', unlockAutoplay, true);
    }
  };
  document.addEventListener('pointerdown', unlockAutoplay, true);
  document.addEventListener('keydown', unlockAutoplay, true);
  gate.querySelector('[data-gate-tour]')?.addEventListener('click', () => {
    closeGate();
    requestAnimationFrame(() => {
      if (typeof window.startPortfolioTour === 'function') window.startPortfolioTour();
    });
  });
  gate.querySelector('[data-gate-start]')?.addEventListener('click', () => closeGate());
  gate.querySelector('[data-gate-projects]')?.addEventListener('click', () => closeGate('#rca'));
  gate.querySelector('[data-gate-sound]')?.addEventListener('click', async () => {
    await startMusic();
    closeGate();
  });
  // Show the warning gate first; the hero is only revealed after acceptance.
  const showGate = () => {
    if (!gate.hasAttribute('hidden')) return;
    gate.removeAttribute('hidden');
    gate.setAttribute('aria-hidden', 'false');
    document.body.classList.add('intro-open');
    gate.querySelector('[data-gate-tour]')?.focus({ preventScroll: true });

    const frame = gate.querySelector('.gate-frame');
    if (frame && window.anime?.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      frame.style.animation = 'none';
      window.anime.animate(frame, {
        opacity: [0, 1],
        translateY: [18, 0],
        scale: [0.985, 1],
        duration: 520,
        ease: 'out(3)'
      });
    }
  };
  showGate();

  const menu = document.querySelector('.nav-rail-toggle');
  const nav = document.querySelector('.top');
  menu?.addEventListener('click', () => {
    const expanded = nav.classList.toggle('is-expanded');
    document.body.classList.toggle('nav-menu-open', expanded);
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', expanded ? 'Collapse section menu' : 'Expand section menu');
  });
  nav?.querySelectorAll('.nav-links a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-expanded');
    document.body.classList.remove('nav-menu-open');
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Expand section menu');
  }));
  document.addEventListener('pointerdown', (event) => {
    if (!nav?.classList.contains('is-expanded') || event.target.closest('.top')) return;
    nav.classList.remove('is-expanded');
    document.body.classList.remove('nav-menu-open');
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Expand section menu');
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !nav?.classList.contains('is-expanded')) return;
    nav.classList.remove('is-expanded');
    document.body.classList.remove('nav-menu-open');
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Expand section menu');
    menu?.focus();
  });

  /* Keep soundtrack player cleanly docked at bottom-right (avoids overlapping #bpSlab or 3D Z-clipping). */
  if (player) {
    player.style.transform = '';
    player.classList.remove('is-slab-docked');
  }
})();
