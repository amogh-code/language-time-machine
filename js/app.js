import { Wall, colour, inkOn, swatch, clamp } from './ribbon.js';
import { run, word, annotate } from './engine.js';
import { byId, LANGS, judge, text } from './langs.js';
import { PH, show } from './phones.js';
import { BOOK, TREES, START, era, yr, plain, spell, readName, HINT } from './words.js';
import { sanskrit, kannada } from './input.js';
import { forecast, pool } from './future.js';
import * as voice from './voice.js';
import { openLevel, CARDS, drawCards } from './levels.js';

const $ = s => document.querySelector(s), phone = () => innerWidth <= 820, LS = { get: k => { try { return JSON.parse(localStorage['ltm.' + k]); } catch { return null; } }, set: (k, v) => { try { localStorage['ltm.' + k] = JSON.stringify(v); } catch {} } };
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const buzz = n => { try { navigator.vibrate?.(n); } catch {} };
let tree = null, lang = null, mode = 'fan', dict = null, playing = false, P = null, extra = null, touched = false, sayT = 0;

const wall = new Wall($('#wall'), {
  top: phone() ? 204 : 96, hold: phone() ? .56 : .64, fan: 240, hover: 1,
  width: w => (phone() ? w.W : w.W - 122 - 300 - (mode === 'fan' ? 20 : 250)), mid: w => (phone() ? w.W / 2 : mode === 'fan' ? 300 + (w.W - 122 - 300) / 2 : 330 + (w.W - 122 - 330 - 240) / 2 + 10),
});
wall.on.size = () => { wall.o.top = phone() ? 204 : 96; wall.o.hold = phone() ? .56 : .64; wall.o.lift = phone() ? .17 : 0; }; wall.on.size();
window.ltm = { wall, voice };

function law(step, b, name) {
  const { before, after, src } = step, ch = []; const kept = new Set();
  for (const s of after) for (const i of src.get(s.id) || []) { kept.add(i); const o = before.find(x => x.id === i); if (o && o.p !== s.p) ch.push([o, s]); }
  before.forEach(o => { if (!kept.has(o.id)) ch.push([o, null]); }); const [o, s] = ch[0] || [];
  const tag = x => (x ? `<b style="background:${colour(x.p)};color:${inkOn(x.p)}">${show(x)}</b>` : '<b style="border:2px dashed;opacity:.55">&nbsp;</b>');
  return `${name ? `<strong>${name}</strong><br>` : ''}${step.law.name}${o ? `<br><i>${tag(o)} ${tag(s)}</i>` : ''}`;
}
const setLaw = h => { const e = $('#law'); if (e._h !== h) { e._h = h; e.innerHTML = h; } };
const speak = (w, d = 60, o) => { clearTimeout(sayT); sayT = setTimeout(() => voice.say(w, o), d); };

