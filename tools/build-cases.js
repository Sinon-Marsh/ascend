// Verifica los algoritmos de referencia y genera data/cases.json
require('../shared/cube.js');
const C = globalThis.Cube, R = require('./refs.js'), fs = require('fs');
const { ST, SOLVED } = C;
const errs = [];
const norm = s => C.normalize(s);
const AUF = C.AUF;
// índices
const LL = ST.map((s, i) => i).filter(i => C.isLL(i));
const F2L_IDX = ST.map((s, i) => i).filter(i => !C.isLL(i));
const solvedAt = (st, idx) => idx.every(i => st[i] === SOLVED[i]);

// --- piezas ---
const cubieKey = c => c.join(',');
const CUBIES = {}; ST.forEach((s, i) => { const k = cubieKey(s.cub); (CUBIES[k] = CUBIES[k] || []).push(i); });
function pieceInfo(st, colors) { // dónde está la pieza con estos colores y su orientación
  for (const [k, idx] of Object.entries(CUBIES)) {
    const cols = idx.map(i => st[i]);
    if (cols.length === colors.length && colors.every(c => cols.includes(c))) {
      const ref = colors[0]; const i = idx.find(i => st[i] === ref);
      return k + '|' + ST[i].f;
    }
  }
}

function ollMask(st) { return LL.map(i => st[i] === 'U' ? 1 : 0).join(''); }
function ollKey(ref) {
  const base = norm(C.caseOf(ref)); const ms = AUF.map(a => ollMask(norm(C.apply(base, a))));
  return { key: ms.slice().sort()[0], n: new Set(ms).size };
}
function pllKey(ref) {
  const ks = [];
  for (const b of AUF) { const s0 = C.apply(SOLVED, b); const base = C.apply(s0, C.invert(ref)); for (const a of AUF) ks.push(LL.map(i => norm(C.apply(base, a))[i]).join('')); }
  return { key: ks.slice().sort()[0], n: new Set(ks).size };
}
function f2lKey(st) { return pieceInfo(st, ['D', 'F', 'R']) + '/' + pieceInfo(st, ['F', 'R']); }
function f2lCaseKey(ref) {
  const base = norm(C.caseOf(ref)); const ks = AUF.map(a => f2lKey(norm(C.apply(base, a))));
  return { key: ks.slice().sort()[0], n: new Set(ks).size, st: base };
}

const out = [];
// ---------- OLL ----------
const seenO = new Map();
const eo = st => [[0, 1, 1], [1, 1, 0], [0, 1, -1], [-1, 1, 0]].filter(c => st[CUBIES[cubieKey(c)].find(i => ST[i].f === 'U')] === 'U').length;
const co = st => [[1, 1, 1], [1, 1, -1], [-1, 1, 1], [-1, 1, -1]].filter(c => st[CUBIES[cubieKey(c)].find(i => ST[i].f === 'U')] === 'U').length;
for (const [num, group, ref] of R.OLL) {
  const st = norm(C.caseOf(ref));
  if (!solvedAt(st, F2L_IDX)) errs.push('OLL ' + num + ': rompe F2L');
  const { key, n } = ollKey(ref);
  if (key === '1'.repeat(9) + '0'.repeat(12) || /^1{9}/.test(key) && ollMask(st).slice(0, 9) === '111111111') errs.push('OLL ' + num + ': ya orientado');
  if (seenO.has(key)) errs.push('OLL ' + num + ' = OLL ' + seenO.get(key));
  seenO.set(key, num);
  const e = eo(st), c = co(st);
  if (group.startsWith('Cruz') && e !== 4) errs.push('OLL ' + num + ' no es cruz');
  if (group === 'Punto' && e !== 0) errs.push('OLL ' + num + ' no es punto');
  if (group === 'Esquinas listas' && c !== 4) errs.push('OLL ' + num + ' esquinas');
  out.push({ id: 'OLL' + num, set: 'OLL', n: String(num), name: 'OLL ' + num, group, ref, prob: n + '/216' });
}
// nombres OCLL con algoritmos conocidos de otra fuente
const known = { 27: "R U R' U R U2 R'", 26: "R U2 R' U' R U' R'", 21: "R U2 R' U' R U R' U' R U' R'", 45: "F R U R' U' F'", 44: "f R U R' U' f'", 33: "R U R' U' R' F R F'", 57: "R U R' U' M' U R U' r'", 23: "R2 D' R U2 R' D R U2 R" };
for (const [n, a] of Object.entries(known)) if (seenO.get(ollKey(a).key) !== +n) errs.push('OLL ' + n + ' no coincide con su nombre (da ' + seenO.get(ollKey(a).key) + ')');

