# KOBEN — going public

A short, exact runbook. The repository is git-initialised and committed
locally; these are the remaining one-time steps to put KOBEN on GitHub and npm.

## 1. Create the GitHub repo and push

```bash
# with the GitHub CLI (recommended)
gh repo create softialabs/koben --public --source=. --remote=origin --push

# …or manually
git remote add origin https://github.com/softialabs/koben.git
git push -u origin main
```

## 2. Repository metadata (discoverability)

```bash
gh repo edit softialabs/koben \
  --description "A lightweight AI execution protection layer — loop detection, cost guard, emergency stop, replay." \
  --homepage "https://softialabs.github.io/koben" \
  --add-topic ai --add-topic ai-agents --add-topic ai-safety \
  --add-topic mcp --add-topic claude-code --add-topic cursor \
  --add-topic openai-agents --add-topic typescript \
  --add-topic loop-detection --add-topic developer-tools
```

Then in the repo UI: **pin** `examples/` in the sidebar and enable
**Discussions** (Settings → Features) — Phase 3 routes questions there.

## 3. Publish the landing page

There are two supported paths. Pick **one**.

### Option A — GitHub Pages (default)

Settings → **Pages** → Source: **GitHub Actions**. The `Pages` workflow then
deploys `site/` on every push to `main`, at `https://softialabs.github.io/koben`.

Custom domain: add a `site/CNAME` file containing `koben.dev`, point the DNS
at GitHub Pages, and set the domain under Settings → Pages.

### Option B — Vercel (preview deploys + custom domain)

`vercel.json` is preconfigured: static publishing of `site/`, no build step,
sensible cache headers, and an `ignoreCommand` so PRs that don't touch the
site are skipped.

```bash
# one-time
vercel link            # connect this folder to a Vercel project
# every push to main → production
# every PR that touches site/ → preview URL (gh comment)
```

Set the Vercel project's **Root Directory** to the repo root and let
`vercel.json` drive the static publish from `site/`. Add `koben.dev` under
**Domains** when DNS is ready.

> Don't run both at once on the same domain — pick A *or* B. Both can coexist
> at different URLs during validation (e.g. `softialabs.github.io/koben` while
> Vercel hosts the staging preview).

## 4. npm

```bash
# one-time: create the @koben org on npmjs.com, then add a CI token
#   npm.com → Access Tokens → Granular → publish scope @koben
# add it to the repo:
gh secret set NPM_TOKEN --body "<npm-automation-token>"
```

Release is automated — tag and push:

```bash
git tag v0.1.0 && git push --tags    # → Release workflow gates + publishes
```

The workflow publishes `@koben/core`, `@koben/replay`, `@koben/mcp` with
provenance, core first.

## 5. After it is live

- Confirm the CI badge is green in the README.
- Confirm the five demo SVGs render in the README on GitHub.
- Walk the [validation checklist](LAUNCH.md) before sharing anywhere.
