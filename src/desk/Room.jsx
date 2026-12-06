import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Billboard, Environment, Lightformer, RoundedBox, Sparkles, useTexture } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import {
  articleBooks,
  badgeTexture,
  dashboardTexture,
  ideScreen,
  openToWorkTexture,
  phoneTexture,
  photoUrl,
  skyTexture,
  spineTexture,
  terminalTexture,
  whiteboardTexture,
  woodTexture,
} from './textures.js'

/*
 * Developer's Desk: a professional developer workspace in the evening.
 * Every interactive object is wrapped in <Hotspot>; clicking it flies the camera there
 * and opens the matching portfolio section.
 */

const PALETTE = {
  wall: '#2b2e35',
  wallSide: '#31343c',
  trim: '#1f2127',
  walnut: '#5e4130',
  metal: '#17181c',
  fabric: '#2a2d33',
  accent: '#38c6d9',
  warm: '#ffc88f',
}

// point = what the camera looks at, normal = direction the camera comes from, dist = how close
export const HOTSPOTS = {
  about: { label: 'About me', object: 'Photo frame', point: [2.3, 1.55, -3.45], normal: [-0.1, 0.3, 1], dist: 3.2, beacon: [2.3, 2.1, -3.4] },
  projects: { label: 'My apps', object: 'Monitor · Android Studio', point: [0.35, 1.95, -3.55], normal: [0, 0.15, 1], dist: 5.4, beacon: [0.35, 2.75, -3.5] },
  skills: { label: 'Tech stack', object: 'Dashboard TV', point: [2.85, 2.85, -3.94], normal: [0, 0, 1], dist: 4.6, beacon: [2.85, 3.55, -3.85] },
  experience: { label: 'Career', object: 'Whiteboard · git log', point: [-3.96, 2.3, 1.7], normal: [1, 0, 0], dist: 5.2, beacon: [-3.85, 3.3, 1.7] },
  achievements: { label: 'Awards & articles', object: 'Bookshelf', point: [-3.72, 2.0, -1.5], normal: [1, 0.05, 0], dist: 6.2, beacon: [-3.5, 3.75, -1.5] },
  contact: { label: 'Contact', object: 'Open to work', point: [-2.35, 3.95, -3.96], normal: [0, -0.1, 1], dist: 4.0, beacon: [-1.3, 4.2, -3.85] },
  walidos: { label: 'Open WalidOS', object: 'Phone', beacon: [1.65, 1.9, -3.05] },
}

// Resting view: roughly eye height from the room's open corner, so it feels like standing in the doorway.
const HOME = {
  desktop: { pos: new THREE.Vector3(6.5, 3.9, 7.5), look: new THREE.Vector3(-0.6, 1.75, -1.5), film: -1.2 },
  mobile: { pos: new THREE.Vector3(13.4, 6.0, 15.0), look: new THREE.Vector3(0.6, 1.4, -1.7), film: 0 },
}
const UP = new THREE.Vector3(0, 1, 0)

/* ---------------------------------------------------------------- intro timeline (seconds) */

export const INTRO_END = 5.8
const T = { typeFrom: 0.3, typeTo: 2.7, barOn: 1.0, lampOn: 1.45, roomFrom: 1.6, roomTo: 3.4, pullFrom: 1.9, uiAt: 5.0 }
// over-the-shoulder shot from behind the chair, looking at the monitor
const INTRO_SHOT = {
  desktop: { pos: new THREE.Vector3(1.05, 2.2, -1.1), look: new THREE.Vector3(0.25, 1.9, -3.55) },
  mobile: { pos: new THREE.Vector3(0.0, 2.15, -0.95), look: new THREE.Vector3(-0.05, 1.98, -3.55) },
}
// bend in the pull-back path: back away low first, then rise and swing out (a crane move, not a straight zoom)
const INTRO_BEND = {
  desktop: new THREE.Vector3(2.2, 2.35, 3.6),
  mobile: new THREE.Vector3(2.8, 2.5, 6.5),
}
const clamp01 = (x) => Math.min(1, Math.max(0, x))
const ramp = (t, a, b) => THREE.MathUtils.smoothstep(t, a, b)
// sine easing: much lower peak speed than cubic, so the move glides instead of lurching
const easeInOut = (x) => -(Math.cos(Math.PI * x) - 1) / 2
const bezier = (out, a, b, c, k) => {
  const u = 1 - k
  return out.set(
    u * u * a.x + 2 * u * k * b.x + k * k * c.x,
    u * u * a.y + 2 * u * k * b.y + k * k * c.y,
    u * u * a.z + 2 * u * k * b.z + k * k * c.z,
  )
}

/* ---------------------------------------------------------------- camera */

