// Every sound is a silk ribbon. This file turns a word's history into cloth and draws it.
import { PH, show } from './phones.js';
import { HINT } from './words.js';

// Dyes. Consonants are deep, by where the mouth closes; vowels are the same silk, washed pale.
const DYE = { lab: '#C81D45', labd: '#D93A5C', den: '#EDB200', alv: '#DB9A00', ret: '#A56F00', pav: '#5E9E1E', pal: '#23894A', vel: '#1F55C4', uvu: '#4B3FBF', glo: '#7B2E9E' };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mixc = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const FRONT = hex('#A9DDB0'), MID = hex('#FBE3C2'), BACK = hex('#B4CBF7'), ROUND = hex('#F7B9CC'), WHITE = [255, 255, 255];
const memo = {};
export function colour(p) {
  if (memo[p]) return memo[p]; const f = PH[p]; let c;
  if (f.V) { c = f.b < 1 ? mixc(FRONT, MID, f.b) : mixc(MID, BACK, f.b - 1); if (f.rnd) c = mixc(c, ROUND, f.b > 1 ? .35 : .6); c = mixc(c, WHITE, .12 + .05 * (3 - Math.abs(3 - f.h))); }
  else { c = hex(DYE[f.place]); if (f.manner === 'nas') c = mixc(c, [255, 214, 190], f.place === 'alv' ? .46 : .24); if (f.manner === 'stop' && f.vcd) c = mixc(c, [40, 20, 30], .16); if (f.manner === 'gli') c = mixc(c, WHITE, .4); if (f.manner === 'fric') c = mixc(c, f.place === 'alv' ? [250, 230, 30] : WHITE, f.place === 'alv' ? .75 : .14); if (f.manner === 'lat' || f.manner === 'rho') c = mixc(c, [214, 236, 120], .55); }
  return (memo[p] = `rgb(${c.join()})`);
}
export const inkOn = p => (PH[p].V || ['lat', 'rho', 'gli'].includes(PH[p].manner) || PH[p].place === 'den' || PH[p].place === 'alv' ? '#10302B' : '#fff');
export const swatch = (a, b) => { const f = w => { let x = 0; const n = w.length; return 'linear-gradient(90deg,' + w.map(s => { const c = colour(s.p), o = `${c} ${(x / n * 100).toFixed(1)}% ${((x + 1) / n * 100).toFixed(1)}%`; x++; return o; }).join() + ')'; }; return `${f(b)} bottom/100% 50% no-repeat,${f(a)} top/100% 50% no-repeat`; };

const wid = s => (PH[s.p].V ? 1.06 : 1) * (s.long ? 1.4 : 1) * (s.str === 1 ? 1.06 : 1), GAP = .13;
function lay(w) { let x = 0; const o = w.map(s => { const L = x, R = x + wid(s); x = R + GAP; return { L, R, s }; }); const h = (x - GAP) / 2; o.forEach(q => { q.L -= h; q.R -= h; }); return o; }
const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// pieces of cloth between two shapes of a word
function weave(before, after, src) {
  const B = lay(before), A = lay(after), kids = new Map(B.map(b => [b.s.id, []])), out = [];
  A.forEach(a => { a.par = (src.get(a.s.id) || []).filter(i => kids.has(i)); a.par.forEach(i => kids.get(i).push(a)); });
  B.forEach((b, i) => {
    const k = kids.get(b.s.id); if (!k.length) { // lost: it narrows into the seam beside its neighbour
      let x = null; for (let j = i - 1; j >= 0 && x === null; j--) { const q = kids.get(B[j].s.id); if (q.length) x = q[q.length - 1].R + GAP / 2; } for (let j = i + 1; j < B.length && x === null; j++) { const q = kids.get(B[j].s.id); if (q.length) x = q[0].L - GAP / 2; }
      out.push({ aL: b.L, aR: b.R, bL: x ?? 0, bR: x ?? 0, p0: b.s.p, p1: b.s.p, a: b.s, b: null, ch: 2 }); return; }
    k.forEach((a, n) => { const w0 = (b.R - b.L) / k.length, m = a.par.indexOf(b.s.id), w1 = (a.R - a.L) / a.par.length; out.push({ aL: b.L + w0 * n, aR: b.L + w0 * (n + 1), bL: a.L + w1 * m, bR: a.L + w1 * (m + 1), p0: b.s.p, p1: a.s.p, a: b.s, b: a.s, ch: a.s.p !== b.s.p || k.length > 1 || a.par.length > 1 ? 1 : 0 }); });
  });
  A.forEach((a, i) => { if (!a.par.length) { let x = i ? null : a.R; for (let j = i - 1; j >= 0 && x === null; j--) if (A[j].par.length) { const b = B.find(q => q.s.id === A[j].par[0]); x = b.R + GAP / 2; } out.push({ aL: x ?? 0, aR: x ?? 0, bL: a.L, bR: a.R, p0: a.s.p, p1: a.s.p, a: null, b: a.s, ch: 2 }); } });
  return out;
}

