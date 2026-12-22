import { useSharedRecording } from "../features/share/useSharedRecording";
import { useAlbum, sameAlbum, prepareAlbum } from "../features/album/useAlbum";
import { createContext, useContext, useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  type LocationSearch,
  lookupRecording,
  recordingSearch,
  remember,
  albumId,
} from "./navigation";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { api } from "./api";
import { useStored } from "./storage";
import { initial, type Session } from "../features/patches/session";
import type { Settings, Song, Patch } from "../shared/rig";

export function useTonebankState() {
  const route = useSearch({ from: "__root__" });
  const shared = useSharedRecording();
  const search = shared.active ? (shared.data ? recordingSearch(shared.data) : {}) : route;
  const [current, setCurrent] = useStored("current", initial);
  const [saved, setSaved] = useStored<Session[]>("saved", []);
  const [config, configure] = useStored<Settings>("ai", {
    provider: "GLM",
    model: "",
    effort: "enabled",
  });
  const [removing, confirmRemoval] = useState<Session>();
  const navigate = useNavigate();
  const batch = useAlbum(search.album);
  const generate = useMutation({
    mutationFn: async ({ track, id }: { track: Song; id: string; origin: LocationSearch }) => ({
      id,
      track,
      index: 0,
      patches: await api<Patch[]>("generate", { track, config }),
    }),
    onSuccess: (result) => {
      remember(result);
      batch.cacheSession(result);
    },
  });
  const generating =
    generate.variables?.id === search.recording && (generate.isPending || generate.isError);
  const recording =
    current.id === search.recording
      ? current
      : (saved.find((s) => s.id === search.recording) ??
        batch.album?.tracks.find((t) => t.result?.id === search.recording)?.result ??
        (batch.album?.overview?.id === search.recording ? batch.album?.overview : undefined) ??
        shared.data ??
        lookupRecording(search.recording) ??
        (initial.id === search.recording ? initial : undefined));
  const entry = recording ?? current;
  const index = (search.patch ?? 1) - 1;
  const session = { ...entry, index: entry.patches[index] ? index : 0 };
  useEffect(() => {
    if (!recording) return;
    if (current.id !== session.id || current.index !== session.index) setCurrent(session);
    remember(session);
  }, [session.id, session.index, session.patches, recording !== undefined]);
  function choose(track: Song) {
    if (track.kind === "Song") return request(track);
    const active = batch.album?.record;
    const album =
      active && sameAlbum(active, track)
        ? albumId(active)
        : prepareAlbum(track, recording ? session : undefined);
    if (album === search.album && recording) batch.cacheSession(session);
    void navigate({ to: "/album", search: { ...search, album, track: undefined } });
  }
  function saveAlbum(completed: Session[]) {
    const ids = new Set(completed.map((s) => s.id));
    setSaved([
      ...completed.flatMap((s) => s.patches.map((_, index) => ({ ...s, index }))),
      ...saved.filter((s) => !ids.has(s.id)),
    ]);
  }
  function request(track: Song) {
    const id = crypto.randomUUID();
    void navigate({ to: "/", search: { recording: id, patch: 1, album: search.album } });
    const origin = generating ? (generate.variables?.origin ?? {}) : search;
    generate.mutate({ track, id, origin });
  }
  function recall(entry: Session, replace = false) {
    remember(entry);
    void navigate({ to: "/", search: recordingSearch(entry, search.album), replace });
  }
  function selectPatch(index: number) {
    const blocks = session.patches[index].blocks;
    const selected = session.patches[session.index].blocks.find((b) => b.slot === search.effect);
    const effect =
      blocks.find((b) => b.slot === selected?.slot)?.slot ??
      blocks.find((b) => b.model === selected?.model)?.slot;
    void navigate({ to: "/", search: { ...search, patch: index + 1, effect }, resetScroll: false });
  }
  function selectEffect(effect: string) {
    void navigate({ to: "/", search: { ...search, effect }, resetScroll: false });
  }
  const savedIndices = new Set(saved.filter((s) => s.id === session.id).map((s) => s.index));
  const isSaved = savedIndices.has(session.index);
  function saveAll() {
    // Keep the song together in tab order, even if some tabs were saved earlier.
    const recording = session.patches.map((_, index) => ({ ...session, index }));
    setSaved([...recording, ...saved.filter((s) => s.id !== session.id)]);
  }
  // A recording appears in the workspace, album, and every saved sibling tab.
  function updateRecording(id: string, change: (entry: Session) => Session) {
    const update = (entry: Session) => (entry.id === id ? change(entry) : entry);
    if (saved.some((entry) => entry.id === id)) setSaved(saved.map(update));
    batch.updateSessions(update);
    if (session.id === id) {
      const updated = change(session);
      remember(updated);
      setCurrent(updated);
      // Once edited, refresh should restore the local copy, not reopen the shared snapshot.
      if (shared.active)
        void navigate({
          to: "/",
          search: recordingSearch(updated),
          replace: true,
          resetScroll: false,
        });
    }
  }
  function rename(target: Session, name: string) {
    if (!name.trim()) return;
    updateRecording(target.id, (entry) => ({
      ...entry,
      patches: entry.patches.map((patch, i) =>
        i === target.index ? { ...patch, name: name.trim() } : patch,
      ),
    }));
  }
  const original = session.originals?.[session.index];
  function editPatch(next: Patch) {
    const { index, patches } = session;
    const baseline = original ?? patches[index];
    const originals = { ...session.originals };
    if (JSON.stringify({ ...baseline, name: next.name }) === JSON.stringify(next))
      delete originals[index];
    else originals[index] = baseline;
    updateRecording(session.id, (entry) => ({
      ...entry,
      originals,
      patches: entry.patches.map((p, i) => (i === index ? next : p)),
    }));
  }
  function resetPatch() {
    if (original) editPatch({ ...original, name: session.patches[session.index].name });
  }
  function toggleSave() {
    if (isSaved) confirmRemoval(session);
    else setSaved([session, ...saved]);
  }
  function remove() {
    if (removing) setSaved(saved.filter((s) => s.id !== removing.id || s.index !== removing.index));
    confirmRemoval(undefined);
  }
  return {
    batch,
    shared,
    choose,
    saveAlbum,
    session,
    selectPatch,
    selectEffect,
    search,
    generating,
    missing: !recording && !generating,
    returnToCurrent: () =>
      void navigate({
        to: "/",
        search: generating ? (generate.variables?.origin ?? {}) : {},
        replace: true,
      }),
    saved,
    config,
    configure,
    removing,
    confirmRemoval,
    generate,
    request,
    recall,
    isSaved,
    editPatch,
    original,
    resetPatch,
    toggleSave,
    savedIndices,
    saveAll,
    rename,
    remove,
  };
}
export const TonebankContext = createContext<ReturnType<typeof useTonebankState> | null>(null);
export function useTonebank() {
  const state = useContext(TonebankContext);
  if (!state) throw Error("Missing TonebankContext");
  return state;
}
