# KOBEN — npm publishing strategy

KOBEN spreads through npm and GitHub, not ads. The packages must be trivially
installable, obviously safe, and small.

## Scope and names

- Org scope: **`@koben`** on npm.
- Phase 1 packages: `@koben/core`, `@koben/replay`, `@koben/mcp`.
- All published as **public** scoped packages (`publishConfig.access: public`).

## Versioning

- Independent **semver** per package; lockstep at `0.x` during Phase 1.
- `@koben/replay` and `@koben/mcp` pin `@koben/core` to an exact version while
  `0.x` (the API is still moving). Loosen to `^` at `1.0.0`.
- Pre-1.0: minor = features, patch = fixes. Breaking changes allowed in minor
  while `0.x`, but documented in `CHANGELOG.md`.

## What ships

- `files: ["dist", "README.md"]` — only built output, never `src` or tests.
- `dist/` contains `.js`, `.d.ts`, `.d.ts.map`, `.js.map`.
- `main` + `types` + `exports` all point into `dist/`.
- `sideEffects: false` — bundler tree-shaking friendly.
- Every package: `LICENSE` (MIT), `engines.node >= 20`, `repository.directory`.

## Release flow

```bash
npm run typecheck && npm test && npm run build   # gate
npm publish -w @koben/core --access public
npm publish -w @koben/replay --access public
npm publish -w @koben/mcp --access public
```

- Publish **core first** — the others depend on it.
- Automate with a GitHub Action on a `v*` tag: gate → build → `npm publish`
  with an npm automation token and **provenance** (`--provenance`) so npm shows
  the verified build origin. Provenance matters: KOBEN is a *safety* tool, its
  own supply chain must look trustworthy.
- `prepublishOnly` runs `clean && build` so a stale `dist/` can never ship.

## Trust signals (a protection tool must look safe)

- Zero runtime dependencies — visible and verifiable on the npm page.
- Published with provenance.
- `README.md` on every package with a runnable snippet.
- A tiny install footprint — keep `dist/` lean, no bundled assets.

## Discovery

- **Keywords:** `ai`, `agents`, `loop-detection`, `cost-guard`, `mcp`,
  `claude-code`, `replay`, `execution-protection`, `ai-safety`.
- A clear one-line `description` — it is the npm search result text.
- Link the docs site and examples from every package README.
