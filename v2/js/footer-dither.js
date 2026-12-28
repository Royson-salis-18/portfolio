/* Procedural Ordered-Dither Horizon Canvas for Desktop & Mobile Footers */
(() => {
  const canvases = [...document.querySelectorAll('.foot-dither-canvas')];
  if (!canvases.length) return;

  // 4x4 Bayer matrix normalized 0..15
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function getPalette() {
    const b = document.body;
    if (b.classList.contains('paper')) {
      return { bg: '#f5f7fb', c1: '#60a5fa', c2: '#2563eb', c3: '#1d4ed8' };
    }
    if (b.classList.contains('light')) {
      return { bg: '#071a36', c1: '#2563eb', c2: '#60a5fa', c3: '#93c5fd' };
    }
    return { bg: '#060607', c1: '#4b5563', c2: '#6b7280', c3: '#9ca3af' };
  }

  function densityAt(nx, ny) {
    // Multi-octave organic cloud/wave ridge profile along bottom edge
    const ridge1 = 0.42 + 0.16 * Math.sin(nx * 5.2 + 0.4) + 0.08 * Math.cos(nx * 11.7 - 0.8) + 0.04 * Math.sin(nx * 23.0);
    const ridge2 = 0.68 + 0.11 * Math.cos(nx * 6.4 + 1.3) + 0.06 * Math.sin(nx * 14.3);
    const cloud = Math.sin(nx * 9.1 + ny * 4.2) * Math.cos(nx * 4.7 - ny * 6.1) * 0.14;
    const base = Math.max(0, (ny - ridge1 + cloud) / (1 - ridge1));
    const crest = ny > ridge2 ? 0.25 : 0;
    return Math.min(1, Math.max(0, base * 0.95 + crest));
  }

  function drawCanvas(cv) {
    const rect = cv.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const pal = getPalette();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    const cell = 5;
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);

    for (let ry = 0; ry < rows; ry++) {
      const ny = ry / Math.max(1, rows - 1);
      for (let rx = 0; rx < cols; rx++) {
        const nx = rx / Math.max(1, cols - 1);
        const d = densityAt(nx, ny);
        const thresh = (BAYER[ry & 3][rx & 3] + 0.5) / 16;
        if (d <= thresh) continue;

        const px = rx * cell + cell * 0.5;
        const py = ry * cell + cell * 0.5;

        if (d > 0.78) {
          // Crosshatch 'x' in dense bands
          ctx.strokeStyle = pal.c3;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px - 1.5, py - 1.5);
          ctx.lineTo(px + 1.5, py + 1.5);
          ctx.moveTo(px + 1.5, py - 1.5);
          ctx.lineTo(px - 1.5, py + 1.5);
          ctx.stroke();
        } else if (d > 0.48) {
          // Plus '+' or crisp square dot
          ctx.fillStyle = pal.c2;
          ctx.fillRect(px - 1.2, py - 1.2, 2.4, 2.4);
        } else {
          ctx.fillStyle = pal.c1;
          ctx.fillRect(px - 0.9, py - 0.9, 1.8, 1.8);
        }
      }
    }
  }

  const renderAll = () => canvases.forEach(drawCanvas);
  renderAll();

  let rAF = 0;
  window.addEventListener('resize', () => {
    if (rAF) return;
    rAF = requestAnimationFrame(() => { rAF = 0; renderAll(); });
  }, { passive: true });

  new MutationObserver(() => renderAll()).observe(document.body, {
    attributes: true,
    attributeFilter: ['class']
  });
})();
