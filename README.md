# Ascend · by Sinon

Entrenador de CFOP 3x3 (F2L, OLL y PLL) para un alumno, con panel de coach.

- **Ascend** (`/app/`): la app del alumno. Practica solo los casos que su coach le desbloqueó, elige su algoritmo entre las opciones de clase, repaso espaciado y rangos Iron → Bronze → Silver → Gold → Platinum → Diamond → Ascendant → Radiant, con emblemas celestiales.
- **Génesis** (`/coach/`): el panel del coach. Desbloquea casos, escribe soluciones (cada una se verifica en un simulador antes de guardarse), deja notas y mensajes, y revisa las estadísticas del alumno.

Las dos apps se instalan en el teléfono (PWA) y funcionan sin internet. Los datos viven en un repositorio privado aparte:

| Archivo | Lo escribe | Contenido |
|---|---|---|
| `coach.json` | Génesis | Casos desbloqueados, opciones de algoritmo, notas, mensaje y apodo |
| `progress.json` | Ascend | Algoritmo elegido, nivel de repaso e intentos por caso |

Cada app escribe solo su archivo, así nunca se pisan cambios. El historial de Git del repo de datos es el registro completo.

## Para publicar una versión nueva

Subir `APP_VERSION` en `app/index.html` y `coach/index.html`, y `VERSION` en `sw.js`. Todo archivo nuevo va en la lista `SHELL` de `sw.js`.

## Herramientas

- `tools/refs.js`: algoritmos de referencia que definen los 119 casos.
- `tools/build-cases.js`: verifica cada referencia en el simulador (`shared/cube.js`), comprueba que no haya casos repetidos y genera `data/cases.json`.

Fuentes: Geist y Geist Mono (SIL Open Font License), vía Fontsource.
