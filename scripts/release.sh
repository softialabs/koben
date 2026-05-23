#!/usr/bin/env bash
# KOBEN — release pre-flight & local tag script.
#
# Default: read-only — runs every gate and validates publishable tarballs.
# `--tag`: also bumps versions across the 3 packages, commits, and creates
#          the v<version> tag LOCALLY. The push is yours.
#
# Usage:
#   ./scripts/release.sh           # gates only
#   ./scripts/release.sh --tag     # gates + bump + commit + tag

set -euo pipefail
cd "$(dirname "$0")/.."

ok()   { printf "\033[32m✓\033[0m %s\n" "$*"; }
warn() { printf "\033[33m!\033[0m %s\n" "$*"; }
die()  { printf "\033[31m✗\033[0m %s\n" "$*"; exit 1; }

echo
echo "▌ KOBEN release pre-flight"
echo

# ── 1. branch + clean tree ────────────────────────────────────────────────
branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$branch" != "main" ]; then
  die "Não está em main (atual: $branch). Faça checkout para main."
fi
if ! git diff-index --quiet HEAD --; then
  git status --short
  die "Working tree não está limpo. Comite ou stashe antes."
fi
ok "Em main · árvore limpa"

# ── 2. gates ──────────────────────────────────────────────────────────────
echo "▌ Rodando gates..."
npm run typecheck
ok "typecheck"
npm test
ok "test"
npm run build
ok "build"

# ── 3. publishable validation ─────────────────────────────────────────────
echo "▌ Validando tarballs publicáveis (dry-run)..."
for pkg in @koben/core @koben/replay @koben/mcp; do
  npm pack --workspace "$pkg" --dry-run >/dev/null
  ok "$pkg"
done

# ── 4. examples ───────────────────────────────────────────────────────────
echo "▌ Rodando exemplos..."
for ex in starter claude-code cursor openai-agents replay mcp; do
  if npm run start -w "@koben-examples/$ex" >/dev/null 2>&1; then
    ok "$ex"
  else
    die "exemplo $ex falhou"
  fi
done

echo
ok "Tudo pronto para release."

# ── 5. tag mode ───────────────────────────────────────────────────────────
if [ "${1:-}" = "--tag" ]; then
  current=$(node -p "require('./packages/core/package.json').version")
  echo
  echo "Versão atual de @koben/core: $current"
  read -r -p "Nova versão (ex.: 0.1.1) [vazio para abortar]: " next
  if [ -z "$next" ]; then die "Sem versão. Abortando."; fi

  echo "▌ Bumping versões em core/replay/mcp..."
  npm version "$next" -w @koben/core -w @koben/replay -w @koben/mcp --no-git-tag-version

  git add packages/*/package.json package-lock.json
  git commit -m "release: v$next"
  git tag "v$next"
  ok "Commit + tag v$next criados localmente."
  echo
  echo "Para publicar:"
  echo "  git push origin main"
  echo "  git push origin v$next     # dispara o release workflow"
else
  echo
  echo "Para tagear: ./scripts/release.sh --tag"
fi