// ---------- PLL ----------
const seenP = new Map();
for (const [name, group, ref] of R.PLL) {
  const st = norm(C.caseOf(ref));
  if (!solvedAt(st, F2L_IDX)) errs.push('PLL ' + name + ': rompe F2L');
  if (!ST.every((s, i) => s.f !== 'U' || st[i] === 'U')) errs.push('PLL ' + name + ': no está orientado');
  const { key, n } = pllKey(ref);
  if (seenP.has(key)) errs.push('PLL ' + name + ' = ' + seenP.get(key));
  seenP.set(key, name);
  const chk = R.PLL_CHECK[name]; if (chk) { const k2 = pllKey(chk).key; if (k2 !== key) errs.push('PLL ' + name + ' difiere de la 2a fuente (que da ' + seenP.get(k2) + ')'); }
  out.push({ id: 'PLL' + name, set: 'PLL', n: name, name: name + ' perm', group, ref, prob: n + '/288' });
}
// re-chequeo de la segunda fuente después de llenar todos
for (const [name, a] of Object.entries(R.PLL_CHECK)) { const g = seenP.get(pllKey(a).key); if (g !== name) errs.push('PLL ' + name + ' (2a fuente) → ' + g); }

// ---------- F2L ----------
const seenF = new Map();
const f2lCases = [];
R.F2L.forEach((ref, i) => {
  const st = norm(C.caseOf(ref));
  // la cruz y los otros 3 slots deben estar resueltos
  const other = F2L_IDX.filter(j => { const c = ST[j].cub; return !(c[0] === 1 && c[2] === 1); });
  if (!solvedAt(st, other)) errs.push('F2L ' + (i + 1) + ': toca otra cosa además del slot FR');
  if (solvedAt(st, F2L_IDX)) errs.push('F2L ' + (i + 1) + ': ya resuelto');
  const { key, n } = f2lCaseKey(ref);
  if (seenF.has(key)) errs.push('F2L ' + (i + 1) + ' = F2L ' + seenF.get(key));
  seenF.set(key, i + 1);
  const cIn = pieceInfo(st, ['D', 'F', 'R']).startsWith('1,-1,1'), eIn = pieceInfo(st, ['F', 'R']).startsWith('1,0,1');
  f2lCases.push({ ref, prob: n, cat: cIn && eIn ? 4 : cIn ? 3 : eIn ? 2 : (i < 4 ? 0 : 1) });
});
const CAT = ['Básicos', 'Esquina y arista arriba', 'Arista en el slot', 'Esquina en el slot', 'Las dos en el slot'];
f2lCases.forEach((c, i) => { if (i < 4) c.cat = 0; });
f2lCases.map((c, i) => ({ ...c, i })).sort((a, b) => a.cat - b.cat || a.i - b.i).forEach((c, k) =>
  out.push({ id: 'F2L' + (k + 1), set: 'F2L', n: String(k + 1), name: 'F2L ' + (k + 1), group: CAT[c.cat], ref: c.ref, prob: c.prob + '/150' }));

console.log('OLL', seenO.size, 'PLL', seenP.size, 'F2L', seenF.size);
console.log('F2L por grupo', CAT.map((g, i) => g + ':' + f2lCases.filter(c => c.cat === i).length).join(', '));
if (errs.length) { console.log('ERRORES:\n' + errs.join('\n')); process.exitCode = 1; }
else {
  fs.mkdirSync(__dirname + '/../data', { recursive: true });
  fs.writeFileSync(__dirname + '/../data/cases.json', JSON.stringify({ v: 1, cases: out }));
  console.log('OK →', out.length, 'casos');
}
