/* Desktop-only, opt-in original cinematic electronic-rock score and scroll introduction. */
(() => {
  const gate = document.getElementById('experience-gate');
  const toggle = document.getElementById('soundtrack-toggle');
  if (!gate || !toggle) return;

  const desktop = matchMedia('(min-width: 821px)');
  let context = null;
  let master = null;
  let limiter = null;
  let bassSaturation = null;
  let scheduler = 0;
  let nextStepAt = 0;
  let step = 0;
  let playing = false;
  const bpm = 126;
  const stepSeconds = 60 / bpm / 4;

  const makeContext = () => {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    context ||= new Audio();
    if (!master) {
      master = context.createGain();
      master.gain.value = 0;
      limiter = context.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 6;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.004;
      limiter.release.value = 0.18;
      master.connect(limiter).connect(context.destination);
      // Saturated bass gives the original electronic-rock score a heavier low end.
      bassSaturation = context.createWaveShaper();
      const curve = new Float32Array(2048);
      for (let i = 0; i < curve.length; i++) {
        const x = (i * 2) / (curve.length - 1) - 1;
        curve[i] = Math.tanh(x * 3.8) / Math.tanh(3.8);
      }
      bassSaturation.curve = curve;
      bassSaturation.oversample = '4x';
      bassSaturation.connect(master);
      master.gain.setTargetAtTime(0.88, context.currentTime, 0.45);
    }
    return true;
  };
  const tone = (frequency, start, duration, type, volume, filterHz = 12000) => {
    const osc = context.createOscillator();
    const amp = context.createGain();
    const filter = context.createBiquadFilter();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, start);
    amp.gain.setValueAtTime(0.0001, start);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(filter).connect(amp).connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  };
  const kick = (at) => {
    const osc = context.createOscillator();
    const amp = context.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(152, at);
    osc.frequency.exponentialRampToValueAtTime(38, at + 0.19);
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(0.78, at + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.28);
    osc.connect(amp).connect(master);
    osc.start(at);
    osc.stop(at + 0.3);
    tone(1450, at, 0.018, 'triangle', 0.09, 3200);
  };
  const bassHit = (frequency, at, duration = 0.28, accent = false) => {
    const osc = context.createOscillator();
    const filter = context.createBiquadFilter();
    const amp = context.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequency, at);
    osc.detune.setValueAtTime(accent ? -5 : 4, at);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(accent ? 380 : 260, at);
    filter.frequency.exponentialRampToValueAtTime(accent ? 1050 : 640, at + 0.05);
    filter.frequency.exponentialRampToValueAtTime(125, at + duration);
    filter.Q.value = 1.8;
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(accent ? 0.24 : 0.18, at + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(filter).connect(amp).connect(bassSaturation || master);
    osc.start(at);
    osc.stop(at + duration + 0.025);
    // A clean sub layer keeps the distorted mid-bass punchy on small speakers.
    const sub = context.createOscillator();
    const subAmp = context.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(frequency / 2, at);
    subAmp.gain.setValueAtTime(0.0001, at);
    subAmp.gain.exponentialRampToValueAtTime(accent ? 0.2 : 0.15, at + 0.01);
    subAmp.gain.exponentialRampToValueAtTime(0.0001, at + duration * 1.2);
    sub.connect(subAmp).connect(master);
    sub.start(at);
    sub.stop(at + duration * 1.2 + 0.025);
  };
  const anthemChord = (root, at, minor, duration, energy) => {
    const notes = [0, minor ? 3 : 4, 7, 12];
    notes.forEach((interval, index) => {
      const osc = context.createOscillator();
      const filter = context.createBiquadFilter();
      const amp = context.createGain();
      const frequency = root * 4 * Math.pow(2, interval / 12);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(frequency, at);
      osc.detune.setValueAtTime(index % 2 ? 5 : -5, at);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, at);
      filter.frequency.exponentialRampToValueAtTime(2200, at + Math.min(0.32, duration * 0.35));
      filter.Q.value = 0.7;
      amp.gain.setValueAtTime(0.0001, at);
      amp.gain.exponentialRampToValueAtTime(energy / notes.length, at + 0.12);
      amp.gain.setTargetAtTime(0.0001, at + duration * 0.62, Math.max(0.08, duration * 0.2));
      osc.connect(filter).connect(amp).connect(master);
      osc.start(at);
      osc.stop(at + duration + 0.08);
    });
  };
  const crash = (at) => {
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.9), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const amp = context.createGain();
    source.buffer = buffer;
    filter.type = 'highpass'; filter.frequency.value = 5200;
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(0.11, at + 0.035);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.86);
    source.connect(filter).connect(amp).connect(master);
    source.start(at); source.stop(at + 0.9);
  };
  const hat = (at, open = false) => {
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.06), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const amp = context.createGain();
    source.buffer = buffer;
    filter.type = 'highpass';
    filter.frequency.value = open ? 6500 : 8200;
    amp.gain.setValueAtTime(open ? 0.055 : 0.025, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + (open ? 0.16 : 0.045));
    source.connect(filter).connect(amp).connect(master);
    source.start(at);
  };
  const scheduleStep = (n, at) => {
    const bar = Math.floor(n / 16) % 8;
    const beat = n % 16;
    const drop = bar >= 4;
    if (beat % 4 === 0 && (drop || beat === 0 || beat === 8)) kick(at);
    if (beat % 2 === 0) hat(at, drop && beat === 14);
    if (drop && bar === 4 && beat === 0) crash(at);
    if (beat === 4 || beat === 12) {
      tone(185, at, 0.14, 'triangle', 0.075, 760);
      snare(at);
    }

    // Original cinematic electronic-rock score: minor-key pulse, broad power chords and a rising motif.
    const roots = [55, 43.65, 65.41, 49];
    const root = roots[bar % roots.length];
    const minor = bar % 4 === 0;
    if (beat === 0) {
      anthemChord(root, at, minor, 1.42, drop ? 0.38 : 0.24);
      if (drop) anthemChord(root, at + 0.006, minor, 1.12, 0.2);
    }
    const bassPattern = [0, null, null, 7, null, 0, 10, null, 0, null, 7, null, 3, null, 10, null];
    if (bassPattern[beat] !== null && (drop || beat % 8 !== 4)) bassHit(root * Math.pow(2, bassPattern[beat] / 12), at, drop ? 0.3 : 0.23, beat % 4 === 0);
    const melody = [24, 19, 17, 15, 12, 15, 14, 12];
    if (drop && [2, 6, 10, 14].includes(beat)) {
      const note = melody[(bar + (beat >> 1)) % melody.length];
      tone(55 * Math.pow(2, note / 12), at, 0.27, 'triangle', 0.042, 3400);
      tone(55 * Math.pow(2, note / 12) * 2, at, 0.18, 'sawtooth', 0.012, 5200);
    }
  };
  const snare = (at) => {
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.14), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const amp = context.createGain();
    filter.type = 'bandpass'; filter.frequency.value = 2100; filter.Q.value = 0.8;
    amp.gain.setValueAtTime(0.22, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.13);
    source.buffer = buffer; source.connect(filter).connect(amp).connect(master);
    source.start(at); source.stop(at + 0.145);
    tone(145, at, 0.12, 'triangle', 0.045, 500);
  };
  const pump = () => {
    while (nextStepAt < context.currentTime + 0.12) {
      scheduleStep(step++, nextStepAt);
      nextStepAt += stepSeconds;
    }
  };
  const updateButton = () => {
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? 'Pause the original cinematic electronic-rock soundtrack' : 'Play the original cinematic electronic-rock soundtrack');
    const label = toggle.querySelector('.music-label');
    if (label) label.textContent = playing ? 'SOUND ON' : 'SOUND OFF';
    toggle.classList.toggle('is-playing', playing);
  };
  const startMusic = async () => {
    if (!desktop.matches || !makeContext()) return false;
    await context.resume();
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(0.88, context.currentTime, 0.22);
    nextStepAt = context.currentTime + 0.05;
    step = 0;
    playing = true;
    scheduler = window.setInterval(pump, 25);
    updateButton();
    return true;
  };
  const stopMusic = () => {
    if (!playing) return;
    playing = false;
    window.clearInterval(scheduler);
    if (master && context) master.gain.setTargetAtTime(0.0001, context.currentTime, 0.12);
    updateButton();
  };
  toggle.addEventListener('click', () => playing ? stopMusic() : startMusic());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playing) stopMusic();
  });

  const closeGate = (target) => {
    if (gate.hidden) return;
    gate.hidden = true;
    document.body.classList.remove('intro-open');
    if (target) {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      document.getElementById('top')?.setAttribute('tabindex', '-1');
      document.getElementById('top')?.focus({ preventScroll: true });
    }
  };
  gate.querySelector('[data-gate-start]')?.addEventListener('click', () => closeGate());
  gate.querySelector('[data-gate-projects]')?.addEventListener('click', () => closeGate('#rca'));
  gate.querySelector('[data-gate-sound]')?.addEventListener('click', async () => {
    await startMusic();
    closeGate();
  });
  gate.addEventListener('click', () => closeGate());
  gate.addEventListener('wheel', (event) => {
    if (gate.hidden) return;
    const delta = event.deltaY || 40;
    closeGate();
    requestAnimationFrame(() => window.scrollBy({ top: delta, behavior: 'smooth' }));
  }, { passive: true });
  let touchStartY = null;
  gate.addEventListener('touchstart', (event) => { touchStartY = event.touches[0]?.clientY ?? null; }, { passive: true });
  gate.addEventListener('touchend', (event) => {
    if (gate.hidden || touchStartY == null) return;
    const touchEndY = event.changedTouches[0]?.clientY ?? touchStartY;
    const delta = touchStartY - touchEndY;
    touchStartY = null;
    if (Math.abs(delta) < 12) return;
    closeGate();
    requestAnimationFrame(() => window.scrollBy({ top: delta, behavior: 'smooth' }));
  });
  gate.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow') || event.key === 'PageDown' || event.key === ' ') {
      event.preventDefault();
      closeGate();
      requestAnimationFrame(() => window.scrollBy({ top: innerHeight * 0.72, behavior: 'smooth' }));
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) closeGate();
  });
  const showGate = () => {
    if (!desktop.matches) return;
    gate.hidden = false;
    document.body.classList.add('intro-open');
    requestAnimationFrame(() => gate.querySelector('[data-gate-start]')?.focus({ preventScroll: true }));
  };
  if (document.body.classList.contains('ready')) showGate();
  else document.addEventListener('portfolio:ready', showGate, { once: true });
  const readyWatch = new MutationObserver(() => {
    if (document.body.classList.contains('ready')) {
      readyWatch.disconnect();
      showGate();
    }
  });
  if (!document.body.classList.contains('ready')) readyWatch.observe(document.body, { attributes: true, attributeFilter: ['class'] });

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
})();
