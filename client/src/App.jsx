import { useEffect, useState } from 'react'
import { EnvelopeHero } from './components/EnvelopeHero'
import { ReasonCards } from './components/ReasonCards'
import { ReplyBook } from './components/ReplyBook'
import { Starfield } from './components/Starfield'
import { TimeTogether } from './components/TimeTogether'
import { Timeline } from './components/Timeline'
import './App.css'

function App() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [isOpened, setIsOpened] = useState(false)

  useEffect(() => {
    let active = true
    async function loadLetter() {
      try {
        const res = await fetch('/api/letter', { cache: 'no-store' })
        if (!res.ok) {
          throw new Error('Could not fetch the letter from the server.')
        }
        const json = await res.json()
        if (!active) return
        setData(json)
        setError('')
        if (json?.meta?.pageTitle) {
          document.title = json.meta.pageTitle
        }
      } catch (err) {
        if (active) {
          setError((prev) => prev || err.message || 'Unable to load your love letter right now.')
        }
      }
    }
    loadLetter()

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        loadLetter()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      active = false
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  useEffect(() => {
    if (!isOpened) return undefined

    const elements = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [isOpened, data])

  function handleReseal() {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setIsOpened(false)
  }

  return (
    <div className="night-app">
      <Starfield />

      {!data && !error && (
        <main className="status-screen">
          <span className="status-star" aria-hidden="true">
            ✦
          </span>
          <p>Gathering starlight...</p>
        </main>
      )}

      {error && (
        <main className="status-screen">
          <p className="status-error">{error}</p>
          <p className="status-hint">
            Make sure the Express server is running with <code>npm run dev</code>.
          </p>
        </main>
      )}

      {data && !isOpened && (
        <main className="envelope-main">
          <EnvelopeHero
            envelope={data.envelope}
            meta={data.meta}
            onOpened={() => {
              setIsOpened(true)
              window.scrollTo({ top: 0, behavior: 'instant' })
            }}
          />
        </main>
      )}

      {data && isOpened && (
        <>
          <header className="top-nav">
            <a href="#letter" className="nav-brand">
              <span aria-hidden="true">☽</span> {data.meta.anniversaryLabel}
            </a>

            <nav className="nav-links" aria-label="Letter sections">
              <a href="#letter">Letter</a>
              <a href="#time">Time</a>
              <a href="#timeline">Timeline</a>
              <a href="#reasons">Reasons</a>
              <a href="#reply">Reply</a>
            </nav>

            <button type="button" className="reseal-btn" onClick={handleReseal}>
              Fold envelope
            </button>
          </header>

          <main className="letter-experience">
            <section id="letter" className="section-block letter-section">
              <article className="vellum-letter">
                <span className="corner corner-tl" aria-hidden="true" />
                <span className="corner corner-tr" aria-hidden="true" />
                <span className="corner corner-bl" aria-hidden="true" />
                <span className="corner corner-br" aria-hidden="true" />

                <div className="letter-top-meta">
                  <span className="letter-emblem" aria-hidden="true">
                    ✦ ☽ ✦
                  </span>
                  <span className="letter-date">{data.letter.date}</span>
                </div>

                <h1 className="letter-salutation">{data.letter.salutation}</h1>

                <div className="letter-body">
                  {data.letter.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>

                <footer className="letter-footer">
                  <p className="letter-closing">{data.letter.closing}</p>
                  <p className="letter-signature">{data.letter.signature}</p>
                  {data.letter.postscript && (
                    <p className="letter-ps">{data.letter.postscript}</p>
                  )}
                </footer>
              </article>
            </section>

            <TimeTogether
              startDate={data.meta.startDate}
              startedLabel={data.meta.startedLabel}
              funFacts={data.counterFunFacts}
            />

            <Timeline milestones={data.milestones} />

            <ReasonCards reasons={data.reasons} />

            <ReplyBook
              config={data.replySection}
              defaultFrom={data.envelope.recipient}
            />

            <footer className="page-footer">
              <p>
                Made with too much love &amp; a sky full of stars by{' '}
                <span>{data.envelope.sender}</span>
              </p>
              <button
                type="button"
                className="pill-btn"
                onClick={handleReseal}
              >
                Re-seal the envelope ✦
              </button>
            </footer>
          </main>
        </>
      )}
    </div>
  )
}

export default App
