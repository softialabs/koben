# Changelog

All notable changes to KOBEN are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com); KOBEN uses semantic versioning.

## [Unreleased]

### Added

- Validation & distribution pass (Phase 3):
  - Repository git-initialised with a clean, infrastructure-grade history.
  - Five animated-SVG demos generated from real example runs
    (`npm run demos`, `scripts/gen-demos.mjs`) — embedded in the README and
    landing page; deterministic, dependency-free, GitHub-native.
  - `Pages` workflow — auto-publishes the landing page to GitHub Pages.
  - `docs/PUBLISH.md` — the go-public runbook (GitHub, topics, Pages, npm).
  - `docs/LAUNCH.md` — public-validation kit (pitch, checklist, sharing copy).
  - Validation-feedback issue template.

- Distribution & developer-experience pass (Phase 2):
  - GitHub Actions — `CI` (typecheck · test · build · run every example, on
    Node 20 & 22) and `Release` (gated npm publish with provenance on `v*` tags).
  - Issue templates, pull-request template, `CONTRIBUTING.md`, `SECURITY.md`,
    `CODE_OF_CONDUCT.md`.
  - `examples/replay` — replay a recorded run as a post-mortem timeline.
  - `examples/mcp` — guard Model Context Protocol tools with one wrapper.
  - Static landing page (`site/index.html`) — dark, terminal-aesthetic, no
    framework, single file.
- npm readiness: `publishConfig` (public + provenance), `prepublishOnly`
  (clean + build), `homepage` and `bugs` on every package.

## [0.1.0] — 2026-05-22

### Added

- `@koben/core` — the SDK: `koben.enable()`, `koben.guard()`, event bus, loop
  detector, cost guard, step budget, emergency stop, execution tracing,
  `report()` / `trace()`.
- `@koben/replay` — `Recorder` (event sink) and `Player`, JSONL audit format.
- `@koben/mcp` — `guardTool` / `guardTools` and `kobenControlTools` for
  Model Context Protocol toolsets.
- Examples: `starter`, `claude-code`, `cursor`, `openai-agents`.
- 30 tests on the built-in `node:test` runner — zero test-framework deps.