wall.on.grab = () => { voice.wake(); stopRun(); start(); };
wall.on.move = (p, y) => {
  if (mode === 'name') y = Math.max(y, 2026);
  $('#year').textContent = yr(y); $('#era').textContent = mode === 'name' ? (y > 2030 ? 'One of many futures' : 'Today') : mode === 'fan' ? (p < wall.split ? tree.from : y > 2020 ? 'Today' : 'Latin’s children') : era(lang, y);
  if ((p < 20 || y > 2060) && mode !== 'name') setLaw(''); $('.futures')?.classList.toggle('gone', p < wall.max - 60);
};
wall.on.step = (b, s, dir, k) => {
  const st = b.run.steps[s]; if (!st) { if (mode !== 'fan') speak(b.run.start, 160); return; }
  setLaw(law(st, b, mode === 'fan' && k !== undefined && wall.p > wall.split ? b.name : '')); if (dir > 0) buzz(6);
  const w = b.cloth.word(wall.p); if (mode === 'fan') { if (wall.p < wall.split && k === 0) speak(w, 90); else voice.pluck(260 + 70 * k, .035); } else { voice.pluck(330 - 6 * s, .04); speak(w, playing ? 40 : 130); }
};
wall.on.arrive = () => { if (playing) { stopRun(); if (mode === 'fan') chorus(); else if (wall.p > wall.r.end + 10) speakTop(); } };
wall.on.sound = s => { start(); voice.wake(); voice.say(s.p === '' ? [] : PH[s.p].V ? [{ ...s, str: 1, long: true }] : ['stop', 'aff'].includes(PH[s.p].manner) ? word(`${s.p} ˈə`) : word(`ˈa ${s.p} a`)); setLaw(`<i><b style="background:${colour(s.p)};color:${inkOn(s.p)}">${show(s)}</b></i>${HINT[s.p] ? ' like ' + HINT[s.p] : ''}`); };
wall.on.bundle = b => { voice.wake(); location.hash = `/w/${encodeURIComponent(tree.src)}/${b.lang}`; };
wall.on.over = (c, { cut, p, u }) => {
const h0 = phone() ? 172 : 78, h1 = phone() ? 204 : 112, ha = clamp(wall.head.pTop / 40, 0, 1); if (ha) { const g = c.createLinearGradient(0, h0, 0, h1); g.addColorStop(0, '#CFE0D8'); g.addColorStop(1, 'rgba(207,224,216,0)'); c.globalAlpha = ha; c.fillStyle = '#CFE0D8'; c.fillRect(0, 0, wall.W, h0 + .5); c.fillStyle = g; c.fillRect(0, h0, wall.W, h1 - h0); c.globalAlpha = 1; }
  c.textAlign = 'center'; const nearEnd = clamp((p - wall.r.end + 70) / 60, 0, 1);
  if (mode === 'fan' && nearEnd > 0) wall.b.forEach((b, k) => { const x = b.X(p), y = cut + (phone() ? 62 : 86); c.globalAlpha = nearEnd * (wall.pick != null && wall.pick !== k ? .3 : 1); c.fillStyle = '#10302B'; c.font = `700 ${phone() ? 17 : 27}px Gentium, Tiro`; c.fillText(b.w, x, y); c.font = `400 ${phone() ? 12.5 : 16}px Andika`; c.fillText(b.name, x, y + (phone() ? 17 : 22)); c.globalAlpha = 1; });
  if (mode === 'one' && wall.b[0].w && nearEnd > 0 && p <= wall.r.end + 90) { const y = cut + (p > wall.r.end ? wall.r.end - p : 0) + Math.min(44, u * .72) + 74; c.globalAlpha = nearEnd * clamp(1 - (p - wall.r.end) / 80, 0, 1); c.fillStyle = '#10302B'; c.font = `700 ${phone() ? 30 : 40}px Gentium, Tiro`; c.fillText(wall.b[0].w, wall.b[0].X(p), y + 8); if (wall.b[0].note) { c.font = '400 15px Andika'; c.fillText(wall.b[0].note, wall.b[0].X(p), y + 32); } c.globalAlpha = 1; }
  if (mode !== 'fan' && !phone()) { const b = wall.b[0], x = wall.cx(0, 0) + b.cloth.max * u + 34; c.textAlign = 'left'; b.cloth.at.forEach((q, i) => { if (q > p) return; const y = cut - (p - q); if (y < 118) return; const st = b.run.steps[i], a = clamp((y - 118) / 50, 0, 1); c.globalAlpha = a * (i === b.seen ? 1 : .62); c.fillStyle = '#10302B'; c.fillRect(x - 22, y - 1, 14, 2); c.font = '700 17px Gentium'; c.fillText(yr(st.law.y), x, y - 3); c.font = '400 15px Andika'; let t = st.law.name; const room = wall.W - 134 - x; if (c.measureText(t).width > room) { const ws = t.split(' '); let l = ''; let yy = y + 15; for (const w of ws) { if (c.measureText(l + w).width > room && l) { c.fillText(l, x, yy); l = ''; yy += 18; } l += w + ' '; } c.fillText(l, x, yy); } else c.fillText(t, x, y + 15); }); c.globalAlpha = 1; }
};
function start() { if (touched) return; touched = true; $('#opening').classList.add('gone'); }
function chorus(i = 0) { if (mode !== 'fan' || wall.p < wall.max - 80) { wall.pick = null; return; } if (i >= wall.b.length) { wall.pick = null; wall.wake(); if (!LS.get('tapped')) setLaw('Tap one to look closer.'); return; } wall.pick = i; wall.wake(); const d = voice.say(wall.b[i].run.end); clearTimeout(chorus.t); chorus.t = setTimeout(() => chorus(i + 1), Math.max(650, d * 1000 + 260)); }
function stopRun() { playing = false; $('#run').classList.remove('on'); $('#run').setAttribute('aria-label', 'Play'); wall.goal = null; clearTimeout(chorus.t); wall.pick = null; }
export function go() { voice.wake(); start(); if (wall.p > wall.max - 20) { wall.p = 0; wall.b.forEach(b => (b.seen = -1)); } playing = true; $('#run').classList.add('on'); $('#run').setAttribute('aria-label', 'Pause'); if (wall.p < 5) voice.say(wall.b[0].run.start); wall.go(wall.max, mode === 'fan' ? 210 : 150); }
$('#run').onclick = () => (playing ? stopRun() : go());
$('#snd').onclick = e => { const on = !voice.sound(); voice.sound(on); $('#snd').setAttribute('aria-pressed', on); };
$('#fan').onclick = () => (location.hash = `/w/${encodeURIComponent(tree.src)}`);

