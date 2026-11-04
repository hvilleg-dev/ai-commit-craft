# 🛠️ ai-commit-craft

> **AI-Augmented Conventional Commit Assistant for High-Velocity Engineering Teams.**

[![CI](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/ci.yml/badge.svg)](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/ci.yml)
[![CodeQL](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/codeql.yml/badge.svg)](https://github.com/hvilleg-dev/ai-commit-craft/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-green.svg)](https://nodejs.org/)

`ai-commit-craft` inspects your git workspace, parses modified and staged files, analyzes code diffs, and synthesizes standardized [Conventional Commit](https://www.conventionalcommits.org/) messages instantly.

---

## ⚡ Quick Start (No Installation Needed)

Run directly in any git repository via `npx`:

```bash
npx ai-commit-craft
```

Or install globally:

```bash
npm install -g ai-commit-craft
ai-commit-craft
```

---

## 🎯 Key Features

- 🔍 **Diff & Scope Awareness:** Differentiates between core runtime changes, test updates, documentation, and CI configurations.
- 📐 **Strict Conventional Standards:** Generates standard scopes (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `ci:`).
- 🚀 **Zero Heavy Dependencies:** Instant startup time (<100ms execution).
- 🤖 **Extensible:** Supports heuristic synthesis out of the box with optional LLM reasoning bridges.

---

## 💻 Example Output

```text
✨ [ai-commit-craft] AI-Augmented Conventional Commit Assistant

🔍 Detected 2 changed file(s):
   - [M] docs/03_ARCHITECTURE.md
   - [M] README.md

💡 Suggested Semantic Commits:

  1. docs(core): update documentation and project specifications
  2. docs: enhance guides and README architecture overviews

🚀 To commit with suggestion #1, execute:
   git commit -m "docs(core): update documentation and project specifications"
```

---

## 🧪 Testing

```bash
npm test
```

---

## 📄 License

[MIT](LICENSE) © [Harold Villegas](https://github.com/hvilleg-dev)

## 📞 Contact & Connect

- **GitHub:** [@hvilleg-dev](https://github.com/hvilleg-dev)
- **LinkedIn:** [Harold Villegas](https://www.linkedin.com/in/harold-villegas/)
- **Email:** [hvilleg@gmail.com](mailto:hvilleg@gmail.com)
- **Portfolio:** https://github.com/hvilleg-dev

Questions, feedback, or collaboration ideas? Reach out! ✨
