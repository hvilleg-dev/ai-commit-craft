# Changelog

## [1.1.0] - 2026-12-31

### Changed

- Suggestions now come from the files you changed. The type comes from the kind of files: docs, test, ci, build(deps), chore, or feat, fix and refactor for source. The scope comes from their shared folder, and the subject names the files, for example `feat(auth): add login.js and session.js`. Before, every change in source got the same three generic messages.
- Uses the staged files when there are any, otherwise every change including new files. Before, it could show the diff of the previous commit (`git diff HEAD~1`).
- Runs git without a shell, and handles renames and file names with spaces.
- Requires Node.js 20 or newer.

### Added

- `--json`, `--help` and `--version`.
- README in English and Spanish, security policy, code of conduct, contributing guides.

### Removed

- The automatic npm release workflow. Releases to npm are done by hand.

## [1.0.1] - 2026-12-31

### Changed

- npm package now ships only the command, the source, README, LICENSE and this changelog (no CI files, tests or docs).
- package.json now links to the repository, issues and homepage.
- CI now runs on `master`, the default branch.

## [1.0.0] - 2026-11-04

- First release.
