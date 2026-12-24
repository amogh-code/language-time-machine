// node tools/score.mjs Language [errors] : score on the development half, list misses
import fs from 'fs'; import { byId, judge, LANGS } from '../js/langs.js'; import { run } from '../js/engine.js'; import { show } from '../js/phones.js';
const all = JSON.parse(fs.readFileSync(new URL('../data/raw-pairs.json', import.meta.url)));
const [, , id, n = 40, split = '0', kind = 'i'] = process.argv; const tx = w => w.map(show).join('');
for (const l of id && id !== 'all' ? [byId[id]] : LANGS) {
  let ex = 0, s = 0, c = 0, s0 = 0; const miss = [], conf = {};
  for (const [m, src, ipa, k, h] of all[l.id]) { if (k !== kind || String(h) !== split) continue; let w; try { w = l.read(src); } catch { continue; } if (!w.length) continue;
    const r = run(l.laws, w), j = judge(l, r.end, ipa); if (!j) continue; c++; ex += j.exact; s += j.score; s0 += judge(l, w, ipa).score; if (!j.exact && j.score > .7) for (const [x, y] of j.pairs) { const A = x < 0 ? '0' : show(j.a[x]), B = y < 0 ? '0' : show(j.b[y]); if (A !== B) (conf[A + '>' + B] ??= []).push(src + '→' + m + ' ' + tx(r.end)); }
    if (!j.exact) miss.push([j.score, src, m, tx(r.end), ipa.join('/').replaceAll(' ', ''), r]); }
  console.log(l.id, 'n', c, 'exact', (ex / c * 100).toFixed(1) + '%', 'sounds', (s / c * 100).toFixed(1) + '%', 'baseline', (s0 / c * 100).toFixed(1) + '%');
  if (id && id !== 'all') { if (process.env.C) { Object.entries(conf).sort((a, b) => b[1].length - a[1].length).slice(0, +process.env.C).forEach(([k, v]) => console.log(k, v.length, v.filter((_, i) => i % Math.ceil(v.length / 7) === 0).join(' | '))); continue; }
    const sorted = miss.sort((a, b) => b[0] - a[0]); const step = Math.max(1, Math.floor(sorted.length * .7 / n)); for (let i = 0; i < sorted.length * .7; i += step) { const x = sorted[i]; console.log(x[0].toFixed(2), x[1], '→', x[2], ' got', x[3], ' want', x[4]); } }
}
