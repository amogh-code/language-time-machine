// A sound-law engine. Laws are written the way linguists write them:
//   "k > tʃ / _ [V front]"      k becomes ch before a front vowel
//   "[stop vls] > VCD / V _ V"  voiceless stops get voice between vowels
// Right-hand side: a sound, 0 (lost), & (melts into the one before), a+b (splits),
// = (stays), @2 (copy of matched sound 2), or VCD VLS SPIR ASP DEASP LONG SHORT NAS ORAL.
import { PH, VCD, VLS, SPIR, ASP, DEASP, parsePhone } from './phones.js';

let uid = 1;
export const seg = (s, extra = {}) => ({ id: uid++, ...parsePhone(s), from: null, ...extra });
export const word = str => str.trim().split(/\s+/).map(x => seg(x));

const LIQ = { l: 1, r: 1, ɾ: 1, ɹ: 1, ʁ: 1, ɫ: 1 };
// Syllable facts every law can ask about: stress, open or closed, first or last.
export function annotate(w) {
  const nuc = []; w.forEach((s, i) => { if (PH[s.p].V) nuc.push(i); });
  let st = nuc.findIndex(i => w[i].str === 1);
  if (st < 0 && nuc.length) { st = 0; }
  w.forEach((s, i) => { s.x = { gem: !!PH[s.p].C && (w[i + 1]?.p === s.p || w[i - 1]?.p === s.p) }; });
  nuc.forEach((i, k) => {
    const x = w[i].x;
    x.str = k === st; x.uns = k !== st; x.pre = k < st; x.post = k > st;
    x.init = k === 0; x.fin = k === nuc.length - 1; x.pen = k === nuc.length - 2; x.ant = k === nuc.length - 3; x.mono = nuc.length === 1;
    const next = nuc[k + 1] ?? w.length, cons = next - i - 1;
    const c1 = w[i + 1], c2 = w[i + 2];
    let open;
    if (nuc[k + 1] === undefined) open = cons === 0;
    else open = cons <= 1 || (cons === 2 && c1.p !== c2.p && (['stop', 'fric'].includes(PH[c1.p].manner) && LIQ[c2.p] && PH[c1.p].p !== 's' || (PH[c2.p].manner === 'gli' && PH[c1.p].manner !== 'gli')));
    x.open = open; x.closed = !open;
  });
  return w;
}

const FEAT = {
  V: f => f.V, C: f => f.C, stop: f => f.manner === 'stop', aff: f => f.manner === 'aff', fric: f => f.manner === 'fric', nas: f => f.manner === 'nas',
  lat: f => f.manner === 'lat', rho: f => f.manner === 'rho', liq: f => f.manner === 'lat' || f.manner === 'rho', gli: f => f.manner === 'gli',
  obs: f => f.C && ['stop', 'aff', 'fric'].includes(f.manner), son: f => f.V || ['nas', 'lat', 'rho', 'gli'].includes(f.manner), sib: f => f.sib,
  vcd: f => f.vcd, vls: f => !f.vcd, asp: f => f.asp, lab: f => f.place === 'lab' || f.place === 'labd', alv: f => f.place === 'alv' || f.place === 'den', ret: f => f.place === 'ret',
  pal: f => f.place === 'pal' || f.place === 'pav', vel: f => f.place === 'vel', front: f => f.V && f.b < .5 && f.h < 6, back: f => f.V && f.b > 1.5, rnd: f => f.rnd,
  high: f => f.V && f.h <= 1, mid: f => f.V && f.h >= 2 && f.h <= 4, low: f => f.V && f.h >= 5,
};
const POS = new Set(['str', 'uns', 'open', 'closed', 'init', 'fin', 'pen', 'ant', 'pre', 'post', 'mono', 'gem']);

