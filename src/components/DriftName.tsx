import { useEffect, useRef } from 'react'
import { person } from '../content'
import { clamp, reducedMotion } from '../scene/palette'

const REST = 0.3 // where the swell settles when nobody is hovering

// A swell drifts through the letters, following the cursor along a normal curve.
export default function DriftName() {
  const ref = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const title = ref.current!
    const calm = reducedMotion()
    const letters = [...title.querySelectorAll<HTMLElement>('[data-at]')].map((el) => ({ el, at: Number(el.dataset.at), now: 0 }))
    const last = title.querySelector('.name:last-child')!
    let goal = REST
    let centre = calm ? REST : -0.5
    let prev = 0
    let raf = 0
    let alive = true

    const step = (t: number) => {
      const dt = Math.min(0.05, prev ? (t - prev) / 1000 : 0.016)
      prev = t
      centre += (goal - centre) * (calm ? 1 : 1 - Math.exp(-dt * 5))
      let busy = Math.abs(goal - centre) > 0.002
      for (const l of letters) {
        const swell = Math.exp(-(((l.at - centre) / 0.21) ** 2))
        l.now += (swell - l.now) * (calm ? 1 : 1 - Math.exp(-dt * 9))
        if (Math.abs(swell - l.now) > 0.003) busy = true
        l.el.style.fontVariationSettings = `'wdth' ${(62 + 88 * l.now).toFixed(1)}, 'wght' ${(250 + 90 * l.now).toFixed(0)}`
        l.el.style.transform = `translateY(${(-0.035 * l.now).toFixed(4)}em)`
      }
      raf = busy ? requestAnimationFrame(step) : 0
      if (!busy) prev = 0
    }
    const wake = () => {
      if (alive) raf ||= requestAnimationFrame(step)
    }
    const move = (e: PointerEvent) => {
      if (calm || scrollY > innerHeight) return
      const box = title.getBoundingClientRect()
      const row = last.getBoundingClientRect()
      const hovering = e.clientY > box.top - 60 && e.clientY < box.bottom + 40 && e.clientX < row.right + 90
      goal = hovering ? clamp((e.clientX - row.left) / row.width, -0.05, 1.05) : REST
      wake()
    }
    addEventListener('pointermove', move, { passive: true })
    document.fonts.ready.then(wake)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move)
    }
  }, [])

  return (
    <h1 ref={ref}>
      <span className="sr-only">{`${person.first} ${person.last}`}</span>
      {[person.first, person.last].map((word) => (
        <span key={word} className="name" aria-hidden="true">
          {[...word].map((ch, i) => (
            <span key={i} data-at={(i + 0.5) / word.length}>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}
