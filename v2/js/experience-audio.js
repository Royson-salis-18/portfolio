/* Desktop-only, opt-in original phonk-leaning EDM score and scroll introduction. */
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
  const bpm = 140;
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
      // Original soft-clipped mid-bass for a louder, rougher phonk edge.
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
    osc.frequency.setValueAtTime(118, at);
    osc.frequency.exponentialRampToValueAtTime(42, at + 0.16);
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(0.66, at + 0.006);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
    osc.connect(amp).connect(master);
    osc.start(at);
    osc.stop(at + 0.24);
  };
  const bassHit = (frequency, at, duration = 0.28, accent = false) => {
    const osc = context.createOscillator();
    const filter = context.createBiquadFilter();
    const amp = context.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequency, at);
    osc.detune.setValueAtTime(accent ? -5 : 4, at);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(accent ? 320 : 220, at);
    filter.frequency.exponentialRampToValueAtTime(accent ? 720 : 420, at + 0.045);
    filter.frequency.exponentialRampToValueAtTime(150, at + duration);
    filter.Q.value = 1.8;
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(accent ? 0.2 : 0.15, at + 0.012);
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
    subAmp.gain.exponentialRampToValueAtTime(accent ? 0.16 : 0.12, at + 0.01);
    subAmp.gain.exponentialRampToValueAtTime(0.0001, at + duration * 1.2);
    sub.connect(subAmp).connect(master);
    sub.start(at);
    sub.stop(at + duration * 1.2 + 0.025);
  };
  const cowbell = (at, note = 0) => {
    // Two short, inharmonic square-wave partials give the hook a phonk cowbell edge.
    [560, 845].forEach((base, index) => {
      const osc = context.createOscillator();
      const filter = context.createBiquadFilter();
      const amp = context.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(base * Math.pow(2, note / 12), at);
      filter.type = 'bandpass';
      filter.frequency.value = base * Math.pow(2, note / 12);
      filter.Q.value = 3.2;
      amp.gain.setValueAtTime(0.0001, at);
      amp.gain.exponentialRampToValueAtTime(index ? 0.042 : 0.06, at + 0.004);
      amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
      osc.connect(filter).connect(amp).connect(master);
      osc.start(at);
      osc.stop(at + 0.135);
    });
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
    if (beat % 4 === 0) kick(at);
    if (beat % 2 === 0) hat(at, beat === 14);
    if ([3, 7, 11, 14].includes(beat) && (bar % 2 === 1 || drop)) cowbell(at, [0, 3, 7, 10][(beat >> 2) % 4]);
    if (beat === 4 || beat === 12) {
      tone(178, at, 0.11, 'triangle', 0.055, 900);
      snare(at);
    }
    if (drop && beat % 4 === 2) tone(1320, at, 0.035, 'square', 0.012, 7800);

    // Original phonk/EDM score: four-on-the-floor, saturated syncopated bass and an original cowbell phrase.
    const roots = [55, 49, 65.41, 58.27];
    const root = roots[bar % roots.length];
    const bassPattern = [0, null, 0, 7, null, 0, null, 10, 0, null, 7, null, 3, null, 10, null];
    if (bassPattern[beat] !== null) bassHit(root * Math.pow(2, bassPattern[beat] / 12), at, drop ? 0.32 : 0.26, beat % 4 === 0);
    const arp = [0, 3, 7, 10, 12, 10, 7, 3];
    if (beat % 2 === 1) tone(root * 4 * Math.pow(2, arp[(beat >> 1) % arp.length] / 12), at, 0.14, 'triangle', 0.022, 5200);
    if (beat === 0 || (drop && beat === 8)) {
      const chord = [root * 2, root * 2 * Math.pow(2, 3 / 12), root * 2 * Math.pow(2, 7 / 12)];
      chord.forEach((hz) => tone(hz, at, drop ? 0.42 : 1.55, drop ? 'sawtooth' : 'sine', drop ? 0.013 : 0.018, drop ? 2400 : 1500));
    }
    if (drop && beat % 2 === 1) tone(root * 8 * Math.pow(2, arp[(beat >> 1) % arp.length] / 12), at, 0.19, 'sawtooth', 0.012, 6200);
  };
  const snare = (at) => {
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.14), context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const amp = context.createGain();
    filter.type = 'bandpass'; filter.frequency.value = 2100; filter.Q.value = 0.8;
    amp.gain.setValueAtTime(0.17, at);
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
    toggle.setAttribute('aria-label', playing ? 'Pause the original heavy phonk EDM soundtrack' : 'Play the original heavy phonk EDM soundtrack');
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
