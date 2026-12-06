import {
  profile,
  stats,
  strengths,
  skills,
  skillGroups,
  projects,
  experience,
  education,
  achievements,
  articles,
  socials,
  yearsOfExperience,
} from '../data/portfolio.js'
import { BUILD_NUMBER } from '../phone/PhoneScreen.jsx'

function SectionTitle({ app, title, children }) {
  return (
    <header className="sec-head">
      <span className="sec-app">● {app}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  )
}

export function Hero() {
  return (
    <div className="hero-inner">
      <p className="eyebrow">Hello, I'm</p>
      <h1>{profile.name}</h1>
      <h2 className="gradient-text">{profile.title}</h2>
      <p className="lead">
        {profile.tagline}. {yearsOfExperience}+ years crafting Android & Flutter apps that live on real people's phones.
      </p>
      <div className="cta-row">
        <a className="btn primary" href="#projects">View my apps</a>
        <a className="btn" href={profile.resume} target="_blank" rel="noreferrer">Download resume</a>
      </div>
      <div className="scroll-cue">
        <span />
        Scroll to unlock WalidOS
      </div>
    </div>
  )
}

export function About({ onBuildTap }) {
  return (
    <div className="glass">
      <SectionTitle app="About" title="The developer behind the screen" />
      {profile.bio.split('\n').map((line) => (
        <p className="body" key={line}>{line}</p>
      ))}
      <div className="stat-row">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <b>{s.value}</b>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
      <div className="strengths">
        {strengths.map((s) => (
          <div className="strength" key={s.title}>
            <span>{s.icon}</span>
            <div>
              <b>{s.title}</b>
              <p>{s.text}</p>
            </div>
          </div>
        ))}
      </div>
      <button className="build-row" onClick={onBuildTap} title="Psst… Android developers know what to do">
        <span>Build number</span>
        <small>{BUILD_NUMBER}</small>
      </button>
    </div>
  )
}

export function Skills() {
  return (
    <div className="glass">
      <SectionTitle app="Skills" title="My tech stack">
        The tools I use every day to design, build and ship mobile apps.
      </SectionTitle>
      <div className="skill-bars">
        {skills.slice(0, 8).map((s) => (
          <div className="skill-bar" key={s.name}>
            <div className="skill-bar-top">
              <span>{s.name}</span>
              <span>{s.level}%</span>
            </div>
            <div className="track">
              <span style={{ width: `${s.level}%`, background: s.color }} />
            </div>
          </div>
        ))}
      </div>
      <div className="skill-groups">
        {skillGroups.map((g) => (
          <div key={g.title}>
            <h4>{g.title}</h4>
            <div className="chips">
              {g.items.map((i) => (
                <span className="chip" key={i}>{i}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Projects() {
  return (
    <div className="glass wide">
      <SectionTitle app="My Apps" title="Apps I've shipped">
        Real products used by real people, from store apps to client work.
      </SectionTitle>
      <div className="project-grid">
        {projects.map((p) => (
          <article className="project" key={p.name} style={{ '--c1': p.color[0], '--c2': p.color[1] }}>
            <div className="project-top">
              <span className="project-icon">{p.emoji}</span>
              <div>
                <h3>{p.name}</h3>
                <small>{p.type}</small>
              </div>
              <div className="project-metric">
                <b>{p.metric.value}</b>
                <span>{p.metric.label}</span>
              </div>
            </div>
            <p>{p.description}</p>
            <div className="chips">
              {p.tags.map((t) => (
                <span className="chip" key={t}>{t}</span>
              ))}
            </div>
            <div className="project-links">
              {p.links.length ? (
                p.links.map((l) => (
                  <a key={l.label} href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>
                ))
              ) : (
                <span className="project-private">Client project · not publicly listed</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

export function Experience() {
  return (
    <div className="glass">
      <SectionTitle app="Career" title="Where I've worked" />
      <ol className="timeline">
        {experience.map((e) => (
          <li key={e.company}>
            <span className="period">{e.period}</span>
            <h3>{e.role}</h3>
            <span className="company">{e.company}</span>
            <p>{e.text}</p>
          </li>
        ))}
      </ol>
      <h4 className="sub-title">Education</h4>
      <div className="edu">
        {education.map((e) => (
          <div key={e.degree}>
            <b>{e.degree}</b>
            <span>{e.school} · {e.period}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Achievements() {
  return (
    <div className="glass">
      <SectionTitle app="Awards" title="Achievements & writing" />
      <div className="strengths">
        {achievements.map((a) => (
          <div className="strength" key={a.title}>
            <span>{a.icon}</span>
            <div>
              <b>{a.title}</b>
              <p>{a.text}</p>
            </div>
          </div>
        ))}
      </div>
      <h4 className="sub-title">Medium articles</h4>
      <ul className="articles">
        {articles.map((a) => (
          <li key={a.url}>
            <a href={a.url} target="_blank" rel="noreferrer">
              {a.title} <span>↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Contact() {
  return (
    <div className="glass">
      <SectionTitle app="Contact" title="Let's build your next app">
        Have a mobile app idea or a role in mind? My inbox is always open.
      </SectionTitle>
      <a className="btn primary big" href={`mailto:${profile.email}`}>{profile.email}</a>
      <div className="social-row">
        {socials.map((s) => (
          <a key={s.label} href={s.url} target="_blank" rel="noreferrer">
            <b>{s.label}</b>
            <span>{s.handle}</span>
          </a>
        ))}
      </div>
      <p className="footer-note">
        © {new Date().getFullYear()} {profile.name} · Built with React Three Fiber in {profile.location}
      </p>
    </div>
  )
}