function matcher(tok) {
  if (tok === '≡') return (s, prev) => !!prev && prev.p === s.p;
  if (tok === 'V') return s => !!PH[s.p].V;
  if (tok === 'C') return s => !!PH[s.p].C;
  if (tok[0] === '[') {
    const ts = tokenize(tok.slice(1, -1)).map(t => {
      if (t[0] === '{') return matcher(t);
      const neg = t[0] === '-' || t[0] === '!'; const n = neg ? t.slice(1) : t;
      let f;
      if (FEAT[n]) f = s => !!FEAT[n](PH[s.p]);
      else if (POS.has(n)) f = s => !!s.x[n];
      else if (n === 'long') f = s => !!s.long; else if (n === 'short') f = s => !s.long; else if (n === 'nz') f = s => !!s.nas;
      else { const q = parsePhone(n); f = s => s.p === q.p && s.long === q.long && s.nas === q.nas; }
      return neg ? s => !f(s) : f;
    });
    return s => ts.every(f => f(s));
  }
  if (tok[0] === '{') { const ts = tokenize(tok.slice(1, -1)).map(matcher); return (s, q) => ts.some(f => f(s, q)); }
  const q = parsePhone(tok);
  return s => s.p === q.p && s.long === q.long && s.nas === q.nas;
}
const tokenize = str => str.trim().match(/\([^)]*\)|\[[^\]]*\]|\{[^}]*\}|\S+/g) || [];
const envSide = str => tokenize(str).map(t => {
  if (t === '#') return { edge: 1 };
  if (t === '...') return { any: 1 };
  if (t[0] === '(') return { opt: 1, m: matcher(t.slice(1, -1).trim()) };
  return { m: matcher(t) };
});
// match side starting next to the target, walking outward by dir
function side(items, w, i, dir, k = 0) {
  if (k === items.length) return true;
  const it = items[k];
  if (it.edge) return (i < 0 || i >= w.length) && side(items, w, i, dir, k + 1);
  if (it.any) { for (let j = i; ; j += dir) { if (side(items, w, j, dir, k + 1)) return true; if (j < 0 || j >= w.length) return false; } }
  if (it.opt && side(items, w, i, dir, k + 1)) return true;
  return i >= 0 && i < w.length && it.m(w[i], w[i - 1]) && side(items, w, i + dir, dir, k + 1);
}
function compileOne(src) {
  const [main, ...exc] = src.split(' ! ');
  const [change, env = ''] = main.split(' / ');
  const [lhs, rhs] = change.split(' > ');
  const L = tokenize(lhs), insert = L.length === 1 && L[0] === '0';
  const parseEnv = e => { const [a, b] = e.split('_'); return { l: envSide(a).reverse(), r: envSide(b) }; };
  const envs = env ? env.split(' | ').map(parseEnv) : [{ l: [], r: [] }];
  const excs = exc.map(parseEnv);
  return { insert, L: insert ? [] : L.map(matcher), R: tokenize(rhs), envs, excs, src };
}
const cache = new Map();
export const compile = src => { let r = cache.get(src); if (!r) cache.set(src, (r = compileOne(src))); return r; };

