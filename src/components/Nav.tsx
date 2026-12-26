import { useEffect, useRef, useState } from 'react'
import { person } from '../content'

const sections = ['Experience', 'Projects', 'Skills', 'Education', 'Play', 'Contact']

// Wide screens show every link. Phones show a Menu button that opens them in a panel.
export default function Nav() {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open])

  return (
    <header className={open ? 'nav open' : 'nav'}>
      {open && <div className="scrim" data-no-wave onClick={close} />}
      <a href="#top" onClick={close}>
        {person.first} {person.last}
      </a>
      <button ref={button} className="menu" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="menu" aria-label="Main">
        {sections.map((s) => (
          <a key={s} href={`#${s.toLowerCase()}`} onClick={close}>
            {s}
          </a>
        ))}
        {person.resume && (
          <a href={person.resume} onClick={close}>
            Resume
          </a>
        )}
      </nav>
    </header>
  )
}
