# ai-commit-craft

**English** · [Español](README.es.md)

> Suggests [Conventional Commit](https://www.conventionalcommits.org/) messages from the files you changed in git: the type (`feat`, `fix`, `docs`, `test`, `ci`, `build`, `refactor`, `chore`), a scope from your folders and a subject that names the files. Runs locally, no dependencies, nothing sent anywhere.

[![CI](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/ci.yml/badge.svg)](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/ci.yml)
[![CodeQL](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/codeql.yml/badge.svg)](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/codeql.yml)
[![npm](https://img.shields.io/npm/v/ai-commit-craft.svg)](https://www.npmjs.com/package/ai-commit-craft)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen.svg)

<p align="center">
  <img src="docs/assets/demo.svg" alt="ai-commit-craft listing two staged files in src/auth and suggesting feat(auth): add login.js and session.js" width="760">
</p>

<sub>Real output for two new files staged in <code>src/auth</code>.</sub>

## What it does

Writing `feat(auth): add login and session` instead of `changes` takes a few seconds, but those seconds add up, and a clean history makes changelogs and reviews easier. ai-commit-craft looks at what you touched and gives you three good starting points:

- **Staged first:** it uses the files you staged with `git add`. If nothing is staged, it uses every change, new files included, and reminds you to stage them.
- **The right type:** only docs → `docs`, only tests → `test`, only workflows → `ci`, only lockfiles and manifests → `build(deps)`, new source files → `feat`, edited source → `fix`, renames and deletions → `refactor`.
- **A real scope:** the folder your changes share (`src/auth/*` → `auth`), or the file name for a single file.
- **A real subject:** `add login.js and session.js`, `rename exec.js to run.js`, `update 5 files`… under 72 characters.
- **Ready to paste:** it prints the `git commit -m "…"` command. It never commits for you.

The suggestions come from the file list, not from reading your code, so read them before you commit, especially to choose between `feat` and `fix`.

## Quick start

```bash
git add src/auth
npx ai-commit-craft
```

Or install it once: `npm install -g ai-commit-craft`, then run `ai-commit-craft` in any repository.

| Option | What it does |
|---|---|
| `--json` | Prints the files and suggestions as JSON, for scripts and editor plugins. |
| `--help` / `--version` | Help and version. |

Exit codes: `0` success (also when there is nothing to commit), `1` not a git repository, `2` unknown option.

> npm has version 1.0.1, which gives generic messages. Until the next npm release, run this version from GitHub: `npx github:hvilleg-dev/ai-commit-craft`.

## Use it from code

```js
const { getChanges, suggestCommits } = require('ai-commit-craft');

const { files } = getChanges(process.cwd());
console.log(suggestCommits(files));
// [ 'feat(auth): add login.js and session.js', 'chore(auth): …', 'refactor(auth): …' ]
```

## Development

```bash
npm test   # node:test, including end-to-end runs in temporary git repositories
```

CI runs on Linux, Windows and macOS with Node.js 20, 22 and 24. How the rules work: [docs/architecture.md](docs/architecture.md).

## Contributing

New rules for file types are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md) and the [security policy](SECURITY.md).

## License

[MIT](LICENSE) © Harold Villegas
