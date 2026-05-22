# KOBEN — demo assets

The README and the landing page reference short GIFs. They are produced
**deterministically** from [VHS](https://github.com/charmbracelet/vhs) tape
scripts in this folder, so a demo can never drift from working code.

## Record the GIFs

```bash
# one-time: install VHS (https://github.com/charmbracelet/vhs)
brew install vhs            # or: go install github.com/charmbracelet/vhs@latest

# from the repo root — build first so the examples run fast
npm install && npm run build

vhs assets/demo-starter.tape   # → assets/demo-starter.gif
vhs assets/demo-replay.tape    # → assets/demo-replay.gif
```

## Expected assets

| File | Used by | Shows |
|------|---------|-------|
| `demo-starter.gif` | README, landing hero | A runaway agent caught and stopped |
| `demo-replay.gif` | landing quickstart | Reloading a recorded run, walking the timeline |

Keep each GIF **under ~20 seconds** and **under ~2 MB** — they must load fast
on GitHub and on `koben.dev`. The whole point of KOBEN is speed and clarity;
the demo should feel the same.
