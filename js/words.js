// The swatch book: words worth pulling. [meaning, old word, what it became in each language]
// '-' means that language lost the word and uses another one.
const ROM = ['French', 'Spanish', 'Italian', 'Portuguese', 'Romanian'];
const latin = `night|noctem|nuit noche notte noite noapte
milk|lactem|lait leche latte leite lapte
friend|amīcum|ami amigo amico amigo -
fire|focum|feu fuego fuoco fogo foc
daughter|fīliam|fille hija figlia filha fiică
goat|capram|chèvre cabra capra cabra capră
moon|lūnam|lune luna luna lua lună
stone|petram|pierre piedra pietra pedra piatră
horse|caballum|cheval caballo cavallo cavalo cal
bone|ossum|os hueso osso osso os
full|plēnum|plein lleno pieno cheio plin
field|campum|champ campo campo campo câmp
new|novum|neuf nuevo nuovo novo nou
good|bonum|bon bueno buono bom bun
gold|aurum|or oro oro ouro aur
eye|oculum|œil ojo occhio olho ochi
hand|manum|main mano mano mão mână
made|factum|fait hecho fatto feito fapt
people|populum|peuple pueblo popolo povo popor
castle|castellum|château castillo castello castelo -
time|tempum|temps tiempo tempo tempo timp
sword|spatham|épée espada spada espada spată
peace|pācem|paix paz pace paz pace
law|lēgem|loi ley legge lei lege
sweet|dulcem|doux dulce dolce doce dulce
hundred|centum|cent ciento cento cento -
dog|canem|chien can cane cão câine
wolf|lupum|loup lobo lupo lobo lup
tooth|dentem|dent diente dente dente dinte
sea|mare|mer mar mare mar mare
key|clāvem|clé llave chiave chave cheie
bridge|pontem|pont puente ponte ponte punte`;
export const TREES = latin.split('\n').map(l => { const [mean, src, o] = l.split('|'); return { mean, src, from: 'Latin', kids: o.split(' ').map((w, i) => (w === '-' ? null : { lang: ROM[i], w })).filter(Boolean) }; });
const line = (lang, from, s) => s.split(' ').map(x => { const [src, w, mean] = x.split('>'); return { mean: mean || w, src, from, kids: [{ lang, w }] }; });
export const LINES = [
  ...line('English', 'Old English', 'niht>night nama>name tīma>time hūs>house mūs>mouse cniht>knight dohtor>daughter mōna>moon bryċġ>bridge ċīese>cheese fȳr>fire sċip>ship dæġ>day lufu>love bōc>book sunne>sun snāw>snow cwēn>queen hring>ring tōþ>tooth cū>cow stān>stone sċēap>sheep wæter>water'),
  ...line('Hindi', 'Sanskrit', 'हस्त>हाथ>hand सप्तन्>सात>seven दुग्ध>दूध>milk रात्रि>रात>night अग्नि>आग>fire कर्ण>कान>ear कर्मन्>काम>work घोटक>घोड़ा>horse मौक्तिक>मोती>pearl मुख>मुँह>mouth अद्य>आज>today मस्तक>माथा>forehead क्षीर>खीर>rice~pudding पुत्र>पूत>son'),
  ...line('Kannada', 'Old Kannada', 'ಪಾಲ್>ಹಾಲು>milk ಪುಲಿ>ಹುಲಿ>tiger ಪಲ್>ಹಲ್ಲು>tooth ಪತ್ತು>ಹತ್ತು>ten ಪೂ>ಹೂ>flower ಪಾವು>ಹಾವು>snake ಪಳ್ಳಿ>ಹಳ್ಳಿ>village ಪೊಸ>ಹೊಸ>new ಪಕ್ಕಿ>ಹಕ್ಕಿ>bird ಪೆಸರ್>ಹೆಸರು>name'),
  ...line('Greek', 'Ancient Greek', 'ἥλιος>ήλιος>sun ἀγάπη>αγάπη>love οὐρανός>ουρανός>sky φῶς>φως>light φιλοσοφίᾱ>φιλοσοφία>philosophy ἄνθρωπος>άνθρωπος>human χρόνος>χρόνος>time βιβλίον>βιβλίο>book παιδίον>παιδί>child'),
].map(t => ({ ...t, mean: t.mean.replace('~', ' ') }));
export const BOOK = [...TREES, ...LINES];
export const START = { Latin: 1, 'Old English': 900, Sanskrit: -500, 'Ancient Greek': -450, 'Old Kannada': 850 };
const ERA = {
  French: [[1, 'Latin'], [600, 'Early Romance'], [850, 'Old French'], [1350, 'Middle French'], [1650, 'French']],
  Spanish: [[1, 'Latin'], [600, 'Early Romance'], [950, 'Old Spanish'], [1500, 'Spanish']],
  Italian: [[1, 'Latin'], [600, 'Early Romance'], [960, 'Old Italian'], [1500, 'Italian']],
  Portuguese: [[1, 'Latin'], [600, 'Early Romance'], [1100, 'Old Portuguese'], [1550, 'Portuguese']],
  Romanian: [[1, 'Latin'], [600, 'Early Romanian'], [1500, 'Romanian']],
  English: [[900, 'Old English'], [1150, 'Middle English'], [1500, 'Shakespeare’s English'], [1700, 'English']],
  Hindi: [[-500, 'Sanskrit'], [-250, 'Prakrit'], [500, 'Apabhramsha'], [1000, 'Old Hindi'], [1700, 'Hindi']],
  Greek: [[-450, 'Ancient Greek'], [-250, 'Koine Greek'], [600, 'Byzantine Greek'], [1450, 'Greek']],
  Kannada: [[850, 'Old Kannada'], [1200, 'Middle Kannada'], [1700, 'Kannada']],
};
export const era = (lang, y) => (y > 2026 ? 'One possible ' + (lang === 'Portuguese' ? 'Portuguese' : lang) : (ERA[lang] || []).filter(e => y >= e[0]).pop()?.[1] || '');
export const yr = y => (y < 0 ? Math.round(-y) + ' BC' : y < 700 ? 'AD ' + Math.max(1, Math.round(y)) : '' + Math.round(y));

