# KOBEN — Technical landing page structure

A spec for `koben.dev`. Developer-first: code above the fold, no marketing
fluff, every section answers a developer question. Dark, monospace accents,
fast. No signup wall — the hero *is* the product.

## Section 1 — Hero

- **Headline:** `Stop runaway AI execution.`
- **Sub:** `KOBEN is a lightweight execution protection layer for AI agents — loop detection, cost guard, emergency stop, replay. One line to enable.`
- **Primary code block (the whole pitch):**
  ```ts
  import { koben } from '@koben/core'
  koben.enable()
  ```
- **Buttons:** `npm install @koben/core` (click-to-copy) · `GitHub` · `Docs`
- **Trust strip:** `MIT` · `Zero dependencies` · `TypeScript` · `Node ≥ 20`

## Section 2 — The problem (3 cards)

1. **Loops burn money.** An agent that retries forever does not crash — it
   spends. KOBEN detects repetition and cycles.
2. **No visibility.** When an agent misbehaves you have no trace. KOBEN records
   a replayable timeline of every step.
3. **No off switch.** KOBEN gives you `koben.stop()` and an automatic one.

## Section 3 — Before / after (split code)

- **Before:** a raw `while` agent loop with a comment `// 🔥 runs until the token budget dies`.
- **After:** the same loop wrapped in `koben.guard()` — annotated: *loop
  detection · cost guard · trace · replay, all from one wrapper.*

## Section 4 — What you get (6-item grid)

`Loop detection` · `Cost guard` · `Step budget` · `Emergency stop` ·
`Execution tracing` · `Replay & audit`. Each: one line + a 3-line snippet.

## Section 5 — Works with your stack (logos + tabs)

Tabbed code samples: **Claude Code** · **Cursor** · **OpenAI Agents** · **MCP**.
Each tab is a real, copy-pasteable snippet from `examples/`.

## Section 6 — How it works (one diagram)

The event-timeline diagram: `guard()` → events → guards / trace / replay all
read one timeline. Caption: *No magic. One event log. Everything else is a
reader.* Link to `ARCHITECTURE.md`.

## Section 7 — Positioning line

> Stripe for AI execution protection. Sentry for AI agents. Cloudflare for AI
> operational safety. **Lightweight. Simple. Invisible.**

## Section 8 — Install / quickstart

The full 12-line quickstart from the README, copy-paste ready, plus the three
package install lines.

## Section 9 — Footer

GitHub · npm · Docs · Examples · MIT license. No newsletter, no funnel.

## Visual / technical notes

- Static site (Astro or plain HTML) — must load in < 1s, no heavy framework.
- Syntax-highlighted, click-to-copy code blocks everywhere.
- Dark theme default; system-aware.
- Every code sample is pulled from the real `examples/` directory in CI, so the
  landing page can never drift from working code.
- The page itself ships a `<meta>` description and OG image — KOBEN spreads by
  being *linked*, so the link must look good.
