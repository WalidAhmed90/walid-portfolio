import { useEffect, useState } from 'react'
import {
  profile,
  stats,
  skills,
  projects,
  experience,
  achievements,
  articles,
  socials,
  sections,
  yearsOfExperience,
} from '../data/portfolio.js'
import './phone.css'

/*
 * The UI shown on the 3D phone's screen: a tiny "WalidOS".
 * Each portfolio section has its own app; `app` is the index into `sections`.
 */

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20_000)
    return () => clearInterval(id)
  }, [])
  return now
}

function StatusBar({ now, dark }) {
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  return (
    <div className={`os-status ${dark ? 'dark' : ''}`}>
      <span>{time}</span>
      <span className="os-punch" />
      <span className="os-status-icons">
        <i className="sig" />
        <i className="wifi" />
        <i className="bat" />
      </span>
    </div>
  )
}

function AppHeader({ title, subtitle }) {
  return (
    <header className="os-app-header">
      <h3>{title}</h3>
      {subtitle && <p>{subtitle}</p>}
    </header>
  )
}

function LockApp({ now }) {
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  const date = now.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <div className="os-app os-lock">
      <div className="os-lock-time">{time}</div>
      <div className="os-lock-date">{date}</div>
      <div className="os-notif">
        <span className="os-notif-icon">W</span>
        <div>
          <b>Walid Ahmed</b>
          <p>Mobile App Developer · {yearsOfExperience}+ yrs</p>
        </div>
      </div>
      <div className="os-notif">
        <span className="os-notif-icon green">▶</span>
        <div>
          <b>Play Store</b>
          <p>3 apps live in production</p>
        </div>
      </div>
      <div className="os-lock-hint">
        <span className="os-lock-arrow">⌃</span>
        Scroll to unlock
      </div>
    </div>
  )
}

