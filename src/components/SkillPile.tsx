import Matter from 'matter-js'
import { useEffect, useRef } from 'react'
import { skills, type SkillGroup } from '../content'
import { reducedMotion } from '../scene/palette'

const groups = Object.keys(skills) as SkillGroup[]

// Real DOM chips driven by a physics engine. Without motion they stay a plain list.
export default function SkillPile() {
  const ref = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const box = ref.current!
    if (reducedMotion()) return
    const { Engine, Bodies, Body, Composite, Constraint } = Matter
    const chips = [...box.querySelectorAll<HTMLElement>('li')]
    const engine = Engine.create({ enableSleeping: true })
    let W = box.clientWidth
    let H = box.clientHeight
    let frame = 0
    let running = false
    let dropped = false
    let grab: Matter.Constraint | null = null
    let grabbed: HTMLElement | null = null

    box.classList.add('live')
    const sizes = chips.map((c) => ({ w: c.offsetWidth, h: c.offsetHeight }))
    const bodies = sizes.map(({ w, h }, i) =>
      Bodies.rectangle(
        Math.min(W - w / 2 - 8, Math.max(w / 2 + 8, ((i * 0.618034) % 1) * W)),
        -60 - i * 46,
        w,
        h,
        { chamfer: { radius: h / 2 - 1 }, restitution: 0.35, friction: 0.35, angle: ((i % 5) - 2) * 0.12 },
      ),
    )
    let walls: Matter.Body[] = []
    const buildWalls = () => {
      Composite.remove(engine.world, walls)
      const fixed = { isStatic: true }
      walls = [
        Bodies.rectangle(W / 2, H + 100, W + 400, 200, fixed),
        Bodies.rectangle(-100, H / 2 - 1000, 200, H + 4000, fixed),
        Bodies.rectangle(W + 100, H / 2 - 1000, 200, H + 4000, fixed),
      ]
      Composite.add(engine.world, walls)
    }
    buildWalls()

    const paint = () =>
      bodies.forEach((b, i) => {
        chips[i].style.transform = `translate(${b.position.x - sizes[i].w / 2}px, ${b.position.y - sizes[i].h / 2}px) rotate(${b.angle}rad)`
      })
    paint()

    let last = 0
    let owed = 0
    const loop = (now: number) => {
      owed += Math.min(50, last ? now - last : 16)
      last = now
      while (owed >= 16) {
        Engine.update(engine, 16)
        owed -= 16
      }
      paint()
      if (running) frame = requestAnimationFrame(loop)
    }

    const watcher = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !dropped) {
          dropped = true
          Composite.add(engine.world, bodies)
        }
        running = e.isIntersecting
        cancelAnimationFrame(frame)
        last = 0
        if (running) frame = requestAnimationFrame(loop)
      },
      { threshold: 0.15 },
    )
    watcher.observe(box)

    const point = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      return { x: e.clientX - r.left, y: Math.min(H - 5, e.clientY - r.top) }
    }
    const down = (e: PointerEvent) => {
      const chip = (e.target as Element).closest('li')
      const i = chip ? chips.indexOf(chip as HTMLElement) : -1
      if (i < 0 || !dropped) return
      e.preventDefault()
      const b = bodies[i]
      const p = point(e)
      bodies.forEach((x) => Matter.Sleeping.set(x, false))
      grab = Constraint.create({
        pointA: p,
        bodyB: b,
        pointB: { x: p.x - b.position.x, y: p.y - b.position.y },
        length: 0,
        stiffness: 0.12,
        damping: 0.12,
      })
      Composite.add(engine.world, grab)
      grabbed = chip as HTMLElement
      grabbed.classList.add('held')
      box.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (grab) grab.pointA = point(e)
    }
    const up = () => {
      if (!grab) return
      Composite.remove(engine.world, grab)
      grab = null
      grabbed?.classList.remove('held')
      // keep throws inside what the walls can catch
      bodies.forEach((b) => {
        if (b.speed > 38) Body.setVelocity(b, { x: (b.velocity.x / b.speed) * 38, y: (b.velocity.y / b.speed) * 38 })
      })
    }
    box.addEventListener('pointerdown', down)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerup', up)
    box.addEventListener('pointercancel', up)

    const sizer = new ResizeObserver(() => {
      if (box.clientWidth === W && box.clientHeight === H) return
      W = box.clientWidth
      H = box.clientHeight
      buildWalls()
      bodies.forEach((b, i) => {
        Matter.Sleeping.set(b, false)
        Body.setPosition(b, {
          x: Math.min(W - sizes[i].w / 2, Math.max(sizes[i].w / 2, b.position.x)),
          y: Math.min(H - sizes[i].h, b.position.y),
        })
      })
    })
    sizer.observe(box)

    return () => {
      running = false
      cancelAnimationFrame(frame)
      watcher.disconnect()
      sizer.disconnect()
      box.removeEventListener('pointerdown', down)
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerup', up)
      box.removeEventListener('pointercancel', up)
      box.classList.remove('live')
      chips.forEach((c) => (c.style.transform = ''))
      Engine.clear(engine)
    }
  }, [])

  return (
    <div className="skills" data-fade data-no-wave>
      <div className="skills-head">
        <h2>Pick up what I work with</h2>
        <p className="legend">
          {groups.map((g, i) => (
            <span key={g} className={`key g${i}`}>
              {g}
            </span>
          ))}
        </p>
      </div>
      <ul ref={ref} className="pile">
        {groups.flatMap((g, i) =>
          skills[g].map((s) => (
            <li key={s} className={`g${i}`}>
              {s}
            </li>
          )),
        )}
      </ul>
    </div>
  )
}
