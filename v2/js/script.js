/* ===== xr.js — X-Ray CAD engine ===== */
const XR = (() => {
  const T = Math.PI * 2, rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) };
  const sg = (a, b) => [a[0], a[1], a[2], b[0], b[1], b[2]];
  const mp = (ax, cx, cy, cz, u, v, w) => ax === 'x' ? [cx + v, cy + u, cz + w] : ax === 'z' ? [cx + u, cy + w, cz + v] : [cx + u, cy + v, cz + w];
  const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const poly = (P, c) => { const o = []; for (let i = 0; i < P.length - 1; i++)o.push(sg(P[i], P[i + 1])); if (c) o.push(sg(P[P.length - 1], P[0])); return o };
  const box = (cx, cy, cz, w, h, d) => { const P = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) P.push([cx + x * w / 2, cy + y * h / 2, cz + z * d / 2]); return [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].map(([a, b]) => sg(P[a], P[b])) };
  const circ = (cx, cy, cz, r, n = 24, ax = 'y', a0 = 0, a1 = T) => { const o = []; let p0 = null; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, p = mp(ax, cx, cy, cz, Math.cos(a) * r, 0, Math.sin(a) * r); if (p0) o.push(sg(p0, p)); p0 = p } return o };
  const cyl = (cx, cy, cz, r, h, n = 14, o = {}) => { const ax = o.ax || 'y', R = o.rings || 0, out = [], vs = [-h / 2, h / 2]; for (let k = 1; k <= R; k++)vs.push(-h / 2 + h * k / (R + 1)); vs.forEach(v => { const c = mp(ax, cx, cy, cz, 0, v, 0); out.push(...circ(c[0], c[1], c[2], r, n, ax)) }); const st = o.ribs || (n > 10 ? 2 : 1); for (let i = 0; i < n; i += st) { const a = i / n * T; out.push(sg(mp(ax, cx, cy, cz, Math.cos(a) * r, -h / 2, Math.sin(a) * r), mp(ax, cx, cy, cz, Math.cos(a) * r, h / 2, Math.sin(a) * r))) } return out };
  const cone = (cx, cy, cz, r1, r2, h, n = 16, rings = 3) => { const o = []; for (let k = 0; k <= rings; k++) { const t = k / rings; o.push(...circ(cx, cy - h / 2 + h * t, cz, r1 + (r2 - r1) * t, n)) } for (let i = 0; i < n; i += 2) { const a = i / n * T; o.push(sg([cx + Math.cos(a) * r1, cy - h / 2, cz + Math.sin(a) * r1], [cx + Math.cos(a) * r2, cy + h / 2, cz + Math.sin(a) * r2])) } return o };
  const hex = (cx, cy, cz, r, h) => { const o = [], a = [], b = []; for (let i = 0; i < 6; i++) { const t = i / 6 * T; a.push([cx + Math.cos(t) * r, cy - h / 2, cz + Math.sin(t) * r]); b.push([cx + Math.cos(t) * r, cy + h / 2, cz + Math.sin(t) * r]); o.push(sg(a[i], b[i])) } return o.concat(poly(a, 1), poly(b, 1)) };
  const gear = (cx, cy, cz, r, teeth, th = .1, o = {}) => { const ax = o.ax || 'y', ri = r * .8, out = [], pts = v => { const P = []; for (let i = 0; i < teeth; i++) { const a = i / teeth * T, da = T / teeth;[[0, ri], [.2, r], [.48, r], [.68, ri]].forEach(([f, rr]) => { const aa = a + da * f; P.push(mp(ax, cx, cy, cz, Math.cos(aa) * rr, v, Math.sin(aa) * rr)) }) } return P }, A = pts(-th / 2), B = pts(th / 2); for (const P of [A, B]) out.push(...poly(P, 1)); for (let i = 0; i < A.length; i += 2)out.push(sg(A[i], B[i])); for (const v of [-th / 2, th / 2]) { const c = mp(ax, cx, cy, cz, 0, v, 0); out.push(...circ(c[0], c[1], c[2], r * .28, 14, ax), ...circ(c[0], c[1], c[2], r * .55, 24, ax)) } const c = mp(ax, cx, cy, cz, 0, th / 2, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * T; out.push(sg(mp(ax, cx, cy, cz, Math.cos(a) * r * .28, th / 2, Math.sin(a) * r * .28), mp(ax, cx, cy, cz, Math.cos(a) * r * .55, th / 2, Math.sin(a) * r * .55))) } return out };
  const spring = (cx, cy, cz, r, h, turns, o = {}) => { const ax = o.ax || 'y', N = Math.round(turns * 14), P = []; for (let i = 0; i <= N; i++) { const a = i / 14 * T; P.push(mp(ax, cx, cy, cz, Math.cos(a) * r, -h / 2 + h * i / N, Math.sin(a) * r)) } return poly(P) };
  const sphere = (cx, cy, cz, r, lat = 5, lon = 8) => { const o = []; for (let i = 1; i < lat; i++) { const a = -Math.PI / 2 + Math.PI * i / lat; o.push(...circ(cx, cy + Math.sin(a) * r, cz, Math.cos(a) * r, Math.max(10, lon * 2))) } for (let j = 0; j < lon; j++) { const b = j / lon * Math.PI, P = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * T; P.push([cx + Math.cos(a) * r * Math.cos(b), cy + Math.sin(a) * r, cz + Math.cos(a) * r * Math.sin(b)]) } o.push(...poly(P)) } return o };
  const torus = (cx, cy, cz, R, r, n1 = 14, n2 = 6) => { const o = []; for (let i = 0; i < n1; i++) { const a = i / n1 * T, ca = Math.cos(a), sa = Math.sin(a), P = []; for (let k = 0; k <= n2 * 2; k++) { const b = k / (n2 * 2) * T; P.push([cx + (R + r * Math.cos(b)) * ca, cy + r * Math.sin(b), cz + (R + r * Math.cos(b)) * sa]) } o.push(...poly(P)) } return o };
  const fins = (cx, cy, cz, w, h, d, n, axis = 'x') => { const o = []; for (let i = 0; i < n; i++) { const t = -.5 + i / Math.max(1, n - 1); if (axis === 'x') { const x = cx + t * w; o.push(...poly([[x, cy - h / 2, cz - d / 2], [x, cy + h / 2, cz - d / 2], [x, cy + h / 2, cz + d / 2], [x, cy - h / 2, cz + d / 2]], 1)) } else { const z = cz + t * d; o.push(...poly([[cx - w / 2, cy - h / 2, z], [cx + w / 2, cy - h / 2, z], [cx + w / 2, cy + h / 2, z], [cx - w / 2, cy + h / 2, z]], 1)) } } return o };
  const pins = (x, y, z, n, dx, dz, len) => { const o = []; for (let i = 0; i < n; i++)o.push([x + i * dx, y, z + i * dz, x + i * dx, y + len, z + i * dz]); return o };
  const rect = (cx, y, cz, w, d) => poly([[cx - w / 2, y, cz - d / 2], [cx + w / 2, y, cz - d / 2], [cx + w / 2, y, cz + d / 2], [cx - w / 2, y, cz + d / 2]], 1);
  const rectV = (cx, cy, cz, w, h, ax = 'z') => ax === 'z' ? poly([[cx - w / 2, cy - h / 2, cz], [cx + w / 2, cy - h / 2, cz], [cx + w / 2, cy + h / 2, cz], [cx - w / 2, cy + h / 2, cz]], 1) : poly([[cx, cy - h / 2, cz - w / 2], [cx, cy - h / 2, cz + w / 2], [cx, cy + h / 2, cz + w / 2], [cx, cy + h / 2, cz - w / 2]], 1);
  const text = (cx, y, cz, w, rows, gap, seed) => { const o = []; for (let r = 0; r < rows; r++) { const l = w * (.4 + .6 * rnd(seed + r * 3.1)); o.push([cx - w / 2, y, cz - (rows - 1) * gap / 2 + r * gap, cx - w / 2 + l, y, cz - (rows - 1) * gap / 2 + r * gap]) } return o };
  const textV = (cx, cy, cz, w, rows, gap, seed) => { const o = []; for (let r = 0; r < rows; r++) { const l = w * (.4 + .6 * rnd(seed + r * 3.1)), y = cy + (rows - 1) * gap / 2 - r * gap; o.push([cx - w / 2, y, cz, cx - w / 2 + l, y, cz]) } return o };
  const quadGrid = (p0, p1, p2, p3, nu, nv) => { const o = []; for (let i = 0; i <= nu; i++)o.push(sg(lp(p0, p1, i / nu), lp(p3, p2, i / nu))); for (let j = 0; j <= nv; j++)o.push(sg(lp(p0, p3, j / nv), lp(p1, p2, j / nv))); return o };
  const slab = (cx, cy, cz, w, d, nx, nz) => { const o = rect(cx, cy, cz, w, d); for (let i = 1; i < nx; i++) { const x = cx - w / 2 + w * i / nx; o.push([x, cy, cz - d / 2, x, cy, cz + d / 2]) } for (let j = 1; j < nz; j++) { const z = cz - d / 2 + d * j / nz; o.push([cx - w / 2, cy, z, cx + w / 2, cy, z]) } return o };
  const pipe = (pts, r = .04, n = 8, step = .18) => { const o = []; for (let s = 0; s < pts.length - 1; s++) { const A = pts[s], B = pts[s + 1], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d) || 1; d[0] /= L; d[1] /= L; d[2] /= L; let h = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = [d[1] * h[2] - d[2] * h[1], d[2] * h[0] - d[0] * h[2], d[0] * h[1] - d[1] * h[0]], ul = Math.hypot(...u) || 1; u = u.map(v => v / ul); const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], at = (t, a) => [A[0] + d[0] * t + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * r, A[1] + d[1] * t + (u[1] * Math.cos(a) + v[1] * Math.sin(a)) * r, A[2] + d[2] * t + (u[2] * Math.cos(a) + v[2] * Math.sin(a)) * r]; for (let q = 0; q < 4; q++) { const a = q / 4 * T; o.push(sg(at(0, a), at(L, a))) } for (let t = 0; t <= L + 1e-6; t += step) { const P = []; for (let k = 0; k <= n; k++)P.push(at(Math.min(t, L), k / n * T)); o.push(...poly(P)) } } return o };
  const qrV = (cx, cy, cz, size, n, seed) => { const o = [], c = size / n, x0 = cx - size / 2, y0 = cy + size / 2, fd = (i, j) => { const a = i < 3 && j < 3, b = i >= n - 3 && j < 3, d = i < 3 && j >= n - 3; return a || b || d }; for (let i = 0; i < n; i++)for (let j = 0; j < n; j++) { if (fd(i, j)) { if ((i % 2 == 0) || (j % 2 == 0)) o.push(...rectV(x0 + (i + .5) * c, y0 - (j + .5) * c, cz, c * .9, c * .9)) } else if (rnd(seed + i * 13 + j * 7) > .5) o.push(...rectV(x0 + (i + .5) * c, y0 - (j + .5) * c, cz, c * .7, c * .7)) } return o };
  const human = (x, y, z, s = 1, arms = 1) => { const o = [], J = (a, b) => o.push(sg([x + a[0] * s, y + a[1] * s, z + a[2] * s], [x + b[0] * s, y + b[1] * s, z + b[2] * s])); o.push(...sphere(x, y + 1.48 * s, z, .13 * s, 3, 6)); J([0, 1.34, 0], [0, .8, 0]); J([0, 1.25, 0], [.28, arms ? 1.62 : 1.0, .05]); J([0, 1.25, 0], [-.28, arms ? 1.62 : 1.0, -.05]); J([0, .8, 0], [.16, .4, .08]); J([.16, .4, .08], [.2, .0, .2]); J([0, .8, 0], [-.16, .45, -.06]); J([-.16, .45, -.06], [-.2, .05, -.12]); o.push(...box(x, y + 1.0 * s, z, .26 * s, .5 * s, .14 * s)); return o };
  const P = (n, c, s, a, e) => ({ n, c, s, a: a || null, e: e || [0, 0, 0] });
  const bars = (x0, y0, z0, n, dx, w, seed, hm) => { const o = []; for (let k = 0; k < n; k++) { const h = .05 + rnd(seed + k) * hm; o.push(...box(x0 + k * dx, y0 + h / 2, z0, w, h, w)) } return o };
  const dial = (cx, cy, cz, r, ticks, ax = 'z', a0 = Math.PI * .8, a1 = Math.PI * 2.2) => { const o = [...circ(cx, cy, cz, r, 40, ax), ...circ(cx, cy, cz, r * .82, 40, ax, a0, a1)]; for (let i = 0; i <= ticks; i++) { const a = a0 + (a1 - a0) * i / ticks; o.push(sg(mp(ax, cx, cy, cz, Math.cos(a) * r * .82, 0, Math.sin(a) * r * .82), mp(ax, cx, cy, cz, Math.cos(a) * r * .96, 0, Math.sin(a) * r * .96))) } return o };
  const needle = (cx, cy, cz, r, a, ax = 'z') => [sg([cx, cy, cz], mp(ax, cx, cy, cz, Math.cos(a) * r, 0, Math.sin(a) * r)), ...circ(cx, cy, cz, r * .1, 8, ax)];

  const M = (() => {
    const P = (n, hot, s, a, x) => ({ n, hot: !!hot, s, a: a || null, x: x || '' });
    const M = {};
    M.map = {
      title: 'Microservice Mapper', desc: 'Finds the root cause in a tangle of containers by learning the call graph over SSH, with nothing installed on the host.', r: 3.5, ctr: [0, .5, 0], yaw: .6, pit: .5, build() {
        const N = [[-1.7, -1], [0, -1.5], [1.7, -.9], [-1.2, .8], [.55, .5], [1.8, 1.2]], top = i => [N[i][0], .34, N[i][1]], cont = [], rc = [], edge = [], fl = [];
        N.forEach(([x, z], i) => { const r = i === 4, w = r ? .7 : .52, h = r ? .7 : .46; (r ? rc : cont).push(...box(x, h / 2, z, w, h, w), ...box(x, h / 2, z, w * .6, h * .6, w * .6), ...fins(x, h + .05, z, w * .82, .1, w * .82, r ? 7 : 5), ...pins(x - w * .32, 0, z + w / 2, 5, w * .16, 0, .1), ...cyl(x, .04, z, w * .62, .08, 12)) });
        [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4], [4, 5], [2, 5]].forEach(([a, b], i) => { edge.push(...pipe([top(a), top(b)], .035, 8, .16)); fl.push({ pts: [top(a), top(b)], sp: .28 + i * .03, n: 2, hot: a === 4 || b === 4 }) });
        const col = [...box(-2.5, .06, 1.6, .7, .12, .7), ...cyl(-2.5, .62, 1.6, .11, 1, 10, { rings: 6 }), ...circ(-2.5, 1.18, 1.6, .22, 16), ...circ(-2.5, 1.18, 1.6, .4, 20)]; N.forEach((_, i) => col.push(...poly([[-2.5, 1.18, 1.6], [(N[i][0] - 2.5) / 2, 1.75 - i * .05, (N[i][1] + 1.6) / 2], top(i)])));
        const man = []; for (let k = 0; k < 4; k++)man.push(...rect(2.5 + k * .04, .04 * k + .02, -2.1, .9, 1.2), ...text(2.5 + k * .04, .04 * k + .02, -2.1, .7, 6, .16, k + 3));
        return { parts: [P('Telemetry plane', 0, slab(0, 0, 0, 5.8, 4.8, 14, 11), [0, 0, -2.4]), P('Service containers', 0, cont, [-1.2, .9, .8]), P('Root cause, highlighted', 1, rc, [.55, 1, .5]), P('Learned call-graph edges', 0, edge, [.9, .45, -.5]), P('Collector over SSH', 0, col, [-2.5, 1.4, 1.6]), P('Compose manifests', 0, man, [2.5, .25, -2.1])], flows: fl, rings: [{ c: [.55, .02, .5], r0: .5, r1: 2.2, per: 2.6 }] }
      }
    };

    M.aris = {
      title: 'ARIS Field Node', desc: 'A solar-ready soil station: two ESP32 boards, a 4G modem, Modbus probes and a weatherproof shell.', r: 3.2, ctr: [0, .6, .5], yaw: .7, pit: .5, build() {
        const PX = [-1.1, -.4, .4, 1.1], sh = [...box(0, .45, 0, 3.4, .9, 1.8), ...box(0, .45, 0, 3.28, .78, 1.68)], pcb = [...box(0, .1, 0, 3.1, .05, 1.6)];
        for (let i = 0; i < 7; i++)pcb.push(...poly([[-1.5, .13, -.7 + i * .22], [-1, .13, -.7 + i * .22], [-.8, .13, -.6 + i * .22], [1.4, .13, -.6 + i * .22]]));
        const esp = x => [...box(x, .22, .05, .8, .12, .62), ...box(x, .3, .05, .58, .05, .4), ...pins(x - .36, .16, -.31, 15, .05, 0, .06), ...pins(x - .36, .16, .41, 15, .05, 0, .06), ...fins(x, .34, .05, .5, .03, .34, 5)];
        const sim = [...box(1.05, .24, -.25, .8, .14, .7), ...cyl(1.58, 1.26, -.25, .035, 1.9, 8, { rings: 9 }), ...circ(1.58, 2.2, -.25, .1, 14), ...circ(1.58, 2.2, -.25, .2, 18)];
        const pr = [0, 1, 2, 3].map(i => [...cyl(PX[i], -.35, 1.7, .04 + (i === 2 ? .04 : 0), 1.4, 8, { rings: 6 }), ...box(PX[i], .34, 1.7, .3, .2, .2), ...pipe([[PX[i], .24, .7], [PX[i], .28, 1.45]], .025, 6, .14)]);
        const sol = [...poly([[-1.75, 1.72, -1.46], [.85, 1.72, -1.46], [.85, 1.03, -.35], [-1.75, 1.03, -.35]], 1)]; for (let i = 1; i < 12; i++) { const t = i / 12; sol.push(sg(lp([-1.7, 1.7, -1.4], [.8, 1.7, -1.4], t), lp([-1.7, 1.05, -.4], [.8, 1.05, -.4], t))) } for (let j = 1; j < 6; j++) { const t = j / 6; sol.push(sg(lp([-1.7, 1.7, -1.4], [-1.7, 1.05, -.4], t), lp([.8, 1.7, -1.4], [.8, 1.05, -.4], t))) }
        const soil = [...box(0, -.55, 1.7, 3.4, 1, 1.3), ...rect(0, -.3, 1.7, 3.4, 1.3), ...rect(0, -.55, 1.7, 3.4, 1.3), ...rect(0, -.8, 1.7, 3.4, 1.3)]; for (let i = 0; i < 22; i++)soil.push(...circ(-1.5 + rnd(i) * 3, -.3 - rnd(i + 40) * .7, 1.2 + rnd(i + 80), .03 + rnd(i + 9) * .04, 6));
        const fl = PX.map((x, i) => ({ pts: [[x, -.25, 1.7], [x, .3, 1.7], [x, .3, .62], [-.8 + i * .1, .3, .34]], sp: .22 + i * .02, n: 1 })); fl.push({ pts: [[1.58, .3, -.25], [1.58, 2.2, -.25]], sp: .45, n: 2, hot: 1 });
        return { parts: [P('Sensor ESP32', 1, esp(-.8), [-.8, .4, .05]), P('Modem ESP32', 1, esp(.1), [.1, .4, .05]), P('4G modem and antenna mast', 0, sim, [1.58, 1.6, -.25]), P('Soil 4-in-1 probe', 0, pr[0], [-1.1, .4, 1.7]), P('NPK probe', 0, pr[1], [-.4, .4, 1.7]), P('pH electrode', 0, pr[2], [.4, .4, 1.7]), P('Water temperature probe', 0, pr[3], [1.1, .4, 1.7]), P('Solar array', 0, sol, [-.5, 1.45, -.9]), P('Enclosure and PCB', 0, sh.concat(pcb), [0, .95, 0]), P('Soil cross-section', 0, soil, [0, -1.05, 1.7]), P('12 V to 5.1 V buck converter', 0, [...box(-1.35, .17, -.45, .6, .08, .5), ...torus(-1.45, .3, -.45, .15, .06, 14, 6), ...cyl(-1.12, .3, -.3, .07, .22, 10, { rings: 1 }), ...cyl(-1.12, .3, -.6, .07, .22, 10, { rings: 1 }), ...fins(-1.3, .28, -.7, .4, .1, .04, 7), ...spring(-1.55, .3, -.6, .05, .2, 4)], [-1.35, .5, -.45]), P('RS485 Modbus bridges', 0, PX.flatMap(x => [...box(x, .2, .62, .38, .12, .2), ...circ(x - .08, .27, .62, .045, 8), ...circ(x + .08, .27, .62, .045, 8)]), [0, .35, .62]), P('DHT22 air sensor', 0, [...box(2.05, .55, .2, .34, .5, .3), ...fins(2.05, .55, .2, .28, .4, .24, 6), ...pins(1.97, 0, .2, 3, .08, 0, .3)], [2.05, .9, .2])], flows: fl, rings: [{ c: [1.58, 2.2, -.25], r0: .1, r1: 1.3, per: 2 }] }
      }
    };

    M.doc = {
      title: 'DocChat, fully offline', desc: 'Ask questions about PDFs. Chunks, search and the language model all stay inside a sealed on-device cage.', r: 3.5, ctr: [.7, 1, 0], yaw: .55, pit: .5, build() {
        const pdf = [], chunk = [], idx = slab(.2, -.02, 0, 2.2, 2.2, 8, 8); for (let i = 0; i < 5; i++)pdf.push(...rect(-2.4, .04 * i + .02, 0, 1.1, 1.4), ...text(-2.4, .04 * i + .02, 0, .9, 8, .16, i * 4 + 2));
        for (let i = 0; i < 4; i++)for (let j = 0; j < 3; j++)chunk.push(...box(-1.05 + i * .34, .12, -.4 + j * .4, .28, .1 + rnd(i * 3 + j) * .1, .32)); chunk.push(...box(-1.5, .6, 0, .05, .9, 1.5));
        for (let i = 0; i < 48; i++) { const x = .2 + (rnd(i) - .5) * 2, z = (rnd(i + 50) - .5) * 2, y = .05 + rnd(i + 90) * .5; idx.push(...circ(x, y, z, .035, 6), [x, 0, z, x, y, z]) } idx.push(...sphere(.2, .45, .1, .12, 3, 6));
        const core = [...sphere(2.2, 1.1, 0, .55, 6, 10), ...sphere(2.2, 1.1, 0, .3, 4, 6)], cage = [...box(2.2, 1.1, 0, 1.9, 1.9, 1.9), ...box(2.2, 1.1, 0, 1.7, 1.7, 1.7)]; for (let i = 0; i < 6; i++)cage.push(...rect(2.2, .2 + i * .34, 0, 1.9, 1.9));
        const cut = [...pipe([[3.15, .4, 0], [3.6, .4, 0], [3.9, .5, .3]], .04, 8, .16), sg([4, .4, .2], [4.25, .6, .4]), sg([4, .6, .4], [4.25, .4, .2])];
        const ui = [...box(.2, 2.2, -1.6, 2.4, 1.4, .08), ...rectV(.2, 2.2, -1.55, 2.2, 1.2), ...rectV(-.4, 2.4, -1.55, 1, .3), ...textV(-.4, 2.4, -1.545, .8, 2, .08, 3), ...rectV(.6, 2, -1.55, 1, .3), ...textV(.6, 2, -1.545, .8, 2, .08, 9)];
        return { parts: [P('PDF pages', 0, pdf, [-2.4, .35, 0]), P('Chunker', 0, chunk, [-1.05, .45, -.4]), P('Semantic index', 1, idx, [.2, .7, .1]), P('Local model, Ollama', 1, core, [2.2, 1.8, 0]), P('Sealed on-device cage', 0, cage, [3.15, 1.9, .9]), P('Cable cut: no external APIs', 0, cut, [3.9, .8, .3]), P('Streamlit chat', 0, ui, [.2, 3, -1.6])], flows: [{ pts: [[-2.4, .3, 0], [-1.2, .3, 0], [-.2, .3, 0], [.2, .6, .1], [1.5, 1.1, 0]], sp: .16, n: 3, hot: 1 }, { pts: [[2.2, 1.1, 0], [2.2, 1.1, -1], [.8, 2, -1.55]], sp: .2, n: 2 }], rings: [{ c: [2.2, 1.1, 0], r0: .7, r1: 1.5, per: 3 }] }
      }
    };

    M.solo = {
      title: 'Solo Leveling Tracker', desc: 'Five tasks clear a level. Ranks climb from E to S, and the gate opens at the top.', r: 3.6, ctr: [0, 1.3, 0], yaw: .55, pit: .45, build() {
        const st = [], pips = []; for (let i = 0; i < 6; i++) { const h = .28 * (i + 1), x = -2 + i * .72; st.push(...box(x, h / 2, 0, .72, h, 1.5), ...fins(x, h / 2, 0, .72, h, 1.5, 3)); for (let k = 0; k <= i; k++)pips.push(...circ(x, h + .01, -.5 + k * .2, .05, 8)) }
        const gate = [...cyl(2.4, 1, -.8, .08, 2, 8, { rings: 5 }), ...cyl(2.4, 1, .8, .08, 2, 8, { rings: 5 }), ...circ(2.4, 2, 0, .8, 24, 'x', 0, Math.PI), ...circ(2.4, 2, 0, .65, 20, 'x', 0, Math.PI)]; for (let i = 1; i < 7; i++)gate.push(...circ(2.4, 1.2, 0, .1 * i, 18, 'x'));
        const g = [...dial(-2.6, 2.4, -1.2, .7, 20), sg([-2.6, 2.4, -1.2], [-2.6 + Math.cos(5.2) * .55, 2.4 + Math.sin(5.2) * .55, -1.2]), ...cyl(-2.6, 1.4, -1.2, .05, 1.6, 8, { rings: 4 }), ...box(-2.6, .6, -1.2, .7, .1, .5)];
        const xp = []; for (let i = 0; i < 5; i++)xp.push(...box(-1.6 + i * .5, 3.1, -1.6, .34, .12, .14), ...box(-1.6 + i * .5, 3.1, -1.6, .24, .06, .08));
        return { parts: [P('Neon grid floor', 0, slab(.2, 0, 0, 6.8, 4.6, 17, 11), [3.4, 0, 0]), P('Rank steps E to S', 0, st.concat(pips), [-2, .4, .9]), P('Hunter', 1, human(-.6, .84, 0, .9), [-.6, 2.2, 0]), P('Power gauge', 0, g, [-2.6, 3.2, -1.2]), P('S-rank gate', 1, gate, [2.4, 2.9, 0]), P('XP segments', 0, xp, [-.6, 3.3, -1.6])], flows: [{ pts: [[-1.8, .35, 0], [-1.1, .7, 0], [-.4, 1, 0], [.3, 1.4, 0], [1, 1.7, 0], [1.7, 1.4, 0], [2.4, 1.2, 0]], sp: .16, n: 3, hot: 1 }], rings: [{ c: [2.4, 1.2, 0], r0: .2, r1: 1, per: 2.2, ax: 'x' }] }
      }
    };

    const gear = (cx, cy, cz, r, teeth, th = .05) => { const o = [], ri = r * .8, pts = v => { const Q = []; for (let i = 0; i < teeth; i++) { const a = i / teeth * T, da = T / teeth;[[0, ri], [.2, r], [.48, r], [.68, ri]].forEach(([f, rr]) => Q.push([cx + Math.cos(a + da * f) * rr, cy + Math.sin(a + da * f) * rr, cz + v])) } return Q }, A = pts(-th / 2), B = pts(th / 2); o.push(...poly(A, 1), ...poly(B, 1)); for (let i = 0; i < A.length; i += 2)o.push(sg(A[i], B[i])); o.push(...circ(cx, cy, cz, r * .3, 14, 'z'), ...circ(cx, cy, cz, r * .55, 24, 'z')); for (let i = 0; i < 5; i++) { const a = i / 5 * T; o.push([cx + Math.cos(a) * r * .3, cy + Math.sin(a) * r * .3, cz, cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55, cz]) } return o };
    const spring = (cx, cy, cz, r, h, turns) => { const N = turns * 14, Q = []; for (let i = 0; i <= N; i++) { const a = i / 14 * T; Q.push([cx + Math.cos(a) * r, cy - h / 2 + h * i / N, cz + Math.sin(a) * r]) } return poly(Q) };
    M.armor = {
      title: 'ARMOR Group Ride', desc: 'A phone on the bike tracks the whole group ride without internet: it flags separated riders, detects crashes and escalates from warning to SOS.', r: 3.8, ctr: [0, 1.3, 0], yaw: .55, pit: .5, build() {
        const wheel = x => { const o = []; for (const z of [-.1, .1]) o.push(...circ(x, .62, z, .62, 48, 'z'), ...circ(x, .62, z, .5, 48, 'z'), ...circ(x, .62, z, .44, 40, 'z')); o.push(...circ(x, .62, 0, .1, 12, 'z'), ...cyl(x, .62, 0, .07, .34, 10, { ax: 'z' })); for (let i = 0; i < 24; i++) { const a = i / 24 * T, s = i % 2 ? .28 : -.28; for (const z of [-.06, .06]) o.push([x + Math.cos(a) * .1, .62 + Math.sin(a) * .1, z, x + Math.cos(a + s) * .44, .62 + Math.sin(a + s) * .44, i % 2 ? .1 : -.1]) } for (let i = 0; i < 60; i++) { const a = i / 60 * T; for (const z of [-.1, .1]) o.push([x + Math.cos(a) * .5, .62 + Math.sin(a) * .5, z, x + Math.cos(a) * .62, .62 + Math.sin(a) * .62, z]); o.push([x + Math.cos(a) * .62, .62 + Math.sin(a) * .62, -.1, x + Math.cos(a + .05) * .62, .62 + Math.sin(a + .05) * .62, .1]) } o.push(...circ(x, .62, .17, .3, 40, 'z'), ...circ(x, .62, .17, .18, 24, 'z')); for (let i = 0; i < 12; i++) { const a = i / 12 * T; o.push(...circ(x + Math.cos(a) * .24, .62 + Math.sin(a) * .24, .17, .02, 6, 'z')) } return o };
        const both = p => [...poly(p.map(q => [q[0], q[1], .13])), ...poly(p.map(q => [q[0], q[1], -.13]))];
        const br = [1.2, -1.2]; const bike = [...wheel(1.2), ...wheel(-1.2), ...both([[.85, 1.25], [.1, 1.12], [-.5, .85], [-.45, .55]]), ...both([[.85, 1.25], [.45, .5], [-.45, .45]]), ...both([[-.5, .85], [-1.2, .62]]), ...both([[-.45, .55], [-1.2, .62]]), ...both([[.3, 1.15], [.35, .5]]), ...pipe([[.78, 1.4, .13], [1.2, .62, .17]], .035, 8, .15), ...pipe([[.78, 1.4, -.13], [1.2, .62, -.17]], .035, 8, .15), ...spring(.97, 1.02, .15, .05, .5, 7), ...spring(.97, 1.02, -.15, .05, .5, 7), ...gear(-.05, .5, .22, .17, 12), ...gear(-1.2, .62, .22, .23, 18), sg([-.05, .67, .22], [-1.2, .85, .22]), sg([-.05, .33, .22], [-1.2, .39, .22]), ...spring(-.75, .8, 0, .06, .45, 7), ...circ(.85, 1.3, 0, .08, 10, 'x'), sg([.85, 1.3, -.55], [.85, 1.3, .55]), sg([.85, 1.3, .55], [.7, 1.5, .7]), sg([.85, 1.3, -.55], [.7, 1.5, -.7]), ...cyl(.95, 1.1, 0, .14, .14, 14, { ax: 'x', rings: 1 })];
        const eng = [...box(-.05, .55, 0, .75, .5, .36), ...box(-.05, .9, 0, .5, .3, .3), ...cyl(.05, 1.0, 0, .17, .3, 14, { rings: 2 }), ...fins(.05, 1.02, 0, .4, .2, .34, 8), ...cyl(-.3, .45, .22, .12, .06, 12, { ax: 'z' }), ...pipe([[.3, .35, .2], [-.6, .28, .22], [-1.5, .4, .22]], .07, 10, .2), ...circ(-1.5, .4, .22, .09, 10, 'x')];
        const body = [...box(.25, 1.28, 0, .85, .32, .42), ...box(.25, 1.5, 0, .5, .1, .3), ...box(-.55, 1.1, 0, .85, .1, .34), ...box(-1.15, 1.12, 0, .5, .08, .2), ...poly([[.65, 1.1, .21], [-.1, 1.0, .18], [-.9, 1.05, .15]]), ...poly([[.65, 1.1, -.21], [-.1, 1.0, -.18], [-.9, 1.05, -.15]]), ...circ(1.1, 1.2, 0, .12, 14, 'x'), ...circ(1.1, 1.2, 0, .08, 10, 'x')];
        const ph = [...box(.8, 1.62, 0, .06, .34, .2), ...rectV(.84, 1.62, 0, .16, .26), ...circ(.84, 1.62, 0, .04, 10, 'x'), ...pipe([[.85, 1.4, 0], [.85, 1.45, 0]], .02, 6, .05)];
        const bound = [...circ(0, .01, 0, 3.1, 100), ...circ(0, .01, 0, 2.95, 100)]; for (let i = 0; i < 72; i++) { const a = i / 72 * T; bound.push([Math.cos(a) * 2.95, .01, Math.sin(a) * 2.95, Math.cos(a) * 3.1, .01, Math.sin(a) * 3.1]) } for (let i = 0; i < 4; i++) { const a = i / 4 * T + .4; bound.push(...circ(Math.cos(a) * 3.02, .01, Math.sin(a) * 3.02, .1, 8)) }
        const mini = (x, z) => [...box(x, .2, z, .5, .14, .2), ...circ(x - .22, .15, z, .14, 12, 'z'), ...circ(x + .22, .15, z, .14, 12, 'z'), ...poly([[x, .62, z], [x - .14, .36, z - .14], [x + .14, .36, z - .14]], 1), ...poly([[x, .62, z], [x - .14, .36, z + .14], [x + .14, .36, z + .14]], 1), ...poly([[x, .62, z], [x + .14, .36, z - .14], [x + .14, .36, z + .14]], 1), ...circ(x, .01, z, .4, 18), ...circ(x, .01, z, .6, 24), ...sphere(x, .78, z, .09, 3, 5)];
        const riders = [...mini(-2.1, -1.8), ...mini(2.3, -1.6), ...mini(.5, 2.3), sg([-2.1, .1, -1.8], [-1.2, .1, -.2]), sg([2.3, .1, -1.6], [1.4, .1, -.3]), sg([.5, .1, 2.3], [.3, .1, .7])];
        const sep = [...mini(-2.9, 2.9), ...circ(-2.9, .95, 2.9, .2, 16), ...circ(-2.9, .95, 2.9, .34, 20), sg([-2.9, .7, 2.9], [-2.9, .6, 2.9]), sg([-2.9, 1.1, 2.9], [-2.9, 1.2, 2.9])];
        const esc = [...pipe([[.8, 1.8, 0], [.8, 2.1, 0]], .02, 6, .1)];[[.42, 2.15], [.62, 2.5], [.86, 2.85]].forEach(([r, y]) => { esc.push(...circ(.8, y, 0, r, 40), ...circ(.8, y, 0, r * .86, 40)); for (let i = 0; i < 24; i++) { const a = i / 24 * T; esc.push([.8 + Math.cos(a) * r * .86, y, Math.sin(a) * r * .86, .8 + Math.cos(a) * r, y, Math.sin(a) * r]) } for (let i = 0; i < 4; i++) { const a = i / 4 * T; esc.push([.8, y, 0, .8 + Math.cos(a) * r * .86, y, Math.sin(a) * r * .86]) } }); esc.push(...sphere(.8, 2.5, 0, .1, 3, 6));
        const burst = [...sphere(2.2, .8, 0, .28, 3, 8)]; for (let i = 0; i < 20; i++) { const a = i / 20 * T, e = i % 2 ? .55 : .95; burst.push([2.2 + Math.cos(a) * .3, .8 + Math.sin(a * 2) * .2, Math.sin(a) * .3, 2.2 + Math.cos(a) * e, .8 + Math.sin(a * 2) * .45, Math.sin(a) * e]) }
        return { parts: [P('Rider phone, sensors only', 1, ph, [.8, 1.8, 0]), P('Wheels, discs and tyres', 0, [...wheel(1.2), ...wheel(-1.2)], [1.2, .62, .2]), P('Frame, fork and swingarm', 0, bike.slice(wheel(1.2).length * 2), [-.45, 1.1, 0]), P('Engine block and exhaust', 0, eng, [-.05, .6, 0]), P('Tank, seat and cockpit', 0, body, [.25, 1.5, 0]), P('Group boundary ring', 0, bound, [3.1, .01, 0]), P('Riders inside the group', 0, riders, [2.3, .7, -1.6]), P('Separated rider, flagged', 1, sep, [-2.9, 1.1, 2.9]), P('Escalation: warn, check, 30 s, SOS', 1, esc, [.8, 2.85, .86]), P('Crash impact detected', 1, burst, [2.2, 1.1, 0])], flows: [{ pts: [[.8, 1.8, 0], [.8, 2.85, 0], [-1.5, 3.2, 1.4], [-2.9, 1, 2.9]], sp: .22, n: 2, hot: 1 }, { pts: [[2.3, .2, -1.6], [1.4, .2, -.3], [.9, .6, 0]], sp: .2, n: 2 }], rings: [{ c: [2.2, .8, 0], r0: .3, r1: 1.2, per: 1.8, ax: 'x' }, { c: [.8, .01, 0], r0: .5, r1: 3, per: 3.4 }] }
      }
    };
    const loft = (S, n = 14) => { const o = [], R = S.map(s => { const Q = []; for (let i = 0; i < n; i++) { const a = i / n * T; Q.push([s[0], s[1] + s[2] * Math.sin(a), s[3] * Math.cos(a)]) } return Q }); R.forEach(Q => o.push(...poly(Q, 1))); for (let i = 0; i < n; i++)for (let k = 0; k < R.length - 1; k++)o.push(sg(R[k][i], R[k + 1][i])); return o };
    const wrap = (k, f) => { const b = M[k].build; M[k].build = () => { const r = b(); f(r); return r } };
    wrap('armor', r => {
      const wheel = x => { const o = [];[[-.11, .5], [-.06, .58], [0, .62], [.06, .58], [.11, .5]].forEach(([z, rr]) => o.push(...circ(x, .62, z, rr, 56, 'z'))); for (const z of [-.08, .08]) o.push(...circ(x, .62, z, .45, 48, 'z'), ...circ(x, .62, z, .41, 48, 'z')); o.push(...cyl(x, .62, 0, .075, .3, 12, { ax: 'z', rings: 1 }), ...circ(x, .62, .06, .12, 16, 'z'), ...circ(x, .62, -.06, .12, 16, 'z')); for (let i = 0; i < 36; i++) { const a = i / 36 * T, d = i % 2 ? .3 : -.3, z = i % 4 < 2 ? .06 : -.06; o.push([x + Math.cos(a) * .12, .62 + Math.sin(a) * .12, z, x + Math.cos(a + d) * .41, .62 + Math.sin(a + d) * .41, z > 0 ? .08 : -.08]) } for (let i = 0; i < 72; i++) { const a = i / 72 * T, c = Math.cos(a), s = Math.sin(a); o.push([x + c * .58, .62 + s * .58, -.1, x + c * .62, .62 + s * .62, 0], [x + c * .62, .62 + s * .62, 0, x + c * .58, .62 + s * .58, .1]) } o.push(...circ(x, .62, .19, .3, 44, 'z'), ...circ(x, .62, .19, .2, 32, 'z')); for (let i = 0; i < 16; i++) { const a = i / 16 * T; o.push(...circ(x + Math.cos(a) * .25, .62 + Math.sin(a) * .25, .19, .018, 6, 'z')) } o.push(...box(x + .02, .95, .2, .14, .12, .07), ...cyl(x, .62, -.19, .2, .02, 24, { ax: 'z' })); return o };
      const sd = (pts, z, rad = .03) => pipe(pts.map(p => [p[0], p[1], z]), rad, 8, .2), both = (pts, rad) => [...sd(pts, .14, rad), ...sd(pts, -.14, rad)];
      const fork = []; for (const z of [-.13, .13]) fork.push(...pipe([[.8, 1.42, z], [.96, 1.04, z]], .028, 8, .1), ...pipe([[.96, 1.04, z], [1.2, .62, z]], .042, 10, .05), ...pipe([[.9, 1.2, z], [.96, 1.06, z]], .05, 10, .03)); fork.push(...box(.8, 1.38, 0, .12, .06, .34), sg([.78, 1.4, .12], [.92, 1.45, .45]), sg([.78, 1.4, -.12], [.92, 1.45, -.45]), ...cyl(.92, 1.45, .5, .025, .16, 8, { ax: 'z' }), ...cyl(.92, 1.45, -.5, .025, .16, 8, { ax: 'z' }), ...circ(.86, 1.55, .5, .05, 8, 'x'), ...circ(.86, 1.55, -.5, .05, 8, 'x'), ...cyl(1.02, 1.3, 0, .17, .22, 20, { ax: 'x', rings: 2 }), ...circ(1.14, 1.3, 0, .17, 20, 'x'), ...circ(1.14, 1.3, 0, .1, 14, 'x'), ...circ(.75, 1.5, .1, .07, 14, 'x'), ...circ(.75, 1.5, -.1, .07, 14, 'x'));
      const chas = [...both([[.85, 1.27], [.1, 1.12], [-.5, .95]]), ...both([[.85, 1.2], [.55, .6], [.15, .32], [-.3, .3]]), ...both([[-.5, .95], [-1.3, 1.06]]), ...both([[-.3, .3], [-.45, .55], [-.5, .95]]), ...both([[-.45, .4], [-1.2, .62]], .025), ...both([[-.5, .9], [-1.2, .62]], .022), ...fork, ...pipe([[-.6, .95, .2], [-1, .52, .2]], .04, 10, .05), ...pipe([[-.6, .95, -.2], [-1, .52, -.2]], .04, 10, .05), ...circ(-.6, .95, .2, .05, 8, 'x'), ...circ(-.6, .95, -.2, .05, 8, 'x'), ...gear(-.05, .5, .26, .17, 12), ...gear(-1.2, .62, .26, .24, 20), ...pipe([[-.05, .67, .25], [-1.2, .86, .25]], .012, 6, .04), ...pipe([[-.05, .33, .25], [-1.2, .38, .25]], .012, 6, .04), ...circ(-1.2, .62, .1, .7, 24, 'z', .5, 2.4), ...circ(-1.2, .62, -.1, .7, 24, 'z', .5, 2.4), ...box(-.35, .38, .28, .1, .04, .1), sg([-.35, .38, .33], [-.35, .2, .33]), ...box(-1.68, 1, 0, .1, .08, .2), ...rectV(-1.7, .85, 0, .3, .14)];
      const eng = [...box(-.05, .5, 0, .72, .42, .36)]; for (const z of [-.1, .1]) eng.push(...cyl(.12, .92, z, .1, .42, 16, { rings: 3 }), ...box(.12, 1.2, z, .24, .1, .2), ...fins(.12, 1.2, z, .24, .14, .2, 5)); eng.push(...fins(.12, .95, 0, .2, .3, .3, 10), ...circ(-.05, .5, .19, .17, 22, 'z'), ...circ(-.05, .5, .19, .11, 16, 'z'), ...circ(-.3, .4, .19, .1, 14, 'z'), ...cyl(.2, .42, .24, .06, .14, 10, { ax: 'z', rings: 1 }), ...box(.5, .82, 0, .2, .14, .26), ...cyl(.62, .95, 0, .07, .2, 10, { ax: 'x' })); for (const z of [-.3, .3]) eng.push(...pipe([[.18, 1.0, z * .55], [.35, .62, z], [.1, .3, z], [-.9, .3, z], [-1.45, .5, z]], .055, 12, .1), ...cyl(-1.62, .52, z, .085, .38, 14, { ax: 'x', rings: 3 }), ...circ(-1.81, .52, z, .07, 10, 'x'), ...circ(-.4, .3, z, .075, 10, 'x'));
      const body = [...loft([[.72, 1.27, .07, .09], [.6, 1.29, .13, .17], [.35, 1.31, .19, .21], [.1, 1.27, .17, .2], [-.08, 1.23, .12, .15], [-.22, 1.2, .08, .08]]), ...cyl(.5, 1.45, 0, .04, .04, 8), ...loft([[-.2, 1.16, .05, .1], [-.5, 1.17, .07, .17], [-.9, 1.2, .09, .15], [-1.3, 1.27, .1, .09], [-1.6, 1.34, .05, .05]], 12), ...rect(-.1, .82, 0, .5, .3), ...box(-.55, .7, 0, .28, .2, .28), ...box(-.95, .5, .18, .2, .2, .04), ...pipe([[.5, .75, .3], [.5, .45, .3]], .03, 6, .1)];
      const wh = [...wheel(1.2), ...wheel(-1.2)]; r.parts.splice(1, 4, P('Wheels, discs and tyres', 0, wh, [1.2, .62, .2]), P('Frame, fork and swingarm', 0, chas, [-.45, 1.1, 0]), P('Parallel twin and exhaust', 0, eng, [-.05, .6, 0]), P('Tank, humped seat and cockpit', 0, body, [.2, 1.45, 0]));
    });
    wrap('map', r => { const k = [...box(3, .9, 1.6, .9, 1.8, .7)]; for (let i = 0; i < 8; i++) { k.push(...box(3, .18 + i * .2, 1.96, .8, .16, .02), ...circ(2.7, .18 + i * .2, 1.98, .02, 6, 'x'), ...circ(2.78, .18 + i * .2, 1.98, .02, 6, 'x')); for (let j = 0; j < 4; j++)k.push(...rect(3.1 + j * .04, .18 + i * .2, 1.98, .03, .0)) } k.push(...pipe([[3, 1.8, 1.6], [3, 2.1, 1.4], [1.5, 2.1, .6], [.55, .75, .5]], .025, 6, .14)); r.parts.push(P('Host server rack', 0, k, [3, 1.9, 1.6])) });
    wrap('doc', r => { const k = [...box(2.2, .35, 0, 1.2, .04, .5), ...fins(2.2, .5, 0, 1.1, .2, .45, 16), ...pins(1.6, .3, .27, 14, .07, 0, .05), ...circ(1.9, .62, 0, .17, 20), ...circ(2.45, .62, 0, .17, 20)]; for (let i = 0; i < 6; i++) { const a = i / 6 * T; k.push([1.9, .62, 0, 1.9 + Math.cos(a) * .17, .62, Math.sin(a) * .17], [2.45, .62, 0, 2.45 + Math.cos(a) * .17, .62, Math.sin(a) * .17]) } r.parts.push(P('GPU accelerator', 1, k, [2.2, .95, .3])) });
    wrap('solo', r => { const s = [...pipe([[-.3, 2.3, .1], [.9, 3.1, .1]], .02, 6, .1), ...pipe([[-.3, 2.3, .1], [.9, 3.1, .1]], .045, 4, .4), ...box(-.3, 2.3, .1, .05, .35, .14), ...cyl(-.4, 2.2, .1, .03, .25, 8, { rings: 2 }), ...circ(-.3, 2.3, .1, .14, 16, 'x')]; r.parts.push(P('Shadow blade', 1, s, [.9, 3.1, .1])) });
    const bloft = S => { const o = [], R = S.map(([x, cy, h, w]) => { const c = Math.min(h, w) * .35; return [[-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, -h + c]].map(([u, v]) => [x, cy + v, u]) }); R.forEach(Q => o.push(...poly(Q, 1))); for (let i = 0; i < 8; i++)for (let k = 0; k < R.length - 1; k++)o.push(sg(R[k][i], R[k + 1][i])); return o };
    wrap('armor', r => {
      const sq = (p, z, w = .035) => pipe(p.map(q => [q[0], q[1], z]), w, 4, .16), bt = (p, w) => [...sq(p, .15, w), ...sq(p, -.15, w)], frame = [];
      frame.push(...bt([[.85, 1.27], [.1, 1.12], [-.5, .95]]), ...bt([[.85, 1.2], [.55, .6], [.15, .32], [-.3, .3]]), ...bt([[-.5, .95], [-1.3, 1.06]]), ...bt([[-.3, .3], [-.45, .55], [-.5, .95]]), ...bt([[-.45, .4], [-1.2, .62]], .028), ...bt([[-.5, .9], [-1.2, .62]], .025), ...box(.85, 1.25, 0, .12, .24, .34), ...box(.1, 1.14, 0, .05, .05, .3), ...box(-.45, .6, 0, .05, .05, .3), ...box(.3, .45, 0, .05, .05, .3), ...box(-.4, .3, 0, .12, .1, .34));
      for (const z of [-.13, .13]) frame.push(...pipe([[.8, 1.42, z], [.96, 1.04, z]], .03, 4, .1), ...pipe([[.96, 1.04, z], [1.2, .62, z]], .045, 6, .05), ...pipe([[.9, 1.2, z], [.97, 1.05, z]], .055, 6, .03), ...box(1.2, .62, z * 1.35, .1, .1, .04));
      frame.push(...box(.8, 1.4, 0, .12, .07, .36), ...box(.85, 1.28, 0, .1, .06, .3), ...box(1.03, .95, 0, .06, .04, .3), sg([.78, 1.4, .12], [.93, 1.46, .46]), sg([.78, 1.4, -.12], [.93, 1.46, -.46]), ...box(.93, 1.46, .5, .05, .05, .14), ...box(.93, 1.46, -.5, .05, .05, .14), ...box(.9, 1.58, .52, .07, .05, .015), ...box(.9, 1.58, -.52, .07, .05, .015), sg([.9, 1.5, .5], [.9, 1.56, .52]), sg([.9, 1.5, -.5], [.9, 1.56, -.52]), ...box(1.05, 1.3, 0, .17, .27, .3), ...box(1.05, 1.3, 0, .13, .21, .24), sg([1.135, 1.17, -.14], [1.135, 1.43, -.14]), sg([1.135, 1.43, -.14], [1.135, 1.43, .14]), sg([1.135, 1.43, .14], [1.135, 1.17, .14]), sg([1.135, 1.17, .14], [1.135, 1.17, -.14]), ...box(.76, 1.52, 0, .1, .12, .2), ...rectV(.81, 1.52, 0, .14, .1));
      frame.push(...pipe([[-.6, .95, .2], [-1, .52, .2]], .04, 4, .05), ...pipe([[-.6, .95, -.2], [-1, .52, -.2]], .04, 4, .05), ...box(-.6, .97, .2, .06, .06, .06), ...box(-.6, .97, -.2, .06, .06, .06), ...gear(-.05, .5, .26, .17, 12), ...gear(-1.2, .62, .26, .24, 20), ...pipe([[-.05, .67, .25], [-1.2, .86, .25]], .012, 4, .035), ...pipe([[-.05, .33, .25], [-1.2, .38, .25]], .012, 4, .035), ...box(-1.45, 1.0, 0, .7, .03, .34), ...box(-1.82, 1.08, 0, .12, .09, .22), ...box(-1.9, .9, 0, .02, .14, .3), ...rectV(-1.92, .9, 0, .3, .14), ...box(-.35, .38, .28, .1, .04, .1), sg([-.35, .38, .33], [-.35, .2, .33]));
      const eng = [...box(-.05, .5, 0, .72, .42, .36), ...box(-.05, .5, 0, .6, .3, .3), ...box(-.05, .5, .19, .46, .34, .03), ...box(-.3, .42, .21, .24, .24, .03), ...box(.2, .35, .21, .14, .14, .03)]; for (let i = 0; i < 6; i++) { const a = i / 6 * T; eng.push(...circ(-.05 + Math.cos(a) * .18, .5 + Math.sin(a) * .14, .22, .016, 6, 'z')) }
      for (const z of [-.1, .1]) eng.push(...box(.12, .9, z, .22, .42, .16), ...fins(.12, .9, z, .22, .4, .18, 11), ...box(.12, 1.2, z, .26, .16, .2), ...fins(.12, 1.2, z, .24, .14, .2, 6), ...rect(.12, 1.29, z, .2, .14));
      eng.push(...box(.55, .85, 0, .26, .2, .3), ...fins(.55, .85, 0, .22, .16, .26, 6), ...box(.4, .65, 0, .08, .14, .18)); for (const z of [-.3, .3]) eng.push(...pipe([[.18, 1.0, z * .55], [.35, .62, z], [.1, .3, z], [-.9, .3, z], [-1.45, .5, z]], .05, 6, .09), ...box(-1.62, .52, z, .55, .16, .17), ...fins(-1.62, .52, z, .5, .17, .18, 5), ...box(-1.9, .52, z, .04, .12, .13), ...box(-.4, .3, z, .06, .1, .1));
      const body = [...bloft([[.74, 1.26, .07, .09], [.62, 1.3, .16, .2], [.3, 1.33, .2, .23], [.05, 1.28, .18, .21], [-.12, 1.23, .1, .14]]), ...box(.5, 1.52, 0, .11, .03, .11), ...box(.3, 1.2, .24, .3, .14, .03), ...box(.3, 1.2, -.24, .3, .14, .03), ...bloft([[-.15, 1.16, .05, .17], [-.55, 1.2, .06, .18], [-.95, 1.25, .08, .15], [-1.3, 1.34, .1, .1], [-1.62, 1.38, .05, .07]]), ...rect(-.1, .82, 0, .5, .3), ...box(-.55, .72, 0, .3, .2, .3), ...box(-.95, .5, .18, .2, .2, .04), ...box(-.05, .31, .31, .18, .04, .1)];
      r.parts.splice(2, 3, P('Boxy frame, fork and cockpit', 0, frame, [-.45, 1.1, 0]), P('Air-cooled twin and exhausts', 0, eng, [-.05, .6, 0]), P('Angular tank and hump seat', 0, body, [.2, 1.5, 0]));
    });
    wrap('aris', r => { const b = [...box(-2.2, .3, -.3, .5, .5, .8), ...fins(-2.2, .3, -.3, .5, .4, .7, 8), ...box(-2.2, .58, -.3, .3, .06, .2)], cc = [...box(-2.2, .2, .7, .5, .3, .4), ...circ(-2.05, .3, .91, .03, 8, 'z'), ...circ(-2.2, .3, .91, .03, 8, 'z'), ...circ(-2.35, .3, .91, .03, 8, 'z'), ...pins(-2.4, .35, .7, 6, .08, 0, .08)]; r.parts.push(P('Li-ion battery pack', 0, b, [-2.2, .7, -.3]), P('Solar charge controller', 0, cc, [-2.2, .45, .7])) });
    wrap('map', r => { const m = [...box(-3.2, .9, -.8, .1, .9, 1.5), ...poly([[-3.14, .6, -1.4], [-3.14, .9, -1.1], [-3.14, .75, -.9], [-3.14, 1.2, -.5], [-3.14, 1.05, -.3], [-3.14, 1.3, 0]]), ...poly([[-3.14, .5, -1.5], [-3.14, .5, .0], [-3.14, 1.3, .0], [-3.14, 1.3, -1.5]], 1), ...cyl(-3.2, .25, -.8, .06, .5, 8), ...box(-3.2, .02, -.8, .5, .04, .5)]; r.parts.push(P('Root-cause dashboard', 1, m, [-3.2, 1.5, -.8])) });
    wrap('doc', r => { const k = []; for (let i = 0; i < 5; i++)k.push(...box(.2, 1.3 + i * .12, .1, .8 - i * .06, .08, .5), ...text(.2, 1.35 + i * .12, .1, .5 - i * .04, 1, .1, i)); k.push(...pipe([[.2, .55, .1], [.2, 1.2, .1]], .02, 4, .1)); r.parts.push(P('Top-k retrieved passages', 1, k, [.2, 1.95, .1])) });
    wrap('solo', r => { const n = [[-2.8, 1.2, 1.6], [-2.3, 1.6, 1.6], [-2.3, .8, 1.6], [-1.8, 2, 1.6], [-1.8, 1.2, 1.6], [-1.8, .4, 1.6]], k = []; n.forEach(p => k.push(...circ(p[0], p[1], p[2], .1, 12, 'z'), ...circ(p[0], p[1], p[2], .16, 16, 'z')));[[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5]].forEach(([a, b]) => k.push(sg(n[a], n[b]))); const q = [...box(2.8, .9, -1.7, 1.1, 1.3, .05)]; for (let i = 0; i < 3; i++)q.push(...rectV(2.8, 1.3 - i * .4, -1.66, .9, .3), ...textV(2.8, 1.3 - i * .4, -1.65, .7, 2, .08, i + 4)); r.parts.push(P('Skill tree', 0, k, [-2.3, 2.2, 1.6]), P('Quest board', 0, q, [2.8, 1.7, -1.7])) });
    const tl = (A, B, r1, r2, n = 8, rg = 3) => { const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d) || 1; d[0] /= L; d[1] /= L; d[2] /= L; const h = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let u = [d[1] * h[2] - d[2] * h[1], d[2] * h[0] - d[0] * h[2], d[0] * h[1] - d[1] * h[0]]; const ul = Math.hypot(...u) || 1; u = u.map(v => v / ul); const v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], at = (t, a, r) => [0, 1, 2].map(i => A[i] + d[i] * L * t + (u[i] * Math.cos(a) + v[i] * Math.sin(a)) * r), o = []; for (let k = 0; k <= rg; k++) { const t = k / rg, Q = []; for (let j = 0; j <= n; j++)Q.push(at(t, j / n * T, r1 + (r2 - r1) * t)); o.push(...poly(Q)) } for (let j = 0; j < n; j += 2)o.push(sg(at(0, j / n * T, r1), at(1, j / n * T, r2))); return o };
    const fig = (ox, oy, oz, s, hero) => {
      const f = p => [p[0] * s + ox, p[1] * s + oy, p[2] * s + oz], o = [], B = (a, b, r1, r2, rg) => o.push(...tl(f(a), f(b), r1 * s, r2 * s, 8, rg || 3));
      B([0, .98, .11], [.08, .52, .13], .085, .06); B([.08, .52, .13], [0, .08, .14], .06, .04); B([0, .98, -.11], [-.1, .52, -.13], .085, .06); B([-.1, .52, -.13], [-.18, .08, -.16], .06, .04);
      o.push(...box(...f([.1, .03, .14]), .28 * s, .06 * s, .1 * s), ...box(...f([-.1, .03, -.16]), .28 * s, .06 * s, .1 * s), ...box(...f([0, .98, 0]), .2 * s, .12 * s, .3 * s));
      const S = [[.95, .11, .17], [1.1, .12, .16], [1.3, .13, .2], [1.5, .14, .27], [1.62, .1, .16]], R = S.map(([y, rx, rz]) => Array.from({ length: 12 }, (_, i) => f([Math.cos(i / 12 * T) * rx, y, Math.sin(i / 12 * T) * rz]))); R.forEach(Q => o.push(...poly(Q, 1))); for (let i = 0; i < 12; i++)for (let k = 0; k < 4; k++)o.push(sg(R[k][i], R[k + 1][i]));
      B([0, 1.55, .26], [.2, 1.28, .34], .055, .045); B([.2, 1.28, .34], [.4, 1.3, .25], .045, .035); B([0, 1.55, -.26], [-.08, 1.3, -.38], .055, .045); B([-.08, 1.3, -.38], [.15, 1.45, -.35], .045, .035); B([0, 1.6, 0], [0, 1.68, 0], .05, .045, 1);
      o.push(...sphere(...f([.4, 1.3, .25]), .04 * s, 3, 4), ...sphere(...f([.15, 1.45, -.35]), .04 * s, 3, 4), ...sphere(...f([0, 1.8, 0]), .12 * s, 5, 8));
      if (hero) { for (const z of [-.3, .3]) o.push(...box(...f([0, 1.62, z]), .2 * s, .08 * s, .17 * s), ...box(...f([0, 1.5, z * 1.05]), .15 * s, .05 * s, .12 * s)); o.push(...circ(...f([0, .98, 0]), .15 * s, 16), ...box(...f([.14, .98, 0]), .04 * s, .08 * s, .1 * s), ...box(...f([.12, 1.3, 0]), .04 * s, .3 * s, .2 * s)); const cp = []; for (let i = 0; i <= 8; i++) { const z = -.26 + i * .065; o.push(sg(f([-.1, 1.58, z]), f([-.42 - .06 * Math.sin(i), .35, z * 1.5]))); cp.push(f([-.42 - .06 * Math.sin(i), .35, z * 1.5])) } o.push(...poly(cp)); for (let i = 0; i < 4; i++)o.push(sg(f([.08, 1.9, 0]), f([.1 + i * .03, 2.05 + (i % 2) * .06, (i - 1.5) * .08]))) }
      else for (let i = 0; i < 5; i++)o.push(sg(f([0, 1.9, 0]), f([(i % 2) * .04, 2.1 + (i % 3) * .05, (i - 2) * .09]))); return o
    };
    wrap('solo', r => {
      const F = p => [p[0] * 1.1 - .6, p[1] * 1.1 + .1, p[2] * 1.1];
      const hero = [...fig(-.6, .1, 0, 1.1, 1), ...cyl(-.6, .05, 0, .9, .1, 32, { rings: 1 }), ...circ(-.6, .11, 0, .75, 40), ...circ(-.6, .11, 0, .55, 32)]; for (let i = 0; i < 24; i++) { const a = i / 24 * T; hero.push([-.6 + Math.cos(a) * .55, .11, Math.sin(a) * .55, -.6 + Math.cos(a) * .75, .11, Math.sin(a) * .75]) }
      const bl = (a, b, c, d) => [...poly([a, b, c, d].map(F), 1), sg(F(a), F(c)), ...box(...F([a[0] - .02, a[1], a[2]]), .04, .04, .12)];
      const dag = [...bl([.42, 1.3, .25], [.5, 1.35, .25], [1.0, 1.3, .25], [.5, 1.25, .25]), ...bl([.15, 1.47, -.35], [.25, 1.5, -.35], [.62, 1.2, -.35], [.25, 1.42, -.35])];
      const army = [];[[-1.7, -1.4], [.4, -1.7], [-2.1, 1.1]].forEach(([x, z]) => army.push(...fig(x, 0, z, .95), ...circ(x, .01, z, .4, 18), ...circ(x, .01, z, .62, 26)));
      const floor = slab(0, 0, 0, 7.2, 5, 18, 12); for (let i = 0; i < 14; i++) { const a = i / 14 * T + rnd(i) * .4; let p = [-.6, 0, 0]; for (let k = 0; k < 5; k++) { const q = [p[0] + Math.cos(a + rnd(i + k) * .6 - .3) * .5, 0, p[2] + Math.sin(a + rnd(i + k * 3) * .6 - .3) * .5]; floor.push(sg(p, q)); p = q } }
      const pil = [];[[-3.1, -2.1], [-3.1, 2.1], [3.2, -2.1], [3.2, 2.1]].forEach(([x, z]) => pil.push(...cyl(x, 1.1, z, .14, 2.2, 12, { rings: 5 }), ...box(x, .06, z, .5, .12, .5), ...box(x, 2.25, z, .4, .1, .4), ...cyl(x, 2.38, z, .2, .12, 12), ...poly([[x, 2.44, z], [x + .06, 2.6, z], [x - .04, 2.72, z + .03], [x + .03, 2.9, z]]), ...poly([[x + .08, 2.44, z], [x + .12, 2.55, z + .05], [x + .07, 2.68, z]])));
      const gate = [...box(2.6, .9, -.95, .22, 1.8, .22), ...box(2.6, .9, .95, .22, 1.8, .22), ...cyl(2.6, .9, -.95, .08, 1.8, 8, { ax: 'y', rings: 5 }), ...cyl(2.6, .9, .95, .08, 1.8, 8, { ax: 'y', rings: 5 }), ...circ(2.6, 1.3, 0, .95, 32, 'x', 0, Math.PI), ...circ(2.6, 1.3, 0, .82, 32, 'x', 0, Math.PI)]; for (let i = 0; i < 7; i++)gate.push(...circ(2.6, 1.3, 0, .1 + i * .12, 22, 'x')); const sp = []; for (let i = 0; i < 90; i++) { const a = i * .28, q = .04 + i * .0095; sp.push([2.6, 1.3 + Math.sin(a) * q, Math.cos(a) * q]) } gate.push(...poly(sp)); for (let i = 0; i < 24; i++) { const a = i / 24 * T; gate.push([2.6, 1.3 + Math.sin(a) * .9, Math.cos(a) * .9, 2.6, 1.3 + Math.sin(a) * 1.02, Math.cos(a) * 1.02]) }
      const st = []; for (let i = 0; i < 6; i++) { const h = .08 * (i + 1); st.push(...box(1.0 + i * .26, h / 2, 0, .26, h, .9), ...circ(1.0 + i * .26, h + .01, 0, .04, 8)); for (let k = 0; k <= i; k++)st.push(...circ(1.0 + i * .26, h + .01, -.3 + k * .1, .018, 6)) }
      const sys = [...rectV(-1, 2.5, -2, 2, 1.3), ...rectV(-1, 3.0, -2, 1.9, .2), ...textV(-.7, 3.0, -1.99, .9, 1, .1, 2), ...dial(-1.55, 2.55, -1.98, .3, 12), sg([-1.55, 2.55, -1.98], [-1.55 + Math.cos(5.2) * .24, 2.55 + Math.sin(5.2) * .24, -1.98])];[.5, .4, .65, .3].forEach((w, i) => sys.push(...rectV(-.7 + .55 * .5, 2.65 - i * .17, -1.99, 1.1, .08), ...box(-.7 + w * .55, 2.65 - i * .17, -1.98, w * 1.1, .06, .02))); for (let i = 0; i < 10; i++)sys.push(...box(-1.75 + i * .17, 1.98, -1.98, .14, .1, .02));
      r.parts = [P('Dungeon floor and cracks', 0, floor, [-3.5, 0, 0]), P('Shadow Monarch', 1, hero, [-.6, 2.4, 0]), P('Twin shadow daggers', 1, dag, [.4, 1.7, .3]), P('Shadow army', 0, army, [-1.7, 2, -1.4]), P('Stone pillars and braziers', 0, pil, [3.2, 2.9, 2.1]), P('S-rank gate and vortex', 1, gate, [2.6, 2.4, 0]), P('Rank stairs, E to S', 0, st, [1.8, .5, 0]), P('System window', 0, sys, [-1, 3.15, -2])];
      r.flows = [{ pts: [[-1.7, 1.9, -1.4], [-1.2, 2.3, -.7], [-.6, 1.8, 0]], sp: .2, n: 2 }, { pts: [[.4, 1.9, -1.7], [0, 2.4, -.9], [-.6, 1.8, 0]], sp: .22, n: 2 }, { pts: [[-.2, 1.5, .3], [.8, 1.7, .3], [1.8, 1.6, .1], [2.6, 1.3, 0]], sp: .2, n: 3, hot: 1 }]; r.rings = [{ c: [2.6, 1.3, 0], r0: .2, r1: 1.1, per: 2.2, ax: 'x' }, { c: [-.6, .12, 0], r0: .5, r1: 2, per: 3 }]
    });
    wrap('armor', r => {
      const bk = r.parts.slice(1, 5).flatMap(p => p.s), rd = [...tl([-.5, 1.22, 0], [.35, 1.5, 0], .1, .08, 8, 3), ...sphere(.45, 1.68, 0, .12, 4, 7), ...tl([.3, 1.45, .2], [.85, 1.42, .5], .04, .035, 6, 2), ...tl([.3, 1.45, -.2], [.85, 1.42, -.5], .04, .035, 6, 2), ...tl([-.5, 1.2, .12], [.05, .75, .28], .07, .05, 6, 2), ...tl([-.5, 1.2, -.12], [.05, .75, -.28], .07, .05, 6, 2)], all = bk.concat(rd);
      const xf = (S, a, s, tx, tz) => { const c = Math.cos(a), n = Math.sin(a), q = (x, y, z) => [(x * c + z * n) * s + tx, y * s, (-x * n + z * c) * s + tz]; return S.map(l => [...q(l[0], l[1], l[2]), ...q(l[3], l[4], l[5])]) };
      const ring = (x, z) => [...circ(x, .01, z, .5, 22), ...circ(x, .01, z, .85, 30)];
      r.parts[6].s = [...xf(all, .5, .55, -2.1, -1.8), ...xf(all, -.6, .55, 2.3, -1.6), ...xf(all, 1.9, .55, .5, 2.3), ...ring(-2.1, -1.8), ...ring(2.3, -1.6), ...ring(.5, 2.3), sg([-2.1, .1, -1.8], [-1.2, .1, -.2]), sg([2.3, .1, -1.6], [1.4, .1, -.3]), sg([.5, .1, 2.3], [.3, .1, .7])];
      r.parts[7].s = [...xf(all, .9, .55, -2.9, 2.9), ...ring(-2.9, 2.9), ...circ(-2.9, 1.5, 2.9, .22, 16), ...circ(-2.9, 1.5, 2.9, .38, 20)];
      const mp2 = [...rectV(-2.8, 2.4, -2.2, 1.8, 1.3), ...rectV(-2.8, 2.4, -2.19, 1.7, 1.2), ...poly([[-3.5, 1.9, -2.19], [-3.1, 2.3, -2.19], [-2.8, 2.0, -2.19], [-2.4, 2.6, -2.19], [-2.1, 2.4, -2.19]]), ...circ(-3.1, 2.3, -2.18, .05, 8, 'z'), ...circ(-2.8, 2.0, -2.18, .05, 8, 'z'), ...circ(-2.4, 2.6, -2.18, .07, 8, 'z'), ...circ(-2.4, 2.6, -2.18, .13, 12, 'z'), ...circ(-2.1, 2.4, -2.18, .05, 8, 'z')];
      const ax = [sg([.8, 1.62, 0], [1.3, 1.62, 0]), sg([.8, 1.62, 0], [.8, 2.1, 0]), sg([.8, 1.62, 0], [.8, 1.62, .5]), ...circ(1.3, 1.62, 0, .04, 6, 'z'), ...circ(.8, 2.1, 0, .04, 6, 'z'), ...circ(.8, 1.62, .5, .04, 6, 'x')];
      r.parts.push(P('Live group map', 0, mp2, [-2.8, 3.1, -2.2]), P('Lean, speed and impact axes', 0, ax, [1.3, 1.62, 0]))
    });
    M.solo.title = 'Solo Leveling Self-Growth App'; M.solo.desc = 'A real-world self-improvement app: five daily quests, XP and levels, streaks and a life-area radar, built as Flask, TypeScript and Flutter apps.';
    wrap('solo', r => {
      const ph = [...box(0, 1.2, 0, 1.1, 2.1, .1), ...box(0, 1.2, 0, 1.04, 2.04, .1), ...rectV(0, 1.2, .06, .96, 1.96), ...cyl(0, 2.2, .06, .03, .02, 8, { ax: 'z' }), ...box(0, 2.2, .06, .2, .03, .02)];
      const lvl = [...circ(0, 1.95, .07, .2, 32, 'z'), ...circ(0, 1.95, .07, .15, 32, 'z'), ...circ(0, 1.95, .07, .2, 32, 'z', -1.2, 3.2), ...circ(0, 1.95, .07, .17, 32, 'z', -1.2, 3.2)]; for (let i = 0; i < 24; i++) { const a = i / 24 * T; lvl.push([Math.cos(a) * .2, 1.95 + Math.sin(a) * .2, .07, Math.cos(a) * .24, 1.95 + Math.sin(a) * .24, .07]) } lvl.push(...textV(0, 1.95, .07, .12, 1, .1, 7));
      const tk = []; for (let i = 0; i < 5; i++) { const y = 1.55 - i * .22; tk.push(...rectV(0, y, .07, .84, .17), ...rectV(-.34, y, .075, .1, .1), ...textV(.08, y, .075, .5, 1, .1, i * 3 + 1)); if (i < 3) tk.push(...poly([[-.38, y, .08], [-.35, y - .04, .08], [-.3, y + .05, .08]]), ...box(.08, y, .07, .5, .012, .01)) } for (let i = 0; i < 4; i++)tk.push(...circ(-.33 + i * .22, .35, .07, .05, 10, 'z'));
      const bars = [...slab(-2.5, 0, .2, 1.8, 1.2, 6, 4)];[.6, .8, .5, 1, .9, 1.3, 1.1].forEach((h, i) => bars.push(...box(-3.2 + i * .23, h / 2, .2, .16, h, .16), ...fins(-3.2 + i * .23, h / 2, .2, .16, h, .16, 2))); bars.push(...poly([[-3.2, .7, .5], [-2.97, .9, .5], [-2.74, .6, .5], [-2.5, 1.1, .5], [-2.28, 1, .5], [-2.05, 1.4, .5], [-1.82, 1.2, .5]]));
      const cal = [...rectV(2.5, 1.9, -.8, 1.7, 1.5)]; for (let i = 0; i < 7; i++)for (let j = 0; j < 5; j++) { const x = 1.95 + i * .22, y = 2.4 - j * .22; cal.push(...rectV(x, y, -.79, .16, .16)); if (i + j * 7 < 19) cal.push(sg([x - .06, y - .06, -.78], [x + .06, y + .06, -.78]), sg([x - .06, y + .06, -.78], [x + .06, y - .06, -.78])) }
      const rad = [];[.3, .6, .9].forEach(q => rad.push(...circ(-2.4, 2.8, -1.2, q, 6, 'z'))); for (let i = 0; i < 6; i++) { const a = i / 6 * T; rad.push(sg([-2.4, 2.8, -1.2], [-2.4 + Math.cos(a) * .9, 2.8 + Math.sin(a) * .9, -1.2])) } rad.push(...poly([.8, .5, .9, .6, .7, .4].map((q, i) => [-2.4 + Math.cos(i / 6 * T) * q, 2.8 + Math.sin(i / 6 * T) * q, -1.19]), 1));
      const lad = []; for (let i = 0; i < 6; i++) { const h = .22 * (i + 1); lad.push(...box(2 + i * .3, h / 2, 1.5, .34, h, .9)) } lad.push(...pipe([[3.5, 1.32, 1.5], [3.5, 1.9, 1.5]], .02, 6, .1), ...poly([[3.5, 1.9, 1.5], [3.75, 1.8, 1.5], [3.5, 1.7, 1.5]], 1));
      const tools = [...cyl(1.2, .2, 1.9, .035, .9, 8, { ax: 'x' }), ...cyl(.8, .2, 1.9, .17, .07, 16, { ax: 'x' }), ...cyl(.88, .2, 1.9, .12, .07, 14, { ax: 'x' }), ...cyl(1.6, .2, 1.9, .17, .07, 16, { ax: 'x' }), ...cyl(1.52, .2, 1.9, .12, .07, 14, { ax: 'x' }), ...box(-1.2, .1, 1.9, .6, .2, .4), ...box(-1.18, .3, 1.9, .55, .16, .36), ...box(-1.2, .46, 1.9, .5, .14, .32), ...text(-1.2, .54, 1.9, .4, 3, .07, 4), ...circ(-.3, .35, 1.9, .25, 24, 'z'), ...circ(-.3, .35, 1.9, .2, 24, 'z'), sg([-.3, .35, 1.9], [-.3, .5, 1.9]), sg([-.3, .35, 1.9], [-.2, .35, 1.9]), ...circ(-.45, .6, 1.9, .07, 8, 'z'), ...circ(-.15, .6, 1.9, .07, 8, 'z'), sg([-.4, .1, 1.9], [-.45, 0, 1.9]), sg([-.2, .1, 1.9], [-.15, 0, 1.9])]; for (let i = 0; i < 12; i++) { const a = i / 12 * T; tools.push([-.3 + Math.cos(a) * .2, .35 + Math.sin(a) * .2, 1.9, -.3 + Math.cos(a) * .23, .35 + Math.sin(a) * .23, 1.9]) }
      const dev = [...box(0, .04, -2, 1.4, .06, .9), ...rect(0, .08, -2, 1.2, .7), ...box(0, .62, -2.45, 1.4, .9, .04), ...rectV(0, .62, -2.42, 1.3, .8), ...textV(-.3, .7, -2.41, .5, 5, .1, 6), ...rectV(.38, .7, -2.41, .4, .4), ...box(1.5, .55, -2, .7, 1, .05), ...rectV(1.5, .55, -1.97, .62, .9), ...textV(1.5, .55, -1.96, .5, 4, .12, 3), ...box(-1.5, .4, -2, .4, .75, .04), ...rectV(-1.5, .4, -1.97, .34, .68), ...textV(-1.5, .4, -1.96, .26, 4, .1, 8)];
      const fl = slab(0, 0, 0, 7.6, 5.2, 19, 13);
      r.parts = [P('Clean workspace grid', 0, fl, [-3.8, 0, 0]), P('Phone app shell', 0, ph, [0, 2.4, 0]), P('Level ring and XP', 1, lvl, [0, 2.2, .1]), P('Today: five quests', 1, tk, [0, 1.6, .1]), P('Weekly XP chart', 0, bars, [-2.5, 1.4, .2]), P('Streak calendar', 0, cal, [2.5, 2.7, -.8]), P('Life-area radar', 0, rad, [-2.4, 3.7, -1.2]), P('Level ladder, 1 to 6', 0, lad, [3.5, 2, 1.5]), P('Habit tools: train, read, sleep', 0, tools, [1.2, .5, 1.9]), P('Three builds: Flask, TypeScript, Flutter', 0, dev, [0, 1.3, -2.4])];
      r.flows = [{ pts: [[-.34, 1.55, .1], [-.1, 1.8, .1], [0, 1.95, .1]], sp: .35, n: 2, hot: 1 }, { pts: [[0, 1.9, .1], [-1, 2.2, .3], [-2.5, 1.3, .3]], sp: .2, n: 2 }, { pts: [[0, 1.9, .1], [1, 2.2, -.3], [2.5, 2.2, -.8]], sp: .2, n: 2 }, { pts: [[0, .7, -2.2], [0, 1, -1], [0, 1.2, 0]], sp: .18, n: 2, hot: 1 }]; r.rings = [{ c: [0, 1.95, .1], r0: .25, r1: .9, per: 2.4, ax: 'z' }, { c: [0, .02, 0], r0: .8, r1: 3, per: 3.6 }]
    });
    wrap('map', r => {
      const sw = [...box(1, .1, 2.4, 1.5, .12, .5), ...rect(1, .17, 2.4, 1.4, .4)]; for (let i = 0; i < 12; i++) { const x = .45 + i * .11; sw.push(...box(x, .12, 2.64, .07, .06, .04), ...box(x, .12, 2.16, .07, .06, .04), ...circ(x, .17, 2.5, .012, 5), ...circ(x, .17, 2.3, .012, 5)) } for (let i = 0; i < 5; i++)sw.push(...pipe([[.45 + i * .11, .14, 2.68], [.3 + i * .1, .3, 3.1], [-.5 + i * .1, .22, 3.1], [-.8 + i * .06, .1, 2.8]], .012, 5, .1));
      const term = [...box(-.8, .55, 2.6, 1, .65, .05), ...rectV(-.8, .55, 2.63, .92, .57), ...textV(-1.05, .68, 2.635, .6, 5, .07, 3), ...box(-1.0, .42, 2.635, .04, .05, .005), ...cyl(-.8, .17, 2.6, .05, .28, 8), ...box(-.8, .02, 2.6, .4, .04, .3)]; for (let i = 0; i < 8; i++)for (let j = 0; j < 3; j++)term.push(...rect(-1.1 + i * .09, .05, 2.95 + j * .07, .07, .05));
      const tw = [...rectV(1.8, 2.4, 2.2, 1.9, 1.3), ...rectV(1.8, 3.0, 2.21, 1.8, .16), ...textV(1.2, 3.0, 2.215, .5, 1, .1, 4)]; for (let i = 0; i < 6; i++) { const s = rnd(i + 3) * .7, l = .3 + rnd(i + 9) * .7; tw.push(...box(1.8 - .85 + s + l / 2, 2.75 - i * .17, 2.21, l, .08, .02), sg([1.0, 2.75 - i * .17, 2.21], [1.8 - .85 + s, 2.75 - i * .17, 2.21])) }
      const db = [];[[-3.1, -2.2], [-2.5, -2.4], [-3.0, -1.6]].forEach(([x, z]) => { for (let i = 0; i < 4; i++)db.push(...cyl(x, .12 + i * .2, z, .3, .14, 20), ...circ(x, .2 + i * .2, z, .24, 16)); db.push(...circ(x, .9, z, .3, 20)) });
      const bc = [...cyl(.55, .95, .5, .12, .5, 12, { rings: 2 }), ...sphere(.55, 1.3, .5, .18, 4, 8), ...box(.55, .68, .5, .34, .06, .34)]; for (let i = 0; i < 10; i++) { const a = i / 10 * T; bc.push([.55 + Math.cos(a) * .22, 1.3, .5 + Math.sin(a) * .22, .55 + Math.cos(a) * .42, 1.3, .5 + Math.sin(a) * .42]) }
      const lg = [], lp2 = []; for (let i = 0; i < 22; i++) { const t = i / 21, x = -2.5 - .7 * t + Math.sin(t * 3) * .3, y = 1.1 + Math.sin(t * 6) * .12, z = 1.6 - 2.4 * t; lg.push(...rectV(x, y, z, .12, .07)); lp2.push([x, y, z]) }
      r.parts.push(P('Core switch and patch cables', 0, sw, [1, .5, 2.4]), P('SSH terminal', 0, term, [-.8, 1.0, 2.6]), P('Trace waterfall', 1, tw, [1.8, 3.1, 2.2]), P('Database tier', 0, db, [-3, 1.3, -2.2]), P('Root-cause alert beacon', 1, bc, [.55, 1.6, .5]), P('Log stream ribbon', 0, lg, [-3.1, 1.4, -.3])); r.flows.push({ pts: lp2, sp: .25, n: 3, hot: 1 }); r.rings.push({ c: [.55, 1.3, .5], r0: .2, r1: 1.1, per: 1.6, ax: 'y' })
    });
    wrap('aris', r => {
      const PX = [-1.1, -.4, .4, 1.1], gl = []; PX.forEach(x => gl.push(...cyl(x, .2, .95, .07, .14, 6, { ax: 'z', rings: 1 }), ...cyl(x, .2, 1.05, .05, .1, 8, { ax: 'z' }), ...pipe([[x, .2, 1.08], [x, .1, 1.3], [x, -.2, 1.7]], .025, 6, .1)));
      const tb = [...box(.3, .18, -.7, 1.6, .1, .2)]; for (let i = 0; i < 10; i++) { const x = -.4 + i * .16; tb.push(...circ(x, .24, -.7, .04, 8), ...pins(x, .12, -.78, 1, 0, 0, .05)); tb.push(...poly([[x, .24, -.7], [x, .5, -.7 + (i % 3) * .1], [-.2 + i * .1, .5, -.3]])) }
      const pa = []; for (let i = 0; i < 14; i++)pa.push(...cyl(-1.3 + i * .2, .18, -.5 + (i % 2) * .12, .035, .1, 8), ...box(-1.3 + i * .2, .15, .3, .1, .03, .05)); pa.push(...torus(.9, .16, .55, .1, .03, 12, 5), ...box(-1.2, .16, .65, .18, .1, .12));
      const pole = [...cyl(-1.95, .5, -.8, .05, 2.2, 10, { rings: 6 }), ...box(-1.95, .9, -.8, .15, .06, .15), ...box(-1.95, .3, -.8, .15, .06, .15), sg([-1.95, .9, -.8], [-1.7, .9, -.5]), sg([-1.95, .3, -.8], [-1.7, .3, -.5]), ...box(-1.95, -.55, -.8, .5, .1, .5)];
      const rg = [...cone(2.8, .6, 1.4, .12, .4, .4, 18, 3), ...cyl(2.8, .2, 1.4, .14, .4, 14, { rings: 2 }), ...box(2.8, 0, 1.4, .4, .06, .4), ...circ(2.8, .8, 1.4, .4, 18)];
      const led = []; for (let i = 0; i < 5; i++)led.push(...circ(-1.5 + i * .09, .2, .72, .02, 6)); led.push(...box(-1.2, .16, .85, .14, .05, .1));
      r.parts.push(P('Cable glands and probe leads', 0, gl, [0, .2, 1.08]), P('Terminal strip and harness', 0, tb, [.3, .55, -.7]), P('Capacitors, inductor, passives', 0, pa.concat(led), [-.3, .25, .3]), P('Mounting pole and brackets', 0, pole, [-1.95, 1.6, -.8]), P('Tipping-bucket rain gauge', 0, rg, [2.8, .9, 1.4]))
    });
    wrap('doc', r => {
      const hm = []; for (let i = 0; i < 8; i++)for (let j = 0; j < 8; j++) { const h = .04 + rnd(i * 8 + j + 7) * .3; hm.push(...box(-1.2 + i * .14, h / 2, 1.5 + j * .14, .1, h, .1)) }
      const ssd = [...box(3.4, .1, -1.5, .9, .06, .3), ...pins(2.95, .05, -1.4, 12, .07, 0, .06)]; for (let i = 0; i < 4; i++)ssd.push(...box(3.1 + i * .2, .15, -1.5, .14, .04, .18));
      const chat = [...rectV(.7, 2.4, -1.5, .7, .18), ...poly([[.9, 2.31, -1.5], [1, 2.2, -1.5], [.8, 2.31, -1.5]]), ...textV(.7, 2.4, -1.49, .5, 1, .08, 5), ...rectV(-.3, 1.95, -1.5, 1.0, .3), ...poly([[-.6, 1.8, -1.5], [-.7, 1.7, -1.5], [-.5, 1.8, -1.5]]), ...textV(-.3, 1.95, -1.49, .8, 2, .09, 6)];
      const lk = [...box(2.2, 2.4, 0, .4, .3, .15), ...circ(2.2, 2.55, 0, .12, 14, 'z', 0, Math.PI), sg([2.08, 2.55, 0], [2.08, 2.6, 0]), sg([2.32, 2.55, 0], [2.32, 2.6, 0]), ...circ(2.2, 2.4, .08, .03, 8, 'z')];
      r.parts.push(P('Embedding heat-map', 0, hm, [-.5, .5, 2]), P('On-device SSD, index storage', 0, ssd, [3.4, .4, -1.5]), P('Chat exchange', 1, chat, [.2, 2.6, -1.5]), P('Offline lock', 0, lk, [2.2, 2.7, 0]))
    });
    const cone = (cx, cy, cz, r1, r2, h, n = 16, rings = 3) => { const o = []; for (let k = 0; k <= rings; k++) { const t = k / rings; o.push(...circ(cx, cy - h / 2 + h * t, cz, r1 + (r2 - r1) * t, n)) } for (let i = 0; i < n; i += 2) { const a = i / n * T; o.push(sg([cx + Math.cos(a) * r1, cy - h / 2, cz + Math.sin(a) * r1], [cx + Math.cos(a) * r2, cy + h / 2, cz + Math.sin(a) * r2])) } return o };
    const rectX = (cx, cy, cz, w, h) => poly([[cx, cy - h / 2, cz - w / 2], [cx, cy - h / 2, cz + w / 2], [cx, cy + h / 2, cz + w / 2], [cx, cy + h / 2, cz - w / 2]], 1), textX = (cx, cy, cz, w, rows, gap, seed) => { const o = []; for (let r = 0; r < rows; r++) { const l = w * (.4 + .6 * rnd(seed + r * 3.1)), y = cy + (rows - 1) * gap / 2 - r * gap; o.push([cx, y, cz - w / 2, cx, y, cz - w / 2 + l]) } return o };
    M.nutri = {
      title: 'NutriTech Field Advisor', desc: 'Field and soil readings guide crop and fertilizer recommendations, yield forecasts, and practical next actions for healthier soil and a better harvest.', r: 3.6, ctr: [0, .9, -.2], yaw: .55, pit: .45, build() {
        const soil = [...box(0, -.6, 0, 4.2, 1.2, 2.4), ...rect(0, -.3, 0, 4.2, 2.4), ...rect(0, -.65, 0, 4.2, 2.4), ...rect(0, -.95, 0, 4.2, 2.4)]; for (let i = 0; i < 30; i++)soil.push(...circ(-2 + rnd(i) * 4, -.2 - rnd(i + 30) * .95, -1 + rnd(i + 60) * 2, .03 + rnd(i + 5) * .04, 6));
        const plant = [...pipe([[0, 0, .2], [.05, .5, .18], [-.05, 1, .2], [0, 1.4, .15]], .035, 6, .14), ...sphere(0, 1.5, .15, .08, 3, 6), ...circ(0, 1.5, .15, .2, 12, 'z')];[[.05, .5, 1], [-.05, .8, -1], [.02, 1.1, 1], [0, 1.4, -1]].forEach(([x, y, s]) => plant.push(...poly([[x, y, .2], [x + .1 * s, y + .12, .2 + .3 * s], [x + .1 * s, y + .05, .2 + .55 * s], [x, y - .08, .2 + .3 * s]], 1), sg([x, y, .2], [x + .1 * s, y + .05, .2 + .55 * s])));
        for (let r = 0; r < 10; r++) { const a = r / 10 * Math.PI + .2; plant.push(...poly([[0, 0, .2], [Math.cos(a) * .4, -.3, .2 + Math.sin(a) * .15], [Math.cos(a) * .8, -.7 - rnd(r) * .2, .2 + Math.sin(a) * .3], [Math.cos(a) * 1.0, -.9, .2 + Math.sin(a) * .3]])) }
        const PP = [[-1.6, .6], [-.9, -.6], [1, .6], [1.6, -.5]], pr = []; PP.forEach(([x, z]) => pr.push(...cyl(x, .35, z, .06, 1.4, 8, { rings: 6 }), ...circ(x, 1.1, z, .1, 10), ...box(x, 1.18, z, .14, .1, .14), ...cyl(x, -.45, z, .02, .6, 6)));
        const fs = [...box(2.3, .75, -.2, .7, 1.1, .5), ...rectV(2.3, .95, .06, .5, .4), ...textV(2.15, .95, .065, .4, 4, .08, 4), ...circ(2.15, .5, .07, .04, 8, 'z'), ...circ(2.3, .5, .07, .04, 8, 'z'), ...circ(2.45, .5, .07, .04, 8, 'z'), ...cyl(2.5, 1.7, -.3, .025, 1.1, 6, { rings: 5 }), ...circ(2.5, 2.25, -.3, .15, 12), ...poly([[2.0, 1.55, -.5], [2.6, 1.55, -.5], [2.6, 1.3, .0], [2.0, 1.3, .0]], 1), sg([2.3, 1.55, -.5], [2.3, 1.3, 0]), sg([2.0, 1.42, -.25], [2.6, 1.42, -.25])]; PP.forEach(([x, z]) => fs.push(...pipe([[x, 1.1, z], [x, 1.5, z], [2.0, 1.5, -.2], [2.0, .9, -.2]], .02, 6, .2)));
        const pi = [...box(-2.2, 1.5, -1, 1.2, .08, .8), ...box(-2.2, 1.58, -1, .4, .12, .4), ...pins(-2.75, 1.54, -1.25, 20, .06, 0, .1), ...pins(-2.75, 1.54, -1.18, 20, .06, 0, .1), ...box(-1.7, 1.6, -.8, .3, .2, .28), ...box(-1.7, 1.6, -1.2, .3, .2, .28), ...box(-2.6, 1.6, -.7, .2, .16, .2), ...circ(-2.7, 1.55, -1.3, .03, 6, 'y')];
        const api = []; for (let i = 0; i < 3; i++)api.push(...box(0, 1.9 + i * .2, -1.3, 1.2, .14, .8), ...pins(-.5, 2.04 + i * .2, -1.0, 6, .2, 0, .04));
        const db = []; for (let i = 0; i < 3; i++)db.push(...cyl(2.3, 1.9 + i * .22, -1.5, .38, .18, 18)); db.push(...circ(2.3, 2.65, -1.5, .38, 18));
        const ml = [], nd = [[0, 3.3], [-.5, 2.95], [.5, 2.95], [-.8, 2.6], [-.2, 2.6], [.2, 2.6], [.8, 2.6]]; nd.forEach(([x, y]) => ml.push(...circ(x, y, -1.3, .08, 10, 'z')));[[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) => ml.push(sg([nd[a][0], nd[a][1], -1.3], [nd[b][0], nd[b][1], -1.3])));[3, 4, 5, 6].forEach(i => ml.push(...box(nd[i][0], 2.4, -1.3, .2, .14, .1)));
        const dr = [...pipe([[-2, .1, -.9], [2, .1, -.9]], .03, 8, .1)]; for (let i = 0; i < 9; i++)dr.push(...cyl(-1.8 + i * .45, .04, -.9, .03, .08, 6), sg([-1.8 + i * .45, 0, -.9], [-1.8 + i * .45, -.25, -.9]));
        const w = [...pipe([[-1.6, 1.1, .6], [-1.6, 1.5, 0], [-2.2, 1.5, -.6]], .02, 6, .2), ...pipe([[2.3, .2, -.2], [2.3, .2, -1.0], [2.3, 1.7, -1.5]], .025, 6, .2), ...pipe([[-1.5, 1.55, -1.2], [-.6, 1.9, -1.3]], .02, 6, .2), ...pipe([[.6, 2.2, -1.3], [1.9, 2.2, -1.5]], .02, 6, .2)];
        return { parts: [P('Soil strata and roots', 0, soil, [0, -1.2, .9]), P('Crop recommendation sprout', 1, plant, [.5, 1.1, .2]), P('Soil probes in the field', 0, pr, [-1.6, 1.2, .6]), P('Field monitoring unit', 0, fs, [2.3, 1.4, -.2]), P('Raspberry Pi experiments rig', 0, pi, [-2.2, 1.65, -1]), P('Flask API service', 0, api, [0, 2.5, -1.3]), P('Postgres store', 0, db, [2.3, 2.2, -1.5]), P('Decision-tree model', 1, ml, [0, 3.3, -1.3]), P('Drip irrigation line', 0, dr, [-2, .3, -.9]), P('Data path, probes to model', 0, w, [-1, 1.8, -.6])], flows: [{ pts: [[-1.6, 1.1, .6], [-1.6, 1.5, 0], [-2.2, 1.5, -.6]], sp: .3, n: 2 }, { pts: [[-1.5, 1.55, -1.2], [-.6, 1.9, -1.3]], sp: .3, n: 2 }, { pts: [[0, 2.3, -1.3], [0, 2.9, -1.3], [.5, 2.95, -1.3], [.2, 2.6, -1.3]], sp: .3, n: 2, hot: 1 }, { pts: [[0, 2.6, -1.3], [.5, 1.3, .2]], sp: .25, n: 2, hot: 1 }], rings: [{ c: [0, .02, .2], r0: .3, r1: 1.5, per: 3 }] }
      }
    };
    M.saas = {
      title: 'SaaS Suite Platform', desc: 'Small B2B apps share one platform: SQLite storage, plan limits with Stripe or Razorpay billing, accounts and sessions, on a zero-dependency Node 22 spine.', r: 4.35, ctr: [0, 2.05, 0], yaw: .65, pit: .4, build() {
        const mk = (y, w, d) => [...box(0, y, 0, w, .14, d), ...rect(0, y + .07, 0, w - .2, d - .2)];
        const store = [...mk(0, 3, 2.4), ...text(0, .08, .95, 2.2, 1, .1, 3)];[-.8, 0, .8].forEach(x => store.push(...cyl(x, .3, 0, .45, .4, 20, { rings: 1 }), ...circ(x, .5, 0, .3, 16)));
        const bill = [...mk(1.3, 3, 2.4), ...dial(-.9, 1.8, .1, .5, 12), sg([-.9, 1.8, .1], [-.9 + Math.cos(4.4) * .4, 1.8 + Math.sin(4.4) * .4, .1]), ...dial(0, 1.8, .1, .5, 12), sg([0, 1.8, .1], [Math.cos(5.4) * .4, 1.8 + Math.sin(5.4) * .4, .1])]; for (let i = 0; i < 5; i++)bill.push(...cyl(1, 1.45 + i * .07, 0, .3, .05, 18)); bill.push(...box(.6, 1.5, .7, .5, .02, .3), sg([.37, 1.52, .62], [.83, 1.52, .62]), ...circ(1.1, 1.9, .7, .22, 16, 'x'));
        const auth = [...mk(2.6, 3, 2.4), ...box(-.7, 2.95, 0, .7, .5, .2), ...circ(-.7, 3.3, 0, .2, 14, 'z', 0, Math.PI), sg([-.9, 3.2, 0], [-.9, 3.3, 0]), sg([-.5, 3.2, 0], [-.5, 3.3, 0]), ...circ(-.7, 3, .105, .05, 8, 'z'), ...torus(.1, 3.0, .6, .14, .04, 12, 5), ...pipe([[.24, 3.0, .6], [.7, 3.0, .6]], .03, 8, .1)]; for (let i = 0; i < 4; i++)auth.push(...rect(.5, 2.72 + i * .06, .1, 1.4 - i * .05, .9), ...text(.5, 2.74 + i * .06, .1, 1.1, 4, .2, i + 8));
        const apps = [];[[-.9, -.4, .5], [0, .5, .6], [.9, -.3, .45], [.35, .7, .4], [-.5, .6, .38]].forEach(([x, z, s]) => { const y = 3.65 + s / 2, zz = z * .6; apps.push(...box(x, y, zz, s, s, s), ...rect(x, 3.65 + s + .1, zz, s * .7, s * .7), ...rectV(x, y, zz + s / 2 + .005, s * .8, s * .6), ...textV(x - s * .3, y, zz + s / 2 + .01, s * .5, 3, .08, x * 9)) });
        const pil = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, 1.3, 2.6]) pil.push(...cyl(sx * 1.35, y + .67, sz * .95, .06, 1.1, 8, { rings: 3 }));
        const pp = [...pipe([[0, 3.45, .5], [0, 3.1, 1], [1.35, 2.6, 1], [1.35, .2, 1]], .04, 8, .18), ...pipe([[-.2, 3.45, -.3], [-1.2, 3.1, -.6], [-1.35, .2, -.95]], .04, 8, .18)];
        return { parts: [P('SQLite storage', 0, store, [1.5, .2, 0]), P('Plan limits and billing', 0, bill, [1.5, 1.5, 0]), P('Accounts, sessions, CSRF', 0, auth, [-1.5, 3, 0]), P('Small B2B apps', 1, apps, [0, 4.7, 0]), P('Node 22 spine', 0, pil.concat(pp), [1.35, 1.5, 1])], flows: [{ pts: [[0, 3.45, .5], [0, 3.1, 1], [1.35, 2.6, 1], [1.35, .2, 1]], sp: .25, n: 3, hot: 1 }, { pts: [[-.2, 3.45, -.3], [-1.2, 3.1, -.6], [-1.35, .2, -.95]], sp: .22, n: 2 }], rings: [{ c: [0, 4.2, 0], r0: .3, r1: 1.4, per: 3 }] }
      }
    };
    M.resume = {
      title: 'Resume Checker', desc: 'Reads resume PDFs from folders or Drive, matches candidates by email, name and timestamp, and gives an explainable 0 to 100 score per criterion.', r: 3.5, ctr: [0, 1.3, 0], yaw: .6, pit: .45, build() {
        const pg = (x, y, z) => [...rectX(x, y, z, .9, 1.2), ...textX(x, y - .1, z, .6, 6, .14, x * 7), ...rectX(x, y + .4, z + .28, .2, .2)], pages = []; for (let i = 0; i < 7; i++)pages.push(...pg(-2.2 + i * .16, 1, -.5 + i * .02));
        const fo = [];[-1, 0, 1].forEach(k => fo.push(...box(-2.2, .3, k * .7, .7, .12, .5), ...box(-2.3, .38, k * .7 - .15, .3, .04, .2))); const cloud = [...circ(-2.3, 2.2, 0, .3, 16, 'z'), ...circ(-2, 2.35, 0, .35, 16, 'z'), ...circ(-1.7, 2.2, 0, .28, 16, 'z')];
        const fun = [...cyl(-.9, 1.2, 0, 1, 1.2, 24, { rings: 4 }), ...circ(-.9, 1.8, 0, 1.1, 24)]; for (let i = 0; i < 12; i++) { const a = i / 12 * T; fun.push([-.9 + Math.cos(a) * 1.1, 1.8, Math.sin(a) * 1.1, -.9 + Math.cos(a) * .3, .6, Math.sin(a) * .3]) }
        const mt = [...pg(.5, 1.6, -.7), ...pg(.5, 1.6, .5), sg([.5, 1.8, -.3], [.5, 1.8, .1]), sg([.5, 1.4, -.3], [.5, 1.4, .1]), ...torus(.5, 1.6, -.1, .28, .04, 16, 5), sg([.5, 1.35, .1], [.5, 1.1, .35])];
        const sc = [...slab(2.2, 0, 0, 1.6, 2.6, 4, 6)];[.9, .6, 1.3, .8, 1.1].forEach((h, i) => sc.push(...box(2.2, h / 2, -1 + i * .5, .7, h, .32), ...fins(2.2, h / 2, -1 + i * .5, .7, h, .32, 3)));
        const top = [...pg(2.2, 1.9, -1.5), ...circ(2.2, 2.8, -1.5, .2, 5), ...poly([[2.2, 2.95, -1.5], [2.24, 2.82, -1.5], [2.4, 2.82, -1.5], [2.27, 2.72, -1.5], [2.32, 2.58, -1.5], [2.2, 2.66, -1.5], [2.08, 2.58, -1.5], [2.13, 2.72, -1.5], [2, 2.82, -1.5], [2.16, 2.82, -1.5]], 1), ...box(2.2, .9, -1.5, .8, .2, .4)];
        const ca = []; for (let i = 0; i < 3; i++)ca.push(...cyl(-.9, .2 + i * .22, -1.4, .4, .18, 18)); ca.push(...text(-.9, .9, -1.4, .5, 1, .1, 2));
        return { parts: [P('Resume PDFs', 0, pages, [-2.2, 1.7, -.5]), P('Folders and Drive', 0, fo.concat(cloud), [-2.2, .6, .7]), P('Extract and match funnel', 0, fun, [-.9, 1.9, .7]), P('Email, name, timestamp match', 1, mt, [.5, 2.3, -.1]), P('Explainable score', 0, sc, [2.2, 1.3, -1]), P('Top-ranked candidate', 1, top, [2.2, 2.9, -1.5]), P('Parsed-resume cache', 0, ca, [-.9, .9, -1.4])], flows: [{ pts: [[-1.9, 1, 0], [-.9, 1.5, 0], [-.9, .7, 0], [0, 1.6, .1], [.5, 1.6, -.1], [1.8, 1.4, -.1], [2.2, .5, -.1]], sp: .14, n: 3, hot: 1 }], rings: [{ c: [.5, .9, -.1], r0: .2, r1: 1, per: 2.4 }] }
      }
    };
    M.fund = {
      title: 'MITE Fundraiser', desc: 'Students pick college events, pay by UPI QR, and upload a UTR and screenshot. Admins review proof, and payment status lives in MongoDB.', r: 3.5, ctr: [0, 1, 0], yaw: .5, pit: .42, build() {
        const ph = [...box(-2.4, .9, 0, .7, 1.4, .08), ...rectV(-2.4, .9, .05, .6, 1.25), ...textV(-2.4, .45, .06, .4, 2, .06, 2)], n = 9, c = .4 / n; for (let i = 0; i < n; i++)for (let j = 0; j < n; j++) { const f = (i < 3 && j < 3) || (i >= n - 3 && j < 3) || (i < 3 && j >= n - 3); if (f ? (i % 2 == 0 || j % 2 == 0) : rnd(5 + i * 13 + j * 7) > .5) ph.push(...rectV(-2.6 + (i + .5) * c, 1.2 - (j + .5) * c, .06, c * .7, c * .7)) }
        const cart = [...cone(-1.1, .55, 0, .3, .5, .5, 18, 4), ...circ(-1.1, 1.1, 0, .35, 14, 'z', 0, Math.PI), ...circ(-1.3, .2, .3, .07, 8, 'z'), ...circ(-.9, .2, .3, .07, 8, 'z')]; for (let i = 0; i < 3; i++)cart.push(...box(-1.1 + (i - 1) * .22, .9 + i * .02, 0, .14, .18, .14));
        const coin = []; for (let i = 0; i < 6; i++)coin.push(...cyl(.1, .05 + i * .06, 0, .32, .05, 24), ...circ(.1, .08 + i * .06, 0, .22, 20)); coin.push(...cyl(.1, .7, .9, .3, .05, 24, { ax: 'z' }), ...circ(.1, .7, .93, .2, 20, 'z'));
        const bank = [...box(.1, .06, -1.5, 1.3, .12, .7), ...box(.1, .8, -1.5, 1.3, .1, .7), ...poly([[-.55, .85, -1.5], [.1, 1.2, -1.5], [.75, .85, -1.5]], 1)]; for (let i = 0; i < 5; i++)bank.push(...cyl(-.5 + i * .25, .43, -1.5, .06, .65, 8, { rings: 2 }));
        const rc = [...rectX(1, .95, 0, 1, 1.5), ...textX(1, 1.4, 0, .8, 4, .12, 6), ...rectX(1.02, .6, 0, .5, .4)]; for (let i = 0; i < 14; i++)rc.push([1, .2, -.4 + i * .06, 1, .2 + rnd(i) * .15, -.4 + i * .06]);
        const adm = [...box(2.4, 1.2, 0, 1.4, .9, .08), ...rectV(2.4, 1.2, .05, 1.3, .8), ...cyl(2.4, .55, 0, .07, .4, 10), ...box(2.4, .34, 0, .7, .06, .4), ...poly([[2.7, 1.1, .07], [2.8, 1, .07], [3, 1.3, .07]])]; for (let i = 0; i < 5; i++)adm.push(...rectV(2.15, 1.45 - i * .14, .06, .5, .08));
        const sh = [...poly([[2.4, 2.3, 0], [2.65, 2.2, 0], [2.65, 1.9, 0], [2.4, 1.7, 0], [2.15, 1.9, 0], [2.15, 2.2, 0]], 1), ...poly([[2.3, 2, 0], [2.38, 1.92, 0], [2.52, 2.1, 0]])];
        const db = []; for (let i = 0; i < 3; i++)db.push(...cyl(2.4, .1 + i * .26, -1.4, .4, .2, 18));
        const key = [...torus(1.1, 2.3, -.5, .16, .04, 12, 5), ...pipe([[1.26, 2.3, -.5], [1.9, 2.3, -.5]], .03, 8, .1), sg([1.7, 2.3, -.5], [1.7, 2.15, -.5]), sg([1.85, 2.3, -.5], [1.85, 2.15, -.5])];
        return { parts: [P('Student phone, UPI QR', 0, ph, [-2.4, 1.7, 0]), P('Cart of college events', 0, cart, [-1.1, 1.2, 0]), P('UPI payment', 1, coin, [.1, .6, 0]), P('Bank settlement', 0, bank, [.1, 1.3, -1.5]), P('UTR and screenshot proof', 0, rc, [1, 1.8, 0]), P('Admin review panel', 1, adm, [2.4, 1.9, 0]), P('Approved badge', 0, sh, [2.4, 2.4, 0]), P('MongoDB payment status', 0, db, [2.4, 1.1, -1.4]), P('JWT session', 0, key, [1.1, 2.5, -.5])], flows: [{ pts: [[-2.4, .9, .2], [-1.1, .9, .2], [.1, .4, 0], [1, .8, 0], [2.2, 1.2, .1]], sp: .16, n: 3, hot: 1 }, { pts: [[.1, .4, 0], [.1, .4, -1.5]], sp: .25, n: 2 }, { pts: [[2.4, .9, .1], [2.4, .4, -1.4]], sp: .3, n: 2 }], rings: [{ c: [.1, .4, 0], r0: .35, r1: 1.2, per: 2.4 }] }
      }
    };
    M.grow = {
      title: 'NutriTech Growth Chamber', desc: 'PIE-auto holds a controlled climate while A-RIS logs soil moisture, temperature, humidity, pH, EC, water level, light and irrigation to an encrypted cloud dataset.', r: 3.9, ctr: [0, 1.5, 0], yaw: .6, pit: .42, build() {
        const plant = (x, y, z, o) => { o.push(...pipe([[x, y, z], [x, y + .22, z]], .012, 5, .1)); for (let k = 0; k < 4; k++) { const a = k / 4 * T + x, h = y + k * .03; o.push(...poly([[x, h + .1, z], [x + Math.cos(a) * .1, h + .2, z + Math.sin(a) * .1], [x + Math.cos(a) * .18, h + .15, z + Math.sin(a) * .18], [x + Math.cos(a + .3) * .1, h + .09, z + Math.sin(a + .3) * .1]], 1)) } };
        const shell = [...box(0, .1, 0, 3.5, .2, 2.1), ...box(0, 1.4, 0, 3.2, 2.4, 1.8), ...box(0, 1.4, 0, 3.1, 2.3, 1.7), ...rectV(0, 1.4, .93, 3.2, 2.4), sg([-.8, .2, .93], [-.8, 2.6, .93]), ...rectV(.8, 1.4, .95, 1.5, 2.2), ...cyl(1.4, 1.4, .99, .025, .4, 8), ...box(-.05, 2.2, .95, .05, .12, .04), ...box(-.05, .6, .95, .05, .12, .04), ...rectV(0, 1.4, -.9, 3.2, 2.4)]; for (let i = 0; i < 8; i++)shell.push(sg([1.6, .6 + i * .1, -.6], [1.6, .6 + i * .1, .6]));
        const sh = [], pl = [], pots = [];[.5, 1.45].forEach((y, li) => { sh.push(...box(0, y, 0, 2.9, .08, 1.5), ...rect(0, y + .05, 0, 2.7, 1.3)); for (let k = 0; k < 5; k++)sh.push(sg([-1.45 + k * .72, y - .04, -.75], [-1.45 + k * .72, y - .04, .75]));[-1, -.33, .33, 1].forEach(x => [-.35, .35].forEach(z => { pots.push(...cyl(x, y + .1, z, .1, .14, 12, { rings: 1 })); plant(x, y + .17, z, pl) })) });
        const led = [];[1.2, 2.2].forEach(y => { led.push(...box(0, y, 0, 2.6, .06, 1.3), ...fins(0, y + .1, 0, 2.4, .12, 1.2, 12)); for (let i = 0; i < 10; i++)for (let j = 0; j < 4; j++)led.push(...circ(-1.1 + i * .245, y - .04, -.45 + j * .3, .03, 6));[[-1.3, -.65], [1.3, -.65], [1.3, .65], [-1.3, .65]].forEach(([x, z]) => led.push(sg([x, y - .04, z], [x * 1.08, y - .6, z * 1.05]))) });
        const hv = [...box(2.3, 1.0, 0, .8, 1.6, 1.2), ...rect(2.3, 1.81, 0, .7, 1.1), ...pipe([[2.3, 1.8, 0], [2.3, 2.85, 0], [1.0, 2.85, 0], [.9, 2.6, 0]], .1, 10, .15)];[1, 2, 3, 4, 5, 6, 7].forEach(i => hv.push(sg([1.9, .4 + i * .17, -.5], [1.9, .4 + i * .17, .5]))); hv.push(...circ(1.9, 1.2, 0, .3, 24, 'x'), ...circ(1.9, 1.2, 0, .12, 12, 'x')); for (let i = 0; i < 5; i++) { const a = i / 5 * T; hv.push([1.9, 1.2, 0, 1.9, 1.2 + Math.sin(a) * .3, Math.cos(a) * .3]) } hv.push(...fins(2.3, .35, 0, .6, .3, 1, 8));
        const fa = [];[[-1, .95], [-1, 1.95], [1, .95], [1, 1.95]].forEach(([x, y]) => { fa.push(...circ(x, y, -.85, .22, 20, 'z'), ...circ(x, y, -.85, .08, 10, 'z')); for (let i = 0; i < 5; i++) { const a = i / 5 * T; fa.push([x, y, -.85, x + Math.cos(a) * .22, y + Math.sin(a) * .22, -.85]) } fa.push(...box(x, y, -.8, .5, .5, .05)) });
        const hm = [...box(-2.3, .3, 1.3, .5, .5, .4), ...cyl(-2.3, .62, 1.3, .12, .15, 10), ...pipe([[-2.3, .7, 1.3], [-2.3, 1.0, 1.3], [-1.55, 1.0, .6]], .07, 8, .15), ...cone(-2.0, 1.0, .95, .05, .3, .5, 12, 3)]; for (let i = 0; i < 14; i++)hm.push(...circ(-1.9 + rnd(i) * .5, .8 + rnd(i + 9) * .5, .5 + rnd(i + 4) * .4, .03, 6));
        const nu = [...cyl(-2.4, .6, .3, .34, 1.0, 20, { rings: 4 }), ...circ(-2.4, 1.1, .3, .3, 18), sg([-2.4, .3, .3], [-2.4, .3, .64]), sg([-2.4, .5, .3], [-2.4, .5, .64]), sg([-2.4, .7, .3], [-2.4, .7, .64])];['A', 'B', 'pH-', 'pH+'].forEach((_, i) => { const x = -3.1 + i * .4; nu.push(...box(x, .2, -.6, .3, .3, .3), ...circ(x, .22, -.44, .12, 12, 'z'), ...circ(x, .22, -.44, .05, 8, 'z'), ...cyl(x, .6, -.6, .1, .45, 10, { rings: 1 }), ...pipe([[x, .4, -.45], [x, .15, -.2], [-2.4, .15, .3], [-2.4, .4, .3]], .012, 5, .1)) });
        const ir = [...box(-1.9, .2, 1.2, .4, .3, .3), ...cyl(-1.9, .2, 1.0, .1, .3, 10, { ax: 'x' }), ...pipe([[-2.1, .2, .9], [-2.1, .25, .5], [-1.5, .25, .5], [-1.5, .62, .5], [1.3, .62, .5]], .03, 8, .12), ...pipe([[-1.5, .62, .5], [-1.5, 1.57, .5], [1.3, 1.57, .5]], .03, 8, .12)];[-1, -.33, .33, 1].forEach(x => [.62, 1.57].forEach(y => ir.push(...cyl(x, y - .04, .5, .02, .08, 6), sg([x, y - .08, .5], [x, y - .1, .35]))));
        const sn = [];[[-.33, .5, -.35], [1, 1.45, .35]].forEach(([x, y, z]) => sn.push(...cyl(x + .14, y + .1, z, .012, .35, 6, { rings: 3 }), ...box(x + .14, y + .3, z, .06, .06, .06))); sn.push(...box(1.1, 2.0, -.8, .3, .4, .25), ...fins(1.1, 2.0, -.8, .24, .3, .2, 5), ...cyl(-2.15, .7, .45, .02, .9, 6, { rings: 3 }), ...cyl(-2.05, .7, .45, .02, .9, 6, { rings: 3 }), ...box(-2.1, 1.2, .45, .18, .08, .1), ...cyl(-2.6, .8, .3, .03, .4, 6), ...circ(-2.6, .9, .3, .08, 10), ...box(0, 1.32, .2, .18, .06, .12), ...sphere(0, 1.38, .2, .07, 3, 6), ...pins(-2.15, .4, .45, 4, .03, 0, .1));
        const ct = [...box(-.6, 2.8, 0, 1.1, .35, .7), ...box(-.9, 2.98, 0, .4, .04, .28), ...pins(-1.1, 2.98, .08, 15, .03, 0, .05), ...pins(-1.1, 2.98, -.08, 15, .03, 0, .05)]; for (let i = 0; i < 4; i++)ct.push(...box(-.4 + i * .15, 2.96, 0, .1, .04, .14), ...circ(-.4 + i * .15, 3.0, .15, .015, 6));
        const db = [...rectV(0, 3.55, -.9, 2.4, 1.1), ...rectV(0, 4.0, -.89, 2.3, .12)]; for (let i = 0; i < 8; i++) { const cx = -.85 + (i % 4) * .57, cy = 3.7 - (i >> 2) * .45; db.push(...rectV(cx, cy, -.89, .5, .4)); if (i % 3 == 0) for (let k = 0; k < 5; k++)db.push(...box(cx - .15 + k * .075, cy - .12 + (.04 + rnd(i * 5 + k) * .18) / 2, -.88, .05, .04 + rnd(i * 5 + k) * .18, .01)); else if (i % 3 == 1) db.push(...circ(cx, cy, -.88, .12, 14, 'z'), sg([cx, cy, -.88], [cx + .08, cy + .07, -.88])); else db.push(...poly([[cx - .2, cy - .1, -.88], [cx - .1, cy, -.88], [cx, cy - .05, -.88], [cx + .1, cy + .1, -.88], [cx + .2, cy, -.88]])) }
        const cl = [...circ(2.6, 3.3, 0, .3, 16, 'z'), ...circ(2.9, 3.45, 0, .35, 16, 'z'), ...circ(3.2, 3.3, 0, .28, 16, 'z'), ...box(2.9, 3.0, 0, .35, .28, .12), ...circ(2.9, 3.2, .07, .1, 12, 'z', 0, Math.PI)];
        return { parts: [P('Chamber enclosure', 0, shell, [0, 2.7, .95]), P('Grow shelves and pots', 0, sh.concat(pots), [0, .62, 0]), P('Plants', 0, pl, [-1, 1.8, .35]), P('LED grow lights', 0, led, [0, 2.3, 0]), P('Heating, cooling and ducts', 0, hv, [2.3, 1.9, 0]), P('Circulation fans', 0, fa, [1, 1.95, -.85]), P('Humidifier and mist', 0, hm, [-2.3, .8, 1.3]), P('Nutrient reservoir and dosing pumps', 0, nu, [-2.4, 1.2, .3]), P('Irrigation pump and drip lines', 0, ir, [-1.9, .5, 1.2]), P('A-RIS sensor cluster', 1, sn, [1.1, 2.3, -.8]), P('PIE-auto controller', 1, ct, [-.6, 3.1, 0]), P('System monitors dashboard', 0, db, [0, 4.1, -.9]), P('Encrypted cloud sync', 1, cl, [2.9, 3.8, 0])], flows: [{ pts: [[-2.1, .2, .9], [-1.5, .25, .5], [-1.5, .62, .5], [1.3, .62, .5]], sp: .25, n: 3 }, { pts: [[2.3, 1.8, 0], [2.3, 2.85, 0], [1.0, 2.85, 0], [.5, 2.3, 0]], sp: .3, n: 3 }, { pts: [[1.1, 2.0, -.8], [.5, 2.6, -.5], [-.6, 2.8, 0], [.8, 3.5, 0], [2.6, 3.3, 0]], sp: .2, n: 3, hot: 1 }], rings: [{ c: [-1.5, .9, .6], r0: .2, r1: .9, per: 2.2 }, { c: [2.9, 3.3, 0], r0: .3, r1: 1.1, per: 2.6, ax: 'z' }] }
      }
    };
    wrap('saas', r => { const mn = [...box(-2.6, 1.7, 0, 1.32, .86, .08), ...rectV(-2.6, 1.7, .045, 1.16, .68), ...rectV(-2.6, 1.7, .05, 1.02, .54), ...sg([-2.96, 1.86, .055], [-2.24, 1.86, .055]), ...sg([-2.96, 1.7, .055], [-2.24, 1.7, .055]), ...sg([-2.96, 1.54, .055], [-2.24, 1.54, .055]), ...sg([-2.6, 1.27, 0], [-2.6, .99, 0]), ...sg([-2.91, .96, 0], [-2.29, .96, 0]), ...circ(-2.6, 1.7, .057, .035, 10, 'z'), ...cyl(-2.6, .96, 0, .035, .06, 8)]; const gw = [...rect(2.7, 2.3, 0, .9, .6), ...cyl(2.7, 2.4, 0, .25, .06, 18), ...cyl(2.7, 2.46, 0, .25, .06, 18), ...box(2.7, 2.1, .2, .5, .02, .3), sg([2.45, 2.12, .2], [2.95, 2.12, .2])]; r.parts.push(P('Admin dashboard monitor', 0, mn, [-2.6, 2.3, 0]), P('Stripe and Razorpay gateways', 0, gw, [2.7, 2.8, 0])) });
    wrap('resume', r => { const rb = [...rectX(0, 2.4, 1.3, 1.2, .9)]; for (let i = 0; i < 4; i++)rb.push(...rectX(0, 2.7 - i * .2, .95, .14, .14), ...rectX(0, 2.7 - i * .2, 1.35, .8, .06), sg([0, 2.7 - i * .2, 1.0], [0, 2.7 - i * .2, 1.1])); r.parts.push(P('Scoring rubric checklist', 0, rb, [0, 2.95, 1.3])) });
    wrap('fund', r => { const tk = [...rect(0, 1.7, 1.4, .9, .5), ...text(0, 1.71, 1.4, .6, 3, .1, 6), ...circ(-.45, 1.7, 1.4, .07, 8), ...circ(.45, 1.7, 1.4, .07, 8)], cs = [...rect(1.4, .02, 1.4, .8, 1), ...text(1.4, .03, 1.4, .6, 6, .12, 3), ...rect(1.5, .06, 1.45, .8, 1)]; r.parts.push(P('Event ticket', 0, tk, [0, 1.9, 1.4]), P('Exported payment sheet', 0, cs, [1.4, .3, 1.4])) });
    M.grow.title = 'PIE-auto Growth Chamber'; M.grow.desc = 'PIE-auto (Precision Intelligence Environment Automation), also called the NutriTech Growth Chamber, holds a controlled climate while A-RIS logs soil moisture, temperature, humidity, pH, EC, water level, light and irrigation to an encrypted cloud dataset.';
    wrap('nutri', r => { const wm = [...cyl(-2.8, .9, 1, .03, 1.8, 6, { rings: 5 }), ...circ(-2.8, 1.8, 1, .25, 20), ...poly([[-2.8, 1.55, 1], [-2.55, 1.6, 1], [-2.8, 1.65, 1]], 1)]; for (let i = 0; i < 3; i++) { const a = i / 3 * T, x = -2.8 + Math.cos(a) * .25, z = 1 + Math.sin(a) * .25; wm.push(sg([-2.8, 1.8, 1], [x, 1.8, z]), ...circ(x, 1.8, z, .06, 8, 'z')) } const sr = [...box(1, .1, 1.3, 1.2, .1, .5)]; for (let i = 0; i < 6; i++)sr.push(...cyl(.6 + i * .16, .3, 1.3, .05, .35, 8, { rings: 1 }), ...circ(.6 + i * .16, .48, 1.3, .05, 8)); r.parts.push(P('Weather mast', 0, wm, [-2.8, 2, 1]), P('Soil sample rack', 0, sr, [1, .55, 1.3])) });
    wrap('saas', r => { const q = [...rect(0, .02, 1.7, 2.4, .5)]; for (let i = 0; i < 7; i++)q.push(...box(-1 + i * .33, .15, 1.7, .22, .2, .22)); q.push(...gear(-1.4, .25, 1.7, .18, 10), ...gear(1.4, .25, 1.7, .18, 10)); const au = []; for (let i = 0; i < 4; i++)au.push(...rect(-2.6, .02 + i * .05, -1.5, .8, 1), ...text(-2.6, .03 + i * .05, -1.5, .6, 6, .12, i + 2)); r.parts.push(P('Webhook queue and workers', 0, q, [0, .5, 1.7]), P('Audit log', 0, au, [-2.6, .4, -1.5])) });
    wrap('saas', r => { const frame = [...rect(0, 2.05, -1.72, 7.25, 4.35), ...rect(0, 2.05, -1.7, 6.95, 4.05), ...sg([-3.32, .15, -1.68], [3.32, .15, -1.68]), ...sg([-3.32, 1.15, -1.68], [3.32, 1.15, -1.68]), ...sg([-3.32, 2.05, -1.68], [3.32, 2.05, -1.68]), ...sg([-3.32, 3.0, -1.68], [3.32, 3.0, -1.68]), ...sg([-3.32, 3.95, -1.68], [3.32, 3.95, -1.68])]; for (let i = 0; i < 18; i++) { const x = -3.15 + i * .37; frame.push(...sg([x, .15, -1.66], [x, .23 + (i % 3) * .05, -1.66]), ...sg([x, 3.95, -1.66], [x, 3.87 - (i % 3) * .05, -1.66])) } for (const x of [-3.32, -1.55, 0, 1.55, 3.32]) frame.push(...sg([x, .15, -1.68], [x, 3.95, -1.68])); const traces = [...pipe([[-3.15, 3.55, -1.58], [-2.2, 3.55, -1.58], [-1.7, 3.05, -1.58], [-1.1, 3.05, -1.58], [0, 2.45, -1.58], [1.2, 2.45, -1.58], [1.85, 1.82, -1.58], [2.9, 1.82, -1.58]], .012, 5, .1), ...pipe([[-3.15, .55, -1.58], [-2.2, .55, -1.58], [-1.9, .85, -1.58], [-.8, .85, -1.58], [0, 1.65, -1.58], [1.3, 1.65, -1.58], [1.75, 1.2, -1.58], [2.9, 1.2, -1.58]], .012, 5, .1)]; for (const [x, y] of [[-3.15, 3.55], [-1.1, 3.05], [0, 2.45], [1.85, 1.82], [2.9, 1.82], [-3.15, .55], [-.8, .85], [0, 1.65], [1.75, 1.2], [2.9, 1.2]]) traces.push(...circ(x, y, -1.56, .055, 10, 'z'), ...circ(x, y, -1.55, .022, 8, 'z')); const headers = []; for (let row = 0; row < 2; row++) { const y = .35 + row * .24; headers.push(...box(-2.7, y, -1.5, .85, .1, .08), ...sg([-3.08, y, -1.45], [-2.32, y, -1.45])); for (let i = 0; i < 8; i++)headers.push(...circ(-3.02 + i * .09, y, -1.43, .018, 6, 'z')) } const refs = []; for (let i = 0; i < 5; i++) { const x = -1.5 + i * .75; refs.push(...circ(x, 4.12, -1.6, .035, 8, 'z'), ...sg([x, 4.12, -1.6], [x, 4.28, -1.6])) } r.parts.push(P('Layered platform backplane and datum grid', 0, frame, [0, 2.05, -1.72]), P('Signal traces and connector nodes', 1, traces, [0, 2.45, -1.58]), P('Service headers and port pins', 0, headers, [-2.7, .59, -1.5]), P('Reference markers and dimension ticks', 0, refs, [0, 4.28, -1.6])); r.flows.push({ pts: [[-3.15, .55, -1.58], [-2.2, .55, -1.58], [-1.9, .85, -1.58], [-.8, .85, -1.58], [0, 1.65, -1.58], [1.3, 1.65, -1.58], [1.75, 1.2, -1.58], [2.9, 1.2, -1.58]], sp: .16, n: 3, hot: 1 }, { pts: [[-3.15, 3.55, -1.58], [-2.2, 3.55, -1.58], [-1.7, 3.05, -1.58], [-1.1, 3.05, -1.58], [0, 2.45, -1.58], [1.2, 2.45, -1.58], [1.85, 1.82, -1.58], [2.9, 1.82, -1.58]], sp: .18, n: 2 }) });
    wrap('saas', r => { const meter = [...dial(2.05, 1.65, .92, .34, 12, 'z'), ...needle(2.05, 1.65, .92, .27, 4.9, 'z'), ...circ(2.05, 1.65, .92, .055, 10, 'z'), ...rectV(2.05, 1.13, .93, .88, .18), ...textV(2.05, 1.13, .94, .68, 1, .08, 18)]; for (let i = 0; i < 8; i++)meter.push(...sg([1.35 + i * .19, 1.34, .93], [1.35 + i * .19, 1.47 + (i % 2) * .05, .93])); const vault = [...cyl(-2.55, 3.15, -.55, .32, .72, 16, { rings: 3 }), ...circ(-2.55, 3.53, -.55, .34, 18), ...circ(-2.55, 2.78, -.55, .34, 18), ...torus(-2.55, 3.4, -.55, .18, .025, 16, 5), ...rectV(-2.55, 3.12, -.2, .52, .34), ...textV(-2.55, 3.12, -.19, .38, 3, .07, 27), ...sg([-2.55, 3.35, -.2], [-2.55, 3.48, -.2]), ...circ(-2.55, 3.51, -.2, .055, 10, 'z')]; const jobs = [...circ(2.55, .78, -1.15, .32, 24, 'z'), ...circ(2.55, .78, -1.15, .23, 20, 'z'), ...needle(2.55, .78, -1.14, .18, 5.8, 'z'), ...gear(2.55, .78, -1.15, .42, 12, .05, { ax: 'z' })]; for (let i = 0; i < 4; i++) { const y = .25 + i * .2; jobs.push(...box(3.05, y, -1.15, .58, .12, .06), ...sg([2.76, y, -1.1], [2.88, y, -1.1]), ...circ(2.7, y, -1.1, .025, 6, 'z')) } const rails = [...pipe([[-2.2, 3.05, -.25], [-1.5, 3.45, -.2], [-.2, 3.45, -.2], [.4, 3.08, 0], [1.6, 2.65, .2], [2.05, 2.0, .6]], .018, 6, .1), ...pipe([[-1.5, 2.85, -.35], [-1.2, 2.55, -.55], [0, 2.35, -.6], [1.15, 1.95, .4], [2.05, 1.65, .9]], .015, 6, .1), ...sg([-.3, 3.45, -.2], [-.3, 3.68, -.2]), ...sg([.7, 3.0, 0], [.7, 3.25, 0]), ...sg([1.7, 2.5, .18], [1.7, 2.72, .18])]; r.parts.push(P('Plan and usage metering', 0, meter, [2.05, 1.65, .92]), P('Session-token vault and CSRF key', 1, vault, [-2.55, 3.55, -.55]), P('Scheduled jobs and retry queue', 0, jobs, [2.55, 1.1, -1.15]), P('Shared API and event-bus rails', 1, rails, [.1, 3.68, -.2])); r.flows.push({ pts: [[-2.55, 3.15, -.2], [-1.5, 3.45, -.2], [-.2, 3.45, -.2], [.4, 3.08, 0], [2.05, 2.0, .6]], sp: .2, n: 2, hot: 1 }, { pts: [[1.35, 1.65, .92], [2.05, 1.65, .92], [2.55, .78, -1.15], [1.35, .2, 1]], sp: .18, n: 2 }); r.rings.push({ c: [2.05, 1.65, .92], r0: .38, r1: .72, per: 2.6, ax: 'z' }, { c: [-2.55, 3.15, -.2], r0: .35, r1: .62, per: 3, ax: 'z' }) });

    wrap('resume', r => { const en = [], ch = []; for (let i = 0; i < 3; i++)en.push(...box(-2.4 + i * .35, 2.7, 1, .3, .2, .02), ...poly([[-2.55 + i * .35, 2.8, 1.01], [-2.4 + i * .35, 2.7, 1.01], [-2.25 + i * .35, 2.8, 1.01]])); for (let i = 0; i < 8; i++) { const a = i / 8 * T; ch.push(...rectV(-.9 + Math.cos(a) * 1.5, 2.9 + Math.sin(a) * .1, Math.sin(a) * 1.5, .4, .14)) } r.parts.push(P('Inbox envelopes', 0, en, [-2.2, 3, 1]), P('Skill-tag chips', 0, ch, [-.9, 3.1, 1.5])) });
    wrap('fund', r => { const po = [...box(-1.1, 1.6, -1.3, 1.4, 1, .05), ...cyl(-1.7, .6, -1.3, .03, 1.2, 6), ...cyl(-.5, .6, -1.3, .03, 1.2, 6), ...rectV(-1.1, 1.6, -1.27, 1.3, .9), ...rectV(-1.3, 1.6, -1.26, .5, .5), ...textV(-.8, 1.7, -1.26, .4, 4, .1, 3)], bl = [...cone(3, 1.1, 1.2, .22, .06, .4, 14, 3), ...sphere(3, .85, 1.2, .06, 3, 5), ...torus(3, 1.35, 1.2, .05, .015, 10, 4)]; r.parts.push(P('Event poster board', 0, po, [-1.1, 2.2, -1.3]), P('Approval notification bell', 0, bl, [3, 1.5, 1.2])) });
    wrap('doc', r => { const tk = []; for (let i = 0; i < 14; i++)tk.push(...box(-.7 + i * .11, .82, .55, .08 + rnd(i) * .04, .06, .1)); const pw = [...pipe([[3.15, .2, .5], [3.8, .05, 1.2], [4, .05, 2]], .03, 8, .15), ...box(4.1, .5, 2.1, .3, .5, .06), ...circ(4.1, .55, 2.14, .04, 6, 'z'), ...circ(4.1, .45, 2.14, .04, 6, 'z')]; r.parts.push(P('Token stream', 0, tk, [-.2, 1.1, .55]), P('Power cable and socket', 0, pw, [4.1, .9, 2.1])) });
    wrap('solo', r => {
      const nb = [...rect(.95, .05, -1, .8, .6), ...rect(1.75, .05, -1, .8, .6), ...text(.95, .06, -1, .6, 7, .07, 2), ...text(1.75, .06, -1, .6, 7, .07, 5), ...cyl(1.2, .12, -.6, .02, .6, 8, { ax: 'x' })], wt = [...torus(-2.2, .4, 1, .25, .03, 16, 5), ...box(-2.2, .4, 1.25, .25, .06, .2), ...rect(-2.2, .44, 1.25, .2, .15), ...text(-2.2, .45, 1.25, .14, 2, .06, 3)]; r.parts.push(P('Reflection journal', 0, nb, [1.3, .4, -1]), P('Smartwatch tracker', 0, wt, [-2.2, .8, 1]));
      // A small wireframe hunter climbs a six-step rank ladder in front of the app blueprint.
      const stair = [], sx = -1.55, sz = 1.22, stepW = .31, stepH = .15;
      for (let i = 0; i < 7; i++) {
        const x = sx + i * stepW, h = (i + 1) * stepH;
        stair.push(...box(x + stepW / 2, h / 2, sz, stepW, h, .72), ...sg([x, h, sz - .38], [x + stepW, h, sz - .38]));
        stair.push(...circ(x + stepW / 2, h + .035, sz - .22, .025, 8));
      }
      stair.push(...pipe([[sx - .06, .05, sz - .37], [sx + 7 * stepW, .05 + 7 * stepH, sz - .37]], .012, 5, .12), ...sg([sx - .06, .05, sz + .38], [sx + 7 * stepW, .05 + 7 * stepH, sz + .38]));
      const climbX = -1.43, climbY = -.13;
      const climberLocal = [...sphere(0, 1.42, 0, .115, 4, 7), ...box(0, 1.0, 0, .25, .42, .13),
      ...sg([0, 1.25, 0], [-.12, 1.02, 0]), ...sg([-.12, 1.02, 0], [-.24, .84, .02]),
      ...sg([0, 1.25, 0], [.16, 1.08, 0]), ...sg([.16, 1.08, 0], [.24, .91, .04]),
      ...sg([-.03, .79, 0], [-.2, .47, .03]), ...sg([-.2, .47, .03], [.02, .28, .12]),
      ...sg([.03, .79, 0], [.22, .58, -.02]), ...sg([.22, .58, -.02], [.3, .42, .1]),
      ...sg([-.1, 1.16, 0], [-.32, 1.34, .02]), ...sg([-.32, 1.34, .02], [-.28, 1.62, .03]),
      ...sg([.1, 1.16, 0], [.28, 1.38, 0]), ...sg([.28, 1.38, 0], [.34, 1.58, .02])];
      // Transform each six-coordinate wire segment independently. Flattening each
      // segment through Array#toString produced NaN vertices in Three.js and the plate.
      const climber = climberLocal.map(seg => [
        seg[0] + climbX, seg[1] + climbY, seg[2] + sz,
        seg[3] + climbX, seg[4] + climbY, seg[5] + sz
      ]);
      r.parts.push(P('Ascending rank staircase', 1, stair), P('Hunter climbing the rank stairs', 1, climber));
      r.flows.push({ pts: [[-3.2, .65, .5], [-2.75, .82, .5], [-2.52, .58, .5], [-2.28, 1.08, .5], [-2.04, .98, .5], [-1.8, 1.38, .5]], sp: .34, n: 3, hot: 1 },
        { pts: [[-1.43, .3, sz], [-1.1, .48, sz], [-.8, .62, sz], [-.5, .78, sz], [-.2, .94, sz]], sp: .23, n: 2, hot: 1 });
      r.rings.push({ c: [-.2, 1.22, sz], r0: .08, r1: .42, per: 2.1, ax: 'z' });
    });
    wrap('map', r => { const rt = [...box(2.4, .12, 2.6, .8, .14, .5), ...cyl(2.1, .35, 2.6, .02, .4, 6), ...cyl(2.4, .35, 2.6, .02, .4, 6), ...cyl(2.7, .35, 2.6, .02, .4, 6)]; for (let i = 0; i < 5; i++)rt.push(...circ(2.15 + i * .15, .2, 2.86, .015, 6)); const up = [...box(3, .2, 2.6, .9, .4, .6), ...rect(3, .41, 2.6, .8, .5), ...box(3, .2, 2.91, .3, .1, .02), ...text(3, .42, 2.6, .5, 2, .1, 3)]; r.parts.push(P('Firewall router with antennas', 0, rt, [2.4, .8, 2.6]), P('UPS power backup', 0, up, [3, .6, 2.6])) });
    wrap('aris', r => { const gp = [...cyl(2.2, .15, -.8, .2, .1, 18), ...circ(2.2, .2, -.8, .14, 14), ...sphere(2.2, .2, -.8, .14, 2, 6)], lr = [...pipe([[1.58, 2.3, -.25], [1.58, 3.1, -.25]], .01, 6, .15), ...circ(1.58, 3.1, -.25, .04, 8)], fu = []; for (let i = 0; i < 4; i++)fu.push(...box(-.95 + i * .14, .19, .65, .08, .06, .06), ...cyl(-.95 + i * .14, .2, .7, .02, .06, 6)); r.parts.push(P('GPS puck antenna', 0, gp, [2.2, .5, -.8]), P('Lightning rod', 0, lr, [1.58, 3.2, -.25]), P('Fuse and relay row', 0, fu, [-.8, .35, .67])) });
    wrap('armor', r => { const dp = [...box(2.8, .3, -2.6, .8, .5, .6), ...rectV(2.8, .3, -2.29, .5, .3), sg([2.8, .2, -2.28], [2.8, .4, -2.28]), sg([2.7, .3, -2.28], [2.9, .3, -2.28]), ...cyl(2.8, .65, -2.6, .12, .2, 10), ...sphere(2.8, .8, -2.6, .12, 3, 6)], ct = [...rectV(2.2, 2.4, -2.6, 1.4, 1.1)]; for (let i = 0; i < 3; i++)ct.push(...rectV(2.2, 2.7 - i * .3, -2.59, 1.25, .24), ...circ(1.7, 2.7 - i * .3, -2.58, .07, 8, 'z'), ...textV(2.3, 2.7 - i * .3, -2.58, .7, 2, .07, i + 3)); r.parts.push(P('Emergency dispatch beacon', 1, dp, [2.8, 1, -2.6]), P('SOS contact list', 0, ct, [2.2, 3.1, -2.6])) });

    /* ---------- CORE 10 · Trash-Collecting Rover (full, enlarged, bin fixed) ---------- */
    M.rover = {
      title: 'Trash-Collecting Rover', desc: 'A tracked rover with a pendulum ESP32-CAM that swings toward trash, a 6-DOF arm that tracks the target, and a front brush that sweeps trash into a front bin.', r: 2.2, ctr: [.5, .95, 0], yaw: .6, pit: .42, build() {
        const trk = z => {
          const o = [...circ(-.7, .26, z, .26, 20, 'z'), ...circ(.7, .26, z, .26, 20, 'z'), ...circ(-.7, .26, z, .1, 10, 'z'), ...circ(.7, .26, z, .1, 10, 'z'), ...circ(.7, .26, z, .2, 12, 'z')];
          for (const d of [-.15, .15]) o.push(sg([-.7, .52, z + d], [.7, .52, z + d]), sg([-.7, 0, z + d], [.7, 0, z + d]), ...circ(.7, .26, z + d, .26, 12, 'z', -Math.PI / 2, Math.PI / 2), ...circ(-.7, .26, z + d, .26, 12, 'z', Math.PI / 2, Math.PI * 1.5));
          for (let x = -.7; x <= .71; x += .1)o.push([x, .52, z - .15, x, .52, z + .15], [x, 0, z - .15, x, 0, z + .15]); return o
        };
        const pcb = (x, y, z, w, d) => { const o = [...box(x, y, z, w, .06, d)]; for (let i = 0; i < 6; i++) { const zz = z - d / 2 + d * (i + .5) / 6; o.push(sg([x - w / 2 + .05, y + .035, zz], [x + w / 2 - .05, y + .035, zz])) } for (let i = 0; i < 4; i++) { const xx = x - w / 2 + w * (i + .5) / 4; o.push(sg([xx, y + .035, z - d / 2 + .05], [xx, y + .035, z + d / 2 - .05])) } return o };
        const chip = (x, y, z, s) => [...box(x, y + .09, z, s, .07, s), ...pins(x - s / 2, y + .05, z - s / 2 + .02, Math.floor(s / .05), 0, .05, .04)];
        const BR = [1.75, .2, 0];
        const ch = [...box(0, .4, 0, 2, .3, 1), ...box(0, .4, 0, 1.9, .26, .9), ...rect(0, .56, 0, 1.9, 1), ...trk(.72), ...trk(-.72), ...cyl(.7, .26, 0, .04, 1.5, 8, { ax: 'z' }), ...cyl(-.7, .26, 0, .04, 1.5, 8, { ax: 'z' }), ...box(1.04, .3, 0, .07, .18, .5), ...cyl(1.08, .3, -.15, .05, .06, 10, { ax: 'x' }), ...cyl(1.08, .3, .15, .05, .06, 10, { ax: 'x' }), ...box(-.9, .6, .42, .22, .08, .22), ...cyl(-.9, .8, .42, .045, .5, 10, { rings: 1 }), ...sphere(-.9, 1.05, .42, .07, 3, 5), ...circ(-.9, 1.05, .42, .1, 12, 'x'), ...box(BR[0] + .02, BR[1] + .25, 0, .12, .18, 1.1)];
        for (let x = -.9; x <= .91; x += .15)ch.push(sg([x, .56, -.45], [x, .56, .45]));
        const ctl = [...pcb(0, .62, .2, .66, .5), ...box(-.05, .8, .22, .36, .16, .3), ...box(-.05, .9, .22, .26, .02, .22), ...pins(-.22, .65, -.04, 8, .07, 0, .08), ...pins(-.22, .65, .44, 8, .07, 0, .08), ...chip(.2, .65, .12, .12), ...chip(.2, .65, .34, .12), ...cyl(-.3, .7, .42, .03, .04, 8)];
        const x0 = 0, y0 = .62, z0 = -.3, pca = [...box(x0, y0, z0, .7, .07, .4), ...rect(x0, y0 + .04, z0, .6, .32)];
        for (let i = 0; i < 5; i++)pca.push(sg([x0 - .3, y0 + .04, z0 - .2 + i * .1], [x0 + .3, y0 + .04, z0 - .2 + i * .1]));
        for (let i = 0; i < 7; i++)pca.push(sg([x0 - .3 + i * .1, y0 + .04, z0 - .2], [x0 - .3 + i * .1, y0 + .04, z0 + .2]));
        pca.push(...box(x0 - .2, y0 + .1, z0, .14, .06, .14), ...box(x0 + .22, y0 + .1, z0 - .12, .1, .05, .1));
        const headers = [], servoW = []; for (let k = 0; k < 6; k++) {
          const hx = x0 - .27 + k * .108;
          headers.push(...pins(hx, y0 + .035, z0 - .22, 3, 0, .0, .11));
          for (let p = 0; p < 3; p++)headers.push(...box(hx, y0 + .07, z0 - .22 + p * .055, .02, .07, .02));
          servoW.push(...pipe([[hx, y0 + .1, z0 - .22], [hx + (k % 2 ? .15 : -.15), .9 + .08 * k, z0 - .3 + (k * .03)], [.95 - .1 * k, .3 + .06 * k, -.05 + k * .04]], .009, 4, .12));
        }
        const drv = [];[[.5, .22], [.5, -.22]].forEach(([x, z]) => drv.push(...pcb(x, .62, z, .36, .4), ...fins(x, .74, z, .3, .14, .3, 6), ...pins(x - .13, .66, z - .2, 4, .09, 0, .08)));
        const pw = [...box(-.6, .7, -.25, .5, .25, .5), ...box(-.6, .84, -.25, .46, .02, .46), ...chip(-.6, .84, -.25, .3), ...pcb(-.6, .92, .25, .4, .26), ...cyl(-.5, .98, .25, .08, .08, 10), ...cyl(-.8, .87, .12, .02, .07, 6), ...cyl(-.4, .87, .38, .02, .07, 6)];
        const P0 = [-.9, 1.05, .42], L = .9, A = 0, tp = [P0[0], P0[1] + L * Math.cos(A), P0[2] + L * Math.sin(A)];
        const arc = []; for (let t = -.7; t <= .7001; t += .07)arc.push([P0[0], P0[1] + L * Math.cos(t), P0[2] + L * Math.sin(t)]);
        ch.push(...poly(arc));
        const pend = [...tl(P0, tp, .03, .03, 6, 2), ...box(tp[0], tp[1], tp[2], .16, .2, .22), ...box(tp[0] - .02, tp[1], tp[2], .22, .06, .24), ...cyl(tp[0] + .1, tp[1], tp[2], .06, .08, 12, { ax: 'x' }), ...circ(tp[0] + .15, tp[1], tp[2], .065, 12, 'x'), ...circ(tp[0], tp[1], tp[2], .15, 14, 'x')];
        const B = [.95, .62, 0], S = [1.0, 1.0, 0], E = [1.45, 1.35, 0], W = [1.95, .9, 0], G = [2.35, .3, 0];
        const arm = [...cyl(B[0], .58, 0, .2, .1, 18, { rings: 1 }), ...box(B[0], .68, 0, .24, .12, .24), ...tl(B, S, .07, .07, 8, 2), ...box(S[0], S[1], 0, .2, .2, .26), ...circ(S[0], S[1], .13, .09, 14, 'z'), ...tl(S, E, .065, .05, 8, 5), ...box(E[0], E[1], 0, .18, .18, .24), ...circ(E[0], E[1], .13, .09, 14, 'z'), ...tl(E, W, .05, .04, 8, 5), ...box(W[0], W[1], 0, .16, .16, .22), ...circ(W[0], W[1], .12, .08, 12, 'z'), ...tl(W, G, .04, .035, 8, 3), ...cyl(W[0], W[1], 0, .1, .12, 12, { ax: 'x' }), ...pipe([[B[0], .7, .14], [S[0], S[1], .14], [E[0], E[1], .14], [W[0], W[1], .14]], .012, 5, .15)];
        const grip = [...box(G[0], G[1] + .02, 0, .16, .1, .22), ...tl([G[0], G[1], .08], [G[0] - .05, .1, .1], .02, .015, 6, 2), ...tl([G[0], G[1], -.08], [G[0] - .05, .1, -.1], .02, .015, 6, 2)];
        const TG = [2.35, .1, 0];
        const trash = [...sphere(TG[0] + .32, .12, .1, .1, 3, 6), ...sphere(TG[0] + .6, .12, -.1, .1, 3, 6), ...cyl(TG[0], TG[1], 0, .09, .18, 14), ...circ(TG[0], TG[1] + .09, 0, .09, 14), ...circ(TG[0], TG[1] - .09, 0, .09, 14), ...circ(TG[0], TG[1] + .04, 0, .04, 8)];
        const yolo = [...box(TG[0], .12, 0, .46, .46, .46), ...rectV(TG[0], .5, 0, .5, .12), ...textV(TG[0], .5, .01, .4, 1, .1, 3), sg([TG[0], .12, -.2], [TG[0], .12, .2]), sg([TG[0] - .2, .12, 0], [TG[0] + .2, .12, 0])];
        const bx = 1.3, by = .22, bw = .36, bh = .42, bd = 1.0;
        const bin = [...box(bx, by, 0, bw, bh, bd), ...box(bx, by + .06, 0, bw - .08, bh - .08, bd - .08), ...fins(bx, by + .02, 0, bw - .06, bh - .12, bd - .1, 5), ...box(bx, by + bh / 2 - .02, 0, bw, .04, bd), ...rectV(bx, by + bh / 2 + .1, bd / 2 - .02, bw, .2), ...cyl(bx - bw / 2 + .08, by + bh / 2 + .16, bd / 2 - .02, .02, .12, 6, { ax: 'z' })];
        const brush = [...cyl(BR[0], BR[1], 0, .2, 1.0, 16, { ax: 'z', rings: 3 })];
        for (let i = 0; i < 12; i++) { const a = i / 12 * T, x = BR[0] + Math.cos(a) * .2, y = BR[1] + Math.sin(a) * .2, x2 = BR[0] + Math.cos(a) * .36, y2 = BR[1] + Math.sin(a) * .36; for (const z of [-.45, -.15, .15, .45]) brush.push([x, y, z, x2, y2, z]) }
        const sideZ = [-.42, .42];
        const sup = [];
        sideZ.forEach(z => {
          sup.push(...pipe([[1.0, by, z], [bx, by, z], [BR[0], BR[1], z]], .028, 8, .14));
          sup.push(...box(1.0, by, z, .09, .09, .09));
          sup.push(...box(bx, by, z, .08, .08, .08));
          sup.push(...box(BR[0], BR[1], z, .09, .09, .09));
        });
        sup.push(...pipe([[bx, by, sideZ[0]], [bx, by, sideZ[1]]], .018, 6, .3));
        const wi = [], WP = [[-.4, .78, .1], [-.1, .78, -.05], [.3, .65, 0], [.5, .6, -.15], [-.6, .9, -.25], [-.3, 1.0, .35]];
        for (let i = 0; i < WP.length - 1; i++)wi.push(...pipe([WP[i], WP[i + 1]], .008, 4, .1));
        const scr = [...box(0, .42, .5, .3, .1, .03), ...rect(0, .42, .52, .24, .08), ...text(0, .43, .53, .2, 1, .06, 2), ...pins(-.1, .38, .46, 4, .07, 0, .03)];
        const ant = [...cyl(-.9, .9, -.4, .015, .5, 6, { rings: 2 }), ...circ(-.9, 1.15, -.4, .04, 8)];
        const data = [tp, P0, [-.4, .8, .1], [0, .82, -.1], [.95, .7, 0], S, E, W, G];
        const motion = [TG, [1.6, .2, 0], [BR[0], BR[1], 0], [bx, by, 0]];
        return {
          parts: [
            P('Chassis, deck and bumper', 0, ch, [-.5, .1, .85], 'Tracked chassis with treads and a deck carries the rover, and an ultrasonic bumper guards the front.'),
            P('Battery pack and buck converter', 0, pw, [-.6, .7, -.45], 'A cell pack powers everything, and a buck converter steps it down for the ESP32 and servos.'),
            P('Main ESP32 controller board', 0, ctl, [0, .82, .45], 'The main ESP32 board runs the control loop and sends commands to the drivers and servo board.'),
            P('Motor drivers, two boards', 0, drv, [.5, .85, .4], 'Two driver boards with heatsinks turn ESP32 commands into left and right track speed.'),
            P('PWM Servo Driver Board', 0, pca.concat(headers, servoW), [x0, y0 + .12, z0 - .45], 'A dedicated PWM servo driver board splits control into a 3-pin header for each of the six joints.'),
            P('ESP32-CAM on swing pendulum', 1, pend, [tp[0], tp[1] + .15, tp[2]], 'The ESP32-CAM hangs on a pendulum that swings left or right toward the trash, clear of the arm.'),
            P('YOLO detection box', 1, yolo, [TG[0], .5, 0], 'The optimised YOLO model draws a box around the trash it finds and sets the arm target.'),
            P('6-DOF robot arm', 1, arm, [E[0], E[1] + .1, 0], 'Six joints (base, shoulder, elbow, wrist pitch, wrist roll, gripper) move to follow the target.'),
            P('Gripper and target trash', 0, grip.concat(trash), [G[0], G[1] + .05, 0], 'The gripper closes on the can-like target and lifts it off the ground.'),
            P('Front collection bin', 1, bin, [bx, by + .6, 0], 'A low bin sits at brush height, tucked directly behind the rotating brush so swept trash drops straight in.'),
            P('Rotating front brush', 1, brush, [BR[0], BR[1] + .3, 0], 'A motor-driven rotating brush at the front sweeps trash up off the floor and into the bin.'),
            P('Side support struts', 0, sup, [bx, by + .4, .42], 'Twin rails on each side tie the bin and brush bracket back to the chassis, holding the front assembly rigid.'),
            P('Internal wiring harness', 0, wi, [-.1, .95, .1], 'Signal and power wires route between the controller, drivers and servo board.'),
            P('Status OLED screen', 0, scr, [0, .5, .5], 'A small status screen on the deck shows battery level and pickup count.'),
            P('Wi-Fi antenna', 0, ant, [-.9, 1.2, -.4], 'An external antenna gives the ESP32 a stronger link back to its base station.')],
          flows: [{ pts: data, sp: .2, n: 3, hot: 1 }, { pts: motion, sp: .18, n: 3, hot: 1 }],
          rings: [{ c: [TG[0], .1, 0], r0: .1, r1: .5, per: 1.8, ax: 'y' }, { c: [BR[0], BR[1], 0], r0: .2, r1: .5, per: .9, ax: 'z' }]
        }
      }
    };

    /* ---------- BONUS 2 · Hand-Gesture PC Control ---------- */
    M.gesture = {
      title: 'Hand-Gesture PC Control', desc: 'A webcam tracks 21 hand landmarks with MediaPipe, and PyAutoGUI turns pinches and swipes into cursor moves, clicks and scrolls.', r: 3.5, ctr: [0, 1, 0], yaw: .55, pit: .42, build() {
        const Hd = { w: [0, .6], t: [[-.2, .75], [-.3, .95], [-.3, 1.18], [-.25, 1.42]], i: [[-.12, 1.05], [-.11, 1.3], [-.1, 1.48], [-.1, 1.62]], m: [[.05, 1.08], [.05, 1.36], [.05, 1.56], [.05, 1.7]], r: [[.2, 1.03], [.2, 1.28], [.2, 1.46], [.2, 1.58]], p: [[.33, .95], [.34, 1.15], [.34, 1.28], [.34, 1.38]] }, Z = .8, L = a => [a[0], a[1], Z];
        const hand = [], all = [Hd.w, ...Hd.t, ...Hd.i, ...Hd.m, ...Hd.r, ...Hd.p]; all.forEach(a => hand.push(...circ(a[0], a[1], Z, .04, 8, 'z')));
        [[Hd.w, ...Hd.t], [Hd.w, Hd.i[0]], Hd.i, [Hd.i[0], Hd.m[0]], Hd.m, [Hd.m[0], Hd.r[0]], Hd.r, [Hd.r[0], Hd.p[0]], Hd.p, [Hd.w, Hd.p[0]]].forEach(ch => { for (let k = 0; k < ch.length - 1; k++)hand.push(...tl(L(ch[k]), L(ch[k + 1]), .03, .027, 6, 1)) });
        [[-.5, .5], [.5, .5], [.5, 1.8], [-.5, 1.8]].forEach(([x, y]) => { const sx = x < 0 ? 1 : -1, sy = y < 1 ? 1 : -1; hand.push(sg([x, y, Z], [x + sx * .15, y, Z]), sg([x, y, Z], [x, y + sy * .15, Z])) });
        const desk = [...box(0, -.05, -.2, 4.4, .1, 2.8), ...box(-2, -.6, -1.4, .12, 1, .12), ...box(2, -.6, -1.4, .12, 1, .12), ...box(-2, -.6, 1, .12, 1, .12), ...box(2, -.6, 1, .12, 1, .12), ...box(0, 1.3, -1.2, 2.5, 1.4, .1), ...rectV(0, 1.3, -1.14, 2.3, 1.2), ...cyl(0, .35, -1.2, .06, .7, 8, { rings: 2 }), ...box(0, .03, -1.1, .7, .05, .4), ...box(0, .08, .35, 1.6, .05, .5)];
        for (let j = 1; j < 4; j++)desk.push(sg([-.8, .11, .1 + j * .12], [.8, .11, .1 + j * .12])); for (let i = 1; i < 12; i++)desk.push(sg([-.8 + i * .133, .11, .1], [-.8 + i * .133, .11, .6]));
        const wc = [...box(0, 2.1, -1.18, .4, .14, .1), ...cyl(0, 2.1, -1.1, .05, .04, 14, { ax: 'z' }), ...circ(0, 2.1, -1.08, .07, 14, 'z'), ...circ(.14, 2.1, -1.1, .015, 6, 'z'), ...box(0, 2.02, -1.2, .2, .04, .1)];
        const fr = [...rectV(0, 1.2, Z, 2, 1.6)];[[-1, .4], [1, .4], [1, 2], [-1, 2]].forEach(([x, y]) => fr.push(sg([0, 2.1, -1.1], [x, y, Z])));
        const mp2 = []; for (let i = 0; i < 5; i++) { const s = 1.2 - i * .2, x = -2.6 + i * .3; mp2.push(...box(x, 1.3, .2, .06, s, s), ...rectX(x + .04, 1.3, .2, s * .8, s * .8)); if (i) mp2.push(sg([x - .3, 1.3 + (1.2 - (i - 1) * .2) / 2, .2 + (1.2 - (i - 1) * .2) / 2], [x, 1.3 + s / 2, .2 + s / 2]), sg([x - .3, 1.3 - (1.2 - (i - 1) * .2) / 2, .2 - (1.2 - (i - 1) * .2) / 2], [x, 1.3 - s / 2, .2 - s / 2])) } for (let k = 0; k < 7; k++)mp2.push(...circ(-1.2, .8 + k * .14, .2, .04, 8, 'x'));
        const cur = [...rectV(0, 1.3, -1.13, 2.3, 1.2), ...poly([[.3, 1.3, -1.12], [.3, .95, -1.12], [.4, 1.05, -1.12], [.5, .9, -1.12], [.57, .95, -1.12], [.47, 1.1, -1.12], [.6, 1.1, -1.12]], 1), ...rectV(1.05, 1.3, -1.12, .08, 1.1), ...box(1.05, 1.45, -1.11, .08, .3, .02), ...rectV(-.6, 1.65, -1.12, .9, .3), ...textV(-.8, 1.65, -1.11, .6, 3, .07, 3), ...rectV(-.4, 1.0, -1.12, 1, .5)];
        const pc = [sg([-.25, 1.42, Z], [-.1, 1.62, Z]), sg([-.27, 1.4, Z], [-.27, 1.45, Z]), sg([-.08, 1.6, Z], [-.08, 1.65, Z]), ...circ(-.17, 1.52, Z, .1, 12, 'z'), ...circ(-.17, 1.52, Z, .16, 16, 'z', 0, Math.PI)];
        const ms = [...bloft([[1.95, .12, .03, .1], [1.8, .13, .05, .14], [1.6, .13, .05, .15], [1.4, .12, .03, .1]]), sg([1.65, .18, 0], [1.9, .18, 0]), sg([1.78, .18, -.14], [1.78, .18, .14]), ...cyl(1.75, .19, 0, .025, .05, 8, { ax: 'x' }), ...pipe([[1.4, .1, 0], [1, .08, -.5], [.2, .06, -1]], .012, 5, .1)];
        return {
          parts: [
            P('Desk and monitor', 0, desk, [2.1, .3, -1.2], 'A desk setup: monitor, stand and keyboard, with no mouse touch needed for the gesture control.'),
            P('Webcam', 0, wc, [0, 2.45, -1.2], 'A standard webcam on the monitor top is the only sensor; it watches the hand in front of the screen.'),
            P('Hand and 21 landmarks', 1, hand, [.6, 1.9, Z], 'MediaPipe finds 21 landmarks on the hand, wrist to fingertips, in every camera frame.'),
            P('Camera view frustum', 0, fr, [1, .4, Z], 'The webcam sees a pyramid of space; the hand has to stay inside it to be tracked.'),
            P('MediaPipe hand model', 0, mp2, [-2.3, 2, .2], 'A small neural network turns each camera frame into hand landmark positions, on the PC.'),
            P('Pinch distance', 0, pc, [-.5, 1.9, Z], 'The distance between thumb tip and index tip decides a click or a scroll.'),
            P('On-screen cursor and scroll', 1, cur, [.3, 1.9, -1.12], 'The cursor, clicks and scroll bar on the screen follow the hand with no physical mouse.'),
            P('PyAutoGUI bridge and mouse', 0, ms, [1.7, .45, 0], 'PyAutoGUI sends the computed moves, clicks and scrolls to the operating system as mouse input.')],
          flows: [{ pts: [[0, 2.1, -1.1], [0, 1.4, Z]], sp: .3, n: 3 }, { pts: [[-.5, 1.3, Z], [-1.2, 1.3, .5], [-2, 1.3, .2]], sp: .25, n: 3 }, { pts: [[-2.4, 1.3, .2], [-1.5, 2.4, -.6], [.3, 1.2, -1.1]], sp: .2, n: 3, hot: 1 }],
          rings: [{ c: [-.17, 1.52, Z], r0: .1, r1: .5, per: 1.8, ax: 'z' }, { c: [.3, 1.2, -1.1], r0: .1, r1: .5, per: 2.2, ax: 'z' }]
        }
      }
    };

    /* ---------- BONUS 3 · ESP8266 Wristwatch ---------- */
    M.watch = {
      title: 'ESP8266 Wristwatch', desc: 'A horizontal smartwatch with a clear case: an ESP8266 board, a small OLED, a LiPo cell, USB-C charging and a strap that runs top and bottom.', r: 3.9, ctr: [0, 0, 0], yaw: .3, pit: .22, build() {
        const cs = [...box(0, 0, 0, 3.0, 1.9, .5), ...box(0, 0, 0, 2.8, 1.7, .4), ...box(0, 0, .26, 2.96, 1.86, .03), ...cyl(-1.5, .4, .05, .09, .2, 12, { ax: 'x' }), ...circ(-1.6, .4, .05, .06, 10, 'x'), ...cyl(-1.5, -.3, -.05, .06, .2, 10, { ax: 'x' })];
        [[-1.35, .8], [1.35, .8], [-1.35, -.8], [1.35, -.8]].forEach(([x, y]) => cs.push(...circ(x, y, .27, .05, 8, 'z')));
        const ol = [...box(.55, 0, .3, 1.9, 1.45, .04), ...rectV(.55, 0, .33, 1.7, 1.25), ...textV(.55, .2, .34, 1.1, 1, .1, 1), ...textV(.55, -.1, .34, .8, 1, .08, 5), sg([-.3, .52, .34], [1.4, .52, .34]), ...box(1.2, .6, .34, .25, .1, .02), sg([-.3, -.25, .34], [1.4, -.25, .34])];
        for (const x of [-.1, .3, .7, 1.1]) ol.push(...circ(x, -.42, .34, .07, 8, 'z'));
        const es = [...box(-.85, 0, 0, .8, 1.5, .06), ...box(-.85, .3, .07, .55, .5, .1), ...box(-.85, .3, .13, .4, .3, .02), ...box(-.85, .6, .07, .55, .06, .1), ...pins(-1.2, .03, -.6, 9, 0, .13, .06), ...pins(-.5, .03, -.6, 9, 0, .13, .06), ...box(-.6, .07, -.3, .22, .1, .22), ...box(-.6, .07, .25, .22, .1, .22), ...cyl(-.55, -.45, .05, .13, .05, 12, { ax: 'z' })];
        const bt = [...box(.35, 0, -.12, 2.3, 1.45, .14), ...box(.35, 0, -.12, 2.2, 1.35, .14), ...box(-.5, 0, -.12, .6, .3, .14)];
        const usb = [...box(-1.45, -.55, 0, .15, .2, .26), ...box(-1.5, -.55, 0, .03, .14, .2), ...pipe([[-1.37, -.55, 0], [-1.1, -.55, -.1], [-.85, -.1, .05]], .012, 5, .1)];
        const imu = [...box(-.2, -.5, .1, .25, .2, .08), ...circ(-.2, -.5, .15, .05, 6, 'z'), ...pins(-.3, -.55, .14, 3, .1, 0, .04)];
        const vib = [...cyl(.2, -.8, .05, .12, .12, 12, { ax: 'z' }), ...circ(.2, -.8, .11, .05, 8, 'z')];
        const st = [...box(0, 2.0, -.02, 1.3, 2.1, .06), ...box(0, -2.0, -.02, 1.3, 2.1, .06)];
        for (let i = 0; i < 4; i++) { st.push(sg([-.6, 1.25 + i * .45, .04], [.6, 1.5 + i * .45, .04]), sg([-.6, -2.75 + i * .45, .04], [.6, -2.5 + i * .45, .04]), ...circ(0, -2.5 + i * .25, .04, .04, 6, 'z')) }
        st.push(...box(0, 2.85, .05, 1.6, .3, .1), ...rectV(0, 2.85, .08, 1.4, .22));
        const back = [...box(0, 0, -.27, 2.9, 1.8, .04), ...circ(.2, 0, -.3, .4, 24, 'z'), ...circ(.2, 0, -.3, .25, 18, 'z'), ...circ(-1.2, .8, -.3, .05, 8, 'z')];
        const data = [[-.85, .3, .1], [-.25, .2, .2], [.55, .2, .34]], power = [[-1.5, -.55, 0], [-.85, -.1, .05], [.35, -.1, -.12]];
        return {
          parts: [
            P('Case and buttons', 0, cs, [1.4, .9, .25], 'A clear rectangular case holds the stack, with a side button and corner screws.'),
            P('OLED display', 1, ol, [.55, .2, .34], 'The small OLED shows the time, date, battery and a row of notification icons.'),
            P('ESP8266 module and PCB', 1, es, [-.85, .6, .1], 'The ESP8266 runs the watch firmware, keeps time over Wi-Fi and drives the display.'),
            P('LiPo battery', 0, bt, [1.0, -.7, -.12], 'A flat LiPo cell powers the whole watch for a day or more.'),
            P('USB-C charger board', 0, usb, [-1.5, -.55, 0], 'A charger board takes power from a USB-C cable and charges the battery safely.'),
            P('IMU motion sensor', 0, imu, [-.2, -.5, .15], 'An accelerometer and gyro detect wrist raises and steps.'),
            P('Vibration motor', 0, vib, [.2, -.8, .11], 'A tiny eccentric motor buzzes the wrist for alerts.'),
            P('Strap and buckle', 0, st, [0, 3.0, 0], 'A strap runs over the top and bottom of the case, closed by a buckle.'),
            P('Back cover and sensor', 0, back, [-1.2, .8, -.3], 'The back plate holds the charging pads and a skin-contact sensor ring.')],
          flows: [{ pts: data, sp: .3, n: 3, hot: 1 }, { pts: power, sp: .2, n: 2 }],
          rings: [{ c: [-.85, .3, .1], r0: .2, r1: 1, per: 2.2, ax: 'z' }]
        }
      }
    };

    const wrap2 = (k, f) => { const b = M[k].build; M[k].build = () => { const r = b(); f(r); return r } };
    wrap2('gesture', r => {
      const cbl = [...pipe([[0, 2.05, -1.15], [0, 1.6, -.6], [0, 1.0, -.1]], .012, 5, .15)];
      r.parts.push(P('USB cable to PC', 0, cbl, [0, 1.6, -.6], 'A USB cable carries the raw camera stream from the webcam into the PC.'));
      const hub = [...box(1.6, .2, .4, .3, .06, .2), ...circ(1.68, .24, .47, .02, 6, 'z'), ...circ(1.52, .24, .47, .02, 6, 'z'), ...pipe([[1.6, .23, .5], [1.5, .4, .6]], .01, 4, .08)];
      r.parts.push(P('USB hub', 0, hub, [1.6, .3, .5], 'A small hub keeps the webcam and keyboard connected over one port.'));
      const kb = [...box(.2, .07, .4, 1.4, .04, .45)]; for (let i = 0; i < 10; i++)for (let j = 0; j < 4; j++)kb.push(...rect(-.4 + i * .15, .1, .25 + j * .1, .1, .07));
      r.parts.push(P('Keyboard', 0, kb, [.2, .15, .6], 'The keyboard stays for typing; gestures replace the mouse, not the keys.'));
      const nails = []; const tips = [[-.1, 1.62], [-.1, 1.3], [.05, 1.56], [.2, 1.46], [.34, 1.28]]; tips.forEach(([x, y]) => nails.push(...circ(x, y, .82, .015, 6, 'z')));
      r.parts.push(P('Fingertip markers', 1, nails, [0, 1.65, .82], 'Each fingertip is a tracked landmark the model watches for a pinch or a swipe.'));
    });
    wrap2('watch', r => {
      const sp = [...cyl(-.55, -.5, .08, .08, .04, 16, { ax: 'z' })]; for (let i = 1; i < 5; i++)sp.push(...circ(-.55, -.5, .08 + i * .008, .08 - i * .012, 10, 'z'));
      r.parts.push(P('Speaker', 0, sp, [-.55, -.5, .08], 'A tiny speaker on the back gives the watch an audible alert alongside the vibration motor.'));
      const xt = [...box(-.65, .75, .1, .1, .06, .05), ...pins(-.65, .72, .08, 2, .1, 0, .03)];
      r.parts.push(P('Crystal oscillator', 0, xt, [-.65, .8, .1], 'A crystal oscillator keeps the ESP8266 clock accurate for timekeeping.'));
      const btn = [...cyl(1.55, .5, .1, .04, .12, 10, { ax: 'x' }), ...cyl(1.55, -.5, .1, .04, .12, 10, { ax: 'x' }), ...cyl(1.55, 0, .1, .04, .18, 10, { ax: 'x' })];
      r.parts.push(P('Side buttons', 0, btn, [1.55, .5, .1], 'Three side buttons select modes, confirm and scroll through watch faces.'));
      const ant = [...pipe([[-1.3, .5, .05], [-1.55, .75, .05], [-1.35, .95, .05]], .012, 5, .1)];
      r.parts.push(P('Wi-Fi antenna trace', 0, ant, [-1.45, .85, .05], 'A printed antenna trace keeps the ESP8266 synced to network time over Wi-Fi.'));
      const wv = []; for (let r2 = 0; r2 < 2; r2++)for (let i = 0; i < 10; i++) { const y0 = 1.2 + r2 * 2.05, x0 = -.6 + i * .13; wv.push(sg([x0, y0, .045], [x0 + .07, y0 + (i % 2 ? .06 : -.06), .045])) }
      r.parts.push(P('Strap weave texture', 0, wv, [0, 2.9, .045], 'A woven texture on the strap adds grip and the look of ballistic nylon.'));
      const sc = [];[[-1.3, .78], [1.3, .78], [-1.3, -.78], [1.3, -.78]].forEach(([x, y]) => sc.push(...cyl(x, y, .27, .025, .08, 8, { ax: 'z' })));
      r.parts.push(P('Corner screws', 0, sc, [1.3, .78, .27], 'Four corner screws clamp the clear front and back shells to the frame.'));
    });
    /* ---- renderer ---- */

    const sourceModels = M, adapted = {};
    Object.entries(sourceModels).forEach(([sourceKey, entry]) => {
      const key = sourceKey === 'grow' ? 'pie' : sourceKey;
      adapted[key] = () => {
        const data = entry.build(), ctr = entry.ctr || [0, 0, 0];
        if (sourceKey === 'nutri') {
          const fertilizer = [...box(3.15, 1.65, 1.15, 1.3, 1.2, .08), ...rectV(3.15, 1.65, 1.2, 1.2, 1.1), ...textV(3.15, 1.98, 1.21, .9, 3, .12, 31)];
          [[2.85, 1.42, .58], [3.12, 1.42, .76], [3.39, 1.42, .48]].forEach(([x, y, w]) => fertilizer.push(...box(x + w / 2, y, 1.22, w, .08, .02)));
          const yieldPlan = [...dial(3.15, 2.72, -1.2, .46, 18, 'z'), ...needle(3.15, 2.72, -1.2, .36, 5.1), ...circ(3.15, 2.72, -1.2, .08, 10, 'z'), ...rectV(3.15, 2.08, -1.19, 1.15, .22), ...textV(3.15, 2.08, -1.18, .9, 1, .1, 12)];
          const actions = [...box(3.15, .72, -1.0, 1.35, 1.08, .08), ...rectV(3.15, .72, -.95, 1.25, .98)];
          for (let i = 0; i < 3; i++) { const y = 1.02 - i * .25; actions.push(...rectV(2.72, y, -.94, .1, .1), ...textV(3.2, y, -.93, .9, 1, .1, 44 + i)); }
          const advisor = data.parts.find(p => p.n === 'Decision-tree model');
          if (advisor) advisor.n = 'Crop + soil-health advisor';
          data.parts.push(P('Fertilizer plan · NPK + soil needs', 0, fertilizer), P('Yield prediction · harvest outlook', 1, yieldPlan), P('Recommended next field actions', 1, actions));
          data.flows = data.flows || [];
          data.flows.push({ pts: [[.5, 2.9, -1.3], [1.6, 3.05, -1.2], [3.15, 2.72, -1.2]], sp: .2, n: 2, hot: 1 }, { pts: [[0, 2.5, -1.3], [1.2, 2.15, -.8], [2.1, 1.65, .2], [3.15, 1.65, 1.15]], sp: .18, n: 2 }, { pts: [[-.4, 2.6, -1.3], [-1.3, 2.85, -.6], [1, 1.8, -.4], [3.15, .72, -1]], sp: .16, n: 2, hot: 1 });
          data.rings = data.rings || [];
          data.rings.push({ c: [3.15, 2.72, -1.2], r0: .48, r1: .95, per: 2.8, ax: 'z' });
        }
        const parts = (data.parts || []).map(p => {
          let x = 0, y = 0, z = 0, n = p.s.length;
          p.s.forEach(q => { x += q[0] + q[3]; y += q[1] + q[4]; z += q[2] + q[5] });
          const anchor = [x / (2 * n || 1), y / (2 * n || 1), z / (2 * n || 1)];
          const d = [anchor[0] - ctr[0], anchor[1] - ctr[1] + .4, anchor[2] - ctr[2]], len = Math.hypot(...d) || 1;
          const exMult = sourceKey === 'rover' ? 1.6 : 1;
          return { n: p.n, c: (p.hot ?? p.c) ? 1 : 0, s: p.s, a: anchor, e: d.map(v => v / len * 1.1 * exMult), x: p.x || '' };
        });
        return {
          r: sourceKey === 'nutri' ? 4.15 : entry.r, ctr, cam: { yaw: entry.yaw, pit: entry.pit }, parts,
          flows: (data.flows || []).map(f => ({ ...f, c: f.c == null ? (f.hot ? 1 : 0) : f.c })),
          rings: (data.rings || []).map(r => ({ ...r, ax: r.ax || 'y' }))
        };
      };
    });
    return adapted;
  })();

  const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const view = (cv, M0, o = {}) => {
    const GL = o.glow ?? 1, g = cv.getContext('2d'), acc = hexRgb(o.acc || '#ff5a36'), RM = matchMedia('(prefers-reduced-motion:reduce)').matches, R = M0.r || 3, ctr = M0.ctr || [0, 0, 0], parts = M0.parts;
    let W = 1, H = 1, dpr = 1, yaw = M0.cam.yaw, pit = M0.cam.pit, yawT = yaw, pitT = pit, vy = 0, vp = 0, ex = o.explode || 0, exT = ex, hoverEx = 0, hl = -1, drag = false, moved = 0, lx = 0, ly = 0, run = false, raf = 0, last = 0, t = 0, cx = 0, cy = 0, U = 1, tags = [], fitX = 0, fitY = 0, fitU = 1, fitClock = 0;
    const smooth = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x) };
    const fitModel = () => { let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity; const c = Math.cos(yaw), s = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), perspective = R * 3.4; for (const part of parts) for (const seg of part.s || []) { for (let j = 0; j < 6; j += 3) { const x = seg[j] + (part.e?.[0] || 0) * ex - ctr[0], y = seg[j + 1] + (part.e?.[1] || 0) * ex - ctr[1], z = seg[j + 2] + (part.e?.[2] || 0) * ex - ctr[2], x1 = x * c + z * s, z1 = -x * s + z * c, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, k = perspective / (perspective - z2), px = x1 * k, py = -y2 * k; if (Number.isFinite(px) && Number.isFinite(py)) { minX = Math.min(minX, px); maxX = Math.max(maxX, px); minY = Math.min(minY, py); maxY = Math.max(maxY, py) } } } if (!Number.isFinite(minX)) return; const spanX = Math.max(.1, maxX - minX), spanY = Math.max(.1, maxY - minY); fitU = Math.min(W * .78 / spanX, H * .58 / spanY); fitU = Math.max(1, Math.min(fitU, Math.min(W, H) * .3)); fitX = -(minX + maxX) * .5 * fitU; fitY = -(minY + maxY) * .5 * fitU };
    const size = () => { dpr = Math.min(o.dpr || 2, devicePixelRatio || 1); const b = cv.getBoundingClientRect(); W = b.width || 300; H = b.height || 200; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0); fitModel() };
    const prj = (x, y, z) => { x -= ctr[0]; y -= ctr[1]; z -= ctr[2]; const c = Math.cos(yaw), s = Math.sin(yaw), x1 = x * c + z * s, z1 = -x * s + z * c, cp = Math.cos(pit), sp = Math.sin(pit), y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, k = R * 3.4 / (R * 3.4 - z2); return [cx + x1 * U * k, cy - y2 * U * k, z2] };
    const col = (rgb, a, mix = 0) => `rgba(${rgb.map(v => v + (255 - v) * mix | 0).join(',')},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
    const WH = [245, 245, 242];
    const draw = (segs, off, rgb, a, lw) => {
      const B = [new Path2D(), new Path2D(), new Path2D()], zr = R * .28; for (let i = 0; i < segs.length; i++) { const s = segs[i], A = prj(s[0] + off[0], s[1] + off[1], s[2] + off[2]), C = prj(s[3] + off[0], s[4] + off[1], s[5] + off[2]), z = (A[2] + C[2]) / 2, b = z < -zr ? 0 : z < zr ? 1 : 2; B[b].moveTo(A[0], A[1]); B[b].lineTo(C[0], C[1]) }
      g.lineWidth = .7 * lw; g.strokeStyle = col(rgb, .2 * a); g.stroke(B[0]); g.lineWidth = .9 * lw; g.strokeStyle = col(rgb, .45 * a); g.stroke(B[1]); g.lineWidth = 3.2 * lw; g.strokeStyle = col(rgb, .05 * a * GL); g.stroke(B[1]);
      g.lineWidth = 7 * lw; g.strokeStyle = col(rgb, .045 * a * GL); g.stroke(B[2]); g.lineWidth = 3.4 * lw; g.strokeStyle = col(rgb, .13 * a * GL); g.stroke(B[2]); g.lineWidth = 1.15 * lw; g.strokeStyle = col(rgb, (.62 + .33 * GL) * a, .2); g.stroke(B[2])
    };
    const polyAt = (pts, u) => { let L = 0; const ls = []; for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); ls.push(d); L += d } let q = u * L; for (let i = 0; i < ls.length; i++) { if (q <= ls[i] || i === ls.length - 1) return lp(pts[i], pts[i + 1], Math.min(1, q / (ls[i] || 1))); q -= ls[i] } return pts[0] };
    const frame = ms => {
      if (!run) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; if (!RM) t += dt;
      if (!drag && !RM) {
        yawT += (o.spin ?? .12) * dt + vy;
        pitT = Math.max(-.2, Math.min(1.25, pitT + vp));
        const dec = Math.exp(-dt * 6.5);
        vy *= dec; vp *= dec;
      }
      const rotK = 1 - Math.exp(-dt * 12);
      yaw += (yawT - yaw) * rotK;
      pit += (pitT - pit) * rotK;
      const targetEx = Math.max(exT, hoverEx); ex += (targetEx - ex) * (1 - Math.exp(-dt * 5.5));
      if (ms - fitClock > 160) { fitModel(); fitClock = ms }
      cx = W * .5 + fitX; cy = H * (o.cy ?? .52) + fitY; U = fitU * (o.zoom || 1); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
      const hg = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * .62); hg.addColorStop(0, col(acc, .2 * GL)); hg.addColorStop(.5, col(acc, .06 * GL)); hg.addColorStop(1, col(acc, 0)); g.fillStyle = hg; if (o.wash !== false) g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
      const fy = (M0.floor ?? 0);[.5, .8, 1.05].forEach((k, i) => { g.beginPath(); for (let j = 0; j <= 72; j++) { const a = j / 72 * T, p = prj(ctr[0] + Math.cos(a) * R * k, fy - .05 - ex * .2, ctr[2] + Math.sin(a) * R * k); j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]) } g.lineWidth = .8; g.strokeStyle = col(WH, .1 - i * .025); g.stroke() });
      g.beginPath(); for (let j = 0; j < 24; j++) { const a = j / 24 * T + t * .05, p = prj(ctr[0] + Math.cos(a) * R * 1.05, fy - .05 - ex * .2, ctr[2] + Math.sin(a) * R * 1.05), q = prj(ctr[0] + Math.cos(a) * R * 1.14, fy - .05 - ex * .2, ctr[2] + Math.sin(a) * R * 1.14); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]) } g.lineWidth = 1; g.strokeStyle = col(WH, .18); g.stroke();
      const dim = hl >= 0; parts.forEach((p, i) => { const climbing = p.n === 'Hunter climbing the rank stairs', cycle = t % 14, progress = cycle < 9 ? smooth(cycle / 9) : 1, fade = climbing && cycle > 11 ? 1 - smooth((cycle - 11) / 3) : 1, off = [p.e[0] * ex + (climbing ? progress * 1.95 : 0), p.e[1] * ex + (climbing ? progress * 1.02 + Math.sin(t * 7) * .035 : 0), p.e[2] * ex], on = !dim || hl === i; draw(p.s, off, p.c || hl === i ? acc : WH, (on ? 1 : .28) * fade * (o.bright || 1), hl === i ? 1.35 : 1) });
      (M0.flows || []).forEach(f => { for (let k = 0; k < f.n; k++) { const u = ((t * f.sp + k / f.n) % 1); for (let q = 0; q < 6; q++) { const uu = ((u - q * .012) + 1) % 1, p = polyAt(f.pts, uu), s = prj(p[0], p[1] + ex * .15, p[2]); g.fillStyle = col(f.c ? acc : WH, (1 - q / 6) * .7, q ? 0 : .5); g.beginPath(); g.arc(s[0], s[1], q ? 1.6 - q * .15 : 2.4, 0, T); g.fill() } const p = polyAt(f.pts, u), s = prj(p[0], p[1] + ex * .15, p[2]), gr = g.createRadialGradient(s[0], s[1], 0, s[0], s[1], 9); gr.addColorStop(0, col(f.c ? acc : WH, .5 * GL)); gr.addColorStop(1, col(f.c ? acc : WH, 0)); g.fillStyle = gr; g.fillRect(s[0] - 9, s[1] - 9, 18, 18) } });
      (M0.rings || []).forEach(r => { for (let k = 0; k < 3; k++) { const u = ((t / r.per) + k / 3) % 1, rad = r.r0 + (r.r1 - r.r0) * u; g.beginPath(); for (let j = 0; j <= 48; j++) { const a = j / 48 * T, q = mp(r.ax, r.c[0], r.c[1] + ex * .15, r.c[2], Math.cos(a) * rad, 0, Math.sin(a) * rad), s = prj(q[0], q[1], q[2]); j ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]) } g.lineWidth = 2.4; g.strokeStyle = col(acc, (1 - u) * .18 * GL); g.stroke(); g.lineWidth = 1; g.strokeStyle = col(acc, (1 - u) * .85, .2); g.stroke() } });
      g.globalCompositeOperation = 'source-over'; tags = [];
      if (o.tags) { g.font = '600 10px "JetBrains Mono",monospace'; g.textAlign = 'center'; parts.forEach((p, i) => { if (!p.a) return; const off = [p.e[0] * ex, p.e[1] * ex, p.e[2] * ex], s = prj(p.a[0] + off[0], p.a[1] + off[1], p.a[2] + off[2]); let dx = s[0] - cx, dy = s[1] - cy, l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; const d = 30 + (i % 3) * 12; let lx2 = s[0] + dx * d, ly2 = s[1] + dy * d; lx2 = Math.max(16, Math.min(W - 16, lx2)); ly2 = Math.max(16, Math.min(H - 16, ly2)); const a = Math.atan2(s[1] - ly2, s[0] - lx2), on = hl === i; g.strokeStyle = col(on ? acc : WH, on ? .95 : .38); g.lineWidth = 1; g.beginPath(); g.moveTo(lx2 + Math.cos(a) * 9, ly2 + Math.sin(a) * 9); g.lineTo(s[0], s[1]); g.stroke(); g.fillStyle = col(on ? acc : WH, on ? 1 : .6); g.beginPath(); g.arc(s[0], s[1], 2.2, 0, T); g.fill(); g.fillStyle = on ? col(acc, 1) : 'rgba(8,9,9,.88)'; g.strokeStyle = col(p.c || on ? acc : WH, on ? 1 : .7); g.beginPath(); g.arc(lx2, ly2, 9, 0, T); g.fill(); g.stroke(); g.fillStyle = on ? '#080909' : '#fff'; g.fillText(String(i + 1), lx2, ly2 + 3.5); tags.push([lx2, ly2, i]) }) }
    };
    const start = () => { if (run) return; run = true; last = performance.now(); raf = requestAnimationFrame(frame) }, stop = () => { run = false; cancelAnimationFrame(raf) };
    size(); const ro = new ResizeObserver(() => size()); ro.observe(cv);
    if (o.interactive) { cv.style.touchAction = 'none'; cv.addEventListener('pointerdown', e => { drag = true; moved = 0; vy = 0; vp = 0; lx = e.clientX; ly = e.clientY; cv.setPointerCapture(e.pointerId) }); cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - lx, dy = e.clientY - ly; moved += Math.abs(dx) + Math.abs(dy); vy = dx * .009; vp = dy * .007; yawT += vy; pitT = Math.max(-.2, Math.min(1.25, pitT + vp)); fitModel(); lx = e.clientX; ly = e.clientY }); cv.addEventListener('pointerup', e => { drag = false; if (moved < 5 && o.onPick) { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, h = tags.find(q => Math.hypot(q[0] - x, q[1] - y) < 13); o.onPick(h ? h[2] : -1) } }) }
    return { start, stop, destroy: () => { stop(); ro.disconnect() }, explode: v => { exT = v }, hl: i => { hl = i }, resize: size, get ex() { return exT }, parts }
  };
  return { M, view }
})();

let __geoCache = null, __geoPromise = null;
const loadGeo = () => __geoCache ? Promise.resolve(__geoCache) : (__geoPromise || (__geoPromise = fetch('assets/world-geo.json').then(r => { if (!r.ok) throw new Error('geo'); return r.json(); }).then(g => (__geoCache = g))));

/* dom & geometry helpers */
const dec = (a, q) => a.map(l => { const o = []; let X = l[0], Y = l[1]; o.push([X / q, Y / q]); for (let i = 2; i < l.length; i += 2) { X += l[i]; Y += l[i + 1]; o.push([X / q, Y / q]) } return o });
const $ = (s, r = document) => [...r.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));


/* blueprint map */
(() => {
  const mp = $('#map')[0], c = $('#mc')[0], x = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), xy = $('#mxy')[0]; let W = 1, H = 1, run = false, anim = null;
  const my = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI, iy = m => (2 * Math.atan(Math.exp(m * Math.PI / 180)) - Math.PI / 2) * 180 / Math.PI;
  const prj = ls => dec(ls, 1000).map(l => l.map(([a, b]) => [a, my(b)])); let CO = [], BD = [], RV = [], geoReady = false; const ensureMapGeo = () => geoReady ? Promise.resolve() : loadGeo().then(GEO => { CO = prj(GEO.c); BD = prj(GEO.b); RV = prj(GEO.r); geoReady = true; }).catch(() => {});
  const HOME = [74.9925, 13.215], V = { lon: 78.5, my: my(15.5), k: 20 };
  const CITIES = [['Mumbai', 19.08, 72.88, 1], ['Goa', 15.5, 73.83, 2], ['Karwar', 14.81, 74.13, 3], ['Udupi', 13.34, 74.75, 3], ['Kannur', 11.87, 75.37, 3], ['Kozhikode', 11.26, 75.78, 2], ['Kochi', 9.93, 76.27, 1], ['Thiruvananthapuram', 8.52, 76.94, 2], ['Kanyakumari', 8.08, 77.54, 3], ['Chennai', 13.08, 80.27, 1], ['Bengaluru', 12.97, 77.59, 1], ['Mysuru', 12.3, 76.65, 2], ['Colombo', 6.93, 79.86, 1], ['Hyderabad', 17.38, 78.48, 1], ['Surat', 21.17, 72.83, 2], ['Kolkata', 22.57, 88.37, 1], ['Visakhapatnam', 17.69, 83.22, 2], ['Moodbidri · MITE', 13.06, 74.99, 4], ['Surathkal', 13.0, 74.79, 4]];
  const rs = () => { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0) }; addEventListener('resize', () => { if (run) rs() });
  const kmin = () => Math.min(W, H) / 34, KMAX = 150000;
  const trace = (ls, k, sx, sy, st) => { const M = k < 200 ? 1e9 : 500; x.beginPath(); for (const l of ls) { let pen = false; for (let i = 0; i < l.length; i += st) { const p = l[i], X = sx(p[0]), Y = sy(p[1]); if (X < -M || X > W + M || Y < -M || Y > H + M) { pen = false; continue } if (pen) x.lineTo(X, Y); else { x.moveTo(X, Y); pen = true } } } };

  /* ---- street layer: real OpenStreetMap roads for Karkala ---- */
  const CLS = { motorway: 0, motorway_link: 0, trunk: 0, trunk_link: 0, primary: 1, primary_link: 1, secondary: 2, secondary_link: 2, tertiary: 3, tertiary_link: 3, unclassified: 4, residential: 4, living_street: 4 };
  let ST = null, stState = 'idle', stMsg = '', STLABELS = new Map(); const SW = [4.4, 3.7, 3.1, 2.25, 1.45, .8], SA = [1, .98, .92, .84, .78, .62], ROAD_DARK = ['#ffbd68', '#f5a46d', '#e3edf6', '#c7d7e8', '#aebfd2', '#8da2b8'], ROAD_BLUE = ['#9bcfff', '#81bfff', '#e2f0ff', '#c6dcf7', '#a6c5e8', '#89add8'];
  const stAdd = (c, co, label = '') => { if (co.length < 2) return; if (!ST) ST = [[], [], [], [], [], [], [], []]; const p = new Float32Array(co.length * 2); let a = 1e9, b = 1e9, e = -1e9, d = -1e9; co.forEach(([lo, la], i) => { const m = my(la); p[i * 2] = lo; p[i * 2 + 1] = m; if (lo < a) a = lo; if (lo > e) e = lo; if (m < b) b = m; if (m > d) d = m }); ST[c].push({ p, b: [a, b, e, d] }); if (c < 6 && label && /[A-Za-z0-9]/.test(label)) { const [lon, lat] = co[Math.floor(co.length / 2)], score = (lon - HOME[0]) ** 2 + (lat - HOME[1]) ** 2, old = STLABELS.get(label); if (!old || score < old.score) STLABELS.set(label, { c, lon, lat, label, score }) } };
  const stDecode = (rows, labels = []) => { ST = null; STLABELS = new Map(); rows.forEach(r => { let X = r[1], Y = r[2]; const co = [[X / 1e5, Y / 1e5]]; for (let i = 3; i < r.length; i += 2) { X += r[i]; Y += r[i + 1]; co.push([X / 1e5, Y / 1e5]) } stAdd(r[0], co) }); labels.forEach(([c, lon, lat, label]) => STLABELS.set(label, { c, lon, lat, label })) };
  const OVP = ['https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter'], BB = [13.12, 74.89, 13.31, 75.10], MAJ = 'motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link', MIN = 'unclassified|residential|living_street';
  const ovq = (hw, b) => '[out:json][timeout:90];way["highway"~"^(' + hw + ')$"](' + b.join(',') + ');out geom;';
  const ovGet = async (hw, b) => {
    const key = 'https://rs-map.invalid/' + hw.length + '/' + b.join(','); let cache = null; try { if (typeof caches !== 'undefined') { cache = await caches.open('rs-map-v1'); const hit = await cache.match(key); if (hit) return await hit.json() } } catch (e) { }
    let err; for (const base of OVP) { try { const r = await fetch(base + '?data=' + encodeURIComponent(ovq(hw, b))); if (!r.ok) throw new Error('HTTP ' + r.status); const t = await r.text(), j = JSON.parse(t); try { if (cache) await cache.put(key, new Response(t)) } catch (e) { } return j } catch (e) { err = e } } throw err
  };
  const ovAdd = j => (j.elements || []).forEach(w => { if (w.type !== 'way' || !w.geometry || !w.tags) return; const c = CLS[w.tags.highway]; if (c == null) return; const label = [w.tags.ref, w.tags['name:en'] || w.tags.name].filter(Boolean).join(' · '); stAdd(c, w.geometry.map(q => [q.lon, q.lat]), label) });
  let stBusy = false;
  const loadStreets = async () => {
    if (stBusy || stState === 'ready') return; stBusy = true; stState = 'loading'; stMsg = 'LOADING STREET NETWORK…';
    try { const r = await fetch('assets/karkala-streets.json'); if (r.ok) { const j = await r.json(); stDecode(j.w, j.l || []); stState = 'ready'; stBusy = false; return } } catch (e) { }
    try {
      const tiles = [[MAJ, BB]]; const [s, w, n, e] = BB; for (let i = 0; i < 3; i++)for (let j = 0; j < 2; j++)tiles.push([MIN, [+(s + (n - s) * j / 2).toFixed(4), +(w + (e - w) * i / 3).toFixed(4), +(s + (n - s) * (j + 1) / 2).toFixed(4), +(w + (e - w) * (i + 1) / 3).toFixed(4)]]);
      let ok = 0; for (let t = 0; t < tiles.length; t++) { stMsg = 'LOADING STREETS FROM OPENSTREETMAP ' + (t + 1) + ' / ' + tiles.length; try { ovAdd(await ovGet(...tiles[t])); ok++ } catch (e) { } }
      if (!ok) throw new Error('none'); stState = 'ready'
    } catch (e) { stState = 'error'; stMsg = 'STREET DATA UNAVAILABLE · CHECK NETWORK' } stBusy = false
  };
  let exSt = 'idle'; const loadExtra = async () => {
    if (exSt !== 'idle' || stState !== 'ready') return; exSt = 'loading'; const [s, w, n, e] = BB;
    for (let i = 0; i < 3; i++)for (let q = 0; q < 2; q++) {
      const b = [+(s + (n - s) * q / 2).toFixed(4), +(w + (e - w) * i / 3).toFixed(4), +(s + (n - s) * (q + 1) / 2).toFixed(4), +(w + (e - w) * (i + 1) / 3).toFixed(4)].join(',');
      const ql = '[out:json][timeout:90];(way["highway"~"^(service|track|path|footway|pedestrian|steps|cycleway)$"](' + b + ');way["waterway"~"^(river|stream|canal)$"](' + b + ');way["natural"="water"](' + b + ');way["railway"~"^(rail|light_rail)$"](' + b + '););out geom;';
      for (const base of OVP) { try { const r = await fetch(base + '?data=' + encodeURIComponent(ql)); if (!r.ok) throw 0; const jj = await r.json(); (jj.elements || []).forEach(wy => { if (wy.type !== 'way' || !wy.geometry || !wy.tags) return; const t = wy.tags, cl = t.railway ? 7 : (t.waterway || t.natural === 'water') ? 6 : t.highway ? 5 : -1, label = [t.ref, t['name:en'] || t.name].filter(Boolean).join(' · '); if (cl > 0) stAdd(cl, wy.geometry.map(p => [p.lon, p.lat]), label) }); break } catch (err) { } }
    }
    exSt = 'done'
  };
  const streets = (k, sx, sy, a, bp) => {
    const maxc = k < 6000 ? 1 : k < 10000 ? 2 : k < 16000 ? 3 : k < 26000 ? 4 : 5, u = clamp(Math.pow(k / 16000, .3), .75, 2.2), st = k < 9000 ? 2 : 1, colors = bp ? ROAD_BLUE : ROAD_DARK; x.lineCap = 'round'; x.lineJoin = 'round';
    for (let c = maxc; c >= 0; c--) {
      const L = ST[c]; if (!L.length) continue; x.beginPath(); for (const w of L) { const b = w.b, X0 = sx(b[0]), X1 = sx(b[2]), Y0 = sy(b[3]), Y1 = sy(b[1]); if (X1 < 0 || X0 > W || Y1 < 0 || Y0 > H) continue; const p = w.p, n = p.length; x.moveTo(sx(p[0]), sy(p[1])); for (let i = 2; i < n; i += 2 * st)x.lineTo(sx(p[i]), sy(p[i + 1])); if (st > 1) x.lineTo(sx(p[n - 2]), sy(p[n - 1])) }
      x.strokeStyle = bp ? 'rgba(10,47,92,.88)' : 'rgba(0,0,0,.82)'; x.globalAlpha = SA[c] * a; x.lineWidth = SW[c] * u + 2; x.stroke(); x.strokeStyle = colors[c]; x.lineWidth = SW[c] * u; x.stroke()
    } x.globalAlpha = 1
  };
  const pathOf = (L, sx, sy, st) => { x.beginPath(); for (const w of L) { const b = w.b; if (sx(b[2]) < 0 || sx(b[0]) > W || sy(b[1]) < 0 || sy(b[3]) > H) continue; const p = w.p, n = p.length; x.moveTo(sx(p[0]), sy(p[1])); for (let i = 2; i < n; i += 2 * st)x.lineTo(sx(p[i]), sy(p[i + 1])); if (st > 1) x.lineTo(sx(p[n - 2]), sy(p[n - 1])) } };
  const extras = (k, sx, sy, a, bp) => {
    if (!ST) return; const st = k < 9000 ? 2 : 1, W6 = ST[6], R7 = ST[7]; x.lineCap = 'round'; x.lineJoin = 'round';
    if (W6.length) { pathOf(W6, sx, sy, st); x.strokeStyle = bp ? 'rgba(155,207,255,.16)' : 'rgba(63,200,168,.12)'; x.lineWidth = 6; x.globalAlpha = a; x.stroke(); x.strokeStyle = bp ? '#9bcfff' : '#3fc8a8'; x.lineWidth = 1.1; x.globalAlpha = .75 * a; x.stroke() }
    if (R7.length && k > 2500) { pathOf(R7, sx, sy, st); x.setLineDash([7, 5]); x.strokeStyle = '#d9d9d9'; x.lineWidth = 1.3; x.globalAlpha = .7 * a; x.stroke(); x.setLineDash([]) } x.globalAlpha = 1
  };
  const ARC = [['Mumbai', 19.08, 72.88], ['Bengaluru', 12.97, 77.59], ['Goa', 15.5, 73.83], ['Kochi', 9.93, 76.27], ['Hyderabad', 17.38, 78.48], ['Chennai', 13.08, 80.27]];
  const hud = (ms, k, sx, sy, bp) => {
    const t = ms / 1000, hx = sx(HOME[0]), hy = sy(my(HOME[1])), pk = k / (111.32 * Math.cos(HOME[1] * Math.PI / 180)), A = bp ? '120,190,255' : '255,154,31';
    x.save(); x.lineWidth = 1; x.font = '9px "JetBrains Mono",monospace'; x.textAlign = 'left';
    if (k > 1200) [1, 2, 5, 10, 25, 50, 100].forEach(km => {
      const r = km * pk; if (r < 46 || r > Math.max(W, H) * 1.2) return; x.setLineDash([2, 6]); x.strokeStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.arc(hx, hy, r, 0, 7); x.stroke(); x.setLineDash([]);
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, l = i % 4 ? 3 : 7; x.moveTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r); x.lineTo(hx + Math.cos(a) * (r + l), hy + Math.sin(a) * (r + l)) } x.stroke(); x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText(km + ' KM', hx + r * .7071 + 8, hy - r * .7071 - 6)
    });
    const R = Math.min(10 * pk, Math.max(W, H) * .5); if (k > 2500 && R > 50) for (let i = 0; i < 30; i++) { const a = t * 1.1 - i * .03; x.strokeStyle = 'rgba(' + A + ',' + ((1 - i / 30) * (i ? .14 : .6)).toFixed(3) + ')'; x.beginPath(); x.moveTo(hx, hy); x.lineTo(hx + Math.cos(a) * R, hy + Math.sin(a) * R); x.stroke() }
    const fa = clamp(1 - (k - 1500) / 3000); if (fa > 0) ARC.forEach(([n, la, lo], i) => {
      const X = sx(lo), Y = sy(my(la)), mx = (hx + X) / 2, qy0 = (hy + Y) / 2 - Math.hypot(X - hx, Y - hy) * .32; x.strokeStyle = 'rgba(' + A + ',' + (.5 * fa).toFixed(3) + ')'; x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo(mx, qy0, X, Y); x.stroke();
      const u = (t * .1 + i * .17) % 1, qx = (1 - u) * (1 - u) * hx + 2 * (1 - u) * u * mx + u * u * X, qy = (1 - u) * (1 - u) * hy + 2 * (1 - u) * u * qy0 + u * u * Y; x.fillStyle = 'rgba(255,255,255,' + fa.toFixed(3) + ')'; x.beginPath(); x.arc(qx, qy, 2.2, 0, 7); x.fill(); x.strokeStyle = 'rgba(255,255,255,' + (.6 * fa).toFixed(3) + ')'; x.beginPath(); x.arc(X, Y, 5, 0, 7); x.stroke()
    });
    x.strokeStyle = '#ff5a36'; x.setLineDash([3, 4]); x.lineDashOffset = -t * 12; x.beginPath(); x.arc(hx, hy, 20, 0, 7); x.stroke(); x.setLineDash([]); x.beginPath();[[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => { x.moveTo(hx + a * 30, hy + b * 20); x.lineTo(hx + a * 30, hy + b * 30); x.lineTo(hx + a * 20, hy + b * 30) }); x.stroke();
    if (W >= 580) { const nr = ST ? ST.slice(0, 6).reduce((s, l) => s + l.length, 0) : 0, nw = ST ? ST[6].length : 0; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillText('LAYERS  COAST · BORDER · RIVERS ' + (nw || '—') + ' · ROADS ' + (nr || '—'), 26, H - 50); x.fillText('FOCUS   KARKALA  13.215°N 74.993°E  ·  SWEEP ' + (R / pk).toFixed(0) + ' KM', 26, H - 36) }
    const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, bp ? 'rgba(4,20,48,.6)' : 'rgba(0,0,0,.6)'); x.fillStyle = vg; x.fillRect(0, 0, W, H); x.restore()
  };
  const roadLabels = (sx, sy, bp) => { if (V.k < 9000 || !STLABELS.size) return; const placed = []; x.save(); x.font = '9px "JetBrains Mono",monospace'; x.textAlign = 'center'; for (const road of [...STLABELS.values()].sort((a, b) => a.c - b.c)) { const X = sx(road.lon), Y = sy(my(road.lat)), text = road.label, maxWidth = Math.min(190, W * .52), width = x.measureText(text).width + 12; if (X < 16 || X > W - 16 || Y < 62 || Y > H - 42 || width > maxWidth) continue; if (placed.some(([px, py, pw]) => Math.abs(X - px) < (width + pw) / 2 + 8 && Math.abs(Y - py) < 18)) continue; x.fillStyle = bp ? 'rgba(10,47,92,.94)' : 'rgba(8,9,9,.9)'; x.fillRect(X - width / 2, Y - 8, width, 16); x.fillStyle = (bp ? ROAD_BLUE : ROAD_DARK)[road.c]; x.fillText(text, X, Y + 3); placed.push([X, Y, width]); if (placed.length === 8) break } x.restore() };
  const draw = ms => {
    const bp = document.body.classList.contains('bp'), k = V.k, sx = lo => (lo - V.lon) * k + W / 2, sy = m => (V.my - m) * k + H / 2;
    x.fillStyle = bp ? '#0a2f5c' : '#000'; x.fillRect(0, 0, W, H);
    const lo0 = V.lon - W / 2 / k, lo1 = V.lon + W / 2 / k, la0 = iy(V.my - H / 2 / k), la1 = iy(V.my + H / 2 / k), steps = [10, 5, 2, 1, .5, .2, .1, .05, .02, .01, .005], st = steps.find(s => s * k >= 96) || .005, dg = st >= 1 ? 0 : (String(st).split('.')[1] || '').length;
    const grid = (s, a, lab) => {
      x.strokeStyle = 'rgba(255,255,255,' + a + ')'; x.lineWidth = 1; x.beginPath(); for (let i = Math.ceil(lo0 / s); i * s <= lo1; i++) { const X = sx(i * s); x.moveTo(X, 0); x.lineTo(X, H) } for (let i = Math.ceil(la0 / s); i * s <= la1; i++) { const Y = sy(my(i * s)); x.moveTo(0, Y); x.lineTo(W, Y) } x.stroke();
      if (lab) { x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '10px "JetBrains Mono",monospace'; for (let i = Math.ceil(lo0 / s); i * s <= lo1; i++)x.fillText((i * s).toFixed(dg) + '°E', sx(i * s) + 4, 30); for (let i = Math.ceil(la0 / s); i * s <= la1; i++)x.fillText((i * s).toFixed(dg) + '°N', 8, sy(my(i * s)) - 4) }
    };
    const ga = clamp(1 - (k - 1800) / 5200, 0, 1); x.globalAlpha = ga; if (ga > 0) { if (st / 5 * k >= 18) grid(st / 5, .045, false); grid(st, .13, true) }
    const stp = k < 40 ? 3 : k < 120 ? 2 : 1;
    x.lineJoin = 'round'; trace(CO, k, sx, sy, stp); x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 14; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.09)'; x.lineWidth = 6; x.stroke();
    trace(RV, k, sx, sy, stp); x.strokeStyle = 'rgba(160,200,255,.55)'; x.lineWidth = 1; x.stroke();
    x.setLineDash([6, 5]); trace(BD, k, sx, sy, stp); x.strokeStyle = 'rgba(255,255,255,.4)'; x.stroke(); x.setLineDash([]);
    trace(CO, k, sx, sy, stp); x.strokeStyle = '#fff'; x.lineWidth = 1.4; x.stroke();
    x.globalAlpha = 1; x.setLineDash([]); if (ST && k > 900) { const sa = clamp((k - 900) / 1800); extras(k, sx, sy, sa, bp); streets(k, sx, sy, sa, bp); if (k > 1500) roadLabels(sx, sy, bp) } if (stState === 'loading' || stState === 'error') { x.fillStyle = stState === 'error' ? '#ff5a36' : 'rgba(255,255,255,.7)'; x.font = '10px "JetBrains Mono",monospace'; x.fillText(stMsg, 26, 86) }
    hud(ms, k, sx, sy, bp);
    const lv = k < 60 ? 1 : k < 160 ? 2 : k < 700 ? 3 : 4; x.font = '11px "JetBrains Mono",monospace';
    CITIES.forEach(([n, la, lo, l]) => { if (l > lv) return; const X = sx(lo), Y = sy(my(la)); if (X < 0 || X > W || Y < 0 || Y > H) return; if (l == 4 && k > 2500) { x.fillStyle = '#ff9a1f'; x.beginPath(); x.arc(X, Y, 3.6, 0, 7); x.fill(); x.fillStyle = 'rgba(255,154,31,.9)'; x.fillText(n.toUpperCase(), X + 9, Y + 4); return } x.fillStyle = '#fff'; x.fillRect(X - 2, Y - 2, 4, 4); x.fillStyle = 'rgba(255,255,255,.8)'; x.fillText(n.toUpperCase(), X + 7, Y + 4) });
    const hx = sx(HOME[0]), hy = sy(my(HOME[1])), pu = (ms / 1600) % 1, hc = '#ff5a36'; x.strokeStyle = hc; x.lineWidth = 1.5; x.globalAlpha = 1 - pu; x.beginPath(); x.arc(hx, hy, 6 + pu * 14, 0, 7); x.stroke(); x.globalAlpha = 1; x.fillStyle = hc; x.beginPath(); x.arc(hx, hy, 5, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.beginPath(); x.arc(hx, hy, 11, 0, 7); x.stroke();
    if (W < 580) { const labelY = Math.max(78, hy - 42); x.beginPath(); x.moveTo(hx, hy - 12); x.lineTo(hx, labelY + 20); x.strokeStyle = hc; x.stroke(); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '13px "JetBrains Mono",monospace'; x.fillText('KARKALA', hx, labelY); x.fillStyle = '#bbb'; x.font = '10px "JetBrains Mono",monospace'; x.fillText('13.215°N 74.9925°E', hx, labelY + 16); x.textAlign = 'left' } else { x.beginPath(); x.moveTo(hx + 10, hy - 10); x.lineTo(hx + 46, hy - 46); x.lineTo(hx + 230, hy - 46); x.strokeStyle = hc; x.stroke(); x.fillStyle = '#fff'; x.font = '13px "JetBrains Mono",monospace'; x.fillText('KARKALA', hx + 52, hy - 52); x.fillStyle = '#bbb'; x.font = '10px "JetBrains Mono",monospace'; x.fillText('13.215°N 74.9925°E · HOME BASE', hx + 52, hy - 34) }
    // frame, compass, scale, title block
    x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1; x.strokeRect(8.5, 8.5, W - 17, H - 17);[[8, 8], [W - 8, 8], [8, H - 8], [W - 8, H - 8]].forEach(([a, b]) => { x.beginPath(); x.moveTo(a - 10, b); x.lineTo(a + 10, b); x.moveTo(a, b - 10); x.lineTo(a, b + 10); x.stroke() });
    const nx = W - 80, ny = 150; x.beginPath(); x.arc(nx, ny, 26, 0, 7); x.moveTo(nx, ny - 34); x.lineTo(nx - 6, ny - 8); x.lineTo(nx, ny - 14); x.lineTo(nx + 6, ny - 8); x.closePath(); x.moveTo(nx - 26, ny); x.lineTo(nx + 26, ny); x.stroke(); x.fillStyle = '#fff'; x.font = '11px "JetBrains Mono",monospace'; x.fillText('N', nx - 4, ny - 40);
    const lat = iy(V.my), kmpx = 111.32 * Math.cos(lat * Math.PI / 180) / k, tg = kmpx * 140, nice = [.05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].reduce((a, b) => b <= tg ? b : a, .05), bl = nice / kmpx, bx = W - bl - 34, by = H - 60;
    x.fillStyle = '#fff'; x.fillRect(bx, by, bl / 2, 4); x.strokeRect(bx + .5, by + .5, bl, 4); x.font = '10px "JetBrains Mono",monospace'; x.fillText('0', bx - 3, by - 6); x.fillText(nice + ' km', bx + bl - 14, by - 6);
    x.fillStyle = 'rgba(255,255,255,.6)'; { const tl = (ST && k > 3000 ? '© OPENSTREETMAP CONTRIBUTORS · ODbL' : 'SHEET M-01 · NATURAL EARTH 1:10M') + ' · MERCATOR · 1 PX = ' + (kmpx * 1000).toFixed(kmpx * 1000 < 10 ? 1 : 0) + ' M'; x.fillText(tl, W - 34 - x.measureText(tl).width, H - 24) }
  };
  const loop = ms => { if (!run) return; requestAnimationFrame(loop); if (anim) { const t = clamp((ms - anim.t0) / anim.d), e = t * t * (3 - 2 * t), s = Math.sin(Math.PI * t), move = e * e * (3 - 2 * e); V.k = anim.k0 * Math.pow(anim.k1 / anim.k0, e) / Math.pow(2, (anim.arc || 0) * s); V.lon = anim.a + (anim.b - anim.a) * move + (anim.arcX || 0) * s; V.my = anim.c + (anim.d2 - anim.c) * move + (anim.arcY || 0) * s; if (t >= 1) anim = null } draw(ms) };
  const fly = (lon, la, k, d, arc = 0, arcX = 0, arcY = 0) => { anim = { t0: performance.now(), d, k0: V.k, k1: k, a: V.lon, b: lon, c: V.my, d2: my(la), arc, arcX, arcY } };
  const home = () => fly(HOME[0], HOME[1], W < 580 ? 30000 : 44000, 5600, 1.05, -.42, .13), india = () => fly(78.5, 15.5, Math.min(W / 27, H / 22), 2200);
  const zoomAt = (px, py, f) => { anim = null; const lo = V.lon + (px - W / 2) / V.k, m = V.my - (py - H / 2) / V.k, k2 = clamp(V.k * f, kmin(), KMAX); V.lon = lo - (px - W / 2) / k2; V.my = m + (py - H / 2) / k2; V.k = k2 };
  const ptr = new Map(); let pd = 0;
  c.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); anim = null; c.style.cursor = 'grabbing'; if (ptr.size == 2) { const [a, b] = [...ptr.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]) } });
  c.addEventListener('pointermove', e => {
    const pv = ptr.get(e.pointerId); xy.textContent = (V.lon + (e.clientX - W / 2) / V.k).toFixed(4) + '°E  ' + iy(V.my - (e.clientY - H / 2) / V.k).toFixed(4) + '°N'; if (!pv) return;
    if (ptr.size == 1) { V.lon -= (e.clientX - pv[0]) / V.k; V.my += (e.clientY - pv[1]) / V.k } ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size == 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pd); pd = d }
  });
  const up = e => { ptr.delete(e.pointerId); pd = 0; c.style.cursor = 'grab' }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0018)) }, { passive: false });
  $('#mz1')[0].onclick = () => zoomAt(W / 2, H / 2, 1.8); $('#mz2')[0].onclick = () => zoomAt(W / 2, H / 2, 1 / 1.8); $('#mh')[0].onclick = india; $('#mm')[0].onclick = home;
  const close = () => { mp.classList.remove('on'); mp.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock'); setTimeout(() => { run = false }, 700) }; $('#mx')[0].onclick = close;
  addEventListener('keydown', e => { const cmd = document.getElementById('cmd'); if (!mp.classList.contains('on') || (cmd && cmd.hidden === false)) return; if (e.key == 'Escape') close(); else if (e.key == '+' || e.key == '=') zoomAt(W / 2, H / 2, 1.6); else if (e.key == '-') zoomAt(W / 2, H / 2, 1 / 1.6) });
  window.openMap = (cx, cy) => { mp.style.setProperty('--cx', cx + 'px'); mp.style.setProperty('--cy', cy + 'px'); rs(); ensureMapGeo(); loadStreets().then(loadExtra); V.lon = 78.5; V.my = my(15.5); V.k = Math.min(W / 27, H / 22); run = true; requestAnimationFrame(loop); mp.classList.add('on'); mp.setAttribute('aria-hidden', 'false'); document.body.classList.add('lock'); $('#mx')[0].focus(); setTimeout(home, 500) }
})();


/* ============================================================
   Cinematic layer v2
   - XR CAD models drawn as live blueprint lines, interactive (hover and click a part)
   - each model is animated as if it is working: data packets along its live paths,
     pulse rings at its active parts, and a neural-network overlay for the AI systems
   - a 3D globe of the world (old site coastline data) that zooms to Karkala
   - five-speed film mode, hero card tilt, nav highlighting, typed joke
   ============================================================ */
(function () {
  const body = document.body;
  if (!window.THREE || typeof XR === 'undefined') { body.classList.add('no-gl', 'ready'); return; }
  const T = THREE;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const fract = x => x - Math.floor(x);
  const d2r = Math.PI / 180;

  const SP = 18;
  const scenes = [...document.querySelectorAll('[data-scene]')];
  const N = scenes.length;                 // hero, ten systems, contact
  const dots = [...document.querySelectorAll('.rail a')];
  const progress = document.getElementById('progress');
  const ACC = 0xff5a36, INK = 0xf4f4f0;

  /* ---------- main renderer ---------- */
  const canvas = document.getElementById('stage');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' }); }
  catch (e) { body.classList.add('no-gl', 'ready'); return; }
  let isSoftwareGL = false;
  try {
    const gl = renderer.getContext();
    const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
    const ren = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    isSoftwareGL = /SwiftShader|llvmpipe|Software|Mesa/i.test(ren);
  } catch {}
  renderer.setPixelRatio(isSoftwareGL ? 1 : Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor(0x111414, 1);
  const world = new T.Scene();
  const cam = new T.PerspectiveCamera(36, 1, 0.1, 1800);

  // Blueprint floor and a plinth ring under each scene
  const floorSize = Math.max(N * SP * 2, 1800);
  const floorGrid = new T.GridHelper(floorSize, 180, 0x3a3d3b, 0x1a1c1b);
  floorGrid.position.set((N - 1) * SP / 2, -2.4, 0);
  floorGrid.material.transparent = true; floorGrid.material.opacity = 0.9;
  world.add(floorGrid);
  const floorGridPaper = new T.GridHelper(floorSize, 180, 0x60a5fa, 0xc7dbfa);
  floorGridPaper.position.set((N - 1) * SP / 2, -2.4, 0);
  floorGridPaper.material.transparent = true; floorGridPaper.material.opacity = 0.78;
  floorGridPaper.visible = false;
  world.add(floorGridPaper);
  const ringMat = new T.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.28 });
  for (let k = 0; k < N; k++) {
    const pts = [];
    for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1)); }
    const r = new T.Line(new T.BufferGeometry().setFromPoints(pts), ringMat);
    r.position.set(k * SP, -2.38, 0);
    world.add(r);
    const pts2 = [];
    for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; pts2.push(new T.Vector3(Math.cos(a) * 2.1, 0, Math.sin(a) * 2.1)); }
    const r2 = new T.Line(new T.BufferGeometry().setFromPoints(pts2), ringMat);
    r2.position.set(k * SP, -2.38, 0);
    world.add(r2);
    const ticks = [];
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * Math.PI * 2;
      ticks.push(new T.Vector3(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1), new T.Vector3(Math.cos(a) * 3.32, 0, Math.sin(a) * 3.32));
    }
    const tk = new T.LineSegments(new T.BufferGeometry().setFromPoints(ticks), ringMat);
    tk.position.set(k * SP, -2.38, 0);
    world.add(tk);
  }

  /* ---------- XR models, animated with per-system colors & moving parts ---------- */
  const ORDER = ['map', 'aris', 'armor', 'nutri', 'pie', 'resume', 'doc', 'fund', 'solo', 'rover', 'saas', 'gesture', 'watch'];
  const COL_HEX = { map: 0xff5a36, aris: 0xff5a36, armor: 0xff5a36, nutri: 0xff5a36, pie: 0xff5a36, resume: 0xff5a36, doc: 0xff5a36, fund: 0xff5a36, solo: 0xff5a36, rover: 0xff5a36, saas: 0xff5a36, gesture: 0xff5a36, watch: 0xff5a36 };
  const NN = { map: true, nutri: true, resume: true, doc: true, rover: true, gesture: true };   // systems with a neural-network overlay
  const MOTION = {
    rover: {
      5: { piv: [-0.9, 1.05, 0.42], swingX: 0.48, freq: 1.85 },
      10: { piv: [1.75, 0.2, 0], spinZ: -5.5 }
    }
  };
  const lineIn = new T.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.5 });
  const assemblies = [];

  // A closed loop in the XY plane, used for pulse rings
  const ringPts = [];
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; ringPts.push(new T.Vector3(Math.cos(a), Math.sin(a), 0)); }
  const ringGeo = new T.BufferGeometry().setFromPoints(ringPts);

  function buildAssembly(key, i) {
    const k = i + 1;
    const m = XR.M[key]();
    const accHex = COL_HEX[key] || ACC;
    const lineAcc = new T.LineBasicMaterial({ color: accHex, transparent: true, opacity: 0.95 });
    const lineInLocal = new T.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.5 });
    const group = new T.Group();
    const modelScale = key === 'saas' ? 0.86 : key === 'rover' ? 1.38 : 1;
    group.scale.setScalar(modelScale);
    group.position.set(k * SP, m.ctr[1] * (1 - modelScale), 0);
    const motMap = MOTION[key] || {};
    const parts = m.parts.map((p, idx) => {
      const nums = p.s.flat(Infinity);
      const mot = motMap[idx] || null;
      const piv = (mot && mot.piv) ? mot.piv : [0, 0, 0];
      if (mot && mot.piv) {
        for (let q = 0; q < nums.length; q += 3) {
          nums[q] -= piv[0];
          nums[q + 1] -= piv[1];
          nums[q + 2] -= piv[2];
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(nums, 3));
      const partMat = new T.LineBasicMaterial({ color: p.c ? accHex : INK, transparent: true, opacity: p.c ? 0.95 : 0.56 });
      const line = new T.LineSegments(geo, partMat);
      line.userData.name = p.n;
      line.userData.accent = !!p.c;
      line.userData.idx = idx;
      line.userData.key = key;
      line.userData.base = partMat.opacity;
      group.add(line);
      return { line, mat: partMat, basePos: new T.Vector3(piv[0], piv[1], piv[2]), e: new T.Vector3(p.e[0], p.e[1], p.e[2]), accent: !!p.c, anchor: p.a, mot, idx, x: p.x || '' };
    });

    // Live paths: follow explicit m.flows polylines so packets ride the actual API/network links
    const flowPolys = (m.flows || []).filter(fl => fl.pts && fl.pts.length >= 2);
    let pathNums = [];
    if (!flowPolys.length) {
      parts.forEach(pt => {
        if (pt.accent) {
          const arr = pt.line.geometry.attributes.position.array;
          const bx = pt.basePos.x, by = pt.basePos.y, bz = pt.basePos.z;
          for (let q = 0; q < arr.length; q += 3) pathNums.push(arr[q] + bx, arr[q + 1] + by, arr[q + 2] + bz);
        }
      });
      if (pathNums.length < 6) parts.forEach(pt => pathNums.push(...pt.line.geometry.attributes.position.array));
      for (let s = 0; s < pathNums.length - 5; s += 6) {
        flowPolys.push({ pts: [[pathNums[s], pathNums[s + 1], pathNums[s + 2]], [pathNums[s + 3], pathNums[s + 4], pathNums[s + 5]]], sp: 0.25, n: 1 });
      }
    }
    const packets = [];
    flowPolys.forEach((fl, fi) => {
      const cnt = Math.max(1, fl.n || 2);
      for (let k = 0; k < cnt; k++) {
        packets.push({ pts: fl.pts, spd: fl.sp || 0.25, ph: k / cnt + (fi * 0.13) % 1 });
      }
    });
    const PK = Math.max(1, packets.length);
    const pkPos = new Float32Array(PK * 3);
    const pkGeo = new T.BufferGeometry();
    pkGeo.setAttribute('position', new T.BufferAttribute(pkPos, 3));
    const pk = new T.Points(pkGeo, new T.PointsMaterial({ color: accHex, size: 0.13, transparent: true, opacity: 0.95, depthWrite: false, blending: T.AdditiveBlending }));
    group.add(pk);

    // Pulse rings at the active parts + explicit m.rings
    const anchors = parts.filter(pt => pt.accent && pt.anchor).map(pt => new T.Vector3(pt.anchor[0], pt.anchor[1], pt.anchor[2])).slice(0, 4);
    const rings = anchors.map(a => {
      const r = new T.Line(ringGeo, new T.LineBasicMaterial({ color: accHex, transparent: true, opacity: 0.0 }));
      r.position.copy(a);
      group.add(r);
      return r;
    });

    // Neural-network overlay: layers of nodes that fire in a wave, to the right of the model
    let nn = null;
    if (NN[key]) {
      const layers = [4, 6, 6, 3], baseX = 3.1, dx = 0.42, yMid = 1.7, dy = 0.34;
      const nodeIdx = [];
      const nodePos = [];
      let n = 0;
      layers.forEach((cnt, l) => {
        nodeIdx[l] = [];
        for (let j = 0; j < cnt; j++) {
          nodePos.push(baseX + l * dx, yMid + (j - (cnt - 1) / 2) * dy, -0.2);
          nodeIdx[l].push(n++);
        }
      });
      const nodeGeo = new T.BufferGeometry();
      nodeGeo.setAttribute('position', new T.Float32BufferAttribute(nodePos, 3));
      const colors = new Float32Array(n * 3);
      nodeGeo.setAttribute('color', new T.BufferAttribute(colors, 3));
      const nodes = new T.Points(nodeGeo, new T.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: T.AdditiveBlending }));
      group.add(nodes);
      const edges = [];
      for (let l = 0; l < layers.length - 1; l++) {
        const nums = [];
        nodeIdx[l].forEach(a => nodeIdx[l + 1].forEach(b => {
          nums.push(nodePos[a * 3], nodePos[a * 3 + 1], nodePos[a * 3 + 2], nodePos[b * 3], nodePos[b * 3 + 1], nodePos[b * 3 + 2]);
        }));
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(nums, 3));
        const ln = new T.LineSegments(g, new T.LineBasicMaterial({ color: accHex, transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false }));
        group.add(ln);
        edges.push(ln);
      }
      nn = { layers, nodeIdx, colors, nodes, edges, L: layers.length };
    }

    world.add(group);
    assemblies.push({ scene: k, key, group, parts, lineIn: lineInLocal, lineAcc, ctr: new T.Vector3(m.ctr[0], m.ctr[1], m.ctr[2]), packets, pk, pkPos, anchors, rings, nn, bld: 0, ex: 1, manualEx: 0, manualTarget: 0, chipHover: false, chipIdx: -1, selectedIdx: -1, userRotX: 0, userRotY: 0 });
  }
  ORDER.slice(0, 2).forEach((key, i) => buildAssembly(key, i));
  let nextAsm = 2;
  function buildNextBatch() {
    const end = Math.min(ORDER.length, nextAsm + 2);
    for (let i = nextAsm; i < end; i++) buildAssembly(ORDER[i], i);
    nextAsm = end;
    if (nextAsm < ORDER.length) setTimeout(buildNextBatch, 35);
  }
  if (ORDER.length > 2) setTimeout(buildNextBatch, 60);

  /* contact scene (v2.4): aerospace blueprint 3D globe with occlusion core, real GEO.w continents, great-circle arcs, dual orbits, and Karkala beacon */
  const cg = new T.Group(); cg.position.set((N - 1) * SP, 0, 0);
  const GR = 2.45;
  const ll2v = (loDeg, laDeg, r) => {
    const laR = laDeg * d2r, loR = loDeg * d2r;
    return [r * Math.cos(laR) * Math.sin(loR), r * Math.sin(laR), r * Math.cos(laR) * Math.cos(loR)];
  };

  // Core occlusion sphere so front-side continents read crisply without noisy back-side bleed
  const coreMat = new T.MeshBasicMaterial({ color: 0x060707, transparent: true, opacity: 0.9 });
  const globeCore = new T.Mesh(new T.SphereGeometry(GR * 0.972, 36, 24), coreMat);
  cg.add(globeCore);
  const atmosphereMat = new T.MeshBasicMaterial({ color: ACC, transparent: true, opacity: 0.018, side: T.BackSide, blending: T.AdditiveBlending, depthWrite: false });
  const globeAtmosphere = new T.Mesh(new T.SphereGeometry(GR * 1.075, 40, 28), atmosphereMat);
  cg.add(globeAtmosphere);

  // Layer 1: subtle lat/lon graticule + crisp equator band
  const gratNums = [];
  for (let laG = -75; laG <= 75; laG += 15) {
    for (let loG = -180; loG < 180; loG += 5) {
      gratNums.push(...ll2v(loG, laG, GR * 0.985), ...ll2v(loG + 10, laG, GR * 0.985));
    }
  }
  for (let loG = -180; loG < 180; loG += 15) {
    for (let laG = -90; laG < 90; laG += 5) {
      gratNums.push(...ll2v(loG, laG, GR * 0.985), ...ll2v(loG, laG + 10, GR * 0.985));
    }
  }
  const gratGeo = new T.BufferGeometry(); gratGeo.setAttribute('position', new T.Float32BufferAttribute(gratNums, 3));
  const gratMat = new T.LineBasicMaterial({ color: 0x87919a, transparent: true, opacity: 0.34 });
  const globeGrat = new T.LineSegments(gratGeo, gratMat);
  cg.add(globeGrat);

  const eqPts = [];
  for (let i = 0; i <= 96; i++) {
    const a = i / 96 * Math.PI * 2;
    eqPts.push(new T.Vector3(Math.cos(a) * (GR + 0.012), 0, Math.sin(a) * (GR + 0.012)));
  }
  const eqMat = new T.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.32 });
  const globeEq = new T.Line(new T.BufferGeometry().setFromPoints(eqPts), eqMat);
  globeGrat.add(globeEq);

  // Layer 2: real world continent coastlines (lazy-loaded from assets/world-geo.json)
  const landGeo = new T.BufferGeometry();
  landGeo.setAttribute('position', new T.Float32BufferAttribute([], 3));
  const landMat = new T.LineBasicMaterial({ color: 0xb8c1c8, transparent: true, opacity: 0.88 });
  const globeLand = new T.LineSegments(landGeo, landMat);
  cg.add(globeLand);
  const populateLand = () => loadGeo().then(GEO => {
    const landNums = [];
    dec(GEO.w, 20).forEach(line => {
      for (let i = 0; i < line.length - 1; i++) {
        const [lo1, la1] = line[i], [lo2, la2] = line[i + 1];
        if (Math.abs(lo2 - lo1) > 120) continue;
        landNums.push(...ll2v(lo1, la1, GR), ...ll2v(lo2, la2, GR));
      }
    });
    landGeo.setAttribute('position', new T.Float32BufferAttribute(landNums, 3));
    landGeo.computeBoundingSphere();
  }).catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(populateLand, { timeout: 2500 });
  else setTimeout(populateLand, 1200);
  // Layer 3: great-circle signal arcs from Karkala to global engineering hubs + moving packets
  const HUBS = [[-122.4, 37.8], [-0.1, 51.5], [13.4, 52.5], [55.3, 25.2], [103.8, 1.35], [139.7, 35.7], [77.6, 12.97]];
  const arcCurves = [];
  const arcNums = [];
  const hubPos = [];
  const karkalaVec = new T.Vector3(...ll2v(74.9925, 13.215, GR));
  HUBS.forEach(([hLo, hLa]) => {
    const hv = new T.Vector3(...ll2v(hLo, hLa, GR));
    hubPos.push(hv.x, hv.y, hv.z);
    const mid = karkalaVec.clone().add(hv).multiplyScalar(0.5);
    const dist = karkalaVec.distanceTo(hv);
    mid.normalize().multiplyScalar(GR + 0.34 + Math.min(0.16, dist * 0.035));
    const curve = new T.QuadraticBezierCurve3(karkalaVec, mid, hv);
    arcCurves.push(curve);
    const pts = curve.getPoints(28);
    for (let i = 0; i < pts.length - 1; i++) {
      arcNums.push(pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z);
    }
  });
  const arcsGroup = new T.Group();
  const arcGeo = new T.BufferGeometry(); arcGeo.setAttribute('position', new T.Float32BufferAttribute(arcNums, 3));
  const arcMat = new T.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.55 });
  arcsGroup.add(new T.LineSegments(arcGeo, arcMat));
  const hubGeo = new T.BufferGeometry(); hubGeo.setAttribute('position', new T.Float32BufferAttribute(hubPos, 3));
  const hubMat = new T.PointsMaterial({ color: INK, size: 0.08, transparent: true, opacity: 0.9 });
  arcsGroup.add(new T.Points(hubGeo, hubMat));
  const gPkPos = new Float32Array(arcCurves.length * 3);
  const gPkGeo = new T.BufferGeometry(); gPkGeo.setAttribute('position', new T.BufferAttribute(gPkPos, 3));
  const gPkMat = new T.PointsMaterial({ color: ACC, size: 0.11, transparent: true, opacity: 0.95, depthWrite: false, blending: T.AdditiveBlending });
  arcsGroup.add(new T.Points(gPkGeo, gPkMat));
  cg.add(arcsGroup);

  // Layer 5: precision Karkala beacon (13.215° N, 74.9925° E) + double pulse halo
  const karkalaN = new T.Vector3(...ll2v(74.9925, 13.215, 1)).normalize();
  const pinGroup = new T.Group();
  const dot = new T.Mesh(new T.SphereGeometry(0.055, 14, 10), new T.MeshBasicMaterial({ color: ACC }));
  dot.position.copy(karkalaN.clone().multiplyScalar(GR + 0.02));
  dot.userData.isKarkala = true;
  const stemGeo = new T.BufferGeometry().setFromPoints([
    karkalaN.clone().multiplyScalar(GR),
    karkalaN.clone().multiplyScalar(GR + 0.32)
  ]);
  const stem = new T.Line(stemGeo, new T.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.9 }));
  // Fine locator brackets give Karkala a precise target lock without a large circular halo.
  const upAxis = new T.Vector3(0, 1, 0);
  const tangentA = new T.Vector3().crossVectors(karkalaN, upAxis).normalize();
  const tangentB = new T.Vector3().crossVectors(karkalaN, tangentA).normalize();
  const bracketNums = [];
  const pinCenter = karkalaN.clone().multiplyScalar(GR + 0.055);
  for (const axis of [tangentA, tangentB]) {
    for (const sign of [-1, 1]) {
      const center = pinCenter.clone().addScaledVector(axis, sign * 0.17);
      const along = axis.clone().multiplyScalar(-sign * 0.055);
      const across = (axis === tangentA ? tangentB : tangentA).clone().multiplyScalar(0.035);
      const tip = center.clone().add(along);
      bracketNums.push(center.x, center.y, center.z, tip.x, tip.y, tip.z);
      bracketNums.push(center.x, center.y, center.z, center.x + across.x, center.y + across.y, center.z + across.z);
    }
  }
  const bracketGeo = new T.BufferGeometry();
  bracketGeo.setAttribute('position', new T.Float32BufferAttribute(bracketNums, 3));
  const bracketMat = new T.LineBasicMaterial({ color: ACC, transparent: true, opacity: 0.9 });
  const locator = new T.LineSegments(bracketGeo, bracketMat);
  pinGroup.add(dot, stem, locator);
  cg.add(pinGroup);
  cg.userData = { userRotY: -74.9925 * d2r, userRotX: 0.24, ex: 1, scene: N - 1 };
  world.add(cg);

  // Wire "Open Karkala map" button inside #contact
  const openMapBtn = document.getElementById('open-map-btn');
  if (openMapBtn) {
    openMapBtn.addEventListener('click', (e) => {
      if (typeof window.openMap === 'function') window.openMap(e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
    });
  }

  /* ---------- part labels + click-only dialogue box ---------- */
  const explainBoxes = {};
  function showStageExplain(key, idx) {
    const a = assemblies.find(x => x.key === key);
    const box = explainBoxes[key];
    const sec = document.querySelector('[data-model="' + key + '"]');
    if (!a || !box || !sec) return;
    const list = sec.querySelector('.parts');
    if (idx < 0 || !a.parts[idx]) {
      a.selectedIdx = -1;
      if (list) [...list.children].forEach(c => c.classList.remove('is-selected'));
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    a.selectedIdx = idx;
    if (list) [...list.children].forEach((c, k) => c.classList.toggle('is-selected', k === idx));
    const pt = a.parts[idx];
    const expl = (window.XR_EXPL && window.XR_EXPL[key] && window.XR_EXPL[key][idx]) || pt.x || 'Component of the ' + key.toUpperCase() + ' architecture.';
    box.innerHTML = '';
    const head = document.createElement('div'); head.className = 'se-head';
    const kEl = document.createElement('span'); kEl.className = 'se-k'; kEl.textContent = 'Part ' + (idx + 1) + ' of ' + a.parts.length;
    const closeEl = document.createElement('button'); closeEl.type = 'button'; closeEl.className = 'se-close'; closeEl.textContent = '✕'; closeEl.setAttribute('aria-label', 'Close component description');
    closeEl.addEventListener('click', (ev) => { ev.stopPropagation(); showStageExplain(key, -1); });
    head.append(kEl, closeEl);
    const bEl = document.createElement('strong'); bEl.textContent = pt.line.userData.name;
    const pEl = document.createElement('p'); pEl.textContent = expl;
    box.append(head, bEl, pEl);
    box.hidden = false;
  }

  document.querySelectorAll('[data-model]').forEach(sec => {
    const key = sec.dataset.model;
    const a = assemblies.find(x => x.key === key);
    const list = sec.querySelector('.parts');
    if (!a || !list) return;
    a.parts.forEach((pt, idx) => {
      const li = document.createElement('li');
      if (pt.accent) li.classList.add('acc');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'part-chip';
      btn.textContent = pt.line.userData.name;
      btn.addEventListener('pointerenter', () => { a.chipHover = true; a.chipIdx = idx; });
      btn.addEventListener('pointerleave', () => { a.chipHover = false; a.chipIdx = -1; });
      btn.addEventListener('focus', () => { a.chipHover = true; a.chipIdx = idx; });
      btn.addEventListener('blur', () => { a.chipHover = false; a.chipIdx = -1; });
      btn.addEventListener('click', () => showStageExplain(key, a.selectedIdx === idx ? -1 : idx));
      li.appendChild(btn);
      list.appendChild(li);
    });
    const box = document.createElement('div');
    box.className = 'scene-explain';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.hidden = true;
    sec.appendChild(box);
    explainBoxes[key] = box;
    // Add Explode / Assemble button to every [data-model] card
    const existingEx = sec.querySelector('[data-rover-explode]');
    if (existingEx) existingEx.remove();
    const linksWrap = sec.querySelector('.card-links') || (() => {
      const d = document.createElement('div');
      d.className = 'card-links';
      sec.querySelector('.panel')?.appendChild(d);
      return d;
    })();
    const exBtn = document.createElement('button');
    exBtn.type = 'button';
    exBtn.className = 'explode-btn mono';
    exBtn.textContent = 'Explode parts';
    exBtn.setAttribute('aria-pressed', 'false');
    exBtn.addEventListener('click', () => {
      const next = a.manualTarget > 0.25 ? 0 : 0.48;
      a.manualTarget = next;
      exBtn.textContent = next ? 'Assemble' : 'Explode parts';
      exBtn.classList.toggle('is-exploded', !!next);
      exBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
    });
    linksWrap.appendChild(exBtn);
  });

  /* ---------- hover, free 3D drag rotation, and click-to-explain ---------- */
  const hud = document.createElement('div');
  hud.className = 'hud'; hud.setAttribute('aria-hidden', 'true');
  body.appendChild(hud);
  const ray = new T.Raycaster();
  ray.params.Line.threshold = 0.16;
  const mouse = new T.Vector2(9, 9);
  let pointerMoved = false, hoverPt = null, hoverKarkala = false;
  let hoverA = null, activeAsm = null, dragA = null, dragX = 0, dragY = 0, dragM = 0, themeL = false;
  addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('.panel,.chapter,header,nav,footer,.top,.rail,.film,.totop,.scene-explain,#md,#map,#legacy-archive')) return;
    const target = hoverA || activeAsm;
    if (!target) return;
    dragA = target; dragX = e.clientX; dragY = e.clientY; dragM = 0;
    document.body.style.cursor = 'grabbing';
  }, { passive: true });
  addEventListener('pointermove', e => {
    if (dragA) {
      const dx = e.clientX - dragX, dy = e.clientY - dragY;
      dragA.userRotY = (dragA.userRotY || 0) + dx * 0.01;
      dragA.userRotX = clamp((dragA.userRotX || 0) + dy * 0.01, -1.35, 1.35);
      dragX = e.clientX; dragY = e.clientY;
      dragM += Math.abs(dx) + Math.abs(dy);
    }
    mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    hud.style.left = e.clientX + 16 + 'px';
    hud.style.top = e.clientY + 10 + 'px';
    pointerMoved = true;
  }, { passive: true });
  addEventListener('pointerup', () => {
    if (dragA) { dragA = null; document.body.style.cursor = ''; }
  }, { passive: true });
  addEventListener('click', e => {
    if (e.target.closest && e.target.closest('.panel,.chapter,header,nav,footer,.top,.rail,.film,.totop,.scene-explain,#md,#map,#legacy-archive')) return;
    if (dragM >= 6) return;
    if (hoverKarkala && typeof window.openMap === 'function') {
      window.openMap(e.clientX, e.clientY);
      return;
    }
    if (hoverPt) {
      const a = assemblies.find(x => x.key === hoverPt.key);
      showStageExplain(hoverPt.key, (a && a.selectedIdx === hoverPt.idx) ? -1 : hoverPt.idx);
    } else if (activeAsm && activeAsm.selectedIdx >= 0) {
      showStageExplain(activeAsm.key, -1);
    }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && activeAsm && activeAsm.selectedIdx >= 0) {
      showStageExplain(activeAsm.key, -1);
    }
  });

  /* ---------- camera keys: panel side decides where the model sits ---------- */
  const camKeys = scenes.map((el, k) => {
    const right = el.classList.contains('right');
    const off = right ? (el.id === 'saas' ? 4.5 : (el.id === 'contact' ? 2.8 : 1.9)) : -1.9;
    const soloFocus = el.id === 'solo' ? -0.55 : 0;
    const a = assemblies.find(x => x.scene === k);
    const cx = k * SP, cy = a ? a.ctr.y : 0;
    const zDist = el.id === 'contact' ? 9.5 : el.id === 'rover' ? 7.6 : 9.2;
    const yOff = el.id === 'rover' ? 2.65 : 3.3;
    return { p: new T.Vector3(cx - off * 0.35 + soloFocus, cy + yOff, zDist), l: new T.Vector3(cx + off * 0.65 + soloFocus, cy, 0) };
  });

  /* ---------- scroll mapping: s = k + 0.5 means scene k is centred ---------- */
  const expEl = document.getElementById('experience');
  let maxScroll = 1;
  let sceneBounds = [];
  let chapterBounds = [];
  let expBounds = null;
  function measureLayout() {
    const sy = window.scrollY || 0;
    maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    sceneBounds = scenes.map(el => ({
      top: el.getBoundingClientRect().top + sy,
      h: Math.max(1, el.offsetHeight)
    }));
    chapterBounds = chapters.map(c => {
      const r = c.getBoundingClientRect();
      return { top: r.top + sy, bottom: r.bottom + sy };
    });
    if (expEl) {
      const r = expEl.getBoundingClientRect();
      expBounds = { top: r.top + sy, bottom: r.bottom + sy };
    }
  }

  function computeS() {
    const y = scrollY + innerHeight * 0.5;
    let s = 0;
    for (let i = 0; i < sceneBounds.length; i++) {
      const b = sceneBounds[i];
      if (y >= b.top) s = i + Math.min(1, (y - b.top) / b.h);
    }
    return s;
  }

  /* ---------- film mode: five speeds, slow to read, fast across the gap ---------- */
  const film = document.getElementById('film');
  const fMode = document.getElementById('fMode');
  const fPlay = document.getElementById('fPlay');
  const fSpeed = document.getElementById('fSpeed');
  const fFill = document.getElementById('fFill');
  const fPct = document.getElementById('fPct');
  const SPEEDS = [
    { name: 'Crawl', k: 0.5 },
    { name: 'Slow', k: 1 },
    { name: 'Steady', k: 1.6 },
    { name: 'Fast', k: 2.6 },
    { name: 'Rush', k: 4.2 }
  ];
  const FILM_SLOW = 30, FILM_FAST = 360;
  const chapters = [...document.querySelectorAll('.chapter')];
  let speedIdx = 1, fOpen = false, playing = false, filmY = 0, lastPct = '';

  function filmSpeed(s) {
    const k = SPEEDS[speedIdx].k;
    const mid = scrollY + innerHeight * 0.5;
    const inChapter = chapterBounds.some(c => c.top < mid && c.bottom > mid);
    if (inChapter || s >= N - 0.001) return FILM_SLOW * k;
    const f = s - Math.floor(s);
    const c = Math.abs(f - 0.5);
    const t = smooth((c - 0.14) / 0.22);
    return (FILM_SLOW + (FILM_FAST - FILM_SLOW) * t) * k;
  }
  function setPlaying(on) {
    playing = on;
    document.documentElement.classList.toggle('film-playing', on);
    if (on) filmY = scrollY;
    fPlay.textContent = on ? 'Pause' : 'Play';
    fPlay.setAttribute('aria-pressed', String(on));
  }
  function setOpen(on) {
    fOpen = on;
    film.classList.toggle('open', on);
    fMode.textContent = on ? 'Exit film' : 'Film mode';
    fMode.setAttribute('aria-pressed', String(on));
    setPlaying(on);
    if (!on) fFill.style.transform = 'scaleX(0)';
  }
  fMode.addEventListener('click', () => setOpen(!fOpen));
  fPlay.addEventListener('click', () => setPlaying(!playing));
  fSpeed.addEventListener('click', () => {
    speedIdx = (speedIdx + 1) % SPEEDS.length;
    fSpeed.textContent = SPEEDS[speedIdx].name;
  });
  ['wheel', 'touchstart'].forEach(ev => addEventListener(ev, () => { if (playing) setPlaying(false); }, { passive: true }));
  addEventListener('keydown', e => {
    if (e.key === ' ' && e.target === document.body) {
      if (fOpen) { e.preventDefault(); setPlaying(!playing); }
    }
  });

  /* ---------- sizing ---------- */
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    measureLayout();
  }
  addEventListener('resize', resize, { passive: true });
  if ('ResizeObserver' in window) {
    let roRaf = 0;
    new ResizeObserver(() => {
      if (roRaf) return;
      roRaf = requestAnimationFrame(() => { roRaf = 0; measureLayout(); });
    }).observe(document.documentElement);
  }
  resize();

  /* ---------- pointer parallax ---------- */
  let mx = 0, my = 0, pmx = 0, pmy = 0;
  if (!reduce) addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1;
    my = e.clientY / innerHeight * 2 - 1;
  }, { passive: true });

  /* ---------- hero card stack ---------- */
  const stack = document.querySelector('.stack3d');

  /* ---------- main loop ---------- */
  const camP = new T.Vector3().copy(camKeys[0].p);
  const camL = new T.Vector3().copy(camKeys[0].l);
  let lastNow = 0;
  const tmpV = new T.Vector3();

  let stageRaf = 0;
  let lastRenderAt = 0;
  function frame(now) {
    if (document.hidden) { stageRaf = 0; return; }
    if (isSoftwareGL && lastRenderAt && now - lastRenderAt < 250) {
      stageRaf = requestAnimationFrame(frame);
      return;
    }
    lastRenderAt = now;
    const time = now * 0.001;
    const max = maxScroll;
    let s = computeS();

    const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016;
    if (playing) {
      if (Math.abs(scrollY - filmY) > 14) { setPlaying(false); }
      else {
        filmY = Math.min(max, filmY + filmSpeed(s) * dt);
        window.scrollTo(0, filmY);
        if (filmY >= max - 1) setPlaying(false);
        s = computeS();
      }
    }
    lastNow = now;

    // Camera eases between the keys on either side of s (frame-rate independent)
    const f = clamp(s - 0.5, 0, N - 1);
    const i = Math.min(N - 2, Math.floor(f));
    const t = smooth(f - i);
    const a = camKeys[i], b = camKeys[i + 1];
    const camEase = 1 - Math.exp(-dt * 5.8);
    const ptrEase = 1 - Math.exp(-dt * 3.5);
    camP.lerp(tmpV.lerpVectors(a.p, b.p, t), camEase);
    camL.lerp(tmpV.lerpVectors(a.l, b.l, t), camEase);
    pmx += (mx - pmx) * ptrEase; pmy += (my - pmy) * ptrEase;
    cam.position.set(camP.x + pmx * 0.35, camP.y - pmy * 0.2, camP.z);
    cam.lookAt(camL);

    // Models: assemble as the scene arrives, then keep working
    let hit = null, bestBld = 0;
    activeAsm = null;
    if (pointerMoved) hoverA = null;
    const exEase = 1 - Math.exp(-dt * 4.0);
    const manEase = 1 - Math.exp(-dt * 5.0);
    assemblies.forEach(A => {
      const d = Math.abs(s - (A.scene + 0.5));
      const exTarget = smooth(clamp((d - 0.16) / 0.94, 0, 1));
      A.ex += (exTarget - A.ex) * exEase;
      const bld = 1 - exTarget;
      A.bld = bld;
      if (bld > bestBld) { bestBld = bld; activeAsm = A; }
      A.group.visible = d < 1.08;
      if (!A.group.visible) return;

      A.group.rotation.y = (A.userRotY || 0);
      A.group.rotation.x = (A.userRotX || 0);
      A.manualEx += (A.manualTarget - A.manualEx) * manEase;
      const exScale = Math.max(A.ex, A.manualEx) * 1.85;
      const visFade = smooth(clamp(1 - (d - 0.72) / 0.52, 0, 1));
      const activeIdx = (hoverA === A && hoverPt && hoverPt.key === A.key) ? hoverPt.idx : (A.chipHover ? A.chipIdx : A.selectedIdx);
      const hasActive = activeIdx >= 0;
      A.parts.forEach(pt => {
        const climbingFigure = A.key === 'solo' && pt.line.userData.name === 'Hunter climbing the rank stairs';
        const climbCycle = (time % 14);
        const climb = climbingFigure ? (climbCycle < 9 ? smooth(climbCycle / 9) : 1) : 0;
        const resetFade = climbingFigure && climbCycle > 11 ? 1 - smooth((climbCycle - 11) / 3) : 1;
        pt.line.position.set(
          (climbingFigure ? -1.43 + climb * 1.95 : pt.basePos.x) + pt.e.x * exScale,
          (climbingFigure ? 0.85 + climb * 1.02 + Math.sin(time * 7) * 0.035 : pt.basePos.y) + pt.e.y * exScale,
          (climbingFigure ? 1.22 : pt.basePos.z) + pt.e.z * exScale
        );
        if (pt.mot && !reduce) {
          pt.line.rotation.set(
            pt.mot.swingX ? Math.sin(time * (pt.mot.freq || 1.85)) * pt.mot.swingX : 0,
            0,
            pt.mot.spinZ ? time * pt.mot.spinZ : 0
          );
        } else {
          pt.line.rotation.set(0, 0, 0);
        }
        const isOn = hasActive && pt.idx === activeIdx;
        const flick = pt.accent ? 0.85 + 0.15 * Math.sin(time * 6 + pt.e.x * 9) : 1;
        const baseOp = isOn ? 1 : (hasActive ? 0.28 : (pt.accent ? 0.96 : 0.56) * flick);
        pt.mat.opacity = baseOp * visFade * resetFade;
        pt.mat.color.setHex(isOn ? 0xff8b67 : (pt.accent ? ACC : (themeL ? 0xffffff : 0xf4f4f0)));
      });

      // Packets travel smoothly along the exact flow polylines once assembled
      A.packets.forEach((p, j) => {
        const tt = fract(time * p.spd + p.ph);
        const pts = p.pts;
        let L = 0; const ls = [];
        for (let q = 0; q < pts.length - 1; q++) {
          const d = Math.hypot(pts[q + 1][0] - pts[q][0], pts[q + 1][1] - pts[q][1], pts[q + 1][2] - pts[q][2]);
          ls.push(d); L += d;
        }
        let rem = tt * L, pt = pts[0];
        for (let q = 0; q < ls.length; q++) {
          if (rem <= ls[q] || q === ls.length - 1) {
            const f = Math.min(1, rem / (ls[q] || 1));
            pt = [pts[q][0] + (pts[q + 1][0] - pts[q][0]) * f, pts[q][1] + (pts[q + 1][1] - pts[q][1]) * f, pts[q][2] + (pts[q + 1][2] - pts[q][2]) * f];
            break;
          }
          rem -= ls[q];
        }
        const o = j * 3;
        A.pkPos[o] = pt[0];
        A.pkPos[o + 1] = pt[1];
        A.pkPos[o + 2] = pt[2];
      });
      A.pk.geometry.attributes.position.needsUpdate = true;
      A.pk.material.opacity = 0.95 * smooth(clamp((bld - 0.5) * 2, 0, 1));

      // Pulse rings at the active parts
      A.rings.forEach((r, j) => {
        const ff = fract(time * 0.35 + j / A.rings.length);
        r.scale.setScalar(0.2 + ff * 1.5);
        r.material.opacity = (1 - ff) * 0.8 * bld;
      });

      // Neural network: a wave of activation moves through the layers
      if (A.nn) {
        const nn = A.nn;
        const w = fract(time * 0.5) * nn.L;
        const act = nn.layers.map((_, l) => clamp(1 - Math.abs(w - (l + 0.5)) / 1.1, 0, 1));
        nn.layers.forEach((cnt, l) => {
          nn.nodeIdx[l].forEach(ix => {
            const v = 0.22 + 0.78 * act[l];
            nn.colors[ix * 3] = v;
            nn.colors[ix * 3 + 1] = v * (0.35 + 0.4 * act[l]);
            nn.colors[ix * 3 + 2] = v * 0.22;
          });
        });
        nn.nodes.geometry.attributes.color.needsUpdate = true;
        nn.edges.forEach((e, l) => { e.material.opacity = (0.12 + 0.6 * Math.max(act[l], act[l + 1] || 0)) * bld; });
      }

      // Hover: the nearest part under the pointer
      if (pointerMoved && !hit) {
        ray.setFromCamera(mouse, cam);
        const hits = ray.intersectObjects(A.parts.map(pt => pt.line), false);
        if (hits.length) { hit = hits[0].object; hoverA = A; }
      }
    });

    if (pointerMoved) {
      pointerMoved = false;
      hoverPt = hit ? { name: hit.userData.name, accent: hit.userData.accent, idx: hit.userData.idx, key: hit.userData.key } : null;
      hoverKarkala = false;
      if (!hoverPt && cg.visible) {
        ray.setFromCamera(mouse, cam);
        if (ray.intersectObjects([dot], false).length) hoverKarkala = true;
      }
    }
    if (hoverKarkala && !dragA) {
      hud.textContent = 'Karkala · 13.215° N, 74.9925° E — Click to open map';
      hud.classList.add('acc', 'on');
      if (document.body.style.cursor !== 'pointer') document.body.style.cursor = 'pointer';
    } else if (hoverPt && !dragA) {
      hud.textContent = hoverPt.name;
      hud.classList.toggle('acc', !!hoverPt.accent);
      hud.classList.add('on');
      if (document.body.style.cursor !== 'pointer') document.body.style.cursor = 'pointer';
    } else {
      if (hud.classList.contains('on')) hud.classList.remove('on');
      if (!dragA && document.body.style.cursor !== '') document.body.style.cursor = '';
    }

    { const M = body.classList.contains('paper') ? 2 : body.classList.contains('light') ? 1 : 0; if (M !== themeL) { themeL = M; const c = M === 2 ? 0x1d4ed8 : M === 1 ? 0xffffff : 0xf4f4f0; floorGrid.visible = M !== 2; floorGridPaper.visible = M === 2; lineIn.color.setHex(c); lineIn.opacity = M ? 0.72 : 0.5; coreMat.color.setHex(M === 2 ? 0xeef3fb : M === 1 ? 0x062048 : 0x060707); gratMat.color.setHex(c); landMat.color.setHex(c); hubMat.color.setHex(c); assemblies.forEach(a => { a.lineIn.color.setHex(c); a.lineIn.opacity = M ? 0.84 : 0.5; }); ringMat.color.setHex(c); renderer.setClearColor(M === 2 ? 0xf5f7fb : M === 1 ? 0x123b69 : 0x111414, 1); } }
    // Contact 3D world globe: implode on scroll in, explode radially on scroll out & into chapters
    {
      const dg = Math.abs(s - (cg.userData.scene + 0.5));
      const expTop = expBounds ? expBounds.top - scrollY : 0;
      const expBottom = expBounds ? expBounds.bottom - scrollY : 0;
      const inExp = expBounds ? clamp((expBottom - innerHeight * 0.2) / (innerHeight * 0.6), 0, 1) : 0;
      const pastContact = expBounds ? clamp((innerHeight - expTop) / (innerHeight * 0.72), 0, 1) : 0;
      const gExT = clamp(Math.max(smooth(clamp((dg - 0.04) / 0.52, 0, 1)), pastContact * 0.85), 0, 1);
      cg.userData.ex += (gExT - cg.userData.ex) * 0.16;
      const gEx = cg.userData.ex;
      const baseFade = smooth(clamp(1 - (dg - 0.55) / 0.43, 0, 1));
      const gFade = Math.max(baseFade * smooth(clamp(1 - pastContact * 1.1, 0, 1)), inExp * pastContact * 0.34);
      cg.visible = (dg < 0.98 || inExp > 0.01) && gFade > 0.005;
      if (cg.visible) {
        if (1 - gExT > bestBld) { bestBld = 1 - gExT; activeAsm = cg.userData; }
        cg.rotation.y = cg.userData.userRotY + (dragA === cg.userData ? 0 : Math.sin(time * 0.18) * 0.18);
        cg.rotation.x = cg.userData.userRotX;
        const karkalaFocus = 1 - smooth(clamp(dg / 0.72, 0, 1));
        cg.scale.setScalar(1 + karkalaFocus * 0.075);
        globeCore.scale.setScalar(Math.max(0.25, 1 - gEx * 0.35));
        globeAtmosphere.scale.setScalar(Math.max(0.25, 1 - gEx * 0.35) * (1 + Math.sin(time * 1.1) * 0.012));
        atmosphereMat.opacity = 0.004;
        coreMat.opacity = 0.92 * gFade;
        globeGrat.scale.setScalar(1 + gEx * 0.95);
        globeLand.scale.setScalar(1 + gEx * 1.75);
        arcsGroup.scale.setScalar(1 + gEx * 2.0);
        pinGroup.position.copy(karkalaN.clone().multiplyScalar(gEx * 4.2));
        // Flying packets along great-circle arcs
        arcCurves.forEach((cv, ci) => {
          const u = fract(time * (0.28 + ci * 0.03) + ci * 0.19);
          const pt = cv.getPoint(u);
          gPkPos[ci * 3] = pt.x; gPkPos[ci * 3 + 1] = pt.y; gPkPos[ci * 3 + 2] = pt.z;
        });
        gPkGeo.attributes.position.needsUpdate = true;
        gratMat.opacity = 0.16 * gFade;
        eqMat.opacity = 0.32 * gFade;
        landMat.opacity = 0.88 * gFade;
        arcMat.opacity = 0.55 * gFade;
        hubMat.opacity = 0.9 * gFade;
        gPkMat.opacity = 0.95 * gFade * smooth(clamp(1 - gEx * 2, 0, 1));
      }
    }
    // Hero card stack tilts with the pointer and drifts on its own
    if (stack) {
      const yaw = pmx * 14 - 6 + Math.sin(time * 0.5) * 3;
      const pitch = -pmy * 8 + 3 + Math.cos(time * 0.4) * 1.5;
      const zp = clamp(scrollY / innerHeight, 0, 1); stack.style.transform = 'translate3d(0,' + (-zp * 90).toFixed(1) + 'px,' + (60 - zp * 300).toFixed(1) + 'px) rotateX(' + pitch.toFixed(2) + 'deg) rotateY(' + yaw.toFixed(2) + 'deg)';
    }

    // Progress and rail
    const p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
    progress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    if (fOpen) {
      fFill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      const pct = Math.round(p * 100) + '%';
      if (pct !== lastPct) { fPct.textContent = pct; lastPct = pct; }
    }
    const active = Math.min(N - 1, Math.floor(s));
    dots.forEach((d, j) => d.classList.toggle('on', j === active));

    window.sheetFrame?.(activeAsm, cam, world, dt);
    renderer.render(world, cam);
    stageRaf = requestAnimationFrame(frame);
  }
  const shouldRunStage = () => !document.hidden && innerWidth > 820;
  if (shouldRunStage()) stageRaf = requestAnimationFrame(frame);
  addEventListener('resize', () => {
    if (shouldRunStage() && !stageRaf) { lastNow = performance.now(); stageRaf = requestAnimationFrame(frame); }
    else if (!shouldRunStage() && stageRaf) { cancelAnimationFrame(stageRaf); stageRaf = 0; }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (shouldRunStage() && !stageRaf) {
      lastNow = performance.now();
      stageRaf = requestAnimationFrame(frame);
    }
  });

  /* ---------- nav: highlight the section in view ---------- */
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  if (navLinks.length) {
    const map = new Map(navLinks.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(a => a.classList.remove('on'));
        const a = map.get(e.target.id);
        if (a) a.classList.add('on');
      }
    }), { rootMargin: '-45% 0px -50% 0px' });
    [...map.keys()].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
  }
})();

/* ============================================================
   Page chrome: reveals, typed joke, copy, pronunciation, filters, playbook, back to top
   ============================================================ */
(function () {
  // Reveal the persistent warning gate immediately; there is no animated preloader.
  document.body.classList.add('ready');
  document.dispatchEvent(new Event('portfolio:ready'));

  // site-motion.js replaces the CSS reveal with anime.js when it is available.
  // Resolve the hook at callback time because that script loads after this one.
  const reveal = (els) => {
    const hook = window.__portfolioReveal;
    if (typeof hook === 'function') hook(els);
    else els.forEach(el => el.classList.add('on'));
  };
  const io = new IntersectionObserver(es => {
    const visible = es.filter(e => e.isIntersecting).map(e => e.target);
    if (!visible.length) return;
    reveal(visible);
    visible.forEach(el => io.unobserve(el));
  }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv,[data-reveal]').forEach(el => io.observe(el));

  // Typed joke, starts when it comes into view
  const jt = document.querySelector('.joke-text');
  if (jt) {
    const full = jt.dataset.text;
    jt.textContent = '';
    const jio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      jio.disconnect();
      let i = 0;
      const step = () => {
        jt.textContent = full.slice(0, i);
        if (i++ < full.length) setTimeout(step, 22);
        else {
          (jt.dataset.highlight || '').split('|').filter(Boolean).forEach((phrase) => {
            const walker = document.createTreeWalker(jt, NodeFilter.SHOW_TEXT);
            let node;
            while ((node = walker.nextNode())) {
              const start = node.textContent.indexOf(phrase);
              if (start < 0) continue;
              const before = node.textContent.slice(0, start);
              const after = node.textContent.slice(start + phrase.length);
              const accent = document.createElement('em');
              accent.className = 'joke-highlight';
              accent.textContent = phrase;
              node.textContent = before;
              node.after(accent, document.createTextNode(after));
              break;
            }
          });
        }
      };
      step();
    }), { threshold: 0.4 });
    jio.observe(jt);
  }

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = 'Copied'; }
      catch (e) {
        const r = document.createRange();
        r.selectNodeContents(btn.previousElementSibling);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        btn.textContent = 'Selected';
      }
      setTimeout(() => btn.textContent = 'Copy', 1600);
    });
  });

  const pr = document.getElementById('pron');
  if (pr) pr.addEventListener('click', () => {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance('Royson Salis'); u.rate = 0.92;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
    const old = pr.textContent; pr.textContent = '♪ ROY-son SAH-lis';
    setTimeout(() => { pr.textContent = old; }, 1800);
  });

  const fb = [...document.querySelectorAll('.xp-filters button')];
  const items = [...document.querySelectorAll('#timeline > li')];
  fb.forEach(b => b.addEventListener('click', () => {
    const cat = b.dataset.exp;
    fb.forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-selected', String(on)); });
    items.forEach(li => { li.hidden = cat !== 'all' && li.dataset.cat !== cat; });
  }));

  const pt = [...document.querySelectorAll('.pb-tabs button')];
  const pp = [...document.querySelectorAll('[data-pbp]')];
  pt.forEach(b => b.addEventListener('click', () => {
    const i = b.dataset.pb;
    pt.forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-selected', String(on)); });
    pp.forEach(p => { p.hidden = p.dataset.pbp !== i; });
  }));

  const tt = document.getElementById('totop');
  if (tt) {
    addEventListener('scroll', () => tt.classList.toggle('on', scrollY > innerHeight), { passive: true });
    tt.addEventListener('click', () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  }
})();

/* ============================================================
   Plates: the old site's interactive 3D model, opened from each project.
   Drag to rotate, tap a number to name a part, explode view, animated flows and pulses.
   ============================================================ */
(function () {
  if (typeof XR === 'undefined') return;
  const md = document.getElementById('md'), mp = document.getElementById('mp');
  if (!md || !mp) return;
  const COL = { map: '#ff5a36', aris: '#ff5a36', armor: '#ff5a36', nutri: '#ff5a36', saas: '#ff5a36', resume: '#ff5a36', doc: '#ff5a36', fund: '#ff5a36', solo: '#ff5a36', pie: '#ff5a36' };
  const NAME = { map: 'Microservice Mapper', aris: 'ARIS', armor: 'ARMOR', nutri: 'NutriTech', saas: 'SaaS Suite', resume: 'Resume Checker', doc: 'DocChat', fund: 'MITE Fundraiser', solo: 'Solo Leveling', pie: 'PIE-auto', rover: 'Trash-Collecting Rover', gesture: 'Hand-Gesture PC Control', watch: 'ESP8266 Wristwatch' };
  let xv = null, opener = null;

  function close() {
    if (xv) { xv.destroy(); xv = null; }
    md.hidden = true;
    document.body.classList.remove('lock');
    if (opener && opener.focus) opener.focus();
  }

  function open(key) {
    opener = document.activeElement;
    const M = XR.M[key]();
    const acc = COL[key] || '#ff5a36';
    const sec = document.querySelector(`[data-model="${key}"]`);
    const kicker = sec?.querySelector('.kicker')?.textContent?.trim() || ('Plate · ' + NAME[key]);
    const lede = sec?.querySelector('.lede')?.textContent?.trim() || '';
    const desc = sec?.querySelector('p:not(.lede):not(.metric)')?.textContent?.trim() || '';
    const metric = sec?.querySelector('.metric')?.textContent?.trim() || '';
    const extLink = sec?.querySelector('.card-links a');
    const detailPoints = sec ? [...sec.querySelectorAll('.project-details li')].map(li => li.textContent.trim()).filter(Boolean) : [];

    mp.innerHTML =
      '<div class="mp-head">' +
        '<div><p class="mono mut" id="pm-kicker"></p><h2>' + NAME[key] + '</h2></div>' +
        '<div class="mp-head-actions">' +
          (extLink ? '<a class="hb mp-ext" target="_blank" rel="noopener"></a>' : '') +
          '<button class="mx hb" type="button">Close ✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="mb"><div class="ma">' +
      '<canvas id="pm-3d" aria-label="Interactive 3D model of ' + NAME[key] + '"></canvas>' +
      '<div class="ma-bar"><div class="mono rd">Drag to rotate · tap a number · ' + M.parts.length + ' parts</div>' +
      '<button type="button" class="xb mono" id="pm-xb">Explode view</button></div>' +
      '</div><div class="mp-side">' +
      '<div class="mp-brief">' +
        (lede ? '<p class="mp-lede" id="pm-lede"></p>' : '') +
        (desc ? '<p class="mp-desc" id="pm-desc"></p>' : '') +
        (detailPoints.length ? '<ul class="mp-details-list" id="pm-details-list"></ul>' : '') +
        (metric ? '<p class="mp-metric mono" id="pm-metric"></p>' : '') +
      '</div>' +
      '<div class="mp-inspector" id="pm-inspector">' +
        '<span class="mp-insp-k mono">SELECTED COMPONENT</span>' +
        '<b id="pm-insp-title">Hover or tap any part (' + M.parts.length + ' total)</b>' +
        '<p id="pm-insp-body">Highlight a numbered node on the 3D model or pick a part below to inspect its role in the system.</p>' +
      '</div>' +
      '<ol class="co mono" id="pm-list"></ol>' +
      '</div></div>';

    document.getElementById('pm-kicker').textContent = kicker;
    if (lede) document.getElementById('pm-lede').textContent = lede;
    if (desc) document.getElementById('pm-desc').textContent = desc;
    if (detailPoints.length) {
      const ul = document.getElementById('pm-details-list');
      detailPoints.forEach(pt => {
        const li = document.createElement('li');
        li.textContent = pt;
        ul.appendChild(li);
      });
    }
    if (metric) document.getElementById('pm-metric').textContent = metric;
    if (extLink) {
      const a = mp.querySelector('.mp-ext');
      a.href = extLink.href;
      a.textContent = extLink.textContent.trim();
    }

    const inspTitle = document.getElementById('pm-insp-title');
    const inspBody = document.getElementById('pm-insp-body');
    const list = document.getElementById('pm-list');
    const insp = document.getElementById('pm-inspector');
    mp.querySelector('.ma').insertBefore(insp, mp.querySelector('.ma-bar'));
    M.parts.forEach((q, i) => {
      const li = document.createElement('li');
      li.tabIndex = 0; li.dataset.i = i;
      li.innerHTML = '<i>' + (i + 1) + '</i><span></span>';
      li.querySelector('span').textContent = q.n;
      list.appendChild(li);
    });
    const hl = i => {
      if (xv) xv.hl(i);
      insp.classList.toggle('active', i >= 0);
      [...list.children].forEach((l, k) => l.classList.toggle('on', k === i));
      if (i >= 0 && M.parts[i]) {
        const q = M.parts[i];
        inspTitle.textContent = String(i + 1).padStart(2, '0') + ' · ' + q.n;
        inspBody.textContent = q.x || q.d || q.desc || 'Active subsystem in ' + NAME[key] + '. Click or drag on the 3D plate to inspect connections.';
      } else {
        inspTitle.textContent = 'Hover or tap any part (' + M.parts.length + ' total)';
        inspBody.textContent = 'Highlight a numbered node on the 3D model or pick a part below to inspect its role in the system.';
      }
    };
    list.addEventListener('mouseover', e => { const l = e.target.closest('li'); if (l) hl(+l.dataset.i); });
    list.addEventListener('mouseleave', () => hl(-1));
    list.addEventListener('focusin', e => { const l = e.target.closest('li'); if (l) hl(+l.dataset.i); });

    md.hidden = false;
    document.body.classList.add('lock');
    mp.querySelector('.mx').onclick = close;

    const cv = document.getElementById('pm-3d');
    xv = XR.view(cv, M, { acc, glow: .4, wash: false, bright: 1.8, interactive: true, tags: true, spin: 0, dpr: 2, onPick: hl });
    xv.start();
    const firstHot = M.parts.findIndex(p => p.c);
    hl(firstHot >= 0 ? firstHot : 0);

    let ex = 0;
    const xb = document.getElementById('pm-xb');
    xb.onclick = () => {
      ex = ex ? 0 : 1;
      xv.explode(ex);
      xb.classList.toggle('on', !!ex);
      xb.textContent = ex ? 'Assemble' : 'Explode view';
    };
    mp.querySelector('.mx').focus();
  }

  // Merged "View Details ↗" button inside .card-links on each project panel
  document.querySelectorAll('[data-model]').forEach(sec => {
    const key = sec.dataset.model;
    if (!XR.M[key]) return;
    const panel = sec.querySelector('.panel');
    if (!panel) return;
    sec.querySelectorAll('.view-details').forEach(vd => vd.remove());
    const linksWrap = sec.querySelector('.card-links') || (() => {
      const d = document.createElement('div');
      d.className = 'card-links';
      panel.appendChild(d);
      return d;
    })();
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'plate-btn mono';
    b.textContent = 'View Details ↗';
    b.addEventListener('click', () => open(key));
    linksWrap.prepend(b);
  });

  addEventListener('keydown', e => { if (e.key === 'Escape' && !md.hidden) close(); });
})();

/* theme switch: on hold for now
(() => {
  const body = document.body, dock = document.querySelector('.top'); if (!dock) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'themeSw'; b.className = 'sw'; b.title = 'Black = dark mode · Blue = light mode';
  b.setAttribute('aria-label', 'Switch between black dark mode and blue light mode'); b.innerHTML = '<span>Black</span><span>Blue</span><i></i>';
  b.addEventListener('click', () => body.classList.toggle('light')); dock.appendChild(b);
})();
*/

/* Clear the fixed section dock while the footer is in view. */
(() => {
  const footer = document.querySelector('.foot'), dock = document.querySelector('.top'); if (!footer || !dock) return;
  const io = new IntersectionObserver(([entry]) => document.body.classList.toggle('footer-in-view', entry.isIntersecting), { threshold: 0.01 }); io.observe(footer);
})();
