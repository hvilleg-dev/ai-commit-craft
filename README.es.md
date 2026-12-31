# ai-commit-craft

[English](README.md) · **Español**

> Sugiere mensajes de commit con formato [Conventional Commits](https://www.conventionalcommits.org/es/) a partir de los archivos que cambiaste en git: el tipo (`feat`, `fix`, `docs`, `test`, `ci`, `build`, `refactor`, `chore`), un ámbito sacado de tus carpetas y un asunto que nombra los archivos. Corre en tu equipo, sin dependencias y sin enviar nada.

[![CI](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/ci.yml/badge.svg)](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/ci.yml)
[![CodeQL](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/codeql.yml/badge.svg)](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/codeql.yml)
[![npm](https://img.shields.io/npm/v/ai-commit-craft.svg)](https://www.npmjs.com/package/ai-commit-craft)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-blue.svg)](LICENSE)
![Dependencias: 0](https://img.shields.io/badge/dependencias-0-brightgreen.svg)

<p align="center">
  <img src="docs/assets/demo.svg" alt="ai-commit-craft mostrando dos archivos preparados en src/auth y sugiriendo feat(auth): add login.js and session.js" width="760">
</p>

<sub>Salida real para dos archivos nuevos preparados en <code>src/auth</code>.</sub>

## Qué hace

Escribir `feat(auth): add login and session` en vez de `cambios` toma unos segundos, pero esos segundos se suman, y un historial ordenado facilita los changelogs y las revisiones. ai-commit-craft mira lo que tocaste y te da tres buenos puntos de partida:

- **Primero lo preparado:** usa los archivos que agregaste con `git add`. Si no hay nada preparado, usa todos los cambios, incluidos los archivos nuevos, y te recuerda prepararlos.
- **El tipo correcto:** solo documentación → `docs`, solo pruebas → `test`, solo workflows → `ci`, solo manifiestos y lockfiles → `build(deps)`, código nuevo → `feat`, código editado → `fix`, renombrados y borrados → `refactor`.
- **Un ámbito real:** la carpeta que comparten tus cambios (`src/auth/*` → `auth`), o el nombre del archivo si es uno solo.
- **Un asunto real:** `add login.js and session.js`, `rename exec.js to run.js`, `update 5 files`… en menos de 72 caracteres.
- **Listo para pegar:** muestra el comando `git commit -m "…"`. Nunca hace el commit por ti.

Las sugerencias salen de la lista de archivos, no de leer tu código, así que revísalas antes de hacer el commit, sobre todo para elegir entre `feat` y `fix`. Los mensajes salen en inglés, como pide la convención.

## Inicio rápido

```bash
git add src/auth
npx ai-commit-craft
```

O instálalo una vez: `npm install -g ai-commit-craft`, y luego ejecuta `ai-commit-craft` en cualquier repositorio.

| Opción | Qué hace |
|---|---|
| `--json` | Muestra los archivos y sugerencias en JSON, para scripts y extensiones de editor. |
| `--help` / `--version` | Ayuda y versión. |

Códigos de salida: `0` todo bien (también si no hay nada que commitear), `1` no es un repositorio git, `2` opción desconocida.

> En npm está la versión 1.0.1, que da mensajes genéricos. Hasta la próxima versión en npm, usa esta desde GitHub: `npx github:hvilleg-dev/ai-commit-craft`.

## Desde código

```js
const { getChanges, suggestCommits } = require('ai-commit-craft');

const { files } = getChanges(process.cwd());
console.log(suggestCommits(files));
// [ 'feat(auth): add login.js and session.js', 'chore(auth): …', 'refactor(auth): …' ]
```

## Desarrollo

```bash
npm test   # node:test, con pruebas de punta a punta en repositorios git temporales
```

CI corre en Linux, Windows y macOS con Node.js 20, 22 y 24. Cómo funcionan las reglas: [docs/architecture.md](docs/architecture.md).

## Contribuir

Se agradecen reglas nuevas para tipos de archivo. Mira [CONTRIBUTING.es.md](CONTRIBUTING.es.md), el [código de conducta](CODE_OF_CONDUCT.es.md) y la [política de seguridad](SECURITY.es.md).

## Licencia

[MIT](LICENSE) © Harold Villegas
