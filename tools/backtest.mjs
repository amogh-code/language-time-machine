// Stand in the past, forecast today, compare with what really happened.
// The language being forecast (and its sisters) never lend their own laws to the forecast.
import fs from 'fs'; import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { byId, judge, LANGS, readIPA } from '../js/langs.js'; import { forecast, pool, PACE } from '../js/future.js'; import { align } from '../js/phones.js'; import { run } from '../js/engine.js';
const all = JSON.parse(fs.readFileSync(new URL('../data/raw-pairs.json', import.meta.url)));
const Y = { Latin: 2025, 'Old English': 1126, Sanskrit: 2526, 'Ancient Greek': 2476, 'Old Kannada': 1176 };
const auc = (a, b) => { let w = 0; const s = b.slice().sort((x, y) => x - y); for (const x of a) { let lo = 0, hi = s.length; while (lo < hi) { const m = (lo + hi) >> 1; s[m] < x ? lo = m + 1 : hi = m; } let k = lo; while (k < s.length && s[k] === x) k++; w += lo + (k - lo) / 2; } return w / a.length / s.length; };
if (!isMainThread) {
  const { id, N, W, pace } = workerData, l = byId[id], P = pool(o => o.from === l.from);
  const set = all[id].filter(x => x[3] === 'i' && x[4] === 1).filter((_, i, a) => i % Math.max(1, Math.floor(a.length / W)) === 0).slice(0, W);
  const pr = []; let hit = 0, hit3 = 0, n = 0, d0 = 0, dn = 0, dm = 0;
  for (const [, src, ipa] of set) { let w; try { w = l.read(src); } catch { continue; } const j0 = judge(l, w, ipa); if (!j0) continue; n++;
    const f = forecast(w, { n: N, years: Y[l.from], P, seed: n, pace }); let h = false, m = 0;
    // compare in one shared notation
    const A = w.map(s => l.norm([s])[0] || null), keep = A.map((s, i) => [s, i]).filter(x => x[0]); const al = align(keep.map(x => x[0]), j0.b), S = new Set(); for (const [x, y] of al.pairs) if (x >= 0 && y >= 0 && keep[x][0].p === j0.b[y].p) S.add(keep[x][1]);
    keep.forEach(([, i]) => pr.push([f.same[i], S.has(i) ? 1 : 0]));
    for (const t of f.top) { const j = judge(l, t.end, ipa); m += j.score * t.n / N; if (j.exact) h = true; } hit += h; d0 += j0.score; dm += m; }
  const base = pr.reduce((a, x) => a + x[1], 0) / pr.length, pm = pr.reduce((a, x) => a + x[0], 0) / pr.length;
  const bins = [...Array(5)].map((_, k) => { const q = pr.filter(x => Math.min(4, Math.floor(x[0] * 5)) === k); return q.length ? [+(q.reduce((a, x) => a + x[0], 0) / q.length).toFixed(3), +(q.reduce((a, x) => a + x[1], 0) / q.length).toFixed(3), q.length] : null; });
  parentPort.postMessage({ id, words: n, sounds: pr.length, kept: +base.toFixed(3), predicted: +pm.toFixed(3), auc: +auc(pr.filter(x => x[1]).map(x => x[0]), pr.filter(x => !x[1]).map(x => x[0])).toFixed(3), brier: +(pr.reduce((a, x) => a + (x[0] - x[1]) ** 2, 0) / pr.length).toFixed(3), brierBase: +(base * (1 - base)).toFixed(3), bins, inFutures: +(hit / n).toFixed(3) });
} else {
  const N = +(process.argv[2] || 100), W = +(process.argv[3] || 120), pace = +(process.argv[4] || PACE); const jobs = LANGS.map(l => l.id), res = {}; let live = 0; console.log('laws per 1000 years', pool().rate.toFixed(1));
  const next = () => { const id = jobs.shift(); if (!id) return; live++; const w = new Worker(new URL(import.meta.url), { workerData: { id, N, W, pace } }); w.on('message', m => { res[id] = m; console.log(id.padEnd(11), 'words', m.words, 'really kept', m.kept, 'forecast', m.predicted, 'AUC', m.auc, 'Brier', m.brier, 'vs', m.brierBase, 'in futures', m.inFutures, JSON.stringify(m.bins)); }); w.on('exit', () => { live--; next(); if (!live && !jobs.length && process.argv[5]) fs.writeFileSync(new URL('../data/backtest.json', import.meta.url), JSON.stringify(LANGS.map(l => res[l.id]), null, 1)); }); };
  for (let i = 0; i < 4; i++) next();
}
