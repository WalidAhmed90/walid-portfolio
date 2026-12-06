import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Room, { HOTSPOTS } from './Room.jsx'
import { profile, yearsOfExperience } from '../data/portfolio.js'
import { About, Skills, Projects, Experience, Achievements, Contact } from '../sections/Sections.jsx'

const PANELS = { about: About, skills: Skills, projects: Projects, experience: Experience, achievements: Achievements, contact: Contact }
const NAV = ['about', 'skills', 'projects', 'experience', 'achievements', 'contact']
const WALIDOS_URL = './'

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.innerWidth < 900)
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 900)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return mobile
}

export default function DeskApp() {
  const [focus, setFocus] = useState(null)
  const [hovered, setHovered] = useState(null)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const [introDone, setIntroDone] = useState(false)
  const mobile = useIsMobile()

  const select = (id) => {
    if (id === 'walidos') {
      window.location.href = WALIDOS_URL
      return
    }
    setFocus((f) => (f === id ? null : id))
  }

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setFocus(null)
    const onMove = (e) => setMouse({ x: e.clientX, y: e.clientY })
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  // UI chrome stays hidden while the opening shot plays
  useEffect(() => {
    document.body.classList.toggle('desk-intro', !introDone)
  }, [introDone])

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
  }, [hovered])

  const Panel = focus && PANELS[focus]

  return (
    <>
      <div className="desk-scene">
        <Canvas shadows dpr={[1, 2]} camera={{ position: [18, 14, 18], fov: 35 }} onPointerMissed={() => setFocus(null)}>
          <Room
            focus={focus}
            hovered={hovered}
            setHovered={setHovered}
            onSelect={select}
            mobile={mobile}
            introDone={introDone}
            onIntroDone={() => setIntroDone(true)}
          />
        </Canvas>
      </div>

      <header className="desk-top">
        <a href="./desk.html" className="logo">walid<span>Desk</span></a>
        <a className="desk-switch" href={WALIDOS_URL}>📱 Switch to WalidOS</a>
      </header>

      <div className={`desk-hero ${focus || !introDone ? 'hide' : ''}`}>
        <p className="eyebrow">Welcome to my workspace</p>
        <h1>{profile.name}</h1>
        <h2 className="gradient-text">{profile.title}</h2>
        <p className="lead">
          {yearsOfExperience}+ years building Android & Flutter apps. Click the monitor, whiteboard, shelf or anything with a marker to look around.
        </p>
      </div>

      {hovered && !focus && introDone && (
        <div className="desk-tip" style={{ transform: `translate(${mouse.x + 16}px, ${mouse.y + 16}px)` }}>
          <b>{HOTSPOTS[hovered].label}</b>
          <span>{HOTSPOTS[hovered].object}</span>
        </div>
      )}

      <nav className="desk-nav" aria-label="Explore the room">
        {NAV.map((id) => (
          <button
            key={id}
            className={focus === id ? 'on' : ''}
            onClick={() => select(id)}
            onMouseEnter={() => setHovered(id)}
            onMouseLeave={() => setHovered(null)}
          >
            {HOTSPOTS[id].label}
          </button>
        ))}
      </nav>

      <aside className={`desk-panel ${Panel ? 'open' : ''}`} aria-hidden={!Panel}>
        {Panel && (
          <>
            <button className="desk-close" onClick={() => setFocus(null)} aria-label="Back to the room">
              ← Back to room
            </button>
            <div className="desk-panel-body" key={focus}>
              <Panel />
            </div>
          </>
        )}
      </aside>
    </>
  )
}
