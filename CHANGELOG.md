# Changelog

All notable changes to KOBEN are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com); KOBEN uses semantic versioning.

## [Unreleased]

### Added

- Infrastructure & release-discipline pass (Phase 4):
  - `vercel.json` — explicit Vercel static-site config for `site/`, with cache
    headers and an `ignoreCommand` so preview deploys only fire when the
    landing actually changes. Pages and Vercel are both supported (pick one).
  - `.nvmrc` (Node 22) and `.editorconfig` — predictable local tooling for any
    contributor cloning fresh.
  - `.github/CODEOWNERS` — review routing.
  - `.github/dependabot.yml` — weekly devDeps + monthly GitHub Actions
    updates, grouped to avoid PR noise. (Core packages stay zero-dep.)
  - `.github/release.yml` — GitHub-native auto-generated release notes,
    grouped by labels.
  - `scripts/release.sh` — operator pre-flight: runs every gate, validates
    publishable tarballs (`npm pack --dry-run`), runs every example. With
    `--tag`: bumps versions across all three packages, commits, and creates
    the `v<version>` tag **locally** (push stays manual — the operator owns it).
  - CI: extra `npm pack --dry-run` step on Node 22 — catches `files`,
    `exports` and missing-dist problems before a release ever ships.
  - `docs/SOFTIALABS.md` — KOBEN's place in the SoftiaLabs ecosystem.
  - `docs/PUBLISH.md`: added Vercel deployment path alongside GitHub Pages.

### Changed

- Repository slug changed from placeholder `koben-dev/koben` to the real
  GitHub org: `softialabs/koben`. Updated badges, package.json
  `repository`/`homepage`/`bugs`, every doc and the landing page.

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
