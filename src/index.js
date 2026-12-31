'use strict';

const { execFileSync } = require('node:child_process');
const path = require('node:path');

const MAX_SUBJECT = 72;

/** Run `git status` and return stdout. Throws a clear error outside a repository. */
function gitStatus(cwd) {
  const args = ['status', '--porcelain=v1', '-z'];
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  } catch (err) {
    const stderr = String(err.stderr || '');
    if (/not a git repository/i.test(stderr)) throw new Error('This folder is not a git repository.');
    if (err.code === 'ENOENT') throw new Error('git is not installed or not on PATH.');
    throw new Error(`git status failed: ${stderr.trim() || err.message}`);
  }
}

/**
 * Parse `git status --porcelain=v1 -z`.
 * Returns { staged, unstaged } lists of { status, file, from? }.
 * status is one of A (added), M (modified), D (deleted), R (renamed).
 */
function parsePorcelain(output) {
  const staged = [];
  const unstaged = [];
  const parts = String(output || '').split('\0');
  const norm = (c) => (c === 'C' ? 'A' : c === 'T' ? 'M' : c);
  for (let i = 0; i < parts.length; i += 1) {
    const entry = parts[i];
    if (entry.length < 4) continue;
    const x = entry[0];
    const y = entry[1];
    const file = entry.slice(3);
    let from;
    if (x === 'R' || x === 'C') {
      from = parts[i + 1];
      i += 1;
    }
    if (x === '?' && y === '?') {
      unstaged.push({ status: 'A', file });
      continue;
    }
    if (x === '!') continue;
    if (x !== ' ') staged.push(from ? { status: norm(x), file, from } : { status: norm(x), file });
    if (y !== ' ') unstaged.push({ status: norm(y), file });
  }
  return { staged, unstaged };
}

/**
 * The changes a commit would be about: the staged files when there are any,
 * otherwise every change in the working tree (including new files).
 */
function getChanges(cwd = process.cwd()) {
  const { staged, unstaged } = parsePorcelain(gitStatus(cwd));
  if (staged.length > 0) return { files: staged, staged: true };
  return { files: unstaged, staged: false };
}

const DOC_EXT = new Set(['.md', '.mdx', '.rst', '.txt', '.adoc']);
const DEP_FILES = new Set([
  'package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb',
  'requirements.txt', 'requirements-dev.txt', 'pyproject.toml', 'poetry.lock', 'uv.lock', 'pipfile', 'pipfile.lock',
  'cargo.toml', 'cargo.lock', 'go.mod', 'go.sum', 'gemfile', 'gemfile.lock', 'composer.json', 'composer.lock',
]);
const CONFIG_FILES = new Set([
  '.gitignore', '.gitattributes', '.editorconfig', '.npmrc', '.nvmrc', '.prettierrc', '.prettierignore',
  '.eslintrc', '.eslintrc.json', '.eslintrc.js', 'eslint.config.js', 'eslint.config.mjs', 'tsconfig.json',
  'jsconfig.json', 'license', '.env.example',
]);

