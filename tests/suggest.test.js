'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { suggestCommits, classify, scopeOf, parsePorcelain, analyzeChangesHeuristic } = require('../src/index');

const f = (status, file, from) => (from ? { status, file, from } : { status, file });

test('classifies files', () => {
  assert.equal(classify('README.md'), 'docs');
  assert.equal(classify('docs/guide/intro.html'), 'docs');
  assert.equal(classify('src/parser.test.ts'), 'test');
  assert.equal(classify('tests/test_api.py'), 'test');
  assert.equal(classify('.github/workflows/ci.yml'), 'ci');
  assert.equal(classify('package-lock.json'), 'deps');
  assert.equal(classify('requirements.txt'), 'deps');
  assert.equal(classify('.gitignore'), 'config');
  assert.equal(classify('tsconfig.build.json'), 'config');
  assert.equal(classify('src/server.ts'), 'src');
  assert.equal(classify('src\\win\\path.js'), 'src');
});

test('docs only', () => {
  assert.deepEqual(suggestCommits([f('M', 'README.md')]), ['docs(readme): update README.md', 'chore(readme): update README.md']);
  assert.equal(suggestCommits([f('M', 'README.md'), f('M', 'docs/setup.md')])[0], 'docs: update documentation');
});

test('tests, CI, dependencies and config only', () => {
  assert.equal(suggestCommits([f('A', 'tests/parser.test.js')])[0], 'test(parser-test): add parser.test.js');
  assert.equal(suggestCommits([f('M', '.github/workflows/ci.yml'), f('A', '.github/workflows/release.yml')])[0], 'ci: update CI workflows');
  assert.equal(suggestCommits([f('M', 'package.json'), f('M', 'package-lock.json')])[0], 'build(deps): update dependencies');
  assert.equal(suggestCommits([f('M', '.gitignore')])[0], 'chore(gitignore): update .gitignore');
});

test('new source files suggest feat, with the folder as scope', () => {
  const out = suggestCommits([f('A', 'src/auth/login.ts'), f('A', 'src/auth/session.ts'), f('M', 'README.md')]);
  assert.deepEqual(out, ['feat(auth): add login.ts and session.ts', 'chore(auth): add login.ts and session.ts', 'refactor(auth): add login.ts and session.ts']);
});

test('modified source suggests fix first, then feat', () => {
  const out = suggestCommits([f('M', 'src/parser.js')]);
  assert.equal(out[0], 'fix(parser): update parser.js');
  assert.equal(out[1], 'feat(parser): update parser.js');
});

test('renames and deletions suggest refactor', () => {
  assert.equal(suggestCommits([f('R', 'src/core/run.js', 'src/core/exec.js')])[0], 'refactor(core): rename exec.js to run.js');
  assert.equal(suggestCommits([f('D', 'lib/old.js'), f('D', 'lib/older.js')])[0], 'refactor: remove old.js and older.js');
});

test('mixed folders give no scope, and long subjects are cut', () => {
  assert.equal(scopeOf([f('M', 'api/a.js'), f('M', 'web/b.js')]), '');
  const many = Array.from({ length: 5 }, (_, i) => f('M', `src/very-long-module-name-number-${i}.js`));
  const msg = suggestCommits(many)[0];
  assert.ok(msg.length <= 72, msg);
  assert.equal(msg, 'fix: update 5 files');
  assert.equal(suggestCommits([f('M', 'src/a.js'), f('M', 'src/b.js'), f('M', 'src/c.js')])[0], 'fix: update a.js, b.js and 1 more');
});

test('no changes, no suggestions', () => {
  assert.deepEqual(suggestCommits([]), []);
});

test('parses git status output, staged and unstaged, with renames', () => {
  const raw = ['M  src/a.js', ' M src/b.js', 'R  src/new.js', 'src/old.js', '?? notes.md', 'AM src/c.js', ''].join('\0');
  const { staged, unstaged } = parsePorcelain(raw);
  assert.deepEqual(staged, [f('M', 'src/a.js'), f('R', 'src/new.js', 'src/old.js'), f('A', 'src/c.js')]);
  assert.deepEqual(unstaged, [f('M', 'src/b.js'), f('A', 'notes.md'), f('M', 'src/c.js')]);
});

test('analyzeChangesHeuristic from 1.0 still works', () => {
  assert.match(analyzeChangesHeuristic([{ mode: 'M', file: 'docs/a.md' }])[0], /^docs/);
});
