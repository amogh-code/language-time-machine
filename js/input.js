// From old spelling to old sounds. Each of these scripts is regular enough to read by rule.
import { PH } from './phones.js';
import { seg, annotate } from './engine.js';
const nfd = s => s.normalize('NFD');
const MAC = '\u0304', BRV = '\u0306';

export function latin(w) {
  const s = nfd(w.toLowerCase()).replace(new RegExp(BRV, 'g'), ''); const out = [];
  const ch = []; for (const c of s) { if (c === MAC) ch[ch.length - 1].m = 1; else if (/\p{M}/u.test(c)) { if (c === '\u0308') ch[ch.length - 1].di = 1; } else if (/[a-z]/.test(c)) ch.push({ c }); }
  const isV = i => ch[i] && 'aeiouy'.includes(ch[i].c);
  const push = (p, l) => out.push(seg(p + (l ? 'ː' : '')));
  for (let i = 0; i < ch.length; i++) {
    const { c, m } = ch[i], n = ch[i + 1], nc = n?.c;
    if (c === 'a' && nc === 'e' && !m && !n.m && !n.di) { push('ɛ', 1); i++; out[out.length - 1].ae = 1; }
    else if (c === 'o' && nc === 'e' && !m && !n.m && !n.di) { push('e', 1); i++; }
    else if (c === 'a' && nc === 'u' && !m && !n.m && !n.di && !(ch[i + 2] && ch[i + 2].c === 'm' && !ch[i + 3])) { push('a'); push('w'); i++; }
    else if ((c === 'i' || c === 'j') && isV(i + 1) && !m && (i === 0 || isV(i - 1) || c === 'j')) push('j');
    else if (c === 'v' || (c === 'u' && !m && isV(i + 1) && (i === 0 || isV(i - 1)))) push('w');
    else if (c === 'q') { push('kʷ'); if (nc === 'u') i++; }
    else if (c === 'g' && nc === 'u' && isV(i + 2) && ch[i - 1]?.c === 'n') { push('ɡʷ'); i++; }
    else if ('aeiou'.includes(c)) push(c, m);
    else if (c === 'y') push('i', m);
    else if (c === 'x') { push('k'); push('s'); }
    else if (c === 'z') push('dz');
    else if (c === 'c') { push('k'); if (nc === 'h') i++; }
    else if (c === 'p' && nc === 'h') { push('f'); i++; }
    else if ((c === 't' || c === 'r') && nc === 'h') { push(c); i++; }
    else if (c === 'g') push('ɡ');
    else push(c);
  }
  // stress: second-last syllable if heavy, else third-last
  const nuc = out.map((x, i) => [x, i]).filter(([x]) => PH[x.p].V).map(([, i]) => i);
  if (nuc.length) {
    let k = nuc.length - 2;
    if (nuc.length === 1) k = 0;
    else if (nuc.length > 2) { annotate(out); const p = out[nuc[k]]; const dip = out[nuc[k] + 1]?.p === 'w' && p.p === 'a'; if (!p.long && p.x.open && !dip) k--; }
    out[nuc[k]].str = 1;
  }
  return out;
}

