# Security

**English** · [Español](SECURITY.es.md)

Please report security problems privately through [GitHub security advisories](https://github.com/hvilleg-dev/ai-commit-craft/security/advisories/new), not in public issues. Include what you ran, your operating system and your Node.js version.

ai-commit-craft only runs `git status` in the current folder, without a shell, and prints suggestions. It never commits, never reads file contents, makes no network calls and has no dependencies.