// Plain-English hints for the letters linguists use
export const HINT = { ʃ: 'sh', ʒ: 'measure', tʃ: 'ch', dʒ: 'j', ts: 'ts', dz: 'dz', θ: 'thin', ð: 'this', x: 'loch', ɣ: 'soft g', β: 'soft b', ɸ: 'soft f', ʁ: 'French r', ɾ: 'quick r', r: 'rolled r', ɹ: 'r', ʎ: 'million', ɲ: 'canyon', ŋ: 'sing', j: 'y', ʝ: 'strong y', w: 'w', ɥ: 'y+w', ʋ: 'v+w', kʷ: 'kw', ɡʷ: 'gw', ɭ: 'curled l', ɳ: 'curled n', ʈ: 'curled t', ɖ: 'curled d', ɽ: 'flapped r', ɻ: 'curled r', ʂ: 'curled sh', ɦ: 'h', tʰ: 't+h', dʱ: 'd+h', kʰ: 'k+h', ɡʱ: 'g+h', pʰ: 'p+h', bʱ: 'b+h', tʃʰ: 'ch+h', dʒʱ: 'j+h', ʈʰ: 'curled t+h', ɖʱ: 'curled d+h', ɽʱ: 'flapped r+h',
  i: 'see', ɪ: 'sit', e: 'say', ɛ: 'bed', æ: 'cat', a: 'father', ɐ: 'cut', ɑ: 'far', ɔ: 'saw', o: 'go', ʊ: 'put', u: 'too', y: 'French u', ø: 'French eu', œ: 'French œ', ə: 'about', ɜ: 'bird', ʌ: 'cup', ɨ: 'roses' };
const PL = { ʃ: 'sh', ʒ: 'zh', tʃ: 'ch', dʒ: 'j', θ: 'th', ð: 'dh', x: 'kh', ɣ: 'gh', β: 'v', ɸ: 'f', ʁ: 'r', ɾ: 'r', ɹ: 'r', ʎ: 'ly', ɲ: 'ny', ŋ: 'ng', j: 'y', ʝ: 'y', ɥ: 'w', ʋ: 'v', kʷ: 'kw', ɡʷ: 'gw', ɭ: 'l', ɳ: 'n', ʈ: 't', ɖ: 'd', ɽ: 'r', ɻ: 'r', ʂ: 'sh', ɦ: 'h', ɡ: 'g', tʰ: 'th', dʱ: 'dh', kʰ: 'kh', ɡʱ: 'gh', pʰ: 'ph', bʱ: 'bh', tʃʰ: 'chh', dʒʱ: 'jh', ʈʰ: 'th', ɖʱ: 'dh', ɽʱ: 'rh', ɟ: 'gy', c: 'ky', ç: 'hy', ʔ: '’',
  i: 'ee', ɪ: 'i', e: 'eh', ɛ: 'eh', æ: 'a', a: 'ah', ɐ: 'uh', ɑ: 'ah', ɔ: 'aw', o: 'oh', ʊ: 'oo', u: 'oo', y: 'ü', ø: 'eu', œ: 'eu', ə: 'uh', ɜ: 'ur', ʌ: 'uh', ɨ: 'ih', ʉ: 'oo', ɤ: 'uh', ɯ: 'oo', ɒ: 'o' };
