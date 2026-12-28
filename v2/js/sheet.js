/* Parts list on request, leader-line callouts on the live model, depth fade. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', MAX = 5;
  const layer = document.createElement('div');
  layer.id = 'callouts';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true');
  layer.appendChild(svg);
  document.body.appendChild(layer);

  document.querySelectorAll('.scene[data-model]').forEach(sec => {
    const list = sec.querySelector('.parts');
    if (!list || !list.children.length) return;
    const b = document.createElement('button');
    const label = () => list.classList.contains('open') ? 'Hide parts' : `Show all ${list.children.length} parts`;
    b.type = 'button'; b.className = 'parts-toggle'; b.textContent = label();
    b.setAttribute('aria-expanded', 'false');
    b.addEventListener('click', () => {
      list.classList.toggle('open'); b.textContent = label();
      b.setAttribute('aria-expanded', String(list.classList.contains('open')));
    });
    sec.querySelector('.card-links').after(b, list);
  });

  // the soundtrack deck starts folded away so it stops covering the drawing
  const min = document.getElementById('soundtrack-minimize');
  addEventListener('load', () => { if (min && min.getAttribute('aria-expanded') !== 'false') min.click(); });

  // Per-model framing profiles tailored to each 3D assembly's bounding span & side (left/right)
  const MODEL_FRAME = {
    map:     { zoom: 0.72, shift:  0.05 }, // right: microservice cluster + tall server rack
    aris:    { zoom: 0.68, shift: -0.02 }, // left:  enclosure + mast + rain gauge
    armor:   { zoom: 0.66, shift:  0.03 }, // right: wide perimeter ring + separated rider
    nutri:   { zoom: 0.74, shift: -0.01 }, // left:  chamber + sensors
    pie:     { zoom: 0.78, shift:  0.04 }, // right: compact controlled-env chamber
    resume:  { zoom: 0.68, shift:  0.02 }, // left:  funnel + PDF stack + ranked star
    doc:     { zoom: 0.76, shift:  0.04 }, // right: RAG cube + chat display
    fund:    { zoom: 0.76, shift: -0.01 }, // left:  fundraiser platform
    solo:    { zoom: 0.72, shift:  0.05 }, // right: rank stairs + hunter
    rover:   { zoom: 0.64, shift:  0.03 }, // left:  wide tracked rover + extended 6-DOF arm
    saas:    { zoom: 0.70, shift:  0.02 }, // right: multi-node SaaS suite (already offset in script.js)
    gesture: { zoom: 0.74, shift:  0.00 }, // left:  hand wireframe + display
    watch:   { zoom: 0.82, shift:  0.04 }, // right: compact ESP8266 wristwatch
  };

  let key = null, items = [], zoom = 1, shift = 0, lastZoom = -1, lastShift = -9, lastW = 0, lastH = 0;
  const build = (A, sec) => {
    items.forEach(it => { it.g.remove(); it.b.remove(); });
    key = A.key;
    // highlighted parts first, then an even spread of the rest
    const acc = A.parts.filter(p => p.accent).slice(0, 3);
    const rest = A.parts.filter(p => !p.accent);
    const need = MAX - acc.length, step = Math.max(1, Math.floor(rest.length / need));
    const picks = acc.concat(rest.filter((_, i) => i % step === 0).slice(0, need));
    items = picks.map(pt => {
      const geo = pt.line.geometry;
      geo.computeBoundingBox();
      const mid = geo.boundingBox.getCenter(new THREE.Vector3());
      // pin the dot to a real vertex, so it never floats in empty space
      const pos = geo.attributes.position, q = new THREE.Vector3(), c = mid.clone();
      let best = Infinity;
      for (let i = 0; i < pos.count; i++) {
        const d = q.fromBufferAttribute(pos, i).distanceToSquared(mid);
        if (d < best) { best = d; c.copy(q); }
      }
      const g = document.createElementNS(NS, 'g');
      if (pt.accent) g.setAttribute('class', 'acc');
      const line = document.createElementNS(NS, 'polyline');
      const dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('r', '3.5');
      g.append(line, dot); svg.appendChild(g);
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = pt.line.userData.name;
      const hot = v => { A.chipHover = v; A.chipIdx = v ? pt.idx : -1; };
      b.onpointerenter = b.onfocus = () => hot(true);
      b.onpointerleave = b.onblur = () => hot(false);
      b.onclick = () => sec.querySelectorAll('.part-chip')[pt.idx]?.click();
      layer.appendChild(b);
      return { pt, c, g, line, dot, b, v: new THREE.Vector3(), curLy: null };
    });
  };

  window.sheetFrame = (A, cam, scene, dt = 0.016) => {
    const sec = A && A.key && document.querySelector(`.scene[data-model="${A.key}"]`);
    if (scene) {
      // nearer lines stay bright, far ones sink into the background
      if (!scene.fog) scene.fog = new THREE.Fog(0x050506, 1, 100);
      scene.fog.color.setHex(document.body.classList.contains('light') ? 0x062048 : 0x050506);
      const d = sec && !document.body.classList.contains('light') ? cam.position.distanceTo(A.group.position) : 0;
      scene.fog.near = d ? d - 2.5 : 80; scene.fog.far = d ? d + 8 : 200;
    }
    const r = sec && sec.getBoundingClientRect();
    // Smoothly blend camera pull & horizontal offset by A.bld (0..1) so transitions between projects never kick back
    const wide = !!sec && innerWidth >= 960, left = wide && sec.classList.contains('left');
    const bld = wide ? Math.max(0, Math.min(1, A.bld || 0)) : 0;
    const prof = (A && MODEL_FRAME[A.key]) || { zoom: 0.72, shift: left ? 0.00 : 0.04 };
    const tZoom = 1 + (prof.zoom - 1) * bld;
    const tShift = prof.shift * bld;
    const camK = 1 - Math.exp(-dt * 4.5);
    zoom += (tZoom - zoom) * camK;
    shift += (tShift - shift) * camK;
    if (Math.abs(zoom - lastZoom) > 1e-4 || Math.abs(shift - lastShift) > 1e-4 || lastW !== innerWidth || lastH !== innerHeight) {
      lastZoom = zoom; lastShift = shift; lastW = innerWidth; lastH = innerHeight;
      cam.zoom = zoom;
      cam.setViewOffset(innerWidth, innerHeight, shift * innerWidth, -(1 - zoom) * 0.14 * innerHeight, innerWidth, innerHeight);
    }
    const centred = !!r && Math.abs(r.top + r.height / 2 - innerHeight / 2) < innerHeight * 0.3;
    document.body.classList.toggle('on-sheet', !!r && r.top < innerHeight / 2 && r.bottom > innerHeight / 2);
    const on = !!sec && innerWidth >= 960 && centred && A.bld > 0.85;
    layer.classList.toggle('on', on);
    if (!on) return;
    if (A.key !== key) build(A, sec);

    const textLeft = sec.classList.contains('left');
    layer.classList.toggle('to-left', !textLeft);
    const W = innerWidth, H = innerHeight, bw = 192;
    const x = textLeft ? W - bw - 104 : 36;           // clear of the section rail & model
    const edge = textLeft ? x - 6 : x + bw + 6;
    items.forEach(it => {
      it.v.copy(it.c); it.pt.line.localToWorld(it.v).project(cam);
      it.sx = (it.v.x + 1) / 2 * W; it.sy = (1 - it.v.y) / 2 * H;
      it.ok = Number.isFinite(it.sx) && it.sx > (textLeft ? W * 0.38 : 0) && it.sx < (textLeft ? W : W * 0.62) && it.sy > 0 && it.sy < H;
      it.g.style.display = it.b.style.display = it.ok ? '' : 'none';
    });
    const shown = items.filter(i => i.ok).sort((a, b) => a.sy - b.sy);
    const top = 120, bottom = H - 130, gap = 76;
    shown.forEach((it, i) => { it.ly = Math.max(i ? shown[i - 1].ly + gap : top, Math.min(it.sy, bottom)); });
    for (let i = shown.length - 1; i >= 0; i--) shown[i].ly = Math.min(shown[i].ly, i === shown.length - 1 ? bottom : shown[i + 1].ly - gap);
    const labelK = 1 - Math.exp(-dt * 14);
    shown.forEach(it => {
      it.curLy = it.curLy === null ? it.ly : it.curLy + (it.ly - it.curLy) * labelK;
      const elbow = edge + (textLeft ? -36 : 36);
      it.line.setAttribute('points', `${edge},${it.curLy.toFixed(1)} ${elbow},${it.curLy.toFixed(1)} ${it.sx.toFixed(1)},${it.sy.toFixed(1)}`);
      it.dot.setAttribute('cx', it.sx.toFixed(1)); it.dot.setAttribute('cy', it.sy.toFixed(1));
      it.b.style.transform = `translate3d(${x.toFixed(1)}px, calc(${it.curLy.toFixed(1)}px - 50%), 0)`;
    });
  };
})();
