import { useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles, Stars } from '@react-three/drei'
import * as THREE from 'three'
import Phone from './Phone.jsx'
import SkillOrbit from './SkillOrbit.jsx'

/* Fixed full-screen 3D background: starfield + the phone + skill orbit. */

function Rig({ active, progress, portal, phoneProps }) {
  const holder = useRef()
  const { size, viewport } = useThree()
  const mobile = size.width < 900

  useFrame((state, delta) => {
    // desktop: phone sits in the right half; mobile: centred and smaller
    const targetX = mobile ? 0 : viewport.width * 0.22
    const targetY = mobile ? 0.35 : 0
    const targetScale = mobile ? 0.72 : 0.88
    const h = holder.current
    if (!h) return
    h.position.x = THREE.MathUtils.damp(h.position.x, targetX, 4, delta)
    h.position.y = THREE.MathUtils.damp(h.position.y, targetY, 4, delta)
    h.scale.setScalar(THREE.MathUtils.damp(h.scale.x, targetScale, 4, delta))

    // camera drifts slowly with overall scroll progress
    const p = progress.current
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, Math.sin(p * Math.PI * 2) * 0.4, 2, delta)
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, -p * 0.3, 2, delta)
    state.camera.lookAt(0, 0, 0)
  })

  return (
    <group ref={holder}>
      <Phone app={active} portal={portal} {...phoneProps} />
      <SkillOrbit active={active === 2} />
    </group>
  )
}

function StarField({ progress }) {
  const ref = useRef()
  useFrame((_, delta) => {
    if (!ref.current) return
    ref.current.rotation.y += delta * 0.01
    ref.current.rotation.x = progress.current * 0.6
  })
  return (
    <group ref={ref}>
      <Stars radius={60} depth={40} count={3500} factor={3} saturation={0} fade speed={0.6} />
    </group>
  )
}

export default function Scene({ active, progress, phoneProps }) {
  // drei Html mounts into this stable element; its default target changes after
  // the canvas connects, which remounts the Html root and leaves the screen empty
  const portal = useRef()
  return (
    <div ref={portal} style={{ position: 'absolute', inset: 0 }}>
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 7], fov: 35 }} gl={{ antialias: true }}>
      <color attach="background" args={['#05050c']} />
      <fog attach="fog" args={['#05050c', 12, 40]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 5]} intensity={1.4} />
      <pointLight position={[-4, 2, 2]} intensity={30} color="#00e5ff" />
      <pointLight position={[4, -2, -2]} intensity={40} color="#a855f7" />
      <pointLight position={[0, 0, -4]} intensity={25} color="#7c3aed" />

      <StarField progress={progress} />
      <Sparkles count={60} scale={[14, 8, 6]} size={2.5} speed={0.3} color="#7fe9ff" opacity={0.6} />
      <Rig active={active} progress={progress} portal={portal} phoneProps={phoneProps} />
    </Canvas>
    </div>
  )
}
