import { useMemo, useState } from 'react'

export function ReasonCards({ reasons = [] }) {
  const initialOrder = useMemo(() => reasons.map((_, idx) => idx), [reasons])
  const [order, setOrder] = useState(initialOrder)
  const [flipped, setFlipped] = useState(() => new Set())

  const allFlipped = reasons.length > 0 && flipped.size === reasons.length

  function toggleCard(idx) {
    setFlipped((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) {
        next.delete(idx)
      } else {
        next.add(idx)
      }
      return next
    })
  }

  function handleFlipAll() {
    if (allFlipped) {
      setFlipped(new Set())
    } else {
      setFlipped(new Set(reasons.map((_, idx) => idx)))
    }
  }

  function handleShuffle() {
    setOrder((prev) => {
      const copy = [...prev]
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[copy[i], copy[j]] = [copy[j], copy[i]]
      }
      return copy
    })
    setFlipped(new Set())
  }

  return (
    <section id="reasons" className="section-block reveal">
      <div className="section-header">
        <span className="section-kicker">Little Notes</span>
        <h2 className="section-title">Reasons I love you</h2>
        <p className="section-subtitle">
          Tap any star card to flip it open — {flipped.size} of {reasons.length}{' '}
          revealed
        </p>
      </div>

      <div className="reasons-toolbar">
        <button type="button" className="pill-btn" onClick={handleFlipAll}>
          {allFlipped ? 'Fold all cards' : 'Reveal all notes'}
        </button>
        <button type="button" className="pill-btn" onClick={handleShuffle}>
          Shuffle deck
        </button>
      </div>

      <div className="reasons-grid">
        {order.map((originalIdx) => {
          const item = reasons[originalIdx]
          if (!item) return null
          const isFlipped = flipped.has(originalIdx)
          const numberLabel = String(originalIdx + 1).padStart(2, '0')

          return (
            <button
              key={originalIdx}
              type="button"
              className={`flip-card ${isFlipped ? 'is-flipped' : ''}`}
              onClick={() => toggleCard(originalIdx)}
              aria-pressed={isFlipped}
              aria-label={`Reason ${numberLabel}: ${item.teaser}`}
            >
              <span className="flip-card-inner">
                <span className="flip-card-face flip-card-front">
                  <span className="card-number">No. {numberLabel}</span>
                  <span className="card-constellation" aria-hidden="true">
                    ✦ · ✧
                  </span>
                  <span className="card-teaser">{item.teaser}</span>
                  <span className="card-tap-hint">Tap to open</span>
                </span>

                <span className="flip-card-face flip-card-back">
                  <span className="card-back-label">{item.teaser}</span>
                  <span className="card-detail">{item.detail}</span>
                  <span className="card-back-star" aria-hidden="true">
                    ♡
                  </span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
