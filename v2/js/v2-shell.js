/* v2.0 Shell: Version management & embedded Legacy v1.5.3 viewer */
(() => {
  const modal = document.getElementById('legacy-archive');
  const frame = document.getElementById('legacy-frame');
  const closeBtn = document.getElementById('legacy-close');
  const triggers = document.querySelectorAll('[data-open-legacy]');
  if (!modal || !frame || !closeBtn) return;

  let lastTrigger = null;

  function openLegacy(trigger) {
    lastTrigger = trigger || document.activeElement;
    if (!frame.getAttribute('src')) {
      frame.setAttribute('src', frame.dataset.src || 'v1.5.3.html');
    }
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock');
    closeBtn.focus();
  }

  function closeLegacy() {
    if (modal.hidden) return;
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  triggers.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openLegacy(btn);
    });
  });

  closeBtn.addEventListener('click', closeLegacy);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) {
      closeLegacy();
    }
  });

  /* Keyboard shortcuts: 'b' toggles Blue/Black blueprint mode, '/' opens Quick-Jump Command Palette */
  const cmdModal = document.getElementById('cmd-palette');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const cmdClose = document.getElementById('cmd-close');

  const COMMANDS = [
    { label: '01 · Home (Top of Site)', hint: 'Section', run: () => window.scrollTo({ top: 0, behavior: 'auto' }) },
    { label: '02 · 10 Shipped Systems', hint: 'Section', run: () => document.getElementById('rca')?.scrollIntoView({ behavior: 'auto' }) },
    { label: '03 · Location & Contact Globe', hint: 'Section', run: () => document.getElementById('contact')?.scrollIntoView({ behavior: 'auto' }) },
    { label: '04 · Experience & Education', hint: 'Section', run: () => document.getElementById('experience')?.scrollIntoView({ behavior: 'auto' }) },
    { label: '05 · Profile & Tech Stack', hint: 'Section', run: () => document.getElementById('about')?.scrollIntoView({ behavior: 'auto' }) },
    { label: '06 · Interests', hint: 'Section', run: () => document.getElementById('interests')?.scrollIntoView({ behavior: 'auto' }) },
    { label: '07 · Off-script', hint: 'Section', run: () => document.getElementById('joke')?.scrollIntoView({ behavior: 'auto' }) },
    { label: '08 · Smaller Experiments & Certs', hint: 'Section', run: () => document.getElementById('also')?.scrollIntoView({ behavior: 'auto' }) },
    // { label: 'Toggle Blue / Black Mode', hint: 'Key B', run: () => document.body.classList.toggle('light') },
    { label: 'Open Karkala Blueprint Map', hint: 'Map', run: () => { if (typeof window.openMap === 'function') window.openMap(innerWidth / 2, innerHeight / 2); } },
    { label: 'Open Legacy v1.5.3 (Standalone)', hint: 'Archive', run: () => { window.location.href = 'v1.5.3.html'; } }
  ];

  let cmdIdx = 0, filteredCmds = COMMANDS.slice();
  function renderCmds() {
    if (!cmdList) return;
    const q = (cmdInput ? cmdInput.value : '').trim().toLowerCase();
    filteredCmds = COMMANDS.filter((c) => !q || c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    if (cmdIdx >= filteredCmds.length) cmdIdx = 0;
    cmdList.innerHTML = '';
    filteredCmds.forEach((c, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      if (i === cmdIdx) btn.className = 'is-active';
      btn.innerHTML = '<span></span><small></small>';
      btn.querySelector('span').textContent = c.label;
      btn.querySelector('small').textContent = c.hint;
      btn.addEventListener('click', () => { closeCmd(); c.run(); });
      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }
  function openCmd() {
    if (!cmdModal) return;
    cmdModal.hidden = false;
    cmdModal.setAttribute('aria-hidden', 'false');
    if (cmdInput) { cmdInput.value = ''; cmdInput.focus(); }
    cmdIdx = 0;
    renderCmds();
  }
  function closeCmd() {
    if (!cmdModal || cmdModal.hidden) return;
    cmdModal.hidden = true;
    cmdModal.setAttribute('aria-hidden', 'true');
  }
  if (cmdInput) cmdInput.addEventListener('input', () => { cmdIdx = 0; renderCmds(); });
  if (cmdClose) cmdClose.addEventListener('click', closeCmd);
  if (cmdModal) cmdModal.addEventListener('click', (e) => { if (e.target === cmdModal) closeCmd(); });

  // Clicking Home (#top) always returns to very top (scrollY = 0) before any scroll intro
  document.querySelectorAll('a[href="#top"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'auto' });
      history.replaceState(null, '', '#top');
    });
  });

  addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable);
    if (cmdModal && !cmdModal.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeCmd(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); cmdIdx = (cmdIdx + 1) % Math.max(1, filteredCmds.length); renderCmds(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); cmdIdx = (cmdIdx - 1 + Math.max(1, filteredCmds.length)) % Math.max(1, filteredCmds.length); renderCmds(); }
      else if (e.key === 'Enter' && filteredCmds[cmdIdx]) { e.preventDefault(); const pick = filteredCmds[cmdIdx]; closeCmd(); pick.run(); }
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    // if (e.key === 'b' || e.key === 'B') {
    //   e.preventDefault();
    //   document.body.classList.toggle('light');
    // } else
    if (e.key === '/') {
      e.preventDefault();
      openCmd();
    }
  });

  /* Cinematic scroll-linked 3D explode-out / implode-in for Experience, Education & Chapters */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const timeline = document.getElementById('timeline');
    let spineFill = null;
    if (timeline) {
      const spine = document.createElement('div');
      spine.className = 'xp-spine';
      spine.setAttribute('aria-hidden', 'true');
      spineFill = document.createElement('i');
      spine.appendChild(spineFill);
      timeline.prepend(spine);
    }

    const cineCards = [...document.querySelectorAll('#experience .timeline li, #about .card, #interests .card, #also .idx li')];
    const kpiCards = [...document.querySelectorAll('#about .kp div')];
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const smooth = (t) => t * t * (3 - 2 * t);

    // Unique recognizable CAD blueprint wireframe SVG icon for every Experience & Education card
    const GRAD_CAP = '<svg viewBox="0 0 100 100" fill="none"><g class="c-spin"><circle cx="50" cy="50" r="44" stroke="rgba(255,90,54,0.28)" stroke-width="0.9" stroke-dasharray="5 5"/></g><polygon points="50,22 86,38 50,54 14,38" stroke="#ff5a36" stroke-width="1.5" fill="rgba(255,90,54,0.1)"/><path d="M28 45V62C28 69 38 74 50 74C62 74 72 69 72 62V45" stroke="rgba(244,244,240,0.82)" stroke-width="1.3"/><path d="M86 38V62" stroke="#ff8b67" stroke-width="1.4"/><circle class="c-pulse" cx="86" cy="65" r="3.5" fill="#ff5a36"/><line x1="46" y1="38" x2="54" y2="38" stroke="rgba(244,244,240,0.5)" stroke-width="0.9"/><circle cx="50" cy="38" r="2.2" fill="#f4f4f0"/></svg>';

    const CAD_BY_MATCH = [
      { test: /intellectaflow/i, svg: '<svg viewBox="0 0 100 100" fill="none"><g class="c-spin"><circle cx="50" cy="50" r="43" stroke="rgba(255,90,54,0.26)" stroke-width="0.9" stroke-dasharray="4 6"/></g><rect x="20" y="54" width="18" height="16" stroke="rgba(244,244,240,0.75)" stroke-width="1.2"/><rect x="41" y="54" width="18" height="16" stroke="#ff5a36" stroke-width="1.4" fill="rgba(255,90,54,0.12)"/><rect x="62" y="54" width="18" height="16" stroke="rgba(244,244,240,0.75)" stroke-width="1.2"/><rect x="30" y="34" width="18" height="16" stroke="#ff8b67" stroke-width="1.2"/><rect x="52" y="34" width="18" height="16" stroke="rgba(244,244,240,0.7)" stroke-width="1.2"/><path d="M18 76H82" stroke="#ff5a36" stroke-width="1.2" stroke-dasharray="3 3"/><circle class="c-pulse" cx="50" cy="22" r="4" fill="#ff5a36"/></svg>' },
      { test: /sylvedha/i, svg: '<svg viewBox="0 0 100 100" fill="none"><rect x="30" y="36" width="40" height="36" stroke="#ff5a36" stroke-width="1.4" fill="rgba(255,90,54,0.08)"/><rect x="38" y="44" width="24" height="20" stroke="rgba(244,244,240,0.75)" stroke-width="1.1"/><path d="M36 36V28M44 36V28M56 36V28M64 36V28M36 72V80M44 72V80M56 72V80M64 72V80M30 44H22M30 54H22M30 64H22M70 44H78M70 54H78M70 64H78" stroke="rgba(244,244,240,0.6)" stroke-width="1"/><path class="c-pulse" d="M38 22A16 16 0 0 1 62 22" stroke="#ff5a36" stroke-width="1.3"/><path class="c-pulse" d="M30 16A26 26 0 0 1 70 16" stroke="rgba(255,139,103,0.65)" stroke-width="1"/></svg>' },
      { test: /aris showcase|tech summit/i, svg: '<svg viewBox="0 0 100 100" fill="none"><polygon points="20,76 50,60 80,76 50,90" stroke="rgba(244,244,240,0.72)" stroke-width="1.2" fill="rgba(255,90,54,0.06)"/><path d="M50 66V26" stroke="#ff5a36" stroke-width="1.5"/><circle class="c-pulse" cx="50" cy="24" r="14" stroke="rgba(255,90,54,0.55)" stroke-width="1"/><circle cx="50" cy="24" r="7" stroke="#ff8b67" stroke-width="1.2"/><circle cx="50" cy="24" r="3" fill="#ff5a36"/><rect x="28" y="42" width="16" height="18" stroke="rgba(244,244,240,0.55)" stroke-width="1"/><rect x="56" y="42" width="16" height="18" stroke="rgba(244,244,240,0.55)" stroke-width="1"/></svg>' },
      { test: /conclave/i, svg: '<svg viewBox="0 0 100 100" fill="none"><g class="c-spin"><circle cx="50" cy="50" r="43" stroke="rgba(244,244,240,0.2)" stroke-width="0.9" stroke-dasharray="3 6"/></g><path d="M50 14C62 28 64 46 60 62H40C36 46 38 28 50 14Z" stroke="#ff5a36" stroke-width="1.4" fill="rgba(255,90,54,0.1)"/><circle cx="50" cy="38" r="5" stroke="#f4f4f0" stroke-width="1.2"/><path d="M40 52L28 64L38 64M60 52L72 64L62 64" stroke="rgba(244,244,240,0.72)" stroke-width="1.2"/><path class="c-pulse" d="M44 68L50 84L56 68" stroke="#ff8b67" stroke-width="1.4"/></svg>' },
      { test: /rca|cascading/i, svg: '<svg viewBox="0 0 100 100" fill="none"><line x1="50" y1="20" x2="22" y2="48" stroke="rgba(244,244,240,0.5)" stroke-width="1"/><line x1="50" y1="20" x2="78" y2="48" stroke="rgba(244,244,240,0.5)" stroke-width="1"/><line x1="22" y1="48" x2="50" y2="80" stroke="#ff5a36" stroke-width="1.4"/><line x1="78" y1="48" x2="50" y2="80" stroke="rgba(244,244,240,0.5)" stroke-width="1"/><line x1="22" y1="48" x2="78" y2="48" stroke="#ff8b67" stroke-width="1" stroke-dasharray="3 3"/><circle cx="50" cy="20" r="6" stroke="#f4f4f0" stroke-width="1.2" fill="rgba(7,8,8,0.9)"/><circle cx="22" cy="48" r="6" stroke="#f4f4f0" stroke-width="1.2" fill="rgba(7,8,8,0.9)"/><circle cx="78" cy="48" r="6" stroke="#f4f4f0" stroke-width="1.2" fill="rgba(7,8,8,0.9)"/><circle class="c-pulse" cx="50" cy="80" r="8" stroke="#ff5a36" stroke-width="1.5" fill="rgba(255,90,54,0.2)"/></svg>' },
      { test: /grant|nain 2\.0/i, svg: '<svg viewBox="0 0 100 100" fill="none"><path d="M50 14L80 26V52C80 70 66 82 50 88C34 82 20 70 20 52V26L50 14Z" stroke="#ff5a36" stroke-width="1.4" fill="rgba(255,90,54,0.08)"/><path d="M50 23L72 32V52C72 65 61 75 50 80C39 75 28 65 28 52V32L50 23Z" stroke="rgba(244,244,240,0.5)" stroke-width="1"/><text x="50" y="59" text-anchor="middle" fill="#ff8b67" font-family="JetBrains Mono,monospace" font-size="26" font-weight="600">₹</text></svg>' },
      { test: /nutritech/i, svg: '<svg viewBox="0 0 100 100" fill="none"><rect x="24" y="24" width="52" height="54" stroke="rgba(244,244,240,0.65)" stroke-width="1.2" fill="rgba(255,90,54,0.04)"/><line x1="24" y1="62" x2="76" y2="62" stroke="#ff5a36" stroke-width="1.1" stroke-dasharray="3 3"/><path d="M50 62V38" stroke="#ff5a36" stroke-width="1.4"/><path d="M50 48C40 48 36 40 36 34C44 34 50 39 50 48Z" stroke="#ff8b67" stroke-width="1.3" fill="rgba(255,90,54,0.16)"/><path d="M50 44C60 44 64 36 64 30C56 30 50 35 50 44Z" stroke="#f4f4f0" stroke-width="1.2"/><line x1="36" y1="62" x2="36" y2="74" stroke="#ff8b67" stroke-width="1.2"/><line x1="64" y1="62" x2="64" y2="74" stroke="#ff8b67" stroke-width="1.2"/></svg>' },
      { test: /saara/i, svg: '<svg viewBox="0 0 100 100" fill="none"><ellipse cx="50" cy="28" rx="26" ry="9" stroke="#ff5a36" stroke-width="1.4" fill="rgba(255,90,54,0.08)"/><path d="M24 28V70C24 75 36 79 50 79C64 79 76 75 76 70V28" stroke="rgba(244,244,240,0.72)" stroke-width="1.2"/><path d="M24 42C24 47 36 51 50 51C64 51 76 47 76 42" stroke="rgba(244,244,240,0.45)" stroke-width="1"/><path d="M24 56C24 61 36 65 50 65C64 65 76 61 76 56" stroke="#ff8b67" stroke-width="1.1"/></svg>' },
      { test: /cikitsa/i, svg: '<svg viewBox="0 0 100 100" fill="none"><g class="c-spin"><circle cx="50" cy="50" r="42" stroke="rgba(255,90,54,0.28)" stroke-width="0.9" stroke-dasharray="4 5"/></g><path d="M44 22H56V44H78V56H56V78H44V56H22V44H44V22Z" stroke="rgba(244,244,240,0.35)" stroke-width="1.1"/><polyline class="c-pulse" points="16,52 34,52 42,34 50,68 58,42 66,52 84,52" stroke="#ff5a36" stroke-width="2" fill="none"/></svg>' },
      { test: /education|mite|jnanasudha|sslc|puc/i, svg: GRAD_CAP }
    ];

    document.querySelectorAll('#experience .timeline li').forEach((li, idx) => {
      if (li.querySelector('.xp-cad-float')) return;
      const text = (li.textContent || '') + ' ' + (li.dataset.cat || '');
      const hit = CAD_BY_MATCH.find((m) => m.test.test(text));
      const holder = document.createElement('div');
      holder.className = 'xp-cad-float';
      holder.setAttribute('aria-hidden', 'true');
      holder.style.animationDelay = (-idx * 0.7) + 's';
      holder.innerHTML = window.EXPERIENCE_WIREFRAMES && window.EXPERIENCE_WIREFRAMES[idx]
        ? '<svg viewBox="0 0 160 112" aria-hidden="true" focusable="false">' + window.EXPERIENCE_WIREFRAMES[idx] + '</svg>'
        : (hit ? hit.svg : (li.dataset.cat === 'education' ? GRAD_CAP : CAD_BY_MATCH[0].svg));
      li.appendChild(holder);
    });

    let cineRaf = 0;
    function updateCinematics() {
      cineRaf = 0;
      const vh = innerHeight;
      const mid = vh * 0.5;

      // Draw glowing timeline spine with scroll progress
      if (timeline && spineFill) {
        const tr = timeline.getBoundingClientRect();
        const prog = clamp((vh * 0.68 - tr.top) / Math.max(1, tr.height), 0, 1);
        spineFill.style.transform = 'scaleY(' + prog.toFixed(4) + ')';
      }

      // Dramatic spotlight: centered card pops sharply in front; other cards explode completely out of view
      cineCards.forEach((el, i) => {
        if (el.hidden || el.style.display === 'none') return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh * 0.8 || r.top > vh * 1.8) return;
        const center = r.top + r.height * 0.5;
        const dist = (center - mid) / (vh * 0.52);
        const absD = Math.abs(dist);
        const isTimeline = el.closest('#experience .timeline') !== null;
        if (isTimeline) {
          const leaving = dist < 0;
          const exOut = leaving ? smooth(clamp((absD - 0.34) / 0.82, 0, 1)) : 0;
          const arriving = !leaving ? smooth(clamp((absD - 0.34) / 0.82, 0, 1)) : 0;
          const mode = i % 3;
          let tx = 0, ty = 0, tz = 0, ry = 0, rx = 0;
          // Cards stay grounded on arrival and ONLY explode off-screen as you leave them
          if (exOut > 0) {
            if (mode === 0) { tx = -exOut * Math.max(innerWidth * 0.28, 220); ry = -exOut * 14; tz = -exOut * 100; }
            else if (mode === 1) { tx = exOut * Math.max(innerWidth * 0.28, 220); ry = exOut * 14; tz = -exOut * 100; }
            else { ty = -exOut * 56; rx = exOut * 11; tz = -exOut * 170; }
          }
          const sc = (absD < 0.26 ? 1.025 : 1) - exOut * 0.07;
          const op = leaving ? Math.max(0.32, 1 - exOut * 0.62) : Math.max(0.4, 1 - arriving * 0.48);
          el.style.transform =
            'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,' + tz.toFixed(1) + 'px) rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
          el.style.opacity = op.toFixed(3);
          el.style.zIndex = absD < 0.3 ? '5' : '1';
          el.style.pointerEvents = op > 0.2 ? 'auto' : 'none';
          el.classList.toggle('is-focus', absD < 0.3);

          // CAD blueprint arrives from different sides near view, locks on focus, and returns with the card when leaving
          const cad = el.querySelector('.xp-cad-float');
          if (cad) {
            const side = i % 2 === 0 ? 1 : -1;
            const cIn = arriving;
            const cx = side * cIn * 100;
            const cy = (mode === 2 ? 52 : -40) * cIn;
            const cr = side * cIn * 16;
            const cs = 1 - cIn * 0.2;
            cad.style.transform =
              'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,28px) rotate(' + cr.toFixed(1) + 'deg) scale(' + cs.toFixed(3) + ')';
          }
        } else {
          // Multi-column grid cards: vertical + Z-depth only so neighbors never overlap horizontally
          const ex = smooth(clamp((absD - 0.34) / 0.65, 0, 1));
          const ty = (dist > 0 ? 1 : -1) * ex * 16;
          const tz = -ex * 45;
          const rx = (dist > 0 ? -1 : 1) * ex * 3;
          const sc = 1 - ex * 0.035;
          const op = Math.max(0.5, 1 - ex * 0.42);
          el.style.transform =
            'translate3d(0,' + ty.toFixed(1) + 'px,' + tz.toFixed(1) + 'px) rotateX(' + rx.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
          el.style.opacity = op.toFixed(3);
          el.style.pointerEvents = 'auto';
          el.classList.toggle('is-focus', absD < 0.28);
        }
      });

      // KPI numbers pop crisply from depth
      kpiCards.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const d = (r.top + r.height * 0.5 - mid) / (vh * 0.62);
        const ex = smooth(clamp((Math.abs(d) - 0.42) / 0.82, 0, 1));
        const spread = (i - 1.5) * ex * 20;
        el.style.transform = 'translate3d(' + spread.toFixed(1) + 'px,' + (ex * 12).toFixed(1) + 'px,0) scale(' + (1 - ex * 0.05).toFixed(3) + ')';
        el.style.opacity = (1 - ex * 0.35).toFixed(3);
      });
    }

    function requestCine() {
      if (!cineRaf) cineRaf = requestAnimationFrame(updateCinematics);
    }

    addEventListener('scroll', requestCine, { passive: true });
    addEventListener('resize', requestCine, { passive: true });
    // Recompute when Experience category filters change
    document.querySelectorAll('.xp-filters button').forEach((btn) =>
      btn.addEventListener('click', () => setTimeout(requestCine, 30))
    );
    updateCinematics();
  }

  /* ---------- Project Directory: opposite corner from active project info card ---------- */
  const projDir = document.getElementById('projectDirectory');
  const projectScenes = [...document.querySelectorAll('.scene[data-model]')];
  if (projDir && projectScenes.length) {
    let dirRaf = 0;
    const updateProjDir = () => {
      dirRaf = 0;
      const midY = innerHeight * 0.5;
      let activeScene = null;
      for (const sc of projectScenes) {
        const r = sc.getBoundingClientRect();
        if (r.top <= midY && r.bottom >= midY) {
          activeScene = sc;
          break;
        }
      }
      if (!activeScene) {
        projDir.classList.remove('is-visible');
        return;
      }
      const cardOnRight = activeScene.classList.contains('right');
      projDir.classList.toggle('pos-left', cardOnRight);
      projDir.classList.toggle('pos-right', !cardOnRight);
      projDir.classList.add('is-visible');
    };
    const reqDir = () => { if (!dirRaf) dirRaf = requestAnimationFrame(updateProjDir); };
    addEventListener('scroll', reqDir, { passive: true });
    addEventListener('resize', reqDir, { passive: true });
    projDir.querySelectorAll('nav a').forEach((a) => {
      a.addEventListener('click', () => { projDir.open = false; });
    });
    updateProjDir();
  }

  /* ---------- Interactive Hero Tour (guides visitors through shortcuts, 3D desk & scroll journey) ---------- */
  const tourBtn = document.getElementById('startHeroTour');
  const tourBox = document.getElementById('heroTourPopover');
  const htpStep = document.getElementById('htpStep');
  const htpTitle = document.getElementById('htpTitle');
  const htpBody = document.getElementById('htpBody');
  const htpTry = document.getElementById('htpTry');
  const htpPrev = document.getElementById('htpPrev');
  const htpNext = document.getElementById('htpNext');
  const htpClose = document.getElementById('htpClose');

  if (tourBtn && tourBox && window.innerWidth > 820) {
    const TOUR_STEPS = [
      {
        title: '01 · Scroll Warning',
        body: 'You said you were done scrolling — consider this your final warning before diving into the hero desk.',
        target: '#top .scroll-notice',
        tryLabel: null
      },
      {
        title: '02 · Blueprint Theme (Key B)',
        body: 'Press B anywhere — or hit the B button on the right rail — to switch between Dark Drafting Table and Blue Blueprint mode.',
        target: '#themeSw, .top',
        tryLabel: 'Try toggling B',
        onTry: () => document.body.classList.toggle('light')
      },
      {
        title: '03 · Interactive 3D Hero Card',
        body: 'Drag anywhere on the hero card to rotate it in 3D with inertia, or move your cursor over it to tilt.',
        target: '#top .panel',
        tryLabel: null
      },
      {
        title: '04 · Quick Links & Jump (/)',
        body: 'Use the corner quick links for instant navigation, or press / anytime to open the Command Palette.',
        target: '.hero-quick-corner',
        tryLabel: null
      },
      {
        title: '05 · Soundtrack & Self-Discovery',
        body: 'Control Midnight Overhaul in the bottom-right, or toggle Film Mode on the right rail. From here on, scroll down to discover the rest!',
        target: '.soundtrack-player',
        tryLabel: null
      }
    ];

    let tourIdx = 0;
    let activeSpot = null;

    function clearSpot() {
      if (activeSpot) activeSpot.classList.remove('tour-spotlight');
      activeSpot = null;
    }

    function positionTourCard(el) {
      if (!el) {
        tourBox.style.left = Math.round((innerWidth - tourBox.offsetWidth) / 2) + 'px';
        tourBox.style.top = Math.round(innerHeight - tourBox.offsetHeight - 28) + 'px';
        return;
      }
      const r = el.getBoundingClientRect();
      const bw = tourBox.offsetWidth || 380;
      const bh = tourBox.offsetHeight || 190;
      const gap = 18;
      let left = r.right + gap;
      let top = r.top + (r.height - bh) / 2;
      if (left + bw > innerWidth - 18) left = r.left - bw - gap;
      if (left < 18) {
        left = r.left + (r.width - bw) / 2;
        top = r.top - bh - gap;
        if (top < 18) top = r.bottom + gap;
      }
      left = Math.max(18, Math.min(innerWidth - bw - 18, left));
      top = Math.max(18, Math.min(innerHeight - bh - 18, top));
      tourBox.style.left = Math.round(left) + 'px';
      tourBox.style.top = Math.round(top) + 'px';
    }

    function renderTour() {
      const st = TOUR_STEPS[tourIdx];
      htpStep.textContent = `TOUR · ${String(tourIdx + 1).padStart(2, '0')} / ${String(TOUR_STEPS.length).padStart(2, '0')}`;
      htpTitle.textContent = st.title;
      htpBody.textContent = st.body;
      htpPrev.disabled = tourIdx === 0;
      htpNext.textContent = tourIdx === TOUR_STEPS.length - 1 ? 'Done ✓' : 'Next →';
      if (st.tryLabel && st.onTry) {
        htpTry.hidden = false;
        htpTry.textContent = st.tryLabel;
        htpTry.onclick = st.onTry;
      } else {
        htpTry.hidden = true;
        htpTry.onclick = null;
      }
      if (st.scrollTo) {
        if (st.scrollTo === '#top') window.scrollTo({ top: 0, behavior: 'auto' });
        else document.querySelector(st.scrollTo)?.scrollIntoView({ behavior: 'auto', block: 'center' });
      }
      clearSpot();
      const applySpotAndPos = () => {
        const el = st.target ? document.querySelector(st.target) : null;
        if (el) {
          activeSpot = el;
          el.classList.add('tour-spotlight');
        }
        positionTourCard(el);
      };
      requestAnimationFrame(applySpotAndPos);
      if (st.scrollTo && st.scrollTo !== '#top') {
        setTimeout(() => { if (!tourBox.hidden) positionTourCard(activeSpot); }, 420);
      }
    }

    function openTour() {
      if (window.RobotCompanion?.startTour?.()) {
        tourBox.hidden = true;
        clearSpot();
        return;
      }
      tourIdx = 0;
      tourBox.hidden = false;
      renderTour();
    }
    window.startPortfolioTour = openTour;

    function closeTour() {
      tourBox.hidden = true;
      clearSpot();
    }

    tourBtn.addEventListener('click', openTour);
    htpClose.addEventListener('click', closeTour);
    htpPrev.addEventListener('click', () => {
      if (tourIdx > 0) { tourIdx -= 1; renderTour(); }
    });
    htpNext.addEventListener('click', () => {
      if (tourIdx < TOUR_STEPS.length - 1) { tourIdx += 1; renderTour(); }
      else closeTour();
    });
    addEventListener('keydown', (e) => {
      if (tourBox.hidden) return;
      if (e.key === 'Escape') closeTour();
      else if (e.key === 'ArrowRight' && tourIdx < TOUR_STEPS.length - 1) { tourIdx += 1; renderTour(); }
      else if (e.key === 'ArrowLeft' && tourIdx > 0) { tourIdx -= 1; renderTour(); }
    });
  }

  /* ---------- Self-Discovery Section Guide (only speaks when you enter each section) ---------- */
  const sgt = document.getElementById('sectionGuideToast');
  const sgtK = document.getElementById('sgtKicker');
  const sgtP = document.getElementById('sgtBody');
  const sgtClose = document.getElementById('sgtClose');
  if (sgt && sgtK && sgtP && matchMedia('(min-width: 821px)').matches) {
    const SECTION_GUIDES = {
      rca: ['02 · Systems', 'Drag any 3D blueprint to orbit it, click a glowing part to inspect it, or use the gliding Project Directory at the top.'],
      contact: ['03 · Globe', 'Grab and spin the interactive globe, or click the Karkala pin to inspect home coordinates.'],
      experience: ['04 · Experience', 'Filter by role, showcase, research, grant, or education as each card comes into focus.'],
      about: ['05 · Toolkit', 'Explore the full stack across languages, cloud, embedded IoT, and CAD.'],
      interests: ['06 · Interests', 'Where complex systems, 3D motion, and hardware prototyping meet.'],
      joke: ['07 · Off-script', 'A quick note from 1 AM debugging.'],
      also: ['08 · Experiments', 'Smaller builds and verified certifications.']
    };
    const seen = new Set();
    let hideTimer = 0;
    const hideSgt = () => { sgt.hidden = true; clearTimeout(hideTimer); };
    sgtClose?.addEventListener('click', hideSgt);

    const io = new IntersectionObserver((entries) => {
      if ((tourBox && !tourBox.hidden) || window.RobotCompanion?.isTouring?.()) return;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        const id = e.target.id;
        if (!SECTION_GUIDES[id] || seen.has(id)) continue;
        seen.add(id);
        if (window.RobotCompanion?.speak) {
          sgt.hidden = true;
          window.RobotCompanion.speak(SECTION_GUIDES[id][1], {
            tag: 'RS-BOT // ' + SECTION_GUIDES[id][0],
            duration: 8500
          });
        } else {
          sgtK.textContent = SECTION_GUIDES[id][0];
          sgtP.textContent = SECTION_GUIDES[id][1];
          sgt.hidden = false;
          clearTimeout(hideTimer);
          hideTimer = setTimeout(hideSgt, 6500);
        }
        break;
      }
    }, { threshold: 0.45 });

    Object.keys(SECTION_GUIDES).forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }
})();


/* ---------- Inline Project Details toggle (View Details on each system card) ---------- */
(() => {
  document.querySelectorAll('.view-details').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const id = btn.dataset.project;
      const panel = document.getElementById('details-' + id);
      if (!panel) return;
      const willShow = panel.hidden;
      // hide all other details panels
      document.querySelectorAll('.project-details').forEach((p) => { p.hidden = true; });
      document.querySelectorAll('.view-details').forEach((b) => { b.textContent = 'View Details'; });
      if (willShow) {
        panel.hidden = false;
        btn.textContent = 'Hide Details';
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });
})();