// One shared ruler for every bundle on the wall: years to pixels, leaving room to see each change.
export function ruler(runs, y0, y1, { gap = 92, ppy = .42, lead = 70, tail = 110 } = {}) {
  const ev = runs.flatMap((r, k) => r.steps.map((s, i) => ({ y: Math.max(s.y, y0 + 1), k, i }))).sort((a, b) => a.y - b.y), last = runs.map(() => lead - gap), P = runs.map(r => []); let py = y0, pp = lead; const pts = [[y0, 0]];
  for (const e of ev) { const p = Math.max(pp + (e.y - py) * ppy, last[e.k] + gap); P[e.k][e.i] = p; last[e.k] = p; pp = p; py = e.y; if (pts[pts.length - 1][0] === e.y) pts[pts.length - 1][1] = p; else pts.push([e.y, p]); }
  const end = Math.max(pp + (y1 - py) * ppy, Math.max(...last, 0) + tail); if (pts[pts.length - 1][0] < y1) pts.push([y1, end]);
  const at = (x, a, b) => { let i = 1; while (i < pts.length - 1 && x > pts[i][a]) i++; const q = pts[i - 1], r = pts[i] || q; return q[b] + (r[b] - q[b]) * (r[a] === q[a] ? 0 : (x - q[a]) / (r[a] - q[a])); };
  return { P, end, y0, y1, year: p => at(p, 1, 0), pos: y => at(y, 0, 1) };
}
export class Cloth {
  constructor(run, pos, end, gap = 92) {
    this.run = run; this.end = end; this.rows = []; let p = 0, w = run.start; this.at = pos;
    const hold = (a, b, w) => { if (b > a) this.rows.push({ a, b, w, hold: 1, pc: lay(w).map(q => ({ aL: q.L, aR: q.R, bL: q.L, bR: q.R, p0: q.s.p, p1: q.s.p, a: q.s, b: q.s, ch: 0 })) }); };
    run.steps.forEach((s, i) => { const h = Math.min(30, gap * .34); hold(p, pos[i] - h, w); this.rows.push({ a: pos[i] - h, b: pos[i] + h, w: s.after, step: i, pc: weave(s.before, s.after, s.src) }); p = pos[i] + h; w = s.after; });
    hold(p, end, w); this.max = Math.max(...this.rows.map(r => Math.max(...r.pc.map(q => Math.max(Math.abs(q.bL), Math.abs(q.bR), Math.abs(q.aL), Math.abs(q.aR))))));
  }
  row(p) { return this.rows.find(r => p <= r.b) || this.rows[this.rows.length - 1]; }
  word(p) { let w = this.run.start; for (let i = 0; i < this.at.length; i++) if (p >= this.at[i]) w = this.run.steps[i].after; return w; }
  step(p) { let k = -1; for (let i = 0; i < this.at.length; i++) if (p >= this.at[i]) k = i; return k; }
  // where each present sound sits at p
  slots(p) { const r = this.row(p), t = ease(clamp((p - r.a) / (r.b - r.a), 0, 1)), m = new Map(); for (const q of r.pc) { const s = t < .5 ? q.a : q.b; if (!s) continue; const L = mix(q.aL, q.bL, t), R = mix(q.aR, q.bR, t), o = m.get(s.id); if (o) { o.L = Math.min(o.L, L); o.R = Math.max(o.R, R); } else m.set(s.id, { L, R, s }); } return [...m.values()]; }
  // ctx, unit = px per slot, X(p) = centre line, Y(p) = screen height
  draw(c, { unit, X, Y, from, to, sheen = true, time = 0, dim = 1, tail = 0 }) {
    c.globalAlpha = dim; const U = typeof unit === 'function' ? unit : () => unit;
    for (const r of this.rows) {
      if (r.b < from || r.a > to) continue; const a = Math.max(r.a, from), b = Math.min(r.b, to), n = r.hold ? Math.max(1, Math.ceil((b - a) / 26)) : Math.max(2, Math.ceil((b - a) / 7)), span = r.b - r.a, S = [];
      for (let j = 0; j <= n; j++) { const p = a + (b - a) * j / n; S.push([p, ease((p - r.a) / span), X(p), Y(p), Math.sin(Math.PI * (p - r.a) / span), U(p), .5 + .5 * Math.sin(time * .5 + p * .007)]); }
      const over = b < to ? .8 : 0;
      for (const q of r.pc) {
        const pinch = !r.hold && q.ch === 1 && q.p0 !== q.p1 ? .62 : 0, band = (f0, f1, k0 = 0, k1 = 0) => {
          c.beginPath(); for (let j = 0; j <= n; j++) { const s = S[j]; let L = mix(q.aL, q.bL, s[1]), R = mix(q.aR, q.bR, s[1]); const m = (L + R) / 2, h = (R - L) / 2 * (1 - pinch * s[4]); L = m - h; R = m + h; const x = s[2] + mix(L, R, f0 + k0 * s[6]) * s[5]; j ? c.lineTo(x, s[3] + (j === n ? over : 0)) : c.moveTo(x, s[3]); }
          for (let j = n; j >= 0; j--) { const s = S[j]; let L = mix(q.aL, q.bL, s[1]), R = mix(q.aR, q.bR, s[1]); const m = (L + R) / 2, h = (R - L) / 2 * (1 - pinch * s[4]); L = m - h; R = m + h; c.lineTo(s[2] + mix(L, R, f1 + k1 * s[6]) * s[5], s[3] + (j === n ? over : 0)); } c.closePath(); };
        band(0, 1); const c0 = colour(q.p0), c1 = colour(q.p1);
        if (c0 === c1) c.fillStyle = c0; else { const g = c.createLinearGradient(0, Y(r.a), 0, Y(r.b)); g.addColorStop(.4, c0); g.addColorStop(.6, c1); c.fillStyle = g; }
        c.fill(); const wpx = (q.aR - q.aL + q.bR - q.bL) / 2 * S[0][5];
        if (sheen && wpx > 7) { band(0, .1); c.fillStyle = 'rgba(16,30,40,.13)'; c.fill(); band(.86, 1); c.fillStyle = 'rgba(16,30,40,.17)'; c.fill(); if (wpx < 13) continue; band(.2, .36, .16, .22); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); band(.26, .31, .16, .17); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill(); }
      }
    }
    if (tail) for (const q of this.slots(to)) { const x0 = X(to) + q.L * U(to), x1 = X(to) + q.R * U(to), y = Y(to) - .5, h = tail; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1, y + h); c.lineTo((x0 + x1) / 2, y + h * .45); c.lineTo(x0, y + h); c.closePath(); c.fillStyle = colour(q.s.p); c.fill(); if (sheen && x1 - x0 > 7) { c.fillStyle = 'rgba(16,30,40,.12)'; c.fill(); } }
    c.globalAlpha = 1;
  }
}