function CameraRig({ focus, mobile, intro }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3())
  const mouse = useRef({ x: 0, y: 0 })
  const smooth = useRef({ x: 0, y: 0, weight: 0 })
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), start: new THREE.Vector3() }), [])

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((_, delta) => {
    const home = mobile ? HOME.mobile : HOME.desktop
    const t = intro.current.t
    const { pos: targetPos, look: targetLook } = tmp

    if (t < INTRO_END) {
      // slow push towards the screen, then one smooth pull back that reveals the room
      const shot = mobile ? INTRO_SHOT.mobile : INTRO_SHOT.desktop
      tmp.start.copy(shot.pos).lerp(shot.look, ramp(t, 0, T.pullFrom) * 0.12)
      const raw = clamp01((t - T.pullFrom) / (INTRO_END - T.pullFrom))
      const k = easeInOut(raw)
      bezier(camera.position, tmp.start, mobile ? INTRO_BEND.mobile : INTRO_BEND.desktop, home.pos, k)
      // the gaze lags slightly behind the body, like a camera operator turning after stepping back
      look.current.lerpVectors(shot.look, home.look, easeInOut(Math.pow(raw, 1.25)))
      camera.filmOffset = home.film * k
      camera.updateProjectionMatrix()
      camera.lookAt(look.current)
      return
    }

    const hs = focus && HOTSPOTS[focus]
    if (hs?.point) {
      const p = new THREE.Vector3(...hs.point)
      const n = new THREE.Vector3(...hs.normal).normalize()
      const d = hs.dist * (mobile ? 1.7 : 1)
      const right = n.clone().negate().cross(UP).normalize()
      // leave room for the info panel: right side on desktop, bottom sheet on mobile
      const shift = mobile ? UP.clone().multiplyScalar(-0.2 * d) : right.multiplyScalar(0.3 * d)
      targetLook.copy(p).add(shift)
      targetPos.copy(p).addScaledVector(n, d).add(shift)
    } else {
      targetLook.copy(home.look)
      targetPos.copy(home.pos)
      // parallax fades in after the intro and follows a smoothed pointer, so it never snaps
      const m = smooth.current
      m.weight = THREE.MathUtils.damp(m.weight, 1, 1.2, delta)
      m.x = THREE.MathUtils.damp(m.x, mouse.current.x, 3, delta)
      m.y = THREE.MathUtils.damp(m.y, mouse.current.y, 3, delta)
      targetPos.x += m.x * 0.45 * m.weight
      targetPos.z -= m.x * 0.45 * m.weight
      targetPos.y += m.y * -0.2 * m.weight
    }
    const speed = focus ? 3.2 : 2
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos.x, speed, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos.y, speed, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos.z, speed, delta)
    look.current.x = THREE.MathUtils.damp(look.current.x, targetLook.x, speed, delta)
    look.current.y = THREE.MathUtils.damp(look.current.y, targetLook.y, speed, delta)
    look.current.z = THREE.MathUtils.damp(look.current.z, targetLook.z, speed, delta)
    // lens shift keeps the room clear of the intro text; centred again while a panel is open
    const film = THREE.MathUtils.damp(camera.filmOffset, focus ? 0 : home.film, speed, delta)
    if (Math.abs(film - camera.filmOffset) > 1e-4) {
      camera.filmOffset = film
      camera.updateProjectionMatrix()
    }
    camera.lookAt(look.current)
  })
  return null
}

/* ---------------------------------------------------------------- interaction */

function Hotspot({ id, hovered, setHovered, onSelect, children }) {
  // children carry their own world positions, so highlight with a light instead of scaling
  const light = useRef()
  const { point, beacon, normal = [0, 0.3, 1] } = HOTSPOTS[id]
  const glowAt = point ?? beacon
  // sit the glow light out in front of the object so it washes evenly instead of making a hot spot
  const lightPos = glowAt.map((v, i) => v + normal[i] * 1.4)
  useFrame((_, delta) => {
    if (light.current) light.current.intensity = THREE.MathUtils.damp(light.current.intensity, hovered === id ? 4 : 0, 8, delta)
  })
  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(id)
      }}
      onPointerOut={() => setHovered((h) => (h === id ? null : h))}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(id)
      }}
    >
      {children}
      <pointLight ref={light} position={lightPos} intensity={0} distance={3.5} color={PALETTE.accent} />
    </group>
  )
}

function Beacon({ position, active, visible }) {
  const ring = useRef()
  const dot = useRef()
  useFrame((state) => {
    const t = (state.clock.elapsedTime * 0.7) % 1
    if (ring.current) {
      ring.current.scale.setScalar(1 + t * 1.5)
      ring.current.material.opacity = (1 - t) * 0.7
    }
    if (dot.current) dot.current.scale.setScalar(active ? 1.4 : 1)
  })
  if (!visible) return null
  return (
    <Billboard position={position}>
      <mesh ref={dot}>
        <circleGeometry args={[0.06, 24]} />
        <meshBasicMaterial color={active ? '#ffffff' : '#9eeaf5'} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.08, 0.1, 32]} />
        <meshBasicMaterial color="#9eeaf5" transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </Billboard>
  )
}

