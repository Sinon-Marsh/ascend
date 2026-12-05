// Asigna hasta 3 algoritmos comunes verificados a cada caso y los guarda en data/cases.json (campo sug).
require('../shared/cube.js');
const C = globalThis.Cube, fs = require('fs');
const P = __dirname + '/../data/cases.json', data = JSON.parse(fs.readFileSync(P, 'utf8'));
const COMMON = require('./common.js');
const bySet = s => data.cases.filter(c => c.set === s);
const norm = a => C.fmt(C.parse(a)); // notación uniforme (R' U2 …)
const solvesCase = (c, a) => { try { return C.solves(C.caseOf(c.ref), a, c.set).ok; } catch (e) { return false; } };

// espejo izquierda-derecha (para casos espejo de OLL/PLL)
const MIR_LR = { R: "L", L: "R", r: "l", l: "r" };
const mirrorLR = a => C.parse(a).map(({ m, n }) => ({ m: MIR_LR[m] || m, n: (m === 'M' || m === 'x') ? n : (4 - n) % 4 }));
// espejo sobre la diagonal del slot FR (cambia F por R): para F2L
const MIR_D = { R: 'F', F: 'R', L: 'B', B: 'L', r: 'f', f: 'r', U: 'U', D: 'D' };
const mirrorDiag = a => { const mv = C.parse(a); if (mv.some(x => !MIR_D[x.m])) return null; return C.fmt(mv.map(({ m, n }) => ({ m: MIR_D[m], n: (4 - n) % 4 }))); };
// F' U F → y' R' U R (solo si usa F y U)
const rotY = a => { const mv = C.parse(a); if (!mv.every(x => 'FU'.includes(x.m))) return null; return "y' " + C.fmt(mv.map(({ m, n }) => ({ m: m === 'F' ? 'R' : 'U', n }))); };
const score = a => { const mv = C.parse(a); return (/[FBLD]/.test(a.replace(/y'?/, '')) ? 2 : 0) + (/[xyzMESdbf]/.test(a) ? 1 : 0) + mv.length / 30; };

const out = {};
for (const set of ['PLL', 'OLL']) {
  const cases = bySet(set), cand = [];
  for (const line of COMMON[set].trim().split('\n')) for (const a of line.split('|')) cand.push({ a: a.trim(), pri: 0 });
  for (const { a } of cand.slice()) { try { cand.push({ a: C.fmt(mirrorLR(a)), pri: 1 }); } catch (e) {} }
  for (const c of cases) {
    const list = [c.ref, ...cand.filter(x => x.pri === 0).map(x => x.a), ...cand.filter(x => x.pri === 1).map(x => x.a)];
    const ok = [];
    for (const a of list) { if (ok.length >= 3) break; if (ok.some(o => norm(o) === norm(a))) continue; if (solvesCase(c, a)) ok.push(a); }
    out[c.id] = ok;
  }
}
// F2L: referencia, variante espejo (con F) y la misma con y'
{
  const cases = bySet('F2L');
  const pool = [...cases.map(c => c.ref)];
  for (const c of cases) { const m = mirrorDiag(c.ref); if (m) pool.push(m); }
  for (const a of pool.slice()) { const r = rotY(a); if (r) pool.push(r); }
  for (const c of cases) {
    const hits = [];
    for (const a of pool) if (!hits.some(o => norm(o) === norm(a)) && solvesCase(c, a)) hits.push(a);
    hits.sort((x, y) => (x === c.ref ? -1 : y === c.ref ? 1 : score(x) - score(y)));
    out[c.id] = hits.slice(0, 3);
  }
}
let few = [];
for (const c of data.cases) { c.sug = out[c.id] || []; if (c.sug.length < 3) few.push(c.id + ':' + c.sug.length); }
// segunda verificación, independiente de la búsqueda
let bad = 0; for (const c of data.cases) for (const a of c.sug) if (!solvesCase(c, a)) { bad++; console.log('FALLA', c.id, a); }
console.log('casos con menos de 3:', few.length ? few.join(' ') : 'ninguno', '| fallas:', bad);
if (!bad) fs.writeFileSync(P, JSON.stringify(data));
