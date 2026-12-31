'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

/** A fresh git repository with one commit, for real end-to-end tests. */
function repo(files = { 'README.md': '# demo\n', 'src/app.js': 'module.exports = 1;\n' }) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'acc-'));
  const run = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe' });
  run('init', '-q');
  run('config', 'user.email', 'test@example.com');
  run('config', 'user.name', 'Test');
  run('config', 'commit.gpgsign', 'false');
  write(dir, files);
  run('add', '-A');
  run('commit', '-q', '-m', 'initial');
  return { dir, run, write: (f) => write(dir, f) };
}

function write(dir, files) {
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  }
}

function sink() {
  const s = { text: '', write(chunk) { s.text += chunk; return true; } };
  return s;
}

module.exports = { repo, sink };
