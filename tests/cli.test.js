'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { main } = require('../src/cli');
const { version } = require('../package.json');
const { repo, sink } = require('./helpers');

const BIN = path.join(__dirname, '..', 'bin', 'ai-commit-craft.js');

function cli(args, cwd) {
  const stdout = sink();
  const stderr = sink();
  const code = main(args, { cwd, stdout, stderr, color: false });
  return { code, out: stdout.text, err: stderr.text };
}

test('the installed command runs', () => {
  const res = spawnSync(process.execPath, [BIN, '--version'], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
  assert.equal(res.stdout.trim(), version);
});

test('help, and unknown options exit with 2', () => {
  assert.match(cli(['--help'], os.tmpdir()).out, /Usage:/);
  assert.equal(cli(['--nope'], os.tmpdir()).code, 2);
});

test('outside a git repository it fails clearly', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'acc-nogit-'));
  const res = cli([], dir);
  assert.equal(res.code, 1);
  assert.match(res.err, /not a git repository/);
});

test('a clean repository has nothing to suggest', () => {
  const r = repo();
  assert.match(cli([], r.dir).out, /No changes found/);
});

test('suggests from staged files only when something is staged', () => {
  const r = repo();
  r.write({ 'src/auth/login.js': 'x', 'README.md': '# demo\nmore\n' });
  r.run('add', 'src/auth/login.js');
  const res = cli([], r.dir);
  assert.equal(res.code, 0);
  assert.match(res.out, /1 file\(s\) staged:/);
  assert.match(res.out, /1\. feat\(auth\): add login\.js/);
  assert.match(res.out, /git commit -m "feat\(auth\): add login\.js"/);
  assert.ok(!res.out.includes('git add -A'));
});

test('without staged files it uses every change, including new files', () => {
  const r = repo();
  r.write({ 'README.md': '# demo\nchanged\n', 'docs/setup.md': 'steps' });
  const res = cli([], r.dir);
  assert.match(res.out, /2 file\(s\) changed \(nothing staged yet\)/);
  assert.match(res.out, /docs: update documentation/);
  assert.match(res.out, /git add -A/);
});

test('--json prints files and suggestions', () => {
  const r = repo();
  r.write({ 'src/app.js': 'module.exports = 2;\n' });
  const data = JSON.parse(cli(['--json'], r.dir).out);
  assert.equal(data.staged, false);
  assert.deepEqual(data.files, [{ status: 'M', file: 'src/app.js' }]);
  assert.equal(data.suggestions[0], 'fix(app): update app.js');
});

test('renames are detected from git', () => {
  const r = repo();
  r.run('mv', 'src/app.js', 'src/main.js');
  assert.match(cli([], r.dir).out, /refactor\(main\): rename app\.js to main\.js/);
});
