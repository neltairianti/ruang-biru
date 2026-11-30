'use client';

import { useState } from 'react';
import { TrackCover } from '@/components/track-cover';
import { TrackPlayer } from '@/components/track-player';
import { appleMusicEmbedUrl } from '@/lib/apple-music';
import type { Mixtape } from '@/types';

export function MixtapePlayer({ mixtape }: { mixtape: Mixtape }) {
  const [selected, setSelected] = useState(0);
  const track = mixtape.tracks[selected];
  const spotify = track.spotify_id && /^[a-zA-Z0-9]+$/.test(track.spotify_id);
  const apple = appleMusicEmbedUrl(track.apple_music_url);
  const trackUrl = spotify
    ? `https://open.spotify.com/track/${track.spotify_id}`
    : apple && track.apple_music_url || `https://music.apple.com/id/search?term=${encodeURIComponent(`${track.track_title} ${track.track_artist}`)}`;

  return (
    <section aria-label="Daftar lagu Mixtape" className="space-y-4 text-left">
      <ol className="space-y-2">
        {mixtape.tracks.map((entry, index) => (
          <li key={`${index}-${entry.track_title}`}>
            <button
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={`flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors hover:bg-white/10 ${index === selected ? 'border-[var(--accent)] bg-white/10' : 'border-white/10 bg-white/5'}`}
            >
              <span aria-hidden="true" className="w-5 shrink-0 text-sm tabular-nums text-[var(--accent)]">{index + 1}</span>
              <TrackCover src={entry.cover_url} className="size-10 rounded-lg" />
              <span className="min-w-0 wrap-anywhere">
                <span className="block text-sm font-bold">{entry.track_title}</span>
                <span className="block text-xs text-[var(--text-muted)]">{entry.track_artist}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <div className="glass space-y-3 rounded-2xl border border-white/10 p-4 sm:p-5">
        <div aria-live="polite">
          <h2 className="font-semibold wrap-anywhere">{track.track_title}</h2>
          {track.note && <blockquote className="mt-2 whitespace-pre-wrap font-serif text-lg wrap-anywhere">&ldquo;{track.note}&rdquo;</blockquote>}
        </div>
        <TrackPlayer key={selected} spotifyId={track.spotify_id} appleMusicUrl={track.apple_music_url} />
        <a href={trackUrl} target="_blank" rel="noopener noreferrer" className="inline-flex text-sm font-semibold text-[var(--accent)] hover:underline">
          {spotify ? 'Buka di Spotify' : apple ? 'Buka di Apple Music' : 'Cari di Apple Music'} <span aria-hidden="true">&nbsp;↗</span>
        </a>
      </div>
    </section>
  );
}
