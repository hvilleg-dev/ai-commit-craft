'use strict';

const { version } = require('../package.json');
const { getChanges, suggestCommits } = require('./index');

const HELP = `ai-commit-craft ${version}

Reads the changes in your git repository and suggests Conventional Commit
messages (feat, fix, docs, test, ci, build, refactor, chore) with a scope
and a subject based on the files you touched. Nothing is sent anywhere.

Usage:
  ai-commit-craft            Suggest messages for the staged files
                             (or for every change if nothing is staged)
  ai-commit-craft --json     Print the files and suggestions as JSON
  ai-commit-craft --help     Show this help
  ai-commit-craft --version  Show the version
`;

const STATUS = { A: 'added', M: 'modified', D: 'deleted', R: 'renamed' };

function paint(on) {
  const wrap = (code) => (text) => (on ? `\u001b[${code}m${text}\u001b[0m` : text);
  return { bold: wrap(1), dim: wrap(2), green: wrap(32), cyan: wrap(36), yellow: wrap(33) };
}

/** Run the CLI and return the exit code. */
function main(argv, io = {}) {
  const out = io.stdout || process.stdout;
  const err = io.stderr || process.stderr;
  const cwd = io.cwd || process.cwd();
  const c = paint(io.color !== undefined ? io.color : Boolean(out.isTTY) && !process.env.NO_COLOR);

  for (const arg of argv) {
    if (!['--json', '-h', '--help', '-v', '--version'].includes(arg)) {
      err.write(`Unknown option: ${arg}\n\n${HELP}`);
      return 2;
    }
  }
  if (argv.includes('-h') || argv.includes('--help')) {
    out.write(HELP);
    return 0;
  }
  if (argv.includes('-v') || argv.includes('--version')) {
    out.write(`${version}\n`);
    return 0;
  }

  let changes;
  try {
    changes = getChanges(cwd);
  } catch (e) {
    err.write(`Error: ${e.message}\n`);
    return 1;
  }
  const suggestions = suggestCommits(changes.files);

  if (argv.includes('--json')) {
    out.write(`${JSON.stringify({ staged: changes.staged, files: changes.files, suggestions }, null, 2)}\n`);
    return 0;
  }

  if (changes.files.length === 0) {
    out.write('No changes found. Edit some files, or stage them with git add.\n');
    return 0;
  }

  const where = changes.staged ? 'staged' : 'changed (nothing staged yet)';
  out.write(`${c.bold(`${changes.files.length} file(s) ${where}:`)}\n`);
  for (const f of changes.files.slice(0, 8)) {
    const label = (STATUS[f.status] || f.status).padEnd(8);
    const name = f.from ? `${f.from} -> ${f.file}` : f.file;
    out.write(`  ${c.dim(label)} ${name}\n`);
  }
  if (changes.files.length > 8) out.write(`  ${c.dim(`… and ${changes.files.length - 8} more`)}\n`);

  out.write(`\n${c.bold('Suggested commit messages:')}\n`);
  suggestions.forEach((msg, i) => out.write(`  ${c.green(`${i + 1}.`)} ${c.bold(msg)}\n`));

  const quoted = suggestions[0].replace(/[\\"$`]/g, '\\$&');
  out.write(`\n${c.dim('To use the first one:')}\n`);
  if (!changes.staged) out.write(`  ${c.cyan('git add -A')}\n`);
  out.write(`  ${c.cyan(`git commit -m "${quoted}"`)}\n`);
  return 0;
}

module.exports = { main, HELP };
