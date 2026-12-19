function MilestoneGlyph({ type }) {
  switch (type) {
    case 'crescent':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15.5 4.2a8.2 8.2 0 1 0 4.3 13.8 6.8 6.8 0 1 1-4.3-13.8Z"
            fill="currentColor"
          />
        </svg>
      )
    case 'orbit':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="3" fill="currentColor" />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="4"
            transform="rotate(-24 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      )
    case 'heart':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 19.6s-7-4.4-7-9.6A4 4 0 0 1 12 7.2 4 4 0 0 1 19 10c0 5.2-7 9.6-7 9.6Z"
            fill="currentColor"
          />
        </svg>
      )
    case 'spark':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9L12 3Z"
            fill="currentColor"
          />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 3.5l2.3 5.2 5.7.5-4.3 3.7 1.3 5.6L12 15.5l-5 3 1.3-5.6L4 9.2l5.7-.5L12 3.5Z"
            fill="currentColor"
          />
        </svg>
      )
  }
}

export function Timeline({ milestones = [] }) {
  return (
    <section id="timeline" className="section-block reveal">
      <div className="section-header">
        <span className="section-kicker">Star Map</span>
        <h2 className="section-title">Moments written in our sky</h2>
        <p className="section-subtitle">
          A few favorite coordinates from our story so far
        </p>
      </div>

      <div className="timeline">
        <div className="timeline-spine" aria-hidden="true" />
        {milestones.map((item, index) => (
          <article
            key={`${item.date}-${item.title}`}
            className={`timeline-item ${index % 2 === 0 ? 'is-left' : 'is-right'}`}
          >
            <div className="timeline-node" aria-hidden="true">
              <MilestoneGlyph type={item.icon} />
            </div>

            <div className="timeline-card">
              <div className="timeline-meta">
                <span className="timeline-date">{item.date}</span>
                {item.tag && <span className="timeline-tag">{item.tag}</span>}
              </div>
              <h3 className="timeline-title">{item.title}</h3>
              <p className="timeline-desc">{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