export function oldEnglish(w) {
  let s = nfd(w.toLowerCase().replace(/ƿ/g, 'w')); const ch = [];
  for (const c of s) { if (c === MAC) ch[ch.length - 1].m = 1; else if (c === '\u0307') ch[ch.length - 1].d = 1; else if (/\p{M}/u.test(c)) continue; else if (/\p{L}/u.test(c)) ch.push({ c }); }
  const out = [], V = 'aæeiouyœ', isV = i => ch[i] && V.includes(ch[i].c);
  const push = (p, l) => out.push(seg(p + (l ? 'ː' : '')));
  const vb = i => i > 0 && 'aæeiouylrnmwg'.includes(ch[i - 1]?.c) && (isV(i + 1) || 'lrnmw'.includes(ch[i + 1]?.c || '-'));
  const front = i => ch[i] && 'eiæyœ'.includes(ch[i].c);
  const pre = /^(ġe|ge|be|for|ā|on|un|wiþ|ofer|under|to)(?=[^aeiouy])/;
  for (let i = 0; i < ch.length; i++) {
    const { c, m, d } = ch[i], n = ch[i + 1], nc = n?.c;
    if (c === 'e' && nc === 'a') { push('æ', m || n.m); push('ɐ'); out[out.length - 1].off = 1; i++; }
    else if (c === 'e' && nc === 'o') { push('e', m || n.m); push('ɐ'); out[out.length - 1].off = 1; i++; }
    else if (c === 'i' && nc === 'e' && ch[i - 1]?.c !== 'g') { push('e', m); i++; }
    else if (c === 'a') push('ɑ', m); else if (c === 'æ') push('æ', m); else if (c === 'œ') push('e', m);
    else if ('eiouy'.includes(c)) push(c, m);
    else if (c === 's' && nc === 'c' && (n.d || i === 0 || front(i + 2) || !ch[i + 2])) { push('ʃ'); i++; }
    else if (c === 'c' && nc === 'g') { push('d'); push('dʒ'); i++; }
    else if (c === 'c') { if (nc === 'c' && (n.d || d)) { push('t'); push('tʃ'); i++; } else push(d ? 'tʃ' : 'k'); }
    else if (c === 'g') { if (d) push('j'); else if (i === 0 || nc === 'g' || ch[i - 1].c === 'g' || ch[i - 1].c === 'n') push('ɡ'); else push('ɣ'); }
    else if (c === 'h') push(i === 0 || isV(i + 1) ? 'h' : 'x');
    else if (c === 'þ' || c === 'ð') push(vb(i) && nc !== c ? 'ð' : 'θ');
    else if (c === 'f') push(vb(i) && nc !== 'f' ? 'v' : 'f');
    else if (c === 's') push(vb(i) && nc !== 's' ? 'z' : 's');
    else if (c === 'x') { push('k'); push('s'); }
    else if (c === 'q') push('k'); else if (c === 'v') push('v'); else if (c === 'z') push('z'); else if (c === 'j') push('j');
    else if (PH[c]) push(c);
  }
  const vs = out.filter(x => PH[x.p].V && !x.off); let k = 0;
  if (pre.test(w) && vs.length > 1 && /^(ġe|ge|be|for|on)/.test(w) && vs.length > 1 && w.length > 5) k = 1;
  if (vs[k]) vs[k].str = 1; return out;
}

const DEV = { क: 'k', ख: 'kʰ', ग: 'ɡ', घ: 'ɡʱ', ङ: 'ŋ', च: 'tʃ', छ: 'tʃʰ', ज: 'dʒ', झ: 'dʒʱ', ञ: 'ɲ', ट: 'ʈ', ठ: 'ʈʰ', ड: 'ɖ', ढ: 'ɖʱ', ण: 'ɳ', त: 't', थ: 'tʰ', द: 'd', ध: 'dʱ', न: 'n', प: 'p', फ: 'pʰ', ब: 'b', भ: 'bʱ', म: 'm', य: 'j', र: 'r', ल: 'l', ळ: 'ɭ', व: 'ʋ', श: 'ʃ', ष: 'ʂ', स: 's', ह: 'ɦ' };
const DVI = { अ: 'ɐ', आ: 'aː', इ: 'i', ई: 'iː', उ: 'u', ऊ: 'uː', ऋ: 'r̩', ए: 'eː', ऐ: 'ɐ j', ओ: 'oː', औ: 'ɐ w' };
const DVS = { 'ा': 'aː', 'ि': 'i', 'ी': 'iː', 'ु': 'u', 'ू': 'uː', 'ृ': 'r̩', 'े': 'eː', 'ै': 'ɐ j', 'ो': 'oː', 'ौ': 'ɐ w' };
export function sanskrit(w) {
  const out = []; const push = s => s.split(' ').forEach(p => out.push(p === 'r̩' ? { ...seg('ɨ'), rv: 1 } : seg(p)));
  const cs = [...w];
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i], n = cs[i + 1];
    if (DEV[c]) { push(DEV[c]); if (n === '्') i++; else if (DVS[n]) { push(DVS[n]); i++; } else push('ɐ'); }
    else if (DVI[c]) push(DVI[c]);
    else if (c === 'ं' || c === 'ँ') { const f = DEV[cs[i + 1]], pl = f && PH[f].place; push({ lab: 'm', alv: 'n', ret: 'ɳ', pav: 'ɲ', vel: 'ŋ' }[pl] || 'n'); }
    else if (c === 'ः') push('h');
  }
  // stress: heavy penult, else heavy antepenult, else earlier
  const nuc = out.filter(x => PH[x.p].V); annotate(out);
  if (nuc.length) {
    const hv = x => x.long || x.x.closed; let k = nuc.length - 2;
    if (nuc.length <= 2) k = 0; else if (!hv(nuc[k])) { k--; if (!hv(nuc[k]) && k > 0) k--; }
    nuc[k].str = 1;
  }
  return out;
}

