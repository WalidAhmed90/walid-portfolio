import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Scene from './three/Scene.jsx'
import { sections } from './data/portfolio.js'
import { DEV_APP } from './phone/PhoneScreen.jsx'
import DevPanel from './sections/DevPanel.jsx'
import { Hero, About, Skills, Projects, Experience, Achievements, Contact } from './sections/Sections.jsx'

const CONTENT = { home: Hero, about: About, skills: Skills, projects: Projects, experience: Experience, achievements: Achievements, contact: Contact }
const BOOT_MS = 3300
const TAPS_TO_UNLOCK = 7
const ANIM_SCALES = [1, 0.5, 5, 10]
// Desk view (desk.html) is still built and reachable by URL; flip this to show its link in the nav again
const SHOW_DESK_LINK = false

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export default function App() {
  const [active, setActive] = useState(0)
  const progress = useRef(0)

  // --- boot sequence ---------------------------------------------------------
  const [booted, setBooted] = useState(prefersReducedMotion)
  useEffect(() => {
    if (booted) return
    const id = setTimeout(() => setBooted(true), BOOT_MS)
    return () => clearTimeout(id)
  }, [booted])
  useEffect(() => {
    document.body.classList.toggle('booted', booted)
  }, [booted])

  // --- Android-style toast ---------------------------------------------------
  const [toast, setToast] = useState(null)
  const toastTimer = useRef()
  const showToast = useCallback((msg) => {
    clearTimeout(toastTimer.current)
    setToast({ msg, id: Date.now() })
    toastTimer.current = setTimeout(() => setToast(null), 2200)
  }, [])

  // --- developer options easter egg -----------------------------------------
  const taps = useRef(0) // a ref so fast taps are never lost between renders
  const [devMode, setDevMode] = useState(false)
  const [devOpen, setDevOpen] = useState(false)
  const [layoutBounds, setLayoutBounds] = useState(false)
  const [animScale, setAnimScale] = useState(1)

  const onBuildTap = useCallback(() => {
    if (devMode) {
      showToast('No need, you are already a developer.')
      setDevOpen(true)
      return
    }
    const n = ++taps.current
    const left = TAPS_TO_UNLOCK - n
    if (left <= 0) {
      setDevMode(true)
      showToast('You are now a developer!')
      setTimeout(() => setDevOpen(true), 700)
    } else if (n >= 3) {
      showToast(`You are now ${left} step${left > 1 ? 's' : ''} away from being a developer.`)
    }
  }, [devMode, showToast])

  useEffect(() => {
    document.body.classList.toggle('layout-bounds', layoutBounds)
  }, [layoutBounds])

  const dev = useMemo(
    () => ({
      layoutBounds,
      animScale,
      toggle: (key) => key === 'layoutBounds' && setLayoutBounds((v) => !v),
      cycleAnim: () => setAnimScale((s) => ANIM_SCALES[(ANIM_SCALES.indexOf(s) + 1) % ANIM_SCALES.length]),
      openTerminal: () => setDevOpen(true),
    }),
    [layoutBounds, animScale],
  )

  // --- which section is on screen -> which app the phone shows ---------------
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id))
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(els.indexOf(e.target))
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    els.forEach((el) => el && io.observe(el))

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      progress.current = max > 0 ? window.scrollY / max : 0
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const phoneProps = { booting: !booted, onBuildTap, dev, animScale }
  const phoneApp = devOpen ? DEV_APP : active

  return (
    <>
      <div className="scene">
        <Scene active={phoneApp} progress={progress} phoneProps={phoneProps} />
      </div>

      <nav className="topbar">
        <a href="#home" className="logo">walid<span>OS</span></a>
        <div className="nav-links">
          {sections.slice(1).map((s, i) => (
            <a key={s.id} href={`#${s.id}`} className={active === i + 1 ? 'on' : ''}>
              {s.app}
            </a>
          ))}
          {SHOW_DESK_LINK && (
            <a href="./desk.html" className="nav-desk" title="See my 3D developer room">🖥 Desk view</a>
          )}
          {devMode && (
            <button className={`nav-dev ${devOpen ? 'on' : ''}`} onClick={() => setDevOpen((o) => !o)}>
              {'{ }'} Dev
            </button>
          )}
        </div>
      </nav>

      <main className="content">
        {sections.map((s) => {
          const Section = CONTENT[s.id]
          return (
            <section key={s.id} id={s.id} className={`section section-${s.id}`}>
              <Section onBuildTap={onBuildTap} />
            </section>
          )
        })}
      </main>

      <DevPanel open={devOpen} onClose={() => setDevOpen(false)} dev={dev} />

      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast?.msg}
      </div>
    </>
  )
}
