import { useCallback, useEffect, useRef, useState } from 'react'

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

function mergeReply(list, incoming) {
  if (!incoming?.id) return list
  if (list.some((item) => item.id === incoming.id)) {
    return list
  }
  return [incoming, ...list]
}

export function ReplyBook({ config, defaultFrom }) {
  const moods = config.moods ?? []
  const [replies, setReplies] = useState([])
  const [loading, setLoading] = useState(true)
  const [liveStatus, setLiveStatus] = useState('connecting') // connecting | live | reconnecting
  const [from, setFrom] = useState('')
  const [mood, setMood] = useState(moods[0]?.id ?? 'smiling')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', text: string }
  const [freshIds, setFreshIds] = useState(() => new Set())
  const freshTimersRef = useRef([])

  const markFresh = useCallback((id) => {
    if (!id) return
    setFreshIds((prev) => {
      const next = new Set(prev)
      next.add(id)
      return next
    })
    const timer = window.setTimeout(() => {
      setFreshIds((prev) => {
        if (!prev.has(id)) return prev
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }, 2800)
    freshTimersRef.current.push(timer)
  }, [])

  useEffect(() => {
    const timers = freshTimersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  useEffect(() => {
    let active = true

    async function syncReplies() {
      try {
        const res = await fetch('/api/replies', { cache: 'no-store' })
        if (!res.ok) throw new Error('Could not load saved notes.')
        const data = await res.json()
        if (active && Array.isArray(data)) {
          setReplies(data)
        }
      } catch {
        // Keep existing notes on temporary network blip
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void syncReplies()

    let source = null
    if ('EventSource' in window) {
      source = new EventSource('/api/events')

      source.addEventListener('connected', () => {
        setLiveStatus('live')
        void syncReplies()
      })

      source.addEventListener('reply-added', (event) => {
        try {
          const entry = JSON.parse(event.data)
          setReplies((prev) => mergeReply(prev, entry))
          markFresh(entry?.id)
        } catch {
          // Ignore malformed event frame
        }
      })

      source.onerror = () => {
        setLiveStatus('reconnecting')
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void syncReplies()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      active = false
      source?.close()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [markFresh])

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

      setReplies((prev) => mergeReply(prev, payload))
      markFresh(payload.id)
      setMessage('')
      setFeedback({
        type: 'success',
        text: 'Saved & synced live under the stars.',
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
        <div
          className={`live-badge is-${liveStatus}`}
          aria-live="polite"
        >
          <span className="live-dot" aria-hidden="true" />
          <span>
            {liveStatus === 'live'
              ? 'Live sync active'
              : liveStatus === 'reconnecting'
                ? 'Reconnecting...'
                : 'Connecting live...'}
          </span>
        </div>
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
                autoComplete="name"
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
                const isFresh = freshIds.has(entry.id)
                return (
                  <li
                    key={entry.id}
                    className={`saved-note ${isFresh ? 'is-fresh' : ''}`}
                  >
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
