# Contributing to KOBEN

KOBEN is small on purpose. The best contributions keep it that way.

## Principles

1. **Stay lightweight.** Every published package has **zero runtime
   dependencies**. A PR that adds one needs a very good reason.
2. **The core API is tiny.** New capability ships as a **new package** or a
   **new example** — not as new methods on `koben`. Every public method is a
   cost paid by every reader forever.
3. **Examples are the surface.** Most contributions are examples. They are how
   developers discover KOBEN.

## Setup

```bash
git clone https://github.com/softialabs/koben.git
cd koben
npm install
npm run typecheck && npm test && npm run build
```

Node ≥ 20. No global tooling — everything runs through npm scripts.

## The gate

Before opening a PR, all four must pass:

```bash
npm run typecheck   # tsc, strict
npm test            # node:test runner — no framework
npm run build       # emits dist/ for all three packages
npm run start -w @koben-examples/starter   # spot-check an example
```

CI runs the same gate on Node 20 and 22, plus **every example**.

## Adding an example

Examples are the growth engine. To add one:

1. Create `examples/<name>/` with `package.json`, `src/index.ts`, `README.md`.
2. Name the package `@koben-examples/<name>`, `private: true`, with a
   `start` script: `tsx src/index.ts`.
3. Depend on the workspace packages by exact version (`"@koben/core": "0.1.0"`).
4. Keep it **runnable in one command** and **under ~60 lines** — minimal and
   emotionally clear. A reader should think *"this could save my infra."*
5. End the README with the snippet a developer pastes into their own project.
6. Add the example name to the CI loop in `.github/workflows/ci.yml`.

## Adding a guard

Guards live in `@koben/core`. A guard is a pure reader of the event timeline.
Open a [feature request](https://github.com/softialabs/koben/issues/new/choose)
first — guards are core surface and we add them deliberately.

## Commit & PR style

- Small, focused PRs. One concern each.
- Conventional-ish subjects are nice (`fix:`, `feat:`, `docs:`) but not enforced.
- Update `CHANGELOG.md` for anything user-facing.

## License

By contributing you agree your work is released under the [MIT License](LICENSE).
