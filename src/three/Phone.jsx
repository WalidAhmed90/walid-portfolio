import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import PhoneScreen from '../phone/PhoneScreen.jsx'

/*
 * A 3D Android phone whose screen is real HTML (PhoneScreen).
 * When `app` changes the phone does a full spin and swaps the app while its back faces the camera.
 */

const BODY = { w: 1.62, h: 3.42, d: 0.17 }
const SCREEN_PX = { w: 300, h: 650 }
const SCREEN_WORLD_W = 1.48
// drei Html (transform mode): world units = px * distanceFactor / 400
const DISTANCE_FACTOR = (SCREEN_WORLD_W * 400) / SCREEN_PX.w
const SPIN_TIME = 1.0
const Z_RANGE = [10, 0] // stable array: a new one each render remounts drei's Html root

const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)

function useLogoTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    const grad = g.createLinearGradient(0, 0, 256, 256)
    grad.addColorStop(0, '#00e5ff')
    grad.addColorStop(1, '#a855f7')
    g.fillStyle = grad
    g.font = '800 170px Inter, system-ui, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('W', 128, 140)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
}

function CameraIsland() {
  const lens = (x, y, r) => (
    <group position={[x, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[r, r, 0.05, 32]} />
        <meshStandardMaterial color="#2a2c33" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.03, 0]}>
        <cylinderGeometry args={[r * 0.62, r * 0.62, 0.02, 32]} />
        <meshStandardMaterial color="#05060a" metalness={0.2} roughness={0.05} />
      </mesh>
    </group>
  )
  return (
    <group position={[-0.32, 1.22, -BODY.d / 2 - 0.02]} rotation={[0, Math.PI, 0]}>
      <RoundedBox args={[0.78, 0.62, 0.05]} radius={0.12} smoothness={4}>
        <meshStandardMaterial color="#14151b" metalness={0.6} roughness={0.3} />
      </RoundedBox>
      {lens(-0.17, 0.13, 0.12)}
      {lens(0.17, 0.13, 0.12)}
      {lens(-0.17, -0.15, 0.1)}
      <mesh position={[0.19, -0.15, 0.03]}>
        <circleGeometry args={[0.04, 16]} />
        <meshBasicMaterial color="#fff6d8" />
      </mesh>
    </group>
  )
}

export default function Phone({ app = 0, portal, booting = false, onBuildTap, dev, animScale = 1, ...props }) {
  const intro = useRef(-1) // time the power-on flight started
  const base = useRef({ rx: 0, ry: -0.28 })
  const group = useRef()
  const spinner = useRef()
  const screenRef = useRef()
  const logo = useLogoTexture()

  const [shownApp, setShownApp] = useState(app)
  const spin = useRef({ start: -1, swapped: true, target: app })
  const mouse = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // remember the newest requested app; the frame loop starts the spin
  useEffect(() => {
    spin.current.target = app
  }, [app])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const s = spin.current
    const k = 1 - Math.pow(0.002, delta)

    // power-on intro: fly up from below while turning to face the camera
    if (intro.current < 0) intro.current = t
    const ip = Math.min((t - intro.current) / (1.8 * animScale), 1)
    const ie = 1 - Math.pow(1 - ip, 3)
    const introY = (1 - ie) * -5
    const introRy = (1 - ie) * Math.PI * 1.5
    const introRx = (1 - ie) * 0.6

    // start a spin when the requested app differs from the one shown
    if (s.start < 0 && s.target !== shownApp) {
      s.start = t
      s.swapped = false
    }

    let spinAngle = 0
    if (s.start >= 0) {
      const p = Math.min((t - s.start) / (SPIN_TIME * animScale), 1)
      spinAngle = easeInOut(p) * Math.PI * 2
      if (!s.swapped && p >= 0.5) {
        s.swapped = true
        setShownApp(s.target)
      }
      if (p >= 1) s.start = -1
    }

    if (spinner.current) {
      spinner.current.rotation.y = spinAngle
      // hide the HTML screen while the back of the phone faces the camera
      const total = spinAngle + introRy
      const a = ((total % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
      const facingAway = a > Math.PI / 2 && a < (Math.PI * 3) / 2
      if (screenRef.current) screenRef.current.style.visibility = facingAway ? 'hidden' : 'visible'
    }

    // idle float + tilt toward the mouse (base values kept separately so the intro offset never accumulates)
    if (group.current) {
      const { x, y } = mouse.current
      const b = base.current
      b.ry = THREE.MathUtils.lerp(b.ry, -0.28 + x * 0.25, k * 0.5)
      b.rx = THREE.MathUtils.lerp(b.rx, -y * 0.12, k * 0.5)
      group.current.rotation.set(b.rx + introRx, b.ry + introRy, Math.sin(t * 0.6) * 0.025)
      group.current.position.y = Math.sin(t * 0.9) * 0.06 + introY
    }
  })

  return (
    <group {...props}>
      <group ref={group}>
        <group ref={spinner}>
          {/* body / frame */}
          <RoundedBox args={[BODY.w, BODY.h, BODY.d]} radius={0.2} smoothness={8}>
            <meshPhysicalMaterial color="#1d1f27" metalness={0.75} roughness={0.28} clearcoat={1} clearcoatRoughness={0.2} />
          </RoundedBox>
          {/* black glass front */}
          <RoundedBox args={[BODY.w - 0.06, BODY.h - 0.06, 0.02]} radius={0.18} smoothness={8} position={[0, 0, BODY.d / 2 - 0.005]}>
            <meshPhysicalMaterial color="#020205" roughness={0.05} clearcoat={1} />
          </RoundedBox>
          {/* glossy back with logo */}
          <RoundedBox args={[BODY.w - 0.06, BODY.h - 0.06, 0.02]} radius={0.18} smoothness={8} position={[0, 0, -BODY.d / 2 + 0.005]}>
            <meshPhysicalMaterial color="#232533" metalness={0.3} roughness={0.15} clearcoat={1} />
          </RoundedBox>
          <mesh position={[0, -0.1, -BODY.d / 2 - 0.008]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.7, 0.7]} />
            <meshBasicMaterial map={logo} transparent toneMapped={false} />
          </mesh>
          <CameraIsland />
          {/* side buttons */}
          <RoundedBox args={[0.04, 0.5, 0.07]} radius={0.015} position={[BODY.w / 2 + 0.01, 0.75, 0]}>
            <meshStandardMaterial color="#2b2e38" metalness={0.8} roughness={0.3} />
          </RoundedBox>
          <RoundedBox args={[0.04, 0.28, 0.07]} radius={0.015} position={[BODY.w / 2 + 0.01, 0.2, 0]}>
            <meshStandardMaterial color="#2b2e38" metalness={0.8} roughness={0.3} />
          </RoundedBox>

          {/* live HTML screen */}
          <Html
            transform
            portal={portal}
            position={[0, 0, BODY.d / 2 + 0.012]}
            distanceFactor={DISTANCE_FACTOR}
            zIndexRange={Z_RANGE}
          >
            <div ref={screenRef}>
              <PhoneScreen app={shownApp} booting={booting} onBuildTap={onBuildTap} dev={dev} />
            </div>
          </Html>
        </group>
      </group>
    </group>
  )
}
