import { useEffect, useRef, useState } from 'react'
import { clamp, hex, reducedMotion } from '../scene/palette'

const EDGE = 1.6 // how far the planet travels each way, in star radii

// Share of the star's disk hidden by a planet of radius k at distance d.
function covered(d: number, k: number) {
  d = Math.abs(d)
  if (d >= 1 + k) return 0
  if (d <= 1 - k) return k * k
  const a = Math.acos(clamp((d * d + k * k - 1) / (2 * d * k), -1, 1))
  const b = Math.acos(clamp((d * d + 1 - k * k) / (2 * d), -1, 1))
  const kite = Math.sqrt(Math.max(0, (1 + k - d) * (d + k - 1) * (d - k + 1) * (d + k + 1)))
  return (k * k * a + b - 0.5 * kite) / Math.PI
}

// A planet crosses its star while the brightness graph draws underneath.
export default function Transit() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  const state = useRef({ x: 0, k: 0.2, auto: false })
  const wake = useRef(() => {})
  const [size, setSize] = useState(20)

  const hold = (x: number) => {
    state.current.x = clamp(x, -EDGE, EDGE)
    state.current.auto = false
    slider.current!.value = String(state.current.x * 100)
    wake.current()
  }

  useEffect(() => {
    const canvas = canvasRef.current!
    const c = canvas.getContext('2d')!
    const s = state.current
    if (!reducedMotion()) Object.assign(s, { x: -EDGE, auto: true })
    const noise = Array.from({ length: 90 }, (_, i) => Math.sin(i * 12.9898) * Math.cos(i * 4.1414) * 1.6)
    let raf = 0
    let last = 0
    let visible = false

    const draw = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      if (s.auto) {
        s.x = s.x + dt * 0.42 > EDGE ? -EDGE : s.x + dt * 0.42
        slider.current!.value = String(s.x * 100)
      }
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const dpr = Math.min(2, devicePixelRatio)
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.clearRect(0, 0, w, h)
      const u = w / 3.4
      const R = Math.min(u, h * 0.24)
      const cx = w / 2
      const cy = h * 0.33
      const halo = c.createRadialGradient(cx, cy, R * 0.9, cx, cy, cy)
      halo.addColorStop(0, '#dfcba238')
      halo.addColorStop(1, '#dfcba200')
      c.fillStyle = halo
      c.fillRect(cx - cy, 0, cy * 2, cy * 2)
      const disk = c.createRadialGradient(cx, cy, 0, cx, cy, R)
      disk.addColorStop(0, '#efe0bd')
      disk.addColorStop(0.7, '#dcc497')
      disk.addColorStop(1, '#b08f72')
      c.fillStyle = disk
      c.beginPath()
      c.arc(cx, cy, R, 0, 7)
      c.fill()
      c.fillStyle = '#1f2536'
      c.strokeStyle = hex.mist
      c.lineWidth = 1.2
      c.beginPath()
      c.arc(cx + s.x * R, cy, s.k * R, 0, 7)
      c.fill()
      c.stroke()

      const at = (x: number) => cx + x * u
      const base = h * 0.72
      const y = (x: number) => base + (covered(x, s.k) / 0.09) * h * 0.24
      c.fillStyle = hex.mist
      c.globalAlpha = 0.6
      noise.forEach((n, i) => {
        const x = -EDGE + (i / 89) * EDGE * 2
        if (x > s.x) return
        c.beginPath()
        c.arc(at(x), y(x) + n * h * 0.007, 1.8, 0, 7)
        c.fill()
      })
      const trace = (to: number, alpha: number) => {
        c.globalAlpha = alpha
        c.beginPath()
        for (let x = -EDGE; x <= to; x += 0.01) c.lineTo(at(x), y(x))
        c.stroke()
      }
      c.strokeStyle = c.fillStyle = hex.ivory
      c.lineWidth = 2
      trace(EDGE, 0.2)
      trace(s.x, 0.95)
      c.globalAlpha = 1
      c.beginPath()
      c.arc(at(s.x), y(s.x), 5, 0, 7)
      c.fill()
      c.font = "15px 'Instrument Sans Variable', sans-serif"
      c.fillText('Brightness of the star', at(-EDGE), base - 16)
      if (visible && s.auto) raf = requestAnimationFrame(draw)
      else last = 0
    }
    wake.current = () => {
      raf ||= requestAnimationFrame(draw)
    }
    const watcher = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake.current()
    })
    const sizer = new ResizeObserver(() => wake.current())
    watcher.observe(canvas)
    sizer.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      watcher.disconnect()
      sizer.disconnect()
    }
  }, [])

  const drag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    hold(((e.clientX - r.left) / r.width - 0.5) * 3.4)
  }

  return (
    <div className="transit" data-fade data-no-wave>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="A planet crossing its star, with the star’s brightness drawn underneath"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag(e)
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && drag(e)}
      />
      <div className="sliders">
        <label>
          Planet position
          <input ref={slider} type="range" min={-160} max={160} defaultValue={0} onChange={(e) => hold(Number(e.target.value) / 100)} />
        </label>
        <label>
          Planet size
          <input
            type="range"
            min={6}
            max={30}
            value={size}
            onChange={(e) => {
              setSize(Number(e.target.value))
              state.current.k = Number(e.target.value) / 100
              wake.current()
            }}
          />
        </label>
      </div>
      <p className="note">At full crossing, this planet hides about {(size * size * 0.01).toFixed(1)}% of its star’s light.</p>
    </div>
  )
}
