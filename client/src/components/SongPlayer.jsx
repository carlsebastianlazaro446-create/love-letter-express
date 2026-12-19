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
              {song.trackName && (
                <p className="song-track">
                  {song.trackName}
                  {song.artist ? ` · ${song.artist}` : ''}
                </p>
              )}
            </div>
          </div>

          {song.spotifyUrl && (
            <a
              href={song.spotifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="primary-btn song-open-link"
            >
              Play in Spotify ↗
            </a>
          )}
        </div>

        <div className="song-embed-wrap">
          <iframe
            title={`${song.trackName} by ${song.artist} on Spotify`}
            src={embedUrl}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            loading="eager"
            referrerPolicy="strict-origin-when-cross-origin"
            className="song-iframe"
          />
        </div>

        <p className="song-note">
          On iPhone or in-app browsers (like Messenger/IG), Spotify may block
          mini-player audio — tap <strong>Play in Spotify</strong> above to
          listen to the full song.
        </p>
      </div>
    </section>
  )
}
