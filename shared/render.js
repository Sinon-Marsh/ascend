/* Ascend · imágenes de casos (SVG) y scrambles sin rotaciones. Requiere cube.js */
(function (root) {
  'use strict';
  const C = root.Cube, { ST, SOLVED, CENTER } = C;
  const IDX = {}; ST.forEach((s, i) => { IDX[s.f + s.cub.join(',')] = i; });
  const at = (f, x, y, z) => IDX[f + [x, y, z].join(',')];

  // ---------- scrambles: quita rotaciones, capas anchas y cortes ----------
  const SLICE = { M: [['R', 1], ['L', 3], ['x', 3]], E: [['U', 1], ['D', 3], ['y', 3]], S: [['F', 3], ['B', 1], ['z', 1]],
    r: [['L', 1], ['x', 1]], l: [['R', 1], ['x', 3]], u: [['D', 1], ['y', 1]], d: [['U', 1], ['y', 3]], f: [['B', 1], ['z', 1]], b: [['F', 1], ['z', 3]] };
  function faceTurns(alg) {
    let orient = SOLVED.slice(); const out = [];
    const rotate = (m, n) => { for (let k = 0; k < n; k++) orient = C.apply(orient, m); };
    const turn = (m, n) => { const phys = orient[CENTER[m]]; out.push({ m: phys, n }); };
    for (const seg of String(alg).split('|')) { orient = SOLVED.slice(); for (const { m, n } of C.parse(seg)) {
      if ('xyz'.includes(m)) rotate(m, n);
      else if (SLICE[m]) for (let k = 0; k < n; k++) for (const [mm, nn] of SLICE[m]) { if ('xyz'.includes(mm)) rotate(mm, nn); else turn(mm, nn); }
      else turn(m, n);
    } }
    return C.simplify(C.fmt(out));
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // scramble que deja el caso: prefijo opcional (para desordenar la última capa) + inverso de un algoritmo + AUF
  // goal = set del caso; ref = algoritmo de referencia (respaldo si «alg» no produce el caso)
  function scramble(alg, prefix, ref, goal) {
    const make = a => faceTurns((prefix ? C.invert(prefix) + ' | ' + pick(C.AUF) + ' ' : '') + C.invert(a) + ' | ' + pick(C.AUF));
    let s = make(alg);
    if (ref && goal && !C.solves(C.apply(SOLVED, s), ref, goal).ok) s = make(ref);
    return s;
  }

  // ---------- colores (neutros: no dependen de blanco/amarillo) ----------
  const PAL = {
    top: 'var(--c-top, #E8C872)', off: 'var(--c-off, #2B2B33)', line: 'var(--c-line, #0E0E12)',
    side: { F: 'var(--c-f, #5FB38A)', R: 'var(--c-r, #E06C6C)', B: 'var(--c-b, #5B8DEF)', L: 'var(--c-l, #F0A35E)' },
    base: 'var(--c-base, #8A8A96)'
  };

  // ---------- OLL / PLL: vista superior ----------
  function topView(st, mode) {
    const S = 20, G = 2, O = 14; // sticker, separación, margen lateral
    const W = O * 2 + S * 3 + G * 2 + 8;
    let svg = `<svg viewBox="0 0 ${W} ${W}" xmlns="http://www.w3.org/2000/svg" class="cimg">`;
    const col = c => mode === 'OLL' ? (c === 'U' ? PAL.top : PAL.off) : (c === 'U' ? PAL.top : (PAL.side[c] || PAL.off));
    const x0 = O + 4, y0 = O + 4;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const i = at('U', c - 1, 1, r - 1);
      svg += `<rect x="${x0 + c * (S + G)}" y="${y0 + r * (S + G)}" width="${S}" height="${S}" rx="3.5" fill="${col(st[i])}"/>`;
    }
    const T = 6; // grosor de stickers laterales
    for (let k = 0; k < 3; k++) {
      const p = x0 + k * (S + G);
      const b = st[at('B', k - 1, 1, -1)], f = st[at('F', k - 1, 1, 1)], l = st[at('L', -1, 1, k - 1)], rr = st[at('R', 1, 1, k - 1)];
      const sc = c => mode === 'OLL' ? (c === 'U' ? PAL.top : 'transparent') : (PAL.side[c] || PAL.off);
      svg += `<rect x="${p}" y="${y0 - T - 3}" width="${S}" height="${T}" rx="2" fill="${sc(b)}"/>`;
      svg += `<rect x="${p}" y="${y0 + 3 * S + 2 * G + 3}" width="${S}" height="${T}" rx="2" fill="${sc(f)}"/>`;
      svg += `<rect x="${x0 - T - 3}" y="${p}" width="${T}" height="${S}" rx="2" fill="${sc(l)}"/>`;
      svg += `<rect x="${x0 + 3 * S + 2 * G + 3}" y="${p}" width="${T}" height="${S}" rx="2" fill="${sc(rr)}"/>`;
    }
    if (mode === 'PLL') svg += arrows(st, x0, y0, S, G);
    return svg + '</svg>';
  }
  // flechas: de dónde está cada pieza a dónde debe ir
  function arrows(st, x0, y0, S, G) {
    const cen = (c, r) => [x0 + c * (S + G) + S / 2, y0 + r * (S + G) + S / 2];
    const pos = []; for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) if (x || z) pos.push([x, z]);
    const colorsAt = ([x, z]) => ST.map((s, i) => i).filter(i => ST[i].cub[0] === x && ST[i].cub[1] === 1 && ST[i].cub[2] === z && ST[i].f !== 'U').map(i => st[i]);
    const home = ([x, z]) => ST.map((s, i) => i).filter(i => ST[i].cub[0] === x && ST[i].cub[1] === 1 && ST[i].cub[2] === z && ST[i].f !== 'U').map(i => SOLVED[i]);
    let out = '<g stroke="var(--c-arrow,#17171C)" stroke-width="2.4" stroke-linecap="round" fill="none">';
    const done = new Set();
    for (const p of pos) {
      const cols = colorsAt(p).slice().sort().join('');
      const dest = pos.find(q => home(q).slice().sort().join('') === cols);
      if (!dest || (dest[0] === p[0] && dest[1] === p[1])) continue;
      const k = [p, dest].map(v => v.join()).sort().join('|');
      const twoWay = colorsAt(dest).slice().sort().join('') === home(p).slice().sort().join('');
      if (twoWay && done.has(k)) continue; done.add(k);
      let [ax, ay] = cen(p[0] + 1, p[1] + 1), [bx, by] = cen(dest[0] + 1, dest[1] + 1);
      const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, sh = 6;
      ax += ux * sh; ay += uy * sh; bx -= ux * sh; by -= uy * sh;
      out += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}"/>`;
      const head = (x, y, vx, vy) => `<path d="M${x - vx * 5 - vy * 3.5},${y - vy * 5 + vx * 3.5} L${x},${y} L${x - vx * 5 + vy * 3.5},${y - vy * 5 - vx * 3.5}"/>`;
      out += head(bx, by, ux, uy); if (twoWay) out += head(ax, ay, -ux, -uy);
    }
    return out + '</g>';
  }

  // ---------- F2L: vista isométrica (U, F, R) ----------
  function iso(st) {
    const k = 17;
    const P = (x, y, z) => [(x - z) * 0.866 * k, (x + z) * 0.5 * k - y * k];
    const pairC = ['D', 'F', 'R'];
    const isPair = cub => { const idx = ST.map((s, i) => i).filter(i => ST[i].cub.join() === cub.join()); const cs = idx.map(i => st[i]).sort().join(''); return cs === 'DFR' || cs === 'FR'; };
    const fill = (i) => {
      const c = st[i], cub = ST[i].cub;
      if (isPair(cub)) return c === 'D' ? 'var(--c-d,#F4F1EA)' : PAL.side[c];
      const cs = ST.map((q, j) => j).filter(j => ST[j].cub.join() === cub.join()).map(j => st[j]);
      if (cub[1] === 1 || cs.includes('U')) return PAL.off; // piezas de la última capa: no importan
      return c === 'D' ? 'var(--c-d2,#6B6B75)' : PAL.side[c] ? 'color-mix(in srgb,' + PAL.side[c] + ' 45%, #22222a)' : PAL.off;
    };
    const quads = [];
    ST.forEach((s, i) => {
      const [x, y, z] = s.cub, n = s.n;
      if (!((n[1] === 1) || (n[2] === 1) || (n[0] === 1))) return;
      const g = 0.46, c = [x + n[0] * 0.5, y + n[1] * 0.5, z + n[2] * 0.5];
      const ax = [0, 1, 2].filter(a => n[a] === 0);
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = c.slice(); p[ax[0]] += a * g; p[ax[1]] += b * g; return P(...p); });
      quads.push(`<path d="M${corners.map(p => p.map(v => v.toFixed(1)).join(',')).join(' L')} Z" fill="${fill(i)}" stroke="${PAL.line}" stroke-width="1" stroke-linejoin="round"/>`);
    });
    const r = 3.1 * k; return `<svg viewBox="${-r} ${-r * 1.08} ${2 * r} ${2 * r * 1.02}" xmlns="http://www.w3.org/2000/svg" class="cimg">${quads.join('')}</svg>`;
  }

  const cache = new Map();
  function caseSvg(c) {
    if (cache.has(c.id)) return cache.get(c.id);
    const st = C.normalize(C.caseOf(c.ref));
    const svg = c.set === 'F2L' ? iso(st) : topView(st, c.set);
    cache.set(c.id, svg); return svg;
  }
  root.Render = { caseSvg, scramble, faceTurns, iso, topView };
})(typeof window !== 'undefined' ? window : globalThis);
