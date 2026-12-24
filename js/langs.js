// The time machine's destinations: where a word starts, which laws it passes, and how a match is judged.
import * as R from './rules/romance.js';
import { latin, oldEnglish, sanskrit, greek, kannada } from './input.js';
import { parsePhone, PH, align, show } from './phones.js';
import * as O from './rules/others.js';

// Dictionaries differ in detail. These differences are not counted as misses.
const CLEAN = s => s.normalize('NFD').replace(/[\u032A\u033A\u033B\u0361\u035C\u0329\u032F\u031A\u0325\u030A\u0301\u030B\u0306\u0320\u031E\u031D\u0308\u02D1\u0311\u02DE\u032C\u0348\u0318\u0319\u031F\u0339\u031C\u0324\u0330\u207F\u02E1\u02B2\u02E0\u02E4\u0303ˈˌ.()‿|]/g, m => (m === '\u0303' ? m : '')).normalize('NFC');
const FIX = { g: 'ɡ', 'ɚ': 'ə ɹ', 'ɝ': 'ɜ ɹ', 'ʍ': 'w', 'χ': 'x', 'ʀ': 'ʁ', 'ɱ': 'm', 'ɟ': 'ɟ', 'tɕ': 'tʃ', 'dʑ': 'dʒ', 'ɕ': 'ʃ', 'ʑ': 'ʒ', 'tʂ': 'tʃ', 'ʧ': 'tʃ', 'ʤ': 'dʒ', 'ʦ': 'ts', 'ʣ': 'dz', 'ä': 'a', 'ʐ': 'ʒ', 'ʉ': 'u', 'ɫ': 'l', 'ɘ': 'ə', 'ɵ': 'o', 'ɞ': 'ɜ', 'bʰ': 'bʱ', 'dʰ': 'dʱ', 'ʟ': 'l', 'ʋ': 'ʋ' };
export function readIPA(str, extra = {}) {
  const out = [];
  for (let t of str.replace(/e̯/g, 'j').replace(/o̯/g, 'w').split(' ')) {
    t = CLEAN(t); if (!t) continue;
    const base = t.replace('ː', '').normalize('NFD').replace('\u0303', '').normalize('NFC');
    let r = FIX[base] ?? base; r = r.split(' ').map(x => extra[x] ?? x).join(' ');
    if (!r) continue;
    r.split(' ').forEach((x, i) => { if (!PH[x]) return out.push(null); const s = parsePhone(x); s.long = t.includes('ː'); s.nas = t.normalize('NFD').includes('\u0303') && !!PH[x].V; out.push(s); });
  }
  return out.includes(null) ? null : out;
}
const remap = (m, { long = false, drop = [] } = {}) => segs => segs.filter(s => !drop.includes(s.p) || s.nas).map(s => ({ ...s, p: m[s.p] ?? s.p, long: long && s.long })).filter(s => s.p);
const L = (id, name, from, to, year, read, laws, norm, more = {}) => ({ id, name, from, to, year, read, laws, norm, ...more });
const nasFR = f => s => f(s).map(x => (x.nas && ['ɛ', 'e', 'œ', 'æ'].includes(x.p) ? { ...x, p: 'ɛ' } : x.nas && ['o', 'ɔ'].includes(x.p) ? { ...x, p: 'ɔ' } : x.nas ? { ...x, p: 'a' } : x));
// In Spain and Portugal the -ere verbs joined the -ēre verbs before the laws below ran
const ere = w => latin(w.replace(/ere$/, 'ēre'));
// Brazilian dictionaries write the last weak vowel both ways
const ptEnd = f => s => { const r = f(s), e = r[r.length - 1]; if (e && !e.nas && 'oe'.includes(e.p)) r[r.length - 1] = { ...e, p: e.p === 'o' ? 'u' : 'i' }; return r; };
// Hindi dictionaries write the same thing two ways: a nasal vowel, or a vowel plus n
const hiNas = f => s => { const r = f(s), o = []; r.forEach((x, i) => { const n = r[i + 1]; if (x.nas && n && ['stop', 'aff'].includes(PH[n.p].manner)) o.push({ ...x, nas: false }, { p: 'n', long: false, nas: false, str: 0 }); else o.push(x); }); return o.map((x, i) => (x.p === 'm' && o[i + 1] && PH[o[i + 1].p].manner === 'stop' ? { ...x, p: 'n' } : x)); };
export const LANGS = [
  L('French', 'French', 'Latin', 'French', 1, latin, R.french, nasFR(remap({ ɑ: 'a', ɥ: 'w', r: 'ʁ' }, { drop: ['ə'] }))),
  L('Spanish', 'Spanish', 'Latin', 'Spanish', 1, ere, R.spanish, remap({ β: 'b', ð: 'd', ɣ: 'ɡ', ʎ: 'ʝ', ŋ: 'n', ɟ: 'ʝ' })),
  L('Italian', 'Italian', 'Latin', 'Italian', 1, latin, R.italian, remap({ ŋ: 'n', ɾ: 'r' })),
  L('Portuguese', 'Portuguese', 'Latin', 'Brazil', 1, ere, R.portuguese, ptEnd(remap({ ɐ: 'a', ʁ: 'ɾ', ɻ: 'ɾ', ɹ: 'ɾ', x: 'ɾ', h: 'ɾ', r: 'ɾ', ŋ: 'n', ɪ: 'i', ʊ: 'u' }))),
  L('Romanian', 'Romanian', 'Latin', 'Romanian', 1, latin, R.romanian, remap({ e̯: 'j', o̯: 'w', ŋ: 'n', ɾ: 'r', ʌ: 'ə' })),
  L('English', 'English', 'Old English', 'English', 900, oldEnglish, O.english, remap({ ɔ: 'ɑ', ɒ: 'ɑ', ɪ: 'i', ʊ: 'u', ɾ: 't', r: 'ɹ', ɜ: 'ə', ʌ: 'ə', j: 'i', w: 'u', ɐ: 'ə', e: 'e' })),
  L('Hindi', 'Hindi', 'Sanskrit', 'Hindi', -500, sanskrit, O.hindi, hiNas(remap({ ɑ: 'a', ɪ: 'i', ʊ: 'u', ɐ: 'ə', ɛ: 'ɛ', ʌ: 'ə', ŋ: 'n', ɳ: 'n', ɲ: 'n', r: 'ɾ', h: 'ɦ', v: 'ʋ', w: 'ʋ' }, { long: false }))),
  L('Greek', 'Greek', 'Ancient Greek', 'Greek', -450, greek, O.greek, remap({ c: 'k', ɟ: 'ɡ', ç: 'x', ʝ: 'ɣ', ŋ: 'n', r: 'ɾ', ɲ: 'n', ʎ: 'l' })),
  L('Kannada', 'Kannada', 'Old Kannada', 'Kannada', 850, kannada, O.kannada, remap({ ɐ: 'a', ə: 'a', ʌ: 'a', v: 'ʋ', w: 'ʋ', r: 'ɾ', ŋ: 'n', ɲ: 'n' }, { long: true })),
];
export const byId = Object.fromEntries(LANGS.map(l => [l.id, l]));
export function judge(lang, end, ipas) {
  const a = lang.norm(end); let best = null;
  for (const t of ipas) { const r = readIPA(t); if (!r) continue; const b = lang.norm(r); if (!b.length) continue; const { d, pairs } = align(a, b); const score = 1 - Math.min(1, d / Math.max(a.length, b.length)); if (!best || score > best.score) best = { score, exact: d < 1e-9, pairs, a, b }; }
  return best;
}
export const text = w => w.map(show).join('');
