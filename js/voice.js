// A mouth made of maths. A buzzing source (or hiss) is pushed through resonances that sit where
// a tongue, lips and nose would put them. No recordings anywhere.
import { PH } from './phones.js';
const VW = { i: [280, 2250, 3000], ɪ: [390, 1980, 2580], e: [450, 2020, 2650], ɛ: [560, 1880, 2580], æ: [700, 1680, 2450], a: [760, 1380, 2520], ɐ: [640, 1350, 2480], ɑ: [720, 1090, 2500], ɒ: [620, 920, 2450], ɔ: [590, 900, 2500], o: [480, 860, 2450], ʊ: [430, 1020, 2300], u: [300, 760, 2250], y: [280, 1850, 2150], ʏ: [380, 1700, 2200], ø: [400, 1600, 2200], œ: [540, 1480, 2280], ə: [500, 1450, 2450], ɜ: [530, 1380, 2350], ʌ: [620, 1200, 2520], ɨ: [320, 1650, 2400], ʉ: [310, 1450, 2200], ɤ: [450, 1150, 2400], ɯ: [320, 1300, 2300], ɚ: [480, 1300, 1680], ɝ: [500, 1300, 1680] };
const LOC = { lab: [300, 880, 2250], labd: [320, 1100, 2300], den: [320, 1400, 2550], alv: [320, 1750, 2650], pav: [300, 1950, 2550], ret: [340, 1650, 1950], pal: [280, 2250, 3000], vel: [300, 1700, 2300], uvu: [420, 1100, 2400], glo: null };
// hiss: [frequency, width, level] pairs
const HISS = { f: [[1800, 2500, .07], [7500, 4000, .13]], θ: [[2000, 2500, .06], [7000, 4500, .2]], s: [[5200, 900, .55], [7600, 1600, .6]], ʃ: [[2700, 500, .5], [4600, 1500, .4]], ʂ: [[2200, 450, .5], [3900, 1300, .35]], ç: [[3100, 500, .4], [4800, 1500, .25]], x: [[1500, 350, .42], [3300, 1300, .12]], ɸ: [[1200, 2000, .12], [6000, 4500, .12]], h: [[900, 900, .1], [2000, 1500, .1]] };
const HK = { f: 'f', v: 'f', θ: 'θ', ð: 'θ', s: 's', z: 's', ts: 's', dz: 's', ʃ: 'ʃ', ʒ: 'ʃ', tʃ: 'ʃ', dʒ: 'ʃ', tʃʰ: 'ʃ', dʒʱ: 'ʃ', ʂ: 'ʂ', ç: 'ç', ʝ: 'ç', x: 'x', ɣ: 'x', ɸ: 'ɸ', β: 'ɸ', h: 'h', ɦ: 'h' };
const BURST = { lab: [[600, 500, .5], [1300, 1500, .1]], alv: [[4000, 900, .7], [6200, 2500, .4]], den: [[3800, 1500, .4], [6000, 2500, .3]], ret: [[2400, 600, .5], [3800, 1500, .2]], pal: [[2900, 600, .5], [4200, 1500, .2]], vel: [[1700, 300, 1.1], [3400, 1500, .16]], glo: [[600, 900, .02], [1500, 900, .02]] };
const SR = 22050, FR = 110; // 5 ms frames

