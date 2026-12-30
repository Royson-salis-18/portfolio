/* Blueprint intro: a drafting line that assembles pixel-for-pixel into the hero card wireframe.
   Uses its own scroll progress so the page (and hero.js) stays at scrollY = 0. */
(() => {
  if (location.hash || scrollY > 5 || matchMedia('(prefers-reduced-motion: reduce), (max-width: 700px)').matches) return;

  window.__bpiActive = true;

  // Exact outline + internal trace paths from .panel-wire-frame in index.html (viewBox 440 x 700)
  const CARD = 'M52,2 L210,2 L248,28 L416,28 L438,50 L438,246 L420,264 L420,404 L438,422 L438,672 L412,698 L244,698 L230,684 L128,684 L114,698 L24,698 L2,676 L2,346 L18,330 L18,222 L2,206 L2,52 Z';
  const TRACES = [
    'M292,28 L354,88 L438,88',
    'M438,196 L384,250 L384,344 L342,386',
    'M2,130 L38,166 L38,256 L18,276'
  ];
  const PARTS = [
    { num: '01', label: 'Hardware', detail: 'ESP32 · STM32 · RPi' },
    { num: '02', label: 'Software', detail: 'Full-Stack · APIs' },
    { num: '03', label: 'AI / ML', detail: 'Models · Pipelines' },
    { num: '04', label: 'Distributed Systems', detail: 'Docker · Telemetry' }
  ];
  const N = 640, NS = 'http://www.w3.org/2000/svg';

  const root = document.createElement('div');
  root.id = 'bpi';
  root.innerHTML = `<style>
    #bpi{position:fixed;inset:0;z-index:2147483000;color:var(--ink,#f4f4f0);touch-action:none;user-select:none}
    #bpi .bg{position:absolute;inset:0;background-color:var(--bg,#070808);
      background-image:
        radial-gradient(circle at 50% 48%, rgba(255,90,54,.08) 0%, transparent 58%),
        linear-gradient(var(--line2,rgba(244,244,240,.055)) 1px,transparent 1px),
        linear-gradient(90deg,var(--line2,rgba(244,244,240,.055)) 1px,transparent 1px);
      background-size:100% 100%,48px 48px,48px 48px}
    #bpi svg{position:absolute;inset:0;width:100%;height:100%;fill:none;overflow:visible}
    #bpi .stage{position:absolute;inset:0;pointer-events:none}
    #bpi .kicker{position:absolute;left:10%;bottom:calc(50% + 162px);font:600 11.5px/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:#ff6a47}
    #bpi h2{position:absolute;left:10%;right:10%;bottom:calc(50% + 82px);margin:0;font-size:clamp(34px,5vw,74px);font-weight:700;letter-spacing:-.035em;line-height:1.02;color:inherit}
    #bpi .sub{position:absolute;left:10%;right:10%;bottom:calc(50% + 34px);margin:0;font:400 clamp(15px,1.45vw,20px)/1.4 'Space Grotesk',system-ui,sans-serif;color:rgba(244,244,240,.88);letter-spacing:-.01em}
    #bpi .parts-row{position:absolute;left:10%;right:10%;top:calc(50% + 28px);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(14px,2.2vw,34px);align-items:start}
    #bpi .part{position:relative;padding-top:4px;font:700 clamp(17px,1.85vw,26px)/1.15 'Space Grotesk',system-ui,sans-serif;letter-spacing:-.02em;color:rgba(244,244,240,.75);opacity:0;transform:translateY(56px);transition:transform .75s cubic-bezier(.22,1,.36,1),opacity .65s ease,color .45s ease}
    #bpi .part b{display:block;font:600 12px/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.16em;color:#ff6a47;opacity:.85;margin-bottom:8px;transition:opacity .45s ease}
    #bpi .part span{display:block;margin-top:8px;font:500 clamp(11.5px,1vw,13.5px)/1.35 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.03em;color:rgba(244,244,240,.65);transition:color .45s ease}
    #bpi .part.on{color:#ffffff;opacity:1;transform:translateY(0)}
    #bpi .part.on b{opacity:1;color:#ff5a36}
    #bpi .part.on span{color:rgba(255,255,255,.92)}
    #bpi .part::before{content:"";position:absolute;left:0;bottom:calc(100% + 10px);width:2px;height:0;background:rgba(244,244,240,.35);transition:background .45s ease,height .65s cubic-bezier(.22,1,.36,1),box-shadow .45s ease}
    #bpi .part.on::before{background:var(--acc,#ff5a36);height:26px;box-shadow:0 0 12px rgba(255,90,54,.75)}
    #bpi .meta{position:absolute;font:500 11px/1.55 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:rgba(244,244,240,.75)}
    #bpi .corner{position:absolute;width:14px;height:14px;border-color:rgba(244,244,240,.22);border-style:solid;pointer-events:none}
    #bpi .c-tl{top:20px;left:20px;border-width:1px 0 0 1px}
    #bpi .c-bl{bottom:20px;left:20px;border-width:0 0 1px 1px}
    #bpi .c-br{bottom:20px;right:20px;border-width:0 1px 1px 0}
    #bpi .prog{position:absolute;left:36px;bottom:28px;display:flex;align-items:center;gap:14px}
    #bpi .prog-bar{width:140px;height:2px;background:rgba(244,244,240,.14);overflow:hidden}
    #bpi .prog-fill{display:block;height:100%;width:0%;background:var(--acc,#ff5a36)}
    #bpi button{position:absolute;top:24px;right:24px;background:rgba(7,8,8,.7);color:inherit;border:1px solid var(--line,rgba(244,244,240,.2));font:600 10.5px/1 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;padding:11px 16px;cursor:pointer;transition:border-color .2s,color .2s}
    #bpi button:hover,#bpi button:focus-visible{border-color:var(--acc,#ff5a36);color:var(--acc,#ff5a36)}
  </style>
  <div class="bg"></div>
  <svg shape-rendering="geometricPrecision">
    <path class="draw" stroke="rgba(244,244,240,.88)" stroke-width="1.25"/>
    <g class="traces" stroke="rgba(244,244,240,.42)" stroke-width="1" opacity="0">
      <path class="t0"/><path class="t1"/><path class="t2"/>
    </g>
    <rect class="a" width="6" height="6" fill="var(--acc,#ff5a36)"/>
    <rect class="b" width="6" height="6" fill="var(--acc,#ff5a36)"/>
  </svg>
  <div class="stage">
    <span class="corner c-tl"></span>
    <span class="corner c-bl"></span>
    <span class="corner c-br"></span>
    <span class="meta" style="left:36px;top:30px">BUILD · TEST · SHIP</span>
    <span class="kicker">DWG NO. RS-00 // SYSTEM ARCHITECTURE</span>
    <h2>I ship complete systems.</h2>
    <p class="sub">I like to work in the junction of different software and hardware.</p>
    <div class="parts-row">
      ${PARTS.map((pt) => `<span class="part"><b>${pt.num}</b>${pt.label}<span>${pt.detail}</span></span>`).join('')}
    </div>
    <div class="prog">
      <span class="meta" style="position:static">Scroll to assemble · <span class="pct">00%</span></span>
      <span class="prog-bar"><i class="prog-fill"></i></span>
    </div>
  </div>
  <button type="button">Skip intro ↵</button>`;
  document.body.appendChild(root);

  const q = s => root.querySelector(s);
  const path = q('.draw'), tracesG = q('.traces'), tracePaths = [q('.t0'), q('.t1'), q('.t2')];
  const bg = q('.bg'), stage = q('.stage'), a = q('.a'), b = q('.b');
  const pctEl = q('.pct'), fillEl = q('.prog-fill');
  const parts = root.querySelectorAll('.part');

  const samplePath = (dStr, count) => {
    const probe = document.createElementNS(NS, 'path');
    probe.setAttribute('d', dStr);
    q('svg').appendChild(probe);
    const len = probe.getTotalLength();
    const pts = Array.from({ length: count }, (_, i) => {
      const pt = probe.getPointAtLength(len * i / (count - 1));
      return [pt.x, pt.y];
    });
    probe.remove();
    return pts;
  };

  const card = samplePath(CARD, N);
  const tracePts = TRACES.map(d => samplePath(d, 40));

  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  let target = 0, p = 0, touchY = 0, done = false;
  const start = performance.now();

  const push = d => {
    const capped = Math.max(-90, Math.min(90, d));
    target = clamp(target + capped / (innerHeight * 4.2));
  };
  const block = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  const wheel = e => { block(e); push(e.deltaY * (e.deltaMode ? 16 : 1)); };
  const tstart = e => { touchY = e.touches[0].clientY; };
  const tmove = e => { block(e); push((touchY - e.touches[0].clientY) * 1.6); touchY = e.touches[0].clientY; };
  const key = e => {
    if (e.key === 'Escape' || e.key === 'Enter') return remove();
    const d = { ArrowDown: 1, PageDown: 2.5, ' ': 2.5, ArrowUp: -1, PageUp: -2.5 }[e.key];
    if (d) { block(e); push(d * 75); }
  };
  const opts = { capture: true, passive: false };
  const events = [['wheel', wheel], ['touchstart', tstart], ['touchmove', tmove], ['keydown', key]];
  events.forEach(([n, f]) => addEventListener(n, f, opts));

  function abortImmediate() {
    if (done) return;
    done = true;
    events.forEach(([n, f]) => removeEventListener(n, f, opts));
    removeEventListener('scroll', checkScrolled);
    removeEventListener('load', checkScrolled);
    removeEventListener('pageshow', checkScrolled);
    root.remove();
    window.__bpiActive = false;
    window.dispatchEvent(new Event('bpi:done'));
  }

  function checkScrolled() {
    if (location.hash || window.scrollY > 5) abortImmediate();
  }
  addEventListener('scroll', checkScrolled, { passive: true });
  addEventListener('load', checkScrolled, { once: true });
  addEventListener('pageshow', checkScrolled, { passive: true });

  function remove() {
    if (done) return;
    done = true;
    removeEventListener('scroll', checkScrolled);
    removeEventListener('load', checkScrolled);
    removeEventListener('pageshow', checkScrolled);
    root.style.pointerEvents = 'none';
    root.style.transition = 'opacity .45s ease';
    root.style.opacity = 0;
    setTimeout(() => {
      events.forEach(([n, f]) => removeEventListener(n, f, opts));
      root.remove();
      window.__bpiActive = false;
      window.dispatchEvent(new Event('bpi:done'));
    }, 520);
  }
  q('button').onclick = remove;

  const mapSvgPt = (ctm, x, y, fallback) => {
    if (ctm) {
      return [ctm.a * x + ctm.c * y + ctm.e, ctm.b * x + ctm.d * y + ctm.f];
    }
    return [fallback.left + x / 440 * fallback.width, fallback.top + y / 700 * fallback.height];
  };

  const h1El = document.querySelector('#top h1');
  if (h1El) q('h2').style.fontFamily = getComputedStyle(h1El).fontFamily;
  const wireFrameEl = document.querySelector('#top .panel-wire-frame');
  let cachedW = innerWidth, cachedH = innerHeight;
  let cachedCtm = wireFrameEl && typeof wireFrameEl.getScreenCTM === 'function' ? wireFrameEl.getScreenCTM() : null;
  const onIntroResize = () => {
    cachedW = innerWidth;
    cachedH = innerHeight;
    cachedCtm = wireFrameEl && typeof wireFrameEl.getScreenCTM === 'function' ? wireFrameEl.getScreenCTM() : null;
  };
  addEventListener('resize', onIntroResize, { passive: true });

  (function frame(now) {
    if (done) return;
    if (location.hash || window.scrollY > 5) return abortImmediate();
    p += (target - p) * .06;

    const W = cachedW, H = cachedH;
    const ctm = cachedCtm;
    const fallback = { left: W / 2 - 220, top: H / 2 - 350, width: 440, height: 700 };

    const draw = 1 - Math.pow(1 - clamp((now - start) / 1200), 3);
    const m = ease((p - .62) / .28);

    let d = '', first, last;
    const count = Math.max(2, Math.round(N * draw));
    for (let i = 0; i < count; i++) {
      const x0 = W * .1 + W * .8 * i / (N - 1), y0 = H / 2;
      const [tx, ty] = mapSvgPt(ctm, card[i][0], card[i][1], fallback);
      const x = x0 + (tx - x0) * m;
      const y = y0 + (ty - y0) * m;
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      last = [x, y];
      first = first || last;
    }
    path.setAttribute('d', d);
    [[a, first], [b, last]].forEach(([s, pt]) => {
      s.setAttribute('x', (pt[0] - 3).toFixed(1));
      s.setAttribute('y', (pt[1] - 3).toFixed(1));
    });

    const traceOp = ease((p - .78) / .14);
    tracesG.setAttribute('opacity', traceOp.toFixed(3));
    if (traceOp > 0.01) {
      tracePts.forEach((pts, idx) => {
        let td = '';
        for (let i = 0; i < pts.length; i++) {
          const [tx, ty] = mapSvgPt(ctm, pts[i][0], pts[i][1], fallback);
          td += (i ? 'L' : 'M') + tx.toFixed(1) + ' ' + ty.toFixed(1);
        }
        tracePaths[idx].setAttribute('d', td);
      });
    }

    parts.forEach((partEl, i) => partEl.classList.toggle('on', p > .05 + i * .11));
    const pct = Math.min(100, Math.round(p * 100));
    pctEl.textContent = String(pct).padStart(2, '0') + '%';
    fillEl.style.width = pct + '%';

    stage.style.opacity = 1 - ease((p - .60) / .14);
    bg.style.opacity = 1 - ease((p - .88) / .10);
    q('svg').style.opacity = 1 - ease((p - .94) / .06);
    if (p > .992) return remove();
    requestAnimationFrame(frame);
  })(start);
})();