/* ---------------------------------------------------------------- room shell */

function Shell() {
  const sky = useMemo(skyTexture, [])
  const wood = useMemo(woodTexture, [])
  return (
    <group>
      {/* oak floor */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[8.2, 0.2, 8.2]} />
        <meshStandardMaterial attach="material-0" color="#3a2c22" />
        <meshStandardMaterial attach="material-1" color="#3a2c22" />
        <meshStandardMaterial attach="material-2" map={wood} roughness={0.55} />
        <meshStandardMaterial attach="material-3" color="#3a2c22" />
        <meshStandardMaterial attach="material-4" color="#3a2c22" />
        <meshStandardMaterial attach="material-5" color="#3a2c22" />
      </mesh>
      {/* rug */}
      <RoundedBox args={[3.6, 0.02, 2.6]} radius={0.01} position={[0.5, 0.01, -1.7]} receiveShadow>
        <meshStandardMaterial color="#3d4048" roughness={1} />
      </RoundedBox>
      <mesh position={[0.5, 0.022, -1.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.3, 2.3]} />
        <meshStandardMaterial color="#474b55" roughness={1} />
      </mesh>
      {/* walls */}
      <mesh position={[0, 2.4, -4.1]} receiveShadow>
        <boxGeometry args={[8.2, 5.0, 0.2]} />
        <meshStandardMaterial color={PALETTE.wall} roughness={0.95} />
      </mesh>
      <mesh position={[-4.1, 2.4, 0]} receiveShadow>
        <boxGeometry args={[0.2, 5.0, 8.2]} />
        <meshStandardMaterial color={PALETTE.wallSide} roughness={0.95} />
      </mesh>
      {/* skirting boards */}
      <mesh position={[0, 0.08, -3.99]}>
        <boxGeometry args={[8.0, 0.16, 0.03]} />
        <meshStandardMaterial color={PALETTE.trim} />
      </mesh>
      <mesh position={[-3.99, 0.08, 0]}>
        <boxGeometry args={[0.03, 0.16, 8.0]} />
        <meshStandardMaterial color={PALETTE.trim} />
      </mesh>
      {/* vertical wood slat accent wall behind the desk */}
      <group position={[0.35, 2.4, -3.985]}>
        {Array.from({ length: 22 }).map((_, i) => (
          <mesh key={i} position={[-1.68 + i * 0.16, 0, 0]} receiveShadow>
            <boxGeometry args={[0.1, 4.8, 0.04]} />
            <meshStandardMaterial color="#4f3829" roughness={0.7} />
          </mesh>
        ))}
      </group>
      {/* window with blinds */}
      <group position={[-2.35, 2.55, -3.98]}>
        <mesh>
          <boxGeometry args={[1.7, 1.6, 0.08]} />
          <meshStandardMaterial color="#d9d6cf" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.54, 1.44]} />
          <meshBasicMaterial map={sky} toneMapped={false} />
        </mesh>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[0, 0.66 - i * 0.05, 0.07]} rotation={[0.9, 0, 0]}>
            <boxGeometry args={[1.56, 0.06, 0.005]} />
            <meshStandardMaterial color="#d8d4cc" />
          </mesh>
        ))}
        <mesh position={[0, -0.84, 0.12]} castShadow>
          <boxGeometry args={[1.9, 0.06, 0.3]} />
          <meshStandardMaterial color="#d9d6cf" />
        </mesh>
      </group>
    </group>
  )
}

/* ---------------------------------------------------------------- furniture */

const metal = <meshStandardMaterial color={PALETTE.metal} metalness={0.6} roughness={0.35} />

function Desk() {
  return (
    <group position={[0.6, 0, -3.25]}>
      <RoundedBox args={[3.9, 0.08, 1.3]} radius={0.03} position={[0, 1.16, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.walnut} roughness={0.45} />
      </RoundedBox>
      {/* standing-desk frame */}
      {[-1.6, 1.6].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.58, -0.1]} castShadow>
            <boxGeometry args={[0.1, 1.12, 0.12]} />
            {metal}
          </mesh>
          <mesh position={[0, 0.03, -0.1]} castShadow>
            <boxGeometry args={[0.12, 0.06, 1.15]} />
            {metal}
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.05, -0.1]}>
        <boxGeometry args={[3.2, 0.08, 0.1]} />
        {metal}
      </mesh>
      {/* desk mat */}
      <RoundedBox args={[2.1, 0.012, 0.62]} radius={0.005} position={[-0.15, 1.205, 0.3]} receiveShadow>
        <meshStandardMaterial color="#26282e" roughness={0.95} />
      </RoundedBox>
    </group>
  )
}