function plan(w, rate) {
  const out = []; const put = (ms, o) => out.push({ n: Math.max(1, Math.round(ms * rate / 5)), av: 0, ah: 0, af: 0, hiss: null, nas: 0, buzz: 0, ...o });
  const near = i => { for (let d = 1; d < 4; d++) for (const j of [i + d, i - d]) if (w[j] && PH[w[j].p].V) return VW[w[j].p]; return VW.ə; };
  w.forEach((s, i) => {
    const f = PH[s.p], q = w[i + 1], p = w[i - 1], last = i === w.length - 1;
    if (f.V) {
      let ms = s.str ? 150 : 88; if (s.long) ms *= 1.55; if (last) ms *= 1.3; if (q && PH[q.p].C && !PH[q.p].vcd) ms *= .88;
      put(ms, { F: VW[s.p], av: (s.str ? 1 : .78) * (1 + (6 - f.h) * .09), nas: s.nas ? .9 : q && PH[q.p].manner === 'nas' ? .25 : 0, V: 1 }); return;
    }
    const v = near(i); let L = LOC[f.place] || v; if (f.place === 'vel') L = [300, Math.min(2300, Math.max(900, v[1] * 1.08)), Math.max(2000, Math.min(2500, v[1] * 1.15 + 100))];
    if (f.rnd) L = [300, 720, 2200]; const mix = f.place === 'glo' ? 1 : .35, F = L.map((x, k) => x * (1 - mix) + v[k] * mix);
    const gemNext = q && q.p === s.p, gemPrev = p && p.p === s.p, vb = f.vcd ? .3 : 0;
    if (f.manner === 'stop' || f.manner === 'aff') {
      put(gemPrev ? 80 : i === 0 ? 40 : 62, { F, av: 0, buzz: f.vcd ? .38 : 0 }); if (gemNext) return;
      if (f.manner === 'aff') { put(f.vcd ? 60 : 85, { F, af: .9, hiss: HISS[HK[s.p]], av: vb * .8 }); if (f.asp) put(45, { F: v, ah: .5, av: f.vcd ? .4 : 0 }); }
      else { put(f.place === 'vel' ? 20 : 9, { F, af: f.vcd ? .8 : 1, hiss: BURST[f.place] || BURST.alv, av: 0 }); if (f.asp) put(60, { F: v, ah: .6, av: f.vcd ? .5 : 0 }); else if (!f.vcd) put(f.place === 'vel' ? 26 : 14, { F: v.map((x, k) => (x + F[k]) / 2), ah: .3 }); }
      return;
    }
    if (f.manner === 'fric') { const h = HK[s.p]; if (h === 'h') return put(65, { F: v, ah: .55, av: f.vcd ? .45 : 0 }); return put((f.vcd ? 72 : 105) * (last ? 1.2 : 1) * (gemPrev ? .8 : 1), { F, af: f.vcd ? .45 : .85, hiss: HISS[h], av: f.vcd ? .42 : 0 }); }
    if (f.manner === 'nas') return put(gemPrev ? 60 : last ? 100 : 72, { F: [270, F[1], F[2]], av: .8, nas: 1 });
    if (f.manner === 'lat') return put(gemPrev ? 55 : 68, { F: [350, f.place === 'pal' ? 2100 : f.place === 'ret' ? 1350 : s.p === 'ɫ' ? 850 : 1250 * .7 + v[1] * .3, f.place === 'ret' ? 2100 : 2750], av: .66 });
    if (s.p === 'ɹ' || s.p === 'ɻ') return put(70, { F: [370, 1200, 1620], av: .7 });
    if (s.p === 'ʁ') return put(75, { F: [470, 1080, 2350], av: .5, af: .35, hiss: [[1200, 400, .3], [2600, 1200, .08]] });
    if (f.manner === 'rho') { const T = f.place === 'ret' ? [420, 1500, 2000] : [440, 1450, 2350]; const taps = s.p === 'r' ? 2 : 1; for (let k = 0; k < taps; k++) { put(14, { F: T, av: .75 }); put(18, { F: T, av: .16 }); } return put(12, { F: T, av: .75, ah: f.asp ? .4 : 0 }); }
    put(last ? 90 : 62, { F: s.p === 'w' ? [310, 720, 2250] : s.p === 'ʋ' ? [340, 1150, 2250] : s.p === 'ɥ' ? [290, 1800, 2150] : [285, 2200, 2950], av: .75 });
  });
  return out;
}
const reson = (f, b) => { const c = -Math.exp(-2 * Math.PI * b / SR), e = 2 * Math.exp(-Math.PI * b / SR) * Math.cos(2 * Math.PI * f / SR); return [1 - e - c, e, c]; };
export function synth(w, { pitch = 122, rate = 1 } = {}) {
  const ev = plan(w, rate); let N = 0; ev.forEach(e => (N += e.n)); const lead = 6, tail = 16, T = N + lead + tail;
  const tr = k => new Float32Array(T).fill(k), F = [tr(500), tr(1500), tr(2500)], av = tr(0), ah = tr(0), af = tr(0), nas = tr(0), buzz = tr(0), hs = new Array(T).fill(null);
  let t = lead; const st = w.findIndex(s => s.str === 1); let stT = lead, seen = -1, vi = w.map((s, i) => (PH[s.p].V ? i : -1)).filter(i => i >= 0);
  for (const e of ev) { if (e.V) { seen++; if (vi[seen] === st) stT = t + e.n / 2; } for (let k = 0; k < e.n; k++, t++) { for (let j = 0; j < 3; j++) F[j][t] = e.F[j]; av[t] = e.av; ah[t] = e.ah; af[t] = e.af; nas[t] = e.nas; buzz[t] = e.buzz; hs[t] = e.hiss; } }
  for (let j = 0; j < 3; j++) { for (let k = 0; k < lead; k++) F[j][k] = F[j][lead]; for (let k = t; k < T; k++) F[j][k] = F[j][t - 1]; }
  const smooth = (a, r) => { for (let pass = 0; pass < 2; pass++) { const b = a.slice(); for (let i = 0; i < T; i++) { let s = 0, c = 0; for (let k = -r; k <= r; k++) if (b[i + k] !== undefined) { s += b[i + k]; c++; } a[i] = s / c; } } };
  F.forEach(a => smooth(a, 4)); smooth(av, 1); smooth(ah, 1); smooth(nas, 3); smooth(buzz, 1);
  const out = new Float32Array(T * FR); const y = new Float64Array(24); let ph = 0, gl = 0, seed = 7, n1 = 0, tilt = 0, dc = 0, dcx = 0, hp = 0;
  const noise = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x40000000 - 1; };
  const NV = new Float32Array(T); { let q = lead; for (const e of ev) for (let k = 0; k < e.n; k++) NV[q++] = e.V ? .4 : 1; } let cur = null; const fz = [0, 0];
  for (let k = 0; k < T; k++) {
    const u = Math.min(k + 1, T - 1), x = (k - lead) / Math.max(1, N), bump = Math.exp(-(((k - stT) / 22) ** 2)), f0 = pitch * (1.08 - .22 * x + .2 * bump) * (1 + .008 * Math.sin(k * .17));
    if (hs[k]) cur = hs[k];
    const R1 = reson(F[0][k] * (1 + nas[k] * .08), 65 + nas[k] * 90), R2 = reson(F[1][k], 85 + nas[k] * 60), R3 = reson(F[2][k], 130 + nas[k] * 40), R4 = reson(3450, 250), R5 = reson(4400, 350), RN = reson(260, 90);
    const H1 = cur && reson(cur[0][0], cur[0][1]), H2 = cur && reson(cur[1][0], cur[1][1]);
    for (let i = 0; i < FR; i++) {
      const m = i / FR, A = av[k] + (av[u] - av[k]) * m, H = ah[k] + (ah[u] - ah[k]) * m, Z = af[k] + (af[u] - af[k]) * m, B = buzz[k], NZ = nas[k];
      ph += f0 / SR; if (ph >= 1) ph -= 1; const op = .6, g = ph < op ? (ph / op) ** 2 * (1 - ph / op) * 6.75 : 0; const dg = g - gl; gl = g; tilt += (dg - tilt) * .55;
      const nz = noise(); const asp = nz * (ph < op ? 1 : .45) * .05;
      let s = tilt * 9 * A + asp * (H * 3.2 + A * .12), v;
      const rz = (R, q, inp) => { const o = R[0] * inp + R[1] * y[q] + R[2] * y[q + 1]; y[q + 1] = y[q]; y[q] = o; return o; };
      v = rz(R1, 0, s); v = rz(R2, 2, v); v = rz(R3, 4, v); v = rz(R4, 6, v); v = rz(R5, 8, v);
      const nn = rz(RN, 10, s); v = v * (1 - NZ * NV[k] * .8) + nn * NZ * (.3 + NV[k] * .5);
      v += tilt * B * 1.1 * .5;
      if (cur) { const d = nz - n1; v += (rz(H1, 12, d) * cur[0][2] * 2.2 + rz(H2, 14, d) * cur[1][2] * 2.2) * Z; } n1 = nz;
      dc = v - dcx + .985 * dc; dcx = v; out[k * FR + i] = dc;
    }
  }
  let pk = 0; for (const x of out) pk = Math.max(pk, Math.abs(x)); const g = .82 / (pk || 1); for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * g * 1.25) * .8;
  return { pcm: out, sr: SR };
}

