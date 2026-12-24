// The one honest exam: words the laws were never tuned on (split = 1).
// node tools/final.mjs [split]   writes data/scores.json when split is 1
import fs from 'fs'; import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { byId, judge, LANGS } from '../js/langs.js'; import { run } from '../js/engine.js';
const all = JSON.parse(fs.readFileSync(new URL('../data/raw-pairs.json', import.meta.url)));
const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296);
const pick = (l, split, kind) => all[l.id].filter(x => x[3] === kind && x[4] === split).map(x => { try { return [l.read(x[1]), x[2], x[1], x[0]]; } catch { return null; } }).filter(x => x && x[0].length);
const sc = (l, set, laws) => { let e = 0, s = 0, n = 0; const each = []; for (const [w, i] of set) { const j = judge(l, laws ? run(laws, w).end : w, i); if (!j) continue; n++; e += j.exact; s += j.score; each.push(j.score); } return { n, exact: e / n, sounds: s / n, each }; };
const rnd = r => ({ n: r.n, exact: +r.exact.toFixed(4), sounds: +r.sounds.toFixed(4) });
if (!isMainThread) {
  const { id, split } = workerData, l = byId[id], inh = pick(l, split, 'i'), out = { id };
  const real = sc(l, inh, l.laws); out.laws = rnd(real); out.none = rnd(sc(l, inh, null));
  let e = 0, s = 0; const K = 8; for (let k = 0; k < K; k++) { const r = rng(k + 11), a = l.laws.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } const q = sc(l, inh.filter((_, i) => i % 2 === k % 2), a); e += q.exact / K; s += q.sounds / K; } out.shuffled = { exact: +e.toFixed(4), sounds: +s.toFixed(4) };
  if (l.from === 'Latin') out.cross = Object.fromEntries(LANGS.filter(o => o.from === 'Latin').map(o => [o.id, rnd(sc(l, inh, o.laws))]));
  const bor = pick(l, split, 'b'); if (bor.length > 20) { const b = sc(l, bor, l.laws); out.borrowed = rnd(b); let w = 0; for (const x of real.each) for (const y of b.each) w += x > y ? 1 : x === y ? .5 : 0; out.auc = +(w / real.each.length / b.each.length).toFixed(3); }
  parentPort.postMessage(out);
} else {
  const split = +(process.argv[2] ?? 0), jobs = LANGS.map(l => l.id), res = {}; let live = 0;
  const next = () => { const id = jobs.shift(); if (!id) return; live++; const w = new Worker(new URL(import.meta.url), { workerData: { id, split } }); w.on('message', m => { res[id] = m; const p = x => (x * 100).toFixed(1).padStart(5); console.log(id.padEnd(11), 'n', String(m.laws.n).padStart(4), ' laws', p(m.laws.exact), p(m.laws.sounds), ' none', p(m.none.exact), p(m.none.sounds), ' shuffled', p(m.shuffled.exact), p(m.shuffled.sounds), m.cross ? ' cross ' + Object.entries(m.cross).map(([k, v]) => k.slice(0, 2) + p(v.exact)).join(' ') : '', m.auc ? ' borrowed ' + p(m.borrowed.exact) + ' auc ' + m.auc : ''); }); w.on('exit', () => { live--; next(); if (!live && !jobs.length && split === 1) fs.writeFileSync(new URL('../data/scores.json', import.meta.url), JSON.stringify(LANGS.map(l => res[l.id]), null, 1)); }); };
  for (let i = 0; i < 4; i++) next();
}
