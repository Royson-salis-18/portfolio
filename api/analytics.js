import crypto from 'node:crypto';

const MEMORY_STORE = globalThis.__RS_ANALYTICS_MEM__ || (globalThis.__RS_ANALYTICS_MEM__ = {
  totals: { views: 0, sessions: new Set(), ips: new Set(), interactions: 0, ignoredHits: 0 },
  ignoredIps: new Set(),
  sections: {},
  events: {},
  devices: { desktop: 0, tablet: 0, mobile: 0 },
  referrers: {},
  scrollBuckets: { '0-25%': 0, '26-50%': 0, '51-75%': 0, '76-100%': 0 },
  recent: []
});

const AUTH_FAILS = globalThis.__RS_AUTH_FAILS__ || (globalThis.__RS_AUTH_FAILS__ = new Map());
const INGEST_LIMIT = globalThis.__RS_INGEST_LIMIT__ || (globalThis.__RS_INGEST_LIMIT__ = new Map());
const ALLOWED_EVENTS = new Set([
  'pageview', 'section_view', 'scroll_depth', 'project_open', 'project_explode',
  'card_flip', 'theme_toggle', 'robot_click', 'tour_start', 'audio_play',
  'nav_click', 'contact_click', 'legacy_open'
]);

function checkIngestRate(ip) {
  const now = Date.now();
  const rec = INGEST_LIMIT.get(ip);
  if (!rec || now > rec.resetAt) {
    INGEST_LIMIT.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  rec.count += 1;
  return rec.count <= 90;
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
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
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
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(cmdArray)
  });
  if (!res.ok) throw new Error(`KV error ${res.status}`);
  return res.json();
}

function sanitizeLabel(v, max = 48) {
  return String(v || '').replace(/[^a-zA-Z0-9_.\-/: ]/g, '').slice(0, max).trim();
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

async function recordEvent(ev, ipHash) {
  const type = ALLOWED_EVENTS.has(ev.type) ? ev.type : null;
  if (!type) return;
  if (await isIpIgnored(ipHash)) {
    const kv = getKvConfig();
    if (kv) await kvCmd(kv, ['INCR', 'rs:a:ignored_hits']);
    else MEMORY_STORE.totals.ignoredHits += 1;
    return;
  }
  const label = sanitizeLabel(ev.label || 'none', 48);
  const sid = sanitizeLabel(ev.sid || 'anon', 32);
  const device = ['desktop', 'tablet', 'mobile'].includes(ev.device) ? ev.device : 'desktop';
  const ref = sanitizeLabel(ev.ref || 'direct', 40) || 'direct';
  const depth = Math.max(0, Math.min(100, Number(ev.depth) || 0));

  const kv = getKvConfig();
  if (kv) {
    const tasks = [];
    tasks.push(kvCmd(kv, ['PFADD', 'rs:a:ips', ipHash]));
    if (type === 'pageview') {
      tasks.push(kvCmd(kv, ['INCR', 'rs:a:views']));
      tasks.push(kvCmd(kv, ['PFADD', 'rs:a:sessions', sid]));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:devices', device, 1]));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:referrers', ref, 1]));
    } else if (type === 'section_view' && label) {
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:sections', label, 1]));
    } else if (type === 'scroll_depth') {
      const bucket = depth <= 25 ? '0-25%' : depth <= 50 ? '26-50%' : depth <= 75 ? '51-75%' : '76-100%';
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:scroll', bucket, 1]));
    } else {
      tasks.push(kvCmd(kv, ['INCR', 'rs:a:interactions']));
      tasks.push(kvCmd(kv, ['HINCRBY', 'rs:a:events', `${type}:${label}`, 1]));
    }
    const item = JSON.stringify({ ts: new Date().toISOString(), type, label, device, depth, sid: sid.slice(0, 8), ip: ipHash.slice(0, 8) });
    tasks.push(kvCmd(kv, ['LPUSH', 'rs:a:recent', item]));
    tasks.push(kvCmd(kv, ['LTRIM', 'rs:a:recent', 0, 49]));
    await Promise.all(tasks);
    return;
  }

  // In-memory fallback when KV env vars are not yet configured
  MEMORY_STORE.totals.ips.add(ipHash);
  if (type === 'pageview') {
    MEMORY_STORE.totals.views += 1;
    MEMORY_STORE.totals.sessions.add(sid);
    MEMORY_STORE.devices[device] = (MEMORY_STORE.devices[device] || 0) + 1;
    MEMORY_STORE.referrers[ref] = (MEMORY_STORE.referrers[ref] || 0) + 1;
  } else if (type === 'section_view' && label) {
    MEMORY_STORE.sections[label] = (MEMORY_STORE.sections[label] || 0) + 1;
  } else if (type === 'scroll_depth') {
    const bucket = depth <= 25 ? '0-25%' : depth <= 50 ? '26-50%' : depth <= 75 ? '51-75%' : '76-100%';
    MEMORY_STORE.scrollBuckets[bucket] = (MEMORY_STORE.scrollBuckets[bucket] || 0) + 1;
  } else {
    MEMORY_STORE.totals.interactions += 1;
    const key = `${type}:${label}`;
    MEMORY_STORE.events[key] = (MEMORY_STORE.events[key] || 0) + 1;
  }
  MEMORY_STORE.recent.unshift({ ts: new Date().toISOString(), type, label, device, depth, sid: sid.slice(0, 8), ip: ipHash.slice(0, 8) });
  if (MEMORY_STORE.recent.length > 50) MEMORY_STORE.recent.length = 50;
}

