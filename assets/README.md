# KOBEN — demo assets

KOBEN's demos are **animated SVGs**, generated deterministically from real
example runs. SVG was chosen over GIF on purpose: a few KB each, sharp at any
size, no binary encoder, and rendered natively by GitHub and the landing page.

## Regenerate the demos

```bash
npm run demos
```

This builds the packages, runs all five example demos for real, and writes
`site/assets/demo-*.svg` from their actual output — so a demo can never drift
from working code. The generator is `scripts/gen-demos.mjs`.

| File (`site/assets/`) | Example | Shows |
|-----------------------|---------|-------|
| `demo-loop-detection.svg` | `starter` | A runaway agent caught and stopped |
| `demo-cost-prevention.svg` | `openai-agents` | A run halted on its token budget |
| `demo-emergency-stop.svg` | `cursor` | Warn mode + a custom kill switch |
| `demo-replay-timeline.svg` | `replay` | A recorded run walked event by event |
| `demo-mcp-guard.svg` | `mcp` | An MCP toolset guarded by one wrapper |

## Optional — true GIFs

If you specifically need `.gif` (some platforms don't animate SVG), the
[VHS](https://github.com/charmbracelet/vhs) tapes here record them:

```bash
vhs assets/demo-starter.tape    # → assets/demo-starter.gif
vhs assets/demo-replay.tape     # → assets/demo-replay.gif
```

Keep any GIF under ~20s and ~2 MB — KOBEN is about speed and clarity; the demo
should feel the same.
