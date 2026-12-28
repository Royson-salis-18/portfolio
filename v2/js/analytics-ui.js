(() => {
  const PORTFOLIO_SECTIONS = [
    { id: 'top', label: '01 · Hero Desk', group: 'Hero' },
    { id: 'mobile-home', label: '01b · Mobile Home', group: 'Hero' },
    { id: 'rca', label: '02 · Microservice Mapper', group: 'Systems' },
    { id: 'aris', label: '03 · ARIS Telemetry', group: 'Systems' },
    { id: 'armor', label: '04 · ARMOR Safety', group: 'Systems' },
    { id: 'nutri', label: '05 · NutriTech', group: 'Systems' },
    { id: 'pie', label: '06 · PIE Climate', group: 'Systems' },
    { id: 'resume', label: '07 · Resume Matcher', group: 'Systems' },
    { id: 'doc', label: '08 · Doc-RAG', group: 'Systems' },
    { id: 'fund', label: '09 · FundPulse', group: 'Systems' },
    { id: 'solo', label: '10 · Solo Leveling', group: 'Systems' },
    { id: 'rover', label: '11 · Rover CAD', group: 'Systems' },
    { id: 'saas', label: '12 · SaaS Monitor', group: 'Systems' },
    { id: 'gesture', label: '13 · Gesture Control', group: 'Systems' },
    { id: 'watch', label: '14 · Watch Telemetry', group: 'Systems' },
    { id: 'contact', label: '15 · Location & Contact', group: 'Contact' },
    { id: 'experience', label: '16 · Experience', group: 'Experience' },
    { id: 'about', label: '17 · Profile & Stack', group: 'Skills' },
    { id: 'interests', label: '18 · Interests', group: 'Interests' },
    { id: 'joke', label: '19 · Interlude', group: 'Interlude' },
    { id: 'also', label: '20 · Experiments', group: 'Experiments' },
    { id: 'footer', label: '21 · Footer Dock', group: 'Footer' }
  ];

  const INSTRUMENTED_EVENTS = [
    'pageview', 'section_view', 'scroll_depth', 'project_open', 'project_explode',
    'card_flip', 'theme_toggle', 'robot_click', 'tour_start', 'audio_play',
    'nav_click', 'contact_click', 'legacy_open', 'external_link', 'map_open'
  ];

  const state = {
    view: 'overview',
    range: '7d',
    customFrom: '',
    customTo: '',
    metric: 'views',
    memToken: '',
    data: null,
    pollMs: 15000,
    pollTimer: 0,
    conn: 'connected',
    lastSync: null,
    selectedSessionId: null,
    evFilter: { type: 'all', device: 'all', sec: 'all', q: '', page: 1 },
    visFilter: { q: '', sort: 'lastSeen', dir: 'desc', page: 1 },
    sessFilter: { q: '', page: 1 }
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDur = (sec) => {
    if (sec == null || Number.isNaN(sec)) return 'Insufficient data';
    const s = Math.round(sec);
    return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
  };
  const fmtPct = (num, den) => (den > 0 ? `${Math.min(100, Math.round((num / den) * 100))}%` : 'Insufficient data');

  // Clock
  function updateClock() {
    const el = $('clockText');
    if (el) el.textContent = new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
  }
  updateClock();
  setInterval(updateClock, 15000);

  function setConn(status) {
    state.conn = status;
    const pill = $('connPill');
    const txt = $('connText');
    if (!pill || !txt) return;
    pill.className = `conn-pill mono ${status}`;
    txt.textContent = status === 'connected'
      ? `CONNECTED · ${state.pollMs ? `${state.pollMs / 1000}s` : 'MANUAL'}`
      : status === 'reconnecting' ? 'RECONNECTING' : 'OFFLINE';
  }

  function updateSidebarBadges() {
    const d = state.data;
    if (!d) return;
    const map = {
      overview: d.totals?.views || 0,
      visitors: d.totals?.uniqueVisitors || 0,
      sessions: (d.sessions || []).length,
      stream: (d.recent || []).length,
      health: d.health?.kvErrors ? 'WARN' : 'OK'
    };
    document.querySelectorAll('.nav-item').forEach((btn) => {
      const b = btn.querySelector('.nav-badge');
      if (b && map[btn.dataset.view] !== undefined) b.textContent = map[btn.dataset.view];
    });
  }

  function sparklineSvg(vals, color = '#ff5a36') {
    if (!vals.length) return '';
    const max = Math.max(1, ...vals);
    const w = 74, h = 22;
    const pts = vals.map((v, i) => [(i / Math.max(1, vals.length - 1)) * w, h - (v / max) * (h - 4) - 2]);
    let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const cx = (x0 + x1) / 2;
      d += ` C ${cx.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
    }
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }

  function renderDonut(entries, centerLabel, colors = ['#ff5a36', '#38bdf8', '#a78bfa', '#525866']) {
    const total = entries.reduce((a, [, v]) => a + v, 0);
    const r = 42, c = 2 * Math.PI * r;
    let offset = 0;
    const arcs = total > 0
      ? entries.map(([, v], i) => {
          const len = (v / total) * c;
          const seg = `<circle cx="56" cy="56" r="${r}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="12" stroke-dasharray="${len.toFixed(2)} ${(c - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 56 56)"/>`;
          offset += len;
          return seg;
        }).join('')
      : `<circle cx="56" cy="56" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="12"/>`;

    return `<div class="donut-wrap">
      <svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true">
        <circle cx="56" cy="56" r="${r}" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="12"/>
        ${arcs}
        <text x="56" y="54" text-anchor="middle" fill="#f4f5f7" font-family="Space Grotesk" font-size="20" font-weight="600">${total}</text>
        <text x="56" y="69" text-anchor="middle" fill="#737b88" font-family="JetBrains Mono" font-size="9">${esc(centerLabel)}</text>
      </svg>
      <div class="donut-legend">
        ${entries.map(([k, v], i) => `
          <div class="donut-row">
            <span class="dot-lbl"><i class="dot-swatch" style="background:${colors[i % colors.length]}"></i>${esc(k)}</span>
            <span class="mono">${v} <span style="color:var(--dim);">(${total ? Math.round((v / total) * 100) : 0}%)</span></span>
          </div>`).join('')}
      </div>
    </div>`;
  }

  function deltaBadge(cur, prev) {
    if (prev == null || prev === 0) return '<span class="delta-na mono">No prior period</span>';
    const pct = Math.round(((cur - prev) / prev) * 100);
    const cls = pct > 0 ? 'delta-up' : pct < 0 ? 'delta-down' : 'delta-na';
    return `<span class="${cls} mono">${pct > 0 ? '+' : ''}${pct}% vs prev</span>`;
  }

  function renderTimeSeries(series, metric) {
    if (!series || !series.length) return '<div class="empty-state">No time-series data recorded for this range.</div>';
    const vals = series.map((d) => Number(d[metric]) || 0);
    const max = Math.max(1, ...vals);
    const w = 820, h = 220, padL = 38, padR = 16, padT = 18, padB = 28;
    const cw = w - padL - padR, ch = h - padT - padB;
    const xAt = (i) => padL + (i / Math.max(1, series.length - 1)) * cw;
    const yAt = (v) => padT + ch - (v / max) * ch;

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const y = padT + ch - t * ch;
      const lbl = Math.round(max * t);
      return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="rgba(255,255,255,0.06)"/><text x="${padL - 8}" y="${y + 3}" text-anchor="end" fill="#737b88" font-size="10" font-family="JetBrains Mono">${lbl}</text>`;
    }).join('');

    const coords = series.map((_, i) => [xAt(i), yAt(vals[i])]);
    let spline = `M ${coords[0][0].toFixed(1)},${coords[0][1].toFixed(1)}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const [x0, y0] = coords[i], [x1, y1] = coords[i + 1];
      const cx = (x0 + x1) / 2;
      spline += ` C ${cx.toFixed(1)},${y0.toFixed(1)} ${cx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
    }
    const areaPath = `${spline} L ${coords[coords.length - 1][0].toFixed(1)},${(padT + ch).toFixed(1)} L ${coords[0][0].toFixed(1)},${(padT + ch).toFixed(1)} Z`;
    const dots = coords.map(([cx, cy], i) => `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.2" fill="#f4f5f7" stroke="#ff5a36" stroke-width="1.5"><title>${series[i].date}: ${vals[i]} ${metric}</title></circle>`).join('');
    const step = Math.max(1, Math.ceil(series.length / 8));
    const xLabels = series.map((d, i) => (i % step === 0 || i === series.length - 1)
      ? `<text x="${xAt(i).toFixed(1)}" y="${h - 6}" text-anchor="middle" fill="#737b88" font-size="10" font-family="JetBrains Mono">${d.date.slice(5)}</text>`
      : '').join('');

    return `<div class="chart-wrap"><svg class="chart-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <defs>
        <pattern id="diagHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,90,54,0.16)" stroke-width="2" />
        </pattern>
      </defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#diagHatch)"/>
      <path d="${spline}" fill="none" stroke="#f4f5f7" stroke-width="2" stroke-linecap="round"/>
      ${dots}
      ${xLabels}
    </svg></div>`;
  }

  function renderBarList(entries, total, colorClass = '') {
    if (!entries.length) return '<div class="empty-state">No recorded data yet.</div>';
    const max = Math.max(1, ...entries.map((e) => e[1]));
    return `<div class="bar-list">${entries.map(([k, v]) => `
      <div class="bar-row">
        <span class="mono" title="${esc(k)}" style="overflow:hidden;text-overflow:ellipsis;">${esc(k)}</span>
        <div class="bar-track"><div class="bar-fill ${colorClass}" style="width:${Math.round((v / max) * 100)}%"></div></div>
        <span class="mono">${v}${total ? ` (${Math.round((v / total) * 100)}%)` : ''}</span>
      </div>`).join('')}</div>`;
  }

  function renderOverview(d) {
    const t = d.totals || {};
    const visitors = d.visitors || [];
    const sessions = d.sessions || [];
    const returning = visitors.filter((v) => (v.sessions || []).length > 1).length;
    const durs = sessions.map((s) => s.dur).filter((x) => x > 0);
    const avgDur = durs.length ? durs.reduce((a, b) => a + b, 0) / durs.length : null;
    const depths = sessions.map((s) => s.maxDepth).filter((x) => x >= 0);
    const avgDepth = depths.length ? Math.round(depths.reduce((a, b) => a + b, 0) / depths.length) : null;
    const engagedSess = sessions.filter((s) => (s.interactions || 0) > 0 || (s.maxDepth || 0) >= 50).length;
    const engRate = sessions.length ? Math.round((engagedSess / sessions.length) * 100) : null;

    const ev = d.events || {};
    const projViews = Object.entries(ev).filter(([k]) => k.startsWith('project_open:') || k.startsWith('project_explode:')).reduce((a, [, v]) => a + v, 0);
    const extClicks = Object.entries(ev).filter(([k]) => k.startsWith('external_link:') || k.startsWith('contact_click:')).reduce((a, [, v]) => a + v, 0);

    const series = d.dailySeries || [];
    const half = Math.floor(series.length / 2);
    const sumSlice = (arr, key) => arr.reduce((a, x) => a + (Number(x[key]) || 0), 0);
    const prevViews = half ? sumSlice(series.slice(0, half), 'views') : null;
    const curViews = half ? sumSlice(series.slice(half), 'views') : null;
    const prevInter = half ? sumSlice(series.slice(0, half), 'interactions') : null;
    const curInter = half ? sumSlice(series.slice(half), 'interactions') : null;

    const kpis = [
      { lbl: 'Total Page Views', ic: 'PV', val: t.views || 0, delta: deltaBadge(curViews, prevViews), spark: sparklineSvg(series.map((x) => x.views)), tip: 'Total recorded pageview events (excludes ignored owner IPs).' },
      { lbl: 'Unique Visitors', ic: 'UV', val: t.uniqueVisitors || 0, delta: '<span class="delta-na mono">Browser VID HLL</span>', spark: sparklineSvg(series.map((x) => x.visitors), '#38bdf8'), tip: 'Estimated unique browsers via localStorage anonymous VID (not raw IP).' },
      { lbl: 'Total Sessions', ic: 'SS', val: t.uniqueSessions || 0, delta: '<span class="delta-na mono">SessionStorage SID</span>', spark: sparklineSvg(series.map((x) => x.sessions), '#38bdf8'), tip: 'Unique tab/session IDs recorded.' },
      { lbl: 'Returning Visitors', ic: 'RV', val: visitors.length ? returning : 'Insufficient data', delta: visitors.length ? `<span class="delta-na mono">${Math.round((returning / visitors.length) * 100)}% of ${visitors.length}</span>` : '', spark: '', tip: 'Visitors with >1 distinct session ID.' },
      { lbl: 'Avg Session Duration', ic: 'TM', val: fmtDur(avgDur), delta: durs.length ? `<span class="delta-na mono">n=${durs.length} sessions</span>` : '', spark: '', tip: 'Mean session duration across sessions with recorded duration > 0s.' },
      { lbl: 'Avg Scroll Depth', ic: 'SC', val: avgDepth != null ? `${avgDepth}%` : 'Insufficient data', delta: depths.length ? `<span class="delta-na mono">n=${depths.length} sessions</span>` : '', spark: '', tip: 'Mean maximum scroll percentage reached per session.' },
      { lbl: 'Engagement Rate', ic: 'ER', val: engRate != null ? `${engRate}%` : 'Insufficient data', delta: sessions.length ? `<span class="delta-na mono">${engagedSess}/${sessions.length} engaged</span>` : '', spark: '', tip: 'Sessions with >=1 interaction or >=50% scroll depth.' },
      { lbl: 'Total Interactions', ic: 'IN', val: t.interactions || 0, delta: deltaBadge(curInter, prevInter), spark: sparklineSvg(series.map((x) => x.interactions)), tip: 'Total tracked click/action events (projects, nav, audio, external links).' },
      { lbl: 'Project Views', ic: 'PJ', val: projViews, delta: '<span class="delta-na mono">Plate + Explode</span>', spark: '', tip: 'Clicks on View Details ↗ (.plate-btn) and Explode (#pm-xb).' },
      { lbl: 'External Link Clicks', ic: 'EX', val: extClicks, delta: '<span class="delta-na mono">Outbound + Email</span>', spark: '', tip: 'Outbound links (GitHub, LinkedIn, Sylvedha) + mailto clicks.' }
    ];

    const sec = d.sections || {};
    const projMax = ['rca', 'aris', 'armor', 'nutri', 'pie', 'resume', 'doc', 'fund', 'solo', 'rover', 'saas', 'gesture', 'watch']
      .reduce((m, id) => Math.max(m, sec[id] || 0), 0);
    const contactAct = Object.entries(ev).filter(([k]) => k.startsWith('contact_click:')).reduce((a, [, v]) => a + v, 0);
    const devEntries = Object.entries(d.devices || {});

    return `
      <div class="kpi-grid">
        ${kpis.map((k) => `
          <div class="kpi-card" title="${esc(k.tip)}">
            <div class="kpi-top">
              <span class="kpi-lbl">${esc(k.lbl)}</span>
              <span class="kpi-icon-box">${esc(k.ic)}</span>
            </div>
            <div class="kpi-val">${esc(k.val)}</div>
            <div class="kpi-foot">${k.delta}${k.spark}</div>
          </div>`).join('')}
      </div>
      <div class="grid-main">
        <div class="panel">
          <div class="panel-head">
            <div>
              <h3 class="panel-title">Telemetry Time Series (${esc(d.range || '7d')})</h3>
              <div class="view-sub">Daily buckets in ${d.storage === 'kv' ? 'Upstash KV' : 'ephemeral memory'}. Zeroes reflect no recorded events.</div>
            </div>
            <div class="toolbar">
              ${['views', 'visitors', 'sessions', 'interactions'].map((m) => `<button class="btn ${state.metric === m ? 'primary' : ''}" data-metric="${m}" type="button">${m}</button>`).join('')}
            </div>
          </div>
          ${renderTimeSeries(series, state.metric)}
        </div>
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">Device Distribution</h3><span class="mono" style="font-size:11px;color:var(--dim);">All Pageviews</span></div>
          ${renderDonut(devEntries.length ? devEntries : [['desktop', 0], ['mobile', 0], ['tablet', 0]], 'VIEWS')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">Visitor Journey Flow</h3>
          <span class="mono" style="font-size:11px;color:var(--dim);">Progression across portfolio stages</span>
        </div>
        <div class="flow-grid">
          <div class="flow-node"><small class="mono">01 · ENTRY</small><b>${t.views || 0}</b><small>Pageviews</small></div>
          <div class="flow-node"><small class="mono">02 · HERO</small><b>${(sec.top || 0) + (sec['mobile-home'] || 0)}</b><small>Hero viewed</small></div>
          <div class="flow-node"><small class="mono">03 · SYSTEMS</small><b>${Math.max(projMax, sec['m-projects'] || 0)}</b><small>Projects reached</small></div>
          <div class="flow-node"><small class="mono">04 · CAREER</small><b>${Math.max(sec.experience || 0, sec['m-experience'] || 0)}</b><small>Experience</small></div>
          <div class="flow-node"><small class="mono">05 · CONTACT</small><b>${Math.max(sec.contact || 0, sec['m-contact'] || 0)}</b><small>Contact section</small></div>
          <div class="flow-node" style="border-color:rgba(255,90,54,0.35);"><small class="mono" style="color:var(--acc);">06 · ACTION</small><b>${contactAct}</b><small>Email clicks</small></div>
        </div>
      </div>
      <div class="grid-2">
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">Top Section Reach</h3><span class="mono" style="font-size:11px;color:var(--dim);">n=${t.views || 0} views</span></div>
          ${renderBarList(PORTFOLIO_SECTIONS.slice(0, 8).map((s) => [s.label, d.sections?.[s.id] || 0]), t.views || 0)}
        </div>
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">Top Recorded Actions</h3><span class="mono" style="font-size:11px;color:var(--dim);">n=${t.interactions || 0}</span></div>
          ${renderBarList(Object.entries(ev).sort((a, b) => b[1] - a[1]).slice(0, 8), t.interactions || 0, 'blue')}
        </div>
      </div>`;
  }

  function renderVisitors(d) {
    const visitors = d.visitors || [];
    const totalV = visitors.length;
    const firstTime = visitors.filter((v) => (v.sessions || []).length <= 1).length;
    const returning = totalV - firstTime;
    const avgSess = totalV ? (visitors.reduce((a, v) => a + (v.sessions || []).length, 0) / totalV).toFixed(2) : 'Insufficient data';

    const q = state.visFilter.q.toLowerCase();
    let rows = visitors.filter((v) => !q || v.vid.toLowerCase().includes(q) || (v.device || '').includes(q) || (v.browser || '').toLowerCase().includes(q));
    rows.sort((a, b) => {
      const k = state.visFilter.sort;
      const av = a[k] ?? 0, bv = b[k] ?? 0;
      const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
      return state.visFilter.dir === 'asc' ? cmp : -cmp;
    });
    const perPage = 15;
    const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
    const page = Math.min(state.visFilter.page, totalPages);
    const slice = rows.slice((page - 1) * perPage, page * perPage);

    return `
      <div class="notice">Privacy guarantee: Visitor IDs (<code>vid</code>) are anonymous browser tokens. Raw IP addresses are never exposed or claimed to represent unique humans.</div>
      <div class="kpi-grid">
        <div class="kpi-card"><span class="kpi-lbl">Tracked Visitors</span><div class="kpi-val">${totalV}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">First-Time</span><div class="kpi-val">${totalV ? firstTime : 'Insufficient data'}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Returning</span><div class="kpi-val">${totalV ? returning : 'Insufficient data'}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Avg Sessions / Visitor</span><div class="kpi-val">${avgSess}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Top Referrer</span><div class="kpi-val" style="font-size:16px;">${esc(Object.entries(d.referrers || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || 'direct')}</div></div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">Anonymous Visitor Directory (${rows.length})</h3>
          <input class="input" id="visSearch" placeholder="Filter by VID, device, browser..." value="${esc(state.visFilter.q)}">
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr>
              <th data-vsort="vid">VISITOR ID</th>
              <th data-vsort="firstSeen">FIRST SEEN</th>
              <th data-vsort="lastSeen">LAST SEEN</th>
              <th data-vsort="views">VIEWS</th>
              <th>SESSIONS</th>
              <th data-vsort="totalDur">DURATION</th>
              <th data-vsort="maxDepth">MAX SCROLL</th>
              <th>DEVICE / OS</th>
              <th>STATUS</th>
            </tr></thead>
            <tbody>
              ${slice.map((v) => {
                const eng = (v.interactions || 0) > 0 || (v.maxDepth || 0) >= 50;
                return `<tr>
                  <td class="mono">${esc(v.vid)}</td>
                  <td class="mono">${esc(new Date(v.firstSeen).toLocaleDateString())}</td>
                  <td class="mono">${esc(new Date(v.lastSeen).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }))}</td>
                  <td class="mono">${v.views || 0}</td>
                  <td class="mono">${(v.sessions || []).length}</td>
                  <td class="mono">${fmtDur(v.totalDur)}</td>
                  <td class="mono">${v.maxDepth || 0}%</td>
                  <td>${esc(v.device)} · ${esc(v.browser)} / ${esc(v.os)}</td>
                  <td><span class="tag ${eng ? 'ok' : ''}">${eng ? 'Engaged' : 'Passive'}</span></td>
                </tr>`;
              }).join('') || '<tr><td colspan="9" style="color:var(--dim);">No visitor records yet.</td></tr>'}
            </tbody>
          </table>
        </div>
        <div class="pagination mono">
          <span>Page ${page} / ${totalPages}</span>
          <div class="toolbar">
            <button class="btn" data-vpage="${Math.max(1, page - 1)}" ${page <= 1 ? 'disabled' : ''}>Prev</button>
            <button class="btn" data-vpage="${Math.min(totalPages, page + 1)}" ${page >= totalPages ? 'disabled' : ''}>Next</button>
          </div>
        </div>
      </div>`;
  }

  function renderEngagement(d) {
    const t = d.totals || {};
    const views = t.views || 0;
    const sec = d.sections || {};
    const ev = d.events || {};
    const sb = d.scrollBuckets || {};
    const projCount = ['rca', 'aris', 'armor', 'nutri', 'pie', 'resume', 'doc', 'fund', 'solo', 'rover', 'saas', 'gesture', 'watch']
      .reduce((max, id) => Math.max(max, sec[id] || 0), 0);
    const contactAct = Object.entries(ev).filter(([k]) => k.startsWith('contact_click:')).reduce((a, [, v]) => a + v, 0);

    const funnel = [
      { stage: '1. Page Visit', count: views, status: 'recorded' },
      { stage: '2. Hero Viewed', count: sec.top || 0, status: 'recorded' },
      { stage: '3. Projects Explored', count: projCount, status: 'recorded' },
      { stage: '4. Experience Viewed', count: sec.experience || 0, status: 'recorded' },
      { stage: '5. Skills / Stack Viewed', count: sec.about || 0, status: 'recorded' },
      { stage: '6. Contact Reached', count: sec.contact || 0, status: 'recorded' },
      { stage: '7. Contact Action', count: contactAct, status: 'recorded' }
    ];

    const sumPrefix = (p) => Object.entries(ev).filter(([k]) => k.startsWith(p)).reduce((a, [, v]) => a + v, 0);
    const cats = [
      ['Navigation Clicks', sumPrefix('nav_click:')],
      ['Project Details Opened', sumPrefix('project_open:')],
      ['3D Model Explode', sumPrefix('project_explode:')],
      ['External / GitHub Links', sumPrefix('external_link:')],
      ['Contact Clicks (Email)', sumPrefix('contact_click:')],
      ['Audio Deck Play', sumPrefix('audio_play:')],
      ['Hero Card Flip', sumPrefix('card_flip:')],
      ['Theme Toggle (B)', sumPrefix('theme_toggle:')],
      ['Karkala Map Opened', sumPrefix('map_open:')],
      ['Legacy v1.5.3 Opened', sumPrefix('legacy_open:')]
    ];

    return `
      <div class="grid-2">
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">Scroll Depth Distribution</h3><span class="mono" style="font-size:11px;color:var(--dim);">n=${Object.values(sb).reduce((a, b) => a + b, 0)} sessions</span></div>
          ${renderBarList([['0-25%', sb['0-25%'] || 0], ['26-50%', sb['26-50%'] || 0], ['51-75%', sb['51-75%'] || 0], ['76-100%', sb['76-100%'] || 0]], Object.values(sb).reduce((a, b) => a + b, 0))}
        </div>
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">Interaction Categories</h3><span class="mono" style="font-size:11px;color:var(--dim);">Resume downloads: Not instrumented</span></div>
          ${renderBarList(cats, t.interactions || 0, 'blue')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">Portfolio Conversion Funnel</h3>
          <span class="mono" style="font-size:11px;color:var(--dim);">Sample: ${views} pageviews</span>
        </div>
        <div>
          ${funnel.map((f, i) => {
            const pct = views ? Math.min(100, Math.round((f.count / views) * 100)) : 0;
            const prev = i > 0 ? funnel[i - 1].count : f.count;
            const drop = i > 0 && prev > 0 ? `${Math.max(0, Math.round(((prev - f.count) / prev) * 100))}% drop` : '—';
            return `<div class="funnel-step">
              <span style="font-weight:600;">${esc(f.stage)}</span>
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
              <span class="mono">${f.count} (${pct}%)</span>
              <span class="mono" style="color:var(--dim);font-size:11px;">${drop}</span>
            </div>`;
          }).join('')}
        </div>
      </div>`;
  }

  function renderSections(d) {
    const views = d.totals?.views || 0;
    const sec = d.sections || {};
    const st = d.secTime || {};
    const stc = d.secTimeCnt || {};

    return `
      <div class="notice">Section list is synchronized with the centralized <code>PORTFOLIO_SECTIONS</code> registry matching <code>index.html</code> (${PORTFOLIO_SECTIONS.length} sections).</div>
      <div class="panel">
        <div class="panel-head"><h3 class="panel-title">Horizontal Reach Progression</h3><span class="mono" style="font-size:11px;color:var(--dim);">Base: ${views} views</span></div>
        ${renderBarList(PORTFOLIO_SECTIONS.map((s) => [s.label, sec[s.id] || 0]), views)}
      </div>
      <div class="panel">
        <div class="panel-head"><h3 class="panel-title">Section Intelligence Matrix</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>SECTION</th><th>ID</th><th>GROUP</th><th>VIEWS</th><th>REACH %</th><th>AVG TIME</th><th>PREV → NEXT</th></tr></thead>
            <tbody>
              ${PORTFOLIO_SECTIONS.map((s, idx) => {
                const cnt = sec[s.id] || 0;
                const avgT = stc[s.id] ? fmtDur(st[s.id] / stc[s.id]) : 'Insufficient data';
                const prev = idx > 0 ? PORTFOLIO_SECTIONS[idx - 1].id : 'entry';
                const next = idx < PORTFOLIO_SECTIONS.length - 1 ? PORTFOLIO_SECTIONS[idx + 1].id : 'exit';
                return `<tr>
                  <td style="font-weight:600;">${esc(s.label)}</td>
                  <td class="mono">#${esc(s.id)}</td>
                  <td><span class="tag">${esc(s.group)}</span></td>
                  <td class="mono">${cnt}</td>
                  <td class="mono">${fmtPct(cnt, views)}</td>
                  <td class="mono">${avgT}</td>
                  <td class="mono" style="color:var(--dim);">${esc(prev)} → ${esc(next)}</td>
                </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderStream(d) {
    const all = d.recent || [];
    const f = state.evFilter;
    const filtered = all.filter((r) => {
      if (f.type !== 'all' && r.type !== f.type) return false;
      if (f.device !== 'all' && r.device !== f.device) return false;
      if (f.sec !== 'all' && (r.sec || r.label) !== f.sec) return false;
      if (f.q) {
        const q = f.q.toLowerCase();
        if (!`${r.type} ${r.label} ${r.sid} ${r.vid} ${r.ref}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    const perPage = 25;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const page = Math.min(f.page, totalPages);
    const slice = filtered.slice((page - 1) * perPage, page * perPage);

    return `
      <div class="panel">
        <div class="panel-head">
          <h3 class="panel-title">Interaction Explorer (${filtered.length} events)</h3>
          <div class="toolbar">
            <input class="input" id="evSearch" placeholder="Search target, SID, VID..." value="${esc(f.q)}">
            <select class="select" id="evTypeSel">
              <option value="all">All types</option>
              ${INSTRUMENTED_EVENTS.map((t) => `<option value="${t}" ${f.type === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
            <select class="select" id="evDevSel">
              <option value="all">All devices</option>
              ${['desktop', 'tablet', 'mobile'].map((dv) => `<option value="${dv}" ${f.device === dv ? 'selected' : ''}>${dv}</option>`).join('')}
            </select>
            <select class="select" id="evSecSel">
              <option value="all">All sections</option>
              ${PORTFOLIO_SECTIONS.map((s) => `<option value="${s.id}" ${f.sec === s.id ? 'selected' : ''}>#${s.id}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>TIMESTAMP</th><th>EVENT</th><th>TARGET</th><th>SECTION</th><th>SCROLL</th><th>DEVICE</th><th>VISITOR / SESSION</th><th>REFERRER</th></tr></thead>
            <tbody>
              ${slice.map((r) => `<tr>
                <td class="mono">${esc(new Date(r.ts).toLocaleString([], { dateStyle: 'short', timeStyle: 'medium' }))}</td>
                <td><span class="tag acc">${esc(r.type)}</span></td>
                <td class="mono">${esc(r.label || '—')}</td>
                <td class="mono">#${esc(r.sec || 'top')}</td>
                <td class="mono">${Number(r.depth) || 0}%</td>
                <td>${esc(r.device)}</td>
                <td class="mono">${esc(r.vid || r.ip || '—')} / ${esc(r.sid)}</td>
                <td class="mono">${esc(r.ref || 'direct')}</td>
              </tr>`).join('') || '<tr><td colspan="8" style="color:var(--dim);">No matching events.</td></tr>'}
            </tbody>
          </table>
        </div>
        <div class="pagination mono">
          <span>Page ${page} / ${totalPages}</span>
          <div class="toolbar">
            <button class="btn" data-epage="${Math.max(1, page - 1)}" ${page <= 1 ? 'disabled' : ''}>Prev</button>
            <button class="btn" data-epage="${Math.min(totalPages, page + 1)}" ${page >= totalPages ? 'disabled' : ''}>Next</button>
          </div>
        </div>
      </div>`;
  }

  function renderDevices(d) {
    const views = d.totals?.views || 0;
    const toSorted = (obj) => Object.entries(obj || {}).sort((a, b) => b[1] - a[1]);
    return `
      <div class="notice">Country distribution uses Vercel edge header <code>x-vercel-ip-country</code> when present. Precise physical location is never inferred from IP.</div>
      <div class="grid-2">
        <div class="panel"><h3 class="panel-title">Device Categories</h3>${renderBarList(toSorted(d.devices), views)}</div>
        <div class="panel"><h3 class="panel-title">Browsers</h3>${renderBarList(toSorted(d.browsers), views, 'blue')}</div>
        <div class="panel"><h3 class="panel-title">Operating Systems</h3>${renderBarList(toSorted(d.os), views, 'ok')}</div>
        <div class="panel"><h3 class="panel-title">Screen Width Buckets</h3>${renderBarList(toSorted(d.screens), views)}</div>
        <div class="panel"><h3 class="panel-title">Traffic Referrers</h3>${renderBarList(toSorted(d.referrers), views, 'blue')}</div>
        <div class="panel"><h3 class="panel-title">Countries (Edge Header)</h3>${toSorted(d.countries).length ? renderBarList(toSorted(d.countries), views, 'ok') : '<div class="empty-state">Insufficient geographical data yet.</div>'}</div>
      </div>`;
  }

  function renderSessions(d) {
    const sessions = d.sessions || [];
    const q = state.sessFilter.q.toLowerCase();
    const filtered = sessions.filter((s) => !q || s.sid.toLowerCase().includes(q) || (s.vid || '').toLowerCase().includes(q) || (s.device || '').includes(q));
    const active = filtered.find((s) => s.sid === state.selectedSessionId) || filtered[0] || null;

    return `
      <div class="grid-2">
        <div class="panel">
          <div class="panel-head">
            <h3 class="panel-title">Recorded Sessions (${filtered.length})</h3>
            <input class="input" id="sessSearch" placeholder="Filter SID or VID..." value="${esc(state.sessFilter.q)}">
          </div>
          <div class="table-wrap" style="max-height:460px;overflow-y:auto;">
            <table>
              <thead><tr><th>SESSION</th><th>START</th><th>DEVICE</th><th>DEPTH</th><th>DUR</th><th>ACTIONS</th></tr></thead>
              <tbody>
                ${filtered.slice(0, 50).map((s) => `
                  <tr data-sid="${esc(s.sid)}" style="cursor:pointer;${active && active.sid === s.sid ? 'background:var(--surf-3);' : ''}">
                    <td class="mono">${esc(s.sid.slice(0, 12))}</td>
                    <td class="mono">${esc(new Date(s.start).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }))}</td>
                    <td>${esc(s.device)}</td>
                    <td class="mono">${s.maxDepth || 0}%</td>
                    <td class="mono">${fmtDur(s.dur)}</td>
                    <td class="mono">${s.interactions || 0}</td>
                  </tr>`).join('') || '<tr><td colspan="6" style="color:var(--dim);">No session journeys recorded yet.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <h3 class="panel-title">Session Journey Timeline</h3>
            <span class="mono" style="font-size:11px;color:var(--dim);">${active ? esc(active.sid) : 'Select a session'}</span>
          </div>
          ${active ? `
            <div class="mono" style="font-size:11px;color:var(--dim);">Visitor: ${esc(active.vid)} · ${esc(active.device)} · ${esc(active.browser)}/${esc(active.os)} · Ref: ${esc(active.ref || 'direct')}</div>
            <div class="timeline">
              ${(active.timeline || []).map((ev) => `
                <div class="tl-item">
                  <span class="mono" style="color:var(--dim);">${esc(new Date(ev.ts).toLocaleTimeString())}</span>
                  <span class="tag acc">${esc(ev.type)}</span>
                  <span>${esc(ev.label || '—')}</span>
                  <span class="mono" style="color:var(--dim);">(#${esc(ev.sec || 'top')} · ${ev.depth || 0}%)</span>
                </div>`).join('') || '<div class="empty-state">No timeline events recorded.</div>'}
            </div>` : '<div class="empty-state">Select a session on the left to inspect its chronological journey.</div>'}
        </div>
      </div>`;
  }

  function renderLive(d) {
    const now = Date.now();
    const recent5m = (d.recent || []).filter((r) => now - new Date(r.ts).getTime() <= 5 * 60 * 1000);
    const activeSids = new Set(recent5m.map((r) => r.sid));
    return `
      <div class="notice">Honest live mode: polling <code>/api/analytics</code> every <strong>${state.pollMs ? `${state.pollMs / 1000}s` : 'manual'}</strong>. Last sync: ${state.lastSync ? esc(state.lastSync.toLocaleTimeString()) : '—'}.</div>
      <div class="kpi-grid">
        <div class="kpi-card"><span class="kpi-lbl">Active Sessions (5m)</span><div class="kpi-val">${activeSids.size}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Events (5m)</span><div class="kpi-val">${recent5m.length}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Pageviews (5m)</span><div class="kpi-val">${recent5m.filter((r) => r.type === 'pageview').length}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Interactions (5m)</span><div class="kpi-val">${recent5m.filter((r) => !['pageview', 'section_view', 'scroll_depth'].includes(r.type)).length}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Ignored Self-Hits</span><div class="kpi-val">${d.totals?.ignoredHits || 0}</div></div>
      </div>
      <div class="panel">
        <div class="panel-head"><h3 class="panel-title">Live Event Feed (Latest 30)</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>TIME</th><th>EVENT</th><th>TARGET</th><th>DEVICE</th><th>SCROLL</th><th>SESSION</th></tr></thead>
            <tbody>
              ${(d.recent || []).slice(0, 30).map((r) => `<tr>
                <td class="mono">${esc(new Date(r.ts).toLocaleTimeString())}</td>
                <td><span class="tag acc">${esc(r.type)}</span></td>
                <td class="mono">${esc(r.label)}</td>
                <td>${esc(r.device)}</td>
                <td class="mono">${r.depth || 0}%</td>
                <td class="mono">${esc(r.sid)}</td>
              </tr>`).join('') || '<tr><td colspan="6" style="color:var(--dim);">Waiting for live events...</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderHealth(d) {
    const h = d.health || {};
    const sec = d.sections || {};
    const ev = d.events || {};
    const recentTypes = new Set((d.recent || []).map((r) => r.type));

    return `
      <div class="kpi-grid">
        <div class="kpi-card"><span class="kpi-lbl">Storage Backend</span><div class="kpi-val" style="font-size:17px;">${d.storage === 'kv' ? 'UPSTASH KV' : 'MEMORY-EPHEMERAL'}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Events Ingested</span><div class="kpi-val">${h.ingested || 0}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Rejected / Deduped</span><div class="kpi-val">${h.rejected || 0} / ${h.deduped || 0}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">KV Write Errors</span><div class="kpi-val">${h.kvErrors || 0}</div></div>
        <div class="kpi-card"><span class="kpi-lbl">Last Write Latency</span><div class="kpi-val">${h.lastLatencyMs || 0}ms</div></div>
      </div>
      <div class="grid-2">
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">Section Tracking Coverage</h3></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>SECTION</th><th>STATUS</th><th>RECORDED</th></tr></thead>
              <tbody>
                ${PORTFOLIO_SECTIONS.map((s) => {
                  const cnt = sec[s.id] || 0;
                  const status = cnt > 0 ? '<span class="tag ok">Active</span>' : '<span class="tag warn">Working / No events yet</span>';
                  return `<tr><td class="mono">#${esc(s.id)}</td><td>${status}</td><td class="mono">${cnt}</td></tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><h3 class="panel-title">Event Schema Coverage</h3></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>EVENT TYPE</th><th>STATUS</th></tr></thead>
              <tbody>
                ${INSTRUMENTED_EVENTS.map((t) => {
                  const hasEv = recentTypes.has(t) || Object.keys(ev).some((k) => k.startsWith(`${t}:`));
                  return `<tr><td class="mono">${esc(t)}</td><td>${hasEv ? '<span class="tag ok">Recorded</span>' : '<span class="tag">Instrumented / No events</span>'}</td></tr>`;
                }).join('')}
                <tr><td class="mono">resume_download</td><td><span class="tag err">Not instrumented</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
  }

  function renderSettings(d) {
    const ign = d.ownerIp?.ignored;
    return `
      <div class="grid-2">
        <div class="panel">
          <h3 class="panel-title">Owner Self-Hit Exclusion</h3>
          <p class="view-sub">Current IP hash: <code class="mono">${esc(d.ownerIp?.hash || '—')}</code> · Ignored hits: <strong class="mono">${d.totals?.ignoredHits || 0}</strong></p>
          <div><button class="btn ${ign ? 'primary' : ''}" id="setIgnoreBtn" type="button">${ign ? 'Ignoring My IP (Click to Disable)' : 'Ignore My IP'}</button></div>
        </div>
        <div class="panel">
          <h3 class="panel-title">Live Polling Interval</h3>
          <p class="view-sub">Controls how often the dashboard polls <code>/api/analytics</code>.</p>
          <div class="toolbar">
            ${[10000, 15000, 30000, 0].map((ms) => `<button class="btn ${state.pollMs === ms ? 'primary' : ''}" data-poll="${ms}" type="button">${ms ? `${ms / 1000}s` : 'Manual Only'}</button>`).join('')}
          </div>
        </div>
        <div class="panel">
          <h3 class="panel-title">Danger Zone</h3>
          <p class="view-sub">Permanently clears all counters, daily series, visitors, sessions, and event logs.</p>
          <div><button class="btn danger" id="setResetBtn" type="button">Reset All Telemetry Data</button></div>
        </div>
      </div>`;
  }

  function render() {
    const container = $('viewContainer');
    const d = state.data;
    if (!container || !d) return;
    updateSidebarBadges();

    const titles = {
      overview: ['Executive Overview', 'High-level portfolio traffic, engagement, and daily trend'],
      visitors: ['Visitor Intelligence', 'Privacy-preserving anonymous visitor cohorts and behavior'],
      engagement: ['Engagement Intelligence', 'Scroll depth, interaction categories, and conversion funnel'],
      sections: ['Section Intelligence', 'Reach and time spent across actual portfolio DOM sections'],
      stream: ['Interaction Stream', 'Searchable and filterable event explorer'],
      devices: ['Devices & Geography', 'Hardware, browsers, screen sizes, referrers, and country headers'],
      sessions: ['Session Journeys', 'Chronological anonymized visitor timelines'],
      live: ['Live Activity', 'Real-time polling monitor for active sessions and recent events'],
      health: ['System Health', 'Telemetry validation, ingestion latency, and instrumentation coverage'],
      settings: ['Settings', 'Owner IP exclusion, polling cadence, and data controls']
    };
    const [t, sub] = titles[state.view] || ['Dashboard', ''];
    let body = '';
    if (state.view === 'overview') body = renderOverview(d);
    else if (state.view === 'visitors') body = renderVisitors(d);
    else if (state.view === 'engagement') body = renderEngagement(d);
    else if (state.view === 'sections') body = renderSections(d);
    else if (state.view === 'stream') body = renderStream(d);
    else if (state.view === 'devices') body = renderDevices(d);
    else if (state.view === 'sessions') body = renderSessions(d);
    else if (state.view === 'live') body = renderLive(d);
    else if (state.view === 'health') body = renderHealth(d);
    else if (state.view === 'settings') body = renderSettings(d);

    container.innerHTML = `
      <div class="view-header">
        <div><h2>${esc(t)}</h2><div class="view-sub">${esc(sub)}</div></div>
        <div class="mono" style="font-size:11px;color:var(--dim);">Storage: ${d.storage === 'kv' ? 'Upstash KV' : 'Memory'} · Range: ${esc(state.range)}</div>
      </div>
      ${body}`;
    bindDynamicEvents();
  }

  function bindDynamicEvents() {
    document.querySelectorAll('[data-metric]').forEach((b) => b.addEventListener('click', () => { state.metric = b.dataset.metric; render(); }));
    const visSearch = $('visSearch');
    if (visSearch) visSearch.addEventListener('input', (e) => { state.visFilter.q = e.target.value; state.visFilter.page = 1; render(); });
    document.querySelectorAll('[data-vsort]').forEach((th) => th.addEventListener('click', () => {
      const k = th.dataset.vsort;
      state.visFilter.dir = state.visFilter.sort === k && state.visFilter.dir === 'desc' ? 'asc' : 'desc';
      state.visFilter.sort = k;
      render();
    }));
    document.querySelectorAll('[data-vpage]').forEach((b) => b.addEventListener('click', () => { state.visFilter.page = Number(b.dataset.vpage); render(); }));

    const evSearch = $('evSearch');
    if (evSearch) evSearch.addEventListener('input', (e) => { state.evFilter.q = e.target.value; state.evFilter.page = 1; render(); });
    const evType = $('evTypeSel');
    if (evType) evType.addEventListener('change', (e) => { state.evFilter.type = e.target.value; state.evFilter.page = 1; render(); });
    const evDev = $('evDevSel');
    if (evDev) evDev.addEventListener('change', (e) => { state.evFilter.device = e.target.value; state.evFilter.page = 1; render(); });
    const evSec = $('evSecSel');
    if (evSec) evSec.addEventListener('change', (e) => { state.evFilter.sec = e.target.value; state.evFilter.page = 1; render(); });
    document.querySelectorAll('[data-epage]').forEach((b) => b.addEventListener('click', () => { state.evFilter.page = Number(b.dataset.epage); render(); }));

    const sessSearch = $('sessSearch');
    if (sessSearch) sessSearch.addEventListener('input', (e) => { state.sessFilter.q = e.target.value; render(); });
    document.querySelectorAll('[data-sid]').forEach((tr) => tr.addEventListener('click', () => { state.selectedSessionId = tr.dataset.sid; render(); }));

    const setIgnore = $('setIgnoreBtn');
    if (setIgnore) setIgnore.addEventListener('click', toggleIgnoreIp);
    const setReset = $('setResetBtn');
    if (setReset) setReset.addEventListener('click', resetAll);
    document.querySelectorAll('[data-poll]').forEach((b) => b.addEventListener('click', () => {
      state.pollMs = Number(b.dataset.poll);
      restartPolling();
      setConn('connected');
      render();
    }));
  }

  function restartPolling() {
    clearInterval(state.pollTimer);
    if (state.pollMs > 0) state.pollTimer = setInterval(loadStats, state.pollMs);
  }

  async function loadStats() {
    try {
      setConn('reconnecting');
      const headers = state.memToken ? { Authorization: `Bearer ${state.memToken}` } : {};
      let qs = `range=${encodeURIComponent(state.range)}`;
      if (state.range === 'custom' && state.customFrom && state.customTo) {
        qs += `&from=${encodeURIComponent(state.customFrom)}&to=${encodeURIComponent(state.customTo)}`;
      }
      const res = await fetch(`/api/analytics?${qs}`, { credentials: 'include', headers });
      if (res.status === 401) {
        $('authGate').hidden = false;
        $('appShell').hidden = true;
        clearInterval(state.pollTimer);
        return;
      }
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Error loading analytics');
      state.data = data;
      state.lastSync = new Date();
      $('authGate').hidden = true;
      $('appShell').hidden = false;
      setConn('connected');
      render();
    } catch (err) {
      setConn('offline');
      const eb = $('errBox');
      if (eb && !$('authGate').hidden) eb.textContent = err.message || 'Network error';
    }
  }

  async function toggleIgnoreIp() {
    const headers = state.memToken ? { Authorization: `Bearer ${state.memToken}` } : {};
    await fetch('/api/analytics?action=toggle-ignore-ip', { method: 'POST', credentials: 'include', headers });
    loadStats();
  }

  async function resetAll() {
    if (!confirm('Permanently reset all recorded analytics data?')) return;
    const headers = state.memToken ? { Authorization: `Bearer ${state.memToken}` } : {};
    await fetch('/api/analytics?action=reset', { method: 'POST', credentials: 'include', headers });
    loadStats();
  }

  function exportData(fmt) {
    if (!state.data) return;
    const ts = new Date().toISOString().slice(0, 10);
    let content = '', mime = 'application/json', ext = 'json';
    if (fmt === 'json') {
      content = JSON.stringify(state.data, null, 2);
    } else {
      mime = 'text/csv'; ext = 'csv';
      const rows = [['ts', 'type', 'label', 'sec', 'depth', 'device', 'browser', 'os', 'ref', 'sid', 'vid']];
      (state.data.recent || []).forEach((r) => rows.push([r.ts, r.type, r.label, r.sec, r.depth, r.device, r.browser, r.os, r.ref, r.sid, r.vid]));
      content = rows.map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = `rs-telemetry-${ts}.${ext}`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // Shell events
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.view = btn.dataset.view;
      $('sidebar')?.classList.remove('open');
      render();
    });
  });

  $('mobMenuBtn')?.addEventListener('click', () => $('sidebar')?.classList.toggle('open'));
  $('refreshBtn')?.addEventListener('click', loadStats);
  $('exportJsonBtn')?.addEventListener('click', () => exportData('json'));
  $('exportCsvBtn')?.addEventListener('click', () => exportData('csv'));
  $('logoutBtn')?.addEventListener('click', async () => {
    state.memToken = '';
    await fetch('/api/analytics?action=logout', { method: 'POST', credentials: 'include' });
    loadStats();
  });

  $('rangeSelect')?.addEventListener('change', (e) => {
    state.range = e.target.value;
    const customBox = $('customRangeBox');
    if (customBox) customBox.hidden = state.range !== 'custom';
    if (state.range !== 'custom') loadStats();
  });
  $('applyCustomBtn')?.addEventListener('click', () => {
    state.customFrom = $('fromDate')?.value || '';
    state.customTo = $('toDate')?.value || '';
    if (state.customFrom && state.customTo) loadStats();
  });

  $('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = $('errBox');
    errBox.textContent = '';
    const btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const password = $('passInput').value;
      const res = await fetch('/api/analytics?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!data.ok) { errBox.textContent = data.error || 'Authentication failed'; return; }
      if (data.token) state.memToken = data.token;
      $('passInput').value = '';
      await loadStats();
      restartPolling();
    } catch (err) {
      errBox.textContent = err.message || 'Login failed';
    } finally {
      btn.disabled = false;
    }
  });

  loadStats().then(() => restartPolling());
})();