function AboutApp({ onBuildTap }) {
  return (
    <div className="os-app os-about">
      <div className="os-about-cover" />
      <img className="os-avatar" src={profile.photo} alt="Walid Ahmed" />
      <h3 className="os-about-name">{profile.name}</h3>
      <p className="os-about-title">{profile.title}</p>
      <p className="os-about-loc">📍 {profile.location}</p>
      <div className="os-stat-grid">
        {stats.map((s) => (
          <div key={s.label} className="os-stat">
            <b>{s.value}</b>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
      {/* Android easter egg: tap 7 times to unlock developer options */}
      <button className="os-build" onClick={onBuildTap}>
        <span>Build number</span>
        <small>{BUILD_NUMBER}</small>
      </button>
    </div>
  )
}

function DevApp({ dev }) {
  const rows = [
    { key: 'layoutBounds', title: 'Show layout bounds', text: 'Show clip bounds, margins, etc.' },
  ]
  return (
    <div className="os-app">
      <AppHeader title="Developer options" subtitle="Use with care. Or don't." />
      <div className="os-list">
        <div className="os-dev-banner">You are now a developer! 🎉</div>
        {rows.map((r) => (
          <button key={r.key} className="os-dev-row" onClick={() => dev.toggle(r.key)}>
            <span>
              <b>{r.title}</b>
              <small>{r.text}</small>
            </span>
            <i className={`os-switch ${dev[r.key] ? 'on' : ''}`} />
          </button>
        ))}
        <button className="os-dev-row" onClick={dev.cycleAnim}>
          <span>
            <b>Animator duration scale</b>
            <small>Animation scale {dev.animScale}x</small>
          </span>
        </button>
        <button className="os-dev-row" onClick={dev.openTerminal}>
          <span>
            <b>Terminal</b>
            <small>Open walid@WalidOS shell</small>
          </span>
          <i className="os-chevron">›</i>
        </button>
      </div>
    </div>
  )
}

const BOOT_LINES = ['Loading Kotlin runtime…', 'Compiling Flutter widgets…', 'Syncing Firebase…', 'Starting WalidOS…']

function BootScreen() {
  return (
    <div className="os-boot">
      <div className="os-boot-logo">W</div>
      <div className="os-boot-name">
        Walid<span>OS</span>
      </div>
      <div className="os-boot-bar">
        <span />
      </div>
      <div className="os-boot-lines">
        {BOOT_LINES.map((l, i) => (
          <p key={l} style={{ animationDelay: `${0.7 + i * 0.5}s` }}>{l}</p>
        ))}
      </div>
    </div>
  )
}

function SkillsApp() {
  return (
    <div className="os-app">
      <AppHeader title="Skills" subtitle="Battery usage by technology" />
      <div className="os-list">
        {skills.slice(0, 8).map((s) => (
          <div key={s.name} className="os-skill">
            <span className="os-skill-dot" style={{ background: s.color }} />
            <span className="os-skill-name">{s.name}</span>
            <span className="os-skill-bar">
              <span style={{ width: `${s.level}%`, background: s.color }} />
            </span>
            <span className="os-skill-val">{s.level}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ProjectsApp() {
  return (
    <div className="os-app">
      <AppHeader title="My Apps" subtitle="Installed · Published" />
      <div className="os-list">
        {projects.map((p) => (
          <a key={p.name} className="os-store-row" href={p.links[0]?.url} target="_blank" rel="noreferrer">
            <span className="os-store-icon" style={{ background: `linear-gradient(135deg, ${p.color[0]}, ${p.color[1]})` }}>
              {p.emoji}
            </span>
            <span className="os-store-meta">
              <b>{p.name}</b>
              <small>{p.type}</small>
            </span>
            <span className="os-store-btn">{p.links.length ? 'Open' : 'Client'}</span>
          </a>
        ))}
      </div>
    </div>
  )
}

function CareerApp() {
  return (
    <div className="os-app">
      <AppHeader title="Notifications" subtitle="Career updates" />
      <div className="os-list">
        {experience.map((e, i) => (
          <div key={e.company} className="os-card">
            <div className="os-card-top">
              <span className={`os-notif-icon ${i === 0 ? 'green' : ''}`}>{e.company[0]}</span>
              <small>{e.period}</small>
            </div>
            <b>{e.role}</b>
            <p>{e.company}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function AwardsApp() {
  return (
    <div className="os-app">
      <AppHeader title="Awards" subtitle="Open source & writing" />
      <div className="os-list">
        {achievements.map((a) => (
          <div key={a.title} className="os-card row">
            <span className="os-award">{a.icon}</span>
            <div>
              <b>{a.title}</b>
              <p>{a.text}</p>
            </div>
          </div>
        ))}
        <div className="os-card row">
          <span className="os-award">✍️</span>
          <div>
            <b>{articles.length} Medium articles</b>
            <p>Room, Kotlin, state management & more</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ContactApp() {
  return (
    <div className="os-app os-contact">
      <img className="os-avatar small" src={profile.photo} alt="" />
      <h3>{profile.name}</h3>
      <p className="os-contact-sub">Mobile · {profile.location}</p>
      <div className="os-contact-actions">
        {socials.map((s) => (
          <a key={s.label} href={s.url} target="_blank" rel="noreferrer">
            <span>{s.icon}</span>
            {s.label}
          </a>
        ))}
      </div>
      <a className="os-call" href={`mailto:${profile.email}`}>
        Say hello 👋
      </a>
    </div>
  )
}

export const BUILD_NUMBER = 'WalidOS 26.1'
export const DEV_APP = 7
const APPS = [LockApp, AboutApp, SkillsApp, ProjectsApp, CareerApp, AwardsApp, ContactApp, DevApp]

export default function PhoneScreen({ app = 0, booting = false, onBuildTap, dev }) {
  const now = useClock()
  const App = APPS[app] ?? LockApp

  if (booting) {
    return (
      <div className="os-screen">
        <BootScreen />
      </div>
    )
  }

  return (
    <div className={`os-screen app-${sections[app]?.id ?? 'dev'}`}>
      <div className="os-wallpaper" />
      <StatusBar now={now} />
      <div className="os-content" key={app}>
        <App now={now} onBuildTap={onBuildTap} dev={dev} />
      </div>
      <nav className="os-dock">
        {sections.slice(1).map((s, i) => (
          <span key={s.id} className={`os-dock-dot ${app === i + 1 ? 'on' : ''}`} title={s.app} />
        ))}
      </nav>
      <div className="os-gesture" />
    </div>
  )
}
