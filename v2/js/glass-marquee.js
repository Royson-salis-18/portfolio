/* QPC-style Glass Marquee for #qpcHeroMarquee using Three.js r128 */
(() => {
  const el = document.getElementById('qpcHeroMarquee');
  const T = window.THREE;
  if (!el || !T) return;

  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const css = getComputedStyle(el);
  const names = [...el.querySelectorAll('li')].map((li) => li.textContent.trim()).filter(Boolean);
  if (!names.length) return;

  const VELO = 0.14;
  const TESTO = /* glsl */`
    uniform sampler2D uTesto;
    uniform vec2 uRis;
    uniform vec2 uTile;
    uniform float uScorri;
    uniform vec3 uFondo;
    uniform vec3 uInk;
    vec2 uv(vec2 p) { return vec2((p.x + uScorri) / uTile.x, p.y / uTile.y + 0.5); }
    float testo(vec2 p) { return texture2D(uTesto, uv(p)).a; }
  `;

  const FONDO_VERT = /* glsl */`
    void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }
  `;

  const FONDO_FRAG = /* glsl */`
    ${TESTO}
    void main() {
      float t = testo(gl_FragCoord.xy - uRis * 0.5);
      gl_FragColor = vec4(mix(uFondo, uInk, t * 0.82), 1.0);
    }
  `;

  const VETRO_VERT = /* glsl */`
    varying vec3 vNormale;
    varying vec3 vPos;
    void main() {
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      vNormale = normalMatrix * normal;
      vPos = p.xyz;
      gl_Position = projectionMatrix * p;
    }
  `;

  const NORMALI_FRAG = /* glsl */`
    varying vec3 vNormale;
    void main() { gl_FragColor = vec4(normalize(vNormale), 1.0); }
  `;

  const VETRO_FRAG = /* glsl */`
    ${TESTO}
    uniform sampler2D uRetro;
    uniform float uLato;
    uniform float uRifrazione;
    uniform float uBlur;
    uniform float uAberrazione;
    uniform float uZRadius;
    varying vec3 vNormale;
    varying vec3 vPos;

    const float IOR = 1.45;
    const int CAMPIONI = 16;

    float pannello(vec3 d, vec3 dir, float apertura, float bordo) {
      return smoothstep(apertura - bordo, apertura + bordo, dot(d, normalize(dir)));
    }

    float studio(vec3 d) {
      float l = pannello(d, vec3(-1.0, 0.35, 0.35), 0.88, 0.04);
      l += 0.8 * pannello(d, vec3(1.0, 0.25, 0.0), 0.9, 0.04);
      l += 0.9 * pannello(d, vec3(0.15, 1.0, 0.2), 0.9, 0.05);
      l += 0.9 * pannello(d, vec3(-0.7, 0.2, -1.0), 0.93, 0.03);
      l += 0.7 * pannello(d, vec3(0.8, -0.1, -1.0), 0.93, 0.03);
      l += 0.12 * smoothstep(-0.2, 1.0, d.y);
      return l;
    }

    vec2 curva(vec3 n) {
      float r = length(n.xy);
      return n.xy * pow(max(r, 1e-4), mix(4.2, 0.2, uZRadius));
    }

    void main() {
      vec3 v = normalize(-vPos);
      vec3 n = normalize(vNormale);
      vec4 b = texture2D(uRetro, gl_FragCoord.xy / uRis);
      vec3 nb = b.a > 0.5 ? normalize(b.xyz) : vec3(n.xy, -n.z);

      vec2 p = gl_FragCoord.xy - uRis * 0.5;
      vec2 piega = (curva(n) + curva(nb) * 0.5) * uRifrazione * uLato * 0.62;
      vec3 k = 1.0 + vec3(-1.0, 0.0, 1.0) * uAberrazione * 0.32;

      vec3 t = vec3(0.0);
      float giro = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
      float raggio = (VELO + uBlur * (1.0 - VELO)) * uLato * 0.06;
      for (int i = 0; i < CAMPIONI; i++) {
        float a = float(i) * 2.39996 + giro;
        vec2 s = vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / float(CAMPIONI)) * raggio;
        t.r += testo(p - piega * k.r + s);
        t.g += testo(p - piega * k.g + s);
        t.b += testo(p - piega * k.b + s);
      }
      t /= float(CAMPIONI);

      float radente = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 3.0);
      float fuori = studio(reflect(-v, n)) * (0.35 + 0.65 * radente) + 0.3 * radente;
      vec3 dentro = refract(-v, n, 1.0 / IOR);
      vec3 esce = refract(dentro, -nb, IOR);
      if (dot(esce, esce) < 0.01) esce = reflect(dentro, -nb);
      float interno = studio(esce) * 0.3;

      vec3 luce = vec3(0.95, 0.97, 1.0) * (fuori + interno * 0.6);
      vec3 colore = mix(uFondo, uInk, t * 0.72) + luce * 0.78;
      gl_FragColor = vec4(colore, 1.0);
    }
  `;

  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.autoClear = false;
  const canvas = renderer.domElement;
  canvas.className = 'qpc-glass-marquee__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  el.append(canvas);

  const camera = new T.PerspectiveCamera(22, 1, 0.1, 100);
  const retro = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
  const carta = document.createElement('canvas');

  const uniforms = {
    uTesto: { value: null },
    uRetro: { value: retro.texture },
    uRis: { value: new T.Vector2() },
    uLato: { value: 1 },
    uTile: { value: new T.Vector2(1, 1) },
    uScorri: { value: 0 },
    uFondo: { value: new T.Vector3(0.02, 0.02, 0.024) },
    uInk: { value: new T.Vector3(0.95, 0.95, 0.94) },
    uRifrazione: { value: 0.38 },
    uBlur: { value: 0.06 },
    uAberrazione: { value: 0.45 },
    uZRadius: { value: 0.52 },
  };

  const fondo = new T.Scene();
  const piano = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({ uniforms, vertexShader: FONDO_VERT, fragmentShader: FONDO_FRAG, depthTest: false, depthWrite: false })
  );
  piano.frustumCulled = false;
  fondo.add(piano);

  const matRetro = new T.ShaderMaterial({ vertexShader: VETRO_VERT, fragmentShader: NORMALI_FRAG, side: T.BackSide });
  const matVetro = new T.ShaderMaterial({ uniforms, vertexShader: VETRO_VERT, fragmentShader: VETRO_FRAG, transparent: true });

  const vetro = new T.Scene();
  const mira = new T.Group();
  const oggetto = new T.Group();
  // Procedural faceted glass torus-knot / crystal core
  const geo = new T.TorusKnotGeometry(0.32, 0.11, 128, 24);
  const mesh = new T.Mesh(geo, matVetro);
  oggetto.add(mesh);
  vetro.add(mira.add(oggetto));

  let raf = 0;
  function scrivi() {
    const dpr = renderer.getPixelRatio();
    const corpo = parseFloat(css.fontSize) || 120;
    const gap = parseFloat(css.columnGap) || 40;
    const font = `${css.fontWeight || '600'} ${corpo}px ${css.fontFamily}`;
    const c = carta.getContext('2d');
    c.font = font;
    const misure = names.map((n) => c.measureText(n));
    const w = Math.max(2, misure.reduce((acc, m) => acc + m.width + gap, 0));
    const su = Math.max(10, ...misure.map((m) => m.actualBoundingBoxAscent || corpo * 0.75));
    const giu = Math.max(4, ...misure.map((m) => m.actualBoundingBoxDescent || corpo * 0.2));
    const h = (su + giu) * 1.25;

    const max = Math.min(renderer.capabilities.maxTextureSize || 4096, 4096);
    const s = Math.min(dpr, max / w, max / h);
    carta.width = Math.ceil(w * s);
    carta.height = Math.ceil(h * s);

    c.scale(carta.width / w, carta.height / h);
    c.font = font;
    c.fillStyle = '#fff';
    let x = gap / 2;
    names.forEach((name, i) => {
      c.fillText(name, x, h / 2 + (su - giu) / 2);
      x += misure[i].width + gap;
    });

    if (uniforms.uTesto.value) uniforms.uTesto.value.dispose();
    const tex = new T.CanvasTexture(carta);
    tex.wrapS = T.RepeatWrapping;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    uniforms.uTesto.value = tex;
    uniforms.uTile.value.set(w * dpr, h * dpr);
  }

  function misura() {
    const { clientWidth: w, clientHeight: h } = el;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(uniforms.uRis.value);
    retro.setSize(uniforms.uRis.value.x, uniforms.uRis.value.y);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    scrivi();
  }

  function syncTheme() {
    const blue = document.body.classList.contains('light');
    if (blue) {
      uniforms.uFondo.value.set(8 / 255, 30 / 255, 63 / 255);
      uniforms.uInk.value.set(238 / 255, 245 / 255, 255 / 255);
    } else {
      uniforms.uFondo.value.set(5 / 255, 5 / 255, 6 / 255);
      uniforms.uInk.value.set(244 / 255, 244 / 255, 242 / 255);
    }
  }

  const punta = { x: 0, y: 0 };
  let prima = performance.now();
  let giro = 0;

  function disegna() {
    syncTheme();
    oggetto.rotation.set(0.25, giro, 0.15);
    const lato = Math.min(1, camera.aspect) * 0.82;
    camera.position.z = 1 / lato / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
    uniforms.uLato.value = lato * uniforms.uRis.value.y;

    renderer.setClearColor(0x000000, 0);
    vetro.overrideMaterial = matRetro;
    renderer.setRenderTarget(retro);
    renderer.clear();
    renderer.render(vetro, camera);
    vetro.overrideMaterial = null;

    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(fondo, camera);
    renderer.render(vetro, camera);
  }

  function tick(ora) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((ora - prima) / 1000, 0.1);
    prima = ora;
    const tile = uniforms.uTile.value.x || 1;
    uniforms.uScorri.value = (uniforms.uScorri.value + 75 * renderer.getPixelRatio() * dt) % tile;
    giro = (giro + 0.35 * dt) % (Math.PI * 2);
    const verso = 1 - Math.exp(-dt * 4);
    const max = T.MathUtils.degToRad(8);
    mira.rotation.y += (punta.x * max - mira.rotation.y) * verso;
    mira.rotation.x += (punta.y * max - mira.rotation.x) * verso;
    disegna();
  }

  new ResizeObserver(misura).observe(el);
  window.addEventListener('pointermove', (e) => {
    punta.x = (e.clientX / window.innerWidth) * 2 - 1;
    punta.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  misura();
  el.classList.add('is-ready');
  if (!rm.matches) {
    raf = requestAnimationFrame(tick);
  } else {
    disegna();
  }
})();
