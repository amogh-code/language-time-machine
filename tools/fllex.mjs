// Second opinion for French: the hand-checked FLLex list from DiaSim (Marr & Mortensen 2020). Not shipped, pass its path.
import fs from 'fs'; import { byId, readIPA } from '../js/langs.js'; import { align } from '../js/phones.js'; import { run, seg } from '../js/engine.js';
const l = byId.French, M = { 'n̪': 'n', 't̪': 't', 'd̪': 'd', 's̪': 's', 'l̪': 'l', 'z̪': 'z' }; let n = 0, ex = 0, s = 0, bad = {};
const toks = x => x.trim().split(/\s+/).map(t => { const st = /ˈ/.test(t); let q = t.normalize('NFD').replace(/[ˈˌ\u032A\u032F\u0361\u0320\u033A\u031E]/g, '').normalize('NFC').replace('g', 'ɡ'); return [q, st]; });
for (const line of fs.readFileSync(process.argv[2], 'utf8').split('\n')) { const [a, b] = line.split('$')[0].split(','); if (!b) continue;
  let w; try { w = toks(a).map(([q, st]) => ({ ...seg(q === 'ɫ' ? 'l' : q), str: st ? 1 : 0 })); } catch (e) { bad[e.message] = (bad[e.message] || 0) + 1; continue; }
  const t = readIPA(toks(b).map(x => x[0]).join(' ')); if (!t) continue; const p = l.norm(run(l.laws, w).end), g = l.norm(t), { d } = align(p, g); n++; ex += d < 1e-9; s += 1 - Math.min(1, d / Math.max(p.length, g.length)); }
console.log('FLLex French', n, 'exact', (ex / n * 100).toFixed(1), 'sounds', (s / n * 100).toFixed(1), bad);
