// Make it glow: every level's reference solution solves it, the start does not, and the solution fits the tray and the grid.
const C = require('../labs/circuit-engine.js'), L = require('../labs/glow-levels.js');
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };
const ek = p => [p.a + '', p.b + ''].sort().join('|');
function ids(list) { const n = {}; list.forEach(p => { const k = p.type; n[k] = (n[k] || 0) + 1; p.id = k + n[k]; }); return list; }
function mk(list) {
  const r = C.solve(list); if (!r.ok || r.shorted) return null;
  const S = { r, t: tag => r.parts[list.find(p => p.tag === tag).id], of: type => list.filter(p => p.type === type).map(p => r.parts[p.id]),
    sw: closed => mk(list.map(p => p.type === 'switch' ? Object.assign({}, p, { closed }) : p)) };
  return S;
}
const ok = list => { try { const S = mk(list); return !!S && !!L.find(() => true) && S; } catch (e) { return null; } };
L.forEach(lv => {
  const lock = lv.parts(), start = lv.start ? lv.start() : [], sol = lv.sol();
  const full = ids(lock.concat(sol).map(p => Object.assign({}, p)));
  const keys = full.map(ek); if (new Set(keys).size !== keys.length) bad(lv.id + ' solution overlaps a part');
  full.forEach(p => [p.a, p.b].forEach(q => { if (q[0] < 0 || q[0] > 6 || q[1] < 0 || q[1] > 5) bad(lv.id + ' off grid'); }));
  // tray counts: match each non-wire solution part to a tray item of the same type and values
  const used = lv.tray.map(() => 0);
  sol.filter(p => p.type !== 'wire').forEach(p => {
    const i = lv.tray.findIndex((t, j) => t.type === p.type && used[j] < t.n && Object.entries(t.vals || {}).every(([k, v]) => k === 'closed' || k === 'side' || (t.edit && k === 'R') || p[k] === v));
    if (i < 0) bad(lv.id + ' solution part not in tray: ' + p.type); else used[i]++;
  });
  const S = mk(full); let win = false; try { win = !!S && lv.check(S); } catch (e) { bad(lv.id + ' check threw ' + e.message); }
  if (!win) bad(lv.id + ' reference solution does not solve it'); else console.log('PASS ' + lv.id + '  ' + lv.show(S));
  const S0 = mk(ids(lock.concat(start).map(p => Object.assign({}, p)))); let w0 = false; try { w0 = !!S0 && lv.check(S0); } catch (e) { }
  if (w0) bad(lv.id + ' is already solved at the start');
});
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
