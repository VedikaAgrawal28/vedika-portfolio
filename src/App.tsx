import { useEffect, useRef, useState, type ReactNode } from 'react'
import DriftName from './components/DriftName'
import Galton from './components/Galton'
import SkillPile from './components/SkillPile'
import Transit from './components/Transit'
import { background, chapters, person, type Chapter } from './content'
import type { Drawing, Sky } from './scene/sky'

const [job, ...projects] = chapters

function Entry({ c, side, children }: { c: Chapter; side: 'left' | 'right'; children: ReactNode }) {
  return (
    <article id={c.id} className={`chapter ${side} ${c.id === 'exoplanets' ? 'with-transit' : ''}`} data-stop>
      <div className="pin">
        <div className="text" data-fade>
          {children}
          <h3>{c.title}</h3>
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
          {c.note && <p className="note">{c.note}</p>}
        </div>
        {c.id === 'exoplanets' && <Transit />}
      </div>
    </article>
  )
}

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
      <a className="skip" href="#experience">
        Skip to experience
      </a>
      <div className="backdrop" />
      <div ref={host} className="sky" aria-hidden="true" />
      <header className="nav">
        <a href="#top">Vedika Agrawal</a>
        <nav aria-label="Main">
          <a href="#experience">Experience</a>
          <a href="#projects">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#education">Education</a>
          <a href="#play">Play</a>
          <a href="#contact">Contact</a>
          {person.resume && <a href={person.resume}>Resume</a>}
        </nav>
      </header>

      <main>
        <section id="top" className="chapter hero left" data-stop>
          <div className="pin">
            <div className="text" data-fade>
              <DriftName />
              <p className="lead">{person.intro}</p>
              <p>{person.status}</p>
              <div className="buttons">
                <a className="button solid" href="#projects">
                  View projects
                </a>
                <a className="button" href={`mailto:${person.email}`}>
                  Email me
                </a>
                <a className="button" href={person.linkedin}>
                  LinkedIn
                </a>
                <a className="button" href={person.github}>
                  GitHub
                </a>
              </div>
              <p className="note">That’s Orion. Move your cursor or finger past it to bend the space around the stars.</p>
            </div>
          </div>
        </section>

        <section id="experience" aria-labelledby="experience-title">
          <Entry c={job} side="right">
            <h2 id="experience-title" className="section">
              Experience
            </h2>
          </Entry>
        </section>

        <section id="projects" aria-labelledby="projects-title">
          {projects.map((c, i) => {
            const count = (
              <>
                Projects <span>{`${i + 1} of ${projects.length}`}</span>
              </>
            )
            return (
              <Entry key={c.id} c={c} side={i % 2 ? 'right' : 'left'}>
                {i ? (
                  <p className="section">{count}</p>
                ) : (
                  <h2 id="projects-title" className="section">
                    {count}
                  </h2>
                )}
              </Entry>
            )
          })}
        </section>

        <section id="skills" className="panel" data-stop>
          <SkillPile />
        </section>

        <section id="education" className="panel background" data-stop>
          <div data-fade>
            <h2>Education and awards</h2>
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

        <section id="contact" data-stop>
          <div className="contact-copy" data-fade>
            <h2 className="sr-only">Say hello</h2>
            <p className="lead">Curious, careful and ready to contribute. Let’s connect.</p>
            <p>I’m open to part-time roles until May 2027, and full-time roles from May 2027.</p>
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
