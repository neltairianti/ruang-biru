import type { Track } from '@/types';

export type MixtapeDraftTrack = { track: Track; note: string };

type MixtapeEditorProps = {
  tracks: MixtapeDraftTrack[];
  onChange: (tracks: MixtapeDraftTrack[]) => void;
};

export function MixtapeEditor({ tracks, onChange }: MixtapeEditorProps) {
  const moveTrack = (from: number, to: number) => {
    const reordered = [...tracks];
    [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
    onChange(reordered);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--text-muted)]" role="status">
        {tracks.length}/5 lagu dipilih · minimal 3 lagu
      </p>
      <ol className="space-y-2">
        {tracks.map(({ track, note }, index) => (
          <li key={track.id} className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold wrap-anywhere">{index + 1}. {track.title} · {track.artist}</p>
              <div className="flex flex-wrap gap-1 text-sm">
                <button type="button" aria-label={`Geser ${track.title} ke atas`} disabled={index === 0} onClick={() => moveTrack(index, index - 1)} className="rounded-lg px-3 py-2 hover:bg-white/10 disabled:opacity-30">↑</button>
                <button type="button" aria-label={`Geser ${track.title} ke bawah`} disabled={index === tracks.length - 1} onClick={() => moveTrack(index, index + 1)} className="rounded-lg px-3 py-2 hover:bg-white/10 disabled:opacity-30">↓</button>
                <button type="button" aria-label={`Hapus ${track.title}`} onClick={() => onChange(tracks.filter((_, position) => position !== index))} className="rounded-lg px-3 py-2 hover:bg-white/10">Hapus</button>
              </div>
            </div>
            <label className="block space-y-1 text-sm text-[var(--text-muted)]">
              <span>Catatan lagu (opsional)</span>
              <textarea
                rows={2}
                maxLength={180}
                value={note}
                onChange={event => onChange(tracks.map((entry, position) => position === index ? { ...entry, note: event.target.value } : entry))}
                className="block w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-base text-white"
              />
            </label>
          </li>
        ))}
      </ol>
    </div>
  );
}
