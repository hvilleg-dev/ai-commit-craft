const assert = require('assert');
const { analyzeChangesHeuristic } = require('../src/index.js');

console.log('🧪 Running unit tests for ai-commit-craft...');

// Test 1: Documentation changes
const docFiles = [{ mode: 'M', file: 'docs/architecture.md' }, { mode: 'M', file: 'README.md' }];
const docSuggestions = analyzeChangesHeuristic(docFiles, 'diff content');
assert(docSuggestions.length > 0, 'Should return suggestions');
assert(docSuggestions[0].startsWith('docs'), 'Should recommend docs scope');

// Test 2: Code changes
const codeFiles = [{ mode: 'M', file: 'src/server.ts' }, { mode: 'A', file: 'src/api.ts' }];
const codeSuggestions = analyzeChangesHeuristic(codeFiles, 'diff content');
assert(codeSuggestions.some(s => s.startsWith('feat') || s.startsWith('refactor')), 'Should recommend code scope');

// Test 3: CI changes
const ciFiles = [{ mode: 'M', file: '.github/workflows/ci.yml' }];
const ciSuggestions = analyzeChangesHeuristic(ciFiles, 'diff content');
assert(ciSuggestions.some(s => s.includes('ci')), 'Should recommend ci scope');

console.log('✅ All 3 test suites passed successfully!');
