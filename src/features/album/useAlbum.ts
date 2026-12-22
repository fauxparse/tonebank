import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { Song, Settings, Patch } from "../../shared/rig";
import type { Session } from "../patches/session";
import { api } from "../../app/api";

export type TrackTitle = Pick<Song, "title" | "artist">;
type Track = TrackTitle & { result?: Session; error?: string };
type Album = { record: Song; tracks: Track[]; overview?: Session; manual?: string };
export function sameAlbum(a: Song | undefined, b: Song) {
  if (!a) return false;
  return a.collectionId && b.collectionId
    ? a.collectionId === b.collectionId
    : a.title === b.title && a.artist === b.artist;
}
const storageKey = "album";
export function useAlbum() {
  const [album, setAlbum] = useState<Album | null>(() =>
    JSON.parse(localStorage.getItem(storageKey) ?? "null"),
  );
  const [run, setRun] = useState<Settings | null>(null);
  const [requests, setRequests] = useState<{ index: number; config: Settings }[]>([]);
  const [pauseRequested, setPause] = useState(false);
  const { mutate, isPending, variables, reset } = useMutation({
    mutationFn: ({ song, config }: { song: Song; config: Settings; index: number }) =>
      api<Patch[]>("generate", { track: song, config }),
    retry: false,
  });
  useEffect(() => {
    if (album) localStorage.setItem(storageKey, JSON.stringify(album));
  }, [album]);
  // Keep only completed results and errors on disk. Reloading never starts paid requests.
  useEffect(() => {
    if (!album || isPending) return;
    if (pauseRequested) {
      setRun(null);
      setPause(false);
      return;
    }
    const requested = requests[0];
    const config = requested?.config ?? run;
    if (!config) return;
    const index = requested?.index ?? album.tracks.findIndex((t) => !t.result && !t.error);
    if (index === -1) {
      setRun(null);
      setPause(false);
      return;
    }
    const { title, artist } = album.tracks[index];
    const song: Song = { ...album.record, album: album.record.title, kind: "Song", title, artist };
    function finish(outcome: Pick<Track, "result" | "error">) {
      setRequests((queue) => queue.filter((item) => item.index !== index));
      setAlbum(
        (prev) =>
          prev && {
            ...prev,
            tracks: prev.tracks.map((t, i) => (i === index ? { ...t, ...outcome } : t)),
          },
      );
    }
    mutate(
      { song, config, index },
      {
        onSuccess: (patches) =>
          finish({ result: { id: crypto.randomUUID(), patches, index: 0, track: song } }),
        onError: (error) => {
          finish({ error: error.message });
          if (
            !error.message.startsWith("Invalid ") &&
            !error.message.startsWith("Incomplete patch")
          ) {
            setRequests([]);
            setRun(null);
            setPause(false);
          }
        },
      },
    );
  }, [album, run, isPending, mutate, pauseRequested, requests]);
  function select(record: Song, overview?: Session) {
    // Detach callbacks from the outgoing request before replacing its queue.
    reset();
    setRequests([]);
    setRun(null);
    setPause(false);
    setAlbum({ record, tracks: [], overview });
  }
  function requestTrack(index: number, config: Settings, list: TrackTitle[]) {
    if (!album || (isPending && variables.index === index)) return;
    const tracks: Track[] = album.tracks.length ? album.tracks : list;
    if (!tracks[index] || tracks[index].result) return;
    setAlbum({
      ...album,
      tracks: tracks.map((track, i) => (i === index ? { ...track, error: undefined } : track)),
    });
    // Serve explicit clicks before the next album track without disturbing album order.
    setRequests((queue) => [{ index, config }, ...queue.filter((item) => item.index !== index)]);
  }
  function start(config: Settings, tracks: TrackTitle[]) {
    if (run || !album || (!tracks.length && !album.tracks.length)) return;
    setAlbum({
      ...album,
      tracks: album.tracks.length
        ? album.tracks.map(({ error: _error, ...track }) => track)
        : tracks,
    });
    setPause(false);
    setRun(config);
  }
  function restart(config: Settings) {
    if (!album || !album.tracks.length || run || isPending || requests.length) return;
    setAlbum({ ...album, tracks: album.tracks.map(({ title, artist }) => ({ title, artist })) });
    setPause(false);
    setRun(config);
  }
  function setManual(manual: string) {
    setAlbum((prev) => prev && { ...prev, manual });
  }
  function cacheOverview(entry: Session) {
    setAlbum((prev) =>
      prev && sameAlbum(prev.record, entry.track) ? { ...prev, overview: entry } : prev,
    );
  }
  function updateSessions(update: (s: Session) => Session) {
    setAlbum(
      (prev) =>
        prev && {
          ...prev,
          overview: prev.overview && update(prev.overview),
          tracks: prev.tracks.map((t) => (t.result ? { ...t, result: update(t.result) } : t)),
        },
    );
  }
  return {
    album,
    select,
    requestTrack,
    queued: requests.map((item) => item.index),
    restart,
    cacheOverview,
    setManual,
    start,
    running: !!run,
    active: isPending ? variables.index : -1,
    pause: () => setPause(true),
    pauseRequested,
    updateSessions,
  };
}