export function greek(w) {
  let s = nfd(w.toLowerCase()).replace(/ς/g, 'σ'); const ch = [];
  for (const c of s) { const L = ch[ch.length - 1];
    if (c === '\u0301' || c === '\u0342' || c === '\u0300') L.a = 1; else if (c === '\u0314') L.h = 1; else if (c === '\u0308') L.di = 1; else if (c === MAC) L.m = 1; else if (c === '\u0345') L.sub = 1; else if (/\p{M}/u.test(c)) continue; else if (/\p{Script=Greek}/u.test(c)) ch.push({ c }); }
  const out = []; const push = (p, l, a) => { const x = seg(p + (l ? 'ː' : '')); if (a) x.str = 1; out.push(x); };
  const K = { β: 'b', γ: 'ɡ', δ: 'd', θ: 'tʰ', κ: 'k', λ: 'l', μ: 'm', ν: 'n', π: 'p', ρ: 'r', σ: 's', τ: 't', φ: 'pʰ', χ: 'kʰ' };
  if (ch[0]?.h && 'αεηιουω'.includes(ch[0].c) || ch[1]?.h && 'ιυ'.includes(ch[1].c)) push('h');
  for (let i = 0; i < ch.length; i++) {
    const { c, a, m } = ch[i], n = ch[i + 1], d = n && !n.di && !a ? c + n.c : '';
    if (d === 'αι') { push('a', 0, n.a); push('j'); i++; } else if (d === 'ει') { push('eː', 0, n.a); i++; } else if (d === 'οι') { push('o', 0, n.a); push('j'); i++; }
    else if (d === 'υι') { push('y', 0, n.a); i++; } else if (d === 'ου') { push('uː', 0, n.a); i++; }
    else if (d === 'αυ') { push('a', 0, n.a); push('w'); i++; } else if (d === 'ευ' || d === 'ηυ') { push('e', 0, n.a); push('w'); i++; }
    else if (c === 'α') push('a', m, a); else if (c === 'ε') push('e', 0, a); else if (c === 'η') push('ɛ', 1, a); else if (c === 'ι') push('i', m, a);
    else if (c === 'ο') push('o', 0, a); else if (c === 'ω') push('ɔ', 1, a); else if (c === 'υ') push('y', m, a);
    else if (c === 'ζ') { push('z'); push('d'); } else if (c === 'ξ') { push('k'); push('s'); } else if (c === 'ψ') { push('p'); push('s'); }
    else if (c === 'γ' && 'γκξχ'.includes(n?.c || '-')) push('ŋ'); else if (K[c]) push(K[c]);
  }
  return out;
}

const KN = { ಕ: 'k', ಖ: 'kʰ', ಗ: 'ɡ', ಘ: 'ɡʱ', ಙ: 'ŋ', ಚ: 'tʃ', ಛ: 'tʃʰ', ಜ: 'dʒ', ಝ: 'dʒʱ', ಞ: 'ɲ', ಟ: 'ʈ', ಠ: 'ʈʰ', ಡ: 'ɖ', ಢ: 'ɖʱ', ಣ: 'ɳ', ತ: 't', ಥ: 'tʰ', ದ: 'd', ಧ: 'dʱ', ನ: 'n', ಪ: 'p', ಫ: 'pʰ', ಬ: 'b', ಭ: 'bʱ', ಮ: 'm', ಯ: 'j', ರ: 'ɾ', ಱ: 'r', ಲ: 'l', ಳ: 'ɭ', ೞ: 'ɻ', ವ: 'ʋ', ಶ: 'ʃ', ಷ: 'ʂ', ಸ: 's', ಹ: 'h' };
const KVI = { ಅ: 'ɐ', ಆ: 'aː', ಇ: 'i', ಈ: 'iː', ಉ: 'u', ಊ: 'uː', ಋ: 'r u', ಎ: 'e', ಏ: 'eː', ಐ: 'ɐ j', ಒ: 'o', ಓ: 'oː', ಔ: 'ɐ w' };
const KVS = { 'ಾ': 'aː', 'ಿ': 'i', 'ೀ': 'iː', 'ು': 'u', 'ೂ': 'uː', 'ೃ': 'r u', 'ೆ': 'e', 'ೇ': 'eː', 'ೈ': 'ɐ j', 'ೊ': 'o', 'ೋ': 'oː', 'ೌ': 'ɐ w' };
export function kannada(w) {
  const out = []; const push = s => s.split(' ').forEach(p => out.push(seg(p))); const cs = [...w.normalize('NFC')];
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i], n = cs[i + 1];
    if (KN[c]) { push(KN[c]); if (n === '್') i++; else if (KVS[n]) { push(KVS[n]); i++; } else push('ɐ'); }
    else if (KVI[c]) push(KVI[c]);
    else if (c === 'ಂ') { const f = KN[cs[i + 1]], pl = f && PH[f].place; push({ lab: 'm', alv: 'n', ret: 'ɳ', pav: 'ɲ', vel: 'ŋ' }[pl] || 'm'); }
  }
  const v0 = out.find(x => PH[x.p].V); if (v0) v0.str = 1; return out;
}