// A rough "say it like this" for people who don't read phonetic letters
export function plain(w) { let o = ''; w.forEach((s, i) => { let t = PL[s.p] ?? s.p; const n = w[i + 1]; if (s.p === 'a' && n?.p === 'j') t = 'i'; else if (s.p === 'j' && w[i - 1]?.p === 'a' && !(n && 'aeiouəɛɔ'.includes(n.p))) t = ''; else if (s.p === 'e' && n?.p === 'j') t = 'ay'; else if (s.p === 'j' && w[i - 1]?.p === 'e' && !(n && 'aeiou'.includes(n.p))) t = ''; if (w[i - 1]?.p === s.p && t.length > 1) t = ''; if (s.nas) t += 'n'; o += s.str === 1 ? t.toUpperCase() : t; }); return o.toLowerCase(); }

// A clean spelling for endings nobody has written yet
const SP = { a: 'a', ɐ: 'a', ɑ: 'a', æ: 'ae', ə: 'e', ʌ: 'u', ɜ: 'e', ɔ: 'o', o: 'o', ɒ: 'o', e: 'e', ɛ: 'e', i: 'i', ɪ: 'i', ɨ: 'i', u: 'u', ʊ: 'u', ɯ: 'u', ʉ: 'u', y: 'ü', ʏ: 'ü', ø: 'ö', œ: 'ö' }, LG = { a: 'ā', e: 'ē', i: 'ī', o: 'ō', u: 'ū' };
export const spell = w => w.map((s, i) => { let t = SP[s.p] ?? PL[s.p] ?? s.p; if (s.long) t = LG[t] || t; if (w[i - 1]?.p === s.p && t.length > 1) t = ''; return t + (s.nas ? 'n' : ''); }).join('');

// Reads a name typed in English letters, Devanagari or Kannada
export function readName(str, { sanskrit, kannada }, word, annotate, PH) {
  const s = str.trim().toLowerCase(); if (!s) return [];
  if (/[\u0900-\u097f]/.test(s)) return sanskrit(s); if (/[\u0c80-\u0cff]/.test(s)) return kannada(s);
  const T = ['tch>tʃ', 'chh>tʃʰ', 'ch>tʃ', 'sh>ʃ', 'ph>f', 'bh>bʱ', 'dh>dʱ', 'gh>ɡʱ', 'kh>kʰ', 'jh>dʒʱ', 'th>t', 'ck>k', 'qu>k w', 'wh>w', 'ng$>ŋ', 'aa>aː', 'ee>iː', 'oo>uː', 'ai>a j', 'ay>e j', 'ei>e j', 'ey>i', 'au>a w', 'aw>ɔː', 'ou>uː', 'ow>o w', 'oa>oː', 'oi>o j', 'ie>i', 'ea>iː', 'ia>i a', 'a>a', 'b>b', 'ce>s e', 'ci>s i', 'c>k', 'd>d', 'e$>', 'e>e', 'f>f', 'g>ɡ', 'h$>', 'h>h', 'i>i', 'j>dʒ', 'k>k', 'l>l', 'm>m', 'n>n', 'o>o', 'p>p', 'q>k', 'r>r', 's>s', 't>t', 'u>u', 'v>v', 'w>w', 'x>k s', 'y$>i', 'y>j', 'z>z'].map(x => x.split('>'));
  const c = s.normalize('NFD').replace(/[^a-z]/g, ''); let i = 0; const o = [];
  while (i < c.length) { let hit = null; for (const [k, v] of T) { const e = k.endsWith('$'), q = e ? k.slice(0, -1) : k; if (c.startsWith(q, i) && (!e || (i + q.length === c.length && i > 0 && (q !== 'e' || /[aiouy]/.test(c.slice(0, i)))))) { hit = [q.length, v]; break; } } if (!hit) { i++; continue; } if (!(c[i] === c[i - 1] && !'aeiou'.includes(c[i])) && hit[1]) o.push(...hit[1].split(' ')); i += hit[0]; }
  if (!o.length) return []; const w = word(o.join(' ')), n = w.map((x, k) => (PH[x.p].V ? k : -1)).filter(k => k >= 0);
  if (!n.length) { w.push(...word('ə')); n.push(w.length - 1); } w[n.length > 1 ? n[n.length - 2] : n[0]].str = 1; return annotate(w);
}
