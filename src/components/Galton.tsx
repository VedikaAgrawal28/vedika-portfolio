import { useCallback, useEffect, useRef, useState } from 'react'
import { hex, reducedMotion } from '../scene/palette'

const ROWS = 12
const BINS = ROWS + 1
const COLORS = [hex.champagne, hex.rose, hex.mist, hex.sage, hex.lavender]

type Ball = { path: number[]; t: number; color: string }

function binomial(p: number) {
  const out: number[] = []
  let c = 1
  for (let k = 0; k <= ROWS; k++) {
    out.push(c * p ** k * (1 - p) ** (ROWS - k))
    c = (c * (ROWS - k)) / (k + 1)
  }
  return out
}

// Real chance: every ball flips a coin at each of the 12 pegs it meets.
export default function Galton() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const world = useRef({ balls: [] as Ball[], bins: Array.from({ length: BINS }, () => [] as string[]), queue: 0, wait: 0 })
  const lean = useRef(0.5)
  const wake = useRef(() => {})
  const [tilt, setTilt] = useState(50)
  const [landed, setLanded] = useState({ n: 0, mean: 0 })

  const report = useCallback(() => {
    const { bins } = world.current
    const n = bins.reduce((a, b) => a + b.length, 0)
    const sum = bins.reduce((a, b, k) => a + b.length * k, 0)
    setLanded({ n, mean: n ? sum / n : 0 })
  }, [])

  const roll = (): Ball => {
    const path = [0]
    for (let r = 0; r < ROWS; r++) path.push(path[r] + (Math.random() < lean.current ? 1 : 0))
    return { path, t: 0, color: COLORS[Math.floor(Math.random() * COLORS.length)] }
  }

  const drop = (count: number) => {
    const w = world.current
    if (reducedMotion()) {
      for (let i = 0; i < count; i++) {
        const b = roll()
        w.bins[b.path[ROWS]].push(b.color)
      }
      report()
    } else {
      w.queue = Math.min(600, w.queue + count)
    }
    wake.current()
  }

  const clear = () => {
    world.current.balls = []
    world.current.queue = 0
    world.current.bins.forEach((b) => (b.length = 0))
    report()
    wake.current()
  }

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let W = 0
    let H = 0
    let frame = 0
    let last = 0
    let visible = false

    const draw = (now: number) => {
      frame = 0
      const w = world.current
      const dt = Math.min(0.04, last ? (now - last) / 1000 : 0.016)
      last = now

      w.wait -= dt
      while (w.queue > 0 && w.wait <= 0) {
        w.balls.push(roll())
        w.queue--
        w.wait += 0.028
      }
      if (w.queue === 0) w.wait = 0

      const gap = W / (BINS + 0.6)
      const top = H * 0.05
      const rowH = (H * 0.5) / ROWS
      const pegsEnd = top + ROWS * rowH
      const x = (row: number, k: number) => W / 2 + (k - row / 2) * gap
      const n = w.bins.reduce((a, b) => a + b.length, 0)
      const tallest = Math.max(...w.bins.map((b) => b.length))
      const ballR = Math.min(gap * 0.2, 9)
      const room = H - pegsEnd - ballR * 3
      const step = Math.min(ballR * 1.9, room / Math.max(1, tallest * 1.12))

      let didLand = false
      for (const b of w.balls) b.t += dt * 7.5
      w.balls = w.balls.filter((b) => {
        const k = b.path[ROWS]
        const floorY = H - ballR - w.bins[k].length * step
        const fall = (b.t - ROWS) * rowH * 2.6
        if (b.t >= ROWS && pegsEnd + fall >= floorY) {
          w.bins[k].push(b.color)
          didLand = true
          return false
        }
        return true
      })
      if (didLand) report()

      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = 'rgba(246,243,255,.12)'
      for (let k = 0; k <= BINS; k++) ctx.fillRect(x(ROWS, k - 0.5) - 1, pegsEnd + rowH, 2, H)

      ctx.fillStyle = hex.mist
      for (let r = 0; r < ROWS; r++)
        for (let k = 0; k <= r; k++) {
          ctx.beginPath()
          ctx.arc(x(r, k), top + (r + 0.62) * rowH, Math.max(2, gap * 0.07), 0, 7)
          ctx.fill()
        }

      const dot = (cx: number, cy: number, color: string) => {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(cx, cy, ballR, 0, 7)
        ctx.fill()
      }
      w.bins.forEach((bin, k) => bin.forEach((c, i) => dot(x(ROWS, k), H - ballR - i * step, c)))
      for (const b of w.balls) {
        const r = Math.min(ROWS, Math.floor(b.t))
        if (r >= ROWS) dot(x(ROWS, b.path[ROWS]), pegsEnd + (b.t - ROWS) * rowH * 2.6, b.color)
        else {
          const f = b.t - r
          const side = f * f * (3 - 2 * f)
          const x0 = x(r, b.path[r])
          const x1 = x(r + 1, b.path[r + 1])
          // small hop off each peg
          const y = top + (r + f) * rowH - Math.sin(f * Math.PI) * rowH * 0.28
          dot(x0 + (x1 - x0) * side, y, b.color)
        }
      }

      if (n >= 20) {
        const want = binomial(lean.current)
        ctx.strokeStyle = hex.ivory
        ctx.lineWidth = 3
        ctx.lineJoin = 'round'
        ctx.beginPath()
        const pts = want.map((p, k) => [x(ROWS, k), H - 2 - p * n * step])
        ctx.moveTo(pts[0][0], pts[0][1])
        for (let k = 0; k < ROWS; k++) {
          const p0 = pts[Math.max(0, k - 1)]
          const [p1, p2] = [pts[k], pts[k + 1]]
          const p3 = pts[Math.min(ROWS, k + 2)]
          ctx.bezierCurveTo(
            p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
            p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
            p2[0], p2[1],
          )
        }
        ctx.stroke()
      }

      if (visible && (w.balls.length || w.queue)) frame = requestAnimationFrame(draw)
      else last = 0
    }

    wake.current = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    const sizer = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio)
      W = canvas.clientWidth
      H = canvas.clientHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      wake.current()
    })
    sizer.observe(canvas)
    const watcher = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake.current()
    })
    watcher.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      sizer.disconnect()
      watcher.disconnect()
    }
  }, [report])

  const expected = (ROWS * tilt) / 100
  return (
    <div className="galton" data-fade data-no-wave>
      <div className="galton-text">
        <h2>Randomness has a shape</h2>
        <p>
          Each ball flips a coin at 12 pegs. One ball tells you nothing. A few hundred settle
          into a bell curve.
        </p>
        <div className="buttons">
          <button className="solid" onClick={() => drop(100)}>
            Drop 100 balls
          </button>
          <button onClick={() => drop(1)}>Drop one</button>
          <button onClick={clear} disabled={!landed.n}>
            Clear
          </button>
        </div>
        <label className="lean">
          <span>Bias the pegs: {tilt}% chance of going right</span>
          <input
            type="range"
            min={20}
            max={80}
            value={tilt}
            onChange={(e) => {
              setTilt(Number(e.target.value))
              lean.current = Number(e.target.value) / 100
              clear()
            }}
          />
        </label>
        <p className="readout">
          {landed.n
            ? `${landed.n} landed. Average slot ${landed.mean.toFixed(2)}, theory says ${expected.toFixed(2)}.`
            : 'The board is empty. Drop some balls to start.'}
        </p>
      </div>
      <canvas ref={canvasRef} role="img" aria-label={`Galton board with ${landed.n} balls landed`} />
    </div>
  )
}