// Past today the silk frays: one thread per simulated future.
export class Fray {
  constructor(w, runs, len, years, spread = 2.4) {
    this.len = len; const by = {}; const add = (col, f) => f(by[col] ||= []); const N = runs.length; this.ends = [];
    runs.forEach((r, k) => {
      const u = ((k * .61803398875) % 1) - .5, steps = r.steps.map(s => ({ ...s, p: s.t / years * len })), rows = []; let p = 0, cur = w;
      for (const s of steps) { const h = 16, a = Math.max(p, s.p - h), b = Math.max(a + 6, s.p + h); if (a > p) rows.push([p, a, lay(cur).map(q => [(q.L + q.R) / 2, (q.L + q.R) / 2, q.R - q.L, q.R - q.L, q.s.p])]); rows.push([a, b, weave(s.before, s.after, s.src).filter(q => q.b).map(q => [(q.aL + q.aR) / 2, (q.bL + q.bR) / 2, q.aR - q.aL, q.bR - q.bL, q.b.p]).concat(weave(s.before, s.after, s.src).filter(q => !q.b).map(q => [(q.aL + q.aR) / 2, q.bL, q.aR - q.aL, .02, q.a.p]))]); p = b; cur = s.after; }
      if (p < len) rows.push([p, len, lay(cur).map(q => [(q.L + q.R) / 2, (q.L + q.R) / 2, q.R - q.L, q.R - q.L, q.s.p])]);
      const off = q => { const t = clamp(q / len, 0, 1); return u * (ease(Math.min(1, t * 1.5)) * spread) + Math.sin(k * 2.4 + q * .012) * .12 * t; };
      for (const [a, b, pc] of rows) for (const [x0, x1, w0, w1, ph] of pc) add(colour(ph), l => { const pts = [], n = Math.max(2, Math.ceil((b - a) / 14)); for (let j = 0; j <= n; j++) { const q = a + (b - a) * j / n, t = ease(j / n), tight = 1 - ease(clamp(q / 160, 0, 1)) * .55; pts.push(mix(x0, x1, t) + u * mix(w0, w1, t) * .92 * tight + off(q), q); } l.push(pts); });
      this.ends.push(cur);
    });
    this.by = by; this.paths = null;
  }
  path(unit) { if (this.u === unit && this.paths) return this.paths; this.u = unit; return (this.paths = Object.entries(this.by).map(([c, l]) => { const p = new Path2D(); for (const q of l) for (let i = 0; i < q.length; i += 2) i ? p.lineTo(q[i] * unit, q[i + 1]) : p.moveTo(q[0] * unit, q[1]); return [c, p]; })); }
  // The threads are drawn once into a picture, so pulling them stays smooth on a phone.
  draw(c, { unit, x, y, to, lw = 1.5 }) {
    const d = c.getTransform().a, key = unit + ':' + d; if (this.key !== key) {
      this.key = key; let m = 0; for (const l of Object.values(this.by)) for (const q of l) for (let i = 0; i < q.length; i += 2) m = Math.max(m, Math.abs(q[i])); this.half = Math.ceil(m * unit + 4);
      const b = (this.bmp = document.createElement('canvas')); b.width = Math.ceil(this.half * 2 * d); b.height = Math.ceil((this.len + 2) * d); const g = b.getContext('2d'); g.scale(d, d); g.translate(this.half, 0); g.lineWidth = lw; g.lineJoin = 'round'; g.globalAlpha = .82; for (const [col, p] of this.path(unit)) { g.strokeStyle = col; g.stroke(p); } }
    const h = clamp(to, 0, this.len); if (h > 1) c.drawImage(this.bmp, 0, 0, this.bmp.width, h * d, x - this.half, y, this.half * 2, h);
  }
}

