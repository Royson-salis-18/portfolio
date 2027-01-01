import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'royson.vercel.app';
const KEY = (process.env.INDEXNOW_KEY || 'e89e55b77280038b03214e3d9945cc98').trim();
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';

function extractCanonicalUrls() {
  const xml = readFileSync(resolve(root, 'sitemap.xml'), 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  return locs.filter((u) => u.startsWith(`https://${HOST}/`));
}

async function submitWithRetry(payload, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload)
      });
      if (res.ok || res.status === 202) {
        console.log(`IndexNow accepted (${res.status}) for ${payload.urlList.length} URL(s).`);
        return true;
      }
      const text = await res.text().catch(() => '');
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        throw new Error(`IndexNow rejected (${res.status}): ${text}`);
      }
      throw new Error(`IndexNow transient error (${res.status}): ${text}`);
    } catch (err) {
      if (attempt === maxAttempts) throw err;
      const delayMs = 500 * Math.pow(2, attempt - 1);
      console.warn(`Attempt ${attempt} failed (${err.message}); retrying in ${delayMs}ms...`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return false;
}

const urlList = process.argv.slice(2).length
  ? process.argv.slice(2).filter((u) => u.startsWith(`https://${HOST}/`))
  : extractCanonicalUrls();

if (!urlList.length) {
  console.error('No valid canonical URLs found to submit.');
  process.exit(1);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList
};

submitWithRetry(payload).catch((err) => {
  console.error('IndexNow submission failed:', err.message);
  process.exit(1);
});