function Monitor({ intro }) {
  const screen = useMemo(ideScreen, [])
  const bar = useRef()
  const barLight = useRef()
  const last = useRef('')
  const typedFrom = Math.max(0, screen.total - 150)
  useFrame((state) => {
    const t = intro.current.t
    const typing = clamp01((t - T.typeFrom) / (T.typeTo - T.typeFrom))
    const chars = Math.round(THREE.MathUtils.lerp(typedFrom, screen.total, typing))
    const cursor = typing < 1 || Math.floor(state.clock.elapsedTime * 1.8) % 2 === 0
    const key = `${chars}|${cursor}`
    if (key !== last.current) {
      last.current = key
      screen.render(chars, cursor)
    }
    const on = clamp01((t - T.barOn) / 0.08)
    if (bar.current) bar.current.color.setRGB(0.05 + 2.95 * on, 0.05 + 2.45 * on, 0.05 + 1.75 * on)
    if (barLight.current) barLight.current.intensity = 4 * on
  })
  return (
    <group position={[0.35, 0, -3.55]}>
      {/* stand */}
      <mesh position={[0, 1.215, 0.05]} castShadow>
        <boxGeometry args={[0.5, 0.025, 0.3]} />
        <meshStandardMaterial color="#2a2c31" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.45, -0.02]} castShadow>
        <boxGeometry args={[0.08, 0.5, 0.05]} />
        <meshStandardMaterial color="#2a2c31" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* ultrawide panel */}
      <RoundedBox args={[2.36, 1.04, 0.06]} radius={0.02} position={[0, 1.95, 0]} castShadow>
        <meshStandardMaterial color="#121317" metalness={0.5} roughness={0.35} />
      </RoundedBox>
      <mesh position={[0, 1.955, 0.032]}>
        <planeGeometry args={[2.3, 0.976]} />
        <meshBasicMaterial map={screen.texture} toneMapped={false} />
      </mesh>
      {/* bias lighting behind the monitor */}
      <mesh position={[0, 1.95, -0.035]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.2, 0.9]} />
        <meshBasicMaterial color={[0.3, 1.4, 1.7]} toneMapped={false} />
      </mesh>
      <pointLight position={[0, 1.95, -0.3]} intensity={4} distance={2.6} color={PALETTE.accent} />
      {/* monitor light bar */}
      <mesh position={[0, 2.5, 0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.9, 16]} />
        <meshStandardMaterial color="#222" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 2.475, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.85, 0.018]} />
        <meshBasicMaterial ref={bar} color={[3, 2.5, 1.8]} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <pointLight ref={barLight} position={[0, 2.3, 0.45]} intensity={4} distance={2.2} color={PALETTE.warm} />
    </group>
  )
}

function Keyboard() {
  const keys = useMemo(() => {
    const out = []
    for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) out.push([-0.42 + c * 0.06, r, c])
    return out
  }, [])
  return (
    <group position={[0.15, 1.225, -2.95]}>
      <RoundedBox args={[0.98, 0.035, 0.34]} radius={0.012} castShadow>
        <meshStandardMaterial color="#2b2d33" metalness={0.4} roughness={0.4} />
      </RoundedBox>
      {keys.map(([x, r, c], i) => (
        <mesh key={i} position={[x, 0.025, -0.12 + r * 0.06]}>
          <boxGeometry args={[0.048, 0.02, 0.048]} />
          <meshStandardMaterial color={r === 0 && c === 0 ? PALETTE.accent : c > 11 || r === 4 ? '#9a9ca3' : '#d9d6cf'} roughness={0.5} />
        </mesh>
      ))}
      {/* mouse */}
      <mesh position={[0.78, 0.0, 0.02]} scale={[1, 0.5, 1.5]} castShadow>
        <sphereGeometry args={[0.06, 20, 12]} />
        <meshStandardMaterial color="#2b2d33" roughness={0.4} />
      </mesh>
    </group>
  )
}

