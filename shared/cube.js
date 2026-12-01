/* Ascend · simulador de cubo 3x3 (stickers en 3D). Funciona en el navegador y en Node.
   Estado = arreglo de 54 colores ('U','R','F','D','L','B'), uno por sticker.
   Aplicar movimientos = permutar stickers. */
(function (root) {
  'use strict';
  // Stickers: posición entera (2*cubie + normal), cada coordenada en -3..3.
  const FACES = { U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1] };
  const FACE_ORDER = ['U', 'R', 'F', 'D', 'L', 'B'];
  const ST = [];
  for (const f of FACE_ORDER) {
    const n = FACES[f];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      // cubie coords: el eje de la normal vale ±1, los otros dos recorren -1..1
      const c = n.map(v => v);
      const free = [0, 1, 2].filter(i => n[i] === 0);
      c[free[0]] = a; c[free[1]] = b;
      ST.push({ f, p: c.map((v, i) => 2 * v + n[i]), cub: c.slice(), n: n.slice() });
    }
  }
  const key = p => p.join(',');
  const IDX = new Map(ST.map((s, i) => [key(s.p), i]));

  // rotación de 90° alrededor de un eje (0=x,1=y,2=z); dir=+1 regla de la mano derecha
  function rot(v, ax, dir) {
    const [x, y, z] = v;
    if (ax === 0) return dir > 0 ? [x, -z, y] : [x, z, -y];
    if (ax === 1) return dir > 0 ? [z, y, -x] : [-z, y, x];
    return dir > 0 ? [-y, x, z] : [y, -x, z];
  }
  // movimiento base: eje, capas (valores de cubie en ese eje), dirección (giro horario visto desde la cara)
  const BASE = {
    R: [0, [1], -1], L: [0, [-1], 1], U: [1, [1], -1], D: [1, [-1], 1], F: [2, [1], -1], B: [2, [-1], 1],
    M: [0, [0], 1], E: [1, [0], 1], S: [2, [0], -1],
    x: [0, [-1, 0, 1], -1], y: [1, [-1, 0, 1], -1], z: [2, [-1, 0, 1], -1],
    r: [0, [0, 1], -1], l: [0, [-1, 0], 1], u: [1, [0, 1], -1], d: [1, [-1, 0], 1], f: [2, [0, 1], -1], b: [2, [-1, 0], 1]
  };
  const PERM = {};
  for (const [m, [ax, layers, dir]] of Object.entries(BASE)) {
    const perm = new Array(54);
    ST.forEach((s, i) => {
      if (layers.includes(s.cub[ax])) perm[i] = IDX.get(key(rot(s.p, ax, dir)));
      else perm[i] = i;
    });
    PERM[m] = perm;
  }

  const SOLVED = ST.map(s => s.f);
  function applyPerm(state, perm) { const out = new Array(54); for (let i = 0; i < 54; i++) out[perm[i]] = state[i]; return out; }

  // Notación: R U' R2 Rw r' M2 x y' (también acepta paréntesis y ’).
  function parse(alg) {
    const s = String(alg || '').replace(/[’`´]/g, "'").replace(/[()\[\]]/g, ' ').trim();
    if (!s) return [];
    const toks = s.match(/[RLUDFBMESxyzrludfb]w?\d*'?\d*/g) || [];
    const rest = s.replace(/[RLUDFBMESxyzrludfb]w?\d*'?\d*/g, '').replace(/\s+/g, '');
    if (rest) throw new Error('Movimiento no reconocido: «' + rest + '»');
    return toks.map(t => {
      let m = t[0]; const wide = t[1] === 'w';
      if (wide) m = m.toLowerCase();
      const num = parseInt((t.match(/\d+/) || ['1'])[0], 10);
      const prime = t.includes("'");
      let n = ((prime ? -num : num) % 4 + 4) % 4;
      return { m, n };
    }).filter(t => t.n);
  }
  function fmt(moves) { return moves.map(({ m, n }) => (/[rludfb]/.test(m) ? m : m) + (n === 2 ? '2' : n === 3 ? "'" : '')).join(' '); }
  function apply(state, alg) {
    const mv = typeof alg === 'string' ? parse(alg) : alg;
    let st = state.slice();
    for (const { m, n } of mv) for (let k = 0; k < n; k++) st = applyPerm(st, PERM[m]);
    return st;
  }
  function invert(alg) { return fmt(parse(alg).reverse().map(({ m, n }) => ({ m, n: (4 - n) % 4 }))); }
  // Simplifica movimientos consecutivos de la misma cara (para mostrar scrambles limpios)
  function simplify(alg) {
    const out = [];
    for (const t of parse(alg)) {
      const last = out[out.length - 1];
      if (last && last.m === t.m) { last.n = (last.n + t.n) % 4; if (!last.n) out.pop(); }
      else out.push({ ...t });
    }
    return fmt(out);
  }

  // Centros: índice del sticker central de cada cara
  const CENTER = {}; ST.forEach((s, i) => { if (s.cub.filter(v => v === 0).length === 2) CENTER[s.f] = i; });
  // Reorienta y reetiqueta: rota el cubo completo hasta que U arriba y F al frente (24 orientaciones)
  const ROTS = (() => {
    const out = [], seen = new Set();
    const pre = ['', 'x', 'x2', "x'", 'z', "z'"];
    for (const p of pre) for (const q of ['', 'y', 'y2', "y'"]) {
      const a = (p + ' ' + q).trim(); const st = apply(SOLVED, a); const k = st[CENTER.U] + st[CENTER.F];
      if (!seen.has(k)) { seen.add(k); out.push(a); }
    }
    return out;
  })();
  function normalize(state) {
    for (const r of ROTS) { const st = apply(state, r); if (st[CENTER.U] === 'U' && st[CENTER.F] === 'F') return st; }
    return state;
  }

  // ---- conjuntos de stickers ----
  const isLL = i => ST[i].cub[1] === 1;              // capa de arriba
  const F2L_IDX = ST.map((s, i) => i).filter(i => !isLL(i));
  const isSolvedIdx = (st, idxs) => idxs.every(i => st[i] === SOLVED[i]);
  const allSolved = st => { const n = normalize(st); return n.every((c, i) => c === SOLVED[i]); };
  const f2lSolved = st => isSolvedIdx(normalize(st), F2L_IDX);
  const ollSolved = st => { const n = normalize(st); return isSolvedIdx(n, F2L_IDX) && ST.every((s, i) => s.f !== 'U' || n[i] === 'U'); };

  const AUF = ['', 'U', 'U2', "U'"];
  // ¿«alg» resuelve el caso (estado) con AUF antes y después?
  function solves(caseState, alg, goal) {
    const test = goal === 'PLL' ? allSolved : goal === 'OLL' ? ollSolved : f2lSolved;
    for (const a of AUF) {
      const s1 = apply(caseState, a);
      let s2; try { s2 = apply(s1, alg); } catch (e) { return { ok: false, err: e.message }; }
      for (const b of AUF) if (test(apply(s2, b))) return { ok: true, pre: a, post: b };
    }
    return { ok: false };
  }
  const caseOf = refAlg => apply(SOLVED, invert(refAlg));

  root.Cube = { ST, SOLVED, PERM, parse, fmt, apply, invert, simplify, normalize, solves, caseOf, allSolved, f2lSolved, ollSolved, CENTER, AUF, isLL };
})(typeof window !== 'undefined' ? window : globalThis);
