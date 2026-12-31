# Contributing to ai-commit-craft

**English** · [Español](CONTRIBUTING.es.md)

Thanks for helping. Small, focused pull requests are easiest to review.

```bash
git clone https://github.com/hvilleg-dev/ai-commit-craft.git
cd ai-commit-craft
npm test
node bin/ai-commit-craft.js
```

There is nothing to install. You need Node.js 20 or newer and git.

1. Create a branch: `git checkout -b feat/new-rule`.
2. Add a test in `tests/suggest.test.js` with the files and the message you expect.
3. Run `npm test`.
4. Use [Conventional Commits](https://www.conventionalcommits.org/) (this tool can help).
5. Open a pull request against `master`. CI runs on Linux, Windows and macOS with Node.js 20, 22 and 24.

Please keep the project free of dependencies.