const runs = (t, l) => run(byId[l].laws, byId[l].read(t.src));
function clearFuture() { $('.futures')?.remove(); }
function addFuture(b, from) {
  P ||= pool(); const w = from || b.run.end, f = forecast(w, { n: 100, years: 974, seed: 7 + w.length * 31 + text(w).charCodeAt(0), P }); wall.future(f, 974, phone() ? 620 : 760);
  const box = el('div', 'futures gone'); box.append(el('p', '', '100 futures. The most common endings:')); const by = new Map(); f.top.forEach(t => { const k = spell(t.end), o = by.get(k); o ? (o.n += t.n) : by.set(k, { k, n: t.n, end: t.end }); }); const top = [...by.values()].sort((a, b) => b.n - a.n).slice(0, 3); top.forEach(t => { const x = el('button', '', `${t.k}<small>${t.n} in 100${t.k === spell(w) ? ', unchanged' : ''}</small>`); x.onclick = () => { voice.wake(); voice.say(t.end); }; box.append(x); }); const s = el('button', 'save', 'Save as a picture'); s.onclick = picture; box.append(s); $('#machine').append(box); wall.top3 = top;
}
const speakTop = () => voice.say(wall.top3[0].end);
function showFan(t) { mode = 'fan'; tree = t; lang = null; extra = null; clearFuture(); setLaw(''); const bs = t.kids.map(k => ({ run: runs(t, k.lang), lang: k.lang, name: k.lang, w: k.w })); wall.o.unit = phone() ? 44 : 46; wall.o.trunk = phone() ? 62 : 92; wall.fray = null; wall.hang(bs, { y0: START[t.from], gap: phone() ? 74 : 88, ppy: .36, at: touched ? 26 : phone() ? 70 : 84, tail: 90 }); $('#fan').hidden = true; ready(t.src); }
function showOne(t, l, k) { mode = 'one'; tree = t; lang = l; clearFuture(); setLaw(''); wall.o.unit = phone() ? 66 : 84; const r = runs(t, l); wall.hang([{ run: r, lang: l, name: l, w: k.w, note: k.note }], { y0: START[t.from], gap: phone() ? 104 : 108, ppy: .4, at: 30, tail: 130 }); addFuture(wall.b[0]); $('#fan').hidden = t.kids.length < 2; $('#fan').textContent = t.kids.length === 5 ? 'All five' : 'All four'; ready(t.src); }
function ready(src) { wall.on.move(wall.p, wall.year()); document.querySelectorAll('.sw').forEach(x => x.classList.toggle('on', x.dataset.src === src)); $('#name').hidden = true; $('#book').hidden = false; $('#run').hidden = false; }
function showName(n) {
  const same = mode === 'name'; mode = 'name'; tree = null; lang = null; clearFuture(); setLaw(''); start(); $('#name').hidden = false; $('#book').hidden = true; $('#fan').hidden = true; wall.o.unit = phone() ? 60 : 80; const w = readName(n || 'Maya', { sanskrit, kannada }, word, annotate, PH); if (!w.length) return;
  wall.hang([{ run: { start: w, steps: [], end: w }, lang: '', name: n }], { y0: 2016, at: same ? 60 : 56, gap: 60, tail: 60 }); wall.r.end; addFuture(wall.b[0], w); $('.futures').classList.add('gone'); wall.on.move(wall.p, wall.year());
}
let nt = 0; $('#who').oninput = () => { clearTimeout(nt); nt = setTimeout(() => { LS.set('name', $('#who').value); showName($('#who').value); speak(wall.b[0].run.start, 250); }, 120); };
$('#name').onsubmit = e => { e.preventDefault(); $('#who').blur(); showName($('#who').value); wall.p = 40; go(); };
async function picture() {
  const c = document.createElement('canvas'), W = 1080, H = 1350; c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#CFE0D8'; x.fillRect(0, 0, W, H); const b = wall.b[0], f = wall.fray, u = Math.min(150, 860 / (2 * b.cloth.max + 1.2)), w0 = b.run.end; x.fillStyle = '#10302B'; x.fillRect(W / 2 - b.cloth.max * u - 20, 150, b.cloth.max * u * 2 + 40, 9);
  const E = wall.r.end, h0 = Math.min(190, E); b.cloth.draw(x, { unit: u, X: () => W / 2, Y: q => 159 + (q - (E - h0)), from: Math.max(0, E - h0), to: E }); x.save(); x.translate(W / 2, 159 + h0); const k = (960 - h0) / f.len; x.lineWidth = 2.4; x.lineJoin = 'round'; for (const [col, l] of Object.entries(f.by)) { x.strokeStyle = col; x.beginPath(); for (const q of l) for (let i = 0; i < q.length; i += 2) i ? x.lineTo(q[i] * u, q[i + 1] * k) : x.moveTo(q[0] * u, q[1] * k); x.stroke(); } x.restore();
  x.textAlign = 'center'; x.fillStyle = '#10302B'; x.font = '700 84px Gentium, Tiro'; const nm = mode === 'name' ? $('#who').value || 'Maya' : b.w || text(w0); x.fillText(nm, W / 2, 110); x.font = '700 68px Gentium'; x.fillText(wall.top3.slice(0, 3).map(t => t.k).join('   '), W / 2, 1215, 1000); x.font = '400 27px Andika'; x.fillText('in the year 3000, perhaps', W / 2, 1262); x.fillText('Built by Amogh Sai Krishnan', W / 2, 1318);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], `${nm}-3000.png`, { type: 'image/png' }); if (phone() && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch {} } const a = el('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

// swatch book
const sw = $('#sw'); let group = '';
const addSw = (t, i) => { const a = byId[t.kids[0].lang], w = a.read(t.src), e = run(a.laws, w).end; const b = el('button', 'sw', `<i style="background:${swatch(w, e)}"></i>${t.mean}`); b.dataset.src = t.src; b.dataset.touch = ''; b.onclick = () => { voice.wake(); start(); location.hash = `/w/${encodeURIComponent(t.src)}`; if (!phone()) return; b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }; return b; };
function fillBook() { $('#book').classList.remove('find'); sw.replaceChildren(); group = ''; for (const t of BOOK) { if (t.from !== group) { group = t.from; sw.append(el('h2', '', t.from)); } sw.append(addSw(t)); } if (tree) ready(tree.src); }
const strip = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
$('#q').onfocus = async () => { dict ||= await fetch('data/dict.json').then(r => r.json()).then(d => d.map(x => [...x, strip(x[2])])).catch(() => null); };
$('#q').oninput = async () => {
  const q = strip($('#q').value.trim()); if (!q) return fillBook(); await $('#q').onfocus(); if (!dict) { sw.replaceChildren(el('p', '', 'The word list didn’t load. Check your connection and type again.')); return; }
  $('#book').classList.add('find'); const hits = dict.filter(x => x[5].startsWith(q)).sort((a, b) => a[5].length - b[5].length).slice(0, 24); const more = BOOK.filter(t => t.mean.startsWith(q)); sw.replaceChildren(...more.map(addSw)); hits.forEach(h => { const l = LANGS[h[0]], b = el('button', 'hit', `${h[2]}<small>${l.name}, from ${h[1]}</small>`); b.onclick = () => { voice.wake(); start(); extra = h; location.hash = `/d/${l.id}/${encodeURIComponent(h[1])}/${encodeURIComponent(h[2])}`; }; sw.append(b); });
  if (!hits.length && !more.length) sw.append(el('p', '', 'Not in the list. Try night, leche, हाथ or chien.'));
};
async function showDict(l, src, w) { await $('#q').onfocus(); const L = byId[l], row = dict?.find(x => LANGS[x[0]].id === l && x[1] === src && x[2] === w); const t = { mean: w, src, from: L.from, kids: [{ lang: l, w }] }; let note = ''; if (row) { const j = judge(L, run(L.laws, L.read(src)).end, [row[3]]); note = row[4] ? 'A borrowed word, so the laws don’t fit' : j.exact ? 'The laws got it right' : `Really said ${row[3].replace(/ /g, '')}`; } showOne(t, l, { w, note }); }

// proof
let proofOn = false;
async function proof() {
  if (proofOn) return; proofOn = true; const s = $('#proof'), [sc, bt] = await Promise.all(['scores', 'backtest'].map(f => fetch(`data/${f}.json`).then(r => r.json()))), n = sc.reduce((a, x) => a + x.laws.n, 0), pc = x => Math.round(x * 100), hue = { French: '#C81D45', Spanish: '#1F55C4', Italian: '#23894A', Portuguese: '#7B2E9E', Romanian: '#4B3FBF', English: '#D93A5C', Hindi: '#5E9E1E', Greek: '#1F55C4', Kannada: '#C81D45' };
  s.innerHTML = `<h1>${n.toLocaleString('en')} words it had never seen.</h1>` + sc.map(x => `<div class="bar"><span>${x.id}</span><div><i style="width:${pc(x.laws.sounds)}%;background:${hue[x.id]}">${pc(x.laws.sounds)}%</i><u style="left:${pc(x.none.sounds)}%"></u></div></div>`).join('') + `<p class="key"><span><b style="width:26px;height:16px;background:var(--red)"></b>Sounds it got right</span><span><b style="width:4px;height:20px;background:var(--ink)"></b>If words never changed</span></p>`;
  const lat = bt.filter(x => byId[x.id].from === 'Latin'), a = lat.reduce((q, x) => q + x.auc, 0) / lat.length, k = Math.round(a * 40); s.insertAdjacentHTML('beforeend', `<h2>The past follows laws. The future is close to a coin toss.</h2><p style="max-width:640px;margin-bottom:14px">We stood in ancient Rome and showed the machine two sounds: one that lasts, one that doesn’t. It picked the survivor ${pc(a)} times in 100. A coin gets 50.</p><div class="coins">${Array.from({ length: 40 }, (_, i) => `<i style="background:${i < k ? 'var(--ink)' : 'var(--soft)'}"></i>`).join('')}</div>`);
  s.insertAdjacentHTML('beforeend', `<details><summary>Whole words, and what it misses</summary><p>Getting every sound of a word right is harder. Share of never-seen words it gets perfect:</p><ul>${sc.map(x => `<li>${x.id}: ${pc(x.laws.exact)}% of ${x.laws.n.toLocaleString('en')}. In a random order the same laws get ${pc(x.shuffled.exact)}%.</li>`).join('')}</ul><p>Kannada has only 13 test words, and there the order made no difference. Read that bar lightly.</p><p>A second, hand-checked French list of 1,378 words is stricter: 27% perfect, 76% of sounds.</p><p>It misses words that were reshaped to match their relatives, words borrowed from a neighbour, and words that swapped endings. Those have reasons, but not sound laws.</p></details>
  <details><summary>How it works</summary><p>Each language has a list of dated sound laws from historical linguistics, such as “k softens before e and i”. The machine applies them in order. There is no AI inside, and it never looks up the answer.</p><p>The laws were tuned on half of the word list. The numbers above come from the other half, scored once.</p><p>Each future is a random run of laws that really happened to some language, at about the pace real languages change. It shows what is possible, not what will happen. In the Rome test the machine used no laws from Latin’s own children.</p><p>Dates are rough. Scholars often disagree by a century or more, and changes spread slowly, village by village.</p><p>The voice is built from equations that copy how a mouth shapes sound. Nobody recorded Latin.</p></details>
  <details><summary>Sources</summary><ul><li>Word pairs and pronunciations: Wiktionary, through the WikiPron project and an etymology table made from Wiktionary (CC BY-SA 4.0).</li><li>Second French test: the FLLex list from DiaSim, by Marr and Mortensen (2020).</li><li>Laws and dates: standard histories of French, Spanish, Italian, Portuguese, Romanian, English, Hindi, Greek and Kannada, and their Wikipedia summaries.</li><li>Voice: the formant method described by Dennis Klatt (1980).</li><li>Fonts: Gentium and Andika by SIL, Tiro by Tiro Typeworks (Open Font License).</li></ul></details>
  <now-you-know><p>Sounds change by rules, not by laziness or mistakes.</p><p>Hindi haath and Sanskrit hasta are the same word, 2,500 years apart.</p><p>Whatever you call correct today, someone in 3000 will call ancient.</p></now-you-know>`);
}

// The credit steps aside while a page is being read, and returns at its end
function credit() { const v = !$('#play').hidden ? $('#play') : !$('#proof').hidden ? $('#proof') : null; window.Amogh?.tuck(!$('#level').hidden || !!v && v.scrollTop + v.clientHeight < v.scrollHeight - 30); }
addEventListener('load', () => setTimeout(credit, 60));
// where we are
function route() {
  const h = decodeURI(location.hash.slice(1)).split('/').filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch { return x; } }), v = h[0] || '';
  stopRun(); voice.stop(); const lv = v === 'play' && +h[1]; const view = v === 'play' ? 'play' : v === 'proof' ? 'proof' : 'machine';
  $('#machine').hidden = view !== 'machine'; $('#play').hidden = view !== 'play' || !!lv; $('#proof').hidden = view !== 'proof'; $('#level').hidden = !lv; $('#nav').hidden = !!lv; $('#level').replaceChildren();
  document.querySelectorAll('#nav a').forEach(a => { const on = a.dataset.v === (v === 'name' ? 'name' : view); a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (lv) return (window.Amogh?.tuck(true), openLevel(clamp(lv, 1, 9), $('#level'), LS)); for (const s of ['#play', '#proof']) $(s).onscroll = credit; credit(); if (view === 'play') return drawCards($('#play'), LS); if (view === 'proof') return proof();
  requestAnimationFrame(() => { wall.size(); if (v === 'name') { $('#who').value ||= LS.get('name') || ''; showName($('#who').value); return; } if (v === 'd') return showDict(h[1], h[2], h[3]);
    const t = BOOK.find(x => x.src === h[1]) || TREES[0], k = t.kids.length === 1 ? t.kids[0] : t.kids.find(x => x.lang === h[2]); if (k) { if (t.kids.length > 1) LS.set('tapped', 1); showOne(t, k.lang, k); } else showFan(t); if (h[1] && touched) setTimeout(go, 250); });
}
addEventListener('hashchange', route); addEventListener('visibilitychange', () => { if (document.hidden) { voice.stop(); stopRun(); } });
$('#wall').addEventListener('keydown', e => { const b = wall.b[0].cloth; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); playing ? stopRun() : go(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); start(); voice.wake(); const all = [...new Set(wall.b.flatMap(x => x.cloth.at))].sort((a, b) => a - b), d = e.key === 'ArrowDown'; const n = d ? all.find(p => p > wall.p + 1) : [...all].reverse().find(p => p < wall.p - 40); wall.go(n === undefined ? (d ? wall.max : 0) : n + 34); } else if (e.key === 'Escape' && mode === 'one' && tree.kids.length > 1) $('#fan').click(); });
fillBook(); route();
document.fonts?.ready.then(() => wall.wake()); ['700 20px Gentium', '700 20px Tiro', '400 15px Andika'].forEach(f => document.fonts?.load(f, 'aʃहक').then(() => wall.wake()).catch(() => {}));
