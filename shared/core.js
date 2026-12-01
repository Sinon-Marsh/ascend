/* Ascend · lógica compartida: GitHub, días, repaso espaciado, rangos y estadísticas */
(function (root) {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
  const dayDate = n => new Date(n * 86400000 + new Date().getTimezoneOffset() * 60000);
  const fmtMs = ms => ms == null || !isFinite(ms) ? '—' : ms >= 60000 ? Math.floor(ms / 60000) + ':' + ((ms % 60000) / 1000).toFixed(2).padStart(5, '0') : (ms / 1000).toFixed(2);

  // ---------- GitHub Contents API ----------
  const b64enc = str => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const b64dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
  function gh(cfg) {
    const api = (path, opt = {}) => fetch('https://api.github.com/repos/' + cfg.repo + '/contents/' + path, { ...opt, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opt.headers || {}) } });
    return {
      async get(path) {
        const r = await api(path); if (r.status === 404) return { sha: null, data: null }; if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json(); let text;
        if (j.encoding === 'base64' && j.content) text = b64dec(j.content);
        else text = await (await api(path, { headers: { Accept: 'application/vnd.github.raw+json' } })).text();
        return { sha: j.sha, data: JSON.parse(text) };
      },
      async put(path, obj, sha, msg) {
        const r = await api(path, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: msg, content: b64enc(JSON.stringify(obj, null, 1)), ...(sha ? { sha } : {}) }) });
        if (r.status === 409 || r.status === 422) throw Object.assign(new Error('conflict'), { conflict: true });
        if (!r.ok) throw new Error('HTTP ' + r.status); return (await r.json()).content.sha;
      }
    };
  }
  const syncErr = e => { const m = e.message || ''; return m === 'HTTP 401' ? 'El token no es válido o ya venció.' : m === 'HTTP 403' ? 'El token no tiene permiso para ese repositorio.' : m === 'HTTP 404' ? 'No encuentro el repositorio: revisa el nombre y que el token tenga acceso.' : /fetch|network|load failed/i.test(m) ? 'Sin conexión: se sincroniza cuando vuelva la señal.' : 'No se pudo sincronizar (' + m + ').'; };

  // ---------- repaso espaciado ----------
  const IV = [0, 1, 2, 4, 8, 16];
  const MASTER = 4;
  // aplica una calificación; solo el primer intento del día (sin ver el algoritmo) mueve el nivel
  function grade(u, g, peeked) {
    const d = today();
    const firstToday = !(u.r || []).some(x => x.d === d && !x.pk); // llamar ANTES de guardar el intento
    if (peeked || !firstToday) return;
    let lv = u.lv || 0;
    if (g === 'ok') lv = Math.min(lv + 1, IV.length - 1);
    else if (g === 'err') lv = 0;
    u.lv = lv; u.due = d + (g === 'ok' ? IV[lv] : 1);
  }
  const status = (on, u) => !on ? 'locked' : (u && (u.lv || 0) >= MASTER) ? 'master' : (u && ((u.r && u.r.length) || u.lv)) ? 'learning' : 'new';
  const STATUS_TXT = { locked: 'Bloqueado', new: 'Nuevo', learning: 'Aprendiendo', master: 'Dominado' };

  // ---------- rangos ----------
  // 8 rangos; del Iron al Ascendant con niveles I-III. Cada uno con su color (variables --t0…--t7 en ui.css).
  const TIERS = ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Radiant'];
  const MINS = [0, 8, 16, 26, 36, 48, 62, 78, 95, 114, 134, 155, 178, 202, 228, 256, 285, 316, 350, 386, 424, 470];
  const RANKS = MINS.map((min, i) => { const tier = Math.min(Math.floor(i / 3), 7); return { n: tier === 7 ? 'Radiant' : TIERS[tier] + ' ' + ['I', 'II', 'III'][i % 3], min, tier, sub: tier === 7 ? 0 : i % 3 + 1 }; });
  const XP_MAX = 119 * (IV.length - 1);
  const tierColor = t => `var(--t${t})`;
  function rankOf(xp) {
    let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1].min) i++;
    const cur = RANKS[i], next = RANKS[i + 1];
    return { ...cur, i, color: tierColor(cur.tier), next, pct: next ? (xp - cur.min) / (next.min - cur.min) : 1, toNext: next ? next.min - xp : 0 };
  }
  // emblemas celestiales: cada rango suma halo, alas, gema o rayos, en el color del rango
  function emblem(tier, size = 64, sub = 0) {
    const g = tierColor(tier);
    const wing = (dir, k) => `<path d="M${32 + dir * 9},${30 - k * 6} C${32 + dir * (20 + k * 5)},${22 - k * 9} ${32 + dir * (27 + k * 3)},${30 - k * 4} ${32 + dir * (29 + k * 2)},${36 - k * 2} C${32 + dir * 22},${33 - k * 3} ${32 + dir * 15},${34 - k * 3} ${32 + dir * 9},${36 - k * 4} Z" fill="${g}" opacity="${0.95 - k * 0.22}"/>`;
    let w = '';
    const pairs = [0, 0, 1, 2, 3, 3, 3, 3][tier];
    for (let k = 0; k < pairs; k++) w += wing(-1, k) + wing(1, k);
    let rays = '';
    if (tier === 7) for (let a = 0; a < 12; a++) { const t = a * Math.PI / 6; rays += `<line x1="${32 + Math.cos(t) * 23}" y1="${34 + Math.sin(t) * 23}" x2="${32 + Math.cos(t) * 30}" y2="${34 + Math.sin(t) * 30}" stroke="${g}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`; }
    const halo = tier >= 1 ? `<ellipse cx="32" cy="13" rx="${8 + Math.min(tier, 5)}" ry="2.6" fill="none" stroke="${g}" stroke-width="2.2"/>` : '';
    const halo2 = tier >= 6 ? `<ellipse cx="32" cy="7.5" rx="7" ry="2" fill="none" stroke="${g}" stroke-width="1.6" opacity=".6"/>` : '';
    const body = tier >= 1 ? `<path d="M32 21 L42 38 L32 52 L22 38 Z" fill="${g}" fill-opacity="${tier >= 5 ? .22 : .1}"/>` : '';
    const gem = tier >= 5 ? `<path d="M32 30 L36 37 L32 44 L28 37 Z" fill="${g}"/>` : tier >= 3 ? `<path d="M22 38 H42" stroke="${g}" stroke-width="1.4" opacity=".7"/>` : '';
    const up = tier === 6 ? `<path d="M27 58 L32 54 L37 58" fill="none" stroke="${g}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : '';
    const pips = sub ? Array.from({ length: sub }, (_, k) => `<circle cx="${32 + (k - (sub - 1) / 2) * 6}" cy="${tier === 6 ? 62 : 58}" r="1.8" fill="${g}"/>`).join('') : '';
    return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" class="emblem">${rays}${w}${body}<path d="M32 21 L42 38 L32 52 L22 38 Z" fill="none" stroke="${g}" stroke-width="2.4" stroke-linejoin="round"/>${gem}${halo2}${halo}${up}${pips}</svg>`;
  }

  // ---------- estadísticas ----------
  function stats(u) {
    const r = (u && u.r) || []; const valid = r.filter(x => x.ms > 0 && x.g !== 'err');
    const avgN = n => { const s = valid.slice(-n); if (s.length < Math.min(n, 3)) return null; const ms = s.map(x => x.ms).sort((a, b) => a - b); const cut = s.length >= 5 ? 1 : 0; const m = ms.slice(cut, ms.length - cut); return m.reduce((a, b) => a + b, 0) / m.length; };
    const last = r.slice(-20);
    return { n: r.length, best: valid.length ? Math.min(...valid.map(x => x.ms)) : null, ao5: avgN(5), ao12: avgN(12),
      err: last.length ? last.filter(x => x.g === 'err').length / last.length : 0, lastD: r.length ? r[r.length - 1].d : null };
  }
  function streak(days) {
    const set = new Set(days); let d = today(); if (!set.has(d)) d--; let n = 0; while (set.has(d)) { n++; d--; } return n;
  }

  root.Core = { $, esc, today, dayDate, fmtMs, gh, syncErr, IV, MASTER, grade, status, STATUS_TXT, RANKS, TIERS, XP_MAX, rankOf, emblem, tierColor, stats, streak };
})(window);
