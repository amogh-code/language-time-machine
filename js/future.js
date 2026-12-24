// The future machine. It invents nothing: every simulated future is a random run of sound laws
// that really happened to some language, drawn at the pace languages really changed.
import { LANGS } from './langs.js';
import { apply, annotate } from './engine.js';
import { PH, show } from './phones.js';

export const rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const SPAN = { Latin: 2025, 'Old English': 1126, Sanskrit: 2526, 'Ancient Greek': 2476, 'Old Kannada': 1176 };

// Every law of every history, with how often such a law comes along (per 1000 years, per language).
export function pool(leaveOut = () => false) {
  const ls = LANGS.filter(l => !leaveOut(l)), seen = new Map();
  // the five daughters of Latin share a trunk, so together they count as less than five histories
  for (const l of ls) for (const law of l.laws) { const w = (l.from === 'Latin' ? .5 : 1) / (SPAN[l.from] / 1000); const o = seen.get(law) || { law, lang: l, w: 0 }; o.w = Math.max(o.w, 0) + w; seen.set(law, o); }
  const histories = ls.reduce((a, l) => a + (l.from === 'Latin' ? .5 : 1), 0);
  const items = [...seen.values()].map(o => ({ ...o, w: o.w / histories })); let c = 0; items.forEach(o => (o.c = c += o.w));
  return { items, rate: c }; // rate = laws per 1000 years in one language
}
// Set once so that the average word changes about as much as real ones did.
export const PACE = 1.75;
const draw = (P, r) => { const x = r() * P.rate; let a = 0, b = P.items.length - 1; while (a < b) { const m = (a + b) >> 1; if (P.items[m].c < x) a = m + 1; else b = m; } return P.items[a]; };
const vowels = w => w.reduce((n, s) => n + (PH[s.p].V ? 1 : 0), 0);

// One future: [{ y, law, lang, before, after }]
export function future(w, P, r, years, pace = 1) {
  const steps = []; let t = 0, cur = w;
  for (;;) {
    t += -Math.log(1 - r()) * 1000 / (P.rate * pace); if (t > years) break;
    const it = draw(P, r); let nw = cur; for (const q of it.law.r) nw = apply(q, nw);
    if (nw === cur || !nw.length || !vowels(nw) || nw.map(show).join() === cur.map(show).join()) continue;
    steps.push({ t, law: it.law, lang: it.lang, before: cur, after: nw }); cur = nw;
  }
  return { end: cur, steps };
}
// Which starting sound does each later sound come from?
export function roots(start, steps) {
  let m = new Map(start.map((s, i) => [s.id, [i]]));
  for (const st of steps) { const n = new Map(); for (const s of st.after) n.set(s.id, m.get(s.id) || [...new Set((s.from || []).flatMap(f => m.get(f) || []))]); m = n; }
  return m;
}
export function forecast(w, { n = 300, years = 974, seed = 1, P = pool(), pace = PACE } = {}) {
  annotate(w); const runs = [], live = w.map(() => 0), same = w.map(() => 0), tally = new Map();
  for (let k = 0; k < n; k++) {
    const f = future(w, P, rng(seed * 7919 + k * 104729), years, pace), m = roots(w, f.steps), al = new Set(), sm = new Set();
    for (const s of f.end) for (const i of m.get(s.id) || []) { al.add(i); if (s.p === w[i].p) sm.add(i); }
    al.forEach(i => live[i]++); sm.forEach(i => same[i]++);
    const key = f.end.map(show).join(''); const o = tally.get(key) || { key, end: f.end, n: 0, run: f }; o.n++; tally.set(key, o); runs.push(f);
  }
  return { runs, live: live.map(x => x / n), same: same.map(x => x / n), top: [...tally.values()].sort((a, b) => b.n - a.n) };
}
