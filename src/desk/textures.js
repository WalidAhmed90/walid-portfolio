import * as THREE from 'three'
import { experience, education, articles, profile, skills, projects } from '../data/portfolio.js'

/* Canvas-drawn textures for the Developer's Desk (no image or font downloads needed). */

const FONT = 'Inter, system-ui, -apple-system, sans-serif'
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace'
const MARKER = '"Marker Felt", "Chalkboard SE", "Comic Sans MS", cursive'

function canvas(w, h, draw, { repeat } = {}) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(...repeat)
  }
  return tex
}

function rr(g, x, y, w, h, r, fill) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fillStyle = fill
  g.fill()
}

function code(g, parts, x, y) {
  parts.forEach(([color, text]) => {
    g.fillStyle = color
    g.fillText(text, x, y)
    x += g.measureText(text).width
  })
}

/* ---------- ultrawide monitor: Android Studio with code + emulator ---------- */
function drawIdeChrome(g, w, h) {
    const C = { bg: '#1e1f22', panel: '#2b2d30', line: '#393b40', text: '#bcbec4', dim: '#6f737a', kw: '#cf8e6d', fn: '#56a8f5', str: '#6aab73', type: '#c77dbb', num: '#2aacb8', ann: '#b3ae60' }
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    // title bar
    g.fillStyle = C.panel
    g.fillRect(0, 0, w, 56)
    g.font = `600 24px ${FONT}`
    g.fillStyle = C.text
    g.fillText('WalidOS  ›  app  ›  ui  ›  HomeScreen.kt', 90, 36)
    ;['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => rr(g, 22 + i * 22, 20, 14, 14, 7, c))
    rr(g, w - 360, 12, 150, 34, 8, '#3574f0')
    g.fillStyle = '#fff'
    g.font = `600 20px ${FONT}`
    g.fillText('▶  Run app', w - 340, 36)
    // project tree
    g.fillStyle = C.panel
    g.fillRect(0, 56, 360, h - 56)
    g.font = `22px ${FONT}`
    const tree = [
      ['▾ ', 'app', 0], ['▾ ', 'src/main/java', 1], ['▾ ', 'com.walid.portfolio', 2], ['▸ ', 'data', 3], ['▸ ', 'di', 3],
      ['▾ ', 'ui', 3], ['', 'HomeScreen.kt', 4, true], ['', 'HomeViewModel.kt', 4], ['', 'Theme.kt', 4], ['▸ ', 'res', 1], ['', 'build.gradle.kts', 1],
    ]
    tree.forEach(([arrow, name, depth, sel], i) => {
      const y = 100 + i * 40
      if (sel) {
        g.fillStyle = '#2e436e'
        g.fillRect(0, y - 27, 360, 38)
      }
      g.fillStyle = name.endsWith('.kt') || name.endsWith('.kts') ? '#a9b7c6' : C.text
      g.fillText(`${arrow}${name}`, 22 + depth * 22, y)
    })
    // tabs
    g.fillStyle = C.bg
    g.fillRect(360, 56, 1440, 50)
    rr(g, 372, 62, 220, 40, 6, '#2b2d30')
    g.fillStyle = C.text
    g.font = `20px ${FONT}`
    g.fillText('HomeScreen.kt', 400, 89)
    g.fillStyle = C.dim
    g.fillText('HomeViewModel.kt', 620, 89)
    // build output
    g.fillStyle = C.panel
    g.fillRect(360, h - 150, 1440, 150)
    g.font = `20px ${MONO}`
    g.fillStyle = C.dim
    g.fillText('Build:  :app:assembleRelease', 380, h - 110)
    g.fillStyle = '#5fb865'
    g.fillText('BUILD SUCCESSFUL in 14s  ·  48 actionable tasks: 12 executed, 36 up-to-date', 380, h - 74)
    g.fillStyle = C.dim
    g.fillText('Install successfully finished in 1 s 204 ms.', 380, h - 40)
    // emulator panel
    g.fillStyle = '#26282c'
    g.fillRect(1800, 56, 600, h - 56)
    g.fillStyle = C.dim
    g.font = `20px ${FONT}`
    g.fillText('Running Devices  ·  Pixel 9', 1830, 92)
    rr(g, 1925, 120, 350, 760, 46, '#0d0e12')
    rr(g, 1937, 132, 326, 736, 36, '#f4f6fb')
    // app on the emulator
    rr(g, 1937, 132, 326, 150, 36, '#3a5bd9')
    g.fillStyle = '#3a5bd9'
    g.fillRect(1937, 200, 326, 82)
    g.fillStyle = '#fff'
    g.font = `700 30px ${FONT}`
    g.fillText('Walid Ahmed', 1962, 222)
    g.font = `20px ${FONT}`
    g.fillText('Shipped apps', 1962, 256)
    projects.slice(0, 4).forEach((p, i) => {
      const y = 305 + i * 128
      rr(g, 1955, y, 290, 110, 18, '#ffffff')
      rr(g, 1972, y + 22, 66, 66, 16, p.color[0])
      g.fillStyle = '#151827'
      g.font = `700 22px ${FONT}`
      g.fillText(p.name.length > 16 ? p.name.slice(0, 15) + '…' : p.name, 2052, y + 50)
      g.fillStyle = '#6b6f80'
      g.font = `17px ${FONT}`
      g.fillText(p.type.split('·')[0].trim(), 2052, y + 78)
    })
  }

const IDE_C = { text: '#bcbec4', dim: '#6f737a', kw: '#cf8e6d', fn: '#56a8f5', str: '#6aab73', type: '#c77dbb', ann: '#b3ae60' }

/*
 * The monitor screen is "live": the IDE chrome is drawn once, and the code is re-typed on top of it,
 * so the intro can show the code being written. render(chars) draws the first `chars` characters.
 */
export function ideScreen() {
  const W = 2400
  const H = 1020
  const base = document.createElement('canvas')
  base.width = W
  base.height = H
  drawIdeChrome(base.getContext('2d'), W, H)

  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const texture = new THREE.CanvasTexture(c)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8

  const C = IDE_C
  const L = [
    [[C.ann, '@Composable']],
    [[C.kw, 'fun '], [C.fn, 'HomeScreen'], [C.text, '(vm: '], [C.type, 'HomeViewModel'], [C.text, ' = '], [C.fn, 'hiltViewModel'], [C.text, '()) {']],
    [[C.kw, '    val '], [C.text, 'state '], [C.kw, 'by '], [C.text, 'vm.uiState.'], [C.fn, 'collectAsStateWithLifecycle'], [C.text, '()']],
    [],
    [[C.text, '    '], [C.fn, 'Scaffold'], [C.text, '(topBar = { '], [C.fn, 'TopBar'], [C.text, '('], [C.str, '"Walid Ahmed"'], [C.text, ') }) { pad ->']],
    [[C.text, '        '], [C.fn, 'LazyColumn'], [C.text, '(contentPadding = pad) {']],
    [[C.text, '            '], [C.fn, 'items'], [C.text, '(state.apps, key = { it.id }) { app ->']],
    [[C.text, '                '], [C.fn, 'AppCard'], [C.text, '(']],
    [[C.text, '                    app = app,']],
    [[C.text, '                    onClick = { vm.'], [C.fn, 'open'], [C.text, '(app) }']],
    [[C.text, '                )']],
    [[C.text, '            }']],
    [[C.text, '        }']],
    [[C.text, '    }']],
    [[C.text, '}']],
    [],
    [[C.dim, '// shipped: Play Store + App Store ✓']],
  ]
  const total = L.reduce((n, parts) => n + parts.reduce((m, [, t]) => m + t.length, 0), 0)

  function render(chars = total, cursorOn = true) {
    g.drawImage(base, 0, 0)
    g.font = `26px ${MONO}`
    let left = chars
    let cx = 450
    let cy = 160
    L.forEach((parts, i) => {
      const y = 160 + i * 44
      if (left <= 0 && i > 0) return
      g.fillStyle = '#4b5059'
      g.fillText(String(i + 1).padStart(3, ' '), 372, y)
      let x = 450
      parts.forEach(([color, text]) => {
        if (left <= 0) return
        const shown = text.slice(0, left)
        left -= shown.length
        g.fillStyle = color
        g.fillText(shown, x, y)
        x += g.measureText(shown).width
      })
      cx = x
      cy = y
    })
    if (cursorOn) rr(g, cx + 2, cy - 24, 3, 30, 1, '#ced0d6')
    texture.needsUpdate = true
  }

  render(total)
  return { texture, render, total }
}

/* ---------- MacBook: terminal ---------- */
export const terminalTexture = () =>
  canvas(1024, 660, (g, w, h) => {
    g.fillStyle = '#121418'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#23262d'
    g.fillRect(0, 0, w, 44)
    ;['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => rr(g, 20 + i * 24, 15, 14, 14, 7, c))
    g.fillStyle = '#8a8f99'
    g.font = `20px ${FONT}`
    g.fillText('walid@macbook — zsh', 400, 30)
    g.font = `24px ${MONO}`
    const lines = [
      ['#7ee787', '➜ ', '#e6edf3', 'git pull --rebase'],
      ['#8b949e', '', '#8b949e', 'Already up to date.'],
      ['#7ee787', '➜ ', '#e6edf3', 'flutter test'],
      ['#7ee787', '', '#7ee787', '00:06 +128: All tests passed!'],
      ['#7ee787', '➜ ', '#e6edf3', './gradlew ktlintCheck detekt'],
      ['#7ee787', '', '#7ee787', 'BUILD SUCCESSFUL in 9s'],
      ['#7ee787', '➜ ', '#e6edf3', 'git push origin feature/new-module'],
      ['#8b949e', '', '#8b949e', 'remote: Create a pull request ↗'],
      ['#7ee787', '➜ ', '#e6edf3', ''],
    ]
    lines.forEach(([pc, p, tc, t], i) => {
      const y = 100 + i * 58
      g.fillStyle = pc
      g.fillText(p, 30, y)
      g.fillStyle = tc
      g.fillText(t, 30 + g.measureText(p).width, y)
    })
    rr(g, 64, 100 + 8 * 58 - 22, 14, 28, 2, '#e6edf3')
  })

/* ---------- wall TV: tech stack as a build-health dashboard ---------- */
export const dashboardTexture = () =>
  canvas(1600, 900, (g, w, h) => {
    g.fillStyle = '#0f1115'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#e8ecf3'
    g.font = `700 52px ${FONT}`
    g.fillText('Tech Stack', 70, 100)
    g.fillStyle = '#7d8593'
    g.font = `28px ${FONT}`
    g.fillText('Proficiency · daily drivers', 70, 145)
    rr(g, w - 360, 62, 290, 56, 28, 'rgba(46, 204, 113, 0.15)')
    g.fillStyle = '#4ade80'
    g.font = `600 26px ${FONT}`
    g.fillText('●  All checks passing', w - 335, 99)
    skills.forEach((s, i) => {
      const col = i % 2
      const row = Math.floor(i / 2)
      const x = 70 + col * 760
      const y = 225 + row * 108
      g.fillStyle = '#e8ecf3'
      g.font = `600 30px ${FONT}`
      g.fillText(s.name, x, y)
      g.fillStyle = '#7d8593'
      g.font = `26px ${FONT}`
      g.textAlign = 'right'
      g.fillText(`${s.level}%`, x + 690, y)
      g.textAlign = 'left'
      rr(g, x, y + 20, 690, 14, 7, '#232731')
      rr(g, x, y + 20, (690 * s.level) / 100, 14, 7, s.color)
    })
  })

/* ---------- whiteboard: career as a git graph ---------- */
export const whiteboardTexture = () =>
  canvas(1600, 1000, (g, w, h) => {
    g.fillStyle = '#f7f7f4'
    g.fillRect(0, 0, w, h)
    // faint marker ghosting
    g.fillStyle = 'rgba(120, 130, 160, 0.05)'
    for (let i = 0; i < 6; i++) g.fillRect(200 + i * 190, 120 + (i % 3) * 230, 260, 40)
    g.fillStyle = '#1f4fd6'
    g.font = `48px ${MARKER}`
    g.fillText('$ git log --graph career', 70, 95)
    const commits = [
      ...experience.map((e, i) => ({ when: e.period, title: e.role, at: e.company, head: i === 0, color: '#1f4fd6' })),
      ...education.slice(0, 1).map((e) => ({ when: e.period, title: e.degree, at: e.school, color: '#d33f3f' })),
    ]
    const x0 = 120
    g.strokeStyle = '#2a2a2a'
    g.lineWidth = 7
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(x0, 190)
    g.lineTo(x0, 190 + (commits.length - 1) * 200)
    g.stroke()
    commits.forEach((c, i) => {
      const y = 190 + i * 200
      g.fillStyle = c.color
      g.beginPath()
      g.arc(x0, y, 22, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#2a2a2a'
      g.font = `30px ${MARKER}`
      g.fillText(c.when, x0 + 60, y - 22)
      g.fillStyle = '#151515'
      g.font = `46px ${MARKER}`
      g.fillText(c.title, x0 + 60, y + 28)
      g.fillStyle = c.color
      g.font = `36px ${MARKER}`
      g.fillText(`@ ${c.at}`, x0 + 60, y + 72)
      if (c.head) {
        const tx = x0 + 70 + g.measureText(`@ ${c.at}`).width + 30
        g.strokeStyle = '#1a9e55'
        g.lineWidth = 4
        g.strokeRect(tx, y + 38, 290, 48)
        g.fillStyle = '#1a9e55'
        g.font = `30px ${MARKER}`
        g.fillText('HEAD → main', tx + 22, y + 72)
      }
    })
    // sticky notes
    const note = (x, y, color, lines, rot) => {
      g.save()
      g.translate(x, y)
      g.rotate(rot)
      g.fillStyle = 'rgba(0,0,0,0.12)'
      g.fillRect(8, 10, 250, 230)
      g.fillStyle = color
      g.fillRect(0, 0, 250, 230)
      g.fillStyle = '#333'
      g.font = `32px ${MARKER}`
      lines.forEach((l, i) => g.fillText(l, 22, 60 + i * 46))
      g.restore()
    }
    note(1230, 160, '#ffe979', ['MVVM +', 'Clean Arch', '✓ tests'], 0.05)
    note(1270, 560, '#a6f0c6', ['ship it', 'to Play', 'Store 🚀'], -0.06)
  })

/* ---------- "open to work" light box ---------- */
export const openToWorkTexture = () =>
  canvas(1200, 400, (g, w, h) => {
    rr(g, 0, 0, w, h, 60, '#0e1014')
    g.strokeStyle = 'rgba(255,255,255,0.08)'
    g.lineWidth = 4
    g.beginPath()
    g.roundRect(6, 6, w - 12, h - 12, 56)
    g.stroke()
    g.shadowColor = '#4ade80'
    g.shadowBlur = 30
    g.fillStyle = '#4ade80'
    g.beginPath()
    g.arc(120, 160, 26, 0, Math.PI * 2)
    g.fill()
    g.shadowColor = 'rgba(255,255,255,0.8)'
    g.shadowBlur = 18
    g.fillStyle = '#ffffff'
    g.font = `800 112px ${FONT}`
    g.fillText('OPEN TO WORK', 180, 200)
    g.shadowBlur = 0
    g.fillStyle = '#9aa3b2'
    g.font = `500 54px ${FONT}`
    g.fillText("Let's build your next app  →", 182, 300)
  })

/* ---------- small phone on the stand: WalidOS splash ---------- */
export const phoneTexture = () =>
  canvas(256, 512, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#0d1030')
    grad.addColorStop(1, '#2a0d4a')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    const logo = g.createLinearGradient(78, 180, 178, 280)
    logo.addColorStop(0, '#00e5ff')
    logo.addColorStop(1, '#a855f7')
    rr(g, 78, 170, 100, 100, 26, logo)
    g.fillStyle = '#05060f'
    g.font = `800 64px ${FONT}`
    g.textAlign = 'center'
    g.fillText('W', 128, 243)
    g.fillStyle = '#f2f4ff'
    g.font = `700 30px ${FONT}`
    g.fillText('WalidOS', 128, 320)
    g.fillStyle = '#7fe9ff'
    g.font = `20px ${FONT}`
    g.fillText('tap to open', 128, 352)
  })

/* ---------- window: city at dusk ---------- */
export const skyTexture = () =>
  canvas(512, 448, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#1b2a4a')
    grad.addColorStop(0.55, '#4a5f86')
    grad.addColorStop(1, '#e8a87c')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(255,255,255,${Math.random() * 0.5 + 0.2})`
      g.fillRect(Math.random() * w, Math.random() * h * 0.4, 2, 2)
    }
    let x = 0
    while (x < w) {
      const bw = 30 + Math.random() * 55
      const bh = 80 + Math.random() * 150
      g.fillStyle = '#1a1f2e'
      g.fillRect(x, h - bh, bw, bh)
      g.fillStyle = 'rgba(255, 214, 150, 0.75)'
      for (let wy = h - bh + 12; wy < h - 10; wy += 16)
        for (let wx = x + 6; wx < x + bw - 6; wx += 12) if (Math.random() > 0.55) g.fillRect(wx, wy, 5, 7)
      x += bw + 3
    }
  })

/* ---------- oak floor planks ---------- */
export const woodTexture = () =>
  canvas(
    1024,
    1024,
    (g, w, h) => {
      const plankW = 128
      for (let x = 0; x < w; x += plankW) {
        let y = -Math.random() * 400
        while (y < h) {
          const len = 300 + Math.random() * 400
          const l = 46 + Math.random() * 10
          g.fillStyle = `hsl(28, 32%, ${l}%)`
          g.fillRect(x, y, plankW, len)
          g.strokeStyle = `hsla(25, 35%, ${l - 14}%, 0.35)`
          g.lineWidth = 1.5
          for (let i = 0; i < 9; i++) {
            const gx = x + 8 + Math.random() * (plankW - 16)
            g.beginPath()
            g.moveTo(gx, y)
            g.bezierCurveTo(gx + 6, y + len * 0.3, gx - 6, y + len * 0.6, gx + 3, y + len)
            g.stroke()
          }
          g.fillStyle = 'rgba(40, 24, 12, 0.6)'
          g.fillRect(x, y, plankW, 3)
          y += len
        }
        g.fillStyle = 'rgba(40, 24, 12, 0.6)'
        g.fillRect(x, 0, 3, h)
      }
    },
    { repeat: [2, 2] },
  )

/* ---------- books, badges ---------- */
export const spineTexture = (title, color) =>
  canvas(128, 640, (g, w, h) => {
    g.fillStyle = color
    g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(255,255,255,0.22)'
    g.fillRect(0, 40, w, 5)
    g.fillRect(0, h - 45, w, 5)
    g.save()
    g.translate(w / 2 + 12, h / 2)
    g.rotate(-Math.PI / 2)
    g.textAlign = 'center'
    g.fillStyle = '#ffffff'
    g.font = `600 34px ${FONT}`
    const short = title.length > 26 ? title.slice(0, 25) + '…' : title
    g.fillText(short, 0, 0)
    g.restore()
  })

export const articleBooks = articles.map((a, i) => ({
  ...a,
  color: ['#2f4a6d', '#3d6b5a', '#7a4b3a', '#5a4a78', '#8a6d3b'][i % 5],
}))

export const badgeTexture = (emoji, text, bg) =>
  canvas(256, 256, (g, w, h) => {
    g.fillStyle = bg
    g.beginPath()
    g.arc(w / 2, h / 2, 124, 0, Math.PI * 2)
    g.fill()
    g.textAlign = 'center'
    g.font = `110px ${FONT}`
    g.fillText(emoji, w / 2, 150)
    g.fillStyle = '#fff'
    g.font = `700 28px ${FONT}`
    g.fillText(text, w / 2, 205)
  })

export const photoUrl = profile.photo
