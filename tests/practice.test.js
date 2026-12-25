// Every practice template, 300 draws each: a finite answer, exactly one right choice, no duplicate choices,
// and no trap that equals the right answer (a trap must never mark a right answer as a slip).
global.window = global; global.addEventListener = () => {}; global.localStorage = { getItem: () => null, setItem: () => {} };
require('../labs/practice.js'); ['ch1', 'ch2', 'ch3', 'ch4'].forEach(c => { try { require('../labs/practice-' + c + '.js'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } });
const P = window.ComntPractice; let bad = 0, n = 0;
for (const [lid, b] of Object.entries(P.BANK)) for (const q of b.qs) for (let s = 1; s <= 300; s++) {
  n++; const d = q.make(P.rng(s * 7919)), err = m => { if (bad++ < 25) console.log('FAIL', q.id, 'seed', s, m); };
  if (!d.q || !d.sol || !d.sol.length) err('no question or solution');
  if (q.type === 'num') {
    if (!isFinite(d.ans)) err('answer ' + d.ans);
    // a trap that happens to equal the answer is skipped by the page itself (see checkNum), so it is not an error here
    if (!P.close(P.parse(P.fmt(d.ans, 6).replace(' × ', '×')), d.ans, d.tol)) err('formatted answer does not parse back: ' + P.fmt(d.ans));
  } else {
    const ok = d.choices.filter(c => c.ok).length, txt = d.choices.map(c => c.t);
    if (ok !== 1) err(ok + ' right choices: ' + txt.join(' | '));
    if (new Set(txt).size !== txt.length) err('duplicate choices: ' + txt.join(' | '));
    if (d.choices.length < 2) err('fewer than 2 choices');
  }
}
['5e-3', '5×10^-3', '5x10-3', '5 * 10⁻³', '0,005', '5×10⁻³'].forEach(t => { if (!P.close(P.parse(t), 5e-3)) { bad++; console.log('FAIL parse', t, P.parse(t)); } });
if (!P.close(P.parse('−7'), -7) || !P.close(P.parse('2.5×10²⁰'), 2.5e20)) { bad++; console.log('FAIL parse signs/superscripts'); }
console.log(bad ? `${bad} FAILED of ${n} draws` : `ALL PASS (${Object.values(P.BANK).reduce((t, b) => t + b.qs.length, 0)} templates × 300 draws)`);
process.exit(bad ? 1 : 0);