let ctx, bus, on = true, live = [];
export const sound = v => { if (v !== undefined) { on = v; if (!v) stop(); } return on; };
export function wake() {
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); bus = ctx.createGain(); bus.gain.value = .9; bus.connect(ctx.destination);
    const n = Math.floor(ctx.sampleRate * .5), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { l += ((Math.random() * 2 - 1) - l) * .35; d[i] = l * Math.exp(-i / ctx.sampleRate * 11); } }
    const cv = ctx.createConvolver(), wet = ctx.createGain(); cv.buffer = ir; wet.gain.value = .22; bus.connect(cv); cv.connect(wet); wet.connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume(); return ctx;
}
export function stop() { live.forEach(s => { try { s.g.gain.setTargetAtTime(0, ctx.currentTime, .02); s.stop(ctx.currentTime + .12); } catch {} }); live = []; }
const memo = new Map();
export function say(w, { pitch, rate, keep, gain = 1 } = {}) {
  if (!on || !w.length || !wake()) return 0; if (!keep) stop();
  const key = w.map(s => s.p + (s.long ? ':' : '') + (s.nas ? '~' : '') + s.str).join(' ') + pitch + rate; let b = memo.get(key);
  if (!b) { const r = synth(w, { pitch, rate }); b = ctx.createBuffer(1, r.pcm.length, r.sr); b.copyToChannel(r.pcm, 0); memo.set(key, b); if (memo.size > 90) memo.delete(memo.keys().next().value); }
  const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = gain; s.buffer = b; s.g = g; s.connect(g); g.connect(bus); s.start(); live.push(s); if (live.length > 6) live.shift(); return b.duration;
}
// a soft thread-pluck for touches, pitched by place in the mouth
export function pluck(hz = 420, v = .12) { if (!on || !wake()) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime; o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + .32); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .35); }
