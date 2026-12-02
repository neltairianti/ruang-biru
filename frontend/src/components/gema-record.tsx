'use client';

import { useEffect, useState } from 'react';
import { TrackCover } from '@/components/track-cover';
import { appleMusicEmbedUrl } from '@/lib/apple-music';
import type { GemaTrack, Track } from '@/types';

const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase();

export function GemaRecord({ track }: { track: GemaTrack }) {
  const [spinning, setSpinning] = useState(false);
  const [foundCover, setFoundCover] = useState<{ key: string; url: string } | null>(null);
  const { track_title: title, track_artist: artist, cover_url: cover } = track;
  const appleUrl = appleMusicEmbedUrl(track.apple_music_url);
  const appleId = appleUrl ? new URL(appleUrl).searchParams.get('i') : null;
  const coverKey = JSON.stringify([title, artist, appleId]);

  useEffect(() => {
    if (cover) return;

    const controller = new AbortController();
    const params = new URLSearchParams({ q: `${title} ${artist}`.slice(0, 100) });
    fetch(`/api/music-search?${params}`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then((response: { data: Track[] } | null) => {
        const results = response?.data ?? [];
        const match = (appleId ? results.find(item => item.id === `itunes-${appleId}` && item.cover_url) : undefined)
          ?? results.find(item => item.cover_url && normalize(item.title) === normalize(title) && normalize(item.artist) === normalize(artist));
        if (!controller.signal.aborted && match?.cover_url) setFoundCover({ key: coverKey, url: match.cover_url });
      })
      .catch(() => {});

    return () => controller.abort();
  }, [appleId, artist, cover, coverKey, title]);

  return (
    <div className="relative mx-auto aspect-square w-44 sm:w-56">
      <div aria-hidden="true" className={`record-disc detail-disc detail-disc-spin${spinning ? ' is-spinning' : ''}`}>
        <TrackCover
          src={cover || (foundCover?.key === coverKey ? foundCover.url : undefined)}
          className="detail-disc-cover"
          fallback="rb"
        />
      </div>
      <button
        type="button"
        aria-label="Putar piringan"
        aria-pressed={spinning}
        onClick={() => setSpinning(value => !value)}
        className="group absolute inset-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
      >
        <span aria-hidden="true" className="absolute right-0 bottom-0 rounded-full border border-white/20 bg-[var(--card)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] transition-colors group-hover:bg-[var(--card-hover)]">
          {spinning ? 'Jeda' : 'Putar'}
        </span>
      </button>
    </div>
  );
}