function MacBook() {
  const tex = useMemo(terminalTexture, [])
  const alu = <meshStandardMaterial color="#9a9ea8" metalness={0.85} roughness={0.25} />
  return (
    <group position={[-0.95, 1.2, -3.3]} rotation={[0, 0.45, 0]}>
      {/* laptop stand */}
      <mesh position={[0, 0.08, 0]} rotation={[0.3, 0, 0]} castShadow>
        <boxGeometry args={[0.8, 0.02, 0.55]} />
        <meshStandardMaterial color="#b9bcc4" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.06, -0.2]} castShadow>
        <boxGeometry args={[0.7, 0.12, 0.04]} />
        <meshStandardMaterial color="#b9bcc4" metalness={0.8} roughness={0.25} />
      </mesh>
      <group position={[0, 0.11, 0.02]} rotation={[0.3, 0, 0]}>
        <RoundedBox args={[0.82, 0.025, 0.56]} radius={0.01} castShadow>
          {alu}
        </RoundedBox>
        {/* lid hinged at the back edge, opened ~100° */}
        <group position={[0, 0.0125, -0.28]} rotation={[-0.25, 0, 0]}>
          <RoundedBox args={[0.82, 0.54, 0.015]} radius={0.01} position={[0, 0.27, 0]} castShadow>
            {alu}
          </RoundedBox>
          <mesh position={[0, 0.27, 0.009]}>
            <planeGeometry args={[0.76, 0.49]} />
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function DeskPhone() {
  const tex = useMemo(phoneTexture, [])
  return (
    <group position={[1.65, 1.2, -3.1]} rotation={[0, -0.2, 0]}>
      <mesh position={[0, 0.04, 0.02]} rotation={[-0.35, 0, 0]}>
        <boxGeometry args={[0.3, 0.08, 0.2]} />
        <meshStandardMaterial color="#d9d6cf" roughness={0.5} />
      </mesh>
      <group position={[0, 0.36, -0.02]} rotation={[-0.28, 0, 0]}>
        <RoundedBox args={[0.32, 0.64, 0.035]} radius={0.04} castShadow>
          <meshStandardMaterial color="#14151b" metalness={0.6} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0, 0.019]}>
          <planeGeometry args={[0.28, 0.58]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

function Photo() {
  const tex = useTexture(photoUrl)
  tex.colorSpace = THREE.SRGBColorSpace
  return (
    <mesh position={[0, 0.34, 0.028]}>
      <planeGeometry args={[0.42, 0.46]} />
      <meshStandardMaterial map={tex} roughness={0.5} />
    </mesh>
  )
}

function PhotoFrame() {
  return (
    <group position={[2.3, 1.2, -3.45]} rotation={[-0.12, -0.35, 0]}>
      <RoundedBox args={[0.56, 0.64, 0.05]} radius={0.012} position={[0, 0.34, 0]} castShadow>
        <meshStandardMaterial color="#1c1c1f" roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0.34, 0.026]}>
        <planeGeometry args={[0.5, 0.58]} />
        <meshStandardMaterial color="#f2efe9" />
      </mesh>
      <Suspense fallback={null}>
        <Photo />
      </Suspense>
      <mesh position={[0, 0.22, -0.12]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.05, 0.42, 0.02]} />
        <meshStandardMaterial color="#1c1c1f" />
      </mesh>
    </group>
  )
}

