// Packs the word list the search box uses: [language, old word, modern word, sounds, borrowed]
import fs from 'fs'; import { LANGS, readIPA } from '../js/langs.js';
const all = JSON.parse(fs.readFileSync(new URL('../data/raw-pairs.json', import.meta.url))), out = [], seen = new Set();
LANGS.forEach((l, i) => all[l.id].forEach(([m, src, ipa, k]) => { const key = i + src + m; if (seen.has(key)) return; const t = ipa.find(x => readIPA(x)); if (!t) return; seen.add(key); out.push([i, src, m, t, k === 'b' ? 1 : 0]); }));
fs.writeFileSync(new URL('../data/dict.json', import.meta.url), JSON.stringify(out)); console.log(out.length);