const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)');
// A wall with cloth hanging on it. Pull down and time runs.
export class Wall {
  constructor(canvas, o = {}) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.o = { top: 90, hold: .66, drag: true, label: 'big', notes: false, swing: 1, ...o }; this.b = []; this.p = 0; this.v = 0; this.goal = null; this.sway = 0; this.sv = 0; this.time = 0; this.max = 0; this.busy = 0; this.on = {};
    this.loop = this.loop.bind(this); this.ro = new ResizeObserver(() => this.size()); this.ro.observe(canvas); this.size(); this.last = 0; if (this.o.drag) this.hand(); this.wake();
  }
  size() { const r = this.c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return; this.W = r.width; this.H = r.height; this.c.width = Math.round(r.width * d); this.c.height = Math.round(r.height * d); this.d = d; this.on.size?.(); this.wake(); }
  // bundles: [{ run, lang, name }] ; opt: y0, y1, gap
  hang(bundles, { y0, y1 = 2026, gap = 92, ppy = .42, at = 0, tail = 110, lead = 70 } = {}) {
    this.r = ruler(bundles.map(b => b.run), y0, y1, { gap, ppy, tail, lead }); this.max = this.r.end; this.fray = null; this.gap = gap;
    let split = Infinity; if (bundles.length > 1) { const s0 = bundles[0].run.steps; for (const b of bundles.slice(1)) { let i = 0; while (s0[i] && b.run.steps[i] && s0[i].law === b.run.steps[i].law) i++; split = Math.min(split, i); } const e = Math.min(...bundles.map((_, k) => this.r.P[k][split] ?? this.r.end)); split = e - gap * .5; }
    this.split = split; this.b = bundles.map((b, k) => ({ ...b, cloth: new Cloth(b.run, this.r.P[k], this.r.end, gap), seen: -1, lift: 0 })); this.p = clamp(at, 0, this.max); this.b.forEach(b => (b.seen = b.cloth.step(this.p))); this.v = 0; this.goal = null; this.pick = null; this.wake(); return this;
  }
  future(f, years = 974, len = 900) { const w = this.b[0].cloth.word(this.r.end); this.fray = new Fray(w, f.runs.slice(0, 80), len, years, this.o.spread ?? 2.6); this.fray.f = f; this.fray.years = years; this.max = this.r.end + len; this.wake(); }
  year(p = clamp(this.p, 0, this.max)) { return p <= this.r.end || !this.fray ? this.r.year(p) : this.r.y1 + (p - this.r.end) / this.fray.len * this.fray.years; }
  pos(y) { return y <= this.r.y1 ? this.r.pos(y) : this.r.end + (y - this.r.y1) / this.fray.years * this.fray.len; }
  unit(k = 0) { const n = this.b.length, m = Math.max(...this.b.map(b => b.cloth.max)) + (n === 1 && this.fray ? .9 : .12), room = (this.o.width ? this.o.width(this) : this.W) / n * (n > 1 ? .86 : .9); return Math.min(this.o.unit || (n > 1 ? 34 : 74), room / (2 * m)); }
  // the trunk hangs wide, then narrows as its children part
  uAt(p) { const u = this.unit(); if (this.b.length < 2) return u; const big = Math.min(this.o.trunk || u, (this.o.width ? this.o.width(this) : this.W) * .88 / (2 * this.b[0].cloth.max)); return mix(Math.max(big, u), u, ease(clamp((p - this.split + 120) / 260, 0, 1))); }
  cx(k, p) { const n = this.b.length, mid = this.o.mid ? this.o.mid(this) : this.W / 2; if (n === 1) return mid; const W = this.o.width ? this.o.width(this) : this.W, col = mid - W / 2 + W * (k + .5) / n, t = ease(clamp((p - this.split) / (this.o.fan || 230), 0, 1)); return mix(mid, col, t); }
  get head() { const top = this.o.top, hold = this.fray && this.o.lift ? this.o.hold - this.o.lift * ease(clamp((this.p - this.r.end + 60) / 260, 0, 1)) : this.o.hold, cut = Math.min(top + this.p, top + (this.H - top) * hold); return { top, cut, pTop: this.p - (cut - top) }; }
  wake() { this.busy = 90; if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.loop); } }
  go(p, speed = 0) { this.v = 0; this.goal = clamp(p, 0, this.max); this.speed = speed; this.wake(); }
  hand() {
    const c = this.c; let id = null, y = 0, x = 0, t = 0, mv = 0, axis = 0; c.style.touchAction = this.o.touch || 'none';
    c.addEventListener('pointerdown', e => { if (e.button) return; id = e.pointerId; y = e.clientY; x = e.clientX; t = e.timeStamp; mv = 0; this.goal = null; this.v = 0; this.held = true; c.setPointerCapture(id); this.on.grab?.(); this.wake(); });
    c.addEventListener('pointermove', e => { if (e.pointerId !== id) { if (this.o.hover) { this.hov = [e.offsetX, e.offsetY]; } return; } const dy = e.clientY - y, dx = e.clientX - x, dt = Math.max(1, e.timeStamp - t); mv += Math.abs(dy) + Math.abs(dx); const edge = this.p <= 0 && dy < 0 || this.p >= this.max && dy > 0 ? .25 : 1; this.p += dy * edge; this.v = mix(this.v, dy / dt * 1000, .4); this.sv += dx * 1.1 * this.o.swing; y = e.clientY; x = e.clientX; t = e.timeStamp; this.cross(); this.wake(); });
    const up = e => { if (e.pointerId !== id) return; id = null; this.held = false; if (e.timeStamp - t > 90) this.v = 0; if (mv < 7 && e.type === 'pointerup') { this.v = 0; this.tap(e.offsetX, e.offsetY); } this.on.drop?.(mv); this.wake(); };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); this.goal = null; const d = e.deltaY * (e.deltaMode ? 28 : 1); this.wt = clamp((this.wt ?? this.p) + d, 0, this.max); this.on.grab?.(); this.wake(); }, { passive: false });
  }
  tap(x, y) { const { cut } = this.head; for (let k = 0; k < this.b.length; k++) { const b = this.b[k], pp = this.p - (cut - y), u = this.uAt(clamp(pp, 0, this.p)), cx = this.cx(k, clamp(pp, 0, this.p)); if (this.b.length > 1 && this.p > this.split && Math.abs(x - this.cx(k, this.p)) < this.W / this.b.length / 2 && y > this.H * .3) return this.on.bundle?.(b, k); if (this.b.length === 1 || Math.abs(x - cx) < u * b.cloth.max) { const s = b.cloth.slots(clamp(Math.min(pp, this.p), 0, b.cloth.end)).find(q => x >= cx + q.L * u - 4 && x <= cx + q.R * u + 4); if (s) return this.on.sound?.(s.s, b); } } this.on.empty?.(); }
  cross() { this.b.forEach((b, k) => { const s = b.cloth.step(this.p); if (s !== b.seen) { const dir = s > b.seen ? 1 : -1; b.seen = s; b.hit = 1; this.sv += dir * 10 * this.o.swing * (k % 2 ? 1 : -1); this.on.step?.(b, s, dir, k); } }); this.on.move?.(clamp(this.p, 0, this.max), this.year()); }
  loop(now) {
    this.raf = 0; if (!this.c.isConnected) return; const dt = Math.min(.04, this.last ? (now - this.last) / 1000 : .016); this.last = now; this.time += calm && calm.matches ? 0 : dt; const p0 = this.p;
    if (!this.held) {
      if (this.wt !== undefined) { this.p += (this.wt - this.p) * (1 - Math.exp(-dt * 13)); if (Math.abs(this.wt - this.p) < .4) { this.p = this.wt; this.wt = undefined; } }
      else if (this.goal !== null) { const d = this.goal - this.p; if (this.speed) { const s = Math.min(Math.abs(d), this.speed * dt); this.p += Math.sign(d) * s; } else this.p += d * (1 - Math.exp(-dt * 6)); if (Math.abs(this.goal - this.p) < .5) { this.p = this.goal; this.goal = null; this.on.arrive?.(); } }
      else { if (this.p < 0 || this.p > this.max) { const e = clamp(this.p, 0, this.max); this.v *= Math.exp(-dt * 14); this.p += (e - this.p) * (1 - Math.exp(-dt * 11)); if (Math.abs(e - this.p) < .3) this.p = e; } this.p += this.v * dt; this.v *= Math.exp(-dt * 2.6); if (Math.abs(this.v) < 6) this.v = 0; }
    }
    if (this.p !== p0) { this.cross(); this.busy = 90; }
    this.sv += (-this.sway * 42 - this.sv * 3.4) * dt; this.sway += this.sv * dt; if (Math.abs(this.sway) + Math.abs(this.sv) > .3) this.busy = Math.max(this.busy, 20);
    this.draw(); this.busy--; if (this.busy > 0 || this.held) this.raf = requestAnimationFrame(this.loop); else setTimeout(() => { if (!this.raf && this.c.isConnected && !document.hidden && !(calm && calm.matches)) { this.last = 0; this.busy = 2; this.raf = requestAnimationFrame(this.loop); } }, 45);
  }
  draw() {
    const c = this.x, { W, H, d } = this; if (!W || !this.b.length) return; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); const { cut, pTop, top } = this.head, p = clamp(this.p, 0, this.max), u = this.unit(), n = this.b.length, len = Math.max(60, cut - top), T = this.time;
    const Y = q => cut - (this.p - q), wob = q => Math.sin(q * .0105 + T * .9) * (this.o.wave ?? 2.4) * clamp((Y(q) - top) / 160, 0, 1) + this.sway * (clamp((Y(q) - top) / len, 0, 1.3) ** 2), from = Math.max(0, pTop - top - 4), to = Math.min(p, this.r.end);
    this.on.under?.(c, { Y, u, top, cut, from, p });
    this.b.forEach((b, k) => { const X = q => this.cx(k, q) + wob(q), solo = n > 1 && k > 0; const f = solo ? Math.max(from, Math.min(this.split, to)) : from; b.X = X; const dim = this.pick !== null && this.pick !== undefined && this.pick !== k ? .25 : 1; if (to > f) b.cloth.draw(c, { unit: q => this.uAt(q), X, Y, from: f, to, time: T, dim, sheen: true, tail: this.p <= this.r.end ? Math.min(13, this.uAt(to) * .42) : 0 }); });
    if (this.fray && this.p > this.r.end) { const b = this.b[0]; this.fray.draw(c, { unit: u, x: this.cx(0, this.r.end) + wob(this.r.end), y: Y(this.r.end), to: p - this.r.end, lw: this.o.lw || Math.max(1.1, u / 40) }); }
    if (pTop <= 0) { const w = n === 1 ? this.b[0].cloth.max * u + 18 : Math.max(...this.b.map(b => b.cloth.max)) * this.uAt(0) + 18, x = this.cx(0, 0); c.fillStyle = '#10302B'; c.beginPath(); c.roundRect(x - w, top - 7 - pTop * 0, w * 2, 7, 3.5); c.fill(); }
    this.marks(c, u, Y, to, from); this.on.over?.(c, { Y, u, top, cut, from, p, to });
  }
  marks(c, u, Y, to, from) {
    const lab = this.o.label; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    this.b.forEach((b, k) => { let prev = null; for (const r of b.cloth.rows) { if (!r.hold) continue; if (r.a > to) break; const u = this.uAt(r.a), y = Y(r.a) + 20; if (u > 19 && (!k || r.a >= this.split) && r.b > from && y > 0 && y < this.H) lay(r.w).forEach(q => { if (prev && prev.has(q.s.id)) return; const ww = (q.R - q.L) * u; if (ww < 15 || r.a + 24 > to) return; c.fillStyle = inkOn(q.s.p); c.font = `700 ${Math.min(20, u * .42)}px Gentium`; c.fillText(show(q.s), b.X(r.a) + (q.L + q.R) / 2 * u, y); }); prev = new Set(r.w.map(s => s.id)); } });
    if (lab === 'none' || this.p > this.r.end + 4) return; const y = Y(to); u = this.uAt(to);
    this.b.forEach((b, k) => { const x = b.X(to), sl = b.cloth.slots(to);
      if (this.b.length > 1 && to < this.split + (this.o.fan || 230) * .8 && k) return;
      if (u > 26) { const fs = Math.min(44, u * .72); sl.forEach(q => { const xx = x + (q.L + q.R) / 2 * u; c.fillStyle = '#10302B'; c.font = `700 ${fs}px Gentium`; c.fillText(show(q.s), xx, y + 20 + fs * .85); const h = HINT[q.s.p]; if (h && lab === 'big' && !PH[q.s.p].V && h.length < 9) { c.font = `400 ${Math.max(11, Math.min(13, u * .2))}px Andika`; c.globalAlpha = .72; c.fillText(h, xx, y + 24 + fs * 1.3); c.globalAlpha = 1; } }); }
      else { c.fillStyle = '#10302B'; const s = sl.map(q => show(q.s)).join(''); let fs = Math.min(30, u * 1.5 + 8); c.font = `700 ${fs}px Gentium`; const m = c.measureText(s).width, room = to < this.split + 100 ? this.W - 20 : this.W / this.b.length - 6; if (m > room) c.font = `700 ${fs * room / m}px Gentium`; c.fillText(s, x, y + 16 + fs * .8); } });
  }
}