function DeskProps() {
  return (
    <group>
      {/* coffee mug */}
      <group position={[2.0, 1.2, -2.85]}>
        <mesh position={[0, 0.11, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.095, 0.22, 24]} />
          <meshStandardMaterial color="#e8e4dc" roughness={0.35} />
        </mesh>
        <mesh position={[0.11, 0.11, 0]}>
          <torusGeometry args={[0.05, 0.015, 8, 16]} />
          <meshStandardMaterial color="#e8e4dc" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.215, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.088, 20]} />
          <meshStandardMaterial color="#3b2217" roughness={0.15} />
        </mesh>
        <Sparkles position={[0, 0.45, 0]} count={8} scale={[0.12, 0.4, 0.12]} size={3} speed={0.5} color="#ffffff" opacity={0.25} />
      </group>
      {/* headphones on a stand */}
      <group position={[-1.3, 1.2, -2.85]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.1, 0.12, 0.04, 20]} />
          {metal}
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.45, 8]} />
          {metal}
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <torusGeometry args={[0.15, 0.022, 10, 28, Math.PI]} />
          <meshStandardMaterial color="#26272c" roughness={0.5} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.15, 0.44, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.05, 20]} />
            <meshStandardMaterial color="#26272c" roughness={0.5} />
          </mesh>
        ))}
      </group>
      {/* notebook + pen */}
      <group position={[1.1, 1.215, -2.72]} rotation={[0, -0.25, 0]}>
        <RoundedBox args={[0.32, 0.025, 0.44]} radius={0.008} castShadow>
          <meshStandardMaterial color="#2f4a6d" roughness={0.7} />
        </RoundedBox>
        <mesh position={[0.08, 0.02, 0]} rotation={[Math.PI / 2, 0, 0.4]}>
          <cylinderGeometry args={[0.008, 0.008, 0.3, 8]} />
          <meshStandardMaterial color="#d9b25b" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
      {/* small desk plant */}
      <group position={[2.4, 1.2, -3.8]}>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.1, 0.08, 0.18, 16]} />
          <meshStandardMaterial color="#e8e4dc" />
        </mesh>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i) * 0.05, 0.28 + (i % 2) * 0.05, Math.sin(i) * 0.05]} rotation={[Math.cos(i) * 0.6, i, Math.sin(i) * 0.6]}>
            <coneGeometry args={[0.04, 0.3, 6]} />
            <meshStandardMaterial color="#4e8b5f" roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Chair() {
  return (
    <group position={[0.35, 0, -1.95]} rotation={[0, 0.3, 0]}>
      <RoundedBox args={[0.95, 0.14, 0.88]} radius={0.06} position={[0, 0.8, 0]} castShadow>
        <meshStandardMaterial color={PALETTE.fabric} roughness={0.85} />
      </RoundedBox>
      {/* mesh backrest */}
      <group position={[0, 1.45, 0.45]} rotation={[0.12, 0, 0]}>
        <RoundedBox args={[0.9, 1.1, 0.06]} radius={0.04} castShadow>
          <meshStandardMaterial color="#1c1d22" roughness={0.6} />
        </RoundedBox>
        <mesh position={[0, 0, -0.035]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.78, 0.98]} />
          <meshStandardMaterial color="#3a3d46" roughness={1} />
        </mesh>
        <RoundedBox args={[0.5, 0.16, 0.1]} radius={0.04} position={[0, 0.66, 0]}>
          <meshStandardMaterial color="#1c1d22" />
        </RoundedBox>
      </group>
      {/* armrests */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.52, 0, 0.05]}>
          <mesh position={[0, 0.98, 0]}>
            <boxGeometry args={[0.04, 0.3, 0.06]} />
            {metal}
          </mesh>
          <RoundedBox args={[0.1, 0.05, 0.42]} radius={0.02} position={[0, 1.14, 0]}>
            {metal}
          </RoundedBox>
        </group>
      ))}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.62, 12]} />
        <meshStandardMaterial color="#9a9ea8" metalness={0.9} roughness={0.2} />
      </mesh>
      {Array.from({ length: 5 }).map((_, i) => (
        <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <mesh position={[0, 0.1, 0.3]} castShadow>
            <boxGeometry args={[0.06, 0.05, 0.6]} />
            {metal}
          </mesh>
          <mesh position={[0, 0.04, 0.58]}>
            <sphereGeometry args={[0.04, 10, 8]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function FloorLamp({ intro }) {
  const shade = useRef()
  const bulb = useRef()
  useFrame(() => {
    const on = clamp01((intro.current.t - T.lampOn) / 0.1)
    if (shade.current) shade.current.emissiveIntensity = 0.03 + 0.47 * on
    if (bulb.current) bulb.current.intensity = 4 * on
  })
  return (
    <group position={[-3.3, 0, -0.1]}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.04, 24]} />
        {metal}
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 2.4, 8]} />
        {metal}
      </mesh>
      <mesh position={[0, 2.45, 0]}>
        <cylinderGeometry args={[0.22, 0.3, 0.32, 24, 1, true]} />
        <meshStandardMaterial ref={shade} color="#e9dcc4" side={THREE.DoubleSide} emissive="#ffcf99" emissiveIntensity={0.5} />
      </mesh>
      <pointLight ref={bulb} position={[0.3, 2.2, -0.6]} intensity={4} distance={5} color={PALETTE.warm} />
    </group>
  )
}

function Plant() {
  return (
    <group position={[3.35, 0, -3.35]}>
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.24, 0.64, 24]} />
        <meshStandardMaterial color="#2c2e33" roughness={0.6} />
      </mesh>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2
        const tall = 0.9 + (i % 4) * 0.25
        return (
          <mesh key={i} position={[Math.cos(a) * 0.12, 0.64 + tall / 2, Math.sin(a) * 0.12]} rotation={[Math.sin(a) * 0.35, a, Math.cos(a) * 0.35]} castShadow>
            <coneGeometry args={[0.07, tall, 4]} />
            <meshStandardMaterial color={i % 2 ? '#3f7d52' : '#5a9a63'} roughness={0.8} />
          </mesh>
        )
      })}
    </group>
  )
}

/* ---------------------------------------------------------------- portfolio objects */

function DashboardTV() {
  const tex = useMemo(dashboardTexture, [])
  return (
    <group position={[2.85, 2.85, -3.94]}>
      <RoundedBox args={[1.95, 1.12, 0.05]} radius={0.015} castShadow>
        <meshStandardMaterial color="#0b0c0f" metalness={0.5} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[1.9, 1.07]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
}

function OpenToWork() {
  const tex = useMemo(openToWorkTexture, [])
  return (
    <group position={[-2.35, 3.95, -3.96]}>
      <mesh>
        <planeGeometry args={[1.8, 0.6]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0, 0.5]} intensity={2} distance={3} color="#d9ffe6" />
    </group>
  )
}

