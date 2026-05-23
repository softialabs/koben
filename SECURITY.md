# Security Policy

KOBEN is a *protection* tool — its own trustworthiness matters. We take this
seriously and keep the attack surface deliberately small.

## Supported versions

KOBEN is pre-1.0. Security fixes land on the latest `0.x` release.

## Reporting a vulnerability

**Do not open a public issue for a security problem.**

Use GitHub's private advisory flow:
[**Report a vulnerability**](https://github.com/softialabs/koben/security/advisories/new).

We aim to acknowledge within 72 hours and to ship a fix or mitigation before
any public disclosure. Credit is given to reporters who want it.

## Why KOBEN is low-risk by design

- **Zero runtime dependencies** in every published package — the supply chain
  is just KOBEN's own code.
- Packages are published with **npm provenance**, so the build origin is
  verifiable on the npm page.
- KOBEN runs **in-process**: no network calls, no telemetry, no daemon.
- The published tarball ships `dist/` and `README.md` only — no scripts.
