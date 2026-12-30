/* robot.js — Modular 3D Hooded Robot Companion (Three.js r128+ compatible)
   Usage: window.RobotCompanion.mount({ canvas: '#hoodie-bot-canvas', autoScrollReact: true })
   Exposes: play(name), setFinale(bool), destroy() */
(() => {
  function mount(options = {}) {
    const T = window.THREE;
    const cv = typeof options.canvas === 'string'
      ? document.querySelector(options.canvas)
      : (options.canvas || document.getElementById('hoodie-bot-canvas'));

    if (!T || !cv || window.innerWidth <= 820) return null;

    const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    let isSoftGL = false;
    try {
      const gl = renderer.getContext();
      const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
      const ren = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
      isSoftGL = /SwiftShader|llvmpipe|Software|Mesa/i.test(ren);
    } catch {}
    renderer.setPixelRatio(isSoftGL ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    if (T.sRGBEncoding) renderer.outputEncoding = T.sRGBEncoding;
    if (T.ACESFilmicToneMapping) {
      renderer.toneMapping = T.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
    }

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(25, 1, 1, 200);

    // Three-point + hemisphere studio lighting tuned for dark obsidian/blueprint palette
    scene.add(new T.HemisphereLight(0xd8e2f0, 0x16181d, 0.55));
    const key = new T.DirectionalLight(0xfff1e8, 0.95);
    key.position.set(-6, 16, 14);
    scene.add(key);
    const fill = new T.DirectionalLight(0x7aa4e0, 0.45);
    fill.position.set(8, 6, 10);
    scene.add(fill);
    const rim = new T.DirectionalLight(0xff5a36, 1.35);
    rim.position.set(9, 11, -9);
    scene.add(rim);

    function tex(size, draw, rx, ry) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      draw(c.getContext('2d'), size);
      const t = new T.CanvasTexture(c);
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(rx, ry);
      return t;
    }

    const knit = (diag) => (g, s) => {
      const d = g.createImageData(s, s);
      let r = 7;
      for (let y = 0; y < s; y++) {
        for (let x = 0; x < s; x++) {
          r = (r * 16807) % 2147483647;
          const n = r / 2147483647;
          const rib = Math.sin(((diag ? x + y : x) / s) * Math.PI * 2 * 16);
          const v = 196 + rib * 26 + (n - 0.5) * 62 + Math.sin((y / s) * Math.PI * 2 * 48) * 8;
          const i = (y * s + x) * 4;
          d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
          d.data[i + 3] = 255;
        }
      }
      g.putImageData(d, 0, 0);
    };

    const ribT = tex(128, knit(false), 1.3, 1.3);
    const diagT = tex(128, knit(true), 1.3, 1.3);
    const cloth = (color, map, bump = 0.025) => new T.MeshStandardMaterial({
      color, map, bumpMap: map, bumpScale: bump, roughness: 0.9, metalness: 0.08, side: T.DoubleSide
    });

    const hoodie = cloth(0x272a32, ribT);
    const pants = cloth(0x0c0d11, diagT, 0.02);
    const cuffM = cloth(0x1b1d24, diagT, 0.025);
    const std = (color, roughness, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });
    const visorM = new T.MeshStandardMaterial({ color: 0x050608, roughness: 0.18, metalness: 0.75 });
    const metal = std(0x16181e, 0.3, 0.85);
    const joint = std(0x363a44, 0.35, 0.9);
    const cord = std(0xff5a36, 0.55);
    const seam = std(0x363942, 0.85);
    const peach = std(0xff5a36, 0.5, 0.05);
    const white = std(0x262932, 0.45, 0.1);

    const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    function mesh(geo, mat, parent) {
      const m = new T.Mesh(geo, mat);
      parent.add(m);
      return m;
    }

    function surface(nu, nv, f) {
      const pos = [], uv = [], idx = [];
      for (let j = 0; j <= nv; j++) {
        for (let i = 0; i <= nu; i++) {
          const r = f(i / nu, j / nv);
          pos.push(r[0], r[1], r[2]);
          uv.push(r[3] ?? i / nu, r[4] ?? j / nv);
        }
      }
      for (let j = 0; j < nv; j++) {
        for (let i = 0; i < nu; i++) {
          const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
          idx.push(a, b, d, a, d, c);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    const curve = (pts) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'centripetal');
    const tube = (pts, r, mat, parent, closed = false) => {
      const c = curve(pts);
      c.closed = closed;
      return mesh(new T.TubeGeometry(c, 48, r, 10, closed), mat, parent);
    };

    function softTube(pts, radius, mat, parent, nu = 48, nv = 48) {
      const c = curve(pts), fr = c.computeFrenetFrames(nv, false), len = c.getLength();
      return mesh(surface(nu, nv, (u, v) => {
        const i = Math.round(v * nv), p = c.getPointAt(v), a = u * Math.PI * 2, r = radius(v, a);
        const d = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a));
        p.addScaledVector(d, r);
        return [p.x, p.y, p.z, u * 6, v * len];
      }), mat, parent);
    }

    function profile(rows) {
      return (t) => {
        const n = rows.length - 1, s = Math.min(t * n, n - 1e-6), i = Math.floor(s), f = s - i;
        const P = (k) => rows[Math.max(0, Math.min(n, k))];
        return P(i).map((_, k) => {
          const a = P(i - 1)[k], b = P(i)[k], c = P(i + 1)[k], d = P(i + 2)[k];
          return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
        });
      };
    }
    const gauss = (x, m, s) => Math.exp(-(((x - m) / s) ** 2));

    const hero = new T.Group();
    scene.add(hero);

    // Head + Hood
    const head = new T.Group();
    head.position.set(0.1, 7.0, 0.5);
    head.scale.setScalar(0.975);
    head.rotation.set(0, 0.03, -0.08, 'YXZ');
    hero.add(head);

    const brow = (y, z, s, d = 0.6) => {
      const f = Math.max(0, Math.min(1, (z + 0.5) / 1.5)), k = Math.pow(Math.max(0, s), 2) * f;
      return [y - d * k, z + 0.38 * k];
    };
    const hoodP = profile([
      [-0.3, 1.7, 1.5, -0.36], [0.45, 1.93, 1.68, -0.36], [1.0, 1.98, 1.73, -0.36], [1.22, 2.02, 1.78, -0.34],
      [1.32, 2.11, 1.89, -0.29], [1.22, 2.2, 2.0, -0.22], [1.0, 2.22, 2.02, -0.18], [0.93, 2.26, 2.07, -0.15],
      [0.35, 2.34, 2.14, -0.04], [-0.45, 2.3, 2.1, 0.02], [-1.2, 2.02, 1.86, 0.06], [-1.78, 1.45, 1.38, 0],
      [-2.05, 0.75, 0.75, -0.1], [-2.12, 0.02, 0.02, -0.15]
    ]);
    mesh(surface(80, 56, (u, v) => {
      const a = u * Math.PI * 2, [z, w, h, cy] = hoodP(v), c = Math.cos(a), s = Math.sin(a);
      const x = w * sp(c, 2 / 2.75), y0 = cy + h * sp(s, 2 / (s > 0 ? 2.5 : 3.2));
      const outer = Math.max(0, Math.min(1, (v - 0.3) / 0.3));
      const y = y0 + outer * (0.2 * gauss(a, 1.62, 0.75) * gauss(z, 0.1, 1.1) + 0.15 * gauss(a, 2.3, 0.26) * gauss(z, -0.55, 0.75));
      const [by, bz] = brow(y, z, s, 0.6 - 0.28 * outer);
      return [x, by, bz, u * 13, v * 7];
    }), hoodie, head);

    const VA = 1.93, VB = 1.65, VC = 1.34, VY = -0.37, VZ = 0.02;
    mesh(surface(64, 48, (u, v) => {
      const a = u * Math.PI * 2, b = (v - 0.5) * Math.PI, cb = sp(Math.cos(b), 2 / 3.2);
      return [VA * cb * sp(Math.cos(a), 2 / 3.8), VY + VB * sp(Math.sin(b), 2 / 3.8), VZ - VC * cb * sp(Math.sin(a), 2 / 3.8)];
    }), visorM, head);

    function front(x, y, lift = 0) {
      const xn = Math.pow(Math.abs(x / VA), 3.8), yn = Math.pow(Math.abs((y - VY) / VB), 3.8);
      const p = Math.pow(Math.max(0, 1 - yn), 3.8 / 3.2) - xn;
      return VZ + VC * Math.pow(Math.max(0, p), 1 / 3.8) + lift;
    }

    const eyeM = new T.MeshBasicMaterial({ color: 0xffb3a8, side: T.DoubleSide });
    const eyeEdge = new T.MeshBasicMaterial({ color: 0xff5a36, side: T.DoubleSide });
    const eyes = [[-0.6, -0.14], [1.1, -0.32]].map(([ex, ey]) => {
      const g = new T.Group();
      g.position.y = ey;
      head.add(g);
      const patch = (w, h, lift, mat) => mesh(surface(32, 12, (u, v) => {
        const a = u * Math.PI * 2, x = ex + v * w * sp(Math.cos(a), 0.45), y = v * h * sp(Math.sin(a), 0.45);
        return [x, y, front(x, y + ey, lift)];
      }), mat, g);
      patch(0.21, 0.36, 0.02, eyeEdge);
      patch(0.165, 0.315, 0.032, eyeM);
      return g;
    });

    // Body + Hoodie + Pocket + Drawstrings
    const body = new T.Group();
    body.rotation.y = 0.34;
    hero.add(body);
    mesh(new T.CylinderGeometry(0.55, 0.62, 0.7, 24), metal, body).position.set(0, 5.15, 0);

    const torsoP = profile([
      [2.16, 1.34, 1.12], [2.45, 1.42, 1.2], [2.95, 1.37, 1.17], [3.65, 1.3, 1.1],
      [4.35, 1.2, 1.0], [4.85, 1.02, 0.86], [5.15, 0.72, 0.66]
    ]);
    const torsoAt = (y) => {
      let lo = 0, hi = 1;
      for (let i = 0; i < 16; i++) {
        const m = (lo + hi) / 2;
        torsoP(m)[0] < y ? lo = m : hi = m;
      }
      return torsoP(lo);
    };
    const zF = (x, y, lift = 0) => {
      const [, w, d] = torsoAt(y);
      return d * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / w), 2.5)), 1 / 2.5) + lift;
    };
    mesh(surface(80, 48, (u, v) => {
      const a = u * Math.PI * 2, [y, w, d] = torsoP(v), c = Math.cos(a), s = Math.sin(a);
      return [w * sp(c, 0.8), y, d * sp(s, 0.8), u * 8, y];
    }), hoodie, body);

    const pocketP = profile([[2.27, -0.93, 1.06], [2.65, -0.9, 1.03], [3.0, -0.72, 0.88], [3.28, -0.57, 0.74]]);
    const pk = (u, v, l) => {
      const [y, a, b] = pocketP(v), x = a + (b - a) * u + 0.04;
      const e = Math.min(1, Math.min(u, 1 - u, v + 0.05, 1 - v) * 9);
      return [x, y, zF(x, y, 0.03 + l * Math.sqrt(Math.max(0, e)))];
    };
    mesh(surface(28, 18, (u, v) => { const p = pk(u, v, 0.13); return [...p, p[0], p[1]]; }), hoodie, body);
    const edge = [];
    for (let i = 0; i <= 6; i++) edge.push(pk(0, i / 6, 0.035));
    for (let i = 1; i < 6; i++) edge.push(pk(i / 6, 1, 0.035));
    for (let i = 6; i >= 0; i--) edge.push(pk(1, i / 6, 0.035));
    tube(edge, 0.022, seam, body);

    [
      [[-0.17, 4.98], [-0.08, 4.5], [0.05, 3.85], [0.1, 3.42]],
      [[0.34, 4.98], [0.48, 4.5], [0.6, 3.9], [0.66, 3.44]]
    ].forEach((pts) => {
      const q = pts.map(([x, y], i) => [x, y, zF(x, Math.min(y, 4.85), i ? 0.17 : 0.28)]);
      tube(q, 0.038, cord, body);
    });

    // r128-safe limb helpers (CylinderGeometry instead of CapsuleGeometry)
    const limb = (a, b, r, mat, parent) => {
      const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
      const len = Math.max(0.01, d.length());
      const m = mesh(new T.CylinderGeometry(r * 0.92, r, len, 10), mat, parent);
      m.position.copy(A).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
      return m;
    };
    const ball = (p, r, mat, parent) => mesh(new T.SphereGeometry(r, 10, 8), mat, parent).position.set(...p);

    function hand(side) {
      const h = new T.Group();
      mesh(new T.CylinderGeometry(0.27, 0.24, 0.28, 20), metal, h).position.y = -0.1;
      mesh(new T.BoxGeometry(0.44, 0.28, 0.24), metal, h).position.set(0, -0.38, 0);
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.128;
        ball([x, -0.54, 0.04], 0.06, joint, h);
        limb([x, -0.54, 0.04], [x * 1.04, -0.78, 0.08], 0.055, metal, h);
      }
      const s = -side;
      ball([s * 0.2, -0.3, 0.07], 0.08, joint, h);
      limb([s * 0.2, -0.3, 0.07], [s * 0.36, -0.56, 0.16], 0.06, metal, h);
      return h;
    }

    function arm(side) {
      const g = new T.Group();
      g.position.set(side * 0.96, 4.5, -0.05);
      body.add(g);
      const k = side < 0 ? 1 : 0.96;
      const pts = [[-side * 0.12, 0.12, 0], [side * 0.42 * k, -0.45, 0.02], [side * 0.69 * k, -1.12, 0.08], [side * 0.76 * k, -1.93, 0.17]];
      const rp = profile([[0.32], [0.38], [0.52], [0.74], [0.81], [0.46]]);
      softTube(pts, (t) => rp(t)[0], hoodie, g, 48, 56);
      const h = hand(side);
      h.position.set(side * 0.73 * k, -2.08, 0.2);
      h.scale.setScalar(1.1);
      h.rotation.set(-0.2, side * 0.55, side * 0.12);
      g.add(h);
      return g;
    }
    const armL = arm(-1), armR = arm(1);

    const legStart = body.children.length;
    for (const [x, z] of [[-0.63, 0.1], [0.66, -0.05]]) {
      softTube([[x * 0.82, 2.3, 0], [x * 0.95, 1.65, z * 0.5], [x, 0.72, z]], (t) => 0.6 + 0.08 * t, pants, body, 36, 28);
      mesh(new T.CylinderGeometry(0.74, 0.72, 0.45, 24), cuffM, body).position.set(x, 0.92, z);
    }

    function shoe(x, z, yaw, y) {
      const g = new T.Group();
      g.position.set(x, y, z);
      g.rotation.y = yaw;
      hero.add(g);

      // Stadium-shaped rounded chunky sneaker outsole/midsole
      const soleShape = new T.Shape();
      const sw = 0.44, sl = 0.56;
      soleShape.absarc(0, sl * 0.55, sw * 0.96, 0, Math.PI, false);
      soleShape.absarc(0, -sl * 0.55, sw * 0.86, Math.PI, Math.PI * 2, false);
      soleShape.closePath();
      const soleGeo = new T.ExtrudeGeometry(soleShape, {
        depth: 0.2,
        bevelEnabled: true,
        bevelThickness: 0.07,
        bevelSize: 0.07,
        bevelSegments: 5,
        curveSegments: 16
      });
      soleGeo.rotateX(Math.PI / 2);
      const soleMesh = mesh(soleGeo, white, g);
      soleMesh.position.set(0, 0.28, 0.14);

      // Sculpted rounded sneaker upper (heel + midfoot)
      const upperBody = mesh(new T.SphereGeometry(0.54, 24, 18), peach, g);
      upperBody.scale.set(0.88, 0.68, 1.32);
      upperBody.position.set(0, 0.44, 0.06);

      // Rounded sneaker collar / heel counter
      const collar = mesh(new T.CylinderGeometry(0.38, 0.42, 0.34, 22), peach, g);
      collar.position.set(0, 0.58, -0.14);

      // Rounded white toe cap at front
      const toeCap = mesh(new T.SphereGeometry(0.45, 22, 16), white, g);
      toeCap.scale.set(0.95, 0.62, 1.05);
      toeCap.position.set(0, 0.4, 0.46);

      // Crisp white tongue & lace bars
      const tongue = mesh(new T.SphereGeometry(0.28, 16, 12), white, g);
      tongue.scale.set(0.9, 0.6, 1.1);
      tongue.position.set(0, 0.66, 0.14);
      tongue.rotation.x = -0.35;
      for (const lz of [0.22, 0.34]) {
        const lace = mesh(new T.CylinderGeometry(0.032, 0.032, 0.34, 8), white, g);
        lace.rotation.z = Math.PI / 2;
        lace.position.set(0, 0.63 - (lz - 0.22) * 0.4, lz);
      }

      return g;
    }
    const shoeL = shoe(-0.68, 0.55, -0.24, 0), shoeR = shoe(0.86, 0.02, -0.16, 0.02);

    const legMeshes = body.children.slice(legStart);
    const upper = new T.Group(); upper.position.y = 2.2; hero.add(upper);
    const lower = new T.Group(); lower.rotation.y = body.rotation.y; hero.add(lower);
    hero.updateMatrixWorld(true);
    const legs = [[-0.63, 0.1], [0.66, -0.05]].map(([x, z]) => {
      const g = new T.Group();
      g.position.set(x, 2.2, z);
      lower.add(g);
      return g;
    });
    hero.updateMatrixWorld(true);
    legs.forEach((g, i) => {
      const sh = i ? shoeR : shoeL;
      [...legMeshes.slice(i * 2, i * 2 + 2), sh].forEach((m) => g.attach(m));
      sh.rotation.y = (i ? 1 : -1) * 0.12;
    });
    upper.attach(body);
    upper.attach(head);
    const headY = head.position.y;

    const arcEye = (ex, ey, pts) => {
      const q = pts.map(([x, y]) => [ex + x, ey + y, front(ex + x, ey + y, 0.05)]);
      const m = tube(q, 0.055, eyeM, head);
      m.visible = false;
      return m;
    };
    const E = [[-0.6, -0.14], [1.1, -0.32]];
    const moods = {
      happy: E.map(([x, y]) => arcEye(x, y, [[-0.27, -0.1], [-0.13, 0.11], [0, 0.17], [0.13, 0.11], [0.27, -0.1]])),
      sleep: E.map(([x, y]) => arcEye(x, y, [[-0.27, 0.02], [-0.13, -0.07], [0, -0.1], [0.13, -0.07], [0.27, 0.02]])),
      sad: E.map(([x, y], i) => arcEye(x, y, [[-0.25, i ? 0.08 : -0.12], [0, -0.02], [0.25, i ? -0.12 : 0.08]]))
    };

    const zTex = tex(128, (g) => {
      g.font = '700 90px system-ui';
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('z', 64, 64);
    }, 1, 1);
    const zs = [0, 1, 2].map(() => {
      const m = new T.Sprite(new T.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false }));
      m.visible = false;
      scene.add(m);
      return m;
    });

    const { sin, cos, abs, min, max, PI } = Math;
    const ease = (k) => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
    const span = (t, a, b) => ease((t - a) / (b - a));
    const rest = () => ({ y: 0, sq: 1, lean: 0, sway: 0, twist: 0, hx: 0, hy: 0.43, hz: -0.08, lz: 0, lx: 0, rz: 0, rx: 0, ry: 0, llx: 0, rlx: 0, eye: 1 });
    const ANIMS = {
      idle: { f(t, p) { const b = sin(t * 1.8); p.sq = 1 + b * 0.006; p.lz = -b * 0.02; p.rz = b * 0.02; p.hz += 0.05 * sin(t * 0.7); } },
      walk: { f(t, p) { const w = t * 6.2, a = sin(w); p.llx = -a * 0.42; p.rlx = a * 0.42; p.lx = a * 0.45; p.rx = -a * 0.45; p.y = abs(cos(w)) * 0.1; p.sway = a * 0.045; p.twist = a * 0.07; p.lean = 0.05; p.hy = 0.3; } },
      run: { f(t, p) { const w = t * 10.5, a = sin(w); p.llx = -a * 0.8; p.rlx = a * 0.8; p.lx = a * 1.05 - 0.15; p.rx = -a * 1.05 - 0.15; p.lz = -0.25; p.rz = 0.25; p.y = abs(cos(w)) * 0.32; p.lean = 0.22; p.hx = -0.12; p.twist = a * 0.1; p.hy = 0.3; } },
      jump: { once: 1.7, f(t, p) { const crouch = span(t, 0, 0.25) * (1 - span(t, 0.25, 0.35)), air = max(0, min(1, (t - 0.3) / 0.75)), land = span(t, 1.02, 1.12) * (1 - span(t, 1.12, 1.45)); p.y = 3.6 * air * (1 - air); p.sq = 1 - 0.14 * crouch + 0.08 * sin(PI * air) - 0.16 * land; const up = span(t, 0.25, 0.5) * (1 - span(t, 0.85, 1.2)); p.lz = -1.5 * up; p.rz = 1.5 * up; p.llx = p.rlx = -0.25 * sin(PI * air); } },
      wave: { once: 2.8, mood: 'happy', f(t, p) { const k = span(t, 0, 0.45) * (1 - span(t, 2.3, 2.8)); p.rz = k * (1.3 + sin(t * 11) * 0.3); p.rx = -0.1 * k; p.ry = -0.45 * k; p.hz += 0.14 * k; p.hy = 0.13 - 0.05 * k; p.sway = -0.05 * k; } },
      cheer: { once: 3.0, mood: 'happy', f(t, p) { const w = t * 7, h = abs(sin(w)); p.y = h * 0.55; p.sq = 1 - 0.09 * (1 - span(h, 0, 0.45)) + 0.03 * h; p.lz = -1.9 - sin(t * 14) * 0.18; p.rz = 1.9 + sin(t * 14) * 0.18; p.hx = -0.14; p.llx = p.rlx = -h * 0.12; } },
      dance: { once: 4.0, mood: 'happy', f(t, p) { const w = t * 5.4, a = sin(w); p.sway = a * 0.14; p.twist = sin(w * 0.5) * 0.35; p.y = abs(cos(w)) * 0.18; p.lz = -0.5 - max(0, a) * 1.3; p.rz = 0.5 + max(0, -a) * 1.3; p.llx = -max(0, a) * 0.28; p.rlx = -max(0, -a) * 0.28; } },
      wow: { once: 2.2, f(t, p) { const k = span(t, 0, 0.14) * (1 - span(t, 1.6, 2.2)), hop = max(0, sin(PI * min(1, t / 0.34))); p.y = hop * 0.3; p.lean = -0.12 * k; p.hx = -0.14 * k; p.lz = -0.75 * k; p.rz = 0.75 * k; p.eye = 1 + 0.35 * k; } },
      sad: { once: 2.6, mood: 'sad', f(t, p) { const sigh = sin(t * 1.3); p.lean = 0.14 + sigh * 0.015; p.hx = 0.1; p.lz = 0.15; p.rz = -0.05; } },
      sleep: { once: 3.2, mood: 'sleep', f(t, p) { const b = sin(t * 1.4); p.sq = 0.97 + b * 0.018; p.lean = 0.1 + b * 0.02; p.hx = 0.26; } },
      slap: {
        once: 0.78,
        mood: 'happy',
        f(t, p) {
          const wind = span(t, 0, 0.18) * (1 - span(t, 0.18, 0.3));
          const strike = span(t, 0.18, 0.32) * (1 - span(t, 0.42, 0.78));
          p.lean = -0.08 * wind + 0.16 * strike;
          p.twist = -0.35 * wind + 0.55 * strike;
          p.sway = -0.08 * wind + 0.12 * strike;
          p.rx = -0.6 * wind - 1.45 * strike;
          p.rz = 0.85 * wind - 0.55 * strike;
          p.ry = -0.4 * wind + 0.65 * strike;
          p.hy = 0.35 - 0.2 * strike;
          p.y = 0.24 * sin(PI * min(1, t / 0.55));
        }
      }
    };

    let cur = options.initialPose || 'wave', animT = 0, fade = 1, from = rest(), pose = rest();
    let pointerX = window.innerWidth * 0.5, pointerY = window.innerHeight * 0.5;
    let mx = 0, my = 0, time = 0, blinkAt = 1.8, blinkT = -1, raf = 0;
    let watchBias = 0.25;
    let finale = false;
    let activeSide = 'left';
    let curScale = 0.86, targetScale = 0.86;
    let posX = 24, posY = 120, targetX = 24, targetY = 120;
    let velX = 0, velY = 0;
    // Deep floor contact shadow directly under the robot's feet
    const shadowTex = tex(64, (g, s) => {
      const grad = g.createRadialGradient(s / 2, s / 2, 3, s / 2, s / 2, s / 2);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.96)');
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.68)');
      grad.addColorStop(0.8, 'rgba(0, 0, 0, 0.24)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    }, 1, 1);
    const floorShadow = new T.Mesh(
      new T.CircleGeometry(1.9, 28),
      new T.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.88, depthWrite: false })
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0.05, 0.03, 0.12);
    scene.add(floorShadow);

    // 3D Portal mesh for nav-bar teleportation
    const portalGroup = new T.Group();
    portalGroup.position.set(0, 3.6, -0.4);
    portalGroup.scale.setScalar(0.001);
    portalGroup.visible = false;
    scene.add(portalGroup);

    const portalVortexTex = tex(128, (g, s) => {
      const cx = s / 2, cy = s / 2;
      const grad = g.createRadialGradient(cx, cy, 4, cx, cy, s / 2);
      grad.addColorStop(0, 'rgba(255, 139, 103, 0.95)');
      grad.addColorStop(0.35, 'rgba(255, 90, 54, 0.72)');
      grad.addColorStop(0.7, 'rgba(18, 38, 74, 0.88)');
      grad.addColorStop(1, 'rgba(5, 6, 9, 0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
      g.strokeStyle = 'rgba(255, 220, 200, 0.55)';
      g.lineWidth = 3;
      for (let a = 0; a < 6; a++) {
        g.beginPath();
        for (let r = 8; r < s * 0.46; r += 3) {
          const ang = a * (Math.PI / 3) + r * 0.085;
          const px = cx + Math.cos(ang) * r;
          const py = cy + Math.sin(ang) * r;
          if (r === 8) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.stroke();
      }
    }, 1, 1);

    const portalDisc = new T.Mesh(
      new T.CircleGeometry(2.75, 40),
      new T.MeshBasicMaterial({ map: portalVortexTex, transparent: true, opacity: 0.92, side: T.DoubleSide, depthWrite: false })
    );
    const portalOuterRing = new T.Mesh(
      new T.TorusGeometry(2.85, 0.14, 16, 48),
      new T.MeshStandardMaterial({ color: 0xff5a36, emissive: 0xff5a36, emissiveIntensity: 1.4, roughness: 0.25, metalness: 0.6 })
    );
    const portalInnerRing = new T.Mesh(
      new T.TorusGeometry(2.15, 0.06, 12, 40),
      new T.MeshStandardMaterial({ color: 0xffb399, emissive: 0xff5a36, emissiveIntensity: 1.1, roughness: 0.3 })
    );
    portalGroup.add(portalDisc, portalOuterRing, portalInnerRing);

    let scrollSpeed = 0;
    let isWalking = false;
    let pendingArrivalEmote = 'idle';
    let walkYaw = 0;
    let lastSectionId = 'top';
    let leapT = -1;
    let telePhase = 0, teleT = 0, teleLockUntil = 0;
    let portalBusy = false;
    let pendingNavTargetEl = null;
    let finaleReturnTimer = 0;
    let heroSlapTimer = 0;
    let heroInitialSlapped = false;
    let slapState = 0; // 0: idle, 1: running to card, 2: slapping, 3: returning
    const FINALE_EMOTES = ['wave', 'cheer', 'dance', 'jump', 'wow'];

    // Synthesized Web Audio SFX for portal teleport, card slap, jumps, footsteps & emotes
    let audioCtx = null;
    const getCtx = () => {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    };
    const unlockAudio = () => { getCtx(); };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });

    const isBotHidden = () => document.body.classList.contains('on-sheet');

    function sfx(type) {
      if (isBotHidden()) return;
      const ctx = getCtx();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;

      const tone = (freqA, freqB, dur, wave = 'sine', vol = 0.22, delay = 0) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freqA, now + delay);
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqB), now + delay + dur);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.linearRampToValueAtTime(vol, now + delay + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.02);
      };

      if (type === 'portalOut') {
        tone(680, 140, 0.36, 'triangle', 0.26);
        tone(1020, 220, 0.3, 'sine', 0.16, 0.04);
      } else if (type === 'portalIn') {
        tone(300, 780, 0.3, 'sine', 0.24);
        tone(600, 1180, 0.28, 'triangle', 0.16, 0.06);
      } else if (type === 'slap') {
        tone(260, 56, 0.15, 'triangle', 0.36);
        tone(560, 160, 0.09, 'square', 0.14);
      } else if (type === 'jump') {
        tone(250, 580, 0.22, 'sine', 0.22);
      } else if (type === 'sad') {
        tone(420, 230, 0.26, 'sine', 0.18);
      } else if (type === 'step') {
        tone(140, 58, 0.07, 'triangle', 0.13);
        tone(440, 180, 0.035, 'sine', 0.06);
      } else if (type === 'emote') {
        tone(520, 780, 0.12, 'sine', 0.18);
        tone(780, 960, 0.13, 'triangle', 0.14, 0.08);
      }
    }

    // Floating Robot Dialogue Bubble + Fun Tour Guide
    const bubbleEl = document.createElement('div');
    bubbleEl.className = 'robot-speech-bubble';
    bubbleEl.hidden = true;
    bubbleEl.innerHTML = `
      <div class="robot-speech-head"><span id="rsbTag">RS-BOT</span><button type="button" class="robot-speech-close" aria-label="Close">×</button></div>
      <div id="rsbText"></div>
      <div class="robot-speech-actions" id="rsbActions" hidden>
        <button type="button" class="robot-speech-btn" id="rsbSkip">SKIP</button>
        <button type="button" class="robot-speech-btn" id="rsbNext">NEXT →</button>
      </div>`;
    document.body.appendChild(bubbleEl);
    const rsbTag = bubbleEl.querySelector('#rsbTag');
    const rsbText = bubbleEl.querySelector('#rsbText');
    const rsbActions = bubbleEl.querySelector('#rsbActions');
    const rsbNext = bubbleEl.querySelector('#rsbNext');
    const rsbSkip = bubbleEl.querySelector('#rsbSkip');
    let bubbleTimer = 0;
    let tourAdvanceTimer = 0;
    let heroBubbleTimer = 0;
    let tourStep = -1;
    let tourSlapDone = false;
    let stepSoundClock = 0;

    const FUN_TOUR = [
      { sel: '#top', bias: 0.45, pose: 'wave', ms: 0, action: 'willSmithAsk', tag: 'RS-BOT // 01 · WILL SMITH', text: 'Wanna see some Will Smith action? Hit Next! 👋💥' },
      { sel: '#top', bias: 0.45, pose: 'wave', ms: 16000, tag: 'RS-BOT // 02 · WELCOME', text: 'Welcome! That’s the interactive 3D hero card — drag it to spin or flip it like a playing card!' },
      { sel: '#top', bias: 0.55, pose: 'cheer', ms: 16000, tag: 'RS-BOT // 03 · NAV & LINKS', text: 'See the Nav Bar on the right rail and Quick Links in the corners? Click any link and I’ll open a 3D portal!' },
      { sel: '#top', bias: -0.55, pose: 'dance', ms: 15000, tag: 'RS-BOT // 04 · SOUNDTRACK', text: 'Psst — check out Midnight Overhaul in the bottom-right! Hit play for beats while you browse, or click the cover to open the full audio deck.' },
      { sel: '#rca', bias: 0.45, pose: 'wave', ms: 16000, tag: 'RS-BOT // 05 · 3D SYSTEMS', text: 'Over here are the 3D system blueprints. Grab any model to spin it, or click Explode Parts to inspect every piece!' },
      { sel: '#contact', bias: -0.35, pose: 'wow', ms: 16000, tag: 'RS-BOT // 06 · LOCATION GLOBE', text: 'Here’s Karkala on the 3D blueprint globe! Grab and spin the Earth, or click the pin to inspect coordinates.' },
      { sel: '#experience', bias: 0.35, pose: 'cheer', ms: 16000, tag: 'RS-BOT // 07 · EXPERIENCE', text: 'Next up is the Experience & Grants wall — filter by role, research, or hardware builds anytime.' },
      { sel: '#about', bias: 0.35, pose: 'wow', ms: 16000, tag: 'RS-BOT // 08 · TOOLKIT', text: 'And here’s Royson’s Toolkit — embedded MCUs, Docker, AI pipelines, and CAD all in one place.' },
      { sel: '#also', bias: 0.35, pose: 'cheer', ms: 16000, tag: 'RS-BOT // 09 · EXPERIMENTS', text: 'Smaller builds, CV tools, and verified certs live here — expand the archive to browse all 19 repos!' },
      { sel: 'footer.foot', bias: 0.4, pose: 'wave', ms: 10000, tag: 'RS-BOT // 10 · HOME', text: 'Home sweet home! Hope you enjoyed the tour — now please explore as you wish! Click me anytime if you want a dance.' }
    ];

    function hideSpeech() {
      clearTimeout(bubbleTimer);
      clearTimeout(tourAdvanceTimer);
      bubbleEl.hidden = true;
      tourStep = -1;
      tourSlapDone = false;
      rsbActions.hidden = true;
    }

    function speak(text, { tag = 'RS-BOT', duration = 8000, isTour = false } = {}) {
      if (!isTour && tourStep >= 0) return;
      clearTimeout(bubbleTimer);
      rsbTag.textContent = tag;
      rsbText.textContent = text;
      rsbActions.hidden = !isTour;
      bubbleEl.hidden = false;
      if (!isTour && duration > 0) {
        bubbleTimer = setTimeout(() => {
          if (tourStep < 0) bubbleEl.hidden = true;
        }, duration);
      }
    }

    function advanceTour() {
      clearTimeout(tourAdvanceTimer);
      // If we are on Stop 0 ("Wanna see some Will Smith action?") and user clicks NEXT:
      // first go slap the card, say the line, and wait for user to click NEXT again!
      if (tourStep === 0 && !tourSlapDone) {
        tourSlapDone = true;
        heroInitialSlapped = true;
        slapHeroCard();
        rsbNext.textContent = 'NEXT →';
        speak('Incoming... watch the card! 👋💥', { tag: 'RS-BOT', isTour: true });
        return;
      }
      tourStep += 1;
      if (tourStep >= FUN_TOUR.length) {
        hideSpeech();
        return;
      }
      const step = FUN_TOUR[tourStep];
      const targetEl = document.querySelector(step.sel);
      const isSameSection = step.sel === '#top' && lastSectionId === 'top' && window.scrollY < window.innerHeight * 0.35;
      rsbNext.textContent = tourStep === FUN_TOUR.length - 1 ? 'FINISH ✓' : 'NEXT →';
      watchBias = step.bias;
      speak(step.text, { tag: step.tag, isTour: true });
      if (targetEl && !isSameSection) {
        triggerTeleport(targetEl);
      } else {
        play(step.pose || 'wave');
      }
      if (step.ms > 0) {
        tourAdvanceTimer = setTimeout(() => {
          if (tourStep >= 1) advanceTour();
        }, step.ms + (targetEl && !isSameSection ? 1600 : 0));
      }
    }

    function startRobotTour() {
      tourStep = -1;
      tourSlapDone = false;
      advanceTour();
      return true;
    }

    bubbleEl.querySelector('.robot-speech-close')?.addEventListener('click', hideSpeech);
    rsbSkip?.addEventListener('click', hideSpeech);
    rsbNext?.addEventListener('click', advanceTour);

    function slapHeroCard() {
      if (portalBusy || finale || lastSectionId !== 'top' || slapState !== 0) return;
      if (window.HeroCardPhysics?.isDragging?.()) return;
      const panel = document.querySelector('#top .panel');
      if (!panel) return;
      const w = cv.clientWidth || 360;
      const h = cv.clientHeight || 500;
      const s = curScale || targetScale || 0.84;
      const pr = panel.getBoundingClientRect();
      // Position robot right beside the left edge of the hero card on any screen width
      targetX = Math.max(12, pr.left - w * 0.5 - w * s * 0.14);
      targetY = Math.max(24, Math.min(window.innerHeight - h * (1 + s) * 0.5 - 16, pr.top + pr.height * 0.56 - h * 0.5));
      slapState = 1;
      pendingArrivalEmote = 'slap';
      play('run');
    }

    function scheduleHeroSlap() {
      clearTimeout(heroSlapTimer);
      clearTimeout(heroBubbleTimer);
      if (lastSectionId !== 'top' || finale) return;
      if (window.__bpiActive) {
        if (!window.__bpiRobotWait) {
          window.__bpiRobotWait = true;
          window.addEventListener('bpi:done', () => {
            window.__bpiRobotWait = false;
            setTimeout(scheduleHeroSlap, 1800);
          }, { once: true });
        }
        return;
      }
      if (!heroInitialSlapped) {
        heroSlapTimer = setTimeout(() => {
          if (lastSectionId === 'top' && !finale && !portalBusy && window.scrollY < window.innerHeight * 0.35 && tourStep < 0) {
            heroInitialSlapped = true;
            slapHeroCard();
          }
          scheduleHeroSlap();
        }, 5600);
        return;
      }
      // After initial slap, let viewers read; only 1-in-5 chance when card is facing backwards
      heroSlapTimer = setTimeout(() => {
        if (lastSectionId === 'top' && !finale && !portalBusy && window.scrollY < window.innerHeight * 0.35) {
          const isBack = document.querySelector('#top .panel')?.classList.contains('is-flipped');
          if (isBack && Math.random() < 0.2) {
            slapHeroCard();
          }
        }
        scheduleHeroSlap();
      }, 7500);
    }

    function runToRandomFinaleSpot(forcedEmote) {
      const w = cv.clientWidth || 360;
      const h = cv.clientHeight || 500;
      const s = curScale || 0.88;
      const minX = 16 - (w * (1 - s)) * 0.5;
      const maxX = Math.max(minX + 60, window.innerWidth - 280 - w * (1 + s) * 0.5);
      const minY = Math.max(80, window.innerHeight * 0.35 - h * 0.5);
      const maxY = Math.max(minY + 40, window.innerHeight - h * (1 + s) * 0.5 - 16);
      targetX = minX + Math.random() * (maxX - minX);
      targetY = minY + Math.random() * (maxY - minY);
      pendingArrivalEmote = forcedEmote || FINALE_EMOTES[Math.floor(Math.random() * FINALE_EMOTES.length)];
      play('run');
      scheduleDockReturn();
    }

    function scheduleDockReturn() {
      clearTimeout(finaleReturnTimer);
      finaleReturnTimer = setTimeout(() => {
        if (finale && !portalBusy) {
          // Return to 3D dock and take rest when user stops clicking
          pendingArrivalEmote = 'sleep';
          updateRoamTarget();
          play('run');
        }
      }, 2800);
    }

    const EMOTES = ['wave', 'cheer', 'dance', 'jump', 'wow', 'sad', 'sleep'];

    function play(name) {
      if (!ANIMS[name]) return;
      from = { ...pose };
      cur = name;
      animT = 0;
      fade = 0;
    }

    function triggerTeleport(targetEl) {
      if (portalBusy) return;
      slapState = 0;
      portalBusy = true;
      pendingNavTargetEl = targetEl || null;
      telePhase = 1;
      teleT = 0;
      teleLockUntil = performance.now() + 2600;
      portalGroup.visible = true;
      sfx('portalOut');
      play('jump');
    }

    const ray = new T.Raycaster();
    const ndc = new T.Vector2();
    const onPointerDown = (e) => {
      if (portalBusy) return;
      const r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ndc, camera);
      if (ray.intersectObject(hero, true).length) {
        const pool = EMOTES.filter((em) => em !== cur);
        const nextEmote = pool[Math.floor(Math.random() * pool.length)];
        if (finale) {
          // 60% chance to do emote on the spot with no walking, 40% chance to run to random location
          if (Math.random() < 0.6) {
            sfx(nextEmote === 'sad' ? 'sad' : nextEmote === 'jump' ? 'jump' : 'emote');
            play(nextEmote);
            scheduleDockReturn();
          } else {
            sfx('jump');
            runToRandomFinaleSpot(nextEmote);
          }
        } else if (lastSectionId === 'top') {
          slapHeroCard();
        } else {
          sfx(nextEmote === 'sad' ? 'sad' : nextEmote === 'jump' ? 'jump' : 'emote');
          play(nextEmote);
        }
      }
    };
    const onPointerMove = (e) => {
      if (portalBusy) return;
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    const onNavClick = (e) => {
      if (isBotHidden()) return;
      const link = e.target.closest('.top a[href^="#"], .hero-quick-corner a[href^="#"], .system-project-index a[href^="#"], .foot-quick-links a[href^="#"], .foot-standard a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute('href');
      const targetEl = href && href.length > 1 ? document.querySelector(href) : null;
      if (targetEl) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        triggerTeleport(targetEl);
        return;
      }
      if (e.target.closest('#cmd-list button')) {
        triggerTeleport(null);
      }
    };
    const preventScrollDuringPortal = (e) => {
      if (portalBusy) e.preventDefault();
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('wheel', preventScrollDuringPortal, { passive: false });
    window.addEventListener('touchmove', preventScrollDuringPortal, { passive: false });
    document.addEventListener('click', onNavClick, true);

    // Walk left-to-right across open bottom lanes without overlapping project cards
    let lastY = window.scrollY;
    let lastScrollT = performance.now();
    let scrollTimer = 0;
    const updateRoamTarget = () => {
      const w = cv.clientWidth || 360;
      const h = cv.clientHeight || 500;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bigScale = Math.min(0.92, Math.max(0.56, vw / 1580));
      const roamScale = Math.min(0.62, Math.max(0.44, vw / 2250));

      if (finale) {
        targetScale = bigScale;
        const s = targetScale;
        const dock = document.getElementById('footBotDock');
        if (dock) {
          const dr = dock.getBoundingClientRect();
          if (dr.width > 0 && dr.top < vh - 20 && dr.bottom > 40) {
            targetX = dr.left + dr.width * 0.5 - w * 0.5;
            targetY = Math.max(24, dr.bottom - 18 - h * (1 + s) * 0.5);
            return;
          }
        }
        targetX = Math.max(12, 20 - (w * (1 - s)) * 0.5);
        targetY = Math.max(24, vh - h * (1 + s) * 0.5 - 24);
        return;
      }
      if (lastSectionId === 'top' && window.scrollY < vh * 0.45) {
        targetScale = bigScale;
        const s = targetScale;
        targetX = Math.max(12, 24 - (w * (1 - s)) * 0.5);
        targetY = Math.max(24, vh - h * (1 + s) * 0.5 - 22);
        watchBias = 0.42;
        return;
      }
      targetScale = roamScale;
      const s = targetScale;
      const leftLane = Math.max(10, 20 - (w * (1 - s)) * 0.5);
      // Responsive open lane on right side, clearing nav rail (96px) and audio player
      const rightLane = Math.max(leftLane + 40, Math.min(vw - 108 - w * (0.5 + s * 0.5), vw * 0.66 - w * 0.5));
      targetX = activeSide === 'right' ? rightLane : leftLane;
      targetY = Math.max(24, vh - h * (1 + s) * 0.5 - 18);
      watchBias = activeSide === 'left' ? 0.35 : -0.35;
    };

    const onScroll = () => {
      updateRoamTarget();
      const now = performance.now();
      const dtScroll = Math.max(0.016, (now - lastScrollT) / 1000);
      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      lastScrollT = now;
      scrollSpeed = Math.min(1800, Math.max(scrollSpeed * 0.7, dy / dtScroll));

      if (now > teleLockUntil && leapT < 0 && telePhase === 0 && dy > 4 && cur !== 'run') {
        play('run');
      }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        if (!isWalking && (cur === 'walk' || cur === 'run')) play(finale ? 'cheer' : 'idle');
      }, 280);
    };
    if (options.autoScrollReact !== false) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', updateRoamTarget, { passive: true });
      updateRoamTarget();
      posX = targetX;
      posY = targetY;
      curScale = targetScale;
    }

    let io = null;
    if (options.autoScrollReact !== false && 'IntersectionObserver' in window) {
      const sectionEmotes = new Map([
        ['top', 'wave'], ['rca', 'wow'], ['aris', 'cheer'], ['armor', 'jump'],
        ['nutri', 'wow'], ['pie', 'dance'], ['resume', 'cheer'], ['doc', 'wow'],
        ['fund', 'jump'], ['solo', 'dance'], ['rover', 'cheer'], ['saas', 'wow'],
        ['gesture', 'wave'], ['watch', 'jump'], ['contact', 'wave'],
        ['experience', 'jump'], ['about', 'wow'], ['interests', 'cheer'],
        ['joke', 'dance'], ['also', 'cheer']
      ]);
      io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const id = el.id;
          if (el.hasAttribute('data-model') && window.innerWidth >= 960) {
            hideSpeech();
            if (id) lastSectionId = id;
            return;
          }
          const isContactToExp = (lastSectionId === 'contact' && id === 'experience') || (lastSectionId === 'experience' && id === 'contact');

          if (id === 'also' || el.matches('footer')) {
            slapState = 0;
            const wasFinale = finale;
            clearTimeout(finaleReturnTimer);
            finale = true;
            activeSide = 'left';
            watchBias = 0.35;
            pendingArrivalEmote = 'sleep';
            updateRoamTarget();
            if (!wasFinale) {
              play('run');
            }
          } else if (id === 'top') {
            clearTimeout(finaleReturnTimer);
            finale = false;
            activeSide = 'left';
            watchBias = 0.42;
            pendingArrivalEmote = 'wave';
            updateRoamTarget();
            play('wave');
            scheduleHeroSlap();
          } else if (sectionEmotes.has(id)) {
            slapState = 0;
            clearTimeout(finaleReturnTimer);
            clearTimeout(heroSlapTimer);
            finale = false;
            // Stand on the opposite side of left/right project cards so he never overlaps them
            if (el.classList.contains('scene')) {
              activeSide = el.classList.contains('left') ? 'right' : 'left';
            } else {
              activeSide = id === 'contact' ? 'right' : 'left';
            }
            pendingArrivalEmote = sectionEmotes.get(id);
            updateRoamTarget();
            if (isContactToExp && telePhase === 0) {
              // Jump from background of #contact into background of #experience
              leapT = 0;
              cv.style.zIndex = '1';
              sfx('jump');
              play('jump');
            } else if (telePhase === 0 && Math.hypot(targetX - posX, targetY - posY) < 40) {
              play(pendingArrivalEmote);
            }
          }
          if (id && id !== lastSectionId && !portalBusy && tourStep < 0) {
            hideSpeech();
          }
          if (id) lastSectionId = id;
        });
      }, { threshold: 0.14 });
      document.querySelectorAll('#top, .scene[data-model], #contact, .chapter, footer.foot').forEach((s) => io.observe(s));
    }

    function resize() {
      const w = cv.clientWidth || 360, h = cv.clientHeight || 500;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    const clock = new T.Clock();
    function onVisibilityChange() {
      if (!document.hidden) {
        clock.getDelta();
        if (!raf) raf = requestAnimationFrame(loop);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    let lastRobotRender = 0;
    function loop(now) {
      if (document.hidden) { raf = 0; return; }
      raf = requestAnimationFrame(loop);
      if (isSoftGL && lastRobotRender && now - lastRobotRender < 250) return;
      lastRobotRender = now || performance.now();
      const dt = min(clock.getDelta(), 0.05);
      if (isBotHidden() && telePhase === 0) {
        isWalking = false;
        velX = 0;
        velY = 0;
        stepSoundClock = 0.2;
        return;
      }
      time += dt;
      animT += dt;
      fade = min(1, fade + dt / 0.35);

      let A = ANIMS[cur];
      if (A.once && animT >= A.once) {
        play('idle');
        A = ANIMS.idle;
      }
      const target = rest();
      A.f(animT, target);
      const k = ease(fade);
      for (const n in pose) pose[n] = from[n] + (target[n] - from[n]) * k;
      const P = pose;

      // Scroll-speed-coupled walking/running physics with minimal delay
      scrollSpeed *= Math.exp(-dt * 6.0);
      const dx = targetX - posX;
      const dy = targetY - posY;
      const dist = Math.hypot(dx, dy);
      const easeScale = 1 - Math.exp(-dt * 7.5);
      curScale += (targetScale - curScale) * easeScale;

      if (telePhase === 0) {
        const baseSpeed = finale ? 320 : 240;
        const maxSpeed = Math.min(960, baseSpeed + scrollSpeed * 0.65);
        const stopRadius = 4;
        if (dist > stopRadius) {
          const desiredSpeed = Math.min(maxSpeed, dist * 9.0);
          const desiredVx = (dx / dist) * desiredSpeed;
          const desiredVy = (dy / dist) * desiredSpeed;
          const accel = 1 - Math.exp(-dt * 22);
          velX += (desiredVx - velX) * accel;
          velY += (desiredVy - velY) * accel;
          posX += velX * dt;
          posY += velY * dt;
        } else {
          velX *= Math.exp(-dt * 24);
          velY *= Math.exp(-dt * 24);
          posX = targetX;
          posY = targetY;
        }

        const speed = Math.hypot(velX, velY);
        if (slapState === 1 && dist <= 12) {
          slapState = 2;
          velX = 0;
          velY = 0;
          isWalking = false;
          play('slap');
          setTimeout(() => {
            if (!portalBusy && lastSectionId === 'top' && slapState === 2) {
              sfx('slap');
              window.HeroCardPhysics?.slap?.(9.5 + Math.random() * 4.5, (Math.random() - 0.5) * 4.0);
              speak('Keep my portfolio’s name out ya— jk, front side looks better anyway! 😎', {
                tag: 'RS-BOT',
                duration: 6000,
                isTour: tourStep === 0
              });
            }
          }, 240);
          setTimeout(() => {
            if (slapState === 2) {
              slapState = 3;
              pendingArrivalEmote = 'wave';
              if (!portalBusy && lastSectionId === 'top') updateRoamTarget();
            }
          }, 820);
        } else if (slapState === 3 && dist <= 10) {
          slapState = 0;
        } else if (slapState !== 2 && speed > 260 && leapT < 0 && performance.now() > teleLockUntil) {
          isWalking = true;
          if (cur !== 'run') play('run');
        } else if (slapState !== 2 && speed > 18 && leapT < 0 && performance.now() > teleLockUntil) {
          isWalking = true;
          if (cur !== 'walk') play('walk');
        } else if (isWalking && speed <= 18) {
          isWalking = false;
          if (cur === 'walk' || cur === 'run') play(pendingArrivalEmote || 'idle');
        }
      }

      // Cross-section background jump (#contact <-> #experience)
      let leapOffsetY = 0;
      if (leapT >= 0) {
        leapT += dt;
        const pLeap = leapT / 0.85;
        if (pLeap >= 1) {
          leapT = -1;
          cv.style.zIndex = '32';
        } else {
          leapOffsetY = -sin(pLeap * PI) * 140;
        }
      }

      // 3D Portal teleport choreography (enter portal -> scroll to section -> emerge -> unlock)
      let teleScaleX = 1, teleScaleY = 1, teleSpin = 0;
      if (telePhase === 1) {
        teleT += dt;
        const pOut = min(1, teleT / 0.42);
        const portalOpen = min(1, pOut * 2.1);
        portalGroup.visible = true;
        portalGroup.scale.setScalar(0.01 + portalOpen * 1.15);
        portalDisc.rotation.z += dt * 7.5;
        portalInnerRing.rotation.z -= dt * 5.0;

        const shrink = max(0, (pOut - 0.18) / 0.82);
        teleScaleX = Math.max(0.04, 1 - shrink * 0.94);
        teleScaleY = Math.max(0.04, 1 - shrink * 0.94);
        teleSpin = shrink * PI * 3.5;
        hero.visible = shrink < 0.96;

        if (pOut >= 1) {
          hero.visible = false;
          telePhase = 2;
          teleT = 0;
          if (pendingNavTargetEl) {
            pendingNavTargetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      } else if (telePhase === 2) {
        teleT += dt;
        portalGroup.visible = true;
        portalGroup.scale.setScalar(Math.max(0.01, 1.15 * (1 - min(1, teleT / 0.2))));
        portalDisc.rotation.z += dt * 6.0;
        hero.visible = false;
        if (teleT >= 0.56) {
          updateRoamTarget();
          posX = targetX;
          posY = targetY;
          velX = 0;
          velY = 0;
          isWalking = false;
          curScale = targetScale;
          telePhase = 3;
          teleT = 0;
          hero.visible = true;
          sfx('portalIn');
          play('wow');
        }
      } else if (telePhase === 3) {
        teleT += dt;
        const pIn = min(1, teleT / 0.48);
        const portalPop = pIn < 0.72 ? min(1, pIn / 0.3) : max(0, 1 - (pIn - 0.72) / 0.28);
        portalGroup.visible = portalPop > 0.02;
        portalGroup.scale.setScalar(Math.max(0.01, portalPop * 1.18));
        portalDisc.rotation.z += dt * 8.0;
        portalInnerRing.rotation.z -= dt * 5.5;

        const emerge = min(1, pIn / 0.75);
        const overshoot = sin(emerge * PI) * 0.14;
        teleScaleX = 0.06 + emerge * 0.94 + overshoot;
        teleScaleY = 0.06 + emerge * 0.94 + overshoot;
        teleSpin = (1 - emerge) * PI * 3.0;
        hero.visible = true;

        if (pIn >= 1) {
          telePhase = 0;
          portalBusy = false;
          teleLockUntil = 0;
          pendingNavTargetEl = null;
          portalGroup.visible = false;
          cv.style.opacity = '1';
        }
      } else {
        portalGroup.visible = false;
        hero.visible = true;
      }

      // Turn character smoothly toward actual running velocity
      const desiredYaw = Math.abs(velX) > 18 ? Math.max(-0.6, Math.min(0.6, velX * 0.0024)) : 0;
      walkYaw += (desiredYaw - walkYaw) * (1 - Math.exp(-dt * 8));

      const sx = Math.max(0.02, curScale);
      const sy = Math.max(0.02, curScale);
      cv.style.transform = `translate3d(${posX.toFixed(1)}px, ${(posY + leapOffsetY).toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;

      // Play crisp footstep sounds synced to walking/running stride
      if (isWalking && hero.visible && leapT < 0 && telePhase === 0) {
        stepSoundClock += dt;
        const stride = cur === 'run' ? 0.27 : 0.46;
        if (stepSoundClock >= stride) {
          stepSoundClock = 0;
          sfx('step');
        }
      } else {
        stepSoundClock = 0.2;
      }

      const rect = cv.getBoundingClientRect();

      // Keep speech bubble anchored neatly above robot's head inside viewport
      if (!bubbleEl.hidden) {
        const bw = bubbleEl.offsetWidth || 260;
        const bh = bubbleEl.offsetHeight || 90;
        const rightClear = window.innerWidth > 820 ? 104 : 14;
        const bx = Math.max(14, Math.min(window.innerWidth - bw - rightClear, rect.left + rect.width * 0.35));
        const by = Math.max(14, rect.top + rect.height * 0.08 - bh);
        bubbleEl.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
      }

      // Update floor contact shadow size/opacity under feet
      const jumpHeight = Math.max(0, P.y + (-leapOffsetY) * 0.02);
      const shadowFactor = Math.max(0.4, 1 - jumpHeight * 0.13);
      floorShadow.scale.set(shadowFactor * 1.15, shadowFactor * 0.85, 1);
      floorShadow.material.opacity = hero.visible ? 0.88 * shadowFactor : 0;

      // Sync hoodie tint with Black vs Blue Blueprint mode
      const isBlue = document.body.classList.contains('light');
      hoodie.color.setHex(isBlue ? 0x1a355c : 0x272a32);
      cuffM.color.setHex(isBlue ? 0x132746 : 0x1b1d24);

      // Compute cursor direction relative to robot's actual head position on screen
      const headScreenX = rect.left + rect.width * 0.5;
      const headScreenY = rect.top + rect.height * 0.28;
      mx = Math.max(-1, Math.min(1, (pointerX - headScreenX) / Math.max(260, window.innerWidth * 0.45)));
      my = Math.max(-1, Math.min(1, (pointerY - headScreenY) / Math.max(220, window.innerHeight * 0.45)));

      hero.position.y = P.y;
      hero.rotation.y = walkYaw + teleSpin;
      const wide = 1 / Math.sqrt(P.sq);
      hero.scale.set(wide * teleScaleX, P.sq * teleScaleY, wide * teleScaleX);
      upper.rotation.set(P.lean, P.twist, P.sway);
      head.position.y = headY + sin(time * 1.8) * 0.02;
      head.rotation.set(P.hx + my * 0.28, P.hy + (mx * 0.65 + watchBias * 0.2 - P.hy), P.hz);
      armL.rotation.set(P.lx, 0, P.lz);
      armR.rotation.set(P.rx, P.ry, P.rz);
      legs[0].rotation.x = P.llx;
      legs[1].rotation.x = P.rlx;

      if (time > blinkAt) { blinkT = 0; blinkAt = time + 2.5 + Math.random() * 3; }
      let lid = 1;
      if (blinkT >= 0) {
        blinkT += dt;
        lid = max(0.08, abs(blinkT - 0.09) / 0.09);
        if (blinkT > 0.18) { blinkT = -1; lid = 1; }
      }
      const mood = A.mood;
      eyes.forEach((e) => { e.visible = !mood; e.scale.y = lid * P.eye; });
      for (const n in moods) moods[n].forEach((m) => { m.visible = n === mood; });
      zs.forEach((z, i) => {
        z.visible = cur === 'sleep' && fade > 0.85;
        const c = (time * 0.35 + i / 3) % 1;
        z.position.set(2.1 + c * 1.3 + sin(c * 9) * 0.15, 7.6 + c * 2.4, 1);
        z.scale.setScalar(0.35 + c * 0.6);
        z.material.opacity = sin(PI * c);
      });

      camera.position.set(0, 5.1, 31);
      camera.lookAt(0, 5.1, 0);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);

    return {
      play,
      triggerTeleport,
      speak,
      isTouring: () => tourStep >= 0,
      startTour: startRobotTour,
      setFinale(on) {
        finale = !!on;
        updateRoamTarget();
      },
      destroy() {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io?.disconnect();
        bubbleEl.remove();
        window.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
        window.removeEventListener('touchstart', unlockAudio);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('wheel', preventScrollDuringPortal);
        window.removeEventListener('touchmove', preventScrollDuringPortal);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', updateRoamTarget);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        document.removeEventListener('click', onNavClick, true);
        renderer.dispose();
      }
    };
  }

  window.RobotCompanion = { mount };
  if (document.getElementById('hoodie-bot-canvas')) {
    const initBot = () => {
      const bot = mount({ canvas: '#hoodie-bot-canvas', autoScrollReact: true });
      if (bot) {
        window.RobotCompanion.startTour = bot.startTour;
        window.RobotCompanion.speak = bot.speak;
        window.RobotCompanion.isTouring = bot.isTouring;
      }
    };
    if ('requestIdleCallback' in window) requestIdleCallback(initBot, { timeout: 2500 });
    else setTimeout(initBot, 1200);
  }
})();
