/* Private Owner-Only Portfolio Telemetry Tracker (zero PII) */
(() => {
  if (location.pathname.endsWith('/analytics.html') || location.pathname === '/analytics') return;

  const VID_KEY = 'rs_telemetry_vid';
  const SID_KEY = 'rs_telemetry_sid';
  const randId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

  let vid = '';
  try {
    vid = localStorage.getItem(VID_KEY) || '';
    if (!vid) {
      vid = 'v_' + randId();
      localStorage.setItem(VID_KEY, vid);
    }
  } catch {
    vid = 'v_' + randId();
  }

  let sid = '';
  try {
    sid = sessionStorage.getItem(SID_KEY) || '';
    if (!sid) {
      sid = 's_' + randId();
      sessionStorage.setItem(SID_KEY, sid);
    }
  } catch {
    sid = 's_' + randId();
  }

  const w = window.innerWidth;
  const device = w <= 640 ? 'mobile' : w <= 1024 ? 'tablet' : 'desktop';
  const screenCat = w <= 640 ? '<=640' : w <= 1024 ? '641-1024' : w <= 1440 ? '1025-1440' : '>1440';

  const ua = navigator.userAgent || '';
  const browser = /Edg\//.test(ua) ? 'Edge'
    : /Chrome\//.test(ua) && !/Chromium\//.test(ua) ? 'Chrome'
    : /Firefox\//.test(ua) ? 'Firefox'
    : /Safari\//.test(ua) && !/Chrome\//.test(ua) ? 'Safari'
    : 'Other';
  const os = /iPhone|iPad|iPod/.test(ua) ? 'iOS'
    : /Android/.test(ua) ? 'Android'
    : /Mac OS X/.test(ua) ? 'macOS'
    : /Windows/.test(ua) ? 'Windows'
    : /Linux/.test(ua) ? 'Linux'
    : 'Other';

  let ref = 'direct';
  try {
    if (document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== location.hostname) ref = host;
    }
  } catch { /* ignore */ }

  const sessionStart = Date.now();
  let maxDepth = 0;
  let lastSentDepth = -1;
  let currentSec = 'top';
  let secEnterTs = Date.now();
  const seenSections = new Set();
  const sentMilestones = new Set();
  const queue = [];
  let flushTimer = 0;

  // Dynamic section registry derived from actual DOM (desktop + mobile)
  const SECTION_SELECTOR = '#mobile-home, #m-projects, #m-experience, #m-skills, #m-experiments, #m-contact, #m-footer, #top, .scene[data-model], #contact, #experience, #about, #interests, #joke, #also, footer.foot';
  const sectionEls = [...document.querySelectorAll(SECTION_SELECTOR)];

  function flush(useBeacon = false) {
    if (!queue.length) return;
    const payload = JSON.stringify({ events: queue.splice(0, 12) });
    if (useBeacon && navigator.sendBeacon) {
      const ok = navigator.sendBeacon('/api/analytics', new Blob([payload], { type: 'application/json' }));
      if (ok) return;
    }
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true
    }).catch(() => {});
  }

  function track(type, label = '', depth = maxDepth, extra = {}) {
    const dur = Math.max(0, Math.round((Date.now() - sessionStart) / 1000));
    queue.push({
      eid: randId(),
      type,
      label,
      depth,
      sid,
      vid,
      device,
      screen: screenCat,
      browser,
      os,
      ref,
      sec: currentSec,
      dur,
      ...extra
    });
    clearTimeout(flushTimer);
    if (queue.length >= 6) flush(false);
    else flushTimer = setTimeout(() => flush(false), 1600);
  }

  track('pageview', location.pathname, 0);

  // Reliable cross-browser scroll depth tracking (desktop + mobile)
  function getScrollPct() {
    const scrollTop = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    const docHeight = Math.max(document.documentElement.scrollHeight || 0, document.body.scrollHeight || 0);
    const scrollable = Math.max(1, docHeight - window.innerHeight);
    return Math.min(100, Math.max(0, Math.round((scrollTop / scrollable) * 100)));
  }

  let scrollTick = 0;
  const updateDepth = () => {
    const pct = getScrollPct();
    if (pct > maxDepth) {
      maxDepth = pct;
      for (const m of [25, 50, 75, 90, 100]) {
        if (pct >= m && !sentMilestones.has(m)) {
          sentMilestones.add(m);
          lastSentDepth = maxDepth;
          track('scroll_depth', `${m}%`, maxDepth);
        }
      }
    }
  };
  window.addEventListener('scroll', () => {
    if (scrollTick) return;
    scrollTick = requestAnimationFrame(() => {
      scrollTick = 0;
      updateDepth();
    });
  }, { passive: true });

  // Section visibility & time-in-section tracking
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = e.target.id || (e.target.matches('footer') ? 'footer' : '');
        if (!id) continue;

        const now = Date.now();
        if (id !== currentSec) {
          const prevDur = Math.min(1800, Math.max(0, Math.round((now - secEnterTs) / 1000)));
          const prevSec = currentSec;
          currentSec = id;
          secEnterTs = now;
          if (!seenSections.has(id)) {
            seenSections.add(id);
            track('section_view', id, maxDepth, { prevSec, secDur: prevDur });
          }
        } else if (!seenSections.has(id)) {
          seenSections.add(id);
          track('section_view', id, maxDepth);
        }
      }
    }, { threshold: 0.2 });
    sectionEls.forEach((el) => io.observe(el));
  }

  // Track key user interactions (matched against current DOM selectors)
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || !t.closest) return;

    const plateBtn = t.closest('.plate-btn, .view-details, [data-open-plate]');
    if (plateBtn) {
      const sec = plateBtn.closest('.scene[data-model], [data-model]');
      track('project_open', plateBtn.dataset.openPlate || sec?.dataset.model || sec?.id || plateBtn.dataset.project || 'project');
      return;
    }

    if (t.closest('#pm-xb, .explode-btn, [data-explode]')) {
      const activeTitle = document.querySelector('#md h2, #md .mp-title')?.textContent?.trim();
      track('project_explode', activeTitle || t.closest('.scene')?.id || 'model');
      return;
    }

    if (t.closest('#flipHeroCard, #flipHeroFront')) {
      track('card_flip', 'hero');
      return;
    }

    if (t.closest('#themeSw, #heroThemeChip, #mThemeBtn')) {
      const mode = document.body.classList.contains('paper') ? 'white' : document.body.classList.contains('light') ? 'blue' : 'dark';
      track('theme_toggle', mode);
      return;
    }

    if (t.closest('#heroTourBtn')) {
      track('tour_start', 'robot');
      return;
    }

    if (t.closest('#hoodie-bot-canvas')) {
      track('robot_click', 'bot');
      return;
    }

    if (t.closest('#soundtrack-toggle, .soundtrack-toggle, .cover-dialog-play, #mAudioBtn')) {
      track('audio_play', 'midnight-overhaul');
      return;
    }

    if (t.closest('[data-open-legacy]')) {
      track('legacy_open', 'v1.5.3');
      return;
    }

    if (t.closest('#open-map-btn, #mOpenMapBtn')) {
      track('map_open', 'karkala-blueprint');
      return;
    }

    const mailLink = t.closest('a[href^="mailto:"]');
    if (mailLink) {
      track('contact_click', 'email');
      return;
    }

    const navLink = t.closest('.top a[href^="#"], .nav-links a[href^="#"], .hero-quick-corner a[href^="#"], .foot-quick-links a[href^="#"], .m-dock a[href^="#"]');
    if (navLink) {
      track('nav_click', navLink.getAttribute('href') || 'nav');
      return;
    }

    const extLink = t.closest('a[href^="http"]');
    if (extLink) {
      try {
        const u = new URL(extLink.href);
        if (u.hostname !== location.hostname) {
          const isGh = u.hostname.includes('github.com');
          const label = isGh ? `github:${u.pathname.replace(/^\/|\/$/g, '').slice(0, 36)}` : u.hostname;
          track('external_link', label);
        }
      } catch { /* ignore */ }
    }
  }, true);

  const flushSessionEnd = () => {
    updateDepth();
    const secDur = Math.min(1800, Math.max(0, Math.round((Date.now() - secEnterTs) / 1000)));
    if (maxDepth > lastSentDepth) {
      lastSentDepth = maxDepth;
      track('scroll_depth', 'max', maxDepth, { secDur });
    }
    flush(true);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSessionEnd();
  });
  window.addEventListener('pagehide', flushSessionEnd);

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
