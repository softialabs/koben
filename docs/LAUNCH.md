# KOBEN — public validation kit

Phase 3 goal: KOBEN gets **tested, understood, shared, and reacted to**. This
is the kit for that — not a marketing plan, a validation plan.

## The pitch (20 seconds)

> AI agents don't crash when they go wrong — they *loop*, quietly and
> expensively, until a budget runs out. **KOBEN** is a lightweight execution
> protection layer: loop detection, cost guard, emergency stop and replay.
> One line to enable, zero runtime dependencies.

```ts
import { koben } from '@koben/core'
koben.enable()
```

## Pre-share checklist

Do not share until every box is true — these are the success metrics.

- [ ] **Understand in 20s** — README above the fold shows the problem,
      `koben.enable()`, and a demo. A stranger gets it without scrolling.
- [ ] **Install in 2 min** — `npm install @koben/core` works from a clean repo;
      the package page shows zero dependencies and provenance.
- [ ] **Run examples in 5 min** — `git clone … && npm install && npm run example`
      prints a stopped runaway agent. All six examples run.
- [ ] **Value is immediate** — the five demo SVGs render on GitHub; CI badge green.
- [ ] Landing page live and fast (< 1s) at the Pages URL.
- [ ] Discussions enabled; issue templates present.

## Where to share (no ads, no sales — the artifact talks)

| Channel | Angle |
|---------|-------|
| Hacker News — *Show HN* | The problem framing + the one-line enable |
| r/LocalLLaMA, r/AI_Agents | "Loop/cost protection for agents" — lead with a demo |
| MCP community / Discord | The `@koben/mcp` `guardTools()` story |
| X / Bluesky | The loop-detection demo SVG + the 20-second pitch |
| dev.to / a short blog post | "Why your AI agent needs an off switch" |

Lead with the **demo and the snippet**, never with a feature list. Link the
repo. Let people run it.

## Show HN — ready to paste

> **Show HN: KOBEN – a lightweight execution protection layer for AI agents**
>
> AI agents call tools, spend tokens and recurse. When one misbehaves it
> doesn't error — it loops, quietly burning a budget. KOBEN is the thin layer
> that stops that: loop detection (repetition *and* A→B→A→B cycles), a cost
> guard, a step budget, an emergency stop, execution tracing and a replayable
> JSONL audit log. `koben.enable()` and wrap your steps in `koben.guard()`.
>
> Zero runtime dependencies, TypeScript, MIT. Six runnable examples (Claude
> Code, Cursor, OpenAI Agents, MCP). It's event-driven — one immutable
> timeline, and guards/trace/replay are just readers of it.
>
> Repo: https://github.com/softialabs/koben — feedback very welcome, it's pre-1.0.

## What feedback to collect

Validation succeeds or fails on these questions — funnel testers to the
[validation feedback issue template](https://github.com/softialabs/koben/issues/new/choose):

1. Did the **problem** land before the solution did?
2. Was the **first install-to-value** under five minutes?
3. Did **replay** make sense — could they read a run after the fact?
4. What did they **expect KOBEN to do** that it didn't?
5. Would they reach for it on a real agent? If not, what's missing?

Triaged into `good-first-issue`, `integration-request` and roadmap notes —
nothing more. KOBEN stays small; validation tells us *which* small things matter.
