/* Private Owner-Only Portfolio Telemetry Tracker (zero PII) */
(() => {
  if (location.pathname.endsWith('/analytics.html') || location.pathname === '/analytics') return;

  const SID_KEY = 'rs_telemetry_sid';
  let sid = sessionStorage.getItem(SID_KEY);
  if (!sid) {
    sid = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem(SID_KEY, sid);
  }

  const device = window.innerWidth <= 640 ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'desktop';
  let ref = 'direct';
  try {
    if (document.referrer) ref = new URL(document.referrer).hostname || 'external';
  } catch { /* ignore */ }

  let maxDepth = 0;
  let depthSent = false;
  const seenSections = new Set();
  const queue = [];
  let flushTimer = 0;

  function flush(useBeacon = false) {
    if (!queue.length) return;
    const payload = JSON.stringify({ events: queue.splice(0, 12) });
    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon('/api/analytics', new Blob([payload], { type: 'application/json' }));
      return;
    }
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true
    }).catch(() => {});
  }

  function track(type, label = '', depth = 0) {
    queue.push({ type, label, depth, sid, device, ref });
    clearTimeout(flushTimer);
    if (queue.length >= 6) flush(false);
    else flushTimer = setTimeout(() => flush(false), 1800);
  }

  track('pageview', location.pathname, 0);

  // Track scroll depth ("till where viewed")
  const updateDepth = () => {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docH) * 100)));
    if (pct > maxDepth) maxDepth = pct;
  };
  window.addEventListener('scroll', updateDepth, { passive: true });

  // Track sections viewed
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = e.target.id || (e.target.matches('footer') ? 'footer' : '');
        if (!id || seenSections.has(id)) continue;
        seenSections.add(id);
        track('section_view', id, maxDepth);
      }
    }, { threshold: 0.25 });
    document.querySelectorAll('#top, .scene[data-model], #contact, #experience, #about, #interests, #joke, #also, footer.foot').forEach((el) => io.observe(el));
  }

  // Track key user interactions
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('.view-details')) track('project_open', t.closest('.view-details').dataset.project || 'project');
    else if (t.closest('.explode-btn, [data-explode]')) track('project_explode', t.closest('.scene')?.id || 'model');
    else if (t.closest('#flipHeroCard, #flipHeroFront')) track('card_flip', 'hero');
    else if (t.closest('#themeSw, #heroThemeChip')) track('theme_toggle', document.body.classList.contains('light') ? 'dark' : 'blue');
    else if (t.closest('#heroTourBtn')) track('tour_start', 'robot');
    else if (t.closest('#hoodie-bot-canvas')) track('robot_click', 'bot');
    else if (t.closest('.soundtrack-toggle, .cover-dialog-play')) track('audio_play', 'midnight-overhaul');
    else if (t.closest('[data-open-legacy]')) track('legacy_open', 'v1.5.3');
    else if (t.closest('a[href^="mailto:"]')) track('contact_click', 'email');
    else if (t.closest('.top a[href^="#"], .hero-quick-corner a[href^="#"], .foot-quick-links a[href^="#"]')) {
      const a = t.closest('a');
      track('nav_click', a.getAttribute('href') || 'nav');
    }
  }, true);

  const sendFinalDepth = () => {
    if (depthSent) return;
    depthSent = true;
    updateDepth();
    track('scroll_depth', 'max', maxDepth);
    flush(true);
  };
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendFinalDepth();
  });
  window.addEventListener('pagehide', sendFinalDepth);

  // Hidden owner entry: triple-click the footer RS monogram OR press Alt+Shift+A
  let rsClicks = 0;
  let rsTimer = 0;
  const footBadge = document.querySelector('.foot-initials');
  if (footBadge) {
    footBadge.addEventListener('click', () => {
      rsClicks += 1;
      clearTimeout(rsTimer);
      rsTimer = setTimeout(() => { rsClicks = 0; }, 900);
      if (rsClicks >= 3) {
        rsClicks = 0;
        location.href = '/analytics.html';
      }
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.altKey && e.shiftKey && e.code === 'KeyA') {
      e.preventDefault();
      location.href = '/analytics.html';
    }
  });
})();
