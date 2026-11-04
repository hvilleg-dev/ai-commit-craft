#!/usr/bin/env node

const { getGitDiff, getChangedFiles, analyzeChangesHeuristic } = require('../src/index.js');

console.log('\n✨ \x1b[1m\x1b[36m[ai-commit-craft]\x1b[0m AI-Augmented Conventional Commit Assistant\n');

const files = getChangedFiles();
if (files.length === 0) {
  console.log('\x1b[33mℹ️ No modified or staged files found in this git directory.\x1b[0m');
  console.log('Run \x1b[2mgit add <files>\x1b[0m before running ai-commit-craft.\n');
  process.exit(0);
}

console.log(`🔍 Detected \x1b[32m${files.length}\x1b[0m changed file(s):`);
files.slice(0, 5).forEach(f => console.log(`   - [${f.mode || 'M'}] ${f.file}`));
if (files.length > 5) {
  console.log(`   ... and ${files.length - 5} more`);
}

const diff = getGitDiff();
const suggestions = analyzeChangesHeuristic(files, diff);

console.log('\n💡 \x1b[1mSuggested Semantic Commits:\x1b[0m\n');
suggestions.forEach((msg, idx) => {
  console.log(`  \x1b[32m${idx + 1}.\x1b[0m \x1b[1m${msg}\x1b[0m`);
});

console.log('\n🚀 \x1b[2mTo commit with suggestion #1, execute:\x1b[0m');
console.log(`   \x1b[36mgit commit -m "${suggestions[0]}"\x1b[0m\n`);
