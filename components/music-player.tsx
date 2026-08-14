"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track as trackEvent } from "@vercel/analytics";
import { playlists, type Playlist, type Track } from "./tracks";

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

function PlayIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 5.14v13.72L19 12 8 5.14Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  );
}

function SkipBackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M6 6h2v12H6V6Zm12 0v12l-8-6 8-6Z" />
    </svg>
  );
}

function SkipForwardIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16 6h2v12h-2V6ZM6 6v12l8-6-8-6Z" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function formatTime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "0:00";
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function normalizeForMatch(s: string): string {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

function baseName(filePath: string): string {
  return filePath.split("/").pop() ?? "";
}

/**
 * Match a track to an audio file. Tries the id convention first
 * (song-01.mp3 ↔ song-01), then matches the title inside the filename.
 * Returns the raw path (e.g. "/song/foo.mp3") or null.
 */
function matchSong(track: Track, songs: string[]): string | null {
  const idNum = track.id.replace(/^song-/, "");
  if (/^\d+$/.test(idNum)) {
    const byId = songs.find((s) =>
      baseName(s).toLowerCase().startsWith(`song-${idNum}.`),
    );
    if (byId) return byId;
  }
  const titleNorm = normalizeForMatch(track.title);
  const parts = titleNorm.split(" / ").filter((p) => p.length > 3);
  for (const s of songs) {
    const base = normalizeForMatch(baseName(s).replace(/\.[a-z0-9]+$/i, ""));
    if (parts.some((p) => base.includes(p))) return s;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Spinning vinyl — grooves + sheen + label make the rotation visible. */
/* A static progress ring and buffering ring sit above the disc.       */
/* ------------------------------------------------------------------ */

function Vinyl({
  size,
  spinning,
  buffering,
  progress,
  label,
}: {
  size: number;
  spinning: boolean;
  buffering: boolean;
  progress: number;
  label: string;
}) {
  const clamped = Math.min(Math.max(progress, 0), 1);
  return (
    <div
      role="img"
      aria-label={label}
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <div
        className="animate-vinyl absolute inset-0 overflow-hidden rounded-full bg-black/60 ring-1 ring-white/15"
        style={{ animationPlayState: spinning ? "running" : "paused" }}
      >
        <div
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "repeating-radial-gradient(circle at center, rgba(255,255,255,0.09) 0px, rgba(255,255,255,0.09) 1px, transparent 1px, transparent 5px)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.14) 25deg, transparent 70deg)",
          }}
        />
        <div
          aria-hidden
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-b from-accent to-accent-deep ring-1 ring-white/30"
          style={{ width: "24%", height: "24%" }}
        />
      </div>

      {buffering && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 animate-spin rounded-full border-2 border-white/15 border-t-accent"
          style={{ animationDuration: "1.2s" }}
        />
      )}

      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 -rotate-90"
        viewBox="0 0 100 100"
      >
        <circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="2.5"
        />
        <circle
          cx="50"
          cy="50"
          r="48"
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${clamped * 100} 100`}
        />
      </svg>

      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/70 ring-2 ring-white/40"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Seek bar — 24px hit area, 3px rail, knob on hover. onPointerDown,   */
/* touch-none so dragging never scrolls the page.                      */
/* ------------------------------------------------------------------ */

function SeekBar({
  value,
  onChange,
}: {
  value: number;
  onChange: (fraction: number) => void;
}) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  const fractionFromClientX = (clientX: number) => {
    const rail = railRef.current;
    if (!rail) return 0;
    const rect = rail.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
  };

  return (
    <div
      ref={railRef}
      role="slider"
      aria-label="Seek"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className="group relative flex h-6 w-full cursor-pointer touch-none items-center"
      onPointerDown={(event) => {
        draggingRef.current = true;
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
        onChange(fractionFromClientX(event.clientX));
      }}
      onPointerMove={(event) => {
        if (draggingRef.current) onChange(fractionFromClientX(event.clientX));
      }}
      onPointerUp={() => {
        draggingRef.current = false;
        setDragging(false);
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
        setDragging(false);
      }}
    >
      <div className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/15">
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-accent shadow-accent-glow"
          style={{ width: `${value * 100}%` }}
        />
      </div>
      <div
        className={`pointer-events-none absolute h-3 w-3 -translate-x-1/2 rounded-full bg-accent shadow-accent-glow ring-1 ring-white/30 transition-opacity ${
          dragging ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        }`}
        style={{ left: `${value * 100}%` }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Transport — play/pause 52px circle (spinner while buffering),       */
/* prev/next round buttons.                                            */
/* ------------------------------------------------------------------ */

function Transport({
  playing,
  buffering,
  onPrev,
  onNext,
  onToggle,
  compact,
}: {
  playing: boolean;
  buffering: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggle: () => void;
  compact?: boolean;
}) {
  const side = compact ? 44 : 40;
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous track"
        className="flex items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white active:scale-95"
        style={{ width: side, height: side }}
      >
        <SkipBackIcon />
      </button>
      <button
        type="button"
        onClick={onToggle}
        aria-label={playing ? "Pause" : "Play"}
        className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-b from-accent to-accent-deep text-black ring-1 ring-white/25 shadow-[0_8px_28px_-6px_rgba(245,165,36,0.65),inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform active:scale-95"
      >
        {buffering ? (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-black/40 border-t-black" />
        ) : playing ? (
          <PauseIcon />
        ) : (
          <PlayIcon />
        )}
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Next track"
        className="flex items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white active:scale-95"
        style={{ width: side, height: side }}
      >
        <SkipForwardIcon />
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Playlist switcher                                                   */
/* ------------------------------------------------------------------ */

function PlaylistSwitcher({
  playlists,
  activeId,
  onChange,
}: {
  playlists: Playlist[];
  activeId: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex w-full items-center justify-center gap-2 overflow-x-auto pb-1">
      {playlists.map((p) => {
        const active = p.id === activeId;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onChange(p.id)}
            aria-pressed={active}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition backdrop-blur-xl ${
              active
                ? "border-white/25 bg-white/15 text-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.15)]"
                : "border-white/10 bg-white/[0.05] text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            {p.name}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* All-songs modal — every track, grouped by playlist, clickable.      */
/* ------------------------------------------------------------------ */

function SongListModal({
  open,
  playlists,
  activePlaylistIndex,
  activeTrackIndex,
  onClose,
  onSelect,
}: {
  open: boolean;
  playlists: Playlist[];
  activePlaylistIndex: number;
  activeTrackIndex: number;
  onClose: () => void;
  onSelect: (plIndex: number, trIndex: number) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="All songs"
        className="w-full max-w-md overflow-hidden rounded-[24px] border border-white/10 bg-gradient-to-b from-white/[0.15] to-white/[0.055] shadow-[0_16px_48px_-12px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-3xl backdrop-saturate-[1.7]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-white">All songs</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="max-h-[60vh] overflow-y-auto px-2 py-2">
          {playlists.map((pl, plIndex) => (
            <div key={pl.id} className="mb-2">
              <p className="px-3 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-wider text-white/40">
                {pl.name}
              </p>
              {pl.tracks.map((t, trIndex) => {
                const active =
                  plIndex === activePlaylistIndex && trIndex === activeTrackIndex;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => onSelect(plIndex, trIndex)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
                      active
                        ? "bg-accent/15 text-white ring-1 ring-accent/40"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="w-8 shrink-0 text-center text-[10.5px] tabular-nums text-white/35">
                      {active ? "▶" : String(trIndex + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium leading-tight">
                        {t.title}
                      </span>
                      <span className="block truncate text-[11px] leading-tight text-white/50">
                        {t.artist}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop pill + mobile card (both always in the DOM).                */
/* ------------------------------------------------------------------ */

interface PlayerViewProps {
  track: Track;
  metaLine: string;
  elapsedLabel: string;
  durationLabel: string;
  progress: number;
  playing: boolean;
  buffering: boolean;
  onSeek: (fraction: number) => void;
  onPrev: () => void;
  onToggle: () => void;
  onNext: () => void;
}

function DesktopPill({
  track,
  metaLine,
  elapsedLabel,
  durationLabel,
  progress,
  playing,
  buffering,
  onSeek,
  onPrev,
  onToggle,
  onNext,
}: PlayerViewProps) {
  return (
    <div
      aria-busy={buffering}
      className="hidden w-full items-center gap-5 rounded-full border border-white/10 bg-gradient-to-b from-white/[0.15] to-white/[0.055] p-3 pr-5 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-3xl backdrop-saturate-[1.7] sm:flex"
    >
      <Vinyl
        size={80}
        spinning={playing}
        buffering={buffering}
        progress={progress}
        label={`${track.title} by ${track.artist}`}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold leading-tight text-white">
          {track.title}
        </p>
        <p className="truncate text-[12.5px] leading-tight text-white/70">
          {metaLine}
        </p>
        <SeekBar value={progress} onChange={onSeek} />
        <div className="flex items-center justify-between text-[10.5px] tabular-nums text-white/50">
          <span>{elapsedLabel}</span>
          <span>{durationLabel}</span>
        </div>
      </div>
      <Transport
        playing={playing}
        buffering={buffering}
        onPrev={onPrev}
        onNext={onNext}
        onToggle={onToggle}
      />
    </div>
  );
}

function MobileCard({
  track,
  metaLine,
  elapsedLabel,
  durationLabel,
  progress,
  playing,
  buffering,
  onSeek,
  onPrev,
  onToggle,
  onNext,
}: PlayerViewProps) {
  return (
    <div
      aria-busy={buffering}
      className="w-full rounded-[26px] border border-white/10 bg-gradient-to-b from-white/[0.15] to-white/[0.055] p-4 shadow-[0_16px_48px_-12px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-3xl backdrop-saturate-[1.7] sm:hidden"
    >
      <div className="flex items-center gap-3">
        <Vinyl
          size={64}
          spinning={playing}
          buffering={buffering}
          progress={progress}
          label={`${track.title} by ${track.artist}`}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold leading-tight text-white">
            {track.title}
          </p>
          <p className="truncate text-[12.5px] leading-tight text-white/70">
            {metaLine}
          </p>
        </div>
      </div>

      <div className="mt-3">
        <SeekBar value={progress} onChange={onSeek} />
      </div>

      <div className="relative mt-2 flex items-center justify-between">
        <div className="text-[10.5px] tabular-nums text-white/50">
          <span>{elapsedLabel}</span>
          <span className="mx-1 text-white/30">/</span>
          <span>{durationLabel}</span>
        </div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <Transport
            playing={playing}
            buffering={buffering}
            onPrev={onPrev}
            onNext={onNext}
            onToggle={onToggle}
            compact
          />
        </div>
        <div aria-hidden className="w-20" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* MusicPlayer — auto-detects audio in public/song and owns <audio>.   */
/* ------------------------------------------------------------------ */

export default function MusicPlayer() {
  const [playlistIndex, setPlaylistIndex] = useState(0);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [songs, setSongs] = useState<string[] | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playlistIndexRef = useRef(0);
  const trackIndexRef = useRef(0);
  const srcRef = useRef<string>("");
  const errorSkipsRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/songs")
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setSongs(Array.isArray(data?.songs) ? data.songs : []);
        }
      })
      .catch(() => {
        if (!cancelled) setSongs([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const effectivePlaylists = useMemo(() => {
    if (!songs) return playlists;
    return playlists
      .map((pl) => ({
        ...pl,
        tracks: pl.tracks
          .map((t) => {
            const matched = matchSong(t, songs);
            if (!matched) return null;
            return { ...t, src: encodeURI(matched) };
          })
          .filter((t): t is Track => t !== null),
      }))
      .filter((pl) => pl.tracks.length > 0);
  }, [songs]);

  /* ---- engine ---- */

  const loadTrack = useCallback(
    (plIndex: number, trIndex: number, opts?: { autoplay?: boolean }) => {
      const p = effectivePlaylists[plIndex];
      const t = p?.tracks[trIndex];
      if (!p || !t) return;
      playlistIndexRef.current = plIndex;
      trackIndexRef.current = trIndex;
      srcRef.current = t.src;
      setPlaylistIndex(plIndex);
      setTrackIndex(trIndex);
      setElapsed(0);
      setDuration(0);
      setNotice(null);
      const audio = audioRef.current;
      if (!t.src) {
        setReady(false);
        setNotice(`No audio file found for "${t.title}".`);
        return;
      }
      if (!audio) return;
      audio.src = t.src;
      audio.load();
      setReady(true);
      setBuffering(true);
      if (opts?.autoplay !== false) {
        audio.play().catch(() => setBuffering(false));
      }
    },
    [effectivePlaylists],
  );

  const nextTrack = useCallback(() => {
    const p = effectivePlaylists[playlistIndexRef.current];
    if (!p) return;
    const next = (trackIndexRef.current + 1) % p.tracks.length;
    loadTrack(playlistIndexRef.current, next);
  }, [effectivePlaylists, loadTrack]);

  const prevTrack = useCallback(() => {
    const p = effectivePlaylists[playlistIndexRef.current];
    if (!p) return;
    const prev = (trackIndexRef.current - 1 + p.tracks.length) % p.tracks.length;
    loadTrack(playlistIndexRef.current, prev);
  }, [effectivePlaylists, loadTrack]);

  const switchPlaylist = useCallback(
    (id: string) => {
      const idx = effectivePlaylists.findIndex((p) => p.id === id);
      if (idx === -1 || idx === playlistIndexRef.current) return;
      loadTrack(idx, 0);
    },
    [effectivePlaylists, loadTrack],
  );

  const selectTrack = useCallback(
    (pl: number, tr: number) => {
      setShowAll(false);
      loadTrack(pl, tr);
    },
    [loadTrack],
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    const t =
      effectivePlaylists[playlistIndexRef.current]?.tracks[trackIndexRef.current];
    if (!audio || !t) return;
    if (!t.src) {
      setNotice(`No audio file found for "${t.title}".`);
      return;
    }
    if (!audio.src) {
      audio.src = t.src;
      audio.load();
    }
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }, [effectivePlaylists]);

  const seekToFraction = useCallback((fraction: number) => {
    const audio = audioRef.current;
    if (!audio || !audio.src) return;
    const d = audio.duration;
    if (!d || !Number.isFinite(d) || d <= 0) return;
    const seconds = fraction * d;
    audio.currentTime = seconds;
    setElapsed(seconds);
  }, []);

  /* ---- audio events ---- */

  const handleError = useCallback(() => {
    const src = srcRef.current;
    const pl = effectivePlaylists[playlistIndexRef.current];
    console.warn(
      `[nostalgia] Audio failed to load — ${src}. Skipping to next track.`,
    );
    trackEvent("audio_error", { src });
    errorSkipsRef.current += 1;
    if (errorSkipsRef.current >= (pl?.tracks.length ?? 1)) {
      errorSkipsRef.current = 0;
      setNotice("None of the audio files could be played.");
      return;
    }
    setNotice("That audio file couldn't be played — skipped to the next track.");
    nextTrack();
  }, [effectivePlaylists, nextTrack]);

  /* ---- lifecycle ---- */

  useEffect(() => {
    const audio = audioRef.current;
    const firstTrack = effectivePlaylists[0]?.tracks[0];
    if (!audio || !firstTrack || !firstTrack.src) return;
    audio.preload = "auto";
    audio.src = firstTrack.src;
    audio.load();
  }, [effectivePlaylists]);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    if (!ready || !playing) return;
    const id = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;
      try {
        const current = audio.currentTime || 0;
        const total = audio.duration || 0;
        setElapsed(current);
        if (total && Number.isFinite(total)) setDuration(total);
      } catch {
        /* transient — ignore */
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [ready, playing]);

  /* ---- states ---- */

  if (songs === null) {
    return (
      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-xl">
        <p className="text-sm font-medium text-white/80">Loading songs…</p>
      </div>
    );
  }

  if (effectivePlaylists.length === 0) {
    return (
      <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-xl">
        <p className="text-sm font-medium text-white/80">No songs found</p>
        <p className="mt-1 text-xs text-white/50">
          Drop audio files into{" "}
          <code className="text-white/70">public/song/</code> and refresh — they
          are detected automatically.
        </p>
      </div>
    );
  }

  const playlist = effectivePlaylists[playlistIndex];
  const track = playlist.tracks[trackIndex] ?? playlist.tracks[0];
  const metaLine = [track.artist, track.film && `· ${track.film}`, track.year && `· ${track.year}`]
    .filter(Boolean)
    .join(" ");
  const progress =
    ready && duration > 0 ? Math.min(elapsed / duration, 1) : 0;
  const elapsedLabel = ready ? formatTime(elapsed) : "0:00";
  const durationLabel =
    ready && duration > 0 ? formatTime(duration) : (track.duration ?? "0:00");

  const viewProps: PlayerViewProps = {
    track,
    metaLine,
    elapsedLabel,
    durationLabel,
    progress,
    playing,
    buffering,
    onSeek: seekToFraction,
    onPrev: prevTrack,
    onToggle: togglePlay,
    onNext: nextTrack,
  };

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-3">
      <audio
        ref={audioRef}
        className="hidden"
        preload="auto"
        onPlay={() => {
          errorSkipsRef.current = 0;
          setNotice(null);
          setPlaying(true);
        }}
        onPause={() => {
          setPlaying(false);
          setBuffering(false);
        }}
        onPlaying={() => setBuffering(false)}
        onWaiting={() => setBuffering(true)}
        onLoadedMetadata={() => {
          setReady(true);
          setBuffering(false);
        }}
        onEnded={nextTrack}
        onError={handleError}
      />
      <div
        key="notice"
        role="status"
        aria-live="polite"
        className={`w-full rounded-full border border-white/10 bg-black/40 px-4 py-1.5 text-center text-xs leading-relaxed text-white/70 backdrop-blur-xl ${
          notice ? "" : "hidden"
        }`}
      >
        {notice ?? ""}
      </div>
      <PlaylistSwitcher
        key="playlists"
        playlists={effectivePlaylists}
        activeId={playlist.id}
        onChange={switchPlaylist}
      />
      <button
        type="button"
        onClick={() => setShowAll(true)}
        aria-label="All songs"
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-white/70 backdrop-blur-xl transition hover:bg-white/10 hover:text-white active:scale-95"
      >
        <ListIcon />
        All songs
      </button>
      <DesktopPill key="desktop" {...viewProps} />
      <MobileCard key="mobile" {...viewProps} />
      <SongListModal
        open={showAll}
        playlists={effectivePlaylists}
        activePlaylistIndex={playlistIndex}
        activeTrackIndex={trackIndex}
        onClose={() => setShowAll(false)}
        onSelect={selectTrack}
      />
    </div>
  );
}