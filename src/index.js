const { execSync } = require('child_process');

function getGitDiff() {
  try {
    let diff = execSync('git diff --cached', { encoding: 'utf-8' }).trim();
    if (!diff) {
      diff = execSync('git diff HEAD~1', { encoding: 'utf-8' }).trim();
    }
    if (!diff) {
      diff = execSync('git diff', { encoding: 'utf-8' }).trim();
    }
    return diff;
  } catch (err) {
    return null;
  }
}

function getChangedFiles() {
  try {
    const status = execSync('git status --porcelain', { encoding: 'utf-8' }).trim();
    if (!status) return [];
    return status.split('\n').map(line => {
      const mode = line.substring(0, 2).trim();
      const file = line.substring(3).trim();
      return { mode, file };
    });
  } catch (err) {
    return [];
  }
}

function analyzeChangesHeuristic(files, diff) {
  const suggestions = [];
  const filenames = files.map(f => f.file.toLowerCase());

  const hasDocs = filenames.some(f => f.endsWith('.md') || f.includes('docs/'));
  const hasTests = filenames.some(f => f.includes('test') || f.includes('spec'));
  const hasCI = filenames.some(f => f.includes('.github/') || f.includes('ci.yml') || f.includes('docker'));
  const hasPackage = filenames.some(f => f.includes('package.json') || f.includes('requirements.txt') || f.includes('cargo.toml'));
  const hasSrc = filenames.some(f => f.includes('src/') || f.includes('lib/') || f.endsWith('.js') || f.endsWith('.ts') || f.endsWith('.py'));

  let primaryScope = 'core';
  if (hasCI) primaryScope = 'ci';
  else if (hasDocs && !hasSrc) primaryScope = 'docs';
  else if (hasTests && !hasSrc) primaryScope = 'tests';
  else if (hasPackage && !hasSrc) primaryScope = 'deps';

  if (hasDocs && !hasSrc) {
    suggestions.push(`docs(${primaryScope}): update documentation and project specifications`);
    suggestions.push(`docs: enhance guides and README architecture overviews`);
  } else if (hasCI && !hasSrc) {
    suggestions.push(`ci(${primaryScope}): configure automated GitHub Actions pipeline`);
    suggestions.push(`chore(ci): update build triggers and environment matrices`);
  } else if (hasTests && !hasSrc) {
    suggestions.push(`test(${primaryScope}): add unit and integration test coverage`);
  } else {
    suggestions.push(`feat(${primaryScope}): implement core functionality and module enhancements`);
    suggestions.push(`refactor(${primaryScope}): optimize internal structure and error handling`);
    suggestions.push(`chore(${primaryScope}): update dependencies and project configurations`);
  }

  return suggestions;
}

module.exports = {
  getGitDiff,
  getChangedFiles,
  analyzeChangesHeuristic
};