function Bookshelf() {
  const spines = useMemo(() => articleBooks.map((b) => spineTexture(b.title, b.color)), [])
  const badges = useMemo(
    () => [badgeTexture('📦', 'pub.dev', '#3d4f7a'), badgeTexture('🛒', 'Shopify', '#3d6b4f'), badgeTexture('🦈', 'Pull Shark', '#2f5f8a')],
    [],
  )
  const wood = <meshStandardMaterial color="#e3ddd2" roughness={0.6} />
  const shelves = [0.06, 0.95, 1.8, 2.65, 3.5]
  return (
    <group position={[-3.72, 0, -1.5]}>
      {[-1.15, 1.15].map((z) => (
        <mesh key={z} position={[0, 1.78, z]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 3.56, 0.06]} />
          {wood}
        </mesh>
      ))}
      <mesh position={[-0.26, 1.78, 0]} receiveShadow>
        <boxGeometry args={[0.02, 3.5, 2.3]} />
        <meshStandardMaterial color="#c9c2b6" />
      </mesh>
      {shelves.map((y) => (
        <mesh key={y} position={[0, y, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.55, 0.05, 2.3]} />
          {wood}
        </mesh>
      ))}
      {/* Medium articles as books */}
      {spines.map((tex, i) => {
        const h = 0.62 - (i % 3) * 0.05
        return (
          <group key={i} position={[0.02, 1.825 + h / 2, -0.85 + i * 0.18]} rotation={[i === 4 ? -0.18 : 0, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.42, h, 0.15]} />
              <meshStandardMaterial color={articleBooks[i].color} roughness={0.7} />
            </mesh>
            <mesh position={[0.211, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[0.15, h]} />
              <meshStandardMaterial map={tex} roughness={0.7} />
            </mesh>
          </group>
        )
      })}
      {/* trophy */}
      <group position={[0, 1.83, 0.65]}>
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.2, 0.12, 0.2]} />
          <meshStandardMaterial color="#1c1c1f" />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.03, 0.05, 0.18, 12]} />
          <meshStandardMaterial color="#d9b25b" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.16, 0.06, 0.26, 24]} />
          <meshStandardMaterial color="#d9b25b" metalness={1} roughness={0.2} />
        </mesh>
      </group>
      {/* achievement badges, framed */}
      {badges.map((tex, i) => (
        <group key={i} position={[0.02, 2.95, -0.7 + i * 0.6]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.42, 0.42, 0.02]} />
            <meshStandardMaterial color="#1c1c1f" />
          </mesh>
          <mesh position={[0, 0, 0.002]}>
            <circleGeometry args={[0.17, 32]} />
            <meshStandardMaterial map={tex} transparent roughness={0.6} />
          </mesh>
        </group>
      ))}
      {/* storage boxes, a plant and a couple of books */}
      {[-0.55, 0.05, 0.65].map((z, i) => (
        <RoundedBox key={z} args={[0.42, 0.34, 0.5]} radius={0.02} position={[0, 0.27, z]} castShadow>
          <meshStandardMaterial color={['#8a7a66', '#6d7c74', '#8a7a66'][i]} roughness={0.9} />
        </RoundedBox>
      ))}
      <group position={[0, 0.98, 0.6]}>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.12, 0.1, 0.24, 16]} />
          <meshStandardMaterial color="#2c2e33" />
        </mesh>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[Math.cos(i) * 0.06, 0.32, Math.sin(i) * 0.06]}>
            <sphereGeometry args={[0.09, 8, 6]} />
            <meshStandardMaterial color="#4e8b5f" />
          </mesh>
        ))}
      </group>
      {[-0.7, -0.5].map((z, i) => (
        <mesh key={z} position={[0, 1.13 + i * 0.03, z]} castShadow>
          <boxGeometry args={[0.4, 0.3 + i * 0.06, 0.12]} />
          <meshStandardMaterial color={['#3a3f4a', '#6b4f3a'][i]} />
        </mesh>
      ))}
    </group>
  )
}

