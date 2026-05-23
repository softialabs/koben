# KOBEN in the SoftiaLabs ecosystem

KOBEN is the **public-first infrastructure project** of SoftiaLabs.

## The portfolio

| Repo | Role | Visibility | Primary surface |
|------|------|-----------|-----------------|
| **`softialabs/koben`** | Lightweight AI execution protection layer | **Public** | npm (`@koben/*`), `koben.dev` |
| `softialabs/domusz` | Long-term operational intelligence platform | Private during 90-day reorg lock | Internal dashboards |
| `softialabs/softialabs-site` | SoftiaLabs umbrella landing | Public (planned) | `softialabs.dev` |
| `softialabs/softialabs-command-center` | Internal operational dashboard | Private | Local SPA |

## Why KOBEN goes public first

- **Smallest surface, biggest leverage.** Zero runtime deps, six examples,
  one-line API. Easiest for the ecosystem to validate.
- **Doesn't depend on the others.** KOBEN stands on its own; the rest of
  SoftiaLabs is invisible to a KOBEN user.
- **Sets the bar.** The discipline (clean docs, CI, demos, provenance) is the
  reference every other SoftiaLabs public repo will adopt.

## What stays out of KOBEN

KOBEN is **not** a SoftiaLabs platform play. It does not import from DOMUSZ,
the Command Center, or any private SoftiaLabs code. It does not show a
"powered by SoftiaLabs" frame. It is a small, sharp tool that happens to be
maintained by SoftiaLabs.

If a future capability is bigger than the KOBEN philosophy ("one-line
execution protection for AI agents"), it belongs in **a separate package or a
new SoftiaLabs project** — never inflated into KOBEN's core.

## Cross-repo coordination

The SoftiaLabs Command Center (private) is the operator's coordination layer.
Its `Project Map` view registers KOBEN with the same shape used for the other
projects, hydrated today from the curated `Project` metadata. When KOBEN
goes public on GitHub, the Command Center's planned **v0.6 GitHub adapter**
can hydrate KOBEN's CI state and releases without any KOBEN-side change —
because the contract was designed before the integration.

## Anchor links

- KOBEN ecosystem strategy: [GITHUB_STRATEGY.md](GITHUB_STRATEGY.md)
- Go-public runbook: [PUBLISH.md](PUBLISH.md)
- Public-validation kit: [LAUNCH.md](LAUNCH.md)
- npm publishing playbook: [NPM_PUBLISHING.md](NPM_PUBLISHING.md)
- Architecture: [ARCHITECTURE.md](ARCHITECTURE.md)
