import { useEffect, useRef, useState } from 'react'
import DriftName from './components/DriftName'
import Galton from './components/Galton'
import SkillPile from './components/SkillPile'
import Transit from './components/Transit'
import { background, chapters, person } from './content'
import type { Drawing, Sky } from './scene/sky'

// The order of [data-stop] sections must match makeStops() in scene/constellations.ts.
export default function App() {
  const host = useRef<HTMLDivElement>(null)
  const sky = useRef<Sky | null>(null)
  const [drawing, setDrawing] = useState<Drawing>({ lines: 0, started: false })

  useEffect(() => {
    let on = true
    // Loaded separately so the text appears first.
    import('./scene/sky').then(({ createSky }) => {
      if (on && host.current) sky.current = createSky(host.current, setDrawing)
    })
    return () => {
      on = false
      sky.current?.destroy()
      sky.current = null
    }
  }, [])

  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <div className="backdrop" />
      <div ref={host} className="sky" aria-hidden="true" />
      <header className="nav">
        <a href="#top">Vedika Agrawal</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#play">Play</a>
          <a href="#background">Background</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section id="top" className="chapter hero left" data-stop>
          <div className="pin">
            <div className="text" data-fade>
              <DriftName />
              <p className="lead">{person.intro}</p>
              <p>{person.status}</p>
              <p className="note">That’s Orion. Move your cursor or finger past it to bend the space around the stars.</p>
            </div>
          </div>
        </section>

        <div id="work">
          {chapters.map((c, i) => (
            <article key={c.id} id={c.id} className={`chapter ${i % 2 ? 'left' : 'right'} ${c.id === 'exoplanets' ? 'with-transit' : ''}`} data-stop>
              <div className="pin">
                <div className="text" data-fade>
                  <h2>{c.title}</h2>
                  <p className="kind">{c.kind}</p>
                  <p className="lead">{c.lead}</p>
                  <ul>
                    {c.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <p className="kind">Built with {c.tools}</p>
                  {c.link && (
                    <a className="button" href={c.link}>
                      See the project
                    </a>
                  )}
                  <p className="note">{c.stars}</p>
                </div>
                {c.id === 'exoplanets' && <Transit />}
              </div>
            </article>
          ))}
        </div>

        <section id="play" className="panel" data-stop>
          <Galton />
        </section>

        <section id="draw" data-stop>
          <div className="pin">
            <div className="text" data-fade>
              <h2>Draw your own constellation</h2>
              <p className="lead" aria-live="polite">
                {drawing.lines
                  ? `Your constellation has ${drawing.lines} ${drawing.lines === 1 ? 'line' : 'lines'}. Keep going.`
                  : drawing.started
                    ? 'Now pick another star to join it to.'
                    : 'Pick any star, then another to join them.'}
              </p>
              <div className="buttons">
                <button className="solid" onClick={() => sky.current?.auto()}>
                  Draw one for me
                </button>
                <button disabled={!drawing.started} onClick={() => sky.current?.lift()}>
                  Start a new line
                </button>
                <button disabled={!drawing.started && !drawing.lines} onClick={() => sky.current?.wipe()}>
                  Clear
                </button>
              </div>
            </div>
          </div>
        </section>

        <section id="skills" className="panel" data-stop>
          <SkillPile />
        </section>

        <section id="background" className="panel background" data-stop>
          <div data-fade>
            <h2>Where I’ve trained</h2>
            <dl>
              {background.map((b) => (
                <div key={b.what}>
                  <dt>{b.when}</dt>
                  <dd>
                    <h3>{b.what}</h3>
                    <p className="kind">{b.where}</p>
                    <p>{b.note}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="contact" data-stop>
          <div className="contact-copy" data-fade>
            <h2 className="sr-only">Say hello</h2>
            <p className="lead">I’m looking for a team building AI or software that has to be right.</p>
            <div className="buttons">
              <a className="button solid" href={`mailto:${person.email}`}>
                Email me
              </a>
              <a className="button" href={person.linkedin}>
                LinkedIn
              </a>
              {person.github && (
                <a className="button" href={person.github}>
                  GitHub
                </a>
              )}
              {person.resume && (
                <a className="button" href={person.resume}>
                  Resume
                </a>
              )}
            </div>
            <p>{person.email}</p>
            <p className="note">The constellations illustrate each project. They aren’t plots of the data.</p>
          </div>
        </section>
      </main>
    </>
  )
}