function make(tok, orig, got, w) {
  const from = orig ? [orig.id] : [];
  if (tok === '=') return orig;
  const base = orig || { p: 'ə', long: false, nas: false, str: 0 };
  const mk = o => ({ id: uid++, p: base.p, long: base.long, nas: base.nas, str: PH[o.p ?? base.p].V ? base.str : 0, ...o, from });
  if (tok[0] === '@') { const g = got[+tok[1] - 1]; return mk({ p: g.p, long: g.long, nas: g.nas, str: PH[g.p].V ? g.str : 0 }); }
  const T = { VCD, VLS, SPIR, ASP, DEASP }[tok];
  if (T) return T[base.p] ? mk({ p: T[base.p] }) : orig;
  if (tok === 'LONG') return base.long ? orig : mk({ long: true });
  if (tok === 'SHORT') return base.long ? mk({ long: false }) : orig;
  if (tok === 'NAS') return base.nas ? orig : mk({ nas: true });
  if (tok === 'ORAL') return base.nas ? mk({ nas: false }) : orig;
  const q = parsePhone(tok);
  return mk({ p: q.p, long: q.long, nas: q.nas, ...(q.str ? { str: 1 } : {}) });
}
export function apply(rule, w) {
  annotate(w);
  const r = rule.L ? rule : compile(rule), n = r.L.length, out = []; let hit = false, i = 0;
  const ok = i => r.envs.some(e => side(e.l, w, i - 1, -1) && side(e.r, w, i + n, 1)) && !r.excs.some(e => side(e.l, w, i - 1, -1) && side(e.r, w, i + n, 1));
  if (r.insert) {
    for (i = 0; i <= w.length; i++) { if (ok(i)) { r.R.forEach(t => out.push(make(t, null, [], w))); hit = true; } if (i < w.length) out.push(w[i]); }
    return hit ? out : w;
  }
  while (i < w.length) {
    if (i + n <= w.length && r.L.every((m, k) => m(w[i + k], w[i + k - 1])) && ok(i)) {
      const got = w.slice(i, i + n); let changed = false; const made = [];
      got.forEach((g, k) => {
        const t = r.R[k];
        if (t === '0' || t === undefined) { changed = true; return; }
        if (t === '&') { changed = true; const p = made[made.length - 1]; if (p) made[made.length - 1] = p.id === got[k - 1]?.id || !p.from ? { ...p, id: uid++, from: [p.id, g.id], str: p.str || (PH[p.p].V ? g.str : 0) } : { ...p, from: [...(p.from || []), g.id] }; return; }
        if (t.includes('+')) changed = true;
        t.split('+').forEach(q => { const s = make(q, g, got, w); if (s !== g) changed = true; made.push(s); });
      });
      const strV = got.some(g => g.str === 1);
      if (strV) { const vs = made.filter(s => PH[s.p].V); const has = vs.filter(s => s.str === 1); if (has.length > 1) has.slice(0, -1).forEach(s => (s.str = 0)); if (!has.length && vs.length) vs[0].str = 1; }
      if (changed) hit = true;
      out.push(...made); i += n;
    } else out.push(w[i++]);
  }
  if (!hit) return w;
  // a word never ends up without a stressed vowel
  if (!out.some(s => s.str === 1)) { const vs = out.filter(s => PH[s.p].V); if (vs.length) vs[vs.length - 1].str = 1; }
  return out;
}
// One law, all its parts, remembering which earlier sounds each new sound grew out of.
export function pass(law, w) {
  let cur = w, m = new Map(w.map(s => [s.id, [s.id]]));
  for (const r of law.r) {
    const nw = apply(r, cur); if (nw === cur) continue;
    const n = new Map(); for (const s of nw) n.set(s.id, m.get(s.id) || [...new Set((s.from || []).flatMap(f => m.get(f) || []))]);
    m = n; cur = nw;
  }
  return { after: cur, src: m };
}
// Run a word through dated laws. Returns the starting form and every step that changed it.
export function run(laws, start, { skip, until = Infinity } = {}) {
  let w = start; const steps = [];
  for (const law of laws) {
    if (law.y > until) break;
    if (skip && skip.has(law.id)) continue;
    const { after, src } = pass(law, w);
    if (after !== w && !same(after, w)) steps.push({ y: law.y, law, before: w, after, src });
    else if (after !== w) { w = relink(steps, w, after, src); continue; }
    w = after;
  }
  return { start, steps, end: w };
}
// A law that changed something and changed it back leaves no step, so the step before inherits its links.
function relink(steps, w, after, src) { const l = steps[steps.length - 1]; if (!l) return w; const n = new Map(); for (const s of after) n.set(s.id, [...new Set((src.get(s.id) || []).flatMap(i => l.src.get(i) || []))]); l.src = n; l.after = after; return after; }
const same = (a, b) => a.length === b.length && a.every((s, i) => s.p === b[i].p && s.long === b[i].long && s.nas === b[i].nas);
