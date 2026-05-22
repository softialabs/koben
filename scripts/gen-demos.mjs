// KOBEN — demo generator.
// Runs each example for real, captures its actual stdout, and renders a
// self-contained animated-SVG terminal demo. Deterministic, dependency-free,
// GitHub-native — no GIF encoder, no binary tooling.
//
//   npm run demos        (builds first, then regenerates site/assets/demo-*.svg)
import { execSync } from 'node:child_process'
import { writeFileSync, mkdirSync } from 'node:fs'

const OUT = 'site/assets'
mkdirSync(OUT, { recursive: true })

// The five critical demos — each maps to a real, CI-run example.
const DEMOS = [
  { file: 'demo-loop-detection', ex: 'starter', title: 'loop detection' },
  { file: 'demo-emergency-stop', ex: 'cursor', title: 'emergency stop' },
  { file: 'demo-replay-timeline', ex: 'replay', title: 'replay timeline' },
  { file: 'demo-cost-prevention', ex: 'openai-agents', title: 'cost prevention' },
  { file: 'demo-mcp-guard', ex: 'mcp', title: 'MCP tool guard', take: 6 },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Run an example and return its real output, npm noise stripped. */
function capture(ex) {
  const raw = execSync(`npm run start -w @koben-examples/${ex}`, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  })
  const lines = raw.split('\n').filter((l) => !/^> /.test(l))
  while (lines.length && lines[0].trim() === '') lines.shift()
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop()
  return lines
}

/** Render one demo to an animated-SVG terminal window. */
function render(demo) {
  let out = capture(demo.ex)
  if (demo.take) out = out.slice(0, demo.take)
  const cmd = `$ npm run start -w @koben-examples/${demo.ex}`
  const lines = [cmd, '', ...out]

  const charW = 8.4, lineH = 23, padX = 22, barH = 34, padTop = 18
  const maxLen = Math.max(40, ...lines.map((l) => [...l].length))
  const W = Math.min(960, Math.max(560, Math.round(maxLen * charW + padX * 2)))
  const H = barH + padTop * 2 + lines.length * lineH

  const step = 0.34, hold = 2.8
  const T = +(lines.length * step + hold).toFixed(2)

  let css = ''
  let texts = ''
  lines.forEach((line, i) => {
    const f = +((i * step) / T * 100).toFixed(2)
    const a = Math.max(0, f - 0.4).toFixed(2)
    css += `.l${i}{animation:r${i} ${T}s infinite}` +
      `@keyframes r${i}{0%,${a}%{opacity:0}${f}%,95%{opacity:1}100%{opacity:0}}`
    let cls = 'out'
    if (i === 0) cls = 'cmd'
    else if (/🛡|🛑/.test(line)) cls = 'ok'
    else if (/⚠/.test(line)) cls = 'warn'
    const y = barH + padTop + 14 + i * lineH
    texts += `  <text x="${padX}" y="${y}" class="t ${cls} l${i}">${esc(line) || ' '}</text>\n`
  })

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="ui-monospace,'JetBrains Mono','Cascadia Code',Menlo,Consolas,monospace">
<style>
  .t{font-size:14px}
  .cmd{fill:#46e6a0}.out{fill:#e6ecf7}.ok{fill:#f6c453;font-weight:700}.warn{fill:#f6c453}
  ${css}
</style>
  <rect width="${W}" height="${H}" rx="11" fill="#0f1521"/>
  <rect width="${W}" height="${barH}" rx="11" fill="#131b2b"/>
  <rect y="${barH - 11}" width="${W}" height="11" fill="#131b2b"/>
  <circle cx="21" cy="17" r="6" fill="#ff6b6b"/>
  <circle cx="41" cy="17" r="6" fill="#f6c453"/>
  <circle cx="61" cy="17" r="6" fill="#46e6a0"/>
  <text x="${W / 2}" y="22" text-anchor="middle" font-size="12" fill="#8595b4">koben · ${esc(demo.title)}</text>
${texts}</svg>
`
}

for (const demo of DEMOS) {
  const path = `${OUT}/${demo.file}.svg`
  writeFileSync(path, render(demo))
  console.log(`✓ ${path}`)
}
console.log(`\n${DEMOS.length} demos generated from real example runs.`)
