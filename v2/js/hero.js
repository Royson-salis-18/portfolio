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

      if (M0.sphereCore) {
        const sc = M0.sphereCore, sp = prj(sc.c[0], sc.c[1], sc.c[2]);
        const sr = sc.r * U * ((R * 3.4) / (R * 3.4 - sp[2]));
        g.save();
        g.globalCompositeOperation = 'source-over';
        g.beginPath(); g.arc(sp[0], sp[1], sr, 0, T);
        const sg = g.createRadialGradient(sp[0] - sr * 0.34, sp[1] - sr * 0.34, sr * 0.08, sp[0], sp[1], sr);
        sg.addColorStop(0, '#2a2f36');
        sg.addColorStop(0.5, '#121418');
        sg.addColorStop(1, '#050607');
        g.fillStyle = sg; g.fill();
        g.clip();
        g.strokeStyle = 'rgba(255,255,255,0.045)';
        g.lineWidth = 1;
        for (let k = -4; k <= 4; k++) {
          const yy = sp[1] + k * (sr * 0.22);
          g.beginPath(); g.moveTo(sp[0] - sr, yy); g.lineTo(sp[0] + sr, yy); g.stroke();
        }
        g.restore();
        g.save();
        g.globalCompositeOperation = 'source-over';
        g.beginPath(); g.arc(sp[0], sp[1], sr, Math.PI * 0.9, Math.PI * 1.65);
        g.strokeStyle = 'rgba(255,255,255,0.22)';
        g.lineWidth = 1.2;
        g.stroke();
        g.restore();
      }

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

  const cardTiltEl = document.querySelector('#top .panel');
  if (cardTiltEl && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let dragging = false, hovering = false, flipped = false, cardVisible = true, cardRaf = 0;
    let px = 0, py = 0, rx = 0, ry = 0, vx = 0, vy = 0, targetRy = 0, snapFrontTarget = null, lastT = performance.now();

    const apply = () => {
      cardTiltEl.style.setProperty('--hx', rx.toFixed(2) + 'deg');
      cardTiltEl.style.setProperty('--hy', ry.toFixed(2) + 'deg');
      const mod = ((ry % 360) + 360) % 360;
      const isBack = mod > 90 && mod < 270;
      if (isBack !== flipped) {
        flipped = isBack;
        cardTiltEl.classList.toggle('is-flipped', flipped);
        cardTiltEl.querySelector('.panel-back')?.setAttribute('aria-hidden', String(!flipped));
      }
    };

    const tick = (now) => {
      cardRaf = 0;
      if (!cardVisible || document.hidden) return;
      const dt = Math.min((now - lastT) / 1000, 0.05) || 0.016;
      lastT = now;
      if (!dragging) {
        if (window.__bpiActive) {
          rx = 0; ry = 0; vx = 0; vy = 0;
        } else if (snapFrontTarget !== null) {
          vx *= Math.pow(0.90, dt * 60);
          rx = Math.max(-28, Math.min(28, rx + vx));
          const diff = snapFrontTarget - ry;
          ry += diff * (1 - Math.exp(-dt * 5.2));
          if (Math.abs(diff) < 0.6 && Math.abs(vx) < 0.05) {
            ry = snapFrontTarget;
            snapFrontTarget = null;
            vx = 0;
            vy = 0;
          }
        } else if (Math.abs(vx) > 0.02 || Math.abs(vy) > 0.02) {
          vx *= Math.pow(0.92, dt * 60);
          vy *= Math.pow(0.92, dt * 60);
          rx = Math.max(-28, Math.min(28, rx + vx));
          ry += vy;
        } else if (!hovering) {
          // Slow continuous idle auto-rotation when not interacting
          ry += 7 * dt;
          rx += (Math.sin(now * 0.0007) * 2.2 - rx) * (1 - Math.exp(-dt * 2));
        } else {
          ry += (targetRy - ry) * (1 - Math.exp(-dt * 8));
        }
        apply();
      }
      cardRaf = requestAnimationFrame(tick);
    };
    const kickCard = () => {
      if (cardVisible && !document.hidden && !cardRaf) {
        lastT = performance.now();
        cardRaf = requestAnimationFrame(tick);
      }
    };
    new IntersectionObserver((es) => {
      cardVisible = es[0].isIntersecting;
      if (cardVisible) kickCard();
      else if (cardRaf) { cancelAnimationFrame(cardRaf); cardRaf = 0; }
    }).observe(cardTiltEl);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && cardRaf) { cancelAnimationFrame(cardRaf); cardRaf = 0; }
      else kickCard();
    });

    const setFlip = (next) => {
      const base = Math.round(ry / 360) * 360;
      targetRy = next ? base + 180 : base;
      vy = (targetRy - ry) * 0.14;
    };

    window.HeroCardPhysics = {
      slap(impulseVy = 8.5, impulseVx = -2.8) {
        if (dragging) return;
        const dir = impulseVy >= 0 ? 1 : -1;
        // Spin at least one full turn forward (or back to front if flipped) and always land on the front side
        const nextFront = dir > 0
          ? (Math.floor(ry / 360) + 1) * 360
          : (Math.ceil(ry / 360) - 1) * 360;
        snapFrontTarget = nextFront;
        vx += impulseVx;
        cardTiltEl.classList.add('is-slapped');
        setTimeout(() => cardTiltEl.classList.remove('is-slapped'), 360);
      },
      isDragging() {
        return dragging;
      }
    };

    document.getElementById('flipHeroCard')?.addEventListener('click', () => setFlip(true));
    document.getElementById('flipHeroFront')?.addEventListener('click', () => setFlip(false));
    cardTiltEl.addEventListener('dblclick', (e) => {
      if (e.target.closest('a, button')) return;
      setFlip(!flipped);
    });
    cardTiltEl.addEventListener('pointerenter', () => { hovering = true; targetRy = flipped ? Math.round((ry - 180) / 360) * 360 + 180 : Math.round(ry / 360) * 360; });
    cardTiltEl.addEventListener('pointerleave', () => { hovering = false; });
    cardTiltEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('a, button')) return;
      snapFrontTarget = null;
      dragging = true; px = e.clientX; py = e.clientY; vx = 0; vy = 0;
      cardTiltEl.classList.add('is-dragging');
      cardTiltEl.setPointerCapture(e.pointerId);
    });
    cardTiltEl.addEventListener('pointermove', (e) => {
      if (dragging) {
        const dx = e.clientX - px, dy = e.clientY - py;
        px = e.clientX; py = e.clientY;
        vy = dx * 0.42; vx = -dy * 0.32;
        ry += vy;
        rx = Math.max(-28, Math.min(28, rx + vx));
        apply();
      } else {
        const r = cardTiltEl.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        const base = flipped ? Math.round((ry - 180) / 360) * 360 + 180 : Math.round(ry / 360) * 360;
        targetRy = base + nx * 6;
        rx = -ny * 4.5;
      }
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      cardTiltEl.classList.remove('is-dragging');
      if (cardTiltEl.hasPointerCapture(e.pointerId)) cardTiltEl.releasePointerCapture(e.pointerId);
    };
    cardTiltEl.addEventListener('pointerup', endDrag);
    cardTiltEl.addEventListener('pointercancel', endDrag);
    kickCard();
  }

  const rig = document.getElementById('heroRig');
  const tilt = document.getElementById('heroTilt');
  const read = document.getElementById('heroRead');
  if (!rig || !tilt) return;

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

  /* Profile Snapshot: Karkala Coordinate Beacon + 4 Orbiting Career Milestone Satellites */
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
      sphereCore: { c: [0, 0.65, 0], r: 1.13 },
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

  const views = [];
  rig.querySelectorAll('canvas[data-hero="stack"]').forEach((cv) => {
    const v = view(cv, stack(), { acc: '#ff5a36', glow: 0.9, spin: 0.24, zoom: 1.18, cy: 0.5, dpr: 4 });
    const sheet = cv.closest('.bp-slab');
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

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = 0, ty = 0, cx = 0, cy = 0;
  if (!reduce) {
    addEventListener('pointermove', (e) => {
      if (e.target && e.target.closest && e.target.closest('a, button')) return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const heroPanel = document.querySelector('#top .panel');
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
      if (heroPanel) {
        heroPanel.style.opacity = '';
        heroPanel.style.transform = '';
      }
      if (read) read.textContent = 'RESPONSIVE BLUEPRINT DECK';
      return;
    }
    const trackEl = document.getElementById('heroTrack');
    const maxP = trackEl ? Math.max(1, trackEl.offsetHeight - innerHeight) : innerHeight;
    const p = clamp(scrollY / maxP, 0, 1);
    const past = scrollY > maxP + innerHeight;
    if (past) return;
    cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
    const intro = clamp((p - 0.04) / 0.12, 0, 1);
    const px = (cx * 12) * (1 - intro * 0.85);
    const py = (-cy * 8) * (1 - intro * 0.85);
    // Move #heroTilt via integer left/top (no GPU transform layer) so child card text stays 100% Retina-sharp
    tilt.style.transform = 'none';
    tilt.style.left = Math.round(px) + 'px';
    tilt.style.top = Math.round(py) + 'px';
    const fadeOut = p > 0.92 ? clamp((1 - p) / 0.08, 0, 1) : 1;
    rig.style.opacity = fadeOut.toFixed(3);
    if (heroPanel) heroPanel.style.opacity = fadeOut.toFixed(3);
    if (read) {
      read.textContent = 'X ' + (cx >= 0 ? '+' : '') + cx.toFixed(2) + ' · Y ' + (cy >= 0 ? '+' : '') + cy.toFixed(2) + ' · Z ' + String(Math.round(90 + p * 320)).padStart(3, '0');
    }
  })(0);

  const bpSlab = document.getElementById('bpSlab');
  if (bpSlab && !reduce) {
    rig.addEventListener('pointermove', (e) => {
      if (innerWidth <= 1240) return;
      const r = bpSlab.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      bpSlab.style.setProperty('--bp-rx', `${(0.6 - ny * 1.4).toFixed(2)}deg`);
      bpSlab.style.setProperty('--bp-ry', `${(-1.6 + nx * 1.8).toFixed(2)}deg`);
    }, { passive: true });
    rig.addEventListener('pointerleave', () => {
      bpSlab.style.removeProperty('--bp-rx');
      bpSlab.style.removeProperty('--bp-ry');
    });
  }
})();
