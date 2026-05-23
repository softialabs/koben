# KOBEN — GitHub strategy

KOBEN succeeds when developers install it naturally, examples spread, and AI
coding tools rediscover it. GitHub is the hub for all three.

## Repository

- Single public monorepo: **`softialabs/koben`**.
- Topics: `ai`, `ai-agents`, `ai-safety`, `mcp`, `claude-code`, `cursor`,
  `openai-agents`, `typescript`, `loop-detection`, `developer-tools`.
- Description: *A lightweight AI execution protection layer — loop detection,
  cost guard, emergency stop, replay.*
- Pinned: the README hero, `examples/`, `docs/ARCHITECTURE.md`.

## README is the product

The repo README must, above the fold: show `koben.enable()`, state the
problem in one sentence, and show the `guard()` wrapper. A developer should
understand KOBEN in 15 seconds and copy a snippet in 30.

## Examples are the growth engine

- `examples/` holds **runnable, copy-pasteable** integrations — one per target
  audience (Claude Code, Cursor, OpenAI Agents, MCP, starter).
- Each example is its own workspace with a one-command `start` script.
- CI runs every example so they can never rot.
- Each example README ends with "use it in your own project" — the snippet a
  developer actually pastes.
- New integration = new example folder. Examples, not docs, are the surface.

## Starter templates

- A `create-koben` style path later, but for Phase 1: a `examples/starter`
  folder and a `degit softialabs/koben/examples/starter` one-liner in the docs.
- Goal: a starter kit can `npm install @koben/core` and be protected by line 2.

## CI

- GitHub Actions: `typecheck` → `test` → `build` → run every example.
- Matrix on Node 20 / 22.
- A `v*` tag triggers publish (see `NPM_PUBLISHING.md`).
- Status badges in the README — green builds are a trust signal.

## Issues and contribution

- Labels: `guard:loop`, `guard:cost`, `pkg:core`, `pkg:replay`, `pkg:mcp`,
  `good-first-issue`, `integration-request`.
- `CONTRIBUTING.md`: how to add an example, how to add a guard.
- Keep the core API surface tiny — every new public method is a cost. New
  capability ships as a new package or an example, not API bloat.

## How AI coding tools rediscover KOBEN

- Clean, conventional names (`@koben/core`, `koben.enable()`, `koben.guard()`)
  that an LLM can guess and complete.
- Examples literally titled `claude-code`, `cursor`, `openai-agents` — so a
  model searching the ecosystem maps intent → KOBEN directly.
- Snippets short enough to be reproduced verbatim from memory.
- MIT license — no friction for a tool to suggest or embed it.

## Communities (no ads, no sales)

Share where AI builders already are: the MCP ecosystem, indie-hacker and
AI-agent communities, and "show your tool" posts that lead with the
`koben.enable()` snippet and a 20-second replay GIF. The artifact does the
talking.
