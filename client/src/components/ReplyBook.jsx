import { useCallback, useEffect, useRef, useState } from 'react'

const LOCAL_STORAGE_KEY = 'love-letter-replies-v1'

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

function readLocalReplies() {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalReplies(list) {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list.slice(0, 100)))
  } catch {
    // Ignore storage quota errors
  }
}

function makeClientId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

export function ReplyBook({ config, defaultFrom }) {
  const moods = config.moods ?? []
  const [replies, setReplies] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('connecting') // connecting | live | reconnecting | local
  const [from, setFrom] = useState('')
  const [mood, setMood] = useState(moods[0]?.id ?? 'smiling')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [feedback, setFeedback] = useState(null) // { type: 'success' | 'error', text: string }
  const [freshIds, setFreshIds] = useState(() => new Set())
  const freshTimersRef = useRef([])
  const modeRef = useRef('connecting')

  const updateMode = useCallback((nextMode) => {
    modeRef.current = nextMode
    setMode(nextMode)
  }, [])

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
    let source = null
    let apiAvailable = false

    async function syncReplies() {
      try {
        const res = await fetch('/api/replies', { cache: 'no-store' })
        const contentType = res.headers.get('content-type') || ''
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('Static deployment')
        }
        const data = await res.json()
        if (!active || !Array.isArray(data)) return
        apiAvailable = true
        setReplies(data)
      } catch {
        if (!active) return
        if (!apiAvailable) {
          source?.close()
          source = null
          updateMode('local')
          setReplies(readLocalReplies())
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    async function init() {
      await syncReplies()
      if (!active || !apiAvailable || !('EventSource' in window)) return

      source = new EventSource('/api/events')

      source.addEventListener('connected', () => {
        updateMode('live')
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
        if (modeRef.current !== 'local') {
          updateMode('reconnecting')
        }
      }
    }

    void init()

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && modeRef.current !== 'local') {
        void syncReplies()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      active = false
      source?.close()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [markFresh, updateMode])

  const moodLookup = new Map(moods.map((m) => [m.id, m]))

  async function handleSubmit(event) {
    event.preventDefault()
    setFeedback(null)

    const trimmed = message.trim()
    if (!trimmed) {
      setFeedback({ type: 'error', text: 'Write a little note first.' })
      return
    }

    const saveLocally = () => {
      const entry = {
        id: makeClientId(),
        from: from.trim() || defaultFrom,
        mood,
        message: trimmed,
        createdAt: new Date().toISOString(),
      }
      setReplies((prev) => {
        const next = mergeReply(prev, entry)
        writeLocalReplies(next)
        return next
      })
      markFresh(entry.id)
      setMessage('')
      updateMode('local')
      setFeedback({
        type: 'success',
        text: 'Saved right here on this device ✦',
      })
    }

    setSubmitting(true)
    try {
      if (modeRef.current === 'local') {
        saveLocally()
        return
      }

      const res = await fetch('/api/replies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: from.trim() || defaultFrom,
          mood,
          message: trimmed,
        }),
      })
      const contentType = res.headers.get('content-type') || ''
      if (res.status === 404 || !contentType.includes('application/json')) {
        saveLocally()
        return
      }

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
      if (modeRef.current !== 'live') {
        saveLocally()
      } else {
        setFeedback({
          type: 'error',
          text: error.message || 'Could not send right now. Please try again.',
        })
      }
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
        <div className={`live-badge is-${mode}`} aria-live="polite">
          <span className="live-dot" aria-hidden="true" />
          <span>
            {mode === 'live'
              ? 'Live sync active'
              : mode === 'local'
                ? 'Saved on this device'
                : mode === 'reconnecting'
                  ? 'Reconnecting...'
                  : 'Connecting...'}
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