function Whiteboard() {
  const tex = useMemo(whiteboardTexture, [])
  return (
    <group position={[-3.96, 2.3, 1.7]} rotation={[0, Math.PI / 2, 0]}>
      <RoundedBox args={[2.7, 1.72, 0.05]} radius={0.02} castShadow>
        <meshStandardMaterial color="#c9ccd2" metalness={0.6} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[2.6, 1.62]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.9, 0.06]}>
        <boxGeometry args={[1.4, 0.04, 0.1]} />
        <meshStandardMaterial color="#c9ccd2" metalness={0.6} roughness={0.3} />
      </mesh>
      {['#1f4fd6', '#d33f3f', '#1a9e55'].map((c, i) => (
        <mesh key={c} position={[-0.3 + i * 0.16, -0.86, 0.07]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 0.13, 8]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------------------------------------------------------------- lighting */

// Room lights fade up during the intro ("lights on"); screens stay lit the whole time.
function Lights({ intro }) {
  const amb = useRef()
  const hemi = useRef()
  const sun = useRef()
  const dusk = useRef()
  const { scene } = useThree()
  useFrame(() => {
    const f = THREE.MathUtils.lerp(0.05, 1, ramp(intro.current.t, T.roomFrom, T.roomTo))
    amb.current.intensity = 0.25 * f
    hemi.current.intensity = 0.35 * f
    sun.current.intensity = 1.3 * f
    dusk.current.intensity = 4 * THREE.MathUtils.lerp(0.35, 1, f)
    scene.environmentIntensity = f
  })
  return (
    <>
    <ambientLight ref={amb} intensity={0.25} />
    <hemisphereLight ref={hemi} args={['#c9d6ff', '#3a2c22', 0.35]} />
    <directionalLight
      ref={sun}
      position={[6, 9, 6]}
      intensity={1.3}
      color="#ffe8d1"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-7}
      shadow-camera-right={7}
      shadow-camera-top={7}
      shadow-camera-bottom={-7}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
    />
    {/* dusk light through the window */}
    <pointLight ref={dusk} position={[-2.35, 2.6, -3.3]} intensity={4} distance={4} color="#f0b48a" />
    </>
  )
}

/* ---------------------------------------------------------------- scene */

function Effects({ mobile }) {
  if (mobile) {
    return (
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.5} />
        <ToneMapping mode={ToneMappingMode.AGX} />
        <SMAA />
      </EffectComposer>
    )
  }
  return (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={0.6} distanceFalloff={0.6} intensity={2.2} quality="medium" />
      <Bloom mipmapBlur luminanceThreshold={1} intensity={0.6} radius={0.7} />
      <Vignette offset={0.3} darkness={0.5} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <SMAA />
    </EffectComposer>
  )
}

export default function Room({ focus, hovered, setHovered, onSelect, mobile, introDone, onIntroDone }) {
  const intro = useRef({ t: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? INTRO_END : 0, told: false })

  // any click, scroll or key press skips straight to the room
  useEffect(() => {
    const skip = () => {
      if (intro.current.t < INTRO_END) intro.current.t = INTRO_END
    }
    const events = ['pointerdown', 'wheel', 'keydown', 'touchstart']
    events.forEach((e) => window.addEventListener(e, skip, { passive: true }))
    return () => events.forEach((e) => window.removeEventListener(e, skip))
  }, [])

  useFrame((_, delta) => {
    const i = intro.current
    // the first frames are slow (shader compile), so hold the clock until rendering settles
    i.frames = (i.frames ?? 0) + 1
    if (i.t < INTRO_END && i.frames > 4) i.t = Math.min(INTRO_END, i.t + Math.min(delta, 0.1))
    // UI starts fading in while the camera is still settling, so the two blend
    if (i.t >= T.uiAt && !i.told) {
      i.told = true
      onIntroDone?.()
    }
  })

  const hotspot = (id, child) => (
    <Hotspot id={id} hovered={hovered} setHovered={setHovered} onSelect={onSelect}>
      {child}
    </Hotspot>
  )

  return (
    <>
      <CameraRig focus={focus} mobile={mobile} intro={intro} />
      <color attach="background" args={['#14151a']} />
      <fog attach="fog" args={['#14151a', 20, 42]} />

      {/* soft studio reflections for metals and glossy surfaces (procedural, nothing downloaded) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.2} color="#ffe2c4" position={[2, 5, 6]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#a9c8ff" position={[-6, 3, 0]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={0.6} color="#ffffff" position={[0, 6, -2]} scale={2} />
      </Environment>

      <Lights intro={intro} />

      <Shell />
      <Desk />
      <Keyboard />
      <MacBook />
      <DeskProps />
      <Chair />
      <FloorLamp intro={intro} />
      <Plant />

      {hotspot('projects', <Monitor intro={intro} />)}
      {hotspot('walidos', <DeskPhone />)}
      {hotspot('about', <PhotoFrame />)}
      {hotspot('skills', <DashboardTV />)}
      {hotspot('contact', <OpenToWork />)}
      {hotspot('achievements', <Bookshelf />)}
      {hotspot('experience', <Whiteboard />)}

      {Object.entries(HOTSPOTS).map(([id, h]) => (
        <Beacon key={id} position={h.beacon} active={hovered === id} visible={!focus && introDone} />
      ))}

      <Effects mobile={mobile} />
    </>
  )
}
