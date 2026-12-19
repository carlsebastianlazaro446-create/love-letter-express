import { useMemo } from 'react'

function mulberry32(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function Starfield() {
  const stars = useMemo(() => {
    const rand = mulberry32(20241219)
    return Array.from({ length: 110 }, (_, i) => {
      const tintPick = rand()
      const tint =
        tintPick > 0.82 ? 'gold' : tintPick > 0.65 ? 'ice' : 'warm'
      return {
        id: i,
        left: `${(rand() * 100).toFixed(2)}%`,
        top: `${(rand() * 100).toFixed(2)}%`,
        size: `${(rand() * 2.1 + 0.9).toFixed(2)}px`,
        duration: `${(rand() * 4.5 + 2.8).toFixed(2)}s`,
        delay: `${(rand() * 6).toFixed(2)}s`,
        opacity: (rand() * 0.55 + 0.35).toFixed(2),
        tint,
      }
    })
  }, [])

  return (
    <div className="starfield" aria-hidden="true">
      <div className="nebula nebula-top" />
      <div className="nebula nebula-mid" />
      <div className="nebula nebula-bottom" />

      <svg
        className="sky-moon"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(245, 223, 163, 0.24)" />
            <stop offset="100%" stopColor="rgba(245, 223, 163, 0)" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" fill="url(#moonGlow)" />
        <path
          d="M70 26a30 30 0 1 0 24 48 23.5 23.5 0 1 1-24-48z"
          fill="#f5dfa3"
          opacity="0.72"
        />
      </svg>

      {stars.map((star) => (
        <span
          key={star.id}
          className={`star star-${star.tint}`}
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            '--star-opacity': star.opacity,
            animationDuration: star.duration,
            animationDelay: star.delay,
          }}
        />
      ))}

      <span className="shooting-star shooting-star-1" />
      <span className="shooting-star shooting-star-2" />
    </div>
  )
}
