/* hero.js (v2.2): cinematic CAD blueprint sheets with live XR wireframe models */
(() => {
  const T = Math.PI * 2;
  const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mp = (ax, cx, cy, cz, u, v, w) =>
    ax === 'x' ? [cx + v, cy + u, cz + w] : ax === 'z' ? [cx + u, cy + w, cz + v] : [cx + u, cy + v, cz + w];
  const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  const view = (cv, M0, o = {}) => {
    const GL = o.glow ?? 1, g = cv.getContext('2d'), acc = hexRgb(o.acc || '#ff5a36');
    const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const R = M0.r || 3, ctr = M0.ctr || [0, 0, 0], parts = M0.parts;
    let W = 1, H = 1, dpr = 1, yaw = M0.cam.yaw, pit = M0.cam.pit, ex = o.explode || 0, exT = ex;
    let hl = -1, drag = false, moved = 0, lx = 0, ly = 0, run = false, raf = 0, last = 0, t = 0, cx = 0, cy = 0, U = 1;

    const size = () => {
      dpr = Math.min(o.dpr || 2, devicePixelRatio || 1);
      const b = cv.getBoundingClientRect();
      W = b.width || 300; H = b.height || 200;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const prj = (x, y, z) => {
      x -= ctr[0]; y -= ctr[1]; z -= ctr[2];
      const c = Math.cos(yaw), s = Math.sin(yaw), x1 = x * c + z * s, z1 = -x * s + z * c;
      const cp = Math.cos(pit), sp = Math.sin(pit), y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const k = (R * 3.4) / (R * 3.4 - z2);
      return [cx + x1 * U * k, cy - y2 * U * k, z2];
    };
    const col = (rgb, a, mix = 0) =>
      `rgba(${rgb.map((v) => (v + (255 - v) * mix) | 0).join(',')},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
    const WH = [245, 245, 242];
    const draw = (segs, off, rgb, a, lw) => {
      const B = [new Path2D(), new Path2D(), new Path2D()], zr = R * 0.28;
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        const A = prj(s[0] + off[0], s[1] + off[1], s[2] + off[2]);
        const C = prj(s[3] + off[0], s[4] + off[1], s[5] + off[2]);
        const z = (A[2] + C[2]) / 2, b = z < -zr ? 0 : z < zr ? 1 : 2;
        B[b].moveTo(A[0], A[1]); B[b].lineTo(C[0], C[1]);
      }
      g.lineWidth = 0.7 * lw; g.strokeStyle = col(rgb, 0.2 * a); g.stroke(B[0]);
      g.lineWidth = 0.9 * lw; g.strokeStyle = col(rgb, 0.45 * a); g.stroke(B[1]);
      g.lineWidth = 3.2 * lw; g.strokeStyle = col(rgb, 0.05 * a * GL); g.stroke(B[1]);
      g.lineWidth = 7 * lw; g.strokeStyle = col(rgb, 0.045 * a * GL); g.stroke(B[2]);
      g.lineWidth = 3.4 * lw; g.strokeStyle = col(rgb, 0.13 * a * GL); g.stroke(B[2]);
      g.lineWidth = 1.15 * lw; g.strokeStyle = col(rgb, (0.62 + 0.33 * GL) * a, 0.2); g.stroke(B[2]);
    };
    const polyAt = (pts, u) => {
      let L = 0; const ls = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
        ls.push(d); L += d;
      }
      let q = u * L;
      for (let i = 0; i < ls.length; i++) {
        if (q <= ls[i] || i === ls.length - 1) return lp(pts[i], pts[i + 1], Math.min(1, q / (ls[i] || 1)));
        q -= ls[i];
      }
      return pts[0];
    };
    const frame = (ms) => {
      if (!run) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
      last = ms;
      if (!RM) t += dt;
      if (!drag && !RM) yaw += (o.spin ?? 0.12) * dt;
      ex += (exT - ex) * 0.09;
      cx = W * 0.5; cy = H * (o.cy ?? 0.54);
      U = (Math.min(W, H * 1.3) / (R * 2.05)) * (o.zoom || 1);
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, W, H);
      const hg = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.62);
      hg.addColorStop(0, col(acc, 0.2 * GL));
      hg.addColorStop(0.5, col(acc, 0.06 * GL));
      hg.addColorStop(1, col(acc, 0));
      g.fillStyle = hg; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';

      const fy = M0.floor ?? 0;
      [0.5, 0.8, 1.05].forEach((k, i) => {
        g.beginPath();
        for (let j = 0; j <= 72; j++) {
          const a = (j / 72) * T;
          const p = prj(ctr[0] + Math.cos(a) * R * k, fy - 0.05 - ex * 0.2, ctr[2] + Math.sin(a) * R * k);
          j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
        }
        g.lineWidth = 0.8; g.strokeStyle = col(WH, 0.1 - i * 0.025); g.stroke();
      });
      g.beginPath();
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * T + t * 0.05;
        const p = prj(ctr[0] + Math.cos(a) * R * 1.05, fy - 0.05 - ex * 0.2, ctr[2] + Math.sin(a) * R * 1.05);
        const q = prj(ctr[0] + Math.cos(a) * R * 1.14, fy - 0.05 - ex * 0.2, ctr[2] + Math.sin(a) * R * 1.14);
        g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]);
      }
      g.lineWidth = 1; g.strokeStyle = col(WH, 0.18); g.stroke();

      const dim = hl >= 0;
      parts.forEach((p, i) => {
        const off = [p.e[0] * ex, p.e[1] * ex, p.e[2] * ex], on = !dim || hl === i;
        draw(p.s, off, p.c || hl === i ? acc : WH, on ? 1 : 0.28, hl === i ? 1.35 : 1);
      });
      (M0.flows || []).forEach((f) => {
        for (let k = 0; k < f.n; k++) {
          const u = (t * f.sp + k / f.n) % 1;
          for (let q = 0; q < 6; q++) {
            const uu = (u - q * 0.012 + 1) % 1, p = polyAt(f.pts, uu), s = prj(p[0], p[1] + ex * 0.15, p[2]);
            g.fillStyle = col(f.c ? acc : WH, (1 - q / 6) * 0.7, q ? 0 : 0.5);
            g.beginPath(); g.arc(s[0], s[1], q ? 1.6 - q * 0.15 : 2.4, 0, T); g.fill();
          }
          const p = polyAt(f.pts, u), s = prj(p[0], p[1] + ex * 0.15, p[2]);
          const gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], 9);
          gr.addColorStop(0, col(f.c ? acc : WH, 0.5 * GL)); gr.addColorStop(1, col(f.c ? acc : WH, 0));
          g.fillStyle = gr; g.fillRect(s[0] - 9, s[1] - 9, 18, 18);
        }
      });
      (M0.rings || []).forEach((r) => {
        for (let k = 0; k < 3; k++) {
          const u = (t / r.per + k / 3) % 1, rad = r.r0 + (r.r1 - r.r0) * u;
          g.beginPath();
          for (let j = 0; j <= 48; j++) {
            const a = (j / 48) * T, q = mp(r.ax, r.c[0], r.c[1] + ex * 0.15, r.c[2], Math.cos(a) * rad, 0, Math.sin(a) * rad);
            const s = prj(q[0], q[1], q[2]);
            j ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]);
          }
          g.lineWidth = 2.4; g.strokeStyle = col(acc, (1 - u) * 0.18 * GL); g.stroke();
          g.lineWidth = 1; g.strokeStyle = col(acc, (1 - u) * 0.85, 0.2); g.stroke();
        }
      });
      g.globalCompositeOperation = 'source-over';
    };

    const start = () => { if (run) return; run = true; last = performance.now(); raf = requestAnimationFrame(frame); };
    const stop = () => { run = false; cancelAnimationFrame(raf); };
    size();
    const ro = new ResizeObserver(() => size());
    ro.observe(cv);
    return { start, stop, destroy: () => { stop(); ro.disconnect(); }, explode: (v) => { exT = v; }, hl: (i) => { hl = i; }, resize: size, get ex() { return exT; }, parts };
  };

  const rig = document.getElementById('heroRig');
  const tilt = document.getElementById('heroTilt');
  const read = document.getElementById('heroRead');
  if (!rig || !tilt) return;
  setTimeout(() => document.body.classList.add('ready'), 160);

  /* CAD helpers */
  const S = (a, b) => [a[0], a[1], a[2], b[0], b[1], b[2]];
  const poly = (p, c) => {
    const o = [];
    for (let i = 0; i < p.length - 1; i++) o.push(S(p[i], p[i + 1]));
    if (c) o.push(S(p[p.length - 1], p[0]));
    return o;
  };
  const B = (x, y, z, w, h, d) => {
    const P = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) P.push([x + (a * w) / 2, y + (b * h) / 2, z + (c * d) / 2]);
    return [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].map(([i, j]) => S(P[i], P[j]));
  };
  const C = (x, y, z, r, n = 22) => {
    const p = [];
    for (let i = 0; i <= n; i++) { const a = (i / n) * T; p.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); }
    return poly(p);
  };
  const CYL = (x, y, z, r, h, rings = 2, n = 14) => {
    const o = [];
    for (let k = 0; k <= rings + 1; k++) o.push(...C(x, y - h / 2 + (h * k) / (rings + 1), z, r, n));
    for (let i = 0; i < n; i += 2) {
      const a = (i / n) * T;
      o.push(S([x + Math.cos(a) * r, y - h / 2, z + Math.sin(a) * r], [x + Math.cos(a) * r, y + h / 2, z + Math.sin(a) * r]));
    }
    return o;
  };
  const GRID = (x, y, z, w, d, nx, nz) => {
    const o = poly([[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2]], 1);
    for (let i = 1; i < nx; i++) { const X = x - w / 2 + (w * i) / nx; o.push(S([X, y, z - d / 2], [X, y, z + d / 2])); }
    for (let j = 1; j < nz; j++) { const Z = z - d / 2 + (d * j) / nz; o.push(S([x - w / 2, y, Z], [x + w / 2, y, Z])); }
    return o;
  };
  const part = (n, c, s, e) => ({ n, c, s, a: null, e: e || [0, 0, 0] });

  /* Model A (Specialties): 3-tier system — ESP32 Edge (bottom) -> Docker/API Mesh (mid) -> ML/RCA Graph (top) */
  const board = () => {
    // Tier 1: Embedded ESP32 + RS485 + Sensor Probe
    const edge = [
      ...B(0, -0.55, 0, 2.8, 0.1, 1.8),
      ...B(-0.5, -0.38, 0, 1.1, 0.22, 0.85),
      ...GRID(-0.5, -0.26, 0, 0.88, 0.65, 5, 4),
      ...CYL(1.05, -0.1, -0.45, 0.08, 0.9, 3, 12),
      ...C(1.05, 0.36, -0.45, 0.2, 14),
      ...poly([[-1.1, -0.48, 0.6], [-0.4, -0.48, 0.6], [0.9, -0.48, 0.45]])
    ];
    // Tier 2: Full-Stack & DevOps — 3 Docker containers + API router
    const devops = [
      ...GRID(0, 0.45, 0, 2.9, 1.9, 10, 6),
      ...B(-0.85, 0.72, 0.2, 0.62, 0.46, 0.62),
      ...B(-0.85, 0.72, 0.2, 0.42, 0.3, 0.42),
      ...B(0.05, 0.72, -0.25, 0.62, 0.46, 0.62),
      ...B(0.05, 0.72, -0.25, 0.42, 0.3, 0.42),
      ...B(0.9, 0.72, 0.25, 0.62, 0.46, 0.62),
      ...B(0.9, 0.72, 0.25, 0.42, 0.3, 0.42),
      ...poly([[-0.85, 0.96, 0.2], [0.05, 0.96, -0.25], [0.9, 0.96, 0.25]])
    ];
    // Tier 3: ML & RCA Core — Call-graph + neural inference nodes
    const ml = [
      ...C(0, 1.55, 0, 1.35, 44),
      ...C(0, 1.55, 0, 1.1, 36),
      ...C(0, 1.55, 0, 0.85, 32),
      ...C(0, 1.55, 0, 0.45, 24)
    ];
    const gPts = [[-0.85, 1.55, -0.35], [0, 1.85, 0], [0.85, 1.55, -0.3], [-0.4, 1.55, 0.6], [0.45, 1.55, 0.55]];
    gPts.forEach(([x, y, z]) => ml.push(...C(x, y, z, 0.14, 12), ...C(x, y, z, 0.22, 14), S([x, 1.45, z], [x, y, z])));
    for (let i = 0; i < gPts.length - 1; i++) ml.push(S(gPts[i], gPts[i + 1]));
    ml.push(S(gPts[0], gPts[2]), S(gPts[1], gPts[3]), S(gPts[1], gPts[4]), S(gPts[0], gPts[4]), S(gPts[2], gPts[3]));
    // Vertical bus pillars linking all 3 specialties
    const bus = [];
    for (const [x, z] of [[-1.25, -0.75], [1.25, -0.75], [-1.25, 0.75], [1.25, 0.75]]) {
      bus.push(S([x, -0.55, z], [x, 1.55, z]), ...C(x, 0.45, z, 0.08, 8));
    }
    return {
      r: 2.85, ctr: [0, 0.52, 0], cam: { yaw: 0.68, pit: 0.44 }, floor: -0.72,
      parts: [
        part('Embedded · ESP32 + RS485', 0, edge, [0, -0.7, 0]),
        part('Full-Stack · Docker + APIs', 0, devops, [0, 0.05, 0]),
        part('ML & RCA · Inference Core', 1, ml, [0, 0.85, 0]),
        part('System Spine', 0, bus, [0, 0, 0])
      ],
      flows: [
        { pts: [[-0.5, -0.35, 0], [-0.85, 0.72, 0.2], [0.05, 0.72, -0.25], [0, 1.85, 0]], sp: 0.22, n: 3, c: 1 },
        { pts: [[1.05, 0.36, -0.45], [0.9, 0.72, 0.25], [0.45, 1.55, 0.55]], sp: 0.24, n: 2, c: 0 }
      ],
      rings: [{ c: [0, 1.55, 0], r0: 0.25, r1: 1.55, per: 2.6, ax: 'y' }, { c: [-0.5, -0.26, 0], r0: 0.2, r1: 1.0, per: 2.2, ax: 'y' }]
    };
  };

  /* Model B (Profile Snapshot): Karkala Coordinate Beacon + 4 Orbiting Career Milestone Satellites */
  const stack = () => {
    // Wireframe globe hemisphere & latitude arcs centered on Karkala
    const globe = [];
    for (const y of [-0.78, -0.4, 0, 0.4, 0.78]) globe.push(...C(0, 0.65 + y, 0, Math.sqrt(Math.max(0.1, 1.15 * 1.15 - y * y)), 32));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI;
      const pts = [];
      for (let j = 0; j <= 24; j++) {
        const th = (j / 24) * T;
        pts.push([Math.cos(a) * Math.cos(th) * 1.15, 0.65 + Math.sin(th) * 1.15, Math.sin(a) * Math.cos(th) * 1.15]);
      }
      globe.push(...poly(pts));
    }
    // Karkala beacon mast rising from surface
    const beacon = [
      ...CYL(0, 0.65, 0, 0.14, 1.85, 6, 14),
      ...C(0, 1.65, 0, 0.28, 18),
      ...C(0, 1.65, 0, 0.48, 24)
    ];
    // 4 orbiting milestone nodes (MITE, Sylvedha, Intellectaflow, NAIN ₹4L Grant)
    const sats = [];
    const satPts = [[1.85, 0.95, 0], [-1.85, 0.45, 0.2], [0.2, 1.2, 1.85], [-0.2, 0.35, -1.85]];
    satPts.forEach(([x, y, z]) => {
      sats.push(...B(x, y, z, 0.44, 0.32, 0.44), ...B(x, y, z, 0.26, 0.18, 0.26), ...C(x, y, z, 0.34, 14), S([0, 0.65, 0], [x, y, z]));
    });
    const orbitRing = [...C(0, 0.72, 0, 2.05, 56), ...C(0, 0.72, 0, 2.22, 56)];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * T;
      orbitRing.push(S([Math.cos(a) * 2.05, 0.72, Math.sin(a) * 2.05], [Math.cos(a) * 2.22, 0.72, Math.sin(a) * 2.22]));
    }
    return {
      r: 3.05, ctr: [0, 0.65, 0], cam: { yaw: 0.55, pit: 0.42 }, floor: -0.78,
      parts: [
        part('Karkala · 13.21°N 74.99°E', 0, globe, [0, 0, 0]),
        part('Home Beacon', 1, beacon, [0, 0.65, 0]),
        part('4 Career Milestones', 1, sats, [0, 0.2, 0]),
        part('Orbit Path', 0, orbitRing, [0, -0.3, 0])
      ],
      flows: [
        { pts: [[0, 0.65, 0], [1.85, 0.95, 0]], sp: 0.3, n: 2, c: 1 },
        { pts: [[0, 0.65, 0], [-1.85, 0.45, 0.2]], sp: 0.26, n: 2, c: 1 },
        { pts: [[0, 0.65, 0], [0.2, 1.2, 1.85]], sp: 0.28, n: 2, c: 0 },
        { pts: [[0, 0.65, 0], [-0.2, 0.35, -1.85]], sp: 0.25, n: 2, c: 0 }
      ],
      rings: [{ c: [0, 1.65, 0], r0: 0.2, r1: 1.5, per: 2.4, ax: 'y' }, { c: [0, 0.65, 0], r0: 0.5, r1: 2.1, per: 3.2, ax: 'y' }]
    };
  };

  const MODELS = { board, stack };
  const views = [];
  rig.querySelectorAll('canvas[data-hero]').forEach((cv) => {
    const m = MODELS[cv.dataset.hero]();
    const v = view(cv, m, { acc: '#ff5a36', glow: 0.9, spin: 0.28, zoom: 1.12, cy: 0.55, dpr: 4 });
    const sheet = cv.closest('.sheet');
    views.push({ v, sheet });
    if (sheet) {
      sheet.addEventListener('pointerenter', () => v.explode(1));
      sheet.addEventListener('pointerleave', () => v.explode(0));
    }
  });

  const hero = document.getElementById('top');
  if (hero) {
    new IntersectionObserver((es) => es.forEach((e) => views.forEach(({ v }) => (e.isIntersecting ? v.start() : v.stop())))).observe(hero);
  }

  /* Align #top .hero-rig right edge with .hero-version left edge on desktop */
  const syncRigRight = () => {
    const hv = document.querySelector('.hero-version');
    if (hv && innerWidth > 820) {
      const r = hv.getBoundingClientRect();
      if (r.width > 0) {
        const rightPx = Math.max(84, Math.round(innerWidth - r.left + 8));
        rig.style.setProperty('--rig-right', rightPx + 'px');
      }
    }
  };
  syncRigRight();
  addEventListener('resize', syncRigRight, { passive: true });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = 0, ty = 0, cx = 0, cy = 0, dragLock = false;
  if (!reduce) {
    addEventListener('pointermove', (e) => {
      if (dragLock) return;
      if (e.target && e.target.closest && e.target.closest('.hero-contact-card, .h3d-card, .sheet')) return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  (function loop(t) {
    requestAnimationFrame(loop);
    // Tablets and phones use a flowing card deck instead of the desktop spotlight stage.
    // Keep every card visible while the user scrolls naturally through the page.
    if (innerWidth <= 1240) {
      tilt.style.transform = 'none';
      tilt.style.left = '0px';
      tilt.style.top = '0px';
      rig.style.opacity = '1';
      rig.classList.remove('is-intro');
      const introPanel = document.querySelector('#top .panel');
      if (introPanel) {
        introPanel.style.opacity = '';
        introPanel.style.transform = '';
      }
      if (read) read.textContent = 'RESPONSIVE BLUEPRINT DECK';
      return;
    }
    const trackEl = document.getElementById('heroTrack');
    const maxP = trackEl ? Math.max(1, trackEl.offsetHeight - innerHeight) : innerHeight;
    const p = clamp(scrollY / maxP, 0, 1);
    const past = scrollY > maxP + innerHeight;
    const versions = document.querySelectorAll(".hero-version");
    versions.forEach((version, i) => {
      if (i > 0) version.remove();
      else version.classList.toggle("is-leaving", p > 0.92 || past);
    });
    if (past) return;
    const hoveringInteractive = rig.querySelector('.hero-contact-card:hover, .h3d-card:hover');
    if (!hoveringInteractive && !dragLock) {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
    }
    const s = t * 0.001;
    const intro = clamp((p - 0.04) / 0.12, 0, 1);
    const px = (cx * 12) * (1 - intro * 0.85);
    const py = (-cy * 8) * (1 - intro * 0.85);
    // Move #heroTilt via integer left/top (no GPU transform layer) so child card text stays 100% Retina-sharp
    tilt.style.transform = 'none';
    tilt.style.left = Math.round(px) + 'px';
    tilt.style.top = Math.round(py) + 'px';
    const fadeOut = p > 0.92 ? clamp((1 - p) / 0.08, 0, 1) : 1;
    rig.style.opacity = fadeOut.toFixed(3);
    if (read) {
      read.textContent = 'X ' + (cx >= 0 ? '+' : '') + cx.toFixed(2) + ' · Y ' + (cy >= 0 ? '+' : '') + cy.toFixed(2) + ' · Z ' + String(Math.round(90 + p * 320)).padStart(3, '0');
    }
  })(0);

  /* ---------- Drag & Drop for every floating hero card (preserves clicks on links) ---------- */
  const draggables = [...rig.querySelectorAll('.sheet, .h3d-card, .hero-contact-card')];
  let topZ = 30;
  draggables.forEach((el) => {
    let dragging = false, rotating = false, sx = 0, sy = 0, startX = 0, startY = 0, startRect = null, moved = 0;
    const style = getComputedStyle(el);
    const tiltDefault = (axis) => Number.parseFloat(style.getPropertyValue(`--card-tilt-${axis}`)) || 0;
    ['x', 'y', 'z'].forEach((axis) => {
      const key = `tilt${axis.toUpperCase()}`;
      el.dataset[key] = String(tiltDefault(axis));
      el.dataset[`defaultTilt${axis.toUpperCase()}`] = String(tiltDefault(axis));
    });
    const readTilt = (axis) => Number(el.dataset[`tilt${axis.toUpperCase()}`] || 0);
    const writeTilt = (x, y, z) => {
      el.dataset.tiltX = String(x); el.dataset.tiltY = String(y); el.dataset.tiltZ = String(z);
      el.style.setProperty('--card-tilt-x', `${x}deg`);
      el.style.setProperty('--card-tilt-y', `${y}deg`);
      el.style.setProperty('--card-tilt-z', `${z}deg`);
    };
    el.setAttribute('draggable', 'false');
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.querySelectorAll('a, img').forEach((child) => {
      child.setAttribute('draggable', 'false');
      child.addEventListener('dragstart', (e) => e.preventDefault());
    });
    let activeDrag = false;
    el.addEventListener('pointerdown', (e) => {
      if (innerWidth <= 820) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      // Never intercept clicks on inner links/buttons (e.g., Quick Contact pills, Sheet links)
      const innerControl = e.target.closest('a, button, input, select, textarea');
      if (innerControl && innerControl !== el) return;
      dragging = true; activeDrag = false; rotating = e.shiftKey || e.altKey; moved = 0;
      sx = e.clientX; sy = e.clientY;
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      moved = Math.hypot(dx, dy);
      if (!activeDrag) {
        if (moved <= 6) return;
        activeDrag = true;
        if (el.tabIndex >= 0) el.focus({ preventScroll: true });
        if (!rotating) {
          const currentTranslate = getComputedStyle(el).translate;
          const offsets = currentTranslate === 'none' ? [0, 0] : currentTranslate.split(/\s+/).map((part) => Number.parseFloat(part) || 0);
          startX = offsets[0] || 0;
          startY = offsets[1] || 0;
          startRect = el.getBoundingClientRect();
          dragLock = true;
          tx = cx;
          ty = cy;
        }
        el.classList.add(rotating ? 'is-rotating' : 'is-dragging');
        el.style.zIndex = String(++topZ);
        try { el.setPointerCapture(e.pointerId); } catch {}
      }
      if (rotating) {
        writeTilt(
          readTilt('x') - dy * 0.18,
          readTilt('y') + dx * 0.18,
          readTilt('z') + (dx - dy) * 0.035
        );
        return;
      }
      // Free dragging with no viewport clamping; initial resting position remains set
      el.style.translate = `${Math.round(startX + dx)}px ${Math.round(startY + dy)}px`;
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      if (activeDrag && !rotating && moved > 6) {
        el.dataset.userPlaced = 'true';
        el.style.opacity = '1';
      }
      if (activeDrag) {
        try { if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); } catch {}
      }
      activeDrag = false;
      if (!rotating) dragLock = false;
      el.classList.remove('is-dragging');
      el.classList.remove('is-rotating');
      requestAnimationFrame(() => { moved = 0; });
    };
    el.addEventListener('pointerup', endDrag);
    el.addEventListener('pointercancel', endDrag);
    el.addEventListener('click', (e) => {
      if (moved > 6) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    }, true);
    if (!el.matches('a,button,[tabindex]')) el.tabIndex = 0;
    el.addEventListener('keydown', (e) => {
      const axis = e.key.toLowerCase();
      if (!e.shiftKey || !'xyz'.includes(axis) || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const step = e.altKey ? -10 : 10;
      const angles = { x: readTilt('x'), y: readTilt('y'), z: readTilt('z') };
      angles[axis] += step;
      writeTilt(angles.x, angles.y, angles.z);
      el.style.zIndex = String(++topZ);
    });
  });

  /* ---------- Cinematic scroll-linked center spotlight sequence on sticky hero stage ---------- */
  if (!reduce && matchMedia('(min-width:1241px)').matches) {
    const trackEl = document.getElementById('heroTrack');
    const heroPanel = document.querySelector('#top .panel');
    const seq = [
      rig.querySelector('.sheet.a'),
      rig.querySelector('.sheet.b'),
      rig.querySelector('.h3d-exp'),
      rig.querySelector('.h3d-stk'),
      rig.querySelector('.h3d-sys'),
      rig.querySelector('.hero-contact-card')
    ].filter(Boolean);

    // Measure resting offsets inside #heroTilt so spotlighting glides each card cleanly to exact center
    const restCenters = seq.map((el) => ({
      cx: el.offsetLeft + el.offsetWidth / 2,
      cy: el.offsetTop + el.offsetHeight / 2
    }));

    function applyHeroScrollSeq() {
      const maxP = trackEl ? Math.max(1, trackEl.offsetHeight - innerHeight) : innerHeight;
      const p = clamp(scrollY / maxP, 0, 1);
      if (p < 0.04) {
        rig.classList.remove('is-intro');
        if (heroPanel) {
          heroPanel.style.opacity = '';
          heroPanel.style.transform = '';
        }
        seq.forEach((el) => {
          if (el.dataset.userPlaced === 'true') return;
          el.classList.remove('is-spotlight');
          el.style.translate = '';
          el.style.scale = '';
          el.style.opacity = '';
          el.style.zIndex = '';
        });
        return;
      }

      rig.classList.add('is-intro');
      const rigW = tilt.clientWidth || 720;
      const rigH = tilt.clientHeight || 610;
      const targetX = rigW * 0.48;
      const targetY = rigH * 0.48;
      // Gently dim left panel while the cards take center spotlight
      if (heroPanel) {
        heroPanel.style.opacity = (0.35 + (1 - clamp((p - 0.04) / 0.14, 0, 1)) * 0.65).toFixed(3);
      }
      const normP = clamp((p - 0.04) / 0.88, 0, 1);
      // 3-phase rhythm per card: quick glide in -> calm long hold in center -> smooth return to resting hover spot
      const seg = normP * seq.length;
      const activeIdx = Math.min(seq.length - 1, Math.floor(seg));
      const local = seg - activeIdx; // 0..1 within this card's window
      const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
      const easeInCubic = (u) => u * u * u;
      let hold = 1;
      if (local < 0.22) hold = easeOutCubic(local / 0.22);        // fast move in -> slow settle
      else if (local > 0.78) hold = 1 - easeInCubic((local - 0.78) / 0.22); // smooth glide back

      seq.forEach((el, idx) => {
        if (el.classList.contains('is-dragging') || el.dataset.userPlaced === 'true') return;
        const isOn = idx === activeIdx;
        const rc = restCenters[idx];
        if (isOn) {
          const dx = (targetX - rc.cx) * hold;
          const dy = (targetY - rc.cy) * hold;
          // Integer 2D translate at native 1:1 scale so text never blurs
          el.style.translate = Math.round(dx) + 'px ' + Math.round(dy) + 'px';
          el.style.scale = '';
          el.style.opacity = (0.45 + hold * 0.55).toFixed(3);
          el.style.zIndex = '35';
          el.classList.toggle('is-spotlight', hold > 0.45);
        } else {
          // Rest cleanly in its natural hover position, softly dimmed
          el.style.translate = '';
          el.style.scale = '';
          el.style.opacity = '0.24';
          el.style.zIndex = String(4 + idx);
          el.classList.remove('is-spotlight');
        }
      });
    }
    addEventListener('scroll', applyHeroScrollSeq, { passive: true });
    addEventListener('resize', () => {
      seq.forEach((el, idx) => {
        restCenters[idx] = { cx: el.offsetLeft + el.offsetWidth / 2, cy: el.offsetTop + el.offsetHeight / 2 };
      });
      applyHeroScrollSeq();
    }, { passive: true });
    applyHeroScrollSeq();
  }
})();
