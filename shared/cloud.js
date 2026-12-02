/* Ascend · conexión con Supabase (requiere vendor/supabase.js). La llave publicable es pública por diseño:
   lo que cada quien puede leer o escribir lo deciden las reglas de seguridad (RLS) de la base de datos. */
(function (root) {
  'use strict';
  const URL = 'https://ywfhywktxionkutycafd.supabase.co';
  const KEY = 'sb_publishable_VB76GrRGOUOiEgrFoJ6vZg_eDVYl_EA';
  const make = (storageKey, persist = true) => root.supabase.createClient(URL, KEY, { auth: { persistSession: persist, autoRefreshToken: persist, detectSessionInUrl: false, storageKey } });
  // los alumnos entran con usuario; por dentro es un correo que nunca recibe mensajes
  const cleanUser = u => String(u || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9._-]/g, '');
  const loginEmail = u => String(u).includes('@') ? String(u).trim().toLowerCase() : cleanUser(u) + '@alumnos.ascend';
  const authErr = e => { const m = (e && (e.message || e.msg || e.code)) || ''; return /invalid login|invalid_credentials/i.test(m) ? 'Usuario o contraseña incorrectos.' : /already registered|already exists|user_already/i.test(m) ? 'Ese usuario ya existe.' : /password.*(6|short|weak)/i.test(m) ? 'La contraseña debe tener al menos 6 caracteres.' : /fetch|network|load failed/i.test(m) ? 'Sin conexión. Intenta de nuevo cuando haya internet.' : (m || 'Algo salió mal.'); };
  root.Cloud = { URL, KEY, make, cleanUser, loginEmail, authErr };
})(window);
