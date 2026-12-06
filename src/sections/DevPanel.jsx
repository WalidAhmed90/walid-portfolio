import { useEffect, useRef, useState } from 'react'
import {
  profile,
  skills,
  skillGroups,
  projects,
  experience,
  education,
  articles,
  socials,
  yearsOfExperience,
} from '../data/portfolio.js'

/*
 * Hidden "Developer options" panel, unlocked by tapping Build number 7 times.
 * Android-style toggles plus a tiny terminal that prints the CV.
 */

const PROMPT = 'walid@WalidOS:~$'

const COMMANDS = {
  help: () => [
    'Available commands:',
    '  whoami      who is this guy?',
    '  skills      tech stack',
    '  projects    apps I have shipped',
    '  career      work experience (git log)',
    '  education   degrees',
    '  articles    things I have written',
    '  contact     how to reach me',
    '  hire        the best command',
    '  clear       clear the screen',
    '  exit        close developer options',
  ],
  whoami: () => [
    `${profile.name}: ${profile.title}`,
    `${yearsOfExperience}+ years · Android & Flutter · ${profile.location}`,
  ],
  skills: () => [
    ...skills.slice(0, 8).map((s) => `${s.name.padEnd(10)} ${'█'.repeat(Math.round(s.level / 10)).padEnd(10, '░')} ${s.level}%`),
    '',
    ...skillGroups.map((g) => `${g.title}: ${g.items.join(', ')}`),
  ],
  projects: () => [
    'drwxr-xr-x  projects/',
    ...projects.map((p) => `  ├── ${p.name.padEnd(20)} ${p.type}`),
  ],
  career: () =>
    experience.map((e, i) => `* ${(e.period.split('–')[0] || '').trim().padEnd(9)} ${i === 0 ? '(HEAD -> main) ' : ''}${e.role} @ ${e.company}`),
  education: () => education.map((e) => `${e.degree} · ${e.school} (${e.period})`),
  articles: () => articles.map((a, i) => `[${i + 1}] ${a.title}`),
  contact: () => socials.map((s) => `${s.label.padEnd(9)} ${s.handle}`),
}

export default function DevPanel({ open, onClose, dev }) {
  const [lines, setLines] = useState([])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const outRef = useRef()
  const inputRef = useRef()

  // greet once with whoami
  useEffect(() => {
    if (open && lines.length === 0) {
      setLines([`${PROMPT} whoami`, ...COMMANDS.whoami(), '', "Type 'help' to see what else I can do."])
    }
    if (open) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 300)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (outRef.current) outRef.current.scrollTop = outRef.current.scrollHeight
  }, [lines])

  const run = (raw) => {
    const cmd = raw.trim().toLowerCase()
    setHistory((h) => [...h, raw])
    if (cmd === 'clear') return setLines([])
    if (cmd === 'exit') return onClose()
    let out
    if (!cmd) out = []
    else if (cmd === 'hire' || cmd === 'sudo hire walid') {
      out = ['[sudo] permission granted ✔', 'Opening mail client…']
      setTimeout(() => (window.location.href = `mailto:${profile.email}?subject=Let's work together`), 700)
    } else if (cmd.startsWith('sudo')) out = ["Nice try. Only 'sudo hire walid' works here."]
    else if (COMMANDS[cmd]) out = COMMANDS[cmd]()
    else out = [`command not found: ${cmd}. Try 'help'.`]
    setLines((l) => [...l, `${PROMPT} ${raw}`, ...out])
  }

  const onKey = (e) => {
    if (e.key === 'Enter') {
      run(input)
      setInput('')
    } else if (e.key === 'ArrowUp' && history.length) {
      setInput(history[history.length - 1])
    }
  }

  return (
    <aside className={`dev-panel ${open ? 'open' : ''}`} aria-hidden={!open}>
      <header className="dev-head">
        <div>
          <span className="sec-app">● Developer options</span>
          <h2>You are now a developer!</h2>
        </div>
        <button className="dev-close" onClick={onClose} aria-label="Close developer options">✕</button>
      </header>

      <div className="dev-toggles">
        <button className="dev-row" onClick={() => dev.toggle('layoutBounds')}>
          <span>
            <b>Show layout bounds</b>
            <small>Outline every element, just like Android</small>
          </span>
          <i className={`os-switch ${dev.layoutBounds ? 'on' : ''}`} />
        </button>
        <button className="dev-row" onClick={dev.cycleAnim}>
          <span>
            <b>Animator duration scale</b>
            <small>Phone animations at {dev.animScale}x</small>
          </span>
          <i className="dev-pill">{dev.animScale}x</i>
        </button>
      </div>

      <div className="terminal" onClick={() => inputRef.current?.focus()}>
        <div className="terminal-bar">
          <i /><i /><i />
          <span>bash · {PROMPT}</span>
        </div>
        <div className="terminal-out" ref={outRef}>
          {lines.map((l, i) => (
            <pre key={i} className={l.startsWith(PROMPT) ? 'cmd' : ''}>{l || ' '}</pre>
          ))}
          <label className="terminal-input">
            <span>{PROMPT}</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKey}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              aria-label="Terminal command"
              tabIndex={open ? 0 : -1}
            />
          </label>
        </div>
      </div>
    </aside>
  )
}
