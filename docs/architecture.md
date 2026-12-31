# Architecture

[README](../README.md)

```mermaid
graph LR
    A["git status --porcelain -z"] --> B["Changes: staged first, else all"]
    B --> C["Classify each file"]
    C --> D["Pick type"]
    C --> E["Pick scope"]
    B --> F["Write subject"]
    D & E & F --> G["3 suggestions"]
```

1. **Changes** (`getChanges`): runs `git status --porcelain=v1 -z` with `execFileSync` (no shell) and keeps the staged files. If nothing is staged, it keeps every change, untracked files included. Renames keep their old name.
2. **Classify** (`classify`): each path becomes `docs`, `test`, `ci`, `deps`, `config` or `src`, from its folder, extension and file name.
3. **Type:** if every file has the same kind, that kind decides (`docs`, `test`, `ci`, `build` for deps, `chore` for config). Otherwise only source files count. All renamed or deleted → `refactor`. At least half new → `feat`. Else `fix`.
4. **Scope** (`scopeOf`): the first folder the files share, skipping generic ones (`src`, `lib`, `app`, `packages`…). With one file and no folder, the file name. Mixed folders → no scope.
5. **Subject:** `add`, `remove`, `rename … to …` or `update`, followed by up to two file names, or a count when that would be too long. The full message stays under 72 characters.
6. **Alternatives:** the same subject with the next most likely types, so you can pick.

The rules only use file names and statuses. They never read file contents, so nothing about your code leaves the process.