/** Classify one path as docs, test, ci, deps, config or src. */
function classify(file) {
  const p = file.replace(/\\/g, '/').toLowerCase();
  const base = path.posix.basename(p);
  const ext = path.posix.extname(p);
  if (/(^|\/)(\.github\/workflows|\.circleci)\//.test(p) || ['.gitlab-ci.yml', 'jenkinsfile', 'azure-pipelines.yml'].includes(base)) return 'ci';
  if (DEP_FILES.has(base)) return 'deps';
  if (/(^|\/)(test|tests|__tests__|spec|specs)\//.test(p) || /[._-](test|spec)\.[a-z0-9]+$/.test(base) || /^test_.*\.py$/.test(base)) return 'test';
  if (DOC_EXT.has(ext) || /(^|\/)docs?\//.test(p)) return 'docs';
  if (CONFIG_FILES.has(base) || base.startsWith('.') || /^tsconfig\..*\.json$/.test(base)) return 'config';
  return 'src';
}

const GENERIC_DIRS = new Set(['src', 'lib', 'app', 'apps', 'packages', 'pkg', 'internal', 'source', 'test', 'tests', 'docs', 'doc', '.github', 'workflows']);

function stem(file) {
  const base = path.posix.basename(file.replace(/\\/g, '/'));
  const ext = path.posix.extname(base);
  return ext && base !== ext ? base.slice(0, -ext.length) : base;
}

function trimDashes(text) {
  let start = 0;
  let end = text.length;
  while (start < end && text[start] === '-') start += 1;
  while (end > start && text[end - 1] === '-') end -= 1;
  return text.slice(start, end);
}

/** A short scope for a set of files, or '' when they don't share one. */
function scopeOf(files) {
  if (files.length === 0) return '';
  const candidates = files.map((f) => {
    const segs = f.file.replace(/\\/g, '/').split('/').slice(0, -1).filter((s) => !GENERIC_DIRS.has(s.toLowerCase()));
    if (segs.length > 0) return segs[0].toLowerCase();
    return files.length === 1 ? stem(f.file).toLowerCase().replace(/[._]+/g, '-') : '';
  });
  const first = candidates[0];
  if (!first || !candidates.every((c) => c === first)) return '';
  return trimDashes(first.replace(/[^a-z0-9-]/g, '')).slice(0, 20);
}

function listNames(files, max = 2) {
  const names = [...new Set(files.map((f) => path.posix.basename(f.file.replace(/\\/g, '/'))))];
  if (names.length <= max) return names.join(' and ');
  return `${names.slice(0, max).join(', ')} and ${names.length - max} more`;
}

/** Describe what happened to the files, in the imperative mood. */
function subjectFor(files, kind) {
  const by = (s) => files.filter((f) => f.status === s);
  const added = by('A');
  const deleted = by('D');
  const renamed = by('R');
  if (files.length === 1) {
    const f = files[0];
    const name = path.posix.basename(f.file.replace(/\\/g, '/'));
    if (f.status === 'A') return `add ${name}`;
    if (f.status === 'D') return `remove ${name}`;
    if (f.status === 'R') return `rename ${path.posix.basename(String(f.from).replace(/\\/g, '/'))} to ${name}`;
    return `update ${name}`;
  }
  const phrase = (verb, list) => {
    const text = `${verb} ${listNames(list)}`;
    return text.length <= 50 ? text : `${verb} ${list.length} files`;
  };
  if (renamed.length === files.length) return phrase('rename', renamed);
  if (added.length === files.length) return phrase('add', added);
  if (deleted.length === files.length) return phrase('remove', deleted);
  const nouns = { docs: 'documentation', test: 'tests', ci: 'CI workflows', deps: 'dependencies', config: 'project configuration' };
  if (nouns[kind]) return `update ${nouns[kind]}`;
  return phrase('update', files);
}

function format(type, scope, subject) {
  let msg = `${type}${scope ? `(${scope})` : ''}: ${subject}`;
  if (msg.length > MAX_SUBJECT) msg = `${msg.slice(0, MAX_SUBJECT - 1).trimEnd()}…`;
  return msg;
}

/**
 * Suggest up to three Conventional Commit messages for a set of changes.
 * @param {{status: string, file: string, from?: string}[]} files
 * @returns {string[]}
 */
function suggestCommits(files) {
  if (!Array.isArray(files) || files.length === 0) return [];
  const kinds = files.map((f) => classify(f.file));
  const only = (k) => kinds.every((x) => x === k);
  const src = files.filter((_, i) => kinds[i] === 'src');

  let type;
  let kind;
  if (only('docs')) [type, kind] = ['docs', 'docs'];
  else if (only('test')) [type, kind] = ['test', 'test'];
  else if (only('ci')) [type, kind] = ['ci', 'ci'];
  else if (only('deps')) [type, kind] = ['build', 'deps'];
  else if (only('config')) [type, kind] = ['chore', 'config'];
  else {
    kind = 'src';
    const pool = src.length ? src : files;
    const added = pool.filter((f) => f.status === 'A').length;
    const removedOrRenamed = pool.filter((f) => f.status === 'D' || f.status === 'R').length;
    if (removedOrRenamed === pool.length) type = 'refactor';
    else if (added > 0 && added >= pool.length / 2) type = 'feat';
    else type = 'fix';
  }

  const focus = kind === 'src' && src.length ? src : files;
  const scope = type === 'build' ? 'deps' : scopeOf(focus);
  const subject = subjectFor(focus, kind);
  const out = [format(type, scope, subject)];

  const alternatives = { feat: ['chore', 'refactor'], fix: ['feat', 'refactor'], refactor: ['fix', 'chore'] }[type] || ['chore'];
  for (const alt of alternatives) {
    const msg = format(alt, scope, subject);
    if (!out.includes(msg)) out.push(msg);
    if (out.length === 3) break;
  }
  return out;
}

/** Kept for code written against 1.0.x. */
function analyzeChangesHeuristic(files) {
  return suggestCommits((files || []).map((f) => ({ status: f.mode === '??' ? 'A' : (f.mode || 'M')[0], file: f.file })));
}

module.exports = { getChanges, parsePorcelain, classify, scopeOf, suggestCommits, analyzeChangesHeuristic };
