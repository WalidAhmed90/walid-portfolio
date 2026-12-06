import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { skills } from '../data/portfolio.js'

/*
 * Skill "app icons" that fly out of the phone and orbit it while the Skills section is active.
 * Each chip is a plane with a canvas-drawn texture (no font downloads needed).
 */

export function makeChipTexture(name, color, level) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 192
  const g = c.getContext('2d')
  const r = 70
  g.beginPath()
  g.roundRect(8, 8, 496, 176, r)
  g.fillStyle = 'rgba(14, 16, 32, 0.92)'
  g.fill()
  g.lineWidth = 6
  g.strokeStyle = color
  g.stroke()
  // coloured dot
  g.beginPath()
  g.arc(92, 96, 34, 0, Math.PI * 2)
  g.fillStyle = color
  g.fill()
  g.fillStyle = '#ffffff'
  g.font = '700 64px Inter, system-ui, sans-serif'
  g.textBaseline = 'middle'
  g.fillText(name, 150, 84)
  g.fillStyle = '#9aa3c7'
  g.font = '500 34px Inter, system-ui, sans-serif'
  g.fillText(`${level}%`, 152, 140)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export default function SkillOrbit({ active = false, ...props }) {
  const group = useRef()
  const chips = useRef([])
  const show = useRef(0)

  const items = useMemo(
    () =>
      skills.map((s, i) => ({
        ...s,
        tex: makeChipTexture(s.name, s.color, s.level),
        angle: (i / skills.length) * Math.PI * 2,
        // two tilted rings so chips don't overlap
        ring: i % 2,
        scale: 0.75 + (s.level - 85) / 40,
      })),
    [],
  )

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    show.current = THREE.MathUtils.damp(show.current, active ? 1 : 0, 4, delta)
    const v = show.current
    if (group.current) group.current.visible = v > 0.01

    items.forEach((it, i) => {
      const m = chips.current[i]
      if (!m) return
      const radius = (it.ring ? 2.35 : 1.85) * v
      const a = it.angle + t * (it.ring ? 0.22 : -0.3)
      const tilt = it.ring ? 0.35 : -0.25
      m.position.set(Math.cos(a) * radius, Math.sin(a) * radius * 0.55 + Math.sin(a) * tilt, Math.sin(a) * 0.9)
      const s = it.scale * v * (0.9 + Math.sin(t * 2 + i) * 0.04)
      m.scale.setScalar(Math.max(s, 0.0001))
      m.quaternion.copy(state.camera.quaternion) // always face the camera
      m.material.opacity = v
    })
  })

  return (
    <group ref={group} {...props}>
      {items.map((it, i) => (
        <mesh key={it.name} ref={(el) => (chips.current[i] = el)}>
          <planeGeometry args={[0.9, 0.34]} />
          <meshBasicMaterial map={it.tex} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
