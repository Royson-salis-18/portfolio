import crypto from 'node:crypto';

const MEMORY_STORE = globalThis.__RS_ANALYTICS_MEM__ || (globalThis.__RS_ANALYTICS_MEM__ = {
  totals: { views: 0, sessions: new Set(), ips: new Set(), interactions: 0, ignoredHits: 0 },
  ignoredIps: new Set(),
  sections: {},
  secTime: {},
  secTimeCnt: {},
  events: {},
  devices: { desktop: 0, tablet: 0, mobile: 0 },
  browsers: {},
  os: {},
  screens: {},
  countries: {},
  referrers: {},
  scrollBuckets: { '0-25%': 0, '26-50%': 0, '51-75%': 0, '76-100%': 0 },
  daily: {},
  visitors: {},
  sessionsLog: {},
  health: { ingested: 0, rejected: 0, deduped: 0, kvErrors: 0, lastEventTs: null, lastLatencyMs: 0 },
  recent: []
});

const DEDUP_CACHE = globalThis.__RS_DEDUP_CACHE__ || (globalThis.__RS_DEDUP_CACHE__ = new Set());
const AUTH_FAILS = globalThis.__RS_AUTH_FAILS__ || (globalThis.__RS_AUTH_FAILS__ = new Map());
const INGEST_LIMIT = globalThis.__RS_INGEST_LIMIT__ || (globalThis.__RS_INGEST_LIMIT__ = new Map());

const ALLOWED_EVENTS = new Set([
  'pageview', 'section_view', 'scroll_depth', 'project_open', 'project_explode',
  'card_flip', 'theme_toggle', 'robot_click', 'tour_start', 'audio_play',
  'nav_click', 'contact_click', 'legacy_open', 'external_link', 'map_open'
]);

const INTERACTION_EVENTS = new Set([
  'project_open', 'project_explode', 'card_flip', 'theme_toggle', 'robot_click',
  'tour_start', 'audio_play', 'nav_click', 'contact_click', 'legacy_open',
  'external_link', 'map_open'
]);

