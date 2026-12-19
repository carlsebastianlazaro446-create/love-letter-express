import { useEffect, useRef, useState } from 'react'

const SPARKLES = [
  { id: 1, tx: '-74px', ty: '-52px', delay: '0s', size: 10 },
  { id: 2, tx: '72px', ty: '-60px', delay: '0.03s', size: 9 },
  { id: 3, tx: '-92px', ty: '8px', delay: '0.05s', size: 7 },
  { id: 4, tx: '96px', ty: '14px', delay: '0.02s', size: 8 },
  { id: 5, tx: '-42px', ty: '-88px', delay: '0.06s', size: 6 },
  { id: 6, tx: '48px', ty: '-82px', delay: '0.04s', size: 7 },
  { id: 7, tx: '-60px', ty: '58px', delay: '0.05s', size: 6 },
  { id: 8, tx: '64px', ty: '54px', delay: '0.07s', size: 8 },
  { id: 9, tx: '0px', ty: '-98px', delay: '0.01s', size: 9 },
  { id: 10, tx: '-18px', ty: '72px', delay: '0.08s', size: 6 },
]

export function EnvelopeHero({ envelope, meta, onOpened }) {
  const [phase, setPhase] = useState('sealed') // sealed -> breaking -> rising -> done
  const timersRef = useRef([])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  function handleOpen() {
    if (phase !== 'sealed') return
    setPhase('breaking')

    const t1 = window.setTimeout(() => setPhase('rising'), 420)
    const t2 = window.setTimeout(() => {
      setPhase('done')
      onOpened()
    }, 1550)

    timersRef.current.push(t1, t2)
  }

  return (
    <section className={`envelope-stage phase-${phase}`}>
      <div className="envelope-intro">
        <p className="eyebrow">{meta.locationTag}</p>
        <h1 className="hero-title">{meta.anniversaryLabel}</h1>
        <p className="hero-subtitle">{envelope.subtitle}</p>
      </div>

      <div className="envelope-wrapper">
        <div
          className={`envelope ${phase !== 'sealed' ? 'is-open' : ''}`}
          role="group"
          aria-label={`Sealed love letter for ${envelope.recipient}`}
        >
          <div className="envelope-back" />

          <div className="envelope-letter-preview" aria-hidden="true">
            <div className="preview-line short" />
            <div className="preview-line" />
            <div className="preview-line" />
            <div className="preview-line medium" />
            <span className="preview-heart">♡</span>
          </div>

          <div className="envelope-flap-left" aria-hidden="true" />
          <div className="envelope-flap-right" aria-hidden="true" />
          <div className="envelope-front" aria-hidden="true">
            <div className="envelope-stamp">
              <span className="stamp-star">✦</span>
              <span className="stamp-text">{envelope.stampLabel}</span>
            </div>
            <div className="envelope-address">
              <span className="address-to">For</span>
              <span className="address-name">{envelope.recipient}</span>
              <span className="address-from">from {envelope.sender}</span>
            </div>
          </div>

          <div className="envelope-flap-top" aria-hidden="true" />

          <button
            type="button"
            className="wax-seal-btn"
            onClick={handleOpen}
            disabled={phase !== 'sealed'}
            aria-label="Break wax seal and open the love letter"
          >
            <span className="wax-seal">
              <svg
                className="wax-seal-icon"
                viewBox="0 0 36 36"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M18 28.5C18 28.5 7 21.8 7 14.3C7 10.6 9.8 8 13.1 8C15.2 8 17 9.1 18 10.8C19 9.1 20.8 8 22.9 8C26.2 8 29 10.6 29 14.3C29 21.8 18 28.5 18 28.5Z"
                  fill="#f5dfa3"
                  opacity="0.92"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14.5"
                  stroke="rgba(245, 223, 163, 0.52)"
                  strokeWidth="1"
                  strokeDasharray="2 2.4"
                />
              </svg>
            </span>

            {phase !== 'sealed' && (
              <span className="sparkle-burst" aria-hidden="true">
                {SPARKLES.map((s) => (
                  <span
                    key={s.id}
                    className="sparkle-dot"
                    style={{
                      '--tx': s.tx,
                      '--ty': s.ty,
                      '--spark-delay': s.delay,
                      width: `${s.size}px`,
                      height: `${s.size}px`,
                    }}
                  />
                ))}
              </span>
            )}
          </button>
        </div>
      </div>

      <p className="seal-hint">
        {phase === 'sealed' ? envelope.sealHint : 'Opening your letter...'}
      </p>
    </section>
  )
}
