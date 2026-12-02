'use client';

import { useEffect, useState } from 'react';
import { TrackCover } from '@/components/track-cover';
import { appleMusicEmbedUrl } from '@/lib/apple-music';
import type { GemaTrack, Track } from '@/types';

const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase();

export function GemaRecord({ track }: { track: GemaTrack }) {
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
    <div aria-hidden="true" className="relative mx-auto aspect-square w-44 sm:w-56">
      <div className="record-disc detail-disc detail-disc-spin">
        <TrackCover
          src={cover || (foundCover?.key === coverKey ? foundCover.url : undefined)}
          className="detail-disc-cover"
          fallback="rb"
        />
      </div>
    </div>
  );
}