function checkIngestRate(ip) {
  const now = Date.now();
  const rec = INGEST_LIMIT.get(ip);
  if (!rec || now > rec.resetAt) {
    INGEST_LIMIT.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  rec.count += 1;
  return rec.count <= 120;
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

const stripQuotes = (v) => String(v || '').trim().replace(/^["']|["']$/g, '').trim();

function getSecrets() {
  const adminSecret = stripQuotes(process.env.ANALYTICS_ADMIN_PASSWORD || process.env.ANALYTICS_ADMIN_TOKEN || '');
  const cookieSecret = stripQuotes(process.env.ANALYTICS_COOKIE_SECRET || '') || crypto.createHash('sha256').update(adminSecret || 'dev-ephemeral').digest('hex');
  return { adminSecret, cookieSecret };
}

function signCookie(payloadObj, cookieSecret) {
  const data = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', cookieSecret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyCookie(token, cookieSecret) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', cookieSecret).update(data).digest('base64url');
  if (!safeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function getKvConfig() {
  const url = stripQuotes(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '');
  const token = stripQuotes(process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '');
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function kvCmd(kv, cmdArray) {
  const res = await fetch(`${kv.url}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${kv.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmdArray)
  });
  if (!res.ok) throw new Error(`KV error ${res.status}`);
  return res.json();
}

function sanitizeLabel(v, max = 56) {
  return String(v || '').replace(/[^a-zA-Z0-9_.\-/:%<>=\s]/g, '').slice(0, max).trim();
}

function hashIp(ip, cookieSecret) {
  return crypto.createHmac('sha256', cookieSecret).update(String(ip || 'unknown')).digest('hex').slice(0, 12);
}

async function isIpIgnored(ipHash) {
  const kv = getKvConfig();
  if (kv) {
    const r = await kvCmd(kv, ['SISMEMBER', 'rs:a:ignored_ips', ipHash]);
    return Number(r.result) === 1;
  }
  return MEMORY_STORE.ignoredIps.has(ipHash);
}

function dateKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

function arrToObj(arr) {
  const out = {};
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i < arr.length; i += 2) out[arr[i]] = Number(arr[i + 1]) || 0;
  return out;
}

function arrToRawObj(arr) {
  const out = {};
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i < arr.length; i += 2) out[arr[i]] = arr[i + 1];
  return out;
}

async function recordEvent(ev, ipHash, country) {
  const t0 = Date.now();
  const type = ALLOWED_EVENTS.has(ev.type) ? ev.type : null;
  if (!type) {
    MEMORY_STORE.health.rejected += 1;
    const kv = getKvConfig();
    if (kv) kvCmd(kv, ['HINCRBY', 'rs:a:health', 'rejected', 1]).catch(() => {});
    return { status: 'rejected' };
  }

  const eid = sanitizeLabel(ev.eid || '', 32);
  if (eid) {
    if (DEDUP_CACHE.has(eid)) {
      MEMORY_STORE.health.deduped += 1;
      const kv = getKvConfig();
      if (kv) kvCmd(kv, ['HINCRBY', 'rs:a:health', 'deduped', 1]).catch(() => {});
      return { status: 'deduped' };
    }
    DEDUP_CACHE.add(eid);
    if (DEDUP_CACHE.size > 4000) {
      const first = DEDUP_CACHE.values().next().value;
      DEDUP_CACHE.delete(first);
    }
  }

  if (await isIpIgnored(ipHash)) {
    const kv = getKvConfig();
    if (kv) await kvCmd(kv, ['INCR', 'rs:a:ignored_hits']);
    else MEMORY_STORE.totals.ignoredHits += 1;
    return { status: 'ignored' };
  }

  const nowIso = new Date().toISOString();
  const today = nowIso.slice(0, 10);
  const label = sanitizeLabel(ev.label || 'none', 56);
  const sid = sanitizeLabel(ev.sid || 'anon', 36);
  const vid = sanitizeLabel(ev.vid || `ip_${ipHash.slice(0, 8)}`, 36);
  const device = ['desktop', 'tablet', 'mobile'].includes(ev.device) ? ev.device : 'desktop';
  const screen = sanitizeLabel(ev.screen || 'unknown', 16) || 'unknown';
  const browser = sanitizeLabel(ev.browser || 'Other', 16) || 'Other';
  const os = sanitizeLabel(ev.os || 'Other', 16) || 'Other';
  const ref = sanitizeLabel(ev.ref || 'direct', 40) || 'direct';
  const sec = sanitizeLabel(ev.sec || 'top', 24) || 'top';
  const prevSec = sanitizeLabel(ev.prevSec || '', 24);
  const depth = Math.max(0, Math.min(100, Number(ev.depth) || 0));
  const dur = Math.max(0, Math.min(7200, Number(ev.dur) || 0));
  const secDur = Math.max(0, Math.min(1800, Number(ev.secDur) || 0));
  const ctry = sanitizeLabel(country || 'Unknown', 8) || 'Unknown';

  const recentItem = {
    ts: nowIso,
    type,
    label,
    device,
    browser,
    os,
    screen,
    country: ctry,
    ref,
    sec,
    depth,
    dur,
    sid: sid.slice(0, 12),
    vid: vid.slice(0, 12),
    ip: ipHash.slice(0, 8)
  };

  const kv = getKvConfig();
  if (kv) {
    const tasks = [];
    tasks.push(kvCmd(kv, ['PFADD', 'rs:a:ips', ipHash]));
    tasks.push(kvCmd(kv, ['PFADD', 'rs:a:visitors_hll', vid]));
    tasks.push(kvCmd(kv, ['PFADD', `rs:a:daily_v:${today}`, vid]));
    tasks.push(kvCmd(kv, ['PFADD', `rs:a:daily_s:${today}`, sid]));

    if (type === 'pageview') {
      tasks.push(kvCmd(kv, ['INCR', 'rs:a:views']));
      tasks.push(kvCmd(kv, ['PFADD', 'rs:a:sessions', sid]));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:devices', device, 1]));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:browsers', browser, 1]));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:os', os, 1]));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:screens', screen, 1]));
      if (ctry !== 'Unknown') tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:countries', ctry, 1]));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:referrers', ref, 1]));
      tasks.push(kvCmd(kv, ['HINCRBY', `rs:a:daily:${today}`, 'views', 1]));
    } else if (type === 'section_view' && label) {
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:sections', label, 1]));
      if (prevSec && secDur > 0) {
        tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:sec_time', prevSec, secDur]));
        tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:sec_time_cnt', prevSec, 1]));
      }
    } else if (type === 'scroll_depth') {
      if (label === 'max') {
        const bucket = depth <= 25 ? '0-25%' : depth <= 50 ? '26-50%' : depth <= 75 ? '51-75%' : '76-100%';
        tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:scroll', bucket, 1]));
        tasks.push(kvCmd(kv, ['HINCRBY', `rs:a:daily:${today}`, 'scroll_sum', depth]));
        tasks.push(kvCmd(kv, ['HINCRBY', `rs:a:daily:${today}`, 'scroll_cnt', 1]));
        if (dur > 0) {
          tasks.push(kvCmd(kv, ['HINCRBY', `rs:a:daily:${today}`, 'dur_sum', dur]));
          tasks.push(kvCmd(kv, ['HINCRBY', `rs:a:daily:${today}`, 'dur_cnt', 1]));
        }
      }
      if (secDur > 0 && sec) {
        tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:sec_time', sec, secDur]));
        tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:sec_time_cnt', sec, 1]));
      }
    } else if (INTERACTION_EVENTS.has(type)) {
      tasks.push(kvCmd(kv, ['INCR', 'rs:a:interactions']));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:events', `${type}:${label}`, 1]));
      tasks.push(kvCmd(kv, ['HINCRBY', `rs:a:daily:${today}`, 'interactions', 1]));
    }

    // Update compact visitor & session records (read-modify-write in KV)
    try {
      const [vRes, sRes] = await Promise.all([
        kvCmd(kv, ['HGET', 'rs:a:visitors', vid]),
        kvCmd(kv, ['HGET', 'rs:a:sessions_log', sid])
      ]);
      const vPrev = vRes.result ? JSON.parse(vRes.result) : {
        vid, firstSeen: nowIso, lastSeen: nowIso, sessions: [], views: 0, interactions: 0,
        maxDepth: 0, totalDur: 0, device, browser, os, country: ctry
      };
      vPrev.lastSeen = nowIso;
      if (!vPrev.sessions.includes(sid)) vPrev.sessions.push(sid);
      if (type === 'pageview') vPrev.views += 1;
      if (INTERACTION_EVENTS.has(type)) vPrev.interactions += 1;
      if (depth > vPrev.maxDepth) vPrev.maxDepth = depth;
      if (dur > vPrev.totalDur) vPrev.totalDur = dur;
      if (vPrev.sessions.length > 30) vPrev.sessions = vPrev.sessions.slice(-30);
      tasks.push(kvCmd(kv, ['HSET', 'rs:a:visitors', vid, JSON.stringify(vPrev)]));

      const sPrev = sRes.result ? JSON.parse(sRes.result) : {
        sid, vid, start: nowIso, last: nowIso, device, browser, os, country: ctry, ref,
        maxDepth: 0, dur: 0, views: 0, interactions: 0, sections: [], timeline: []
      };
      sPrev.last = nowIso;
      if (depth > sPrev.maxDepth) sPrev.maxDepth = depth;
      if (dur > sPrev.dur) sPrev.dur = dur;
      if (type === 'pageview') sPrev.views += 1;
      if (INTERACTION_EVENTS.has(type)) sPrev.interactions += 1;
      if (type === 'section_view' && label && !sPrev.sections.includes(label)) sPrev.sections.push(label);
      if (sPrev.timeline.length < 40) {
        sPrev.timeline.push({ ts: nowIso, type, label, depth, sec });
      }
      tasks.push(kvCmd(kv, ['HSET', 'rs:a:sessions_log', sid, JSON.stringify(sPrev)]));
    } catch {
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:health', 'kv_errors', 1]));
    }

    const lat = Date.now() - t0;
    tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:health', 'ingested', 1]));
    tasks.push(kvCmd(kv, ['HSET', 'rs:a:health', 'last_event_ts', nowIso, 'last_latency_ms', String(lat)]));
    tasks.push(kvCmd(kv, ['LPUSH', 'rs:a:recent', JSON.stringify(recentItem)]));
    tasks.push(kvCmd(kv, ['LTRIM', 'rs:a:recent', 0, 299]));
    await Promise.all(tasks);
    return { status: 'ok' };
  }

  // In-memory fallback
  MEMORY_STORE.totals.ips.add(ipHash);
  const dRec = MEMORY_STORE.daily[today] || (MEMORY_STORE.daily[today] = {
    views: 0, interactions: 0, scroll_sum: 0, scroll_cnt: 0, dur_sum: 0, dur_cnt: 0,
    visitors: new Set(), sessions: new Set()
  });
  dRec.visitors.add(vid);
  dRec.sessions.add(sid);

  if (type === 'pageview') {
    MEMORY_STORE.totals.views += 1;
    MEMORY_STORE.totals.sessions.add(sid);
    MEMORY_STORE.devices[device] = (MEMORY_STORE.devices[device] || 0) + 1;
    MEMORY_STORE.browsers[browser] = (MEMORY_STORE.browsers[browser] || 0) + 1;
    MEMORY_STORE.os[os] = (MEMORY_STORE.os[os] || 0) + 1;
    MEMORY_STORE.screens[screen] = (MEMORY_STORE.screens[screen] || 0) + 1;
    if (ctry !== 'Unknown') MEMORY_STORE.countries[ctry] = (MEMORY_STORE.countries[ctry] || 0) + 1;
    MEMORY_STORE.referrers[ref] = (MEMORY_STORE.referrers[ref] || 0) + 1;
    dRec.views += 1;
  } else if (type === 'section_view' && label) {
    MEMORY_STORE.sections[label] = (MEMORY_STORE.sections[label] || 0) + 1;
    if (prevSec && secDur > 0) {
      MEMORY_STORE.secTime[prevSec] = (MEMORY_STORE.secTime[prevSec] || 0) + secDur;
      MEMORY_STORE.secTimeCnt[prevSec] = (MEMORY_STORE.secTimeCnt[prevSec] || 0) + 1;
    }
  } else if (type === 'scroll_depth') {
    if (label === 'max') {
      const bucket = depth <= 25 ? '0-25%' : depth <= 50 ? '26-50%' : depth <= 75 ? '51-75%' : '76-100%';
      MEMORY_STORE.scrollBuckets[bucket] = (MEMORY_STORE.scrollBuckets[bucket] || 0) + 1;
      dRec.scroll_sum += depth;
      dRec.scroll_cnt += 1;
      if (dur > 0) { dRec.dur_sum += dur; dRec.dur_cnt += 1; }
    }
    if (secDur > 0 && sec) {
      MEMORY_STORE.secTime[sec] = (MEMORY_STORE.secTime[sec] || 0) + secDur;
      MEMORY_STORE.secTimeCnt[sec] = (MEMORY_STORE.secTimeCnt[sec] || 0) + 1;
    }
  } else if (INTERACTION_EVENTS.has(type)) {
    MEMORY_STORE.totals.interactions += 1;
    const key = `${type}:${label}`;
    MEMORY_STORE.events[key] = (MEMORY_STORE.events[key] || 0) + 1;
    dRec.interactions += 1;
  }

  const vPrev = MEMORY_STORE.visitors[vid] || (MEMORY_STORE.visitors[vid] = {
    vid, firstSeen: nowIso, lastSeen: nowIso, sessions: [], views: 0, interactions: 0,
    maxDepth: 0, totalDur: 0, device, browser, os, country: ctry
  });
  vPrev.lastSeen = nowIso;
  if (!vPrev.sessions.includes(sid)) vPrev.sessions.push(sid);
  if (type === 'pageview') vPrev.views += 1;
  if (INTERACTION_EVENTS.has(type)) vPrev.interactions += 1;
  if (depth > vPrev.maxDepth) vPrev.maxDepth = depth;
  if (dur > vPrev.totalDur) vPrev.totalDur = dur;

  const sPrev = MEMORY_STORE.sessionsLog[sid] || (MEMORY_STORE.sessionsLog[sid] = {
    sid, vid, start: nowIso, last: nowIso, device, browser, os, country: ctry, ref,
    maxDepth: 0, dur: 0, views: 0, interactions: 0, sections: [], timeline: []
  });
  sPrev.last = nowIso;
  if (depth > sPrev.maxDepth) sPrev.maxDepth = depth;
  if (dur > sPrev.dur) sPrev.dur = dur;
  if (type === 'pageview') sPrev.views += 1;
  if (INTERACTION_EVENTS.has(type)) sPrev.interactions += 1;
  if (type === 'section_view' && label && !sPrev.sections.includes(label)) sPrev.sections.push(label);
  if (sPrev.timeline.length < 40) sPrev.timeline.push({ ts: nowIso, type, label, depth, sec });

  MEMORY_STORE.health.ingested += 1;
  MEMORY_STORE.health.lastEventTs = nowIso;
  MEMORY_STORE.health.lastLatencyMs = Date.now() - t0;
  MEMORY_STORE.recent.unshift(recentItem);
  if (MEMORY_STORE.recent.length > 300) MEMORY_STORE.recent.length = 300;
  return { status: 'ok' };
}

function getDatesForRange(range, fromStr, toStr) {
  const days = range === '24h' ? 2 : range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 90 : 14;
  if (range === 'custom' && fromStr && toStr) {
    const out = [];
    const cur = new Date(fromStr);
    const end = new Date(toStr);
    if (!Number.isNaN(cur.getTime()) && !Number.isNaN(end.getTime())) {
      for (let d = new Date(cur); d <= end && out.length < 92; d.setUTCDate(d.getUTCDate() + 1)) {
        out.push(dateKey(d));
      }
      if (out.length) return out;
    }
  }
  const out = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() - i);
    out.push(dateKey(d));
  }
  return out;
}

async function readStats(currentIpHash, query = {}) {
  const range = query.range || '7d';
  const dates = getDatesForRange(range, query.from, query.to);
  const kv = getKvConfig();

  if (kv) {
    const [
      viewsR, sessR, ipsR, visHllR, interR, ignR, isIgnR,
      secR, secTimeR, secTimeCntR, evR, devR, brR, osR, scrR, ctryR, refR, scrBucketR,
      healthR, visMapR, sessMapR, recR
    ] = await Promise.all([
      kvCmd(kv, ['GET', 'rs:a:views']),
      kvCmd(kv, ['PFCOUNT', 'rs:a:sessions']),
      kvCmd(kv, ['PFCOUNT', 'rs:a:ips']),
      kvCmd(kv, ['PFCOUNT', 'rs:a:visitors_hll']),
      kvCmd(kv, ['GET', 'rs:a:interactions']),
      kvCmd(kv, ['GET', 'rs:a:ignored_hits']),
      kvCmd(kv, ['SISMEMBER', 'rs:a:ignored_ips', currentIpHash]),
      kvCmd(kv, ['HGETALL', 'rs:a:sections']),
      kvCmd(kv, ['HGETALL', 'rs:a:sec_time']),
      kvCmd(kv, ['HGETALL', 'rs:a:sec_time_cnt']),
      kvCmd(kv, ['HGETALL', 'rs:a:events']),
      kvCmd(kv, ['HGETALL', 'rs:a:devices']),
      kvCmd(kv, ['HGETALL', 'rs:a:browsers']),
      kvCmd(kv, ['HGETALL', 'rs:a:os']),
      kvCmd(kv, ['HGETALL', 'rs:a:screens']),
      kvCmd(kv, ['HGETALL', 'rs:a:countries']),
      kvCmd(kv, ['HGETALL', 'rs:a:referrers']),
      kvCmd(kv, ['HGETALL', 'rs:a:scroll']),
      kvCmd(kv, ['HGETALL', 'rs:a:health']),
      kvCmd(kv, ['HGETALL', 'rs:a:visitors']),
      kvCmd(kv, ['HGETALL', 'rs:a:sessions_log']),
      kvCmd(kv, ['LRANGE', 'rs:a:recent', 0, 299])
    ]);

    const dailySeries = await Promise.all(dates.map(async (d) => {
      const [hR, vR, sR] = await Promise.all([
        kvCmd(kv, ['HGETALL', `rs:a:daily:${d}`]),
        kvCmd(kv, ['PFCOUNT', `rs:a:daily_v:${d}`]),
        kvCmd(kv, ['PFCOUNT', `rs:a:daily_s:${d}`])
      ]);
      const h = arrToObj(hR.result);
      return {
        date: d,
        views: h.views || 0,
        visitors: Number(vR.result) || 0,
        sessions: Number(sR.result) || 0,
        interactions: h.interactions || 0,
        avgScroll: h.scroll_cnt ? Math.round(h.scroll_sum / h.scroll_cnt) : null,
        avgDur: h.dur_cnt ? Math.round(h.dur_sum / h.dur_cnt) : null
      };
    }));

    const visitorsRaw = arrToRawObj(visMapR.result);
    const visitors = Object.values(visitorsRaw).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
    const sessionsRaw = arrToRawObj(sessMapR.result);
    const sessions = Object.values(sessionsRaw).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean);
    const healthRaw = arrToRawObj(healthR.result);

    return {
      storage: 'kv',
      range,
      ownerIp: { hash: currentIpHash.slice(0, 8), ignored: Number(isIgnR.result) === 1 },
      totals: {
        views: Number(viewsR.result) || 0,
        uniqueVisitors: Number(visHllR.result) || visitors.length,
        uniqueSessions: Number(sessR.result) || 0,
        uniqueIps: Number(ipsR.result) || 0,
        interactions: Number(interR.result) || 0,
        ignoredHits: Number(ignR.result) || 0
      },
      sections: arrToObj(secR.result),
      secTime: arrToObj(secTimeR.result),
      secTimeCnt: arrToObj(secTimeCntR.result),
      events: arrToObj(evR.result),
      devices: arrToObj(devR.result),
      browsers: arrToObj(brR.result),
      os: arrToObj(osR.result),
      screens: arrToObj(scrR.result),
      countries: arrToObj(ctryR.result),
      referrers: arrToObj(refR.result),
      scrollBuckets: arrToObj(scrBucketR.result),
      dailySeries,
      visitors: visitors.sort((a, b) => (b.lastSeen || '').localeCompare(a.lastSeen || '')).slice(0, 200),
      sessions: sessions.sort((a, b) => (b.last || '').localeCompare(a.last || '')).slice(0, 200),
      health: {
        ingested: Number(healthRaw.ingested) || 0,
        rejected: Number(healthRaw.rejected) || 0,
        deduped: Number(healthRaw.deduped) || 0,
        kvErrors: Number(healthRaw.kv_errors) || 0,
        lastEventTs: healthRaw.last_event_ts || null,
        lastLatencyMs: Number(healthRaw.last_latency_ms) || 0
      },
      recent: (recR.result || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean)
    };
  }

  const dailySeries = dates.map((d) => {
    const h = MEMORY_STORE.daily[d];
    return {
      date: d,
      views: h ? h.views : 0,
      visitors: h ? h.visitors.size : 0,
      sessions: h ? h.sessions.size : 0,
      interactions: h ? h.interactions : 0,
      avgScroll: h && h.scroll_cnt ? Math.round(h.scroll_sum / h.scroll_cnt) : null,
      avgDur: h && h.dur_cnt ? Math.round(h.dur_sum / h.dur_cnt) : null
    };
  });

  return {
    storage: 'memory-ephemeral',
    range,
    ownerIp: { hash: currentIpHash.slice(0, 8), ignored: MEMORY_STORE.ignoredIps.has(currentIpHash) },
    totals: {
      views: MEMORY_STORE.totals.views,
      uniqueVisitors: Object.keys(MEMORY_STORE.visitors).length,
      uniqueSessions: MEMORY_STORE.totals.sessions.size,
      uniqueIps: MEMORY_STORE.totals.ips.size,
      interactions: MEMORY_STORE.totals.interactions,
      ignoredHits: MEMORY_STORE.totals.ignoredHits
    },
    sections: MEMORY_STORE.sections,
    secTime: MEMORY_STORE.secTime,
    secTimeCnt: MEMORY_STORE.secTimeCnt,
    events: MEMORY_STORE.events,
    devices: MEMORY_STORE.devices,
    browsers: MEMORY_STORE.browsers,
    os: MEMORY_STORE.os,
    screens: MEMORY_STORE.screens,
    countries: MEMORY_STORE.countries,
    referrers: MEMORY_STORE.referrers,
    scrollBuckets: MEMORY_STORE.scrollBuckets,
    dailySeries,
    visitors: Object.values(MEMORY_STORE.visitors).sort((a, b) => (b.lastSeen || '').localeCompare(a.lastSeen || '')).slice(0, 200),
    sessions: Object.values(MEMORY_STORE.sessionsLog).sort((a, b) => (b.last || '').localeCompare(a.last || '')).slice(0, 200),
    health: MEMORY_STORE.health,
    recent: MEMORY_STORE.recent
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  try {
    const { adminSecret, cookieSecret } = getSecrets();
    const clientIp = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
    const country = String(req.headers['x-vercel-ip-country'] || '').trim();
    const ipHash = hashIp(clientIp, cookieSecret);
    const isAuthed = () => {
      if (!adminSecret) return false;
      const cookies = parseCookies(req);
      const bearer = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      return Boolean(verifyCookie(cookies.rs_admin, cookieSecret) || (bearer && (verifyCookie(bearer, cookieSecret) || safeEqual(bearer, adminSecret))));
    };

    if (req.method === 'POST') {
      const rawLen = Number(req.headers['content-length'] || 0);
      if (rawLen > 12288) return res.status(413).json({ ok: false, error: 'Payload too large' });
      let body = req.body;
      if (typeof body === 'string') {
        if (body.length > 12288) return res.status(413).json({ ok: false, error: 'Payload too large' });
        try { body = JSON.parse(body); } catch { body = {}; }
      }
      body = body || {};

      if (req.query?.action === 'login') {
        if (!adminSecret) return res.status(503).json({ ok: false, error: 'ANALYTICS_ADMIN_PASSWORD env var is not configured on the server.' });
        const failRec = AUTH_FAILS.get(clientIp);
        if (failRec && failRec.count >= 5 && Date.now() < failRec.until) {
          return res.status(429).json({ ok: false, error: 'Too many failed attempts. Wait 5 minutes.' });
        }
        const pass = String(body.password || '');
        if (!safeEqual(pass, adminSecret)) {
          const nextCount = (failRec?.count || 0) + 1;
          AUTH_FAILS.set(clientIp, { count: nextCount, until: Date.now() + 5 * 60 * 1000 });
          return res.status(401).json({ ok: false, error: 'Invalid passphrase.' });
        }
        AUTH_FAILS.delete(clientIp);
        const token = signCookie({ sub: 'owner', exp: Date.now() + 12 * 3600 * 1000 }, cookieSecret);
        const isHttps = req.headers['x-forwarded-proto'] === 'https' || req.socket?.encrypted;
        const secureFlag = isHttps ? '; Secure' : '';
        res.setHeader('Set-Cookie', `rs_admin=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict${secureFlag}; Max-Age=43200`);
        return res.status(200).json({ ok: true, token });
      }

      if (req.query?.action === 'logout') {
        res.setHeader('Set-Cookie', 'rs_admin=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0');
        return res.status(200).json({ ok: true });
      }

      if (req.query?.action === 'toggle-ignore-ip') {
        if (!isAuthed()) return res.status(401).json({ ok: false, error: 'Unauthorized' });
        const currentlyIgnored = await isIpIgnored(ipHash);
        const kv = getKvConfig();
        if (kv) await kvCmd(kv, [currentlyIgnored ? 'SREM' : 'SADD', 'rs:a:ignored_ips', ipHash]);
        else if (currentlyIgnored) MEMORY_STORE.ignoredIps.delete(ipHash);
        else MEMORY_STORE.ignoredIps.add(ipHash);
        return res.status(200).json({ ok: true, ignored: !currentlyIgnored });
      }

      if (req.query?.action === 'reset') {
        if (!isAuthed()) return res.status(401).json({ ok: false, error: 'Unauthorized' });
        const kv = getKvConfig();
        if (kv) {
          await kvCmd(kv, ['DEL',
            'rs:a:views', 'rs:a:sessions', 'rs:a:ips', 'rs:a:visitors_hll', 'rs:a:interactions',
            'rs:a:ignored_hits', 'rs:a:sections', 'rs:a:sec_time', 'rs:a:sec_time_cnt',
            'rs:a:events', 'rs:a:devices', 'rs:a:browsers', 'rs:a:os', 'rs:a:screens',
            'rs:a:countries', 'rs:a:referrers', 'rs:a:scroll', 'rs:a:visitors',
            'rs:a:sessions_log', 'rs:a:health', 'rs:a:recent'
          ]);
        } else {
          MEMORY_STORE.totals = { views: 0, sessions: new Set(), ips: new Set(), interactions: 0, ignoredHits: 0 };
          MEMORY_STORE.sections = {}; MEMORY_STORE.secTime = {}; MEMORY_STORE.secTimeCnt = {};
          MEMORY_STORE.events = {}; MEMORY_STORE.devices = { desktop: 0, tablet: 0, mobile: 0 };
          MEMORY_STORE.browsers = {}; MEMORY_STORE.os = {}; MEMORY_STORE.screens = {}; MEMORY_STORE.countries = {};
          MEMORY_STORE.referrers = {}; MEMORY_STORE.scrollBuckets = { '0-25%': 0, '26-50%': 0, '51-75%': 0, '76-100%': 0 };
          MEMORY_STORE.daily = {}; MEMORY_STORE.visitors = {}; MEMORY_STORE.sessionsLog = {};
          MEMORY_STORE.health = { ingested: 0, rejected: 0, deduped: 0, kvErrors: 0, lastEventTs: null, lastLatencyMs: 0 };
          MEMORY_STORE.recent = [];
        }
        return res.status(200).json({ ok: true });
      }

      const origin = String(req.headers.origin || '');
      const host = String(req.headers.host || '');
      if (origin && host && !origin.includes(host.split(':')[0])) {
        return res.status(403).json({ ok: false, error: 'Forbidden origin' });
      }
      if (!checkIngestRate(clientIp)) {
        return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
      }

      const batch = Array.isArray(body.events) ? body.events.slice(0, 12) : (body.type ? [body] : []);
      for (const ev of batch) {
        if (ev && typeof ev === 'object') await recordEvent(ev, ipHash, country);
      }
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'GET') {
      if (!adminSecret) return res.status(503).json({ ok: false, error: 'Server missing ANALYTICS_ADMIN_PASSWORD.' });
      if (!isAuthed()) return res.status(401).json({ ok: false, error: 'Unauthorized' });
      const stats = await readStats(ipHash, req.query || {});
      return res.status(200).json({ ok: true, ...stats });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Internal server error' });
  }
}
