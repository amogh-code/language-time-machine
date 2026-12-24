// Which rules earn their place? Drops each rule in turn on the development half.
import fs from 'fs'; import { byId, judge } from '../js/langs.js'; import { run } from '../js/engine.js';
const all = JSON.parse(fs.readFileSync(new URL('../data/raw-pairs.json', import.meta.url)));
const l = byId[process.argv[2]]; const set = all[l.id].filter(x => x[3] === 'i' && x[4] === 0).map(x => [l.read(x[1]), x[2]]).filter(x => x[0].length);
const sc = laws => { let e = 0, s = 0; for (const [w, i] of set) { const j = judge(l, run(laws, w).end, i); if (j) { e += j.exact; s += j.score; } } return [e, s]; };
const [e0, s0] = sc(l.laws); console.log(l.id, e0, s0.toFixed(1));
const res = [];
l.laws.forEach((L, i) => L.r.forEach((r, k) => { const laws = l.laws.slice(); laws[i] = { ...L, r: L.r.filter((_, q) => q !== k) }; const [e, s] = sc(laws); res.push([e - e0, s - s0, L.id, r]); }));
res.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
console.log('HURT'); res.filter(r => r[0] > 0 || (r[0] === 0 && r[1] > .3)).forEach(r => console.log(r[0], r[1].toFixed(2), r[2], r[3]));
console.log('UNUSED', res.filter(r => r[0] === 0 && Math.abs(r[1]) < 1e-9).map(r => r[2] + ': ' + r[3]).join(' ; '));
