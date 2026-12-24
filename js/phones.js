// Every sound the machine knows, described by how the mouth makes it.
// place: lab labd den alv pav ret pal vel uvu glo   manner: stop aff fric nas lat rho gli
const C = {};
const V = {};
const c = (list, place, manner, vcd, extra = {}) => list.split(' ').forEach(p => (C[p] = { p, C: 1, place, manner, vcd, ...extra }));
c('p', 'lab', 'stop', 0); c('b', 'lab', 'stop', 1); c('m', 'lab', 'nas', 1);
c('t', 'alv', 'stop', 0); c('d', 'alv', 'stop', 1); c('n', 'alv', 'nas', 1);
c('ʈ', 'ret', 'stop', 0); c('ɖ', 'ret', 'stop', 1); c('ɳ', 'ret', 'nas', 1);
c('c', 'pal', 'stop', 0); c('ɟ', 'pal', 'stop', 1); c('ɲ', 'pal', 'nas', 1);
c('k', 'vel', 'stop', 0); c('ɡ', 'vel', 'stop', 1); c('ŋ', 'vel', 'nas', 1);
c('kʷ', 'vel', 'stop', 0, { rnd: 1 }); c('ɡʷ', 'vel', 'stop', 1, { rnd: 1 });
c('ʔ', 'glo', 'stop', 0);
c('pʰ', 'lab', 'stop', 0, { asp: 1 }); c('tʰ', 'alv', 'stop', 0, { asp: 1 }); c('ʈʰ', 'ret', 'stop', 0, { asp: 1 }); c('kʰ', 'vel', 'stop', 0, { asp: 1 });
c('bʱ', 'lab', 'stop', 1, { asp: 1 }); c('dʱ', 'alv', 'stop', 1, { asp: 1 }); c('ɖʱ', 'ret', 'stop', 1, { asp: 1 }); c('ɡʱ', 'vel', 'stop', 1, { asp: 1 });
c('tʃʰ', 'pav', 'aff', 0, { asp: 1, sib: 1 }); c('dʒʱ', 'pav', 'aff', 1, { asp: 1, sib: 1 });
c('ts', 'alv', 'aff', 0, { sib: 1 }); c('dz', 'alv', 'aff', 1, { sib: 1 });
c('tʃ', 'pav', 'aff', 0, { sib: 1 }); c('dʒ', 'pav', 'aff', 1, { sib: 1 });
c('ɸ', 'lab', 'fric', 0); c('β', 'lab', 'fric', 1); c('f', 'labd', 'fric', 0); c('v', 'labd', 'fric', 1); c('ʋ', 'labd', 'gli', 1);
c('θ', 'den', 'fric', 0); c('ð', 'den', 'fric', 1);
c('s', 'alv', 'fric', 0, { sib: 1 }); c('z', 'alv', 'fric', 1, { sib: 1 });
c('ʃ', 'pav', 'fric', 0, { sib: 1 }); c('ʒ', 'pav', 'fric', 1, { sib: 1 }); c('ʂ', 'ret', 'fric', 0, { sib: 1 });
c('ç', 'pal', 'fric', 0); c('ʝ', 'pal', 'fric', 1); c('x', 'vel', 'fric', 0); c('ɣ', 'vel', 'fric', 1); c('ʁ', 'uvu', 'rho', 1);
c('h', 'glo', 'fric', 0); c('ɦ', 'glo', 'fric', 1);
c('l', 'alv', 'lat', 1); c('ɫ', 'alv', 'lat', 1); c('ɭ', 'ret', 'lat', 1); c('ʎ', 'pal', 'lat', 1);
c('r', 'alv', 'rho', 1); c('ɾ', 'alv', 'rho', 1); c('ɹ', 'alv', 'rho', 1); c('ɽ', 'ret', 'rho', 1); c('ɽʱ', 'ret', 'rho', 1, { asp: 1 }); c('ɻ', 'ret', 'rho', 1);
c('j', 'pal', 'gli', 1); c('w', 'lab', 'gli', 1, { rnd: 1 }); c('ɥ', 'pal', 'gli', 1, { rnd: 1 });
// vowels: height 0 (closed mouth) .. 6 (open), back 0 (front) .. 2 (back)
const v = (p, h, b, r = 0) => (V[p] = { p, V: 1, h, b, rnd: r, vcd: 1 });
v('i', 0, 0); v('y', 0, 0, 1); v('ɨ', 0, 1); v('ʉ', 0, 1, 1); v('ɯ', 0, 2); v('u', 0, 2, 1);
v('ɪ', 1, .3); v('ʏ', 1, .3, 1); v('ʊ', 1, 1.7, 1);
v('e', 2, 0); v('ø', 2, 0, 1); v('ɤ', 2, 2); v('o', 2, 2, 1);
v('ə', 3, 1); v('ɚ', 3, 1); v('ɝ', 3.5, 1);
v('ɛ', 4, 0); v('œ', 4, 0, 1); v('ɜ', 4, 1); v('ʌ', 4, 1.8); v('ɔ', 4, 2, 1);
v('æ', 5, .2); v('ɐ', 5, 1); v('a', 6, .8); v('ɑ', 6, 2); v('ɒ', 6, 2, 1);
export const PH = { ...C, ...V };
export const isV = p => !!V[p];