function arrToObj(arr) {
  const out = {};
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i < arr.length; i += 2) {
    out[arr[i]] = Number(arr[i + 1]) || 0;
  }
  return out;
}

async function readStats(currentIpHash) {
  const kv = getKvConfig();
  if (kv) {
    const [viewsR, sessR, ipsR, interR, ignR, isIgnR, secR, evR, devR, refR, scrR, recR] = await Promise.all([
      kvCmd(kv, ['GET', 'rs:a:views']),
      kvCmd(kv, ['PFCOUNT', 'rs:a:sessions']),
      kvCmd(kv, ['PFCOUNT', 'rs:a:ips']),
      kvCmd(kv, ['GET', 'rs:a:interactions']),
      kvCmd(kv, ['GET', 'rs:a:ignored_hits']),
      kvCmd(kv, ['SISMEMBER', 'rs:a:ignored_ips', currentIpHash]),
      kvCmd(kv, ['HGETALL', 'rs:a:sections']),
      kvCmd(kv, ['HGETALL', 'rs:a:events']),
      kvCmd(kv, ['HGETALL', 'rs:a:devices']),
      kvCmd(kv, ['HGETALL', 'rs:a:referrers']),
      kvCmd(kv, ['HGETALL', 'rs:a:scroll']),
      kvCmd(kv, ['LRANGE', 'rs:a:recent', 0, 39])
    ]);
    return {
      storage: 'kv',
      ownerIp: { hash: currentIpHash.slice(0, 8), ignored: Number(isIgnR.result) === 1 },
      totals: {
        views: Number(viewsR.result) || 0,
        uniqueSessions: Number(sessR.result) || 0,
        uniqueIps: Number(ipsR.result) || 0,
        interactions: Number(interR.result) || 0,
        ignoredHits: Number(ignR.result) || 0
      },
      sections: arrToObj(secR.result),
      events: arrToObj(evR.result),
      devices: arrToObj(devR.result),
      referrers: arrToObj(refR.result),
      scrollBuckets: arrToObj(scrR.result),
      recent: (recR.result || []).map((s) => { try { return JSON.parse(s); } catch { return null; } }).filter(Boolean)
    };
  }
  return {
    storage: 'memory-ephemeral',
    ownerIp: { hash: currentIpHash.slice(0, 8), ignored: MEMORY_STORE.ignoredIps.has(currentIpHash) },
    totals: {
      views: MEMORY_STORE.totals.views,
      uniqueSessions: MEMORY_STORE.totals.sessions.size,
      uniqueIps: MEMORY_STORE.totals.ips.size,
      interactions: MEMORY_STORE.totals.interactions,
      ignoredHits: MEMORY_STORE.totals.ignoredHits
    },
    sections: MEMORY_STORE.sections,
    events: MEMORY_STORE.events,
    devices: MEMORY_STORE.devices,
    referrers: MEMORY_STORE.referrers,
    scrollBuckets: MEMORY_STORE.scrollBuckets,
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
    const ipHash = hashIp(clientIp, cookieSecret);
    const isAuthed = () => {
      if (!adminSecret) return false;
      const cookies = parseCookies(req);
      const bearer = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      return Boolean(verifyCookie(cookies.rs_admin, cookieSecret) || (bearer && (verifyCookie(bearer, cookieSecret) || safeEqual(bearer, adminSecret))));
    };

    if (req.method === 'POST') {
      const rawLen = Number(req.headers['content-length'] || 0);
      if (rawLen > 8192) {
        return res.status(413).json({ ok: false, error: 'Payload too large' });
      }
      let body = req.body;
      if (typeof body === 'string') {
        if (body.length > 8192) return res.status(413).json({ ok: false, error: 'Payload too large' });
        try { body = JSON.parse(body); } catch { body = {}; }
      }
      body = body || {};

      // Admin login endpoint
      if (req.query?.action === 'login') {
        if (!adminSecret) {
          return res.status(503).json({ ok: false, error: 'ANALYTICS_ADMIN_PASSWORD env var is not configured on the server.' });
        }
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
        if (kv) {
          await kvCmd(kv, [currentlyIgnored ? 'SREM' : 'SADD', 'rs:a:ignored_ips', ipHash]);
        } else {
          if (currentlyIgnored) MEMORY_STORE.ignoredIps.delete(ipHash);
          else MEMORY_STORE.ignoredIps.add(ipHash);
        }
        return res.status(200).json({ ok: true, ignored: !currentlyIgnored });
      }

      if (req.query?.action === 'reset') {
        if (!isAuthed()) return res.status(401).json({ ok: false, error: 'Unauthorized' });
        const kv = getKvConfig();
        if (kv) {
          await kvCmd(kv, ['DEL', 'rs:a:views', 'rs:a:sessions', 'rs:a:ips', 'rs:a:interactions', 'rs:a:ignored_hits', 'rs:a:sections', 'rs:a:events', 'rs:a:devices', 'rs:a:referrers', 'rs:a:scroll', 'rs:a:recent']);
        } else {
          MEMORY_STORE.totals = { views: 0, sessions: new Set(), ips: new Set(), interactions: 0, ignoredHits: 0 };
          MEMORY_STORE.sections = {}; MEMORY_STORE.events = {}; MEMORY_STORE.devices = { desktop: 0, tablet: 0, mobile: 0 };
          MEMORY_STORE.referrers = {}; MEMORY_STORE.scrollBuckets = { '0-25%': 0, '26-50%': 0, '51-75%': 0, '76-100%': 0 };
          MEMORY_STORE.recent = [];
        }
        return res.status(200).json({ ok: true });
      }

      // Same-site origin check + rate limiting for public telemetry ingestion
      const origin = String(req.headers.origin || '');
      const host = String(req.headers.host || '');
      if (origin && host && !origin.includes(host.split(':')[0])) {
        return res.status(403).json({ ok: false, error: 'Forbidden origin' });
      }
      if (!checkIngestRate(clientIp)) {
        return res.status(429).json({ ok: false, error: 'Rate limit exceeded' });
      }

      // Public anonymous telemetry ingestion
      const batch = Array.isArray(body.events) ? body.events.slice(0, 12) : (body.type ? [body] : []);
      for (const ev of batch) {
        if (ev && typeof ev === 'object') await recordEvent(ev, ipHash);
      }
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'GET') {
      if (!adminSecret) {
        return res.status(503).json({ ok: false, error: 'Server missing ANALYTICS_ADMIN_PASSWORD.' });
      }
      if (!isAuthed()) {
        return res.status(401).json({ ok: false, error: 'Unauthorized' });
      }
      const stats = await readStats(ipHash);
      return res.status(200).json({ ok: true, ...stats });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Internal server error' });
  }
}
