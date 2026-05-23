# KOBEN — Cold-start onboarding report

> Simulated a new developer cloning KOBEN and following the README, on a clean
> environment. No code was changed. This is a punch list of friction with
> concrete, low-cost fixes — no architecture expansion.
>
> **Environment:** Node v22.22.2 · npm 10.9.7 · Linux 6.17 · disk: fresh
> `/tmp/koben-cold` (copy of source, no `node_modules`, no `dist`).

## Headline

**Time-to-first-`guard.trip` ≈ 9 seconds** from a clean clone:

| Step | Time | Status |
|------|------|--------|
| `npm install` | 1.2 s | clean — no warnings, no deprecations |
| `npm run typecheck` | 2.4 s | clean |
| `npm test` | 0.8 s | **30 / 30 pass** |
| `npm run build` | 4.7 s | clean — all 3 packages emit `dist/` |
| `npm run example` (starter) | 0.7 s | tripped `loop.repeat`, replay recorded |

Every README-stated command worked on the first try.

## Package tarballs (what publishes to npm)

| Package | Tarball | Notes |
|---------|---------|-------|
| `@koben/core` | **17 KB** (42 files) | `README.md` present · all `.d.ts` shipped |
| `@koben/replay` | **5 KB** | clean |
| `@koben/mcp` | **5 KB** | clean |

Worth a one-line callout on the landing page — *KOBEN core is 17 KB.*

## Examples

All 4 ran on the first try, each in <1 s, and all behaved as their READMEs
describe:

| Example | Verdict | Trip |
|---------|---------|------|
| `starter` | output matches README's expected block exactly | `loop.repeat` |
| `claude-code` | nested trace prints cleanly | `loop.cycle` (think→search→read) |
| `cursor` | warn-mode warnings → custom kill switch | manual stop via listener |
| `openai-agents` | trips on cost budget | `cost` |

## Fresh-project install path (the literal README quickstart)

Created `/tmp/koben-newproj-*` from scratch, installed only the published
tarball, and ran the README's quickstart code.

| Path | Time-to-first-trip | Verdict |
|------|--------------------|---------|
| **JS** — `npm init -y` + `type:module` + `npm install @koben/core` + `index.mjs` + `node index.mjs` | **~1 s** | works, no friction |
| **TS** — same + `tsx` + `@types/node` + `index.ts` + `npx tsx` | **~3 s** | works once `tsx` is added |
| **Naive TS** on Node ≥ 22 — `npm install @koben/core` + `index.ts` + `node index.ts` | **~1 s** | works (Node 22 strips types natively) |
| **Naive TS** on Node 20 (minimum stated by `engines`) | — | **fails** — `Unknown file extension ".ts"` |

## Friction punch list (small, no-architecture fixes)

Ordered by leverage. Each item is documentation or copy — none expand the SDK.

1. **README quickstart silently assumes Node ≥ 22 or a TS runner.**
   The package declares `engines.node >= 20`, but the literal quickstart code
   is TypeScript with top-level `await` — on Node 20 (or Node 22 without
   `--experimental-strip-types`) `node index.ts` fails with
   `Unknown file extension ".ts"`.
   - **Fix:** add a 3-line note under the install block:
     > Node 22+ runs the snippet as-is. On Node 20, install a TS runner:
     > `npm install -D tsx` then `npx tsx index.ts`. Or save the snippet as
     > `index.mjs` (no types) and run `node index.mjs`.

2. **The cost unit is hidden in a table, not next to the snippet.**
   The quickstart calls `koben.cost(out.usage.totalTokens)` but the unit is
   never restated next to the code. A first-time reader can wonder whether
   KOBEN counts dollars or seconds.
   - **Fix:** a one-line comment inside the snippet —
     `// the unit is yours: tokens, USD cents, requests`.

3. **The "17 KB" trust signal is invisible.**
   Tarball sizes are a strong cue for a *safety* tool ("it can't be heavy if
   it's this small"), but nowhere is the size stated.
   - **Fix:** README hero strip → add `· 17 KB` after `Zero dependencies`.
     Same line on `docs/LANDING.md` Hero trust strip.

4. **No CI badges yet.**
   Green checks are the strongest trust signal a protection tool can have; the
   README currently has none.
   - **Fix:** once a CI workflow lands, three badges at the top of the README:
     `CI` · `npm` · `MIT`. Nothing else.

5. **The 30-second tour isn't called that.**
   The current README is good but reads like reference. A `## 30-second tour`
   section that walks `enable → guard → trip → report → replay` in one block
   would let a new dev confirm the mental model in one read.
   - **Fix:** one new section with a single 18-line snippet.

6. **Per-example READMEs (`cursor`, `claude-code`, `openai-agents`) omit the
   "what you'll see" block** that `starter` has.
   - **Fix:** copy `starter`'s expected-output block format into each.

7. **No `degit` snippet for the starter template.**
   `docs/GITHUB_STRATEGY.md` promises a `degit` one-liner; the README doesn't
   show it.
   - **Fix:** add to the starter README:
     `npx degit softialabs/koben/examples/starter my-app && cd my-app && npm i && npm start`.

## What is *not* friction (positive findings)

- `npm install` produced **zero warnings** and **zero deprecations** in the
  workspace and in the fresh-project tarball install. This is a strong signal
  for a safety tool.
- Tarballs are **clean**: only `dist/`, `package.json`, `README.md`. No
  accidental sources, no `.tsbuildinfo`.
- All `.d.ts` files ship — IDE autocomplete will work on install.
- `prepublishOnly: clean && build` is wired, so a stale `dist/` cannot ship.
- `publishConfig.provenance: true` is set — npm will display verified build
  origin once we publish from CI.
- Cross-package boundary is honest: `@koben/replay` and `@koben/mcp` both
  declare `@koben/core` as a real dependency in their `package.json` (no
  monorepo magic leaking into published artefacts).

## Recommended next step

Apply punch-list items **1, 2, 3, 5** (pure README edits, ~20 lines total),
then run this report again on the patched version. Save items **4, 6, 7** for
the CI / GitHub-readiness pass that lights up the badges and templates.
