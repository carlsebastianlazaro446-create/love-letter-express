export function SongPlayer({ song }) {
  if (!song?.spotifyTrackId) return null

  const embedUrl = `https://open.spotify.com/embed/track/${encodeURIComponent(
    song.spotifyTrackId,
  )}?utm_source=generator&theme=0`

  return (
    <section id="song" className="section-block song-section">
      <div className="song-card">
        <div className="song-header">
          <div className="song-meta">
            <span className="song-icon" aria-hidden="true">
              ♪
            </span>
            <div>
              <span className="song-kicker">{song.sectionKicker}</span>
              <h2 className="song-title">{song.title}</h2>
            </div>
          </div>

          {song.spotifyUrl && (
            <a
              href={song.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn song-open-link"
            >
              Open in Spotify ↗
            </a>
          )}
        </div>

        <div className="song-embed-wrap">
          <iframe
            title={`${song.trackName} by ${song.artist} on Spotify`}
            src={embedUrl}
            width="100%"
            height="152"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="song-iframe"
          />
        </div>

        {song.note && <p className="song-note">{song.note}</p>}
      </div>
    </section>
  )
}
