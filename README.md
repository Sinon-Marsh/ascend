# Ascend · by Sinon

Entrenador de CFOP 3x3 (F2L, OLL y PLL) para un alumno, con panel de coach.

- **Ascend** (`/app/`): la app del alumno. Practica solo los casos que su coach le desbloqueó, elige su algoritmo entre las opciones de clase, repaso espaciado y rangos Iron → Bronze → Silver → Gold → Platinum → Diamond → Ascendant → Radiant, con emblemas celestiales.
- **Génesis** (`/coach/`): el panel del coach. Desbloquea casos, escribe soluciones (cada una se verifica en un simulador antes de guardarse), deja notas y mensajes, y revisa las estadísticas del alumno.

Las dos apps se instalan en el teléfono (PWA) y funcionan sin internet. Los datos viven en **Supabase** (proyecto `ascend`):

- El coach entra a Génesis con su correo. La primera cuenta creada queda como coach (`claim_coach`).
- El coach crea la cuenta del alumno desde Génesis (usuario + contraseña, sin correo real) y puede cambiarle la contraseña.
- Reglas de seguridad (RLS): el alumno lee su configuración y escribe solo su progreso; el coach lee todo lo de sus alumnos y escribe su configuración. Ver `supabase/schema.sql`.
- Si el coach entra a Ascend con su correo, la app abre en **modo prueba** con los casos de su alumno y no envía nada.

| Tabla | La escribe | Contenido |
|---|---|---|
| `case_config`, `messages`, `students` | Génesis | Casos desbloqueados, opciones, notas, mensaje, apodo |
| `progress`, `attempts`, `student_prefs` | Ascend | Algoritmo elegido, nivel de repaso, cada intento, preferencias |

## Para publicar una versión nueva

Subir `APP_VERSION` en `app/index.html` y `coach/index.html`, y `VERSION` en `sw.js`. Todo archivo nuevo va en la lista `SHELL` de `sw.js`.

## Herramientas

- `tools/refs.js`: algoritmos de referencia que definen los 119 casos.
- `tools/common.js`, `tools/build-common.js` y `tools/search-f2l.js`: algoritmos comunes por caso (campo `sug`), cada uno verificado en el simulador.
- `tools/build-cases.js`: verifica cada referencia en el simulador (`shared/cube.js`), comprueba que no haya casos repetidos y genera `data/cases.json`.

Fuentes: Geist y Geist Mono (SIL Open Font License), vía Fontsource. Cliente de Supabase: `@supabase/supabase-js` (MIT), en `shared/vendor/`.
