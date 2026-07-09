# Contributing

## Local setup

See the [Quick Start](README.md#quick-start) in the README.

## Branching & commits

- Branch per feature: `feat/link-search`, `fix/redirect-404`, etc. — never
  push straight to `main`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
  `feat:`, `fix:`, `docs:`, `refactor:`, `chore:`, `test:`. Keep them small
  and scoped to one logical change.
- Rebase on `main` before opening a PR.

## Before opening a PR

```bash
npm run lint
npm run typecheck
npm run build
```

CI runs the same three checks on every push and PR — a red check blocks
merge.

## PR description

Explain what changed and why, not just what. The reviewer's speed is capped
by how fast they can reconstruct your intent.
