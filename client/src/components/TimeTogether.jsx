import { useEffect, useMemo, useState } from 'react'

function computeElapsed(startMs, nowMs) {
  const safeNow = Math.max(startMs, nowMs)
  const start = new Date(startMs)
  const now = new Date(safeNow)

  let years = now.getFullYear() - start.getFullYear()
  const anniversaryThisYear = new Date(start)
  anniversaryThisYear.setFullYear(start.getFullYear() + years)

  if (now < anniversaryThisYear) {
    years -= 1
    anniversaryThisYear.setFullYear(start.getFullYear() + years)
  }

  const remainingMs = Math.max(0, safeNow - anniversaryThisYear.getTime())
  const totalSeconds = Math.floor(remainingMs / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const totalDays = Math.floor((safeNow - startMs) / 86400000)
  const totalHours = Math.floor((safeNow - startMs) / 3600000)

  return {
    years: Math.max(0, years),
    days,
    hours,
    minutes,
    seconds,
    totalDays,
    totalHours,
  }
}

function pad(n) {
  return String(n).padStart(2, '0')
}

export function TimeTogether({ startDate, startedLabel, funFacts = [] }) {
  const startMs = useMemo(() => {
    const parsed = Date.parse(startDate)
    return Number.isNaN(parsed) ? null : parsed
  }, [startDate])

  const [nowMs, setNowMs] = useState(() => Date.now())
  const [factIndex, setFactIndex] = useState(0)

  useEffect(() => {
    const syncNow = () => setNowMs(Date.now())
    const interval = window.setInterval(syncNow, 1000)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncNow()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', syncNow)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', syncNow)
    }
  }, [])

  useEffect(() => {
    if (funFacts.length <= 1) return undefined
    const factTimer = window.setInterval(() => {
      setFactIndex((prev) => (prev + 1) % funFacts.length)
    }, 4500)
    return () => window.clearInterval(factTimer)
  }, [funFacts.length])

  const elapsed = computeElapsed(startMs ?? nowMs, nowMs)

  const units = [
    { label: elapsed.years === 1 ? 'Year' : 'Years', value: pad(elapsed.years) },
    { label: elapsed.days === 1 ? 'Day' : 'Days', value: pad(elapsed.days) },
    { label: 'Hours', value: pad(elapsed.hours) },
    { label: 'Minutes', value: pad(elapsed.minutes) },
    { label: 'Seconds', value: pad(elapsed.seconds) },
  ]

  return (
    <section id="time" className="section-block reveal">
      <div className="section-header">
        <span className="section-kicker">Constellation Clock</span>
        <h2 className="section-title">Every second since us</h2>
        <p className="section-subtitle">{startedLabel}</p>
      </div>

      <div className="counter-card">
        <div className="counter-grid" aria-live="off">
          {units.map((unit) => (
            <div key={unit.label} className="counter-unit">
              <span className="counter-value">{unit.value}</span>
              <span className="counter-label">{unit.label}</span>
            </div>
          ))}
        </div>

        <div className="counter-meta">
          <span>{elapsed.totalDays.toLocaleString()} total days</span>
          <span className="meta-dot" aria-hidden="true">
            ✦
          </span>
          <span>{elapsed.totalHours.toLocaleString()} hours side by side</span>
        </div>

        {funFacts.length > 0 && (
          <p key={factIndex} className="counter-fact">
            “{funFacts[factIndex]}”
          </p>
        )}
      </div>
    </section>
  )
}
