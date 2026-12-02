import type { MixtapeDraftTrack, Track } from '@/types';

const storageKey = 'ruang-biru:gema-draft';

export type GemaDraft = {
  replySlug: string | null;
  mode: 'single' | 'mixtape';
  selectedTrack: Track | null;
  mixtapeTitle: string;
  mixtapeTracks: MixtapeDraftTrack[];
  recipient: string;
  sender: string;
  message: string;
  isScheduled: boolean;
  openOn: string;
};

export function readGemaDraftSnapshot() {
  try {
    return window.localStorage.getItem(storageKey) ?? '';
  } catch {
    return '';
  }
}

function isTrack(value: unknown): value is Track {
  if (!value || typeof value !== 'object') return false;
  const track = value as Track;
  return (typeof track.id === 'string' || typeof track.id === 'number')
    && typeof track.title === 'string'
    && typeof track.artist === 'string'
    && typeof track.duration === 'string'
    && typeof track.icon === 'string'
    && typeof track.cover_class === 'string'
    && [track.album, track.spotify_id, track.spotify_url, track.apple_music_url, track.cover_url]
      .every(field => field == null || typeof field === 'string');
}

export function parseGemaDraft(snapshot: string): GemaDraft | null {
  try {
    const draft: GemaDraft | null = JSON.parse(snapshot);
    if (!draft || (draft.replySlug !== null && typeof draft.replySlug !== 'string')
      || (draft.mode !== 'single' && draft.mode !== 'mixtape')
      || (draft.selectedTrack !== null && !isTrack(draft.selectedTrack))
      || !Array.isArray(draft.mixtapeTracks) || draft.mixtapeTracks.length > 5
      || !draft.mixtapeTracks.every(entry => entry && isTrack(entry.track) && typeof entry.note === 'string')
      || ![draft.mixtapeTitle, draft.recipient, draft.sender, draft.message, draft.openOn].every(value => typeof value === 'string')
      || typeof draft.isScheduled !== 'boolean') return null;
    return draft;
  } catch {
    return null;
  }
}

export function saveGemaDraft(snapshot: string) {
  try {
    window.localStorage.setItem(storageKey, snapshot);
    return true;
  } catch {
    return false;
  }
}

export function clearGemaDraft(expectedSnapshot: string) {
  try {
    if (window.localStorage.getItem(storageKey) === expectedSnapshot) {
      window.localStorage.removeItem(storageKey);
    }
  } catch {
    // The form still works when browser storage is unavailable.
  }
}