const pair = s => Object.fromEntries(s.split(' ').map(x => x.split('>')));
export const VCD = pair('p>b t>d k>ɡ kʷ>ɡʷ ʈ>ɖ c>ɟ f>v θ>ð s>z ʃ>ʒ x>ɣ ts>dz tʃ>dʒ pʰ>bʱ tʰ>dʱ kʰ>ɡʱ ʈʰ>ɖʱ tʃʰ>dʒʱ ɸ>β h>ɦ ç>ʝ');
export const VLS = Object.fromEntries(Object.entries(VCD).map(([a, b]) => [b, a]));
export const SPIR = pair('b>β d>ð ɡ>ɣ ɡʷ>w p>f t>θ k>x pʰ>f tʰ>θ kʰ>x');
export const DEASP = pair('pʰ>p tʰ>t kʰ>k ʈʰ>ʈ tʃʰ>tʃ bʱ>b dʱ>d ɡʱ>ɡ ɖʱ>ɖ dʒʱ>dʒ ɽʱ>ɽ');
export const ASP = Object.fromEntries(Object.entries(DEASP).map(([a, b]) => [b, a]));

// "eː" "ẽ" "ˈa" <-> segment
export function parsePhone(s) {
  let str = 0;
  if (s[0] === 'ˈ') { str = 1; s = s.slice(1); }
  const long = s.includes('ː');
  let d = s.replace('ː', '').normalize('NFD');
  const nas = d.includes('\u0303');
  d = d.replace('\u0303', '').normalize('NFC');
  if (!PH[d]) throw new Error('unknown sound "' + s + '"');
  return { p: d, long, nas, str };
}
export const show = s => (s.p + (s.nas ? '\u0303' : '')).normalize('NFC') + (s.long ? 'ː' : '');

// Distance between two sounds, 0 same .. 1 unrelated
const PL = { lab: 0, labd: .4, den: 1.4, alv: 2, pav: 2.7, ret: 3, pal: 3.6, vel: 5, uvu: 5.7, glo: 7 };
const MN = { stop: 0, aff: 1, fric: 2, nas: 2.6, lat: 3, rho: 3, gli: 4 };
export function dist(a, b) {
  const x = PH[a.p], y = PH[b.p];
  if (a.p === b.p) return (a.nas !== b.nas ? .3 : 0) + (a.long !== b.long ? .1 : 0);
  if (x.V && y.V) return Math.min(1, .1 + Math.abs(x.h - y.h) * .1 + Math.abs(x.b - y.b) * .17 + (x.rnd !== y.rnd ? .12 : 0) + (a.nas !== b.nas ? .2 : 0));
  if (x.V || y.V) { const g = x.V ? y : x, w = x.V ? x : y; return g.manner === 'gli' && w.h <= 2 ? .5 : 1; }
  return Math.min(1, .1 + Math.abs(PL[x.place] - PL[y.place]) * .11 + Math.abs(MN[x.manner] - MN[y.manner]) * .13 + (x.vcd !== y.vcd ? .15 : 0) + (!x.asp !== !y.asp ? .1 : 0));
}
// weighted edit distance + alignment
export function align(A, B) {
  const n = A.length, m = B.length, D = [], G = .8;
  for (let i = 0; i <= n; i++) { D.push(new Float64Array(m + 1)); D[i][0] = i * G; }
  for (let j = 0; j <= m; j++) D[0][j] = j * G;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++)
    D[i][j] = Math.min(D[i - 1][j - 1] + dist(A[i - 1], B[j - 1]), D[i - 1][j] + G, D[i][j - 1] + G);
  const out = []; let i = n, j = m;
  while (i || j) {
    if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - dist(A[i - 1], B[j - 1])) < 1e-9) out.push([--i, --j]);
    else if (i && Math.abs(D[i][j] - D[i - 1][j] - G) < 1e-9) out.push([--i, -1]);
    else out.push([-1, --j]);
  }
  return { d: D[n][m], pairs: out.reverse() };
}
