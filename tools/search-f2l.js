// Busca las soluciones más cortas de cada F2L usando solo <R,U> o <F,U> (las más enseñadas).
require('../shared/cube.js');
const C = globalThis.Cube, fs = require('fs');
const P = __dirname + '/../data/cases.json', data = JSON.parse(fs.readFileSync(P, 'utf8'));
const F2L = C.ST.map((s, i) => i).filter(i => !C.isLL(i));
const SOL = C.SOLVED.map(c => 'URFDLB'.indexOf(c));
const perm = m => Uint8Array.from(C.PERM[m]);
function movesFor(faces) { const out = []; for (const f of faces) { const p1 = perm(f); const p2 = new Uint8Array(54), p3 = new Uint8Array(54); for (let i = 0; i < 54; i++) p2[i] = p1[p1[i]]; for (let i = 0; i < 54; i++) p3[i] = p1[p2[i]]; out.push({ f, n: 1, p: p1 }, { f, n: 2, p: p2 }, { f, n: 3, p: p3 }); } return out; }
const apply = (st, p) => { const o = new Uint8Array(54); for (let i = 0; i < 54; i++) o[p[i]] = st[i]; return o; };
const done = st => F2L.every(i => st[i] === SOL[i]);
function search(start, faces, maxD, want) {
  const MV = movesFor(faces), sols = [], path = [];
  for (let d = 1; d <= maxD && sols.length < want; d++) {
    const dfs = (st, depth, last) => {
      if (sols.length >= want) return;
      if (depth === 0) { if (done(st) && path[path.length - 1].f !== 'U') sols.push(C.fmt(path.map(x => ({ m: x.f, n: x.n })))); return; }
      for (const mv of MV) { if (mv.f === last) continue; path.push(mv); dfs(apply(st, mv.p), depth - 1, mv.f); path.pop(); }
    };
    dfs(start, d, null);
  }
  return sols;
}
for (const c of data.cases.filter(c => c.set === 'F2L')) {
  const st = Uint8Array.from(C.normalize(C.caseOf(c.ref)).map(x => 'URFDLB'.indexOf(x)));
  const ru = search(st, ['R', 'U'], 13, 3), fu = search(st, ['F', 'U'], 13, 2);
  const have = c.sug || [], norm = a => C.fmt(C.parse(a));
  const extra = [...ru, ...fu].filter(a => !have.some(h => norm(h) === norm(a)) && C.solves(C.caseOf(c.ref), a, 'F2L').ok);
  // primero la referencia, luego las más cortas en <R,U>, luego <F,U>, luego lo que ya había
  const merged = [c.ref, ...extra, ...have.filter(h => h !== c.ref)];
  const uniq = []; for (const a of merged) if (!uniq.some(u => norm(u) === norm(a))) uniq.push(a);
  const L = a => C.parse(a.replace(/^y'? /, '')).length, max = L(c.ref) + 3;
  c.sug = uniq.filter(a => a === c.ref || L(a) <= max).slice(0, 3);
}
const few = data.cases.filter(c => c.set === 'F2L' && c.sug.length < 3).map(c => c.id);
let bad = 0; for (const c of data.cases) for (const a of c.sug) if (!C.solves(C.caseOf(c.ref), a, c.set).ok) bad++;
console.log('F2L con menos de 3:', few.join(' ') || 'ninguno', '| fallas:', bad);
if (!bad) fs.writeFileSync(P, JSON.stringify(data));
