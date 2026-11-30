// Downloads https://wuwatracker.com/timeline once, extracts the event schedule embedded in the page
// and writes events.json. Nothing is evaluated: chunk strings and the schedule object use JSON.parse only.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const URL_ = 'https://wuwatracker.com/timeline';
const OUT = 'events.json';

function matchBrace(s, i) {
  let depth = 0, inStr = false;
  for (let k = i; k < s.length; k++) {
    const c = s[k];
    if (inStr) { if (c === '\\') k++; else if (c === '"') inStr = false; }
    else if (c === '"') inStr = true;
    else if (c === '{') depth++;
    else if (c === '}') { depth--; if (!depth) return k; }
  }
  return -1;
}
function findObject(src) {
  const re = /\{"(?:banners|activities)":\[/g;
  let m;
  while ((m = re.exec(src))) {
    const end = matchBrace(src, m.index);
    if (end < 0) continue;
    try {
      const o = JSON.parse(src.slice(m.index, end + 1));
      if (o && (Array.isArray(o.banners) || Array.isArray(o.activities))) return o;
    } catch { /* keep looking */ }
  }
  return null;
}
export function extractPayload(text) {
  const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]+|\\.)*")\]\)/g, parts = [];
  let m;
  while ((m = re.exec(text))) { try { parts.push(JSON.parse(m[1])); } catch { /* skip chunk */ } }
  const o = (parts.length && findObject(parts.join(''))) || findObject(text);
  if (!o) throw new Error('event data not found in page (' + text.length + ' chars)');
  return o;
}
const slim = (e) => {
  const o = {};
  for (const k of ['name', 'description', 'color', 'startDate', 'endDate', 'isCstStart']) if (k in e) o[k] = e[k];
  if (Number.isInteger(e.group)) o.group = e.group;
  if (e.banner && Number.isInteger(e.banner.group)) o.banner = { group: e.banner.group };
  return o;
};
export function buildOutput(payload) {
  const banners = (payload.banners || []).map(slim), activities = (payload.activities || []).map(slim);
  if (banners.length + activities.length < 5) throw new Error('too few events found: ' + (banners.length + activities.length));
  return { t: Date.now(), raw: { banners, activities } };
}

export async function run(fetchImpl = fetch) {
  const res = await fetchImpl(URL_, { headers: {
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
    'accept': 'text/html,application/xhtml+xml', 'accept-language': 'en-US,en;q=0.9' } });
  const text = await res.text();
  console.log('HTTP', res.status, '| content-type:', res.headers.get('content-type'), '| length:', text.length, '| cf-mitigated:', res.headers.get('cf-mitigated'));
  if (!res.ok) throw new Error('HTTP ' + res.status + (/just a moment|cf-chl|challenge/i.test(text) ? ' (Cloudflare challenge page)' : ''));
  const out = buildOutput(extractPayload(text));
  // keep the previous file when the schedule has not changed, so the repo does not get a commit every day
  if (existsSync(OUT)) { try { if (JSON.stringify(JSON.parse(readFileSync(OUT, 'utf8')).raw) === JSON.stringify(out.raw)) { console.log('No change in schedule.'); return out; } } catch { /* rewrite */ } }
  writeFileSync(OUT, JSON.stringify(out));
  console.log('Wrote', OUT, ':', out.raw.banners.length, 'banners,', out.raw.activities.length, 'activities');
  return out;
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) run().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
