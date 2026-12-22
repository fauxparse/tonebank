import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { Song, Settings, Patch } from "../../shared/rig";
import type { Session } from "../patches/session";
import { albumId } from "../../app/navigation";
import { api } from "../../app/api";

export type TrackTitle = Pick<Song, "title" | "artist">;
type Track = TrackTitle & { result?: Session; error?: string };
type Album = {
  record: Song;
  tracks: Track[];
  overview?: Session;
  source?: Session;
  manual?: string;
};
export function sameAlbum(a: Song | undefined, b: Song) {
  if (!a) return false;
  return a.collectionId && b.collectionId
    ? a.collectionId === b.collectionId
    : a.title === b.title && a.artist === b.artist;
}
const normalize = (text: string) => text.trim().normalize().toLowerCase();

export function withSourceTrack(list: Track[], source?: Session): Track[] {
  if (!source) return list;
  const { title, artist } = source.track;
  const index = list.findIndex(
    (t) => normalize(t.title) === normalize(title) && normalize(t.artist) === normalize(artist),
  );
  if (index < 0) return list;
  const existing = list[index].result;
  if (existing?.id === source.id && existing.index === source.index) return list;
  return list.map((t, i) =>
    i === index ? { title: t.title, artist: t.artist, result: source } : t,
  );
}

function includeSession(album: Album, session?: Session): Album {
  if (!session) return album;
  const { track } = session;
  if (track.kind === "Album")
    return sameAlbum(album.record, track) ? { ...album, overview: session } : album;
  if (!sameAlbum(album.record, { ...track, title: track.album })) return album;
  if (!album.tracks.length) return { ...album, source: session };
  const tracks = withSourceTrack(album.tracks, session);
  return tracks === album.tracks ? album : { ...album, tracks };
}

const storageKey = "album";
function readAlbum(id?: string) {
  if (!id) return null;
  const cached = sessionStorage.getItem("album:" + id);
  if (cached) return JSON.parse(cached) as Album;
  const current: Album | null = JSON.parse(localStorage.getItem(storageKey) ?? "null");
  return current && albumId(current.record) === id ? current : null;
}

export function prepareAlbum(record: Song, session?: Session) {
  const id = albumId(record);
  const album = includeSession(readAlbum(id) ?? { record, tracks: [] }, session);
  sessionStorage.setItem("album:" + id, JSON.stringify(album));
  return id;
}

export function useAlbum(id?: string) {
  const [album, setAlbum] = useState(() => readAlbum(id));
  const switching = id !== (album ? albumId(album.record) : undefined);
  const [run, setRun] = useState<Settings | null>(null);
  const [requests, setRequests] = useState<{ index: number; config: Settings }[]>([]);
  const [pauseRequested, setPause] = useState(false);
  const { mutate, isPending, variables, reset } = useMutation({
    mutationFn: ({ song, config }: { song: Song; config: Settings; index: number }) =>
      api<Patch[]>("generate", { track: song, config }),
    retry: false,
  });
  useEffect(() => {
    if (album) {
      const data = JSON.stringify(album);
      localStorage.setItem(storageKey, data);
      sessionStorage.setItem("album:" + albumId(album.record), data);
    }
  }, [album]);
  useEffect(() => {
    if (!switching) return;
    // Detach callbacks and pause the outgoing queue on history navigation.
    reset();
    setRequests([]);
    setRun(null);
    setPause(false);
    setAlbum(readAlbum(id));
  }, [id, switching, reset]);
  // Keep only completed results and errors on disk. Reloading never starts paid requests.
  useEffect(() => {
    if (switching || !album || isPending) return;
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
    if (album.tracks[index].result) {
      setRequests((queue) => queue.slice(1));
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
            tracks: prev.tracks.map((t, i) =>
              i === index && !t.result ? { ...t, ...outcome } : t,
            ),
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
  }, [album, run, isPending, mutate, pauseRequested, requests, switching]);
  function cacheSession(session: Session) {
    setAlbum((prev) => prev && includeSession(prev, session));
  }
  function resolveTracks(list: TrackTitle[]) {
    setAlbum((prev) => {
      if (!prev?.source || prev.tracks.length) return prev;
      const tracks = withSourceTrack(list, prev.source);
      return { ...prev, source: undefined, tracks: tracks === list ? [] : tracks };
    });
  }
  function requestTrack(index: number, config: Settings, list: TrackTitle[]) {
    if (!album || (isPending && variables.index === index)) return;
    const tracks: Track[] = album.tracks.length ? album.tracks : list;
    if (!tracks[index] || tracks[index].result) return;
    setAlbum({
      ...album,
      source: undefined,
      tracks: tracks.map((track, i) => (i === index ? { ...track, error: undefined } : track)),
    });
    // Serve explicit clicks before the next album track without disturbing album order.
    setRequests((queue) => [{ index, config }, ...queue.filter((item) => item.index !== index)]);
  }
  function start(config: Settings, tracks: TrackTitle[]) {
    if (run || !album || (!tracks.length && !album.tracks.length)) return;
    setAlbum({
      ...album,
      source: undefined,
      tracks: album.tracks.length
        ? album.tracks.map(({ error: _error, ...track }) => track)
        : tracks,
    });
    setPause(false);
    setRun(config);
  }
  function restart(config: Settings, tracks: TrackTitle[]) {
    if (!album || !tracks.length || run || isPending || requests.length) return;
    setAlbum({
      ...album,
      source: undefined,
      tracks: tracks.map(({ title, artist }) => ({ title, artist })),
    });
    setPause(false);
    setRun(config);
  }
  function setManual(manual: string) {
    setAlbum((prev) => prev && { ...prev, manual });
  }
  function updateSessions(update: (s: Session) => Session) {
    setAlbum(
      (prev) =>
        prev && {
          ...prev,
          source: prev.source && update(prev.source),
          overview: prev.overview && update(prev.overview),
          tracks: prev.tracks.map((t) => (t.result ? { ...t, result: update(t.result) } : t)),
        },
    );
  }
  return {
    album: switching ? null : album,
    requestTrack,
    queued: requests.map((item) => item.index),
    restart,
    cacheSession,
    resolveTracks,
    setManual,
    start,
    running: !!run,
    active: isPending ? variables.index : -1,
    pause: () => setPause(true),
    pauseRequested,
    updateSessions,
  };
}
