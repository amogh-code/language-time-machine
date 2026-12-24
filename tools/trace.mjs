import { byId } from '../js/langs.js'; import { run } from '../js/engine.js'; import { show } from '../js/phones.js';
const [, , id, ...ws] = process.argv; const tx = w => w.map(s => (s.str ? 'ˈ' : '') + show(s)).join('');
for (const w of ws) { const r = run(byId[id].laws, byId[id].read(w)); console.log(w, tx(r.start), r.steps.map(s => s.law.id + ':' + tx(s.after)).join('  ')); }
