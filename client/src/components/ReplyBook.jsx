import { useEffect, useState } from 'react'

function formatTimestamp(iso) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function ReplyBook({ config, defaultFrom }) {
  const moods = config.moods ?? []
  const [replies, setReplies] = useState([])
  const [loading, setLoading] = useState(true)
  const [from, setFrom] = useState('')
  const [mood, setMood] = useState(moods[0]?.id ?? 'smiling')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', text: string }

  useEffect(() => {
    let active = true
    async function loadReplies() {
      try {
        const res = await fetch('/api/replies')
        if (!res.ok) throw new Error('Could not load saved notes.')
        const data = await res.json()
        if (active && Array.isArray(data)) {
          setReplies(data)
        }
      } catch {
        // Leave list empty if backend is temporarily unreachable
      } finally {
        if (active) setLoading(false)
      }
    }
    loadReplies()
    return () => {
      active = false
    }
  }, [])

  const moodLookup = new Map(moods.map((m) => [m.id, m]))

  async function handleSubmit(event) {
    event.preventDefault()
    setFeedback(null)

    const trimmed = message.trim()
    if (!trimmed) {
      setFeedback({ type: 'error', text: 'Write a little note first.' })
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: from.trim() || defaultFrom,
          mood,
          message: trimmed,
        }),
      })
      const payload = await res.json()
      if (!res.ok) {
        throw new Error(payload?.error || 'Could not save your note.')
      }

      setReplies((prev) => [payload, ...prev])
      setMessage('')
      setFeedback({
        type: 'success',
        text: 'Saved to our keepsake book under the stars.',
      })
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.message || 'Could not send right now. Please try again.',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="reply" className="section-block reveal">
      <div className="section-header">
        <span className="section-kicker">Keepsake Guestbook</span>
        <h2 className="section-title">{config.heading}</h2>
        <p className="section-subtitle">{config.subtitle}</p>
      </div>

      <div className="reply-card">
        <form className="reply-form" onSubmit={handleSubmit}>
          <div className="reply-row">
            <label className="field-label" htmlFor="reply-from">
              From
              <input
                id="reply-from"
                type="text"
                maxLength={60}
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder={defaultFrom}
                className="text-input"
              />
            </label>

            <div className="field-label">
              <span>Current mood</span>
              <div className="mood-pills" role="radiogroup" aria-label="Mood">
                {moods.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={mood === m.id}
                    className={`mood-pill ${mood === m.id ? 'is-selected' : ''}`}
                    onClick={() => setMood(m.id)}
                  >
                    <span aria-hidden="true">{m.symbol}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <label className="field-label" htmlFor="reply-message">
            Your note
            <textarea
              id="reply-message"
              rows={4}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={config.placeholder}
              className="text-area"
            />
            <span className="char-count">{message.length} / 1000</span>
          </label>

          <div className="reply-actions">
            <button
              type="submit"
              className="primary-btn"
              disabled={submitting}
            >
              {submitting ? 'Sending into the stars...' : 'Send note ✦'}
            </button>

            {feedback && (
              <p
                className={`reply-feedback is-${feedback.type}`}
                role="status"
              >
                {feedback.text}
              </p>
            )}
          </div>
        </form>

        <div className="keepsake-list">
          <h3 className="keepsake-heading">
            Saved notes <span>({replies.length})</span>
          </h3>

          {loading ? (
            <p className="keepsake-empty">Checking the mailbox...</p>
          ) : replies.length === 0 ? (
            <p className="keepsake-empty">
              No replies yet — yours will be the very first star here.
            </p>
          ) : (
            <ul className="note-stack">
              {replies.map((entry) => {
                const moodInfo = moodLookup.get(entry.mood)
                return (
                  <li key={entry.id} className="saved-note">
                    <div className="saved-note-head">
                      <span className="saved-note-from">{entry.from}</span>
                      {moodInfo && (
                        <span className="saved-note-mood">
                          {moodInfo.symbol} {moodInfo.label}
                        </span>
                      )}
                    </div>
                    <p className="saved-note-body">{entry.message}</p>
                    <time className="saved-note-time" dateTime={entry.createdAt}>
                      {formatTimestamp(entry.createdAt)}
                    </time>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
