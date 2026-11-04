# 🏗️ Architecture — ai-commit-craft

## Conventional Commit Generation Pipeline

```mermaid
graph LR
    A["Git Repository"] -->|git diff| B["Diff Parser"]
    B -->|analyze| C["Scope Detector"]
    C -->|classify| D["Type Classifier"]
    D -->|synthesize| E["Commit Message Generator"]
    E -->|output| F["CLI Output"]
    
    style A fill:#FF6B6B,color:#fff
    style B fill:#4ECDC4,color:#fff
    style E fill:#45B7D1,color:#fff
    style F fill:#96CEB4,color:#fff
```

## Component Breakdown

### 1. **Diff Parser**
- Reads `git diff` output
- Identifies changed/modified files
- Extracts file extensions for type classification

### 2. **Scope Detector**
- Analyzes file paths
- Determines semantic scope (e.g., `core`, `utils`, `api`)
- Prioritizes scopes by change volume

### 3. **Type Classifier**
- Maps file changes to commit types:
  - `feat:` → New features
  - `fix:` → Bug fixes
  - `docs:` → Documentation
  - `test:` → Test files
  - `refactor:` → Code reorganization
  - `ci:` → CI/CD config

### 4. **Commit Message Generator**
- Produces Conventional Commit format
- Synthesizes from detected scope + type
- Optional LLM reasoning for semantic descriptions

## Data Flow

```mermaid
sequenceDiagram
    actor Dev
    participant CLI
    participant Parser
    participant Classifier
    participant Generator

    Dev->>CLI: npx ai-commit-craft
    CLI->>Parser: parseGitDiff()
    Parser-->>CLI: ParsedDiff[]
    CLI->>Classifier: classifyChanges(diffs)
    Classifier-->>CLI: ClassifiedChange[]
    CLI->>Generator: synthesizeCommits(classified)
    Generator-->>CLI: CommitSuggestion[]
    CLI-->>Dev: Display suggestions
```

## Supported Conventions

Adheres to **[Conventional Commits 1.0.0](https://www.conventionalcommits.org/)**:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Examples:
- `feat(auth): add OAuth2 token refresh`
- `fix: resolve memory leak in parser`
- `docs(api): update endpoint documentation`

## Testing Strategy

- **Unit Tests:** Parsers, classifiers, generators
- **Integration Tests:** End-to-end CLI workflows
- **Coverage:** 80%+

## Performance

- **Zero external dependencies** for core logic
- Typical execution: <100ms for average repository
- Scales linearly with diff size
